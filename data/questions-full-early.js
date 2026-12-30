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
      sourceStatus: "corrected",
      sourceNote: "依据对应年份原卷与课程考点校订；本题只归入完整题库",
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
      sourceStatus: "corrected",
      sourceNote: "依据原卷程序计算并校订输出；本题只归入完整题库",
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
      sourceStatus: "corrected",
      sourceNote: "依据原卷程序语义补充填空答案；本题只归入完整题库",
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
      sourceStatus: "ai_supplement",
      sourceNote: "原卷缺少可直接判题的完整测试；按原题意整理为 stdin/stdout 题，本题只归入完整题库",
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

// 2007：原精选题保留前 4 道，补齐其余 20 道。
choice(
  "2007",
  "q05",
  12,
  ["K58", "K57"],
  "下列关于继承与组合关系的叙述，正确的是：",
  [
    "has-a 关系通常通过公有继承实现",
    "派生类不会自动继承基类的构造函数",
    "汽车与车轮之间是 is-a 关系",
    "销毁派生类对象时，析构顺序与构造顺序相同",
  ],
  "B",
  "继承表达 is-a；组合表达 has-a。构造函数不被继承，派生类析构顺序与构造顺序相反。",
);
choice(
  "2007",
  "q06",
  12,
  ["K59", "K27"],
  "C++ 的编译时多态和运行时多态分别主要由什么机制实现？",
  ["重载和重载", "重载和虚函数", "虚函数和重载", "虚函数和虚函数"],
  "B",
  "函数重载在编译期完成绑定，虚函数通过动态绑定实现运行时多态。",
);
choice(
  "2007",
  "q07",
  12,
  ["K60"],
  "关于纯虚函数和抽象类，下列说法错误的是：",
  [
    "抽象类主要作为基类使用",
    "纯虚函数在基类中通常只给出声明",
    "基类含有纯虚函数时，派生类即使没有覆盖它也可能成为具体类",
    "含有纯虚函数的类通常是抽象类",
  ],
  "C",
  "派生类若仍未实现全部纯虚函数，它仍然是抽象类。",
);
choice(
  "2007",
  "q08",
  10,
  ["K45"],
  "对构造函数和析构函数的描述，正确的是：",
  [
    "构造函数可重载，析构函数不能重载",
    "构造函数不能重载，析构函数可重载",
    "两者都可以重载",
    "两者都不能重载",
  ],
  "A",
  "一个类可有多个构造函数，但析构函数最多只能有一个。",
);
choice(
  "2007",
  "q09",
  10,
  ["K44"],
  "下列哪一项不是 C++ 类的访问控制关键字？",
  ["private", "public", "protect", "protected"],
  "C",
  "正确关键字是 protected，不存在关键字 protect。",
);
choice(
  "2007",
  "q10",
  10,
  ["K51"],
  "在类中声明的友元函数本质上是：",
  [
    "可以访问该类私有成员的成员函数",
    "被 friend 声明授权访问该类非公有成员的非成员函数",
    "没有 this 指针的普通成员函数",
    "与静态成员函数完全相同的函数",
  ],
  "B",
  "友元函数不是类成员，但被授权后可访问类的私有和保护成员。",
);

