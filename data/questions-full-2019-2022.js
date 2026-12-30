"use strict";

const {
  fullChoice,
  fullOutput,
  fullFill,
  fullProgram,
  optionsFromText,
} = require("./questions-full-common");

const questions = [
  fullOutput("2019", "run04", {
    sourceStatus: "official",
    sourceNote: "答案据 2019 原答案文档",
    chapter: 10,
    topicIds: ["K45", "K46", "K49"],
    prompt:
      `写出输出：
class CC {
  int A, B;
public:
  CC(int i, int j) { A=i; B=j; cout<<"Call constructor\\n"; }
  CC(const CC& obj) {
    A=obj.A+1; B=obj.B+2;
    cout<<"Call copy constructor\\n";
  }
  ~CC() { cout<<"Call destructor\\n"; }
  void print() { cout<<"A="<<A<<", B="<<B<<endl; }
};
int main() {
  CC a1(2,3);
  CC a2(a1);
  a2.print();
  CC *p=new CC(5,6);
  p->print();
  delete p;
}`,
    answer:
      "Call constructor\nCall copy constructor\nA=3, B=5\nCall constructor\nA=5, B=6\nCall destructor\nCall destructor\nCall destructor",
    explanation:
      "a2 使用自定义拷贝构造，成员分别加 1、加 2；堆对象在 delete 时立即析构，两个自动对象在 main 结束时按反序析构。",
  }),
  fullOutput("2019", "run05", {
    sourceStatus: "official",
    sourceNote: "答案据 2019 原答案文档",
    chapter: 10,
    topicIds: ["K45", "K50", "K54"],
    prompt:
      `写出输出：
class A {
  int x;
  static int count;
  int sum_count;
public:
  A(int a=1,int c=0):x(a),sum_count(c){count++;}
  A operator+(A& r) {
    r.sum_count++;
    sum_count++;
    return A(x+r.x);
  }
  void disp() {
    cout<<"x: "<<x<<" count: "<<count
        <<" sum_count: "<<sum_count<<endl;
  }
};
int A::count=0;
A a0=9;
int main() {
  A a1(2);
  A a2=a0+a1;
  a0=a0+a2;
  a0.disp();
  a2.disp();
}`,
    answer: "x: 20 count: 4 sum_count: 0\nx: 11 count: 4 sum_count: 1",
    explanation:
      "全过程共构造 4 个 A 对象；第二次加法修改 a0 的 sum_count，但返回的临时对象被赋值给 a0，仍保留 a0 原来的 sum_count=0。",
  }),
  fullFill("2019", "fill01", {
    sourceStatus: "official",
    sourceNote: "答案据 2019 原答案文档",
    chapter: 10,
    topicIds: ["K45", "K47", "K52"],
    prompt:
      `补全 DoubleArray 的构造函数和深拷贝赋值：
class DoubleArray {
  int low, high;
  double *storage;
public:
  DoubleArray(int lh=0,int rh=0) ____①____ {
    storage=new double[high-low+1];
  }
  DoubleArray& operator=(const DoubleArray& a) {
    if(____②____) return ____③____;
    delete[] storage;
    low=a.low;
    high=a.high;
    storage=____④____;
    for(int i=0;i<=high-low;++i) storage[i]=a.storage[i];
    return *this;
  }
  ~DoubleArray(){ delete[] storage; }
};`,
    acceptedAnswers: [
      [": low(lh), high(rh)", ":low(lh), high(rh)", ":low(lh),high(rh)"],
      ["this==&a", "this == &a", "&a==this"],
      ["*this"],
      [
        "new double[high-low+1]",
        "new double[high - low + 1]",
        "new double[high-low + 1]",
      ],
    ],
    explanation:
      "const 风格的边界初始化应放在初始化列表；自赋值必须直接返回；深拷贝要重新分配与源对象同长的存储区。",
  }),
  fullFill("2019", "fill02", {
    sourceStatus: "official",
    sourceNote: "答案据 2019 原答案文档",
    chapter: 5,
    topicIds: ["K24", "K26"],
    prompt:
      `补全 C 风格字符串拼接程序：
void myStrCat(char *str1,char *str2);
int main() {
  char dst[100]="Hello, ";
  char src[100]="Welcome to C++!";
  ____①____;
  cout<<dst<<endl;
}
void myStrCat(char *str1,char *str2) {
  int i=0,len=strlen(str1);
  while(____②____) {
    ____③____;
    len++;
    i++;
  }
  str1[len]='\\0';
}`,
    acceptedAnswers: [
      ["myStrCat(dst,src)", "myStrCat(dst, src)"],
      ["str2[i]!='\\0'", "str2[i] != '\\0'", "str2[i]!=0"],
      ["str1[len]=str2[i]", "str1[len] = str2[i]"],
    ],
    explanation:
      "从目标串末尾的空字符位置开始逐字符复制源串，最终补回结束符。",
  }),
  fullFill("2019", "fill03", {
    sourceStatus: "corrected",
    sourceNote: "据 2019 原卷补全；同时修正原题动态数组未分配、边界检查和释放位置",
    chapter: 5,
    topicIds: ["K19", "K35"],
    prompt:
      `补全“寻找所有峰值”的程序：
int *arr;
int cur,num;
cin>>num;
____①____;
for(int i=0;i<num;++i) cin>>arr[i];
cur=1;
while(____②____) {
  if(arr[cur-1]<arr[cur] && arr[cur+1]<arr[cur])
    cout<<arr[cur]<<endl;
  cur++;
}
____③____;
return 0;`,
    acceptedAnswers: [
      ["arr=new int[num]", "arr = new int[num]"],
      ["cur<num", "cur < num", "cur<num-1", "cur < num - 1"],
      ["delete[] arr", "delete [] arr"],
    ],
    explanation:
      "curr 从 1 开始访问左右邻居，因此最稳妥的边界条件是 cur<num-1；动态数组必须在结束前 delete[]。",
  }),
  fullFill("2019", "fill04", {
    sourceStatus: "official",
    sourceNote: "答案据 2019 原答案文档",
    chapter: 14,
    topicIds: ["K63", "K64"],
    prompt:
      `补全把 1 到 100 中偶数写入文件、再读出的程序：
#include<iostream>
#include ____①____
using namespace std;
int main() {
  ofstream out("file.txt");
  ifstream in;
  int i;
  if(____②____) {
    cerr<<"create file error\\n";
    return 1;
  }
  for(i=1;i<=100;++i)
    if(____③____) out<<i<<' ';
  out.close();
  in.____④____("file.txt");
  while(____⑤____) cout<<i<<' ';
  in.close();
}`,
    acceptedAnswers: [
      ["<fstream>"],
      ["!out", "!out.is_open()", "out.fail()"],
      ["!(i%2)", "i%2==0", "i % 2 == 0"],
      ["open"],
      ["in>>i", "in >> i"],
    ],
    explanation:
      "文件流头文件是 <fstream>；写失败可用逻辑非检查；偶数满足 i%2==0；ifstream 用 open 打开，读取表达式本身可作为 while 条件。",
  }),
  fullProgram("2019", "prog03", {
    chapter: 5,
    topicIds: ["K23", "K35"],
    title: "非递增数组的左右边界",
    prompt:
      "输入 n 和按非递增顺序排列的 n 个整数，再输入 target。使用两次二分查找，分别定位 target 的最左和最右下标，按 [left,right] 输出；不存在时输出 [-1,-1]。",
    starterCode: String.raw`#include <iostream>
#include <vector>
using namespace std;

vector<int> searchRange(const vector<int>& a, int target) {
    // 请用两次二分查找返回左右边界
    return {-1, -1};
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    int target;
    cin >> target;
    vector<int> ans = searchRange(a, target);
    cout << '[' << ans[0] << ',' << ans[1] << "]\n";
    return 0;
}
`,
    referenceCode: String.raw`#include <iostream>
#include <vector>
using namespace std;

vector<int> searchRange(const vector<int>& a, int target) {
    int n = static_cast<int>(a.size());
    int left = 0, right = n - 1, first = -1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (a[mid] > target) left = mid + 1;
        else right = mid - 1;
    }
    if (left >= n || a[left] != target) return {-1, -1};
    first = left;

    left = 0;
    right = n - 1;
    while (left <= right) {
        int mid = left + (right - left) / 2;
        if (a[mid] >= target) left = mid + 1;
        else right = mid - 1;
    }
    return {first, right};
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    int target;
    cin >> target;
    vector<int> ans = searchRange(a, target);
    cout << '[' << ans[0] << ',' << ans[1] << "]\n";
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "8\n26 24 15 15 15 7 4 2\n15\n",
        expected: "[2,4]\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "8\n26 24 15 15 15 7 4 2\n8\n",
        expected: "[-1,-1]\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "6\n9 9 9 9 9 9\n9\n",
        expected: "[0,5]\n",
        public: false,
      },
    ],
    explanation:
      "第一次二分找第一个不小于目标的位置；第二次二分找最后一个大于等于目标的位置。若第一次找到的位置不匹配，则目标不存在。",
  }),

  fullChoice("2020", "q06", {
    sourceStatus: "corrected",
    sourceNote: "据 2020 B 卷原题与答案补全题干",
    chapter: 6,
    topicIds: ["K27", "K30"],
    prompt:
      "设函数为 int Xfun(int x){ int y=x; { int x=10; y+=x; } return x+y; }，调用 Xfun(5) 的返回值是：",
    options: optionsFromText("10", "15", "20", "25"),
    answer: "C",
    explanation:
      "内层花括号的 int x=10 遮蔽外层形参，y 变为 15；return 使用外层 x=5，所以返回 5+15=20。",
  }),
  fullChoice("2020", "q07", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 B 卷答案",
    chapter: 3,
    topicIds: ["K12"],
    prompt: "关于 switch 语句，下列说法正确的是：",
    options: optionsFromText(
      "可以没有 default 分支",
      "case 后的多条语句必须用大括号括起",
      "每个 case 后必须有 break",
      "case 后的表达式可以是变量",
    ),
    answer: "A",
    explanation:
      "default 可省略；多个 case 可共用一段语句；break 也可省略以利用贯穿，但 case 标签必须是整型常量表达式。",
  }),
  fullChoice("2020", "q08", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 B 卷答案",
    chapter: 1,
    topicIds: ["K02"],
    prompt: "每个可执行 C++ 程序必须有且仅有一个：",
    options: optionsFromText("主函数", "语句", "函数", "预处理指令"),
    answer: "A",
    explanation:
      "程序可以没有其他自定义函数、预处理指令或全程只有极少语句，但标准入口 main 必须有且只有一个。",
  }),
  fullChoice("2020", "q09", {
    sourceStatus: "corrected",
    sourceNote: "据 2020 B 卷第 6 题与答案校订代码显示",
    chapter: 5,
    topicIds: ["K24", "K25"],
    prompt:
      "有 char a[]=\"abcd\"; char b[]={'a','b','c','d'};，关于 strcpy 与数组初始化，下列说法正确的是：",
    options: optionsFromText(
      "a 与 b 占用空间相同",
      "a 与 b 完全等价，strcpy 可向任意字符数组安全复制",
      "a 比 b 多一个用于保存 '\\0' 的元素",
      "b 比 a 多一个用于保存 '\\0' 的元素",
    ),
    answer: "C",
    explanation:
      "字符串字面量初始化会自动追加结束符，a 的大小为 5；b 只按四个显式字符初始化，大小为 4，不能直接当作 C 风格字符串。",
  }),
  fullChoice("2020", "q10", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 B 卷答案",
    chapter: 5,
    topicIds: ["K21"],
    prompt: "数组作为函数参数传递给普通数组形参时，实际传递的是：",
    options: optionsFromText(
      "数组第一个元素的值",
      "数组元素的个数",
      "整个数组的逐元素副本",
      "数组首元素的地址",
    ),
    answer: "D",
    explanation:
      "数组形参会调整为指针，传递的是首元素地址；函数内通常还需额外传入元素个数。",
  }),
  fullChoice("2020", "q11", {
    sourceStatus: "corrected",
    sourceNote: "据 2020 B 卷第 8 题与答案校订选项表达式",
    chapter: 3,
    topicIds: ["K07", "K11"],
    prompt: "判断字符变量 a 的内容是否为英文字母，正确的表达式是：",
    options: optionsFromText(
      "a>='a' || a<='z' || a>='A' || a<='Z'",
      "(a>='a' && a<='z') || (a>='A' && a<='Z')",
      "a>='a' && a<='Z'",
      "a>='A' || a<='z'",
    ),
    answer: "B",
    explanation:
      "小写区间和大写区间分别需要用两个边界同时约束，再对两个区间取逻辑或。",
  }),
  fullChoice("2020", "q12", {
    sourceStatus: "corrected",
    sourceNote: "据 2020 B 卷指针题与答案补全题干",
    chapter: 7,
    topicIds: ["K20", "K33"],
    prompt:
      "已知 char *pc=(char*)0; double *pd=(double*)0;，在常见平台上 sizeof(char)=1、sizeof(double)=8，则 pc+16 与 pd+16 的字节地址差值分别是：",
    options: optionsFromText(
      "16 和 128",
      "16 和 16",
      "128 和 16",
      "16 和 8",
    ),
    answer: "A",
    explanation:
      "指针加 n 前进 n 个元素。char 每元素 1 字节，double 每元素通常 8 字节，因此分别前进 16 和 128 字节。",
  }),
  fullChoice("2020", "q13", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 B 卷答案",
    chapter: 9,
    topicIds: ["K02", "K42"],
    prompt: "关于多文件 C++ 工程的编译和链接，说法正确的是：",
    options: optionsFromText(
      "每个源文件可独立编译，链接器再解析跨文件的函数和全局变量引用",
      "一个模块中定义的函数绝不能被其他模块调用",
      "预处理阶段会直接解析所有跨文件变量地址",
      "头文件中定义普通函数可保证每个源文件得到独立且不冲突的实现",
    ),
    answer: "A",
    explanation:
      "编译器逐个处理翻译单元，链接器负责符号解析。跨模块接口通常在头文件声明，在某个源文件定义。",
  }),
  fullChoice("2020", "q14", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 B 卷答案",
    chapter: 6,
    topicIds: ["K27"],
    prompt:
      "已知 void Fun(int n,double x); int a,k; double b;，下列调用写法正确的是：",
    options: optionsFromText(
      "Fun(int y,double m);",
      "k=void Fun(a,b);",
      "k=Fun(10,12.5);",
      "Fun(a,b);",
    ),
    answer: "D",
    explanation:
      "调用时只写实参表达式，不能再写形参类型，也不能在调用前写 void；Fun 返回 void，不能把结果赋给 k。",
  }),
  fullChoice("2020", "q15", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 B 卷答案",
    chapter: 12,
    topicIds: ["K58"],
    prompt:
      "父类 A 的成员 a 访问特性为 protected，B 以 public 方式继承 A。在 B 中访问成员 a 时，其访问特性为：",
    options: optionsFromText("public", "protected", "private", "不可访问"),
    answer: "A",
    explanation:
      "public 继承保持基类 public 成员为 public、protected 成员为 protected。protected 成员在派生类内部可访问，其继承后的访问级别仍是 protected。",
  }),

  fullOutput("2020", "run01", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 原答案文档",
    chapter: 8,
    topicIds: ["K08", "K09", "K10"],
    prompt:
      `写出输出：
int main() {
  int i;
  double d;
  i=d=3.5;
  cout<<"i="<<i<<" d="<<d<<endl;
  d=i=3.5;
  cout<<"d="<<d<<" i="<<i<<endl;
}`,
    answer: "i=3 d=3.5\nd=3 i=3",
    explanation:
      "第一次先给 d 赋 3.5，再把 3.5 截断赋给 i；第二次先给 i 赋 3，再把 i 的整数结果 3 赋给 d。",
  }),
  fullOutput("2020", "run02", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 原答案文档",
    chapter: 5,
    topicIds: ["K19", "K21"],
    prompt:
      `写出输出：
void swap(int arr[],int i,int j) {
  int tmp=arr[i];
  arr[i]=arr[j];
  arr[j]=tmp;
}
int main() {
  int a[6]={8,4,10,12,6,15};
  int b[6]={1,4,2,0,5,3};
  for(int i=0;i<6;i++)
    for(int j=0;j<6;j++)
      if(b[j]==i) {
        swap(a,i,j);
        swap(b,i,j);
        break;
      }
  for(int x:a) cout<<x<<' ';
}`,
    answer: "12 8 10 15 4 6",
    explanation:
      "b 表示每个目标位置当前存放元素原应位于哪里；连续交换后 a 按 b 指示重排。",
  }),
  fullOutput("2020", "run03", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 原答案文档",
    chapter: 4,
    topicIds: ["K14", "K16"],
    prompt:
      `写出输出：
int main() {
  int a=5,b,n=6;
  do {
    b=1;
    while(b<a) {
      cout<<a<<' ';
      b=b+1;
    }
    a=a+1;
    cout<<endl;
  } while(a<=n);
}`,
    answer: "5 5 5 5 \n6 6 6 6 6 ",
    explanation:
      "外层 a 从 5 到 6。内层 b 从 1 到 a-1，每轮输出 a 共 a-1 次。",
  }),
  fullOutput("2020", "run04", {
    sourceStatus: "official",
    sourceNote: "据 2020 原答案文档恢复输出题",
    chapter: 6,
    topicIds: ["K28", "K30"],
    prompt:
      `写出输出：
void f(int& x,int y) {
  if(y==0) cout<<0<<endl;
  else if(x<y) {
    x++;
    cout<<x-1<<endl;
  }
  else cout<<2<<endl;
}
int main() {
  int a=1;
  f(a,0);
  f(a,3);
  f(a,0);
  f(a,1);
  f(a,0);
}`,
    answer: "0\n1\n0\n2\n0",
    explanation:
      "第二次调用修改引用 a，使其从 1 增至 2；第四次 2<1 不成立，输出 2。其余零参数分支均输出 0。",
  }),
  fullOutput("2020", "run05", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 原答案文档",
    chapter: 6,
    topicIds: ["K29"],
    prompt:
      `写出输出：
void Bin(int x) {
  if(x/2>0) Bin(x/2);
  cout<<x%2;
}
int main() {
  Bin(12);
  cout<<endl;
}`,
    answer: "1100",
    explanation:
      "递归先深入商为 0 的位置，再逐层输出余数，因此得到 12 的二进制表示 1100。",
  }),
  fullOutput("2020", "run06", {
    sourceStatus: "corrected",
    sourceNote: "据 2020 原答案的输出顺序校订程序段，重点考查静态局部变量作用域",
    chapter: 6,
    topicIds: ["K09", "K30"],
    prompt:
      `写出输出：
int i=0;
void fun() {
  static int i=1;
  cout<<i++<<',';
}
void myfun(int *q,int& n) {
  q=&n;
  cout<<i<<',';
}
int main() {
  int x=0,y=1,z=2;
  int *p=&x;
  fun();
  myfun(&z,*p);
  fun();
  myfun(p,y);
}`,
    answer: "1,0,2,0,",
    explanation:
      "fun 内的静态局部 i 独立于全局 i；myfun 内重新赋值的 q 也只修改局部指针，因此两次都输出全局 i=0。",
  }),
  fullOutput("2020", "run07", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 原答案文档",
    chapter: 10,
    topicIds: ["K45", "K46", "K48"],
    prompt:
      `写出输出：
class Dummy {
  int objectID;
public:
  Dummy(int ID) {
    objectID=ID;
    cout<<"Constructor "<<objectID<<endl;
  }
  Dummy(const Dummy& source) {
    objectID=source.objectID;
    cout<<"Copy constructor "<<objectID<<endl;
  }
  ~Dummy(){ cout<<"Destructor "<<objectID<<endl; }
};
Dummy obj0(0);
void f1(Dummy aDummy) {
  static Dummy obj1(aDummy);
}
void f2(Dummy& aDummy) {
  Dummy obj1(aDummy);
}
int main() {
  Dummy obj2(2),obj3(3);
  f1(obj2);
  f2(obj3);
  obj2=obj3;
}`,
    answer:
      "Constructor 0\nConstructor 2\nConstructor 3\nCopy constructor 2\nCopy constructor 2\nDestructor 2\nCopy constructor 3\nDestructor 3\nDestructor 3\nDestructor 3\nDestructor 2\nDestructor 0",
    explanation:
      "按值传参会复制，静态局部对象只构造一次并在程序结束时析构；默认赋值不打印信息。局部和全局对象遵循作用域结束及逆序析构规则。",
  }),
  fullOutput("2020", "run08", {
    sourceStatus: "official",
    sourceNote: "答案据 2020 原答案文档",
    chapter: 10,
    topicIds: ["K45", "K50"],
    prompt:
      `写出输出：
class Person {
  char name[10];
  int age;
  static int count;
public:
  ~Person() {
    count--;
    cout<<"name="<<name<<" count="<<count<<endl;
  }
  Person(const char *str,int n);
};
int Person::count=10;
Person::Person(const char *str,int n) {
  strcpy(name,str);
  age=n;
  count++;
}
int main() {
  Person personArr[2],*p;
  p=new Person("pku",102);
  Person& q=*p;
  delete p;
}`,
    answer: "name=pku count=12\nname=sjtu count=11\nname=sjtu count=10",
    explanation:
      "两个默认数组元素和 new 对象依次把静态 count 从 10 增到 13；delete 后减为 12，数组元素析构后再减为 11、10。",
  }),

  fullFill("2020", "fill01", {
    sourceStatus: "corrected",
    sourceNote: "据 2020 原卷与答案补全 Fraction 约分函数",
    chapter: 6,
    topicIds: ["K28", "K18"],
    prompt:
      `补全分数约分函数：
struct Fraction { int numerator, denominator; };
void reduce(____①____) {
  int min,i;
  min=f->numerator;
  if(min>f->denominator)
    ____②____;
  for(i=1;i<=min;i++)
    if(____③____) {
      f->numerator=f->numerator/i;
      f->denominator=f->denominator/i;
      min=min/i;
    }
}
int main() {
  Fraction a={24,64};
  ____④____;
  cout<<a.numerator<<'/'<<a.denominator<<endl;
}`,
    acceptedAnswers: [
      ["Fraction *f", "Fraction* f", "Fraction * f"],
      ["min=f->denominator", "min = f->denominator"],
      [
        "f->numerator%i==0 && f->denominator%i==0",
        "f->numerator % i == 0 && f->denominator % i == 0",
        "f->numerator%i==0&&f->denominator%i==0",
      ],
      ["reduce(&a)", "reduce( &a )"],
    ],
    explanation:
      "指针形参允许函数修改原对象；约分因子必须同时整除分子和分母，主函数传入 a 的地址。",
  }),
  fullFill("2020", "fill02", {
    sourceStatus: "corrected",
    sourceNote: "据 2020 原卷与答案补全 Goods 的 const 成员和静态成员",
    chapter: 10,
    topicIds: ["K49", "K50", "K51"],
    prompt:
      `补全 Goods 类，使输出为 Weight:8 Total weight:188 和 Total weight is 188：
class Goods {
  const int weight;
  static int total_weight;
public:
  ____①____
  ~Goods(){ total_weight-=weight; }
  int getWeight() const { return weight; }
  static int totalWeight(){ return total_weight; }
};
____②____
void display(____③____) {
  cout<<"Weight:"<<g.getWeight()
      <<" Total weight:"<<Goods::totalWeight()<<endl;
}
int main() {
  Goods g1(8),g2(80),g3(100);
  display(g1);
  cout<<"Total weight is "<<Goods::totalWeight()<<endl;
}`,
    acceptedAnswers: [
      [
        "Goods(int w):weight(w){total_weight+=w;}",
        "Goods(int w):weight(w){ total_weight+=w; }",
      ],
      ["int Goods::total_weight=0;", "int Goods::total_weight = 0;"],
      ["const Goods& g", "const Goods &g", "const Goods & g"],
    ],
    explanation:
      "const 数据成员必须在初始化列表构造；静态数据成员要在类外定义；display 以 const 引用避免复制并接受只读对象。",
  }),
  fullProgram("2020", "prog03", {
    chapter: 5,
    topicIds: ["K22", "K24", "K26"],
    title: "单词按长度稳定排序",
    prompt:
      "第一行输入整数 n，第二行输入含 n 个单词的句子（单词间可有多余空格）。按单词长度从短到长稳定排序；长度相同时保持原出现顺序。输出规范化为单词间只有一个空格的句子。",
    starterCode: String.raw`#include <iostream>
#include <string>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> words(n);
    for (string& word : words) cin >> word;
    // 按长度稳定排序并输出
    return 0;
}
`,
    referenceCode: String.raw`#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> words(n);
    for (string& word : words) cin >> word;
    stable_sort(words.begin(), words.end(), [](const string& a, const string& b) {
        return a.size() < b.size();
    });
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << words[i];
    }
    cout << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "4\naaa b cc dddd\n",
        expected: "b cc aaa dddd\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "6\nz qq aa b cc d\n",
        expected: "z b d qq aa cc\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "3\nsame tiny x\n",
        expected: "x same tiny\n",
        public: false,
      },
    ],
    explanation:
      "稳定排序只比较长度，不额外比较字典序，因此等长单词会保持输入顺序；输出时由程序统一控制单个空格。",
  }),
  fullProgram("2020", "prog04", {
    chapter: 10,
    topicIds: ["K45", "K47", "K52"],
    title: "补全 myString 类",
    prompt:
      "实现 myString 类：构造函数为以 '\\0' 结尾的字符序列分配独立空间；stringCat 把另一个 myString 拼接到当前对象；disp 输出字符串；getLen 返回当前长度。禁止使用 std::string。输入两行字符串，输出拼接结果及长度。",
    starterCode: String.raw`#include <iostream>
#include <cstring>
using namespace std;

class myString {
    char *data;
    int len;
public:
    myString(const char *s = "");
    ~myString();
    void stringCat(const myString& other);
    void disp() const;
    int getLen() const;
};

myString::myString(const char *) : data(new char[1]), len(0) {
    data[0] = '\0';
}

myString::~myString() {
    delete[] data;
}

void myString::stringCat(const myString&) {}

void myString::disp() const {
    cout << data << '\n';
}

int myString::getLen() const {
    return len;
}

int main() {
    char a[256], b[256];
    cin.getline(a, 256);
    cin.getline(b, 256);
    myString str1(a), str2(b);
    str1.stringCat(str2);
    str1.disp();
    cout << "Length of str1:" << str1.getLen() << '\n';
    return 0;
}
`,
    referenceCode: String.raw`#include <iostream>
#include <cstring>
using namespace std;

class myString {
    char *data;
    int len;
public:
    myString(const char *s = "") {
        len = static_cast<int>(strlen(s));
        data = new char[len + 1];
        strcpy(data, s);
    }
    ~myString() { delete[] data; }
    void stringCat(const myString& other) {
        int nextLen = len + other.len;
        char *next = new char[nextLen + 1];
        strcpy(next, data);
        strcat(next, other.data);
        delete[] data;
        data = next;
        len = nextLen;
    }
    void disp() const { cout << data << '\n'; }
    int getLen() const { return len; }
};

int main() {
    char a[256], b[256];
    cin.getline(a, 256);
    cin.getline(b, 256);
    myString str1(a), str2(b);
    str1.stringCat(str2);
    str1.disp();
    cout << "Length of str1:" << str1.getLen() << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "I am \na student.\n",
        expected: "I am a student.\nLength of str1:15\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "abc\nXYZ\n",
        expected: "abcXYZ\nLength of str1:6\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "\nhello\n",
        expected: "hello\nLength of str1:5\n",
        public: false,
      },
    ],
    explanation:
      "拼接前申请足够大的新缓冲区，复制两边内容后再释放旧缓冲区。不要让两个对象共享同一块动态内存，否则析构会产生重复释放。",
  }),

  fullChoice("2021", "q01", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 1,
    topicIds: ["K01"],
    prompt: "经典计算机硬件结构由冯·诺依曼提出，因此被称为冯·诺依曼体系结构。下列哪一项不属于该结构的五大部分？",
    options: optionsFromText("运算器", "控制器", "编译器", "存储器"),
    answer: "C",
    explanation:
      "冯·诺依曼体系结构的五大部分是运算器、控制器、存储器、输入设备和输出设备。编译器是软件工具，不属于硬件五大部分。",
  }),

  fullOutput("2021", "run01", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 5,
    topicIds: ["K19", "K24", "K25"],
    prompt:
      `写出程序输出：
#include <iostream>
using namespace std;
int main() {
  char a[3] = {'d', 'c', 'h'};
  float b[3] = {1, 2, 3};
  int c[3] = {0};
  int j;
  for (int i = 0; i < 3; i++) {
    j = 0;
    while (j < 3 && a[i] <= a[j]) {
      c[i] += ((a[j] - 'a') / b[i]);
      j++;
    }
  }
  for (int i = 0; i < 3; i++)
    cout << c[i] << " ";
  return 0;
}`,
    answer: "3 5 0",
    explanation:
      "外层循环以 a[i] 为阈值，内层从开头找不小于它的字符。整数赋值会截断浮点除法结果，因此 c[0] 为 3，c[1] 为 1+1+3=5，c[2] 为 0。",
  }),
  fullOutput("2021", "run02", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 6,
    topicIds: ["K28", "K30"],
    prompt:
      `写出程序输出：
#include <iostream>
using namespace std;
void f(int a, int &b) {
  static int c = 3;
  c += c * 2;
  b = (a++) + c;
}
int main() {
  int a[10] = {3, 15, 9, 8, 12, 35};
  int b[40] = {0};
  for (int i = 0; i < 3; i++) {
    f(a[i], b[i]);
    b[i]++;
    cout << b[i] << endl;
  }
  return 0;
}`,
    answer: "13\n43\n91",
    explanation:
      "静态局部变量 c 只初始化一次，每轮先乘 3；b 是引用参数，函数返回后再次自增，因此依次输出 13、43、91。",
  }),
  fullOutput("2021", "run03", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 5,
    topicIds: ["K20"],
    prompt:
      `写出程序输出：
#include <iostream>
using namespace std;
int main() {
  char ch[2][5] = {"6967", "8284"}, *p[2];
  int i, j, s = 0;
  for (i = 0; i < 2; i++) p[i] = ch[i];
  for (i = 0; i < 2; i++)
    for (j = 0; p[i][j] > '0'; j += 2)
      s = 10 * s + p[i][j] - '0';
  cout << s << endl;
  return 0;
}`,
    answer: "6688",
    explanation:
      "内层循环每隔一个字符取值，两个字符串分别贡献 66 和 88，最终组成 6688。",
  }),
  fullOutput("2021", "run04", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 5,
    topicIds: ["K24", "K26"],
    prompt:
      `写出程序输出：
#include <iostream>
#include <cstring>
using namespace std;
char *myfun(char *s1, char s2[]) {
  for (int i = 0; s1[i] != '\\0'; ++i) s1[i]++;
  strcat(s2, s1);
  return s2 + 1;
}
int main() {
  char *a = new char[10], *p = new char[10], b[5] = "AB";
  *p = *a = 0;
  for (int i = 0; i < 3; ++i) {
    strcat(a, myfun(b, p));
    cout << a << endl;
  }
  delete[] a;
  delete[] p;
  return 0;
}`,
    answer: "C\nCCCD\nCCCDCCDDE",
    explanation:
      "每次调用先把 b 中的字符整体后移一位，再拼到 p 后面，返回 p+1 继续追加到 a。三次追加分别得到 C、CCCD、CCCDCCDDE。",
  }),
  fullOutput("2021", "run05", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 10,
    topicIds: ["K44", "K45"],
    prompt:
      `写出程序输出：
#include <iostream>
using namespace std;
class CMoney {
  int yuan, jiao, fen;
public:
  CMoney(int y = 0, int j = 0, int f = 0);
  void disp();
};
CMoney::CMoney(int y, int j, int f) {
  yuan = y;
  jiao = j;
  fen = f;
}
void CMoney::disp() {
  cout << "我有" << yuan << "元" << jiao << "角" << fen << "分" << endl;
}
int main() {
  CMoney m, m1(100), m2(100, 5), m3(100, 5, 2);
  m.disp();
  m1.disp();
  m2.disp();
  m3.disp();
  return 0;
}`,
    answer:
      "我有0元0角0分\n我有100元0角0分\n我有100元5角0分\n我有100元5角2分",
    explanation:
      "默认参数从右向左补齐，m、m1、m2、m3 分别使用不同数量的实参，其余分量取默认值 0。",
  }),
  fullOutput("2021", "run06", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 3,
    topicIds: ["K12"],
    prompt:
      `写出程序输出：
#include <iostream>
#define N 4
using namespace std;
int main() {
  int a[N], n = 1234, i = 0;
  while (n && i < N) {
    a[i] = n % 10;
    n /= 10;
    i++;
  }
  for (i = 0; i < N; i++) {
    switch (a[i]) {
    case 1:
      cout << "One ";
      break;
    case 2:
      cout << "Two ";
      break;
    case 3:
      cout << "Three ";
    default:
      cout << "Default" << endl;
    }
  }
  return 0;
}`,
    answer: "Default\nThree Default\nTwo One",
    explanation:
      "数组保存 1234 的逆序各位，即 4、3、2、1。case 3 后没有 break，会继续执行 default；最后两个单词之间没有额外换行。",
  }),
  fullOutput("2021", "run07", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 4,
    topicIds: ["K16"],
    prompt:
      `写出程序输出：
#include <iostream>
using namespace std;
void fun(int A[], int n) {
  if (n > 0) {
    fun(A, n - 1);
    int tmp = A[n - 1];
    for (int i = n - 1; i >= 0; i--) {
      if (i == 0 || A[i - 1] <= tmp) {
        A[i] = tmp;
        break;
      } else {
        A[i] = A[i - 1];
      }
    }
  }
}
int main() {
  int num[5] = {1, 3, 5, 0, 2};
  fun(num, 5);
  for (int i = 0; i < 5; i++) cout << num[i] << " ";
  return 0;
}`,
    answer: "0 1 2 3 5",
    explanation:
      "递归先把前缀排好，再把当前元素插入前缀的正确位置，实际完成一次递归版插入排序；原数组升序排列为 0、1、2、3、5。",
  }),

  fullFill("2021", "fill01", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 5,
    topicIds: ["K23"],
    prompt:
      `补全二分查找程序：
int search(____①____) {
  int left = 0, right = len - 1, mid;
  while (____②____) {
    mid = left + (right - left) / 2;
    if (nums[mid] == target) {
      return mid;
    } else if (____③____) {
      ____④____;
    } else {
      left = mid + 1;
    }
  }
  return -1;
}`,
    acceptedAnswers: [
      ["int *nums, int len, int target", "int* nums, int len, int target"],
      ["left <= right", "left<=right"],
      ["nums[mid] > target", "nums[mid]>target"],
      ["right = mid - 1", "right=mid-1", "right = mid-1"],
    ],
    explanation:
      "经典闭区间二分查找的循环条件为 left<=right；当中间值大于目标时，目标只可能在左半区，应执行 right=mid-1。",
  }),
  fullFill("2021", "fill02", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 10,
    topicIds: ["K44", "K45", "K49"],
    prompt:
      `补全计算两点间距离的程序：
#include <iostream>
#include <cmath>
using namespace std;
class Distance {
  double x1, y1, x2, y2;
  double dist;
public:
  Distance(int, int, int, int);
  double getdist() { return ____①____; }
  void showfirstpoint() {
    cout << x1 << " " << y1 << endl;
  }
};
____②____ {
  double x = ____③____;
  double y = ____④____;
  dist = sqrt(y * y + x * x);
}`,
    acceptedAnswers: [
      ["dist"],
      [
        "Distance::Distance(int m1, int n1, int m2, int n2):x1(m1),y1(n1),x2(m2),y2(n2)",
        "Distance::Distance(int m1, int n1, int m2, int n2) : x1(m1), y1(n1), x2(m2), y2(n2)",
      ],
      ["x1-x2", "x1 - x2"],
      ["y1-y2", "y1 - y2"],
    ],
    explanation:
      "构造函数用初始化列表保存四个坐标；两点在 x、y 方向上的差分别由第一点减第二点得到，再计算欧氏距离。",
  }),
  fullFill("2021", "fill03", {
    sourceStatus: "official",
    sourceNote: "答案据 2021 原答案文档",
    chapter: 10,
    topicIds: ["K51"],
    prompt:
      `补全使 Clownfish::disp 能访问 SeaAnemone 私有成员的程序：
____①____
class Clownfish {
  char name[10];
  int len;
public:
  Clownfish(const char *n, int l) {
    strcpy(name, n);
    len = l;
  }
  void disp(const SeaAnemone& x);
};
class SeaAnemone {
  ____②____
  char name[10];
  int len;
public:
  SeaAnemone(const char *n, int l) {
    strcpy(name, n);
    len = l;
  }
};`,
    acceptedAnswers: [
      ["class SeaAnemone;", "class SeaAnemone"],
      [
        "friend void Clownfish::disp(const SeaAnemone&);",
        "friend void Clownfish::disp(const SeaAnemone &);",
        "friend void Clownfish::disp(const SeaAnemone& x);",
        "friend void Clownfish::disp(const SeaAnemone &x);",
        "friend class Clownfish;",
      ],
    ],
    explanation:
      "SeaAnemone 在 Clownfish 之后定义，所以需要先写类的前向声明；再把具体成员函数声明为友元（或将 Clownfish 声明为友元类），才能读取其私有成员。",
  }),
  fullProgram("2021", "prog04", {
    sourceStatus: "ai_supplement",
    sourceNote: "据 2021 原卷编程题改写为可编译判题的方阵类题",
    chapter: 10,
    topicIds: ["K45", "K46", "K47", "K52"],
    title: "方阵 Array 的循环移动与深拷贝",
    prompt:
      "实现方阵类 Array：构造 n×n 动态矩阵，支持输入、打印、循环上移、循环下移、深拷贝构造和析构。程序先输出原矩阵，再输出每行循环上移一次的矩阵，最后输出深拷贝后每行循环下移一次、恢复原样的矩阵。相邻元素之间一个空格。",
    starterCode: String.raw`#include <iostream>
using namespace std;

class Array {
    int size;
    int **matrix;
public:
    Array(int n);
    Array(const Array& other);
    ~Array();
    void input();
    void print() const;
    void upShift();
    friend void downShift(Array& arr);
};

Array::Array(int n) : size(n), matrix(nullptr) {
    // 在这里申请 n×n 动态矩阵
}

Array::Array(const Array& other) : size(other.size), matrix(nullptr) {
    // 在这里完成深拷贝
}

Array::~Array() {
    // 在这里释放动态矩阵
}

void Array::input() {
    // 读入矩阵
}

void Array::print() const {
    // 输出矩阵
}

void Array::upShift() {
    // 每行循环上移一行
}

void downShift(Array& arr) {
    // 每行循环下移一行
}

int main() {
    int n;
    cin >> n;
    Array arr(n);
    arr.input();
    arr.print();
    cout << '\n';
    arr.upShift();
    arr.print();
    cout << '\n';
    Array brr(arr);
    downShift(brr);
    brr.print();
    return 0;
}
`,
    referenceCode: String.raw`#include <iostream>
using namespace std;

class Array {
    int size;
    int **matrix;
public:
    Array(int n);
    Array(const Array& other);
    ~Array();
    void input();
    void print() const;
    void upShift();
    friend void downShift(Array& arr);
};

Array::Array(int n) : size(n), matrix(new int*[n]) {
    for (int i = 0; i < size; ++i) matrix[i] = new int[size];
}

Array::Array(const Array& other) : size(other.size), matrix(new int*[size]) {
    for (int i = 0; i < size; ++i) {
        matrix[i] = new int[size];
        for (int j = 0; j < size; ++j) matrix[i][j] = other.matrix[i][j];
    }
}

Array::~Array() {
    for (int i = 0; i < size; ++i) delete[] matrix[i];
    delete[] matrix;
}

void Array::input() {
    for (int i = 0; i < size; ++i)
        for (int j = 0; j < size; ++j) cin >> matrix[i][j];
}

void Array::print() const {
    for (int i = 0; i < size; ++i) {
        for (int j = 0; j < size; ++j) {
            if (j) cout << ' ';
            cout << matrix[i][j];
        }
        cout << '\n';
    }
}

void Array::upShift() {
    int *first = new int[size];
    for (int j = 0; j < size; ++j) first[j] = matrix[0][j];
    for (int i = 0; i < size - 1; ++i)
        for (int j = 0; j < size; ++j) matrix[i][j] = matrix[i + 1][j];
    for (int j = 0; j < size; ++j) matrix[size - 1][j] = first[j];
    delete[] first;
}

void downShift(Array& arr) {
    int *last = new int[arr.size];
    for (int j = 0; j < arr.size; ++j) last[j] = arr.matrix[arr.size - 1][j];
    for (int i = arr.size - 1; i > 0; --i)
        for (int j = 0; j < arr.size; ++j) arr.matrix[i][j] = arr.matrix[i - 1][j];
    for (int j = 0; j < arr.size; ++j) arr.matrix[0][j] = last[j];
    delete[] last;
}

int main() {
    int n;
    cin >> n;
    Array arr(n);
    arr.input();
    arr.print();
    cout << '\n';
    arr.upShift();
    arr.print();
    cout << '\n';
    Array brr(arr);
    downShift(brr);
    brr.print();
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "3\n1 2 3\n4 5 6\n7 8 9\n",
        expected: "1 2 3\n4 5 6\n7 8 9\n\n4 5 6\n7 8 9\n1 2 3\n\n1 2 3\n4 5 6\n7 8 9\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "1\n42\n",
        expected: "42\n\n42\n\n42\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "2\n1 2\n3 4\n",
        expected: "1 2\n3 4\n\n3 4\n1 2\n\n1 2\n3 4\n",
        public: false,
      },
    ],
    explanation:
      "循环上移先保存第一行，再把其余行整体上移，最后将原第一行放到末尾；循环下移方向相反。拷贝构造必须逐行分配并复制元素，否则两个对象会共享同一块内存并在析构时重复释放。",
  }),

  fullOutput("2022-A", "run04", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 A 卷原题和参考答案整理",
    chapter: 7,
    topicIds: ["K24", "K26", "K33"],
    prompt:
      `写出程序输出：
#include <iostream>
#include <cstring>
using namespace std;
char *myfun1(char *p) {
  char *s = new char[strlen(p) + 1];
  return s;
}
char &myfun2(char a[]) {
  return a[0];
}
int main() {
  char a[3][4] = {"one", "two", "six"}, *p = a[1];
  p = strcpy(myfun1(p), a[1]);
  cout << p << endl;
  char &b = myfun2(p);
  cout << &b + 1;
  return 0;
}`,
    answer: "two\nwo",
    explanation:
      "第一次输出复制后的字符串 two；b 是 p[0] 的引用，&b+1 指向 p[1]，因此从 p[1] 开始输出 wo。",
  }),
  fullFill("2022-A", "fill01", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 A 卷原题和参考答案整理",
    chapter: 4,
    topicIds: ["K18"],
    prompt:
      `补全新鸡兔同笼程序。输入 1 表示鸡，输入 2 表示兔子，统计动物总数和腿数：
int sum = 0, leg = 0, type;
while (cin >> type) {
  sum____①____;
  leg____②____;
}`,
    acceptedAnswers: [
      ["sum++", "sum = sum + 1", "sum+=1"],
      ["leg += type * 2", "leg=leg+type*2", "leg = leg + type * 2", "leg+=type*2"],
    ],
    explanation:
      "每读入一种动物，总数增加 1；鸡和兔子分别有 2 条腿，所以腿数增加 type*2。",
  }),
  fullFill("2022-A", "fill02", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 A 卷原题和参考答案整理",
    chapter: 4,
    topicIds: ["K18"],
    prompt:
      `补全输出 10000 以内能被 7 整除且个位数为 3 的整数：
int i, j;
for (i = 0; ____①____; i++) {
  j = i * 10 + 3;
  if (____②____) cout << j << " ";
}`,
    acceptedAnswers: [
      ["i <= 999", "i<=999", "i < 1000", "i<1000"],
      ["j % 7 == 0", "j%7==0"],
    ],
    explanation:
      "j=i*10+3 保证个位为 3；i 从 0 到 999 时 j 不超过 9993，因此循环上限写 i<=999 或 i<1000。再用 j%7==0 筛选能被 7 整除的数。",
  }),
  fullFill("2022-A", "fill03", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 A 卷原题和参考答案整理",
    chapter: 10,
    topicIds: ["K51", "K52"],
    prompt:
      `补全利用递归把数组循环右移 m 位的程序：
class Data {
  ____①____
  int *arr, num;
public:
  Data();
  void printall();
  ~Data() { ____②____; }
};
void move(const Data &data, int m) {
  int arr_end, *p;
  arr_end = data.arr[data.num - 1];
  for (p = ____③____; p > ____④____; p--)
    ____⑤____;
  data.arr[0] = arr_end;
  m--;
  if (m > 0) move(data, m);
}
Data::Data() {
  cin >> num;
  ____⑥____;
  for (int i = 0; i < num; i++) cin >> arr[i];
}`,
    acceptedAnswers: [
      [
        "friend void move(const Data&, int);",
        "friend void move(const Data &, int);",
        "friend void move(const Data & data, int m);",
        "friend void move(const Data& data, int m);",
      ],
      ["delete[] arr", "delete [] arr"],
      ["data.arr + data.num - 1", "data.arr+data.num-1"],
      ["data.arr", "data.arr + 0"],
      ["*p = *(p - 1)", "*p=*(p-1)", "*p = *(p - 1)"],
      ["arr = new int[num]", "arr=new int[num]"],
    ],
    explanation:
      "move 需要访问 Data 的私有成员，因此声明为友元；每次递归保存末元素并把前面的元素右移一格，最后将末元素放到首位。动态数组由构造函数 new[] 分配，析构函数用 delete[] 释放。",
  }),
  fullProgram("2022-A", "prog03", {
    sourceStatus: "ai_supplement",
    sourceNote: "原卷无答案；按原题 printStart 的语义改写为 stdin/stdout 判题",
    chapter: 5,
    topicIds: ["K24", "K26"],
    title: "输出以小写指定字母开头的单词",
    prompt:
      "第一行输入一个小写字母 ch，第二行输入由小写字母单词和单个空格组成的句子，首尾无空格。输出所有以 ch 开头的单词，单词之间用一个空格分隔；没有匹配时输出空行。",
    starterCode: String.raw`#include <iostream>
#include <string>
#include <sstream>
using namespace std;

void printStart(const string& sentence, char ch) {
    // 在这里按空格拆分并输出匹配的单词
}

int main() {
    char ch;
    cin >> ch;
    cin.get();
    string sentence;
    getline(cin, sentence);
    printStart(sentence, ch);
    return 0;
}
`,
    referenceCode: String.raw`#include <iostream>
#include <string>
#include <sstream>
using namespace std;

void printStart(const string& sentence, char ch) {
    istringstream input(sentence);
    string word;
    bool first = true;
    while (input >> word) {
        if (!word.empty() && word[0] == ch) {
            if (!first) cout << ' ';
            cout << word;
            first = false;
        }
    }
    cout << '\n';
}

int main() {
    char ch;
    cin >> ch;
    cin.get();
    string sentence;
    getline(cin, sentence);
    printStart(sentence, ch);
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "a\napple banana apricot\n",
        expected: "apple apricot\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "c\ncat dog cow\n",
        expected: "cat cow\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "z\nalpha beta\n",
        expected: "\n",
        public: false,
      },
    ],
    explanation:
      "按空白拆分单词后只检查首字母；用 first 标志控制分隔空格，因此匹配到多个单词时输出格式仍然规范。",
  }),
  fullProgram("2022-A", "prog04", {
    sourceStatus: "ai_supplement",
    sourceNote: "原卷无答案；按 vect 类的内积题改写为可编译判题",
    chapter: 10,
    topicIds: ["K45", "K47", "K54"],
    title: "向量类 vect 与内积",
    prompt:
      "实现 vect 类和 vec_mul 函数。vect 用动态数组保存 n 个 double，构造时复制输入数据，析构时释放空间；vec_mul 计算两个等长向量的内积。输入 n，随后输入两个向量，输出内积，保留两位小数。可以添加必要的 public 访问函数，但不要改变主函数的调用方式。",
    starterCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class vect {
    double *data;
    int size;
public:
    vect(double *values, int n) : data(new double[n]), size(n) {
        for (int i = 0; i < size; ++i) data[i] = values[i];
    }
    ~vect() { delete[] data; }
    // 在这里按需要添加 public 访问函数
};

double vec_mul(const vect& a, const vect& b) {
    // 在这里计算并返回点积
    return 0;
}

int main() {
    int n;
    cin >> n;
    double *a = new double[n];
    double *b = new double[n];
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int i = 0; i < n; ++i) cin >> b[i];
    vect x(a, n), y(b, n);
    cout << fixed << setprecision(2) << vec_mul(x, y) << '\n';
    delete[] a;
    delete[] b;
    return 0;
}
`,
    referenceCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class vect {
    double *data;
    int size;
public:
    vect(double *values, int n) : data(new double[n]), size(n) {
        for (int i = 0; i < size; ++i) data[i] = values[i];
    }
    ~vect() { delete[] data; }
    double get(int index) const { return data[index]; }
    int getSize() const { return size; }
};

double vec_mul(const vect& a, const vect& b) {
    double result = 0;
    for (int i = 0; i < a.getSize(); ++i) {
        result += a.get(i) * b.get(i);
    }
    return result;
}

int main() {
    int n;
    cin >> n;
    double *a = new double[n];
    double *b = new double[n];
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int i = 0; i < n; ++i) cin >> b[i];
    vect x(a, n), y(b, n);
    cout << fixed << setprecision(2) << vec_mul(x, y) << '\n';
    delete[] a;
    delete[] b;
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "3\n1 2 3\n4 5 6\n",
        expected: "32.00\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "2\n0.5 -2\n4 1.5\n",
        expected: "-1.00\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "4\n0 1 2 3\n5 6 7 8\n",
        expected: "44.00\n",
        public: false,
      },
    ],
    explanation:
      "vect 构造函数必须复制输入数组，不能让两个对象共享调用方的缓冲区；vec_mul 按下标累加对应分量乘积，访问函数让普通友元式接口不需要直接暴露私有指针。",
  }),

  fullOutput("2022-B", "run03", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 B 卷原题和参考答案整理",
    chapter: 7,
    topicIds: ["K24", "K26", "K33"],
    prompt:
      `写出程序输出：
#include <iostream>
#include <cstring>
using namespace std;
char *myfun1(char *p) {
  char *s = new char[strlen(p) + 1];
  return s;
}
char &myfun2(char a[]) {
  return a[0];
}
int main() {
  char a[3][4] = {"one", "two", "six"}, *p = a[1];
  p = strcpy(myfun1(p), a[1]);
  cout << p << endl;
  char &b = myfun2(p);
  cout << &b + 1;
  return 0;
}`,
    answer: "two\nwo",
    explanation:
      "p 指向复制后的字符串 two；对首字符的引用取地址再加 1，得到指向第二个字符的指针，所以第二次输出 wo。",
  }),
  fullOutput("2022-B", "run06", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 B 卷原题和参考答案整理",
    chapter: 10,
    topicIds: ["K44", "K62"],
    prompt:
      `写出程序输出：
#include <iostream>
using namespace std;
class setTry {
public:
  setTry() { cout << "1,"; }
  ~setTry() { cout << "2,"; }
  void dosomething() { cout << "3,"; }
};
int main() {
  setTry newOne[3];
  try {
    for (int i = 0; i < 3; i++) {
      newOne[i].dosomething();
      throw(i);
      newOne[i].dosomething();
    }
  } catch (int i) {
    cout << i << ',';
  }
  cout << "8,";
  return 0;
}`,
    answer: "1,1,1,3,0,8,2,2,2,",
    explanation:
      "数组先构造 3 个对象，第一次 dosomething 输出 3 后抛出 0；捕获后继续输出 8，函数结束时数组元素按逆序析构，输出三个 2。",
  }),
  fullFill("2022-B", "fill01", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 B 卷原题和参考答案整理",
    chapter: 4,
    topicIds: ["K18"],
    prompt:
      `补全输出 10000 以内能被 7 整除且个位数为 3 的整数：
int i, j;
for (i = 0; ____①____; i++) {
  j = i * 10 + 3;
  if (____②____) cout << j << " ";
}`,
    acceptedAnswers: [
      ["i <= 999", "i<=999", "i < 1000", "i<1000"],
      ["j % 7 == 0", "j%7==0"],
    ],
    explanation:
      "先由 i*10+3 保证个位为 3，循环只枚举到 999，保证结果小于 10000；再判断 j 是否能被 7 整除。",
  }),
  fullFill("2022-B", "fill02", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 B 卷原题和参考答案整理",
    chapter: 4,
    topicIds: ["K18"],
    prompt:
      `补全新鸡兔同笼程序。输入 1 表示鸡，输入 2 表示兔子，统计动物总数和腿数：
int sum = 0, leg = 0, type;
while (cin >> type) {
  sum____①____;
  leg____②____;
}`,
    acceptedAnswers: [
      ["sum++", "sum = sum + 1", "sum+=1"],
      ["leg += type * 2", "leg=leg+type*2", "leg = leg + type * 2", "leg+=type*2"],
    ],
    explanation:
      "鸡和兔都让动物总数加一，腿数增加 type*2；type 为 1 或 2 时分别得到 2 或 4 条腿。",
  }),
  fullFill("2022-B", "fill03", {
    sourceStatus: "official",
    sourceNote: "答案据 2022 B 卷原题和参考答案整理",
    chapter: 10,
    topicIds: ["K51", "K52"],
    prompt:
      `补全利用递归把数组循环右移 m 位的程序：
class Data {
  ____①____
  int *arr, num;
public:
  Data();
  void printall();
  ~Data() { ____②____; }
};
void move(const Data &data, int m) {
  int arr_end, *p;
  arr_end = data.arr[data.num - 1];
  for (p = ____③____; p > ____④____; p--)
    ____⑤____;
  data.arr[0] = arr_end;
  m--;
  if (m > 0) move(data, m);
}
Data::Data() {
  cin >> num;
  ____⑥____;
  for (int i = 0; i < num; i++) cin >> arr[i];
}`,
    acceptedAnswers: [
      [
        "friend void move(const Data&, int);",
        "friend void move(const Data &, int);",
        "friend void move(const Data & data, int m);",
        "friend void move(const Data& data, int m);",
      ],
      ["delete[] arr", "delete [] arr"],
      ["data.arr + data.num - 1", "data.arr+data.num-1"],
      ["data.arr", "data.arr + 0"],
      ["*p = *(p - 1)", "*p=*(p-1)", "*p = *(p - 1)"],
      ["arr = new int[num]", "arr=new int[num]"],
    ],
    explanation:
      "move 需要访问 Data 的私有成员，所以必须声明为友元；每一轮保存末元素，再把前面元素右移，最后把末元素放到数组开头。动态数组由构造函数分配并在析构函数中释放。",
  }),
  fullProgram("2022-B", "prog03", {
    sourceStatus: "ai_supplement",
    sourceNote: "原卷无答案；按原题 check 函数改写为 stdin/stdout 判题",
    chapter: 2,
    topicIds: ["K05"],
    title: "合法变量名判断",
    prompt:
      "输入第一行 n，随后输入 n 个不含空白的字符串。逐个判断是否为合法 C++ 变量名：首字符只能是字母或下划线，后续字符只能是字母、数字或下划线，并且不能是 C++ 关键字。每个字符串输出一行 valid 或 invalid。",
    starterCode: String.raw`#include <iostream>
#include <string>
using namespace std;

bool check(const string& name) {
    // 在这里完成字符规则与关键字判断
    return false;
}

int main() {
    int n;
    cin >> n;
    while (n--) {
        string name;
        cin >> name;
        cout << (check(name) ? "valid" : "invalid") << '\n';
    }
    return 0;
}
`,
    referenceCode: String.raw`#include <iostream>
#include <string>
#include <unordered_set>
using namespace std;

bool check(const string& name) {
    static const unordered_set<string> keywords = {
        "alignas", "alignof", "and", "and_eq", "asm", "auto", "bitand",
        "bitor", "bool", "break", "case", "catch", "char", "class", "compl",
        "const", "constexpr", "const_cast", "continue", "decltype", "default",
        "delete", "do", "double", "dynamic_cast", "else", "enum", "explicit",
        "extern", "false", "float", "for", "friend", "goto", "if", "inline",
        "int", "long", "mutable", "namespace", "new", "noexcept", "not",
        "not_eq", "nullptr", "operator", "or", "or_eq", "private", "protected",
        "public", "register", "reinterpret_cast", "return", "short", "signed",
        "sizeof", "static", "static_assert", "static_cast", "struct", "switch",
        "template", "this", "thread_local", "throw", "true", "try", "typedef",
        "typeid", "typename", "union", "unsigned", "using", "virtual", "void",
        "volatile", "wchar_t", "while", "xor", "xor_eq"
    };
    if (name.empty() || keywords.count(name)) return false;
    if (!(name[0] == '_' || (name[0] >= 'A' && name[0] <= 'Z') ||
          (name[0] >= 'a' && name[0] <= 'z'))) {
        return false;
    }
    for (size_t i = 1; i < name.size(); ++i) {
        char ch = name[i];
        if (!(ch == '_' || (ch >= 'A' && ch <= 'Z') ||
              (ch >= 'a' && ch <= 'z') || (ch >= '0' && ch <= '9'))) {
            return false;
        }
    }
    return true;
}

int main() {
    int n;
    cin >> n;
    while (n--) {
        string name;
        cin >> name;
        cout << (check(name) ? "valid" : "invalid") << '\n';
    }
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "4\ncount\n_2sum\n2sum\nint\n",
        expected: "valid\nvalid\ninvalid\ninvalid\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "3\nA1\na-b\nfor\n",
        expected: "valid\ninvalid\ninvalid\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "3\n_\nvalue_2\nwhile\n",
        expected: "valid\nvalid\ninvalid\n",
        public: false,
      },
    ],
    explanation:
      "标识符首字符不能为数字，后续字符可以包含数字；关键字虽然满足字符规则，也仍然不能作为变量名。",
  }),
  fullProgram("2022-B", "prog04", {
    sourceStatus: "ai_supplement",
    sourceNote: "原卷无答案；按 vect 类的内积题改写为可编译判题",
    chapter: 10,
    topicIds: ["K45", "K47", "K54"],
    title: "向量类 vect 与内积",
    prompt:
      "实现 vect 类和 vec_mul 函数。vect 用动态数组保存 n 个 double，构造时复制输入数据，析构时释放空间；vec_mul 计算两个等长向量的内积。输入 n，随后输入两个向量，输出内积，保留两位小数。可以添加必要的 public 访问函数，但不要改变主函数的调用方式。",
    starterCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class vect {
    double *data;
    int size;
public:
    vect(double *values, int n) : data(new double[n]), size(n) {
        for (int i = 0; i < size; ++i) data[i] = values[i];
    }
    ~vect() { delete[] data; }
    // 在这里按需要添加 public 访问函数
};

double vec_mul(const vect& a, const vect& b) {
    // 在这里计算并返回点积
    return 0;
}

int main() {
    int n;
    cin >> n;
    double *a = new double[n];
    double *b = new double[n];
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int i = 0; i < n; ++i) cin >> b[i];
    vect x(a, n), y(b, n);
    cout << fixed << setprecision(2) << vec_mul(x, y) << '\n';
    delete[] a;
    delete[] b;
    return 0;
}
`,
    referenceCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

class vect {
    double *data;
    int size;
public:
    vect(double *values, int n) : data(new double[n]), size(n) {
        for (int i = 0; i < size; ++i) data[i] = values[i];
    }
    ~vect() { delete[] data; }
    double get(int index) const { return data[index]; }
    int getSize() const { return size; }
};

double vec_mul(const vect& a, const vect& b) {
    double result = 0;
    for (int i = 0; i < a.getSize(); ++i) {
        result += a.get(i) * b.get(i);
    }
    return result;
}

int main() {
    int n;
    cin >> n;
    double *a = new double[n];
    double *b = new double[n];
    for (int i = 0; i < n; ++i) cin >> a[i];
    for (int i = 0; i < n; ++i) cin >> b[i];
    vect x(a, n), y(b, n);
    cout << fixed << setprecision(2) << vec_mul(x, y) << '\n';
    delete[] a;
    delete[] b;
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "3\n1 2 3\n4 5 6\n",
        expected: "32.00\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "2\n0.5 -2\n4 1.5\n",
        expected: "-1.00\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "4\n0 1 2 3\n5 6 7 8\n",
      expected: "44.00\n",
        public: false,
      },
    ],
    explanation:
      "向量分量按相同下标相乘后求和；构造函数复制数据使对象拥有自己的存储区，析构函数负责释放它。",
  }),
];

module.exports = questions;
