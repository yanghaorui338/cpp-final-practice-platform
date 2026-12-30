"use strict";

const {
  fullChoice,
  fullOutput,
  fullFill,
  fullProgram,
  optionsFromText,
} = require("./questions-full-common");

const questions = [];

function choice(paper, key, chapter, topicIds, prompt, options, answer, explanation) {
  questions.push(
    fullChoice(paper, key, {
      chapter,
      topicIds,
      prompt,
      options: optionsFromText(...options),
      answer,
      explanation,
    }),
  );
}

function output(paper, key, chapter, topicIds, prompt, answers, explanation) {
  questions.push(
    fullOutput(paper, key, {
      chapter,
      topicIds,
      prompt,
      acceptedAnswers: Array.isArray(answers) ? answers : [answers],
      explanation,
    }),
  );
}

function fill(paper, key, chapter, topicIds, prompt, acceptedAnswers, explanation) {
  questions.push(
    fullFill(paper, key, {
      chapter,
      topicIds,
      prompt,
      acceptedAnswers,
      explanation,
    }),
  );
}

function program(paper, key, chapter, topicIds, title, prompt, referenceCode, tests, explanation) {
  questions.push(
    fullProgram(paper, key, {
      chapter,
      topicIds,
      title,
      prompt,
      referenceCode,
      tests,
      explanation,
    }),
  );
}

// 2011 A 卷：精选题保留 q01-q08，其余 21 道归入完整题库。
choice(
  "2011",
  "q09",
  3,
  ["K07", "K11"],
  "ch 为 char 类型，判断 ch 是小写字母的正确表达式是：",
  ["'a' <= ch <= 'z'", "(ch >= 'a') && (ch <= 'z')", "(ch >= 'a') & (ch <= 'z')", "(ch >= 'a') || (ch <= 'z')"],
  "B",
  "C++ 不支持用连续关系运算符表达区间判断；必须用逻辑与连接两个独立比较。",
);
choice(
  "2011",
  "q10",
  8,
  ["K40"],
  "rear 指向单链表尾结点。把结点 p 链接到表尾并令 p 成为新尾结点，正确语句是：",
  ["rear->next=p->next; rear=p;", "rear->next=p; rear=p;", "rear->next=rear; p->next=p;", "(*rear).next=rear; (*p).next=p;"],
  "B",
  "先让原尾结点的 next 指向 p，再移动尾指针。",
);