output(
  "2007",
  "run01",
  10,
  ["K45", "K48"],
  "写出输出：\nclass A{int x,y;public:A(int xx=0,int yy=0):x(xx),y(yy){cout<<\"A...\"<<x<<' '<<y<<endl;}~A(){cout<<\"~A..\"<<x<<' '<<y<<endl;}void put(){cout<<x<<' '<<y<<endl;}};\nA *fun(int x,int y){return new A(x,y);}\nint main(){A *p=fun(123,789);A a;a.put();delete p;p=fun(333,999);cout<<\"end\"<<endl;}",
  "A...123 789\nA...0 0\n0 0\n~A..123 789\nA...333 999\nend\n~A..333 999\n~A..0 0",
  "动态对象由 delete 析构，自动对象 a 在 main 返回时最后析构。",
);
output(
  "2007",
  "run02",
  11,
  ["K53", "K56"],
  "写出输出：\nclass Coord{friend Coord operator++(Coord&);int x,y;public:Coord(int i=0,int j=0):x(i),y(j){}void print()const{cout<<\"x:\"<<x<<\",y:\"<<y<<endl;}};\nCoord operator++(Coord&o){++o.x;++o.y;return o;}\nint main(){Coord c(5,10);c.print();++c;c.print();operator++(c);c.print();}",
  "x:5,y:10\nx:6,y:11\nx:7,y:12",
  "前置 ++ 直接修改实参 c；两次调用后两个成员各增加 2。",
);
output(
  "2007",
  "run03",
  12,
  ["K58", "K62"],
  "写出输出：\nclass A{int a;public:A(){a=0;}A(int m){a=m;}void seta(int x){a=x;}void showA(){cout<<\"a=\"<<a<<endl;}};\nclass B:public A{int b;public:void setB(int x,int y){b=x;seta(y);}void showB(){showA();cout<<\"b=\"<<b<<endl;}};\nint main(){B o;o.seta(53);o.showA();o.setB(53,58);o.showB();}",
  "a=53\na=58\nb=53",
  "setB 先设置 b=53，再把基类成员 a 改为 58。",
);
output(
  "2007",
  "run04",
  10,
  ["K50", "K45", "K30"],
  "写出主要输出：\nclass C_A{char data;public:C_A(char v):data(v){cout<<\"Object \"<<data<<\" constructor\"<<endl;}~C_A(){cout<<\"Object \"<<data<<\" destructor\"<<endl;}};\nvoid Func(){static C_A f('b');C_A g('c');}\nint main(){C_A *p=new C_A('a');Func();delete p;Func();}",
  "Object a constructor\nObject b constructor\nObject c constructor\nObject c destructor\nObject a destructor\nObject c constructor\nObject c destructor\nObject b destructor",
  "局部对象 g 每次进入 Func 都构造并在离开时析构；静态对象 f 只在首次进入时构造，在程序结束时析构。",
);
output(
  "2007",
  "run05",
  12,
  ["K59", "K62", "K55"],
  "写出输出：\nclass Car{public:virtual void show(){cout<<\"Car\\n\";}};\nclass SportsCar:public Car{public:void show(){cout<<\"SportsCar\\n\";}};\nvoid f(Car&a){a.show();}\nvoid g(Car*a){a->show();}\nint main(){SportsCar m;m.show();f(m);g(&m);}",
  "SportsCar\nSportsCar\nSportsCar",
  "公有继承下，虚函数通过基类引用或指针调用都会动态绑定到 SportsCar::show。",
);
output(
  "2007",
  "run06",
  15,
  ["K67"],
  "写出捕获到的异常值：\nvoid f(int n){if(n%3==0)throw 3;if(n%4==0)throw 5;}\nint main(){int i=49;try{while(i>0){f(i);i=i/2-1;}}catch(int x){cout<<x<<endl;}}",
  "5",
  "i 实际经历 49、23、10、4；到 4 时先满足 n%4==0，抛出 5。",
);
output(
  "2007",
  "run07",
  12,
  ["K57", "K62"],
  "写出输出：\nclass Door{public:Door(){cout<<\"Door up\\n\";}~Door(){cout<<\"Door down\\n\";}};\nclass Wall{public:Wall(){cout<<\"Wall up\\n\";}~Wall(){cout<<\"Wall down\\n\";}};\nclass Room{Wall w;Door d;public:Room(){cout<<\"Room up\\n\";}~Room(){cout<<\"Room down\\n\";}};\nint main(){Room r;}",
  "Wall up\nDoor up\nRoom up\nRoom down\nDoor down\nWall down",
  "成员对象按声明顺序构造、按相反顺序析构，派生类/外层对象自身主体最后构造、最先析构。",
);

