param(
    [string]$Page = ""
)

$ErrorActionPreference = "Stop"

$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = if ($env:PORT) { [int]$env:PORT } else { 4173 }
$baseUrl = "http://127.0.0.1:${port}/"
$healthUrl = "${baseUrl}api/health"
$url = if ([string]::IsNullOrWhiteSpace($Page)) {
    $baseUrl
} else {
    "${baseUrl}${Page.TrimStart('/')}"
}

function Test-PracticeServer {
    try {
        $response = Invoke-RestMethod -Uri $healthUrl -TimeoutSec 2
        return $response.ok -eq $true
    } catch {
        return $false
    }
}

function Find-NodeExecutable {
    $nodeCommand = Get-Command node.exe -ErrorAction SilentlyContinue
    if ($nodeCommand) {
        return $nodeCommand.Source
    }

    $fixedCandidates = @(
        "$env:ProgramFiles\nodejs\node.exe",
        "$env:LOCALAPPDATA\Programs\nodejs\node.exe"
    )

    foreach ($candidate in $fixedCandidates) {
        if (Test-Path -LiteralPath $candidate) {
            return $candidate
        }
    }

    $candidatePatterns = @(
        "$env:USERPROFILE\.workbuddy\binaries\node\versions\*\node.exe",
        "$env:ProgramFiles\WindowsApps\OpenAI.CodexPrimaryRuntime.*\dependencies\node\bin\node.exe"
    )

    $discoveredCandidates = foreach ($pattern in $candidatePatterns) {
        Get-ChildItem -Path $pattern -File -ErrorAction SilentlyContinue
    }

    $discoveredNode = $discoveredCandidates |
        Sort-Object LastWriteTime -Descending |
        Select-Object -First 1

    if ($discoveredNode) {
        return $discoveredNode.FullName
    }

    return $null
}

function Show-LaunchError($message) {
    Add-Type -AssemblyName PresentationFramework
    [System.Windows.MessageBox]::Show(
        $message,
        "C++ Practice Platform",
        [System.Windows.MessageBoxButton]::OK,
        [System.Windows.MessageBoxImage]::Error
    ) | Out-Null
}

if (-not (Test-PracticeServer)) {
    $node = Find-NodeExecutable
    if (-not $node) {
        Show-LaunchError "Node.js was not found. The practice platform cannot be started."
        exit 1
    }

    $logDir = Join-Path $projectDir "logs"
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
    $stdoutLog = Join-Path $logDir "server.stdout.log"
    $stderrLog = Join-Path $logDir "server.stderr.log"

    $serverProcess = Start-Process `
        -FilePath $node `
        -ArgumentList "server.js" `
        -WorkingDirectory $projectDir `
        -WindowStyle Hidden `
        -RedirectStandardOutput $stdoutLog `
        -RedirectStandardError $stderrLog `
        -PassThru
    Set-Content -LiteralPath (Join-Path $logDir "server.pid") -Value $serverProcess.Id

    $started = $false
    for ($attempt = 0; $attempt -lt 40; $attempt++) {
        Start-Sleep -Milliseconds 250
        if (Test-PracticeServer) {
            $started = $true
            break
        }
    }

    if (-not $started) {
        Show-LaunchError "The practice platform did not start. See logs\server.stderr.log for details."
        exit 1
    }
}

Start-Process $url
