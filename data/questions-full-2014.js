"use strict";

const {
  fullChoice,
  fullOutput,
  fullFill,
  fullProgram,
  optionsFromText,
} = require("./questions-full-common");

const questions = [];

function choice(paper, key, chapter, topicIds, prompt, options, answer, explanation, extra = {}) {
  questions.push(
    fullChoice(paper, key, {
      chapter,
      topicIds,
      prompt,
      options: optionsFromText(...options),
      answer,
      explanation,
      ...extra,
    }),
  );
}

function output(paper, key, chapter, topicIds, prompt, answers, explanation, extra = {}) {
  questions.push(
    fullOutput(paper, key, {
      chapter,
      topicIds,
      prompt,
      acceptedAnswers: Array.isArray(answers) ? answers : [answers],
      explanation,
      ...extra,
    }),
  );
}

function fill(paper, key, chapter, topicIds, prompt, acceptedAnswers, explanation, extra = {}) {
  questions.push(
    fullFill(paper, key, {
      chapter,
      topicIds,
      prompt,
      acceptedAnswers,
      explanation,
      ...extra,
    }),
  );
}

function program(paper, key, question) {
  questions.push(
    fullProgram(paper, key, {
      sourceStatus: "ai_supplement",
      sourceNote: "2014 原答案不完整；根据原卷题意补全答案并建立 stdin/stdout 判题环境",
      ...question,
    }),
  );
}

// 2014 A 卷：精选题保留 q01、q02、q03、run01，余下 22 道只进入完整题库。
choice(
  "2014-1",
  "q04",
  8,
  ["K40"],
  "在单链表中，p 指向某结点，s 是 p 的后继结点。删除 s 并释放其空间，正确的语句是：",
  [
    "delete s;",
    "p->next=s->next;",
    "p->next=NULL;",
    "p->next=s->next; delete s;",
  ],
  "D",
  "先把 p 的 next 绕过 s，再释放 s；只改指针不释放会泄漏，只释放会让链表断裂。",
);
choice(
  "2014-1",
  "q05",
  4,
  ["K14", "K17"],
  "下列循环中，循环体执行次数与其他三项不同的是：",
  [
    "int i=0; while(++i<100) { /* body */ }",
    "for(int i=0;i<100;++i) { /* body */ }",
    "for(int i=100;i>=1;--i) { /* body */ }",
    "int i=0; while(i++<100) { /* body */ }",
  ],
  "A",
  "A 在判断前先自增，第一次执行时 i 为 1，因此只执行 99 次；其余都执行 100 次。",
);
choice(
  "2014-1",
  "q06",
  10,
  ["K51"],
  "在类中声明友元函数时，下列说法正确的是：",
  [
    "必须位于私有区",
    "必须位于公有区",
    "必须写在类的最前面",
    "可以写在类中任意访问区",
  ],
  "D",
  "friend 声明的位置不影响访问授权；它可以在 private、protected 或 public 区出现。",
);
choice(
  "2014-1",
  "q07",
  10,
  ["K45", "K44"],
  '假定 AB 是一个类，执行 "AB r1=3;" 时会自动调用该类：',
  [
    "带一个整型参数的构造函数",
    "无参构造函数",
    "赋值运算符重载函数",
    "拷贝构造函数",
  ],
  "A",
  "用整数 3 初始化对象时会寻找可由 int 调用的转换构造函数；这通常是带一个整型参数的构造函数。",
);
choice(
  "2014-1",
  "q08",
  12,
  ["K58"],
  "类 D 是类 B 的公有派生类，声明 B b,*pb; D d,*pd;，下列不符合赋值兼容规则的是：",
  ["pb=&b;", "pd=&b;", "pb=&d;", "pd=&d;"],
  "B",
  "公有派生允许把 D* 当作 B* 使用，但 B 对象没有 D 的完整部分，不能把 B* 赋给 D*。",
);
choice(
  "2014-1",
  "q09",
  10,
  ["K48"],
  "假定 AB 是一个类，执行 AB a(2), b[3], *p[4]; 时，共调用多少次该类的默认构造函数？",
  ["3", "4", "7", "8"],
  "A",
  "b 中的 3 个对象会默认构造；a 调用带参构造，p 只是 4 个未初始化的对象指针。",
);
choice(
  "2014-1",
  "q10",
  5,
  ["K19", "K24"],
  "若有 char s[]={'1','2','0',0,'4','5'};，执行 cout<<s; 的输出是：",
  ["1230045", "120", "120045", "123"],
  "B",
  "字符数组按 C 字符串输出，遇到数值为 0 的空字符即停止，因此只输出 120。",
);

