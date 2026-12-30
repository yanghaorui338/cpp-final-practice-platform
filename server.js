"use strict";

const http = require("http");
const fs = require("fs");
const fsp = fs.promises;
const path = require("path");
const os = require("os");
const { spawn } = require("child_process");

const {
  questions,
  curatedQuestions,
  chapters,
  topics,
  papers,
} = require("./data/question-bank");
const {
  publicQuestion,
  normalizeOutput,
  outputMatches,
  answerOne,
} = require("./data/grading");

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || "127.0.0.1";
const PUBLIC_DIR = path.join(__dirname, "public");
const COMPILER = process.env.CPP_COMPILER || "g++";
const EXECUTABLE_NAME =
  process.platform === "win32" ? "program.exe" : "program";
const MAX_BODY_BYTES = 160 * 1024;
const MAX_SOURCE_BYTES = 64 * 1024;
const MAX_PROCESS_OUTPUT = 64 * 1024;
const COMPILE_TIMEOUT_MS = 8000;
const RUN_TIMEOUT_MS = 2200;
const MAX_CONCURRENT_RUNS = 2;

const questionById = new Map(questions.map((question) => [question.id, question]));
let activeRuns = 0;
const runQueue = [];

const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(new Error("请求内容过大"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const text = Buffer.concat(chunks).toString("utf8");
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error("请求 JSON 格式无效"));
      }
    });
    req.on("error", reject);
  });
}