fill(
  "2007",
  "fill01",
  10,
  ["K47", "K52"],
  "补全 String 类：\nString(const char*s){str=new char[____①____];strcpy(str,s);}\n~String(){____②____;}\nString&operator=(const String&s){if(____③____)return *this;delete[]str;str=new char[strlen(s.str)+1];strcpy(str,s.str);return *this;}",
  [["strlen(s)+1"], ["delete[] str", "delete [] str"], ["this == &s", "this==&s"]],
  "动态字符串长度包含结尾的 '\\0'；析构使用 delete[]；自赋值必须先判断并直接返回。",
);
fill(
  "2007",
  "fill02",
  11,
  ["K53", "K56"],
  "补全复数类，使 c(3,3) 执行 ++c 后输出 4+3I：\nComplex(int r=0,int i=0){____①____;}\nComplex operator++(){____②____;return *this;}\nint main(){Complex c(3,3);____③____;c.show();}",
  [["real=r; imag=i", "real = r; imag = i"], ["++real"], ["++c"]],
  "构造函数初始化实部和虚部，前置 ++ 只让实部加 1。",
);
fill(
  "2007",
  "fill03",
  10,
  ["K51", "K28"],
  "Point 类含私有 float X,Y。补全友元函数 Dis，计算两点间距离：\nclass Point{____①____;public:Point(float a,float b):X(a),Y(b){}};\nfloat Dis(Point&p,Point&q){return ____②____;}",
  [
    ["friend float Dis(Point&, Point&)", "friend float Dis(Point &, Point &)"],
    ["sqrt((p.X-q.X)*(p.X-q.X)+(p.Y-q.Y)*(p.Y-q.Y))"],
  ],
  "友元声明使 Dis 能访问 Point 的私有坐标；二维距离使用勾股定理。",
);
fill(
  "2007",
  "fill04",
  12,
  ["K57", "K62"],
  "按输出 `data 5 / a / data 5 / b / c` 补全继承层次：\nclass data{public:data(int v){cout<<\"data \"<<v<<endl;}};\nclass a{data d1;public:a(int x):____①____{cout<<\"a\\n\";}};\nclass b:public a{data d2;public:b(int x):____②____,d2(x){cout<<\"b\\n\";}};\nclass c:public b{public:c(int x):____③____{cout<<\"c\\n\";}};",
  [["d1(x)"], ["a(x)"], ["b(x)"]],
  "基类构造先于成员对象；每一层继续用 x 初始化直接基类。",
);
fill(
  "2007",
  "fill05",
  6,
  ["K31"],
  "补全函数模板 max，使其能比较 int、float、double：\n____①____ T max(T a,T b){return ____②____;}",
  [["template<class T>", "template <class T>"], ["a > b ? a : b", "a>b?a:b"]],
  "函数模板以类型参数 T 泛化参数与返回类型，条件运算返回较大者。",
);

program(
  "2007",
  "prog01",
  10,
  ["K44", "K45", "K49"],
  "出租车计费",
  "输入一个非负整数表示行驶公里数。起步价 11 元包含前 3 公里；超过 3 公里后，每半公里加 1 元，不足半公里也按半公里计。输出应收费用。",
  String.raw`#include <iostream>
using namespace std;
class Taxi {
public:
    int charge(int km) const {
        if (km <= 3) return 11;
        int half = (km - 3 + 1) / 2;
        return 11 + half;
    }
};
int main(){int km;cin>>km;cout<<Taxi().charge(km)<<'\n';return 0;}
`,
  [
    { name: "公开样例", input: "3\n", expected: "11\n", public: true },
    { name: "隐藏测试1", input: "4\n", expected: "12\n", public: false },
    { name: "隐藏测试2", input: "10\n", expected: "15\n", public: false },
  ],
  "用整数上取整 (km-3+1)/2 计算超过 3 公里后需要的半公里份数。",
);
program(
  "2007",
  "prog02",
  12,
  ["K59", "K60", "K61"],
  "公司人员月薪",
  "第一行输入人员类型：1 表示老板，2 表示销售员，3 表示兼职技术人员。第二行输入相应数据：老板输入 0；销售员输入销售额；技术人员输入工作小时。输出月薪（销售提成和超出 30 小时的时薪按原卷规则计算），金额保留两位小数。",
  String.raw`#include <iostream>
#include <iomanip>
using namespace std;
int main(){
    int type;cin>>type;
    double salary=0;
    if(type==1) salary=10000;
    else if(type==2){double sales;cin>>sales;salary=1000+sales*0.05;}
    else {double h;cin>>h;salary=100*min(h,30.0)+150*max(0.0,h-30);}
    cout<<fixed<<setprecision(2)<<salary<<'\n';return 0;
}
`,
  [
    { name: "公开样例", input: "2\n20000\n", expected: "2000.00\n", public: true },
    { name: "隐藏测试1", input: "3\n35\n", expected: "3750.00\n", public: false },
    { name: "隐藏测试2", input: "1\n0\n", expected: "10000.00\n", public: false },
  ],
  "月薪规则分别对应固定工资、底薪加提成、分段工时工资。",
);