output(
  "2014-1",
  "run02",
  6,
  ["K28"],
  `写出输出：
int a[]={0,1,2,3,4};
int f1(int &i){++i;return i;}
int f2(int i){++i;return i;}
int main(){
  cout<<f1(a[2])<<endl;
  cout<<f2(a[3])<<endl;
  for(int i=0;i<5;++i) cout<<a[i]<<" ";
}`,
  "3\n4\n0 1 3 3 4 ",
  "引用参数 f1 把 a[2] 从 2 改为 3；值参数 f2 只修改副本，所以 a[3] 仍为 3。",
);
output(
  "2014-1",
  "run03",
  7,
  ["K24", "K33"],
  `简述函数的功能：
bool WhatIsThis(const char *s1,const char *s2){
  for(;*s1!='\\0'&&*s2!='\\0';++s1,++s2){
    if(*s1>*s2) return true;
    if(*s1<*s2) return false;
  }
  if(*s2=='\\0') return true;
  return false;
}`,
  ["判断字符串 s1 的字典序是否大于 s2", "判断 s1 是否按字典序大于 s2", "按字典序比较 s1 和 s2，返回 s1>s2"],
  "函数逐字符比较，首个不同字符决定大小；公共前缀相同时，s2 先结束说明 s1 更长，因此 s1 字典序更大。",
);
output(
  "2014-1",
  "run04",
  11,
  ["K56", "K55"],
  `写出输出：
class coord{
  int x,y;
public:
  coord(int i=0,int j=0){x=i;y=j;}
  void print()const{cout<<"x:"<<x<<",y:"<<y<<endl;}
  coord& operator++(){++x;++y;return *this;}
  coord operator++(int){coord tmp=*this;++x;++y;return tmp;}
};
int main(){
  coord ob(5,10);
  ob.print(); (++ob).print(); ob.print();
  (ob++).print(); ob.print();
}`,
  "x:5,y:10\nx:6,y:11\nx:6,y:11\nx:6,y:11\nx:7,y:12",
  "前置 ++ 返回自增后的当前对象；后置 ++ 返回自增前的副本，但对象本身已经增加。",
);
output(
  "2014-1",
  "run05",
  10,
  ["K45", "K46", "K55"],
  `写出输出：
class A{
  friend ostream& operator<<(ostream& os,const A& obj){
    os<<obj.x<<" "<<obj.y<<endl;return os;
  }
  int x,y;
public:
  A(int xx=0,int yy=0):x(xx),y(yy){cout<<"A..."<<x<<" "<<y<<endl;}
  A(const A& obj){x=obj.x+1;y=obj.y+2;}
  ~A(){cout<<"~A..."<<x<<" "<<y<<endl;}
};
int main(){
  A al,*ap;
  ap=new A(al);
  cout<<al<<*ap;
  al=*ap;
  cout<<al<<*ap;
  delete ap;
}`,
  "A...0 0\n0 0\n1 2\n1 2\n1 2\n~A...1 2\n~A...1 2",
  "默认构造产生 (0,0)，拷贝构造产生 (1,2)；两次流输出共四行，最后分别析构动态对象和 al。",
);
output(
  "2014-1",
  "run06",
  15,
  ["K67"],
  `写出输出：
int f(int i) throw(int){
  if(i%2) throw i/2;
  return i;
}
int main(){
  double s1=0,s2=0;
  for(int i=1;i<=10;i++)
    try{s1+=f(i);}catch(int d){s2+=d;}
  cout<<s1<<" "<<s2<<endl;
}`,
  "30 10",
  "偶数正常返回并累加到 s1；奇数抛出 i/2，依次把 0、1、2、3、4 累加到 s2。",
);
output(
  "2014-1",
  "run07",
  12,
  ["K57", "K59", "K61"],
  `写出输出：
class A{
  int a;
public:
  A(int x=0):a(x){cout<<"constructing A !"<<endl;}
  virtual ~A(){cout<<"destructing A !"<<endl;}
  void show(){cout<<"a="<<a<<endl;}
};
class B:public A{
  int b;
public:
  B(int x):A(x+2),b(x){cout<<"constructing B!"<<endl;}
  void show(){A::show();cout<<"b="<<b<<endl;}
  ~B(){cout<<"deconstructing B!"<<endl;}
};
int main(){
  B obj(5);
  A* p=new B(obj);
  obj.show(); p->show(); delete p;
}`,
  "constructing A !\nconstructing B!\na=7\nb=5\na=7\ndestructing A !\ndeconstructing B!\ndestructing A !",
  "B(obj) 隐式复制构造时不打印；show 不是虚函数，p->show() 调用 A::show。虚析构保证 delete p 先执行 B 析构。",
);
output(
  "2014-1",
  "run08",
  10,
  ["K50"],
  `写出输出：
class cat{
  double weight;
  static double total_weight;
  static double total_number;
public:
  cat(double w){weight=w;total_weight+=w;total_number++;}
  static void total_disp(){
    cout<<total_number<<" cats total weight "<<total_weight<<" pounds"<<endl;
  }
};
double cat::total_weight=0;
double cat::total_number=0;
int main(){cat w1(2.0),w2(2.9),w3(w1);cat::total_disp();}`,
  "2 cats total weight 4.9 pounds",
  "隐式拷贝构造不会执行 w3 的普通构造函数，因此计数只增加两次，重量累计 2.0+2.9=4.9。",
);
output(
  "2014-1",
  "run09",
  11,
  ["K55", "K54", "K56"],
  `写出输出：
class Complex{
  friend Complex operator+(const Complex& a,const Complex& b){
    return Complex(a.real+b.real,a.imaginary+b.imaginary);
  }
  friend Complex operator-(const Complex& a,const Complex& b){
    return Complex(a.real-b.real,a.imaginary-b.imaginary);
  }
  friend ostream& operator<<(ostream& os,const Complex& x){
    os<<'('<<x.real<<','<<x.imaginary<<')';return os;
  }
  double real,imaginary;
public:
  Complex(double r=0,double i=0):real(r),imaginary(i){}
  operator double()const{return real;}
};
int main(){
  Complex x,y(4.2,8.2),z(2.1,1.1);
  cout<<x<<y<<z<<endl;
  x=y+z;cout<<x<<y<<z<<endl;
  x=y-z;cout<<x<<y<<z<<endl;
  cout<<x/y<<endl;
}`,
  "(0,0)(4.2,8.2)(2.1,1.1)\n(6.3,9.3)(4.2,8.2)(2.1,1.1)\n(2.1,7.1)(4.2,8.2)(2.1,1.1)\n0.5",
  "复数的加减逐分量完成；没有 operator/，x/y 通过 double 类型转换变为 2.1/4.2。",
);
output(
  "2014-1",
  "run10",
  12,
  ["K31", "K59"],
  `写出输出：
template<class T> class Base{
protected:
  T Bitem;
public:
  Base(T val=0):Bitem(val){}
  virtual void Print(){cout<<Bitem<<endl;}
  T GetB(){return Bitem;}
};
template<class T1,class T2> class Derived:public Base<T1>{
  T2 Ditem;
public:
  Derived(T1 v1=0,T2 v2=0):Base<T1>(v1),Ditem(v2){}
  void Print(){cout<<Ditem<<" "<<this->GetB()<<endl;}
};
int main(){
  Derived<char*,double> d1("abc",55.5);
  Base<char*> b=d1;
  b.Print();
  d1.Print();
  Derived<char*,int> d3("ppp",90);
  Base<char*>* pb=&d3;
  pb->Print();
}`,
  "abc\n55.5 abc\n90 ppp",
  "Base<char*> b=d1 发生对象切片；pb 指向派生对象且 Print 是虚函数，因此动态绑定到 Derived::Print。",
);

