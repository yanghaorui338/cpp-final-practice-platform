"use strict";

const {
  fullChoice,
  fullOutput,
  fullFill,
  fullProgram,
  optionsFromText,
} = require("./questions-full-common");

const questions = [
  fullChoice("2016", "q08", {
    sourceStatus: "corrected",
    sourceNote: "原卷四个选项按现代 C++ 标准均不能正常完成字符串复制，本题按课程年代的可编译写法校订",
    chapter: 5,
    topicIds: ["K24", "K26"],
    prompt:
      "若只考虑课程年代常见的 C++98/C++03 写法，下列哪条语句能为字符指针 s 建立指向字符串常量的有效指向？",
    options: optionsFromText(
      'char *s; s = "SJTU";',
      "char *s; s = {'S','J','T','U','\\0'};",
      'char *s; s = strcpy(s, "SJTU");',
      "char *s; s = {'S','J','T','U'};",
    ),
    answer: "A",
    explanation:
      "A 让 s 指向静态存储区中的字符串常量。现代 C++ 应写 const char *s = \"SJTU\";；C 的 s 未初始化，strcpy 会写入未知地址。",
  }),
  fullOutput("2016", "run03", {
    sourceStatus: "official",
    sourceNote: "答案据 2016 原答案文档",
    chapter: 5,
    topicIds: ["K19", "K24", "K14"],
    prompt:
      "写出输出：\nchar a[3]={'c','a','g'};\nint b[3]={'f','a','p'};\nint c[3]={0};\nfor(int i=0;i<3;i++){\n  int j=0;\n  while(j<3 && a[i]<=b[j]) { j++; c[i]++; }\n}\nfor(int i=0;i<3;i++) cout<<c[i]<<' ';",
    answer: "1 3 0 ",
    explanation:
      "'c' 只不大于 'f'，计 1；'a' 不大于 f、a、p，计 3；'g' 不大于 'f' 不成立，计 0。",
  }),
  fullOutput("2016", "run04", {
    sourceStatus: "corrected",
    sourceNote: "原答案与 OCR 代码相互矛盾；按题干代码实际执行结果校订",
    chapter: 4,
    topicIds: ["K14", "K18"],
    prompt:
      "写出输出：\nint s=0, i;\nfor(i=1;;i+=2){ if(s>10) break; if(i%3==0) s+=i; }\ncout<<\"i,s=\"<<i<<\",\"<<s;",
    answer: "i,s=11,19",
    explanation:
      "i=3、7、9 时累加，s 依次为 3、10、19；i 增至 11 后先发现 s>10，立即退出。",
  }),
  fullOutput("2016", "run05", {
    sourceStatus: "official",
    sourceNote: "答案据 2016 原答案文档",
    chapter: 10,
    topicIds: ["K45", "K46", "K49"],
    prompt:
      "写出输出：\nclass A {\n  int x;\npublic:\n  A(int a=8):x(a){}\n  A(const A& r):x(r.x*5){}\n  void disp(){ cout<<\"x:\"<<x<<endl; }\n  ~A(){ cout<<x<<\" bye\"<<endl; }\n};\nA a0=7;\nint main(){ A a1(3); A a2=a1; static A a3; a2.disp(); a0.disp(); }",
    answer: "x:15\nx:7\n8 bye\n15 bye\n3 bye\n7 bye",
    explanation:
      "a2 由拷贝构造得到 x=15；静态对象 a3 在程序结束时最后析构，因此 a3、a2、a1、a0 的析构输出依次出现。",
  }),
  fullOutput("2016", "run06", {
    sourceStatus: "official",
    sourceNote: "答案据 2016 原答案文档",
    chapter: 10,
    topicIds: ["K44", "K49", "K58"],
    prompt:
      "写出输出：\nclass Tdate {\n  int month, day, year;\npublic:\n  void set(int m,int d,int y=2000){month=m;day=d;year=y;}\n  int isLeapYear(){return (year%4==0&&year%100!=0)||year%400==0;}\n  void print(){cout<<year<<'/'<<month<<'/'<<day<<endl;}\n};\nint main(){ Tdate s,*p=&s; s.set(12,2,2016); p->print(); if((*p).isLeapYear()) cout<<\"error\"; else cout<<\"right\"; }",
    answer: "2016/12/2\nerror",
    explanation:
      "成员函数直接按 set 的参数顺序输出年/月/日；2016 是闰年，因此条件为真并输出 error。",
  }),
  fullFill("2016", "fill01", {
    sourceStatus: "official",
    sourceNote: "答案据 2016 原答案文档，按题意拆成两个空",
    chapter: 5,
    topicIds: ["K21", "K24", "K25"],
    prompt:
      "补全字符串数组查找函数的形参和返回语句：\nbool search(____①____) {\n  for(int i=0;i<n;i++) if(strcmp(dept[i],s)==0) return true;\n  ____②____;\n}",
    acceptedAnswers: [
      [
        "const char *dept[], int n, const char *s",
        "const char* dept[], int n, const char* s",
        "const char *dept[], int n, const char s[]",
      ],
      ["return false"],
    ],
    explanation:
      "dept 是字符串指针数组，n 是元素数，s 是待查字符串；循环结束后仍未返回就应 return false。",
  }),
  fullFill("2016", "fill02", {
    sourceStatus: "official",
    sourceNote: "答案据 2016 原答案文档中的程序填空",
    chapter: 5,
    topicIds: ["K19", "K22"],
    prompt:
      "函数把最小值、最大值、次小值、次大值依次放入 a[0]、a[1]、a[2]、a[3]……请补全：\nint maxOrmin = ____①____;\nif((i%2==0 && ____②____) || (____③____ && a[j]>maxOrmin))\n  maxOrmin=a[j], pm=j;\n// 交换时最后执行\n____④____ = t;",
    acceptedAnswers: [
      ["a[i]"],
      ["a[j] <= maxOrmin", "a[j] < maxOrmin"],
      ["i % 2 == 1", "i%2==1"],
      ["a[pm]"],
    ],
    explanation:
      "偶数下标轮次寻找最小值，奇数下标轮次寻找最大值；交换完成后要把暂存的 a[i] 写回原来的 pm 位置。",
  }),
  fullFill("2016", "fill03", {
    sourceStatus: "official",
    sourceNote: "答案据 2016 原答案文档；同时修正原答案 total 未初始化的隐患",
    chapter: 6,
    topicIds: ["K28"],
    prompt:
      "补全求数组最大值、最小值、平均值的函数：\nvoid getResult(____①____) {\n  ____②____ = 0;\n  max = min = a[0];\n  for(int i=0;i<n;i++){ /* 更新 max、min 并累加 total */ }\n  *p_ave = total/n;\n}\n// 主函数调用\n____③____;",
    acceptedAnswers: [
      [
        "int a[], int n, int &max, int &min, double *p_ave",
        "int a[], int n, int& max, int& min, double* p_ave",
      ],
      ["double total"],
      [
        "getResult(a, 5, max, min, &ave)",
        "getResult(a,5,max,min,&ave)",
      ],
    ],
    explanation:
      "max、min 通过引用回传，平均值通过指针回传；total 必须初始化为 0，调用时把 ave 的地址传入。",
  }),
  fullProgram("2016", "prog01", {
    sourceStatus: "official",
    sourceNote: "依据 2016 原卷递归删除字符题补全 stdin/stdout 判题环境",
    chapter: 6,
    topicIds: ["K24", "K29"],
    title: "递归删除指定字符",
    prompt:
      "输入一行不含空格的字符串 str 和一个字符 c，使用递归思想删除 str 中所有字符 c，输出处理后的字符串。结果为空时输出一个空行。",
    starterCode: String.raw`#include <iostream>
#include <string>
using namespace std;

void delChar(char str[], char c) {
    // 用递归完成删除
}

int main() {
    char s[256];
    char c;
    cin >> s >> c;
    delChar(s, c);
    cout << s << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "Thatsfoofool o\n",
        expected: "Thatsffl\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "aaaa a\n",
        expected: "\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "banana n\n",
        expected: "baaa\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <string>
using namespace std;

void delChar(char str[], char c) {
    if (str[0] == '\0') return;
    if (str[0] == c) {
        for (int i = 0; str[i] != '\0'; ++i) str[i] = str[i + 1];
        delChar(str, c);
    } else {
        delChar(str + 1, c);
    }
}

int main() {
    char s[256];
    char c;
    cin >> s >> c;
    delChar(s, c);
    cout << s << '\n';
    return 0;
}
`,
    explanation:
      "递归检查当前位置；命中时先左移覆盖并继续检查同一位置，未命中时把首地址后移一位。",
  }),
  fullProgram("2016", "prog02", {
    sourceStatus: "official",
    sourceNote: "将 2016 商品类、运算符重载与友元平均价格题改写为完整判题程序",
    chapter: 11,
    topicIds: ["K53", "K54", "K55", "K51"],
    title: "商品合并与平均价格",
    prompt:
      "输入两行商品数据，每行为名称、进价、售价、数量。用一个商品类保存数据并合并两个对象，输出名称合并后的文本、总进价、总售价、总数量，再输出每件商品的平均进价和平均售价。价格保留两位小数。",
    starterCode: String.raw`#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

class Goods {
public:
    string name;
    double inPrice;
    double outPrice;
    int count;
    Goods operator+(const Goods &) const { return Goods{}; }

    // 声明构造函数、operator+，并按题意实现
};

int main() {
    Goods a, b;
    cin >> a.name >> a.inPrice >> a.outPrice >> a.count;
    cin >> b.name >> b.inPrice >> b.outPrice >> b.count;
    Goods total = a + b;
    cout << total.name << ' ' << fixed << setprecision(2) << total.inPrice
         << ' ' << total.outPrice << ' ' << total.count << '\n';
    cout << total.inPrice / total.count << ' ' << total.outPrice / total.count << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "desk 1280 1500 10\nchair 250 300 10\n",
        expected: "desk+chair 1530.00 1800.00 20\n76.50 90.00\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "pen 20 30 5\nbook 80 100 5\n",
        expected: "pen+book 100.00 130.00 10\n10.00 13.00\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <iomanip>
#include <string>
using namespace std;

class Goods {
public:
    string name;
    double inPrice = 0;
    double outPrice = 0;
    int count = 0;

    Goods() = default;
    Goods(const string &n, double in, double out, int c)
        : name(n), inPrice(in), outPrice(out), count(c) {}

    Goods operator+(const Goods &other) const {
        return Goods(name + "+" + other.name,
                     inPrice + other.inPrice,
                     outPrice + other.outPrice,
                     count + other.count);
    }
};

int main() {
    Goods a, b;
    cin >> a.name >> a.inPrice >> a.outPrice >> a.count;
    cin >> b.name >> b.inPrice >> b.outPrice >> b.count;
    Goods total = a + b;
    cout << total.name << ' ' << fixed << setprecision(2) << total.inPrice
         << ' ' << total.outPrice << ' ' << total.count << '\n';
    cout << total.inPrice / total.count << ' ' << total.outPrice / total.count << '\n';
    return 0;
}
`,
    explanation:
      "operator+ 累加三项价格/数量数据并构造合并对象；平均价格等于合并后的总价格除以总数量。",
  }),
  fullOutput("2017", "run01", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档",
    chapter: 10,
    topicIds: ["K45", "K48", "K62"],
    prompt:
      "写出输出：\nclass Point {\n  int x,y;\npublic:\n  Point(int a=1,int b=1):x(a),y(b){cout<<\"Point(\"<<x<<\",\"<<y<<\")\\n\";}\n  ~Point(){cout<<\"~Point(\"<<x<<\",\"<<y<<\")\\n\";}\n};\nint main(){ Point *p=new Point(3,4); { Point q(-5,7); } Point r(1,2); delete p; }",
    answer:
      "Point(3,4)\nPoint(-5,7)\n~Point(-5,7)\nPoint(1,2)\n~Point(3,4)\n~Point(1,2)",
    explanation:
      "局部对象 q 离开内层代码块立即析构；p 被 delete 时析构；自动对象 r 在 main 返回时最后析构。",
  }),
  fullOutput("2017", "run02", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档",
    chapter: 5,
    topicIds: ["K24", "K26", "K22"],
    prompt:
      "三个字符串先按字典序排序为 afternoon、apple、morning，再分别输出 str[0]、str[1]+1、str[2]+2。最终三行依次是什么？",
    answer: "afternoon\npple\nrning",
    explanation:
      "排序后依次输出首字符串、从 apple 第二个字符开始的 pple、从 morning 第三个字符开始的 rning。",
  }),
  fullOutput("2017", "run03", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档",
    chapter: 4,
    topicIds: ["K14", "K19"],
    prompt:
      "写出输出：\nclass A { int data; public: A(int i=0):data(i){} void setdata(int i){data=i;} void display(){if(data%2==0)cout<<data<<endl;} };\nA a[10];\nfor(int i=0;i<10;i++){int data=i*2-i; a[i].setdata(data/2);}\nfor(int i=0;i<10;i+=2) a[i].display();",
    answer: "0\n2\n4",
    explanation:
      "i*2-i 等于 i，整数除法后 a[i] 保存 i/2；只检查偶数下标 0、2、4、6、8，其中值为 0、1、2、3、4，display 只输出偶数 0、2、4。",
  }),
  fullOutput("2017", "run04", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档",
    chapter: 3,
    topicIds: ["K12"],
    prompt:
      "写出输出：\nint score[6]={90,70,88,92,55,68};\nfor(int i=0;i<6;i++) switch(score[i]/10){\ncase 9: cout<<\"A\";\ncase 8: cout<<'B'<<endl; break;\ncase 7: cout<<\"C\";\ndefault: cout<<'D'<<endl;\n}",
    answer: "AB\nCD\nB\nAB\nD\nD",
    explanation:
      "case 9 会贯穿到 case 8；70 先进入 case 7 再贯穿 default；其余按分值进入对应分支。",
  }),
  fullOutput("2017", "run05", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档",
    chapter: 6,
    topicIds: ["K28", "K30"],
    prompt:
      "写出输出：\nvoid f(int a,int &b){static int c=3; c+=c*2+3; b=a++;}\nint main(){int a[10]={3,15,9,8,12,35}; int b[40]={0};\nfor(int i=0;i<3;i++){f(a[i],b[i]); b[i]++; cout<<b[i]<<endl;}}",
    answer: "4\n16\n10",
    explanation:
      "b[i] 被赋为 a[i] 后自增 1 再输出；静态 c 虽不断变化，但 return 前未使用，因此不影响输出。",
  }),
  fullOutput("2017", "run06", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档",
    chapter: 2,
    topicIds: ["K07"],
    prompt:
      "写出 x1、x2、x3 三行输出：\nint x1=3,x2=4,x3=8;\ny1=\"sjtu\" || (x1-=6);\ny2=\"rose\" && (x2+=2);\ny3=5 && !(6/5) || (x3=0);",
    answer: "3\n6\n0",
    explanation:
      "非空字符串转 true，所以第一行右侧被短路，x1 不变；第二行右侧执行，x2=6；第三行 5&&!1 为 false，右侧 x3=0 执行。",
  }),
  fullFill("2017", "fill01", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档中的文件读取填空",
    chapter: 14,
    topicIds: ["K64"],
    prompt:
      "从 clients.txt 逐条读取 account、name、balance 并输出。补全打开文件、检查状态和循环读取：\n____①____;\nif(____②____){cerr<<\"File could not be opened\\n\"; exit(1);}\nwhile(____③____) outputLine(account,name,balance);",
    acceptedAnswers: [
      [
        'ifstream in("clients.txt")',
        'ifstream in( "clients.txt" )',
        'ifstream in("clients.txt");',
      ],
      ["!in", "!in.is_open()", "!in.good()"],
      ["in >> account >> name >> balance", "in>>account>>name>>balance"],
    ],
    explanation:
      "ifstream 用于输入；流对象可转换为 bool 表示状态；连续提取成功时循环继续。",
  }),
  fullFill("2017", "fill02", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档中的动态数组成绩统计填空",
    chapter: 7,
    topicIds: ["K35", "K18"],
    prompt:
      "补全动态成绩数组和平均值：\nint *score, num, sum;\ncin>>num;\nscore = ____①____;\nsum = ____②____;\n// 读入并累加 score[i]\naverage = ____③____;\n____④____;",
    acceptedAnswers: [
      ["new int[num]"],
      ["0"],
      ["(double)sum / num", "static_cast<double>(sum) / num"],
      ["delete [] score", "delete[] score"],
    ],
    explanation:
      "动态数组使用 new int[num] 并配对 delete[]；累加变量初始化 0；强制转换在除法前进行。",
  }),
  fullFill("2017", "fill03", {
    sourceStatus: "official",
    sourceNote: "答案据 2017 原答案文档中的汉诺塔递归填空",
    chapter: 6,
    topicIds: ["K29"],
    prompt:
      "补全汉诺塔递归：\nvoid Hanoi(int n,char start,char finish,char temp){\n  if(____①____) cout<<start<<\"->\"<<finish<<'\\t';\n  else {\n    Hanoi(n-1,____②____);\n    Hanoi(n-1,____③____);\n  }\n}",
    acceptedAnswers: [
      ["n == 1", "n==1"],
      [
        "start, temp, finish",
        "start,temp,finish",
      ],
      [
        "temp, finish, start",
        "temp,finish,start",
      ],
    ],
    explanation:
      "先把上面 n-1 个盘子移到 temp，再借助 start 把 temp 上的 n-1 个盘子移到 finish。",
  }),
  fullProgram("2017", "prog01", {
    sourceStatus: "official",
    sourceNote: "依据 2017 级数和题补全 stdin/stdout 判题环境",
    chapter: 4,
    topicIds: ["K18"],
    title: "计算阶乘倒数级数",
    prompt:
      "输入正整数 n，计算 1+1/2!+1/3!+…+1/n!。输出保留 6 位小数。",
    starterCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    // 维护当前阶乘倒数项并累加
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "3\n",
        expected: "1.666667\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "1\n",
        expected: "1.000000\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "5\n",
        expected: "1.716667\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    int n;
    cin >> n;
    double term = 1.0;
    double sum = 0.0;
    for (int i = 1; i <= n; ++i) {
        term /= i;
        sum += term;
    }
    cout << fixed << setprecision(6) << sum << '\n';
    return 0;
}
`,
    explanation:
      "第 i 项可直接由前一项除以 i 得到，避免重复计算阶乘，并使乘法、除法次数保持在 O(n)。",
  }),
  fullProgram("2017", "prog02", {
    sourceStatus: "official",
    sourceNote: "依据 2017 递归回文数题补全 stdin/stdout 判题环境",
    chapter: 6,
    topicIds: ["K29", "K18"],
    title: "递归判断回文数",
    prompt:
      "输入一个非负整数 n（不超过 2,000,000,000），只使用递归思想判断其十进制表示是否回文。是则输出 Yes，否则输出 No。",
    starterCode: String.raw`#include <iostream>
#include <string>
using namespace std;

bool isPalindrome(const string &s, int left, int right) {
    // 递归比较首尾字符
    return true;
}

int main() {
    string s;
    cin >> s;
    cout << (isPalindrome(s, 0, static_cast<int>(s.size()) - 1) ? "Yes" : "No") << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "12321\n",
        expected: "Yes\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "12320\n",
        expected: "No\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "7\n",
        expected: "Yes\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <string>
using namespace std;

bool isPalindrome(const string &s, int left, int right) {
    if (left >= right) return true;
    if (s[left] != s[right]) return false;
    return isPalindrome(s, left + 1, right - 1);
}

int main() {
    string s;
    cin >> s;
    cout << (isPalindrome(s, 0, static_cast<int>(s.size()) - 1) ? "Yes" : "No") << '\n';
    return 0;
}
`,
    explanation:
      "递归边界是左右下标相遇或交错；每次只需确认一对字符相等，再缩小问题。",
  }),
  fullProgram("2017", "prog03", {
    sourceStatus: "official",
    sourceNote: "依据 2017 SavingAccount 类题补全 stdin/stdout 判题环境",
    chapter: 10,
    topicIds: ["K50", "K55", "K45"],
    title: "自动编号银行账户",
    prompt:
      "依次输入两笔存款金额。创建两个账户，账号由 1 开始自动递增，并分别存入对应金额。按 `账号 余额` 的格式输出两个账户，余额保留两位小数。",
    starterCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class SavingAccount {
    const int no;
    double balance;
    static int totalNo;
public:
    // 补全构造函数、save 和输出接口
};

int SavingAccount::totalNo = 1;

int main() {
    double x, y;
    cin >> x >> y;
    // 创建账户并输出
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "100 150\n",
        expected: "1 100.00\n2 150.00\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "0 99.5\n",
        expected: "1 0.00\n2 99.50\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class SavingAccount {
    const int no;
    double balance;
    static int totalNo;
public:
    SavingAccount() : no(totalNo++), balance(0) {}
    void save(double amount) { balance += amount; }
    void print() const { cout << no << ' ' << fixed << setprecision(2) << balance << '\n'; }
};

int SavingAccount::totalNo = 1;

int main() {
    double x, y;
    cin >> x >> y;
    SavingAccount a, b;
    a.save(x);
    b.save(y);
    a.print();
    b.print();
    return 0;
}
`,
    explanation:
      "静态数据成员 totalNo 被所有账户共享，每次构造时通过初始化列表取得旧值并自增。",
  }),
  fullOutput("2018", "run01", {
    sourceStatus: "official",
    sourceNote: "答案据 2018 原答案文档",
    chapter: 2,
    topicIds: ["K03", "K04", "K08"],
    prompt:
      "程序把输入 Cwc3029! 中大写字母减 1、小写字母加 2、数字 1~9 减 1。写出输出：\nfor(int i=0;str[i]!='\\0';i++){\n if(str[i]>='A'&&str[i]<='Z')str[i]-=1;\n if(str[i]>='a'&&str[i]<='z')str[i]+=2;\n if(str[i]>'0'&&str[i]<='9')str[i]-=1;\n}",
    answer: "Bye2018!",
    explanation:
      "C->B，w/c 分别后移两位为 y/e，3、0、2、9 按条件变成 2、0、1、8，感叹号不变。",
  }),
  fullOutput("2018", "run02", {
    sourceStatus: "corrected",
    sourceNote: "按原答案给出的 swap 函数体计算；原答案同时列出未更新引用参数的错误口径",
    chapter: 6,
    topicIds: ["K28", "K30"],
    prompt:
      "写出两行输出：\nint swap(int &x,int *y,int z=1){\n int *a=&x; static int b=x; b+=2;\n *a=*a-z+b; return b;\n}\nint main(){int a=8,b=5;\n cout<<swap(a,&b)<<' '<<a<<' '<<b<<endl;\n cout<<swap(a,&b)<<' '<<a<<' '<<b<<endl;}",
    answer: "10 17 5\n12 28 5",
    explanation:
      "静态 b 第一次由 8 增到 10，第二次增到 12；引用参数 x 会保留修改，因此 a 依次变为 17、28。",
  }),
  fullOutput("2018", "run03", {
    sourceStatus: "official",
    sourceNote: "答案据 2018 原答案文档",
    chapter: 6,
    topicIds: ["K29"],
    prompt:
      "写出调用 foo(6)（参数 n 逐步减小）的输出：\nint foo(int n){int temp; switch(n){case 0: case 1:return 1; default:\n temp=(n-1)*foo(n-2); cout<<temp<<' '; return temp;}}",
    answer: "1 3 15",
    explanation:
      "递归返回顺序为 foo(0/1)=1、foo(2)=1、foo(4)=3、foo(6)=15，每一层返回前打印 temp。",
  }),
  fullOutput("2018", "run04", {
    sourceStatus: "official",
    sourceNote: "答案据 2018 原答案文档",
    chapter: 6,
    topicIds: ["K28"],
    prompt:
      "写出输出：\nvoid fun(int x,int *y,int &z){x=*y+z; *y=x+z; z=x+*y;}\nint main(){int a=1,b=2,c=3; fun(a,&b,c); cout<<a<<' '<<b<<' '<<c;}",
    answer: "1 8 13",
    explanation:
      "函数内 x=5 只改副本；随后 b=5+3=8，c=5+8=13；main 中的 a 仍为 1。",
  }),
  fullOutput("2018", "run05", {
    sourceStatus: "official",
    sourceNote: "答案据 2018 原答案文档",
    chapter: 10,
    topicIds: ["K46", "K47", "K55"],
    prompt:
      "写出输出：\nclass A{friend ostream& operator<<(ostream& os,const A& o){return os<<o.x+1;} int x;\npublic:A(int a):x(a){} A& operator=(const A&r){x=5*r.x;return *this;}};\nint main(){A a1(1),a2(2),a3=a1; a2=a1; cout<<a1<<\"  \"<<a2<<\"  \"<<a3;}",
    answer: "2  6  2",
    explanation:
      "a3=a1 是初始化，调用编译器生成的拷贝构造，x 为 1；a2=a1 调用自定义赋值，x=5。输出运算符打印 x+1。",
  }),
  fullOutput("2018", "run06", {
    sourceStatus: "official",
    sourceNote: "答案据 2018 原答案文档",
    chapter: 10,
    topicIds: ["K50", "K51"],
    prompt:
      "写出三行输出：\nclass Student{friend void fun(Student&); int num;double score;static int count;\npublic:Student(int i=0,double j=0):num(i),score(j){count++;}\nvoid Print(){cout<<num<<','<<score<<endl;}\nstatic void disp(Student &s){cout<<\"ss.count:\"<<s.count<<\" count:\"<<count<<endl;}};\nint Student::count=0;\nvoid fun(Student&s){s.num=2018;s.score=90;s.Print();}\nint main(){Student s1(1008,60),s2; s1.Print();fun(s2);Student::disp(s1);}",
    answer: "1008,60\n2018,90\nss.count:2 count:2",
    explanation:
      "两个对象构造后静态 count 为 2；友元函数可以修改 s2 的私有成员；静态函数通过任一对象访问静态成员结果都相同。",
  }),
  fullFill("2018", "fill01", {
    sourceStatus: "official",
    sourceNote: "答案据 2018 原答案文档中的字符串转整数填空",
    chapter: 5,
    topicIds: ["K24", "K18"],
    prompt:
      "完成把整数字符串转换为整数的函数：\nint fun(char *str){\n int num=0;\n while(____①____){\n  int digit=*str-'0';\n  num=____②____;\n  str++;\n }\n return num;\n}",
    acceptedAnswers: [
      [
        "*str != '\\0'",
        "*str!='\\0'",
        "*str >= '0' && *str <= '9'",
        "*str>='0'&&*str<='9'",
      ],
      ["num*10+digit", "num * 10 + digit"],
    ],
    explanation:
      "每读一位十进制数字，原有结果整体左移一位，再把新数字加到个位。",
  }),
  fullFill("2018", "fill02", {
    sourceStatus: "official",
    sourceNote: "答案据 2018 原答案文档中的递归三角形填空",
    chapter: 6,
    topicIds: ["K29", "K16"],
    prompt:
      "递归输出 n 行居中的星号三角形。补全递归边界、递归调用和每行星号数量：\nvoid print(int n){\n if(____①____) return;\n print(____②____);\n for(int i=0;i<total-n;i++) cout<<' ';\n for(int i=0;i<____③____;i++) cout<<'*';\n cout<<endl;\n}",
    acceptedAnswers: [
      ["n == 0", "n==0"],
      ["n - 1", "n-1"],
      ["2 * n - 1", "2*n-1"],
    ],
    explanation:
      "先递归输出上面的 n-1 行，再利用递减参数补足前导空格，并在第 n 层输出 2n-1 个星号。",
  }),
  fullProgram("2018", "prog02", {
    sourceStatus: "official",
    sourceNote: "将 2018 复数类乘法运算符重载题改写为完整判题程序",
    chapter: 11,
    topicIds: ["K53", "K54"],
    title: "复数乘法运算符重载",
    prompt:
      "输入两个复数 a+bi 和 c+di 的四个整数 a、b、c、d。用复数类及 operator* 计算乘积，按原卷格式输出：虚部非负时输出 `(实部+虚部i)`，虚部为负时输出 `(实部虚部i)`。",
    starterCode: String.raw`#include <iostream>
using namespace std;

class Complex {
    double real, image;
public:
    Complex(double r=0, double i=0):real(r), image(i) {}
    // 声明并实现复数乘法，再提供输出函数
};

int main() {
    double a,b,c,d;
    cin >> a >> b >> c >> d;
    // Complex x(a,b), y(c,d); 输出 x*y
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "1 2 3 4\n",
        expected: "(-5+10i)\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "2 0 0 -3\n",
        expected: "(0-6i)\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "0 -1 0 1\n",
        expected: "(1+0i)\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
using namespace std;

class Complex {
    double real, image;
public:
    Complex(double r=0, double i=0):real(r), image(i) {}
    Complex operator*(const Complex &other) const {
        return Complex(real * other.real - image * other.image,
                       real * other.image + image * other.real);
    }
    void output() const {
        cout << '(' << real;
        if (image >= 0) cout << '+';
        cout << image << "i)\n";
    }
};

int main() {
    double a,b,c,d;
    cin >> a >> b >> c >> d;
    Complex x(a,b), y(c,d);
    (x * y).output();
    return 0;
}
`,
    explanation:
      "复数乘法的实部为 ac-bd，虚部为 ad+bc；成员函数可直接访问两个对象的私有成员。",
  }),
  fullProgram("2018", "prog03", {
    sourceStatus: "official",
    sourceNote: "将 2018 Paper 类、动态内存和全局 operator== 题改写为完整判题程序",
    chapter: 10,
    topicIds: ["K51", "K52", "K54"],
    title: "论文相似性判断",
    prompt:
      "输入两篇论文的信息，每篇第一行为标题和字数，第二行为作者人数 m，随后是 m 个不含空格的作者名。创建 Paper 对象并保存动态作者列表；若两篇论文标题和字数都相同，输出 Match，否则输出 No Match。",
    starterCode: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

class Paper {
    string title;
    vector<string> authors;
    int words;
public:
    Paper(const string &t,const vector<string> &a,int w):title(t),authors(a),words(w){}
    // 声明全局 friend operator==
};

int main() {
    // 按规定格式读入两篇论文并比较
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "GoodPaper 12345\n2 Name1 Name2\nGoodPaper 12345\n3 Name3 Name2 Name4\n",
        expected: "Match\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "PaperA 100\n1 Alice\nPaperA 101\n1 Bob\n",
        expected: "No Match\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

class Paper {
    string title;
    vector<string> authors;
    int words;
public:
    Paper(const string &t,const vector<string> &a,int w):title(t),authors(a),words(w){}
    friend bool operator==(const Paper &a, const Paper &b) {
        return a.title == b.title && a.words == b.words;
    }
};

int main() {
    string t1,t2;
    int w1,w2,n1,n2;
    vector<string> a1,a2;
    cin >> t1 >> w1 >> n1;
    a1.resize(n1);
    for (string &name : a1) cin >> name;
    cin >> t2 >> w2 >> n2;
    a2.resize(n2);
    for (string &name : a2) cin >> name;
    Paper p1(t1,a1,w1), p2(t2,a2,w2);
    cout << (p1 == p2 ? "Match" : "No Match") << '\n';
    return 0;
}
`,
    explanation:
      "题目的相似判据只比较标题与字数；完整类题还要求动态保存作者列表，因此参考解使用 vector 管理可变长度作者数据。",
  }),
];

module.exports = questions;