output(
  "2011",
  "run01",
  3,
  ["K12", "K15"],
  `写出输出：
for (char ch='A'; ch<'H'; ++ch)
  switch(ch) {
    case 'A': case 'B': cout << ch;
    case 'C': cout << 'C' << endl; break;
    case 'D': case 'E': cout << ch << endl; break;
    case 'F': cout << ch;
    default: cout << ch << endl;
  }`,
  "AC\nBC\nC\nD\nE\nFF\nG",
  "A、B 会贯穿到 C；F 会贯穿到 default，因此各输出两次。",
);
output(
  "2011",
  "run02",
  4,
  ["K14", "K17"],
  `下列程序段会输出什么；若不会终止，请说明：
for (k=0; k<2; ++k);
for (m=0; m<=k; --m)
  cout << k << m << endl;`,
  [
    "无限循环；前三行是 20、21、22，之后依次输出 2-1、2-2、…",
    "无限循环；前三行：20\n21\n22\n随后输出 2-1、2-2、…",
  ],
  "第一个 for 结束后 k=2；第二个循环的 m 从 0、1、2 后继续减为负数，始终不大于 k，故不会终止。",
);
output(
  "2011",
  "run03",
  7,
  ["K24", "K33"],
  `写出输出：
char a[10]={'a','b','c','d','e','f','7','8','9',0};
char *p=a+8;
cout << (p-2);`,
  "789",
  "p-2 仍是指向第 6 个字符 '7' 的 char*，ostream 把它当作 C 字符串输出。",
);
output(
  "2011",
  "run04",
  2,
  ["K08", "K09"],
  `程序输入任意华氏温度 f，却总输出摄氏温度 0：
int c,f;
cin >> f;
c = 5 / 9 * (f - 32);
指出原因。`,
  [
    "5/9 是整数除法，结果为 0，所以整个乘积为 0。应写成 5.0/9*(f-32) 或 5*(f-32)/9.0。",
    "整数除法 5/9 的结果是 0，应使用浮点除法 5.0/9。",
  ],
  "两个整数相除执行截断除法；只有至少一个操作数为浮点数时，才会进行浮点除法。",
);
output(
  "2011",
  "run05",
  5,
  ["K19", "K33"],
  `写出输出：
int a[3]={1,2,3}, *p=a, i, b[6];
b[0]=*p;
p++; b[1]=*p;
b[2]=*p;
b[3]=*(p-1);
b[4]=(*p)+1;
b[5]=*(p+1);
for(i=0;i<6;i++) cout << b[i] << " ";`,
  "1 2 2 1 3 3",
  "p 指向 a[1] 后，*p=2，p-1 指向 a[0]，p+1 指向 a[2]。",
);
output(
  "2011",
  "run06",
  6,
  ["K28", "K30"],
  `写出输出：
void foo(int &c) { static int a=1; c += a++; }
int main() {
  int a; int &b=a; a=20;
  foo(a); cout << a << endl;
  foo(++b); cout << a << endl;
}`,
  "21\n24",
  "第一次加静态变量 1，第二次先执行 ++b 使 a 变为 22，再加静态变量 2。",
);
output(
  "2011",
  "run07",
  6,
  ["K31"],
  `函数模板 avg 的循环实际写成 if(maxv < x[i]) maxv=x[i];。写出输出：
int a[]={4,5,2,8,9,3};
double b[]={3.5,6.7,2,5.2,9.2};
cout << "average of A: " << avg(a,6) << endl;
cout << "average of B: " << avg(b,5) << endl;`,
  "average of A: 9\naverage of B: 9.2",
  "函数名虽为 avg，函数体实现的是最大值；模板分别实例化为 int 和 double 版本。",
);
output(
  "2011",
  "run08",
  6,
  ["K29"],
  `写出输出：
int f(int n) {
  if (n==0 || n==1) return 1;
  return 2*f(n-1)+f(n-2);
}
cout << f(4) << endl;`,
  "17",
  "依次得到 f(2)=3、f(3)=7、f(4)=17。",
);
output(
  "2011",
  "run09",
  5,
  ["K18", "K24"],
  `说明程序功能，并写出输入 12345 时的输出：
char ch[10];
cin >> ch;
int num=0;
for(int i=0; ch[i]!='\\0'; ++i)
  num=num*10+ch[i]-'0';
cout << num << endl;`,
  [
    "功能是把十进制数字字符串转换成整数；输出 12345",
    "把数字字符串转换为对应整数；12345",
  ],
  "每读一位，把已有结果乘 10，再加该字符与 '0' 的差值。",
);
output(
  "2011",
  "run10",
  6,
  ["K29", "K18"],
  "Hanoi(n) 每移动一个盘子计 1 秒。Hanoi(64) 的移动次数为 2^64-1，问共需多少秒？",
  "18446744073709551615 秒",
  "汉诺塔递归满足 T(n)=2T(n-1)+1，T(1)=1，因此 T(n)=2^n-1。",
);