fill(
  "2014-1",
  "fill01",
  6,
  ["K28"],
  `补全交换程序，使输入 a=56、b=45 时输出 a=45 b=56：
void swap(int &a,int &b){
  int tmp;
  ____①____;
  ____②____;
  ____③____;
}
int main(){
  int a=56,b=45;
  ____④____;
  cout<<"a="<<a<<" b="<<b<<endl;
}`,
  [
    ["tmp=a", "tmp = a"],
    ["a=b", "a = b"],
    ["b=tmp", "b = tmp"],
    ["swap(a,b)", "swap(a, b)"],
  ],
  "引用参数让 swap 直接操作实参；经典三步交换必须先保存 a。",
);
fill(
  "2014-1",
  "fill02",
  10,
  ["K45", "K46", "K47", "K35"],
  `补全动态字符串类 A：
class A{
  char* a;
public:
  A(const char* s=""){
    a=____①____;
    strcpy(a,s);
  }
  ____②____{
    a=____③____;
    strcpy(a,other.a);
  }
  ~A(){____④____;}
  A& operator=(const A& other){
    if(____⑤____) return *this;
    delete[] a;
    a=____⑥____;
    strcpy(a,other.a);
    return *this;
  }
};`,
  [
    ["new char[strlen(s)+1]", "new char[strlen(s) + 1]"],
    ["A(const A& other)", "A(const A &other)"],
    ["new char[strlen(other.a)+1]", "new char[strlen(other.a) + 1]"],
    ["delete[] a", "delete [] a"],
    ["this==&other", "this == &other"],
    ["new char[strlen(other.a)+1]", "new char[strlen(other.a) + 1]"],
  ],
  "构造函数分配空间；拷贝构造与赋值都进行深拷贝；赋值还需要自赋值保护和释放旧资源。",
);
fill(
  "2014-1",
  "fill03",
  5,
  ["K18", "K19"],
  `输入 10 个整数，统计数字 0 到 9 各出现多少次。补全程序：
int main(){
  int data,i,cnt[10]={0};
  for(i=0;i<10;++i){
    cin>>data;
    if(____①____) ++cnt[0];
    else while(data>0){
      ____②____;
      data/=10;
    }
  }
  for(i=0;i<10;++i) ____③____;
}`,
  [
    ["data==0", "data == 0"],
    ["++cnt[data%10]", "cnt[data % 10]++", "cnt[data%10]++"],
    ["cout<<cnt[i]", "cout << cnt[i]"],
  ],
  "整数 0 不会进入 while，需要单独计数；其他正整数反复拆出最低位并整除 10。",
);