// 2008：补齐 22 道。
choice(
  "2008",
  "q05",
  11,
  ["K53"],
  "若 X 的 operator+ 实现为成员函数并返回两对象之和，正确的声明是：",
  [
    "X operator+(const X&a,const X&b);",
    "X operator+(const X&a) const;",
    "operator+(X a);",
    "X& operator+();",
  ],
  "B",
  "成员二元运算符只显式接收右侧一个参数，左侧对象由 this 提供。",
);
choice(
  "2008",
  "q06",
  10,
  ["K48"],
  "执行 `AB a(2), b[3], *p[4];` 时，AB 的构造函数至少调用多少次？",
  ["3", "4", "5", "9"],
  "B",
  "a 调用 1 次，b 的 3 个对象各调用 1 次；指针数组不会构造 AB 对象。",
);
choice(
  "2008",
  "q07",
  10,
  ["K51"],
  "关于友元，不正确的说法是：",
  [
    "友元关系既不对称也不传递",
    "友元声明可写在 private 或 public 区",
    "类的友元函数必须在类作用域外定义",
    "一个类可声明另一个类为友元",
  ],
  "C",
  "友元函数可以在类内定义，也可以在类外定义。",
);
choice(
  "2008",
  "q08",
  11,
  ["K53"],
  "下列运算符中不能重载为友元函数的是：",
  ["+", "=", "*", "!="],
  "B",
  "赋值运算符、下标、函数调用和箭头等必须作为非静态成员函数重载。",
);
choice(
  "2008",
  "q09",
  5,
  ["K24", "K63"],
  "已知 `char str[10]; cin >> str;`，输入 `This is a program` 后 str 的内容是：",
  ['"This is a program"', '"This"', '"This is a"', '"program"'],
  "B",
  "operator>> 跳过前导空白，遇到下一个空白即停止，不会读入空格后的内容。",
);
choice(
  "2008",
  "q10",
  12,
  ["K60"],
  "关于纯虚函数和抽象类，错误的说法是：",
  [
    "纯虚函数是一种特殊的虚函数",
    "含纯虚函数的类通常是抽象类",
    "基类含纯虚函数时，任何派生类都自动成为具体类",
    "抽象类主要用于定义接口并被继承",
  ],
  "C",
  "派生类只有覆盖并实现全部纯虚函数后才成为具体类。",
);