fill(
  "2011",
  "fill01",
  7,
  ["K33", "K18"],
  `补全命令行参数求平均数的程序：
int main(int argc,char *argv[]) {
  char *tmp; int sum=0,value;
  for(int i=1; ____①____; ____②____) {
    value=0; tmp=argv[i];
    while(____③____) {
      value=____④____;
      ++tmp;
    }
    sum+=value;
  }
  cout << sum/(argc-1) << endl;
}`,
  [
    ["i<argc", "i <= argc - 1"],
    ["++i", "i++"],
    ["*tmp!='\\0'", "*tmp != 0"],
    ["value*10+*tmp-'0'", "value * 10 + (*tmp - '0')"],
  ],
  "argv[1] 到 argv[argc-1] 才是数据；逐字符按十进制累积，空字符结束。",
);
fill(
  "2011",
  "fill02",
  5,
  ["K22", "K29"],
  `补全递归选择排序：
void sort(int array[],int n) {
  int i,min,tmp;
  if(n>1) {
    min=0;
    for(i=0;i<n;++i)
      if(____①____) min=i;
    if(____②____) {
      tmp=array[0]; array[0]=array[min]; array[min]=tmp;
    }
    sort(____③____);
  }
}`,
  [
    ["array[i]<array[min]", "array[i] < array[min]"],
    ["min!=0", "min != 0"],
    ["array+1,n-1", "array + 1, n - 1", "&array[1],n-1"],
  ],
  "每轮把剩余区间最小值放到首位置，然后递归处理后 n-1 个元素。",
);
fill(
  "2011",
  "fill03",
  7,
  ["K26", "K35"],
  `补全动态字符串连接函数：
char *conj(char *s,char *t) {
  char *p,*q;
  p=q=____①____;
  while(*s) ____②____;
  while(*t) { *q=____③____; ++q; ++t; }
  *q='\\0';
  ____④____;
}`,
  [
    ["new char[strlen(s)+strlen(t)+1]", "new char[strlen(s) + strlen(t) + 1]"],
    ["*q++=*s++", "*q++ = *s++"],
    ["*t"],
    ["return p"],
  ],
  "先为两个字符串及结束符申请独立空间，复制完成后返回首地址。",
);
fill(
  "2011",
  "fill04",
  2,
  ["K06", "K08", "K33"],
  "写出完成下列任务的 C++ 表达式：①n 的个位数；②去掉 n 的个位数；③商和余数分别存入 c、d；④char 型 ch 的小写字母转大写；⑤double 型 d 四舍五入为整数；⑥判断指针 p 是否为空。",
  [
    ["n%10", "n % 10"],
    ["n/10", "n / 10"],
    ["c=a/b,d=a%b", "c = a / b, d = a % b"],
    ["ch-'a'+'A'", "ch - 'a' + 'A'", "toupper(ch)"],
    ["int(d+0.5)", "int(d + 0.5)", "static_cast<int>(d+0.5)"],
    ["p==NULL", "p == nullptr", "!p"],
  ],
  "拆位用除法和取余；ASCII 字母大小写相差 'a'-'A'；非负浮点数四舍五入可加 0.5 后截断。",
);
fill(
  "2011",
  "fill05",
  3,
  ["K12"],
  `把连续 if 改写为一个 switch。对 E/e 执行 ++countE，对 A/a 执行 ++countA，对 I/i 执行 ++countI，其他字符输出 error。按顺序补全 case 标签：
switch(ch) {
  case ____①____: ++countE; break;
  case ____②____: ++countA; break;
  case ____③____: ++countI; break;
  default: cout << "error";
}`,
  [
    ["'E':case'e'", "'E': case 'e'", "'e':case'E'"],
    ["'A':case'a'", "'A': case 'a'", "'a':case'A'"],
    ["'I':case'i'", "'I': case 'i'", "'i':case'I'"],
  ],
  "switch 的多个 case 可以共用同一段语句；每个分支后加 break 防止贯穿。",
);
fill(
  "2011",
  "fill06",
  4,
  ["K14", "K18"],
  "只填写 for 的控制行：①k 从 1 计数到 100；②k 从 1 每次加 2 到 99；③k 从 0 每次加 7，直到成为三位数后停止；④k 从 100 递减到 0；⑤字符 ch 从 'a' 遍历到 'z'。",
  [
    ["for(k=1;k<=100;++k)", "for (k = 1; k <= 100; ++k)"],
    ["for(k=1;k<=99;k+=2)", "for (k = 1; k <= 99; k += 2)"],
    ["for(k=0;k<100;k+=7)", "for (k = 0; k < 100; k += 7)"],
    ["for(k=100;k>=0;--k)", "for (k = 100; k >= 0; --k)"],
    ["for(ch='a';ch<='z';++ch)", "for (ch = 'a'; ch <= 'z'; ++ch)"],
  ],
  "循环控制行分别确定初值、继续条件和步长；注意“直到成为三位数”意味着三位数不进入循环。",
);