program("2014-1", "prog01", {
  chapter: 6,
  topicIds: ["K29"],
  title: "递归反转十进制整数",
  prompt:
    "输入一个非负整数 n，使用递归函数计算并输出它的十进制逆序值。例如 12345 输出 54321；1200 输出 21。",
  starterCode: String.raw`#include <iostream>
using namespace std;

int reverseNumber(int n, int result = 0) {
    // 补全递归实现
    return result;
}

int main() {
    int n;
    cin >> n;
    cout << reverseNumber(n) << '\n';
    return 0;
}
`,
  referenceCode: String.raw`#include <iostream>
using namespace std;

int reverseNumber(int n, int result = 0) {
    if (n == 0) return result;
    return reverseNumber(n / 10, result * 10 + n % 10);
}

int main() {
    int n;
    cin >> n;
    cout << reverseNumber(n) << '\n';
    return 0;
}
`,
  tests: [
    { name: "公开样例", input: "12345\n", expected: "54321\n", public: true },
    { name: "隐藏测试1", input: "1200\n", expected: "21\n", public: false },
    { name: "隐藏测试2", input: "0\n", expected: "0\n", public: false },
  ],
  explanation:
    "每层取 n%10 接在结果末尾，再对 n/10 递归；result*10 完成十进制位的左移。",
});
program("2014-1", "prog02", {
  chapter: 5,
  topicIds: ["K19", "K28"],
  title: "判断整型数组回文",
  prompt:
    "第一行输入元素个数 n，第二行输入 n 个整数。用递归函数判断数组是否为回文；是输出 YES，否则输出 NO。",
  starterCode: String.raw`#include <iostream>
#include <vector>
using namespace std;

bool isPalindrome(const vector<int>& values, int left, int right) {
    // 补全递归实现
    return false;
}

int main() {
    int n;
    cin >> n;
    vector<int> values(n);
    for (int& value : values) cin >> value;
    cout << (isPalindrome(values, 0, n - 1) ? "YES" : "NO") << '\n';
    return 0;
}
`,
  referenceCode: String.raw`#include <iostream>
#include <vector>
using namespace std;

bool isPalindrome(const vector<int>& values, int left, int right) {
    if (left >= right) return true;
    if (values[left] != values[right]) return false;
    return isPalindrome(values, left + 1, right - 1);
}

int main() {
    int n;
    cin >> n;
    vector<int> values(n);
    for (int& value : values) cin >> value;
    cout << (isPalindrome(values, 0, n - 1) ? "YES" : "NO") << '\n';
    return 0;
}
`,
  tests: [
    {
      name: "公开样例",
      input: "7\n1 3 6 8 6 3 1\n",
      expected: "YES\n",
      public: true,
    },
    { name: "隐藏测试1", input: "4\n1 2 2 1\n", expected: "YES\n", public: false },
    { name: "隐藏测试2", input: "5\n1 2 3 4 5\n", expected: "NO\n", public: false },
  ],
  explanation:
    "比较首尾元素；若相等，就把区间向内收缩。left>=right 时所有对称位置都已检查完毕。",
});
program("2014-1", "prog03", {
  chapter: 11,
  topicIds: ["K53", "K54", "K55"],
  title: "日期类的比较、差值输出",
  prompt:
    "输入两个日期 y1 m1 d1 和 y2 m2 d2（公历）。实现 Date 类，并依次输出：第一行的比较结果 YES/NO；第二行两个日期相差的绝对天数；随后两行分别按 YYYY-MM-DD 输出两个日期。",
  starterCode: String.raw`#include <iostream>
using namespace std;

class Date {
    int year, month, day;
public:
    Date(int y = 1, int m = 1, int d = 1) : year(y), month(m), day(d) {}

    bool operator<(const Date& other) const {
        // 补全比较
        return false;
    }
    int operator-(const Date& other) const {
        // 返回两个日期相差的天数
        return 0;
    }
    friend ostream& operator<<(ostream& out, const Date& date) {
        // 按 YYYY-MM-DD 输出
        return out;
    }
};

int main() {
    int y1,m1,d1,y2,m2,d2;
    cin>>y1>>m1>>d1>>y2>>m2>>d2;
    Date a(y1,m1,d1), b(y2,m2,d2);
    cout<<(a<b?"YES":"NO")<<'\n';
    int diff=a-b; if(diff<0) diff=-diff;
    cout<<diff<<'\n'<<a<<'\n'<<b<<'\n';
    return 0;
}
`,
  referenceCode: String.raw`#include <iostream>
#include <iomanip>
#include <cstdlib>
using namespace std;

class Date {
    int year, month, day;
    static bool leap(int y) {
        return (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    }
    static int daysInMonth(int y, int m) {
        static const int days[] = {31,28,31,30,31,30,31,31,30,31,30,31};
        return days[m-1] + (m == 2 && leap(y));
    }
    int serial() const {
        int total = 0;
        for (int y = 1; y < year; ++y) total += leap(y) ? 366 : 365;
        for (int m = 1; m < month; ++m) total += daysInMonth(year, m);
        return total + day;
    }
public:
    Date(int y = 1, int m = 1, int d = 1) : year(y), month(m), day(d) {}
    bool operator<(const Date& other) const { return serial() < other.serial(); }
    int operator-(const Date& other) const { return serial() - other.serial(); }
    friend ostream& operator<<(ostream& out, const Date& date) {
        out << setfill('0') << setw(4) << date.year << '-'
            << setw(2) << date.month << '-' << setw(2) << date.day << setfill(' ');
        return out;
    }
};

int main() {
    int y1,m1,d1,y2,m2,d2;
    cin>>y1>>m1>>d1>>y2>>m2>>d2;
    Date a(y1,m1,d1), b(y2,m2,d2);
    cout<<(a<b?"YES":"NO")<<'\n';
    int diff=a-b; if(diff<0) diff=-diff;
    cout<<diff<<'\n'<<a<<'\n'<<b<<'\n';
    return 0;
}
`,
  tests: [
    {
      name: "公开样例",
      input: "2024 3 1 2024 2 28\n",
      expected: "NO\n2\n2024-03-01\n2024-02-28\n",
      public: true,
    },
    {
      name: "隐藏测试1",
      input: "2023 1 1 2023 12 31\n",
      expected: "YES\n364\n2023-01-01\n2023-12-31\n",
      public: false,
    },
    {
      name: "隐藏测试2",
      input: "2000 3 1 1900 3 1\n",
      expected: "NO\n36525\n2000-03-01\n1900-03-01\n",
      public: false,
    },
  ],
  explanation:
    "把日期转换为从公元 1 年 1 月 1 日开始的序号后，比较和求差都变成整数运算；月份天数与闰年规则单独封装。",
});