output(
  "2008",
  "run01",
  10,
  ["K45", "K48"],
  "写出输出：\nclass Point{int x,y;public:Point(int a=1,int b=2):x(a),y(b){cout<<\"Point(\"<<x<<','<<y<<\")\\n\";}~Point(){cout<<\"Point[\"<<x<<','<<y<<\"]\\n\";}};\nPoint p0(0,0);\nint main(){Point o;{Point q(-5,7);}Point r(3,4);}",
  "Point(0,0)\nPoint(1,2)\nPoint(-5,7)\nPoint[-5,7]\nPoint(3,4)\nPoint[3,4]\nPoint[1,2]\nPoint[0,0]",
  "局部对象 q 离开内部块立即析构；r、o、全局 p0 在 main 返回后按相反顺序析构。",
);
output(
  "2008",
  "run02",
  10,
  ["K45", "K48"],
  "写出输出：\nclass A{int x,y;public:A(){x=y=1;cout<<\"Default\\n\";}A(int a,int b):x(a),y(b){cout<<\"Two \"<<x<<','<<y<<\"\\n\";}A(int n){x=n;y=0;cout<<\"One \"<<x<<','<<y<<\"\\n\";}~A(){cout<<\"D \"<<x<<','<<y<<\"\\n\";}};\nint main(){A*a=new A[2];A b(10,20);A*c=new A(4);delete[]a;delete c;}",
  "Default\nDefault\nTwo 10,20\nOne 4,0\nD 1,1\nD 1,1\nD 4,0\nD 10,20",
  "new A[2] 两次默认构造并按逆序析构；局部对象 b 最后析构。",
);
output(
  "2008",
  "run03",
  10,
  ["K50", "K45"],
  "写出输出：\nclass CST{int data;public:static int count;CST(int v=0):data(v){count++;}~CST(){count--;}CST&setData(int v=0){data=v;return *this;}void print(){cout<<\"data=\"<<data<<endl;}};\nint CST::count=10;\nint main(){CST cs[2],*p;cout<<CST::count<<endl;p=new CST(4);p->setData(5);p->setData()=10;p->print();cout<<CST::count<<endl;delete p;cout<<CST::count<<endl;}",
  "12\ndata=10\n13\n12",
  "两个数组对象使 count 从 10 变到 12；动态对象使 count 到 13，delete 后又回到 12。",
);
output(
  "2008",
  "run04",
  12,
  ["K57", "K62"],
  "写出输出：\nclass Tyre{public:Tyre(int n=0){cout<<\"Tyre \"<<n<<\"\\n\";}~Tyre(){cout<<\"Tyre off\\n\";}};\nclass Engine{public:Engine(){cout<<\"Engine on\\n\";}~Engine(){cout<<\"Engine off\\n\";}};\nclass Car{Engine e;Tyre t;public:Car():t(4){cout<<\"Car ready\\n\";}};\nint main(){Car c;}",
  "Engine on\nTyre 4\nCar ready\nTyre off\nEngine off",
  "成员对象按类中声明顺序构造，先 Engine 后 Tyre；析构顺序相反。",
);
output(
  "2008",
  "run05",
  6,
  ["K31", "K65"],
  "写出输出（# 表示填充字符）：\nSample<int> s(20); s=s*10; s.disp();\nSample<double> f(10.5); ++f; f.disp();\n其中 disp 使用 setfill('#')<<setw(10)<<n。",
  "n=########200\nn=#######11.5",
  "setw(10) 总宽度为 10；200 占 3 位需 7 个填充符，11.5 占 4 位需 6 个填充符。",
);
output(
  "2008",
  "run06",
  15,
  ["K67"],
  "写出输出：\nvoid f(int n){if(n<0)throw n;if(n==5)throw \"five\";cout<<n<<'\\t';}\nint main(){for(int i=-1;i<=6;i++)try{f(i);}catch(int x){cout<<\"int:\"<<x<<endl;}catch(const char*s){cout<<\"text:\"<<s<<endl;}}",
  "int:-1\n0\t1\t2\t3\t4\ttext:five\n6\t",
  "每次循环有独立的 try-catch；输出题只保留控制台中对应的文本与制表符。",
);
output(
  "2008",
  "run07",
  12,
  ["K58", "K56"],
  "写出输出：\nclass Base{protected:int x;public:Base(int v):x(v){}void operator++(){++x;}};\nclass Derived:public Base{int y;public:Derived(int a,int b):Base(a),y(b){}void operator--(){--x;--y;}void disp(){cout<<\"x=\"<<x<<\" y=\"<<y<<endl;}};\nint main(){Derived d(3,5);d.disp();++d;d.disp();--d;d.disp();}",
  "x=3 y=5\nx=4 y=5\nx=3 y=4",
  "派生类可调用继承来的前置 ++，也可在自己的 -- 中访问 protected 成员 x。",
);
output(
  "2008",
  "run08",
  14,
  ["K65"],
  "写出输出：\nint n=100;cout<<setw(10)<<setfill('*');cout<<\"decimal:\"<<n<<endl;cout<<\"hex:\"<<hex<<n<<endl;cout<<\"oct:\"<<oct<<n<<endl;",
  "**decimal:100\nhex:64\noct:144",
  "setw(10) 只作用于紧接着输出的 `decimal:`；随后整数的十六进制和八进制值分别为 64、144。",
);
output(
  "2008",
  "run09",
  12,
  ["K59"],
  "写出输出：\nclass B{public:void f(){cout<<\"Bf\\n\";}virtual void g(){cout<<\"Bg\\n\";}};\nclass D:public B{public:void f(){cout<<\"Df\\n\";}void g(){cout<<\"Dg\\n\";}};\nint main(){B b,*p=&b;D d;d.f();d.g();p=&d;p->f();p->g();}",
  "Df\nDg\nBf\nDg",
  "f 不是虚函数，按指针静态类型 B 调用；g 是虚函数，按实际对象 D 动态绑定。",
);
output(
  "2008",
  "run10",
  12,
  ["K31", "K58"],
  "写出输出：\ntemplate<class T>class H{protected:T v;public:T show(T x){v=x;return v;}};\ntemplate<class T,class U>class S:public H<T>{public:U show(U x){return x;}};\nint main(){S<int,double>s;cout<<s.show(3)<<endl;cout<<s.show(4.7)<<endl;}",
  "3\n4.7",
  "派生类中的 show 隐藏基类同名函数；两次调用都匹配派生类的 U=double 版本。",
);

fill(
  "2008",
  "fill01",
  10,
  ["K45", "K47", "K52"],
  "完成动态资源类：\nA(int aa=0){a=____①____;*a=aa;}\nA(____②____);\n~A(){____③____;}\nprivate:int*a;",
  [["new int", "new int()"], ["const A&other", "const A &other"], ["delete a", "delete[] a"]],
  "单个 int 使用 new int 和 delete；拷贝构造函数接收同类 const 引用。",
);
fill(
  "2008",
  "fill02",
  11,
  ["K53", "K56"],
  "补全 Counter 的构造、前置与后置 ++：\nCounter(int v=0){____①____;}\nCounter operator++(Counter&c){____②____;return c;}\nCounter operator++(Counter&c,int){Counter old=c;____③____;return old;}",
  [["value=v"], ["++c.value"], ["++c.value"]],
  "前置 ++ 修改后返回自身；后置 ++ 先保存旧值，再修改原对象并返回旧值。",
);
fill(
  "2008",
  "fill03",
  14,
  ["K64"],
  "把 old.txt 中的小写字母改成大写后复制到 new.txt：\nifstream in(____①____);ofstream out(____②____);\nwhile((ch=in.get())!=____③____){if(ch>='a'&&ch<='z')ch=ch-'a'+'A';out.put(ch);}",
  [['"old.txt"'], ['"new.txt"'], ["EOF"]],
  "文件流构造时打开指定文件，文本逐字符读取直到 EOF。",
);
fill(
  "2008",
  "fill04",
  10,
  ["K45", "K27"],
  "让 `point p2; p3(30); p1(10,20);` 的三个坐标输出依次为 (0,0)、(30,0)、(10,20)：\npoint(____①____){x=a;y=b;}\nprivate:int x,y;",
  [
    ["int a=0, int b=0", "int a=0,int b=0"],
  ],
  "两个形参都提供默认值，才能同时支持无参、一个实参和两个实参的构造调用。",
);