program(
  "2011",
  "prog01",
  4,
  ["K16", "K18"],
  "ABCD × E = DCBA",
  "四位正整数 ABCD 乘以一位数 E 后得到其逆序数 DCBA。A、B、C、D、E 是互不相同的数字，且 A、E 非零。输出满足条件的一组 A B C D E（空格分隔）。",
  String.raw`#include <iostream>
using namespace std;

int main() {
    for (int A = 1; A <= 9; ++A)
        for (int B = 0; B <= 9; ++B)
            for (int C = 0; C <= 9; ++C)
                for (int D = 0; D <= 9; ++D)
                    for (int E = 1; E <= 9; ++E) {
                        int digits[5] = {A, B, C, D, E};
                        bool distinct = true;
                        for (int i = 0; i < 5; ++i)
                            for (int j = i + 1; j < 5; ++j)
                                if (digits[i] == digits[j]) distinct = false;
                        int value = 1000 * A + 100 * B + 10 * C + D;
                        int reverse = 1000 * D + 100 * C + 10 * B + A;
                        if (distinct && value * E == reverse) {
                            cout << A << ' ' << B << ' ' << C << ' ' << D << ' ' << E << '\n';
                            return 0;
                        }
                    }
    return 0;
}
`,
  [
    { name: "公开样例", input: "", expected: "2 1 7 8 4\n", public: true },
    { name: "隐藏测试", input: "", expected: "2 1 7 8 4\n", public: false },
  ],
  "枚举 A 到 E 并在得到 2178×4=8712 时立即结束。",
);
program(
  "2011",
  "prog02",
  4,
  ["K18"],
  "级数计算平方根",
  "输入 x 和误差 epsilon，利用二项式级数计算 sqrt(1+x)：\n1 + x/2 - x^2/8 + x^3/16 - ...\n当新增项绝对值小于 epsilon 时停止，输出 6 位小数。保证 -0.9 < x <= 2 且 0<epsilon<1。",
  String.raw`#include <iostream>
#include <iomanip>
#include <cmath>
using namespace std;

int main() {
    double x, eps;
    cin >> x >> eps;
    double sum = 1.0;
    double term = 1.0;
    for (int n = 1; ; ++n) {
        term *= x * (0.5 - (n - 1)) / n;
        sum += term;
        if (fabs(term) < eps) break;
    }
    cout << fixed << setprecision(6) << sum << '\n';
}
`,
  [
    { name: "公开样例", input: "0.25 1e-8\n", expected: "1.118034\n", public: true },
    { name: "隐藏测试1", input: "0 1e-9\n", expected: "1.000000\n", public: false },
    { name: "隐藏测试2", input: "-0.36 1e-9\n", expected: "0.800000\n", public: false },
  ],
  "相邻项可用 binomial(1/2,n)x^n 的递推式计算；停止条件检查新增项而不是部分和。",
);
program(
  "2011",
  "prog03",
  6,
  ["K19", "K24", "K29", "K32"],
  "Julian 日期转换",
  "输入年份 year 和该年第几天 day，输出对应的英文月份缩写和日，例如 Mar 8。正确判断闰年；若 day 不在 1 到当年天数之间，输出 INVALID。",
  String.raw`#include <iostream>
#include <string>
using namespace std;

int main() {
    int year, day;
    cin >> year >> day;
    const string names[] = {"Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"};
    int days[] = {31,28,31,30,31,30,31,31,30,31,30,31};
    bool leap = (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);
    if (leap) days[1] = 29;
    if (day < 1) { cout << "INVALID\n"; return 0; }
    for (int month = 0; month < 12; ++month) {
        if (day <= days[month]) {
            cout << names[month] << ' ' << day << '\n';
            return 0;
        }
        day -= days[month];
    }
    cout << "INVALID\n";
}
`,
  [
    { name: "公开样例", input: "2000 60\n", expected: "Feb 29\n", public: true },
    { name: "隐藏测试1", input: "1900 60\n", expected: "Mar 1\n", public: false },
    { name: "隐藏测试2", input: "2001 365\n", expected: "Dec 31\n", public: false },
    { name: "隐藏测试3", input: "2000 370\n", expected: "INVALID\n", public: false },
  ],
  "先根据世纪闰年规则修正二月天数，再依次扣除每月天数定位月份。",
);

