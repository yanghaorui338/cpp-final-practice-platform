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

function output(paper, key, chapter, topicIds, prompt, answer, explanation) {
  questions.push(
    fullOutput(paper, key, {
      chapter,
      topicIds,
      prompt,
      answer,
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

// 2010 A 卷：补足除原精选题之外的 20 道。
choice(
  "2010-1",
  "q05",
  12,
  ["K57", "K58"],
  "继承机制的主要作用是：",
  ["增加数据成员", "实现代码重用和类型扩展", "替代所有组合关系", "只能用于实现运算符重载"],
  "B",
  "公有继承表达 is-a 关系，使派生类复用基类的状态和行为，并可在此基础上扩展类型能力。",
);
choice(
  "2010-1",
  "q06",
  14,
  ["K63", "K64"],
  "已有 ifstream infile; infile.open(\"file\");。下列写法与它等价的是：",
  [
    "ifstream infile(\"file\");",
    "ofstream infile(\"file\");",
    "fstream infile; infile.open(\"file\", ios::out);",
    "ifstream infile; infile.close(\"file\");",
  ],
  "A",
  "ifstream 的带文件名构造函数会在创建对象时直接打开文件，语义与先构造再 open 相同。",
);
choice(
  "2010-1",
  "q07",
  12,
  ["K58"],
  "下列关于派生类的说法中，错误的是：",
  [
    "基类成员的访问权限在派生类中一定全部保持不变",
    "派生类至少有一个直接基类",
    "派生类还可以继续作为其他类的基类",
    "派生类对象中包含基类子对象",
  ],
  "A",
  "继承方式会改变 public 和 protected 成员在派生类中的访问特性，因此并非全部保持不变。",
);
choice(
  "2010-1",
  "q08",
  12,
  ["K58"],
  "在 public 继承中，派生类对象在类外能够直接访问的基类成员是：",
  ["基类的 public 成员", "基类的 protected 成员", "基类的 private 成员", "三类成员均可直接访问"],
  "A",
  "类外对象只能访问公有成员。protected 成员可由派生类成员访问，private 成员对派生类也不可直接访问。",
);
choice(
  "2010-1",
  "q09",
  12,
  ["K57", "K62"],
  "创建派生类对象时，构造函数的执行顺序是：",
  [
    "成员对象、基类、派生类自身",
    "派生类自身、基类、成员对象",
    "基类、成员对象、派生类自身",
    "成员对象、派生类自身、基类",
  ],
  "C",
  "先完成基类子对象，再按声明顺序构造成员对象，最后执行派生类构造函数体。",
);
choice(
  "2010-1",
  "q10",
  12,
  ["K60"],
  "下列哪一项不属于抽象类的典型特性：",
  [
    "可以声明虚函数",
    "可以含有纯虚函数",
    "可以定义普通成员函数",
    "可以直接定义抽象类的对象",
  ],
  "D",
  "含有纯虚函数的抽象类不能直接实例化，只能通过实现了全部纯虚函数的派生类创建对象。",
);

output(
  "2010-1",
  "run01",
  12,
  ["K58", "K59"],
  `写出输出：
class A {
public:
  A(int i,int j){a=i;b=j;}
  void move(int x,int y){a+=x;b+=y;}
  void show(){cout<<"("<<a<<","<<b<<")"<<endl;}
private:int a,b;
};
class B:public A {
public:
  B(int i,int j,int k,int l):A(i,j),x(k),y(l){}
  void show(){cout<<x<<","<<y<<endl;}
  void f1(){A::show();}
private:int x,y;
};
int main(){A e(1,2);B d(3,4,5,6);e.show();d.move(2,3);d.show();d.f1();}`,
  "(1,2)\n5,6\n(5,7)",
  "d.move 修改的是继承来的基类成员；d.show 调用派生类的同名隐藏函数，d.f1 则显式调用基类版本。",
);
output(
  "2010-1",
  "run02",
  10,
  ["K45", "K46", "K51"],
  `写出输出：
class Student {
  friend Student fun(Student&);
public:
  Student(int i=0,double j=0):num(i),score(j){cout<<"构造("<<i<<","<<j<<")"<<endl;}
  void print(){cout<<num<<","<<score<<endl;}
private:int num;double score;
};
Student fun(Student& r){r.num=1100;r.score=80;return Student(r.num+10,r.score);}
int main(){Student s1(1000,90),s2;s1.print();s2.print();s2=fun(s1);s1.print();s2.print();}`,
  "构造(1000,90)\n构造(0,0)\n构造(1110,80)\n1000,90\n0,0\n1100,80\n1110,80",
  "友元 fun 修改了 s1；函数返回临时 Student 后，编译器生成的赋值运算把其成员复制给 s2。",
);
output(
  "2010-1",
  "run03",
  14,
  ["K10", "K63"],
  `程序输入为两行：
I see a q
I see a q
程序如下：
char ch; int ct1=0,ct2=0;
cin>>ch;
while(ch!='q'){++ct1;cin>>ch;}
while((ch=cin.get())!='q') ++ct2;
cout<<"ct1="<<ct1<<";ct2="<<ct2<<endl;`,
  "ct1=3;ct2=9",
  "第一个循环使用 >> 跳过空白，共读取 I、see、a 三次后遇到 q；第二个循环逐个读取字符，包含换行和空格，共 9 个字符后遇到 q。",
);
output(
  "2010-1",
  "run04",
  15,
  ["K67", "K62"],
  `写出输出：
class up{public:up(){cout<<"It is up"<<endl;}};
class down{public:down(){cout<<"It is down"<<endl;}};
int f(int i) throw(up,down){
  switch(i){case 1:throw up();case 2:throw down();default:return i;}
}
int main(){
  for(int i=1;i<=3;i++)
    try{cout<<f(i)<<endl;}
    catch(up){cout<<"up catched"<<endl;}
    catch(down){cout<<"down catched"<<endl;}
}`,
  "It is up\nup catched\nIt is down\ndown catched\n3",
  "先构造异常对象并输出，再由匹配的 catch 捕获；i=3 时正常返回并输出 3。",
);
output(
  "2010-1",
  "run05",
  12,
  ["K31", "K59", "K57"],
  `写出输出：
template<class T> class Base{T n;public:Base(T k):n(k){}virtual void work(){cout<<"Base:"<<n<<endl;}};
template<class T1,class T2> class Derived:public Base<T1>{T2 m;public:
  Derived(T1 a,T2 b):Base<T1>(a),m(b){}
  void work(){Base<T1>::work();cout<<"Derived:"<<m<<endl;}
};
int main(){Base<int> d1(1);Derived<char,double> d2('2',7.8);
  Base<char>* bp=&d2;Base<char> b2=d2;
  d1.work();d2.work();bp->work();b2.work();}`,
  "Base:1\nBase:2\nDerived:7.8\nBase:2\nDerived:7.8\nBase:2",
  "bp 通过虚函数动态调用 Derived::work；b2 是由派生类切片得到的 Base 对象，只保留基类部分。",
);
output(
  "2010-1",
  "run06",
  10,
  ["K49", "K50", "K45"],
  `指出下面程序至少四处错误，并按“行号：原因”的格式写出：
1 class CConst {
2   int m_data;
3   const int len=10;
4   static const int size=10;
5 public:
6   CConst(int d=0,int l=0,int s=0);
7   void SetData(int d){m_data=d;}
8   void Print() const {cout<<m_data++<<endl;}
9 };
10 CConst::CConst(int d,int l,int s){m_data=d;len=l;size=s;}
11 int main(){const CConst c;c.SetData(4);}`,
  "3：const 成员应由构造函数初始化列表初始化\n8：const 成员函数不能修改 m_data\n10：不能给 const 成员 len 和 size 赋值\n11：const 对象不能调用非 const 成员函数 SetData",
  "const 数据成员只能在构造时初始化；const 成员函数中 this 具有 const 限定；const 对象只能调用 const 成员函数。",
);
output(
  "2010-1",
  "run07",
  11,
  ["K50", "K55", "K56"],
  `写出输出：
class Test {
  friend ostream& operator<<(ostream& os,const Test& x){return os<<x.len<<" "<<x.size<<endl;}
public:
  Test(int d=0){len=size;size+=d;}
  void operator++(){++len;}
  void operator++(int){++size;}
  operator int() const {return len+size;}
private:int len;static int size;
};
int Test::size=0;
int main(){Test t1(3),t2(5);cout<<t1<<t2;++t1;t2++;cout<<t1<<t2;cout<<t1+t2<<endl;}`,
  "0 3\n3 8\n1 3\n3 9\n22",
  "静态成员 size 被两个对象共享；类型转换运算符把两个对象当前 len+size 后相加，得到 10+12=22。",
);
output(
  "2010-1",
  "run08",
  12,
  ["K54", "K59", "K58"],
  `写出输出：
class CBase {
protected:int b_data;
public:
  CBase(int i=0):b_data(i){}
  CBase operator+(const CBase& o) const {return CBase(b_data+o.b_data);}
  virtual void print(){cout<<"CBase:b_data="<<b_data<<endl;}
};
class CDerived:public CBase {
  int d_data;
public:
  CDerived(int i=0):CBase(i-4),d_data(i){}
  void print(){cout<<"("<<b_data<<","<<d_data<<")"<<endl;}
  CDerived operator+(const CDerived& o) const {
    CDerived t;t.b_data=b_data+o.b_data;t.d_data=d_data+o.d_data;return t;
  }
};
int main(){CDerived d1(20),d2(18);CBase* p1=&d1,*p2=&d2;
  p1->print();p2->print();(*p1+*p2).print();(d1+d2).print();}`,
  "(16,20)\n(14,18)\nCBase:b_data=30\n(30,38)",
  "*p1+*p2 的静态类型是 CBase，因此调用基类 operator+ 得到 CBase；d1+d2 调用派生类重载。",
);

fill(
  "2010-1",
  "fill01",
  15,
  ["K69", "K67"],
  `补全自定义异常与数组越界检测，使越界时输出“下标越界”：
class MyException{
public:
  void what(){____①____;}
};
int test(int a[],int n,int c){
  if(c>=n) ____②____;
  return a[c];
}
int main(){
  int data[]={1,2,3};
  try{
    for(int i=0;;++i) cout<<test(data,3,i);
  }catch(____③____){
    e.what();
  }
}`,
  [
    ["cout<<\"下标越界\"<<endl", "cout << \"下标越界\" << endl"],
    ["throw MyException()"],
    ["MyException e", "MyException& e", "const MyException& e"],
  ],
  "越界时抛出异常对象，catch 按类型捕获后调用 what 输出提示。",
);
fill(
  "2010-1",
  "fill02",
  14,
  ["K64", "K63"],
  `补全函数 FR：打开文本文件，逐个读取不超过 79 个字符的单词并每行输出一个，最后输出总数。
void FR(char* fname){
  ____①____ infile(fname);
  char a[80];
  int count=0;
  if(____②____){cout<<"can't open file";return;}
  while(____③____){cout<<a<<endl;____④____;}
  cout<<"字符串总数为"<<count<<endl;
}`,
  [
    ["ifstream"],
    ["!infile", "!infile.is_open()"],
    ["infile>>a"],
    ["count++", "++count"],
  ],
  "ifstream 用于输入文件；>> 按空白分隔读取单词；每成功读取一次总数加一。",
);
fill(
  "2010-1",
  "fill03",
  12,
  ["K57", "K58", "K59"],
  `补全 Person、Student、Teacher 的继承与虚函数调用：
class Person{
protected:int ID;char* name;
public:
  Person(int pid,const char* n):ID(pid){
    name=new char[strlen(n)+1];strcpy(name,n);
  }
  virtual ~Person(){delete[] name;}
  ____①____ void print()const=0;
};
class Student:public Person{
  int grade;
public:
  Student(int id,const char* n,int g):____②____,grade(g){}
  void print()const{cout<<"Student:"<<ID<<","<<name<<" grade:"<<grade<<endl;}
};
class Teacher:public Person{
  char position[20];
public:
  Teacher(int id,const char* n,const char* p):____③____{strcpy(position,p);}
  void print()const{cout<<"Teacher:"<<ID<<","<<name<<","<<position<<endl;}
};
int main(){
  Person* p=new Student(1,"张三",2);____④____;
  p=new Teacher(1,"李四","Professor");____⑤____;
}`,
  [
    ["virtual"],
    ["Person(id,n)"],
    ["Person(id,n)"],
    ["p->print();delete p", "p->print(); delete p"],
    ["p->print();delete p", "p->print(); delete p"],
  ],
  "基类提供纯虚接口与虚析构；派生类构造时必须初始化基类子对象；通过基类指针调用 print 可实现多态。",
);

program(
  "2010-1",
  "prog01",
  11,
  ["K22", "K53", "K54", "K56"],
  "有序整数集合 IntArray",
  `实现一个保持升序的整数集合。输入第一行 n，随后 n 个整数依次添加；接着输入一个待删除整数 x，再输入下标 k（从 0 开始）。删除 x（若不存在则不变）后，输出第 k 小元素；若 k 越界输出 -1。
要求练习：设计 IntArray 类，封装添加、删除、operator[] 和 operator<<。`,
  String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

class IntArray {
    vector<int> data;
public:
    void add(int x) {
        auto it = lower_bound(data.begin(), data.end(), x);
        data.insert(it, x);
    }
    void remove(int x) {
        auto it = lower_bound(data.begin(), data.end(), x);
        if (it != data.end() && *it == x) data.erase(it);
    }
    int operator[](int k) const {
        return k >= 0 && k < static_cast<int>(data.size()) ? data[k] : -1;
    }
};

int main() {
    int n, x, k;
    cin >> n;
    IntArray a;
    while (n--) { cin >> x; a.add(x); }
    cin >> x;
    a.remove(x);
    cin >> k;
    cout << a[k] << '\n';
    return 0;
}
`,
  [
    { name: "公开样例", input: "5\n5 1 3 2 4\n3\n1\n", expected: "2\n", public: true },
    { name: "隐藏测试1", input: "4\n7 7 1 9\n7\n2\n", expected: "9\n", public: false },
    { name: "隐藏测试2", input: "3\n1 2 3\n8\n5\n", expected: "-1\n", public: false },
  ],
  "可用有序 vector、set 或数组实现；删除只移除一个匹配元素，operator[] 负责边界检查。",
);
program(
  "2010-1",
  "prog02",
  12,
  ["K57", "K58", "K44"],
  "Building 继承层次",
  `实现 Building 基类和 Housing、Office 两个派生类。输入依次为：
楼房层数、房间数、总面积；住宅卧室数、浴室数；办公室灭火器数、电话数。
输出三行：
Building: floors rooms area
Housing: bedrooms bathrooms
Office: extinguishers phones`,
  String.raw`#include <iostream>
using namespace std;

class Building {
protected:
    int floors, rooms, area;
public:
    Building(int f=0,int r=0,int a=0):floors(f),rooms(r),area(a){}
    void set(int f,int r,int a){floors=f;rooms=r;area=a;}
    void print() const {cout<<"Building: "<<floors<<' '<<rooms<<' '<<area<<"\n";}
};
class Housing:public Building {
    int bedrooms, bathrooms;
public:
    Housing(int f,int r,int a,int bd,int ba):Building(f,r,a),bedrooms(bd),bathrooms(ba){}
    void printExtra() const {cout<<"Housing: "<<bedrooms<<' '<<bathrooms<<"\n";}
};
class Office:public Building {
    int extinguishers, phones;
public:
    Office(int f,int r,int a,int e,int p):Building(f,r,a),extinguishers(e),phones(p){}
    void printExtra() const {cout<<"Office: "<<extinguishers<<' '<<phones<<"\n";}
};
int main(){
    int f,r,a,bd,ba,e,p;
    cin>>f>>r>>a>>bd>>ba>>e>>p;
    Housing h(f,r,a,bd,ba);
    Office o(f,r,a,e,p);
    h.Building::print();h.printExtra();o.printExtra();
}
`,
  [
    { name: "公开样例", input: "5 20 1000 10 6 12 30\n", expected: "Building: 5 20 1000\nHousing: 10 6\nOffice: 12 30\n", public: true },
    { name: "隐藏测试1", input: "1 2 80 1 1 0 2\n", expected: "Building: 1 2 80\nHousing: 1 1\nOffice: 0 2\n", public: false },
  ],
  "Building 保存公共属性，Housing 与 Office 分别扩展自身特有信息并复用基类接口。",
);
program(
  "2010-1",
  "prog03",
  10,
  ["K31", "K35", "K47", "K56"],
  "动态二维数组类模板 Matrix",
  `实现类模板 Matrix<T>，构造时给出 rows 和 cols，数据动态分配，使用 table(i,j) 访问元素，析构时释放内存。
输入第一行 rows cols，随后输入矩阵，把所有元素都加 1 后按行输出。`,
  String.raw`#include <iostream>
#include <vector>
using namespace std;

template<class T>
class Matrix {
    int rows, cols;
    T* data;
public:
    Matrix(int r,int c):rows(r),cols(c),data(new T[r*c]){}
    ~Matrix(){delete[] data;}
    T& operator()(int i,int j){return data[i*cols+j];}
    T operator()(int i,int j) const {return data[i*cols+j];}
};
int main(){
    int r,c;cin>>r>>c;
    Matrix<int> t(r,c);
    for(int i=0;i<r;i++)for(int j=0;j<c;j++){cin>>t(i,j);++t(i,j);}
    for(int i=0;i<r;i++){for(int j=0;j<c;j++)cout<<t(i,j)<<' ';cout<<'\n';}
}
`,
  [
    { name: "公开样例", input: "2 3\n1 2 3\n4 5 6\n", expected: "2 3 4 \n5 6 7 \n", public: true },
    { name: "隐藏测试1", input: "1 4\n-1 0 8 9\n", expected: "0 1 9 10 \n", public: false },
  ],
  "用一维连续空间保存二维数据，operator() 将二维下标映射为 i*cols+j。",
);

// 2010 B 卷：补足除原精选题之外的 15 道。
choice(
  "2010-2",
  "q06",
  12,
  ["K58"],
  "public 继承中，基类的 protected 成员：",
  [
    "类外对象可以直接访问",
    "派生类成员可以访问，类外对象不能直接访问",
    "派生类成员也不能访问",
    "只允许友元访问",
  ],
  "B",
  "protected 在继承层次内部开放，同时继续对外部对象隐藏。",
);
choice(
  "2010-2",
  "q07",
  10,
  ["K51"],
  "关于友元，错误的是：",
  [
    "友元关系不是对称的",
    "友元关系不能传递",
    "友元声明可位于 private 或 public 区",
    "类的友元函数必须在类外定义",
  ],
  "D",
  "友元函数可以在类内直接定义；友元只授予访问权，不改变作用域归属。",
);
choice(
  "2010-2",
  "q08",
  12,
  ["K60"],
  "关于纯虚函数和抽象类，错误的是：",
  [
    "抽象类不能直接实例化",
    "纯虚函数使用 =0 声明",
    "含纯虚函数的类通常是抽象类",
    "抽象类的派生类一定自动成为具体类",
  ],
  "D",
  "只要派生类尚未实现全部纯虚函数，它仍然可以是抽象类。",
);
choice(
  "2010-2",
  "q09",
  8,
  ["K40", "K38"],
  "rear 指向单链表尾结点。把新结点 p 链接到表尾并令 p 成为新尾结点，正确语句是：",
  [
    "rear->next=p->next;rear=p;",
    "rear->next=p;rear=p;",
    "rear->next=rear;p->next=p;",
    "p->next=rear;rear=p;",
  ],
  "B",
  "先让原尾结点的 next 指向 p，再更新尾指针 rear。",
);
choice(
  "2010-2",
  "q10",
  10,
  ["K45", "K48"],
  "class Base{public:Base(int val=1){x=val;}int x;}; 执行 Base obj[4]={3,4}; 后，关于构造与取值正确的是：",
  [
    "构造 2 次；四个 x 都是 3 或 4",
    "构造 4 次；x 依次为 3、4、1、1",
    "构造 1 次；x 都是 1",
    "构造 8 次；x 依次为 3、4、3、4",
  ],
  "B",
  "对象数组的每个元素都必须构造；显式初始化前两个，其余两个调用默认参数。",
);

output(
  "2010-2",
  "run01",
  10,
  ["K30", "K45", "K46"],
  `写出输出：
class Sample{
  int x;
public:
  Sample(int val=0):x(val){cout<<"构造"<<x<<endl;}
  Sample(const Sample& o):x(o.x){cout<<"拷贝构造"<<x<<endl;}
  ~Sample(){cout<<"析构"<<x<<endl;}
  void operator++(){++x;}
};
void foo(Sample i){static Sample s3(9);++s3;++i;}
int main(){Sample s1,s2(1),x(2);foo(s1);foo(x);}`,
  "构造0\n构造1\n构造2\n拷贝构造0\n构造9\n析构0\n拷贝构造2\n析构2\n析构2\n析构1\n析构0\n析构9",
  "值传递产生拷贝构造；函数形参在返回时析构，静态局部对象只构造一次，并在程序结束时最后析构。",
);
output(
  "2010-2",
  "run02",
  10,
  ["K46", "K47", "K52"],
  `指出下面程序在资源管理上的主要问题，并给出两个必要修正：
class Sample{
  char* s;
public:
  Sample(const char* p){s=new char[strlen(p)+1];strcpy(s,p);}
  ~Sample(){delete[] s;}
};
Sample f(){Sample t("abcd");return t;}
int main(){Sample a=f();Sample b=a;}`,
  "缺少深拷贝构造函数；a 与 b 会共享同一块内存并二次释放。应增加 Sample(const Sample&) 深拷贝，并在有赋值需求时实现深拷贝赋值运算符。",
  "只释放资源而没有复制语义时，编译器生成的浅拷贝会使多个对象拥有同一个指针。",
);
output(
  "2010-2",
  "run03",
  11,
  ["K54", "K56"],
  `写出输出：
class ADD{
  friend bool operator<=(const ADD& x,const ADD& y){return x.a+x.b<=y.a+y.b;}
public:
  ADD(int i=0,int j=0):a(i),b(j){}
  void Show()const{cout<<"a="<<a<<",b="<<b<<endl;}
  ADD& operator++(){++a;return *this;}
  ADD operator++(int){ADD t=*this;++b;return t;}
private:int a,b;
};
int main(){const ADD origin(10,6);ADD value(6,7);int n=0;
  while(value<=origin){if(n++%2)++value;else value++;}
  value.Show();cout<<"n="<<n<<endl;}`,
  "a=10,b=9\nn=3",
  "把对象转换为和 a+b 比较；第 0、2 次后自增 b，第 1 次前自增 a，三轮后退出。",
);
output(
  "2010-2",
  "run04",
  12,
  ["K59", "K58", "K61"],
  `写出输出：
class Base{protected:int x;public:Base(int v=0):x(v){}virtual void operator++(){++x;}virtual void disp(){cout<<x<<endl;}};
class Derived:public Base{int y;public:
  Derived(int a=0,int b=0):Base(a),y(b+a){}
  void operator++(){++x;++y;}
  void disp(){cout<<"x="<<x<<"y="<<y<<endl;}
};
int main(){Derived d(3,5);Base b=d;Base* p=&d;
  ++b;b.disp();d.disp();++d;d.disp();++p;p->disp();}`,
  "4\nx=3y=8\nx=4y=9\nx=5y=9",
  "b 是切片后的 Base 对象；p 指向 Derived，operator++ 为虚函数，因而通过 p 调用派生版本。",
);
output(
  "2010-2",
  "run05",
  11,
  ["K54", "K51"],
  `写出输出：
class model{
  friend bool operator!(const model& x){return x.n!=x.m;}
public:
  model(int a,int b):n(a),m(b){}
  operator int()const{return n+m;}
private:int n,m;
};
int main(){model x(30,40);cout<<(!x?static_cast<int>(x)+10:static_cast<int>(x)-10)<<endl;}`,
  "60",
  "!x 为真，因为 30!=40；随后 x 转换为 70，加 10 输出 60。",
);
output(
  "2010-2",
  "run06",
  10,
  ["K45", "K46", "K50", "K55"],
  `写出输出：
class CST{
  friend ostream& operator<<(ostream& os,const CST& x){return os<<x.data;}
  friend CST operator+(const CST& a,const CST& b){CST t;t.data=a.data+b.data;return t;}
public:
  CST(){data=count++;cout<<"constructing"<<data<<endl;}
  ~CST(){--count;cout<<"deconstructing"<<data<<endl;}
  static int count;
private:int data;
};
int CST::count=10;
int main(){CST cs,*p1,*p2;cout<<"CST::count="<<CST::count<<endl;
  p1=new CST;p2=new CST;cs=*p2+*p2;
  cout<<*p2<<"+"<<*p2<<"="<<cs<<endl;delete p1;delete p2;
  cout<<"CST::count="<<CST::count<<endl;}`,
  "constructing10\nCST::count=11\nconstructing11\nconstructing12\nconstructing13\n12+12=24\ndeconstructing24\ndeconstructing11\ndeconstructing12\nCST::count=11\ndeconstructing24",
  "临时对象参与 operator+ 后立即析构；delete 分别析构两个动态对象，局部 cs 在 main 结束时析构。",
);
output(
  "2010-2",
  "run07",
  12,
  ["K59", "K61", "K62"],
  `写出输出：
class CBase{public:CBase(int i):m_data(i){cout<<"Constructor CBase "<<m_data<<endl;}virtual ~CBase(){cout<<"Destructor CBase "<<m_data<<endl;}protected:int m_data;};
class CDerived:public CBase{int m_data;public:
  CDerived(int i):CBase(i+10),m_data(i){cout<<"Constructor CDerived "<<m_data<<endl;}
  ~CDerived(){cout<<"Destructor CDerived "<<m_data<<endl;}
};
int main(){CBase* p=new CBase(10);delete p;p=new CDerived(10);delete p;}`,
  "Constructor CBase 10\nDestructor CBase 10\nConstructor CBase 20\nConstructor CDerived 10\nDestructor CDerived 10\nDestructor CBase 20",
  "基类析构函数为虚函数，通过基类指针释放派生对象时会先执行派生类析构，再执行基类析构。",
);
output(
  "2010-2",
  "run08",
  12,
  ["K61", "K62", "K47"],
  `原程序的基类析构函数不是虚函数，执行：
CBase* p=new CDerived("abcd");
delete p;
而 CDerived 析构函数中 delete[] 自己动态分配的字符串。请说明运行风险及正确修改。`,
  "通过基类指针删除派生对象时只调用非虚的基类析构函数，CDerived 的析构函数不会执行，导致其动态字符串泄漏；应把 CBase::~CBase 声明为 virtual。",
  "多态删除要求基类析构函数为虚函数，否则派生类资源清理可能被跳过。",
);

fill(
  "2010-2",
  "fill01",
  10,
  ["K50", "K45"],
  `补全 CConst，使输出为 5 5、7 12、0 12：
class CConst{
  int len;
  static int size;
public:
  CConst(int d=0):____①____{____②____;}
  void Print()const{cout<<len<<" "<<size<<endl;}
};
____③____ CConst::size=0;
int main(){CConst c(5);c.Print();CConst c2(7);c2.Print();CConst c3;c3.Print();}`,
  [
    ["len(d)"],
    ["size+=d", "size = size + d"],
    ["int"],
  ],
  "len 是每个对象独立的数据，size 是共享静态数据；静态成员需在类外定义一次。",
);
program(
  "2010-2",
  "prog01",
  11,
  ["K53", "K54", "K55", "K56"],
  "时间类 Time 的运算与格式化",
  `实现一个时间类并完成：
1. 前缀 ++ 使时间增加 1 秒；
2. 两个时间相加并归一化到 0:00:00 至 23:59:59；
3. 输出 24 小时制 HH:MM:SS。
输入两个时间 h1 m1 s1 h2 m2 s2。先输出二者相加后的 24 小时制时间，再输出第一个时间增加 1 秒后的 24 小时制时间。`,
  String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class Time {
    int h,m,s;
public:
    Time(int hh=0,int mm=0,int ss=0):h(hh),m(mm),s(ss){normalize();}
    void normalize(){
        int total=((h*60+m)*60+s)%86400;
        if(total<0) total+=86400;
        h=total/3600;m=total%3600/60;s=total%60;
    }
    Time operator+(const Time& o) const {return Time(h+o.h,m+o.m,s+o.s);}
    Time& operator++(){++s;normalize();return *this;}
    void print() const {
        cout<<setfill('0')<<setw(2)<<h<<':'<<setw(2)<<m<<':'<<setw(2)<<s<<'\n';
    }
};
int main(){int a,b,c,d,e,f;cin>>a>>b>>c>>d>>e>>f;Time x(a,b,c),y(d,e,f);(x+y).print();++x;x.print();}
`,
  [
    { name: "公开样例", input: "11 15 50 3 30 20\n", expected: "14:46:10\n11:15:51\n", public: true },
    { name: "隐藏测试1", input: "23 59 59 0 0 1\n", expected: "00:00:00\n00:00:00\n", public: false },
  ],
  "所有运算先转换为总秒数并归一化，格式化时补足两位。",
);

module.exports = questions;