program(
  "2008",
  "prog01",
  11,
  ["K53", "K54"],
  "二维向量加减",
  "输入两个二维向量 a b 和 c d 的四个整数。输出两向量之和与差，每行两个整数。",
  String.raw`#include <iostream>
using namespace std;
struct V{int x,y;V operator+(const V&o)const{return{x+o.x,y+o.y};}V operator-(const V&o)const{return{x-o.x,y-o.y};}};
int main(){V a,b;cin>>a.x>>a.y>>b.x>>b.y;V s=a+b,d=a-b;cout<<s.x<<' '<<s.y<<'\n'<<d.x<<' '<<d.y<<'\n';}
`,
  [
    { name: "公开样例", input: "3 15 2 5\n", expected: "5 20\n1 10\n", public: true },
    { name: "隐藏测试1", input: "0 0 -3 4\n", expected: "-3 4\n3 -4\n", public: false },
  ],
  "为结构体重载 + 和 -，分别逐分量相加、相减。",
);
program(
  "2008",
  "prog02",
  12,
  ["K59", "K60"],
  "形状面积与周长",
  "第一行输入形状编号：1 为圆，2 为矩形，3 为正方形。第二行输入对应数据：圆半径；矩形长和宽；正方形边长。使用 PI=3.14，输出面积和周长，保留两位小数。",
  String.raw`#include <iostream>
#include <iomanip>
using namespace std;
int main(){int t;cin>>t;double a,b;cout<<fixed<<setprecision(2);if(t==1){cin>>a;cout<<3.14*a*a<<'\n'<<2*3.14*a<<'\n';}else if(t==2){cin>>a>>b;cout<<a*b<<'\n'<<2*(a+b)<<'\n';}else{cin>>a;cout<<a*a<<'\n'<<4*a<<'\n';}return 0;}
`,
  [
    { name: "公开样例", input: "1\n5\n", expected: "78.50\n31.40\n", public: true },
    { name: "隐藏测试1", input: "2\n3 4\n", expected: "12.00\n14.00\n", public: false },
    { name: "隐藏测试2", input: "3\n10\n", expected: "100.00\n40.00\n", public: false },
  ],
  "三类形状统一通过面积、周长两个接口计算；主程序按编号选择公式。",
);