// 2012 年：精选题保留 q01-q04，其余 10 道归入完整题库。
choice(
  "2012",
  "q05",
  12,
  ["K59"],
  "C++ 的编译时多态和运行时多态分别主要通过什么实现？",
  ["重载和虚函数", "重载和重载", "虚函数和重载", "虚函数和虚函数"],
  "A",
  "函数/运算符重载在编译时完成绑定；虚函数通过运行时的动态绑定实现多态。",
);
choice(
  "2012",
  "q06",
  11,
  ["K53"],
  "若 operator+ 被声明为全局友元函数，则表达式 obj1+obj2 被解释为：",
  ["+(obj1,obj2)", "operator+(obj1,obj2)", "obj2.operator+(obj1)", "obj1.operator+(obj2)"],
  "B",
  "非成员重载以 operator+ 函数形式调用；成员重载才会写成 obj1.operator+(obj2)。",
);
choice(
  "2012",
  "q07",
  12,
  ["K60"],
  "关于纯虚函数和抽象类，错误的是：",
  [
    "抽象类可定义构造函数但通常不能直接实例化",
    "纯虚函数使用 =0 声明",
    "只实现部分纯虚函数的派生类仍可能是抽象类",
    "基类含纯虚函数后，所有派生类都自动成为具体类",
  ],
  "D",
  "派生类只有在实现继承层次中的全部纯虚函数后，才成为可实例化的具体类。",
);

output(
  "2012",
  "run01",
  6,
  ["K21", "K29"],
  `写出输出：
void function(int b[],int size) {
  if(size>0) {
    function(&b[1],size-1);
    cout << b[0] << endl;
  }
}
int a[5]={10,20,30,40,50};
function(a,5);`,
  "50\n40\n30\n20\n10",
  "递归先处理后面的元素，回到当前层后再输出 b[0]，因此顺序反转。",
);
output(
  "2012",
  "run02",
  12,
  ["K57", "K59", "K62"],
  `写出输出：
class FirstLevel {
public:
  FirstLevel(int count=12){cout<<"FirstLevel Constructor:"<<count<<endl;}
  virtual void print()const{cout<<"FirstLevel print"<<endl;}
  ~FirstLevel(){cout<<"FirstLevel Destructor"<<endl;}
};
class SecondLevel:public FirstLevel {
public:
  SecondLevel(int count=5){cout<<"SecondLevel Constructor:"<<count<<endl;}
  void print()const{cout<<"SecondLevel print"<<endl;}
};
class ThirdLevel:public SecondLevel {
public:
  ThirdLevel(int count=33){cout<<"ThirdLevel Constructor:"<<count<<endl;}
  void print()const{cout<<"ThirdLevel print"<<endl;}
};
int main(){ThirdLevel third(41);FirstLevel& first=third;first.print();}`,
  "FirstLevel Constructor:12\nSecondLevel Constructor:5\nThirdLevel Constructor:41\nThirdLevel print\nFirstLevel Destructor",
  "构造从最基类到最派生类；print 为虚函数，通过基类引用动态调用 ThirdLevel 版本；基类析构函数不是虚函数。",
);
output(
  "2012",
  "run03",
  12,
  ["K31", "K57", "K59"],
  `写出输出：
template<class T> class Base {
public:
  void SetB(T val=0){Bitem=val;}
  virtual void Print(){cout<<Bitem<<endl;}
  T GetB(){return Bitem;}
private:T Bitem;
};
template<class T1,class T2> class Derived:public Base<T1> {
public:
  void SetD(T1 v1=0,T2 v2=0){Ditem=v2;SetB(v1);}
  void Print(){cout<<Ditem<<""<<GetB()<<endl;}
private:T2 Ditem;
};
Derived<char*,double> d1;
d1.SetD("My God!",57.5);
Base<char*> b=d1;
b.Print(); d1.Print();
Derived<char*,char*> d2;
d2.SetD("You are your God!","Work hard!");
d2.Print();
Derived<char*,int> d3;
d3.SetD("more more passed!",60);
Base<char*> *pb=&d3;
pb->Print(); d3.Print();`,
  "My God!\n57.5My God!\nWork hard!You are your God!\nmore more passed!\n60more more passed!",
  "b 是切片后的 Base 对象；pb 指向 Derived 时，Print 为虚函数并调用派生版本。",
);
output(
  "2012",
  "run04",
  10,
  ["K45", "K48"],
  `写出输出：
class A {
  int x,y;
public:
  A(){x=y=0;cout<<"Default Constructor called."<<endl;}
  A(int xx,int yy){x=xx;y=yy;cout<<"Constructor called."<<endl;}
  ~A(){cout<<"Destructor called."<<endl;}
};
int main(){
  A *p1=new A;
  delete p1;
  p1=new A(1,2);
  delete p1;
}`,
  "Default Constructor called.\nDestructor called.\nConstructor called.\nDestructor called.",
  "每个 new 都显式 delete，因此两次构造后立即各调用一次析构。",
);