// 2014 B 卷：原精选题保留 q01-q04，余下 15 道只进入完整题库。
choice(
  "2014-2",
  "q05",
  8,
  ["K40"],
  "循环单链表中 head 指向头结点，p 指向某结点。判断 p 为尾结点的条件是：",
  ["p==NULL", "p->next==NULL", "p->next==head", "p==head"],
  "C",
  "循环链表没有以 NULL 结束的尾指针，尾结点的 next 会绕回到头结点。",
);
choice(
  "2014-2",
  "q06",
  12,
  ["K60"],
  "关于抽象类，下列说法正确的是：",
  [
    "必须只有私有成员函数",
    "必须至少有一个普通虚函数",
    "含有纯虚函数，通常不能直接实例化",
    "可以直接定义抽象类对象",
  ],
  "C",
  "抽象类的判定与纯虚函数有关；只要类中仍有未覆盖的纯虚函数，它就不能直接创建对象。",
);
choice(
  "2014-2",
  "q07",
  6,
  ["K31"],
  "关于类模板，下列说法正确的是：",
  [
    "类模板就是某个模板类的实例化结果",
    "类模板的每个成员函数都是函数模板",
    "模板类的实例化结果是具体类",
    "类模板一定含有虚函数",
  ],
  "C",
  "类模板是生成类的蓝本；用具体模板实参实例化后得到的才是某个具体类。",
);
choice(
  "2014-2",
  "q08",
  10,
  ["K45", "K46", "K48"],
  "假定 A 是类，执行 A a[2], *p[4], b=4, c=b; 共调用多少次构造函数？",
  ["3", "4", "5", "9"],
  "A",
  "a 的两个对象默认构造、b 由一个 int 转换构造，c 由 b 拷贝构造，共 3 次构造；指针数组不构造对象。",
);
choice(
  "2014-2",
  "q09",
  10,
  ["K51"],
  "关于友元，下列说法正确的是：",
  [
    "友元关系是对称的",
    "友元声明只能位于 public 区",
    "友元函数必须在类外定义",
    "可以把另一个类的部分成员函数或整个类声明为友元",
  ],
  "D",
  "friend 声明不获得相互性、不传递，且可位于任意访问区；成员函数和友元类都可以被授予访问权。",
);
choice(
  "2014-2",
  "q10",
  14,
  ["K63", "K66"],
  "在文件中进行随机读取时，seekg(2) 的含义通常是：",
  [
    "把写指针移到文件末尾后的第 2 个字节",
    "把写指针移到文件开头后的第 2 个字节",
    "把读指针移到文件开头后的第 2 个字节",
    "把读指针移到文件末尾前的第 2 个字节",
  ],
  "C",
  "g 表示 get/read，seekg 调整输入位置；单个整数参数表示从文件开头计算的绝对位置偏移。",
);