// 2009：选择题已在精选题库中，补齐 14 道。
output(
  "2009",
  "run01",
  11,
  ["K53", "K56"],
  "写出输出：\nclass ADD{friend ADD operator++(ADD op);friend ADD operator++(ADD&op,int);int a,b;public:ADD(int i=0,int j=0):a(i),b(j){}void show()const{cout<<\"a=\"<<a<<\",b=\"<<b<<endl;}};\nADD operator++(ADD op){++op.a;++op.b;return op;}\nADD operator++(ADD&op,int){ADD old=op;++op.a;++op.b;return old;}\nint main(){ADD o(1,2);o.show();(o++).show();o.show();(++o).show();o.show();}",
  "a=1,b=2\na=1,b=2\na=2,b=3\na=3,b=4\na=3,b=4",
  "后置 ++ 返回修改前的副本；前置重载接收副本，所以这里也返回自增后的副本且不改变 o。",
);
output(
  "2009",
  "run02",
  10,
  ["K45", "K46", "K30"],
  "写出对象 c1、c2 的 m_data 变化及主要构造、析构关系。\nclass C{char d;public:C(char v):d(v){cout<<\"ctor \"<<d<<endl;}C(const C&o):d(o.d-1){cout<<\"copy \"<<d<<endl;}~C(){cout<<\"dtor \"<<d<<endl;}};\nvoid f(C x){static C s=x;C y=s;}\nint main(){C*p=new C('h');static C a('k');f(*p);delete p;}",
  "ctor h\nctor k\ncopy g\ncopy f\ncopy e\ndtor e\ndtor h\ndtor g\ndtor f\ndtor k",
  "值传参产生 g，函数内静态对象把 g 再减 1 得到 f，y 由 f 拷贝为 e；静态对象在程序结束时逆序析构。",
);
output(
  "2009",
  "run03",
  10,
  ["K46", "K65"],
  "写出输出：\nclass M{int v;public:M(int n=0):v(n){cout<<\"C\"<<v<<'\\n';}M(const M&o):v(o.v+1){cout<<\"K\"<<v<<'\\n';}~M(){cout<<\"D\"<<v<<'\\n';}operator int()const{return v;}};\nM make(){M p(7);return p;}\nint main(){cout<<make()<<endl;}",
  "C7\nK8\n8\nD8\nD7",
  "按课程题目的经典口径，返回局部对象时调用拷贝构造生成返回对象；临时对象输出 8 后再逆序析构。",
);
output(
  "2009",
  "run04",
  12,
  ["K59"],
  "写出输出：\nclass Base{public:virtual void fly(){cout<<\"Base\\n\";}};\nclass Bird:public Base{public:void fly(){cout<<\"Bird\\n\";}};\nclass Dragon:public Base{public:void fly(){cout<<\"Dragon\\n\";}};\nint main(){Base*p,b;Bird bird;Dragon dragon;p=&bird;p->fly();p=&dragon;p->fly();b=dragon;p->fly();b.fly();}",
  "Bird\nDragon\nBase\nBase",
  "前两次通过基类指针调用虚函数动态绑定；对象切片赋给 b 后，b 的实际类型仍是 Base。",
);
output(
  "2009",
  "run05",
  11,
  ["K54", "K56"],
  "写出最终两行状态：\nclass Point{friend bool operator!=(const Point&a,const Point&b){return a.x+a.y!=b.x+b.y;}int x,y;public:Point(int a=1,int b=1):x(a),y(b){}Point&operator++(){if(x<y)++x;else ++y;return *this;}void show(){cout<<'('<<x<<','<<y<<')'<<endl;}};\nint main(){Point a(10,5),b(6,7);int n=0;while(b!=a){++b;++n;}b.show();cout<<\"n=\"<<n<<endl;}",
  "(10,5)\nn=2",
  "b 的坐标依次由 (6,7) 变为 (7,7)、(8,7)，此时坐标和为 15，与 a 相等。",
);
output(
  "2009",
  "run06",
  15,
  ["K67"],
  "写出输出：\nvoid f(int n){if(n%3)throw 3;if(n%5)throw 5.5;}\nint main(){for(int i=30;i>0;i/=3)try{f(i);cout<<i<<endl;}catch(int){cout<<\"int\\n\";}catch(double){cout<<\"double\\n\";}}",
  "30\n10\ndouble\nint",
  "30、10 都能被 3 和 5 整除；3 不能被 5 整除抛 5.5；1 不能被 3 整除抛 3。",
);
output(
  "2009",
  "run07",
  12,
  ["K31", "K58", "K62"],
  "写出输出（# 为 setfill 字符）：\ntemplate<class T>class Sample{protected:T n;public:Sample(T v):n(v){cout<<\"construct \"<<n<<endl;}~Sample(){cout<<\"destruct \"<<n<<endl;}void disp(){cout<<setfill('#')<<setw(10)<<n<<endl;}};\ntemplate<class T>class Model:public Sample<T>{T m;public:Model(T a,T b):Sample<T>(a),m(b){cout<<\"construct \"<<m<<endl;}~Model(){cout<<\"destruct \"<<m<<endl;}int total(){return n+m;}};\nint main(){Model<int>s(20,30);s.disp();cout<<s.total()<<endl;}",
  "construct 20\nconstruct 30\n########20\n50\ndestruct 30\ndestruct 20",
  "先构造基类再构造派生类；析构顺序相反。setw(10) 对 20 补 8 个 #。",
);