fill(
  "2012",
  "fill01",
  5,
  ["K19", "K14"],
  `补全打印数组中全部成绩并求总分的程序：
int score[NUM_STUDENT];
int total=0;
for(i=0; ____①____; ____②____) {
  cout << ____③____ << endl;
  total += ____④____;
}
cout << "Total: " << total << endl;`,
  [
    ["i<NUM_STUDENT", "i < NUM_STUDENT"],
    ["++i", "i++"],
    ["score[i]"],
    ["score[i]"],
  ],
  "数组下标从 0 到 NUM_STUDENT-1；循环中同时输出并累计当前元素。",
);
fill(
  "2012",
  "fill02",
  10,
  ["K50"],
  `补全 MyClass，使所有对象共享类标识 12345：
class MyClass {
  int group[NUM];
  ____①____ int classID;
public:
  static int GetClassID(){return classID;}
};
____②____ = 12345;`,
  [
    ["static"],
    ["int MyClass::classID", "int MyClass::classID"],
  ],
  "类的静态数据成员由所有对象共享，并且必须在类外恰好定义一次。",
);

program(
  "2012",
  "prog01",
  11,
  ["K31", "K35", "K45", "K46", "K47", "K56"],
  "类模板 Array",
  "实现类模板 Array<T>，至少包含构造函数、拷贝构造函数、深拷贝赋值、析构函数、operator[] 和 size()。输入第一行 n，随后 n 个整数。输出原数组各元素，再输出深拷贝数组各元素，各占一行，元素间一个空格。",
  String.raw`#include <iostream>
#include <vector>
using namespace std;

template<class T>
class Array {
    T* data;
    int count;
public:
    explicit Array(int n=0):data(n?new T[n]:nullptr),count(n){}
    Array(const Array& other):data(other.count?new T[other.count]:nullptr),count(other.count){
        for(int i=0;i<count;++i) data[i]=other.data[i];
    }
    Array& operator=(const Array& other){
        if(this==&other) return *this;
        T* fresh=other.count?new T[other.count]:nullptr;
        for(int i=0;i<other.count;++i) fresh[i]=other.data[i];
        delete[] data;
        data=fresh;count=other.count;return *this;
    }
    ~Array(){delete[] data;}
    T& operator[](int i){return data[i];}
    const T& operator[](int i) const {return data[i];}
    int size() const {return count;}
};

int main(){
    int n;cin>>n;
    Array<int> a(n);
    for(int i=0;i<n;++i)cin>>a[i];
    Array<int> b=a;
    for(int i=0;i<a.size();++i)cout<<a[i]<<(i+1==a.size()?'\n':' ');
    if(n==0)cout<<'\n';
    for(int i=0;i<b.size();++i)cout<<b[i]<<(i+1==b.size()?'\n':' ');
    if(n==0)cout<<'\n';
}
`,
  [
    { name: "公开样例", input: "5\n4 1 3 2 5\n", expected: "4 1 3 2 5\n4 1 3 2 5\n", public: true },
    { name: "隐藏测试1", input: "1\n9\n", expected: "9\n9\n", public: false },
    { name: "隐藏测试2", input: "0\n", expected: "\n\n", public: false },
  ],
  "拷贝构造和赋值都必须独立分配并复制元素；析构释放动态数组。",
);

module.exports = questions;