function dangerousSourceReason(source) {
  const blocked = [
    [/\bsystem\s*\(/i, "system("],
    [/\bpopen\s*\(/i, "popen("],
    [/\bWinExec\s*\(/i, "WinExec("],
    [/\bShellExecute(?:A|W)?\s*\(/i, "ShellExecute("],
    [/\bCreateProcess(?:A|W)?\s*\(/i, "CreateProcess("],
    [/\b(?:remove|rename)\s*\(/i, "文件操作函数"],
    [/\bstd::filesystem\b/i, "std::filesystem"],
    [/\bcmd\.exe\b/i, "cmd.exe"],
    [/\bpowershell(?:\.exe)?\b/i, "PowerShell"],
  ];
  const found = blocked.find(([pattern]) => pattern.test(source));
  return found ? found[1] : "";
}

function commandResult(command, args, options = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: options.cwd,
      env: options.env || process.env,
      windowsHide: true,
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let killedForOutput = false;
    let timedOut = false;

    const append = (target, chunk) => {
      const next = target + chunk.toString("utf8");
      if (Buffer.byteLength(next, "utf8") > MAX_PROCESS_OUTPUT) {
        killedForOutput = true;
        child.kill();
        return target;
      }
      return next;
    };

    child.stdout.on("data", (chunk) => {
      stdout = append(stdout, chunk);
    });
    child.stderr.on("data", (chunk) => {
      stderr = append(stderr, chunk);
    });
    child.on("error", (error) => {
      resolve({
        code: -1,
        stdout,
        stderr: `${stderr}${error.message}`,
        timedOut,
        killedForOutput,
      });
    });

    const timeout = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, options.timeout || RUN_TIMEOUT_MS);

    child.on("close", (code) => {
      clearTimeout(timeout);
      resolve({ code, stdout, stderr, timedOut, killedForOutput });
    });

    if (options.stdin != null) {
      child.stdin.end(String(options.stdin));
    } else {
      child.stdin.end();
    }
  });
}

async function safeRemoveTemp(dir) {
  const resolved = path.resolve(dir);
  const tempRoot = path.resolve(os.tmpdir()) + path.sep;
  if (!resolved.startsWith(tempRoot) || !path.basename(resolved).startsWith("cpp-practice-")) {
    return;
  }
  await fsp.rm(resolved, { recursive: true, force: true }).catch(() => {});
}

function acquireRunSlot() {
  if (activeRuns < MAX_CONCURRENT_RUNS) {
    activeRuns += 1;
    return Promise.resolve();
  }
  return new Promise((resolve) => runQueue.push(resolve));
}

function releaseRunSlot() {
  const next = runQueue.shift();
  if (next) {
    next();
    return;
  }
  activeRuns = Math.max(0, activeRuns - 1);
}

async function compileAndRun(source, tests, options = {}) {
  await acquireRunSlot();
  try {
    return await compileAndRunInner(source, tests, options);
  } finally {
    releaseRunSlot();
  }
}

async function compileAndRunInner(source, tests, options = {}) {
  if (Buffer.byteLength(source, "utf8") > MAX_SOURCE_BYTES) {
    return { ok: false, stage: "source", message: "源码超过 64KB 限制" };
  }
  if (!source.trim()) {
    return { ok: false, stage: "source", message: "请先输入 C++ 源码" };
  }

  const dangerous = dangerousSourceReason(source);
  if (dangerous) {
    return {
      ok: false,
      stage: "security",
      message: `练习环境不允许使用 ${dangerous}`,
      compileOutput: "",
    };
  }

  const tempDir = await fsp.mkdtemp(path.join(os.tmpdir(), "cpp-practice-"));
  const sourcePath = path.join(tempDir, "main.cpp");
  const executablePath = path.join(tempDir, EXECUTABLE_NAME);

  try {
    await fsp.writeFile(sourcePath, source, "utf8");
    const compile = await commandResult(
      COMPILER,
      ["-std=c++17", "-O2", "-pipe", "-Wall", "-Wextra", sourcePath, "-o", executablePath],
      { cwd: tempDir, timeout: COMPILE_TIMEOUT_MS },
    );

    if (compile.timedOut) {
      return {
        ok: false,
        stage: "compile",
        message: "编译超过 8 秒，已终止",
        compileOutput: compile.stderr || compile.stdout,
      };
    }
    if (compile.code !== 0) {
      return {
        ok: false,
        stage: "compile",
        message: "编译失败，请根据下方编译器信息修改代码",
        compileOutput: compile.stderr || compile.stdout,
      };
    }

    const results = [];
    for (let index = 0; index < tests.length; index += 1) {
      const test = tests[index];
      const caseDir = path.join(tempDir, `case-${index + 1}`);
      await fsp.mkdir(caseDir, { recursive: true });
      const run = await commandResult(executablePath, [], {
        cwd: caseDir,
        stdin: test.input || "",
        timeout: RUN_TIMEOUT_MS,
      });
      const actual = normalizeOutput(run.stdout);
      const executionSucceeded =
        !run.timedOut &&
        !run.killedForOutput &&
        run.code === 0;
      const passed =
        executionSucceeded &&
        (!options.judge || outputMatches(test, actual));
      const baseResult = {
        name: test.name,
        passed,
        exitCode: run.code,
        timedOut: run.timedOut,
        outputLimitExceeded: run.killedForOutput,
      };
      if (test.public || options.freeRun) {
        baseResult.input = test.input || "";
        baseResult.expected = test.expected;
        baseResult.actual = actual;
        baseResult.stderr = run.stderr;
      }
      results.push(baseResult);
    }

    const allPassed = results.every((result) => result.passed);
    return {
      ok: allPassed,
      stage: "run",
      message: options.judge
        ? allPassed
          ? "全部测试通过"
          : "程序已编译，但部分测试未通过"
        : allPassed
          ? "程序运行完成"
          : "程序运行结束，但进程异常或超时",
      compileOutput: compile.stderr,
      results,
      compiler: COMPILER,
    };
  } finally {
    await safeRemoveTemp(tempDir);
  }
}

async function handleApi(req, res, pathname) {
  if (req.method === "GET" && pathname === "/api/health") {
    sendJson(res, 200, {
      ok: true,
      compiler: COMPILER,
      standard: "C++17",
      questions: questions.length,
      curatedQuestions: curatedQuestions.length,
      fullQuestions: questions.length,
      programQuestions: questions.filter(
        (question) => question.section === "program",
      ).length,
      papers: papers.length,
      node: process.version,
    });
    return true;
  }

  if (req.method === "GET" && pathname === "/api/questions") {
    sendJson(res, 200, {
      questions: questions.map(publicQuestion),
      chapters,
      topics,
      papers,
      platform: {
        compiler: COMPILER,
        standard: "C++17",
        compileTimeoutMs: COMPILE_TIMEOUT_MS,
        runTimeoutMs: RUN_TIMEOUT_MS,
      },
      summary: {
        total: questions.length,
        curated: curatedQuestions.length,
        full: questions.length,
        recent: questions.filter((question) => question.recent).length,
        programs: questions.filter((question) => question.section === "program").length,
        official: questions.filter((question) => question.sourceStatus === "official").length,
        aiSupplement: questions.filter(
          (question) => question.sourceStatus === "ai_supplement",
        ).length,
      },
    });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/submit") {
    const body = await readJsonBody(req);
    const question = questionById.get(body.id);
    if (!question || question.section === "program") {
      sendJson(res, 404, { error: "题目不存在或不能使用此接口提交" });
      return true;
    }

    const result = answerOne(question, body.answer);
    sendJson(res, 200, {
      ...result,
      answerText: question.answerText,
      explanation: question.explanation,
      sourceStatus: question.sourceStatus,
    });
    return true;
  }

  if (req.method === "POST" && pathname === "/api/run") {
    const body = await readJsonBody(req);
    const question = questionById.get(body.id);
    if (!question || question.section !== "program") {
      sendJson(res, 404, { error: "编程题不存在" });
      return true;
    }

    const source = String(body.code || "");
    if (body.mode === "free") {
      const tests = [
        {
          name: "自由运行",
          input: String(body.input || ""),
          expected: "",
          public: true,
        },
      ];
      const result = await compileAndRun(source, tests, {
        judge: false,
        freeRun: true,
      });
      const execution = result.results?.[0];
      sendJson(res, 200, {
        ok: result.ok,
        stage: result.stage,
        message: result.message,
        compileOutput: result.compileOutput || "",
        stdout: execution?.actual || "",
        stderr: execution?.stderr || "",
        exitCode: execution?.exitCode ?? null,
        timedOut: execution?.timedOut || false,
        outputLimitExceeded: execution?.outputLimitExceeded || false,
        compiler: result.compiler,
      });
      return true;
    }

    const tests = question.tests || [];
    const result = await compileAndRun(source, tests, { judge: true });
    sendJson(res, 200, {
      ...result,
      hiddenTestCount: tests.filter((test) => !test.public).length,
      referenceCode: question.referenceCode,
      explanation: question.explanation,
      sourceStatus: question.sourceStatus,
    });
    return true;
  }

  return false;
}

async function serveStatic(res, pathname) {
  const requested = pathname === "/" ? "/index.html" : pathname;
  let decoded;
  try {
    decoded = decodeURIComponent(requested);
  } catch {
    res.writeHead(400);
    res.end("Bad request");
    return;
  }
  const resolved = path.resolve(PUBLIC_DIR, "." + decoded);
  const root = path.resolve(PUBLIC_DIR) + path.sep;
  if (!resolved.startsWith(root)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  let stat;
  try {
    stat = await fsp.stat(resolved);
  } catch {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  if (!stat.isFile()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  res.writeHead(200, {
    "Content-Type":
      contentTypes[path.extname(resolved).toLowerCase()] ||
      "application/octet-stream",
    "Content-Length": stat.size,
    "Cache-Control": "no-cache",
  });
  fs.createReadStream(resolved).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    if (url.pathname.startsWith("/api/")) {
      const handled = await handleApi(req, res, url.pathname);
      if (!handled) sendJson(res, 404, { error: "API 不存在" });
      return;
    }
    await serveStatic(res, url.pathname);
  } catch (error) {
    if (!res.headersSent) {
      sendJson(res, 500, { error: error.message || "服务器内部错误" });
    } else {
      res.end();
    }
  }
});

server.listen(PORT, HOST, () => {
  console.log(`C++ 期末练习平台已启动: http://${HOST}:${PORT}`);
  console.log(`题库 ${questions.length} 题，编译器: ${COMPILER}`);
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 2000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