fill(
  "2009",
  "fill01",
  10,
  ["K49", "K50"],
  "使静态成员 size 初始为 0、len 为常量并可通过静态函数访问：\nclass C{public:C(int d=0):____①____{size+=d;}void print()____②____{cout<<len<<' '<<size<<endl;}____③____ void show(){cout<<size<<endl;}private:const int len;static int size;};",
  [["len(d)"], ["const"], ["static"]],
  "const 数据成员必须在初始化列表初始化；不修改对象状态的成员函数应加 const；只访问静态成员可用 static。",
);
fill(
  "2009",
  "fill02",
  10,
  ["K57", "K25"],
  "补全 Line 类，用两个 Point 表示端点：\nLine(int sx,int sy,int ex,int ey):____①____{}\ndouble length()const{return ____②____;}",
  [["start(sx,sy), end(ex,ey)", "start(sx, sy), end(ex, ey)"], ["sqrt(pow(end.getX()-start.getX(),2)+pow(end.getY()-start.getY(),2))"]],
  "成员对象在初始化列表中构造；长度由两点坐标差的平方和开方得到。",
);
fill(
  "2009",
  "fill03",
  14,
  ["K64", "K63"],
  "从文件逐词读取并以每行一个输出：\n____①____ fin(fname);char a[20];int cnt=0;\nif(____②____){cout<<\"open error\";return;}\nwhile(____③____){cout<<a<<endl;cnt++;}\nfin.close();",
  [["ifstream"], ["!fin", "!fin.is_open()"], ["fin >> a"]],
  "输入文件流使用 ifstream；流对象可在布尔上下文中检查是否成功打开；>> 逐词读取。",
);
fill(
  "2009",
  "fill04",
  6,
  ["K31", "K27"],
  "补全函数模板 add，使返回值类型自动跟随参数：\n____①____ auto add(T a,T b)->T{return ____②____;}",
  [["template<class T>", "template <class T>"], ["a+b", "a + b"]],
  "模板参数 T 同时用于两个形参和返回类型。",
);

program(
  "2009",
  "prog01",
  11,
  ["K53", "K54", "K55"],
  "学生成绩求和与平均",
  "先输入学生人数 n，再输入每名学生的三门成绩。输出三门课程各自的总分和平均分，平均分保留两位小数。",
  String.raw`#include <iostream>
#include <iomanip>
using namespace std;
int main(){int n;cin>>n;double a=0,b=0,c=0;for(int i=0;i<n;i++){double x,y,z;cin>>x>>y>>z;a+=x;b+=y;c+=z;}cout<<a<<' '<<b<<' '<<c<<'\n';cout<<fixed<<setprecision(2)<<a/n<<' '<<b/n<<' '<<c/n<<'\n';}
`,
  [
    { name: "公开样例", input: "2\n78 82 86\n75 62 89\n", expected: "153 144 175\n76.50 72.00 87.50\n", public: true },
    { name: "隐藏测试1", input: "1\n90 91 92\n", expected: "90 91 92\n90.00 91.00 92.00\n", public: false },
  ],
  "按课程维度累加所有学生成绩，再除以学生人数。",
);
program(
  "2009",
  "prog02",
  12,
  ["K59", "K60", "K61"],
  "扇形与球体表面积",
  "第一行输入形状编号：1 表示球体，2 表示扇形。第二行输入球半径，或输入扇形半径和角度。使用 PI=3.1415926，输出表面积，保留三位小数。",
  String.raw`#include <iostream>
#include <iomanip>
using namespace std;
int main(){int t;cin>>t;double r,a;cout<<fixed<<setprecision(3);if(t==1){cin>>r;cout<<4*3.1415926*r*r<<'\n';}else{cin>>r>>a;cout<<3.1415926*r*r*a/360<<'\n';}return 0;}
`,
  [
    { name: "公开样例", input: "1\n4\n", expected: "201.062\n", public: true },
    { name: "隐藏测试1", input: "2\n2 270\n", expected: "9.425\n", public: false },
  ],
  "球体表面积为 4πr²；扇形面积为 πr²θ/360。",
);
program(
  "2009",
  "prog03",
  4,
  ["K16", "K18", "K19"],
  "顺序最大五位数",
  "输入 10 个 0 到 9 的整数，从数组中按原顺序选择 5 个数字组成最大的五位数并输出。结果允许以 0 开头，此时按数值输出。",
  String.raw`#include <iostream>
using namespace std;
int main(){int a[10];for(int&x:a)cin>>x;int start=0;long long ans=0;for(int take=0;take<5;take++){int best=start;for(int i=start;i<=5+take;i++)if(a[i]>a[best])best=i;ans=ans*10+a[best];start=best+1;}cout<<ans<<'\n';}
`,
  [
    { name: "公开样例", input: "4 7 8 0 8 6 2 4 9 1\n", expected: "88691\n", public: true },
    { name: "隐藏测试1", input: "9 1 2 3 4 5 6 7 8 0\n", expected: "96780\n", public: false },
  ],
  "每次在当前可选且保证后面还能取满 5 位的区间里选最大数字，等价于贪心构造最大字典序子序列。",
);

module.exports = questions;