output(
  "2014-2",
  "run01",
  7,
  ["K35", "K24"],
  `写出输出：
int main(){
  int* p; char* q;
  p=new int(10);
  q=new char[10]; strcpy(q,"abcdef");
  cout<<*p<<endl;
  cout<<q<<endl;
  delete p; delete[] q;
}`,
  "10\nabcdef",
  "new int(10) 创建值为 10 的整数；字符数组写入 C 字符串后可直接按字符串输出。",
);
output(
  "2014-2",
  "run02",
  5,
  ["K14", "K20"],
  `写出输出：
int main(){
  int x[3][3]={9,8,7,6,5,4,3,2,1};
  for(int k=0;k<3;++k)
    if(k%2) cout<<x[k][k];
  cout<<endl;
}`,
  "5",
  "只有 k=1 满足条件，输出主对角线元素 x[1][1]，其值为 5。",
);
output(
  "2014-2",
  "run03",
  6,
  ["K31", "K19"],
  `写出输出：
template<class T> T avg(T x[],int n){
  T maxv=x[0];
  for(int i=1;i<n;i++)
    if(maxv<x[i]) maxv=x[i];
  return maxv;
}
int main(){
  int a[]={3,6,2,5,9};
  double b[]={3.5,6.7,2,5.2,9.2};
  cout<<"average of A: "<<avg(a,5)<<endl;
  cout<<"average of B: "<<avg(b,5)<<endl;
}`,
  "average of A: 9\naverage of B: 9.2",
  "文件名写成 avg，函数体实际求最大值；模板分别实例化为 int 和 double 版本。",
);
output(
  "2014-2",
  "run04",
  6,
  ["K29"],
  `写出输出：
void function(int b[],int size){
  if(size>0){
    function(&b[1],size-1);
    cout<<b[0]<<endl;
  }
}
int main(){
  int a[5]={1,2,3,4,5};
  function(a,5);
}`,
  "5\n4\n3\n2\n1",
  "递归先深入数组尾部，返回过程中再输出当前首元素，所以逆序打印。",
);
output(
  "2014-2",
  "run05",
  12,
  ["K58", "K59", "K62"],
  `写出输出：
class base_class{
public:
  char* infor;
  base_class(char* mess):infor(mess){}
  virtual void print(){cout<<infor<<endl;}
  void disp(){cout<<infor<<endl;}
};
class cube:public base_class{
public:
  cube(char* mess):base_class(mess){}
  void print(){cout<<"Spring"<<endl;}
  void disp(){cout<<"Summer"<<endl;}
};
class sphere:public base_class{
public:
  sphere(char* mess):base_class(mess){}
  void print(){cout<<"Autumn"<<endl;}
  void disp(){cout<<"Winter"<<endl;}
};
int main(){
  cube c("Hello"); sphere s("xjtu");
  base_class b1("sjtu"),*pb1,&b2=s;
  b1=c; pb1=&c;
  b1.print(); pb1->print(); b2.disp();
}`,
  "sjtu\nSpring\nxjtu",
  "b1=c 只复制基类部分；b1.print 静态绑定基类。pb1->print 因虚函数动态绑定 cube；disp 不是虚函数，b2.disp 调用基类版本。",
);
output(
  "2014-2",
  "run06",
  10,
  ["K45", "K46", "K48", "K49"],
  `写出输出：
class A{
  int x,y;
  static int no;
  int ID;
public:
  A(int a=5,int b=10):x(a),y(b){
    ID=++no;
    cout<<"Object "<<ID<<"(x:"<<x<<"y:"<<y<<") begins:"<<endl;
  }
  ~A(){cout<<"Object"<<ID<<" ends:"<<endl;}
};
int A::no=0;
int main(){
  A a1(1,2),a2,a3(a1),*p;
  p=new A();
}`,
  "Object 1(x:1y:2) begins:\nObject 2(x:5y:10) begins:\nObject 3(x:5y:10) begins:\nObject 1 ends:\nObject 2 ends:\nObject 1 ends:",
  "a3 使用隐式拷贝构造，复制了 ID=1 且不打印构造信息；new 创建的 A 未 delete，程序结束前只析构三个自动对象。",
);

fill(
  "2014-2",
  "fill01",
  10,
  ["K45", "K49", "K51"],
  `补全 const 对象访问程序：
class A{
  int x;
  const int y;
public:
  A(int a=0,int b=0):____①____{x=a;}
  void setValue(int a){x=a;}
  void print()____②____{cout<<x<<" "<<y<<endl;}
  ____③____ void disp(const A& a){cout<<a.x<<" "<<a.y<<endl;}
};
int main(){
  A aa(2,5); const A bb(3,6);
  aa.setValue(10);
  disp(aa); bb.print();
}`,
  [
    ["y(b),x(a)", "x(a),y(b)", "y(b), x(a)", "x(a), y(b)"],
    ["const", "const "],
    ["friend"],
  ],
  "const 数据成员必须在初始化列表初始化；const 对象只能调用 const 成员函数，外部函数读取私有成员需声明为 friend。",
);
fill(
  "2014-2",
  "fill02",
  11,
  ["K53", "K54", "K55", "K56"],
  `补全 Rational 类的赋值、加法、类型转换和流输出：
class Rational{
  int num,den;
public:
  Rational(int n=0,int d=1){num=n;den=d;}
  Rational& operator=____①____{
    num=r.num;den=r.den;return *this;
  }
  Rational operator+____②____{
    return Rational(num*b.den+b.num*den,den*b.den);
  }
  operator double()const{return ____③____;}
  friend ostream& operator<<(ostream& out,const Rational& r){
    ____④____;
  }
};
int main(){
  Rational r1(1,4),r2(2,5);
  r1=r1+r2; r1=3;
  double x=r2;
  cout<<"x="<<x;
}`,
  [
    ["(const Rational& r)", "(const Rational &r)"],
    ["(const Rational& b)", "(const Rational &b)"],
    ["static_cast<double>(num)/den", "static_cast<double>(num) / den"],
    ["out << r.num << '/' << r.den; return out", "out<<r.num<<'/'<<r.den;return out"],
  ],
  "赋值返回引用；加法保持分数形式；double 转换要先把分子转成浮点数再除；流插入运算符必须是友元。",
);
fill(
  "2014-2",
  "fill03",
  6,
  ["K31", "K22"],
  `补全函数模板，使三个同类型值按降序排列：
template<class T>
void sort3(____①____) {
  T temp;
  if(____②____) {
    temp=a; a=b; b=temp;
  }
  if(b<c) {
    temp=b; b=c; c=temp;
  }
  if(a<b) {
    temp=a; a=b; b=temp;
  }
}`,
  [
    ["T& a, T& b, T& c", "T &a, T &b, T &c", "T& a,T& b,T& c", "T & a, T & b, T & c"],
    ["a<c", "a < c"],
  ],
  "三个形参必须按引用传递才能修改调用者变量；第一次比较在 a<c 时交换，使较大的值前移。",
);
fill(
  "2014-2",
  "fill04",
  7,
  ["K19", "K35"],
  `补全动态整数数组的创建与安全检查：
int n;
cin>>n;
int *data=new int[n];
if(____①____) {
  cerr<<"allocation failed"<<endl;
  return 1;
}
for(int i=0;i<n;++i) cin>>data[i];
delete[] data;

若改用“先声明、后申请”的写法，创建长度为 n 的数组应写：
____②____;`,
  [
    ["!data", "data==NULL", "data == NULL", "data==nullptr", "data == nullptr", "!data"],
    ["data=new int[n]", "data = new int[n]", "data=new int[n]", "data = new int [n]"],
  ],
  "new 失败时返回空指针；动态一维数组使用 new int[n] 申请并用 delete[] 释放。",
);

program("2014-2", "prog01", {
  chapter: 6,
  topicIds: ["K29", "K19"],
  title: "递归求数组区间最大值",
  prompt:
    "第一行输入 n、left、right（0≤left≤right<n），第二行输入 n 个正整数。写出递归函数 ask(a,left,right)，输出下标区间 [left,right] 中的最大值。",
  starterCode: String.raw`#include <iostream>
#include <vector>
using namespace std;

int ask(const vector<int>& a, int left, int right) {
    // 补全递归实现
    return 0;
}

int main() {
    int n,left,right;
    cin>>n>>left>>right;
    vector<int> a(n);
    for(int& x:a) cin>>x;
    cout<<ask(a,left,right)<<'\n';
    return 0;
}
`,
  referenceCode: String.raw`#include <iostream>
#include <vector>
using namespace std;

int ask(const vector<int>& a, int left, int right) {
    if (left == right) return a[left];
    int middle = (left + right) / 2;
    int leftMax = ask(a, left, middle);
    int rightMax = ask(a, middle + 1, right);
    return leftMax > rightMax ? leftMax : rightMax;
}

int main() {
    int n,left,right;
    cin>>n>>left>>right;
    vector<int> a(n);
    for(int& x:a) cin>>x;
    cout<<ask(a,left,right)<<'\n';
    return 0;
}
`,
  tests: [
    {
      name: "公开样例",
      input: "8 2 6\n4 9 3 8 1 7 5 2\n",
      expected: "8\n",
      public: true,
    },
    { name: "隐藏测试1", input: "5 0 4\n1 2 3 4 5\n", expected: "5\n", public: false },
    { name: "隐藏测试2", input: "4 1 2\n9 12 6 3\n", expected: "12\n", public: false },
  ],
  explanation:
    "区间只有一个元素时直接返回它；否则从中间分成两段递归求最大值，再合并两个结果。",
});
program("2014-2", "prog02", {
  chapter: 11,
  topicIds: ["K53", "K56", "K55"],
  title: "Time 类后置自增与格式化",
  prompt:
    "输入分钟 minute 和秒 second，定义 Time 类。后置 ++ 每次增加 1 秒并返回增加前的对象，秒满 60 进位、分钟满 60 归零。先输出自增前的 2 位分钟:2 位秒，再输出后置 ++ 返回值，最后输出自增后的当前对象。",
  starterCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class Time {
    int minute, second;
public:
    Time(int m=0,int s=0):minute(m),second(s){}
    Time operator++(int) {
        // 补全后置 ++
        return *this;
    }
    friend ostream& operator<<(ostream& out,const Time& t) {
        // 输出 MM:SS
        return out;
    }
};

int main(){
    int m,s; cin>>m>>s;
    Time t(m,s), old=t++;
    cout<<t<<'\n'<<old<<'\n'<<t<<'\n';
}
`,
  referenceCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class Time {
    int minute, second;
public:
    Time(int m=0,int s=0):minute(m),second(s){}
    Time operator++(int) {
        Time old=*this;
        ++second;
        if(second==60){second=0;minute=(minute+1)%60;}
        return old;
    }
    friend ostream& operator<<(ostream& out,const Time& t) {
        out<<setfill('0')<<setw(2)<<t.minute<<':'<<setw(2)<<t.second<<setfill(' ');
        return out;
    }
};

int main(){
    int m,s; cin>>m>>s;
    Time t(m,s), old=t++;
    cout<<t<<'\n'<<old<<'\n'<<t<<'\n';
}
`,
  tests: [
    {
      name: "公开样例",
      input: "3 59\n",
      expected: "04:00\n03:59\n04:00\n",
      public: true,
    },
    {
      name: "隐藏测试1",
      input: "59 59\n",
      expected: "00:00\n59:59\n00:00\n",
      public: false,
    },
    {
      name: "隐藏测试2",
      input: "10 08\n",
      expected: "10:09\n10:08\n10:09\n",
      public: false,
    },
  ],
  explanation:
    "后置版本先保存旧对象，再修改当前对象并正确处理六十进制进位，最后按值返回旧对象。",
});
program("2014-2", "prog03", {
  chapter: 8,
  topicIds: ["K37", "K40", "K22"],
  title: "稀疏矩阵三元组排序",
  prompt:
    "依次输入若干三元组 row col value，值均为非负整数，以 -1 -1 -1 结束。按行优先、同行再按列从小到大排序后输出所有三元组，每行格式为 (row,col,value)。",
  starterCode: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct Triple {
    int row, col, value;
};

int main() {
    vector<Triple> items;
    int row,col,value;
    while(cin>>row>>col>>value && !(row==-1 && col==-1 && value==-1)) {
        items.push_back({row,col,value});
    }
    // 按行、列排序并输出
    return 0;
}
`,
  referenceCode: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

struct Triple {
    int row, col, value;
};

int main() {
    vector<Triple> items;
    int row,col,value;
    while(cin>>row>>col>>value && !(row==-1 && col==-1 && value==-1)) {
        items.push_back({row,col,value});
    }
    sort(items.begin(), items.end(), [](const Triple& a,const Triple& b){
        if(a.row!=b.row) return a.row<b.row;
        return a.col<b.col;
    });
    for(const Triple& item:items)
        cout<<'('<<item.row<<','<<item.col<<','<<item.value<<")\n";
    return 0;
}
`,
  tests: [
    {
      name: "公开样例",
      input: "3 1 9\n0 8 5\n2 2 6\n0 3 7\n-1 -1 -1\n",
      expected: "(0,3,7)\n(0,8,5)\n(2,2,6)\n(3,1,9)\n",
      public: true,
    },
    {
      name: "隐藏测试1",
      input: "1 2 4\n1 0 3\n0 5 8\n-1 -1 -1\n",
      expected: "(0,5,8)\n(1,0,3)\n(1,2,4)\n",
      public: false,
    },
  ],
  explanation:
    "三元组的自然顺序是先比较行号，再比较列号。使用复合比较器排序后按链表或数组中的顺序输出即可。",
});

module.exports = questions;
