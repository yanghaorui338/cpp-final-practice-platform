"use strict";

const { program } = require("./questions-shared");

const questions = [
  program({
    id: "2022-A-prog01",
    paper: "2022-A",
    year: 2022,
    recent: true,
    sourceStatus: "ai_supplement",
    sourceNote: "原卷无答案；将原题 check 函数改写为完整 stdin/stdout 判题程序",
    chapter: 2,
    topicIds: ["K05"],
    title: "合法变量名判断",
    prompt:
      "输入第一行 n，随后输入 n 个不含空白的字符串。逐个判断每个字符串是否为合法的 C++ 变量名：首字符只能是字母或下划线，后续字符只能是字母、数字或下划线，并且不能是 C++ 关键字。每个字符串输出一行 valid 或 invalid。",
    starterCode: String.raw`#include <iostream>
#include <string>
using namespace std;

bool isValidName(const string &name) {
    // 在这里完成判断
    return false;
}

int main() {
    int n;
    cin >> n;
    while (n--) {
        string name;
        cin >> name;
        cout << (isValidName(name) ? "valid" : "invalid") << '\n';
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
    referenceCode: String.raw`#include <iostream>
#include <string>
#include <unordered_set>
using namespace std;

bool isValidName(const string &name) {
    static const unordered_set<string> keywords = {
        "alignas", "alignof", "and", "and_eq", "asm", "auto", "bitand",
        "bitor", "bool", "break", "case", "catch", "char", "char16_t",
        "char32_t", "class", "compl", "const", "constexpr", "const_cast",
        "continue", "decltype", "default", "delete", "do", "double",
        "dynamic_cast", "else", "enum", "explicit", "export", "extern",
        "false", "float", "for", "friend", "goto", "if", "inline", "int",
        "long", "mutable", "namespace", "new", "noexcept", "not", "not_eq",
        "nullptr", "operator", "or", "or_eq", "private", "protected",
        "public", "register", "reinterpret_cast", "return", "short",
        "signed", "sizeof", "static", "static_assert", "static_cast",
        "struct", "switch", "template", "this", "thread_local", "throw",
        "true", "try", "typedef", "typeid", "typename", "union", "unsigned",
        "using", "virtual", "void", "volatile", "wchar_t", "while", "xor",
        "xor_eq"
    };
    if (name.empty() || keywords.count(name)) return false;
    auto first = static_cast<unsigned char>(name[0]);
    if (!(name[0] == '_' || (first >= 'A' && first <= 'Z') ||
          (first >= 'a' && first <= 'z'))) {
        return false;
    }
    for (size_t i = 1; i < name.size(); ++i) {
        auto ch = static_cast<unsigned char>(name[i]);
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
        cout << (isValidName(name) ? "valid" : "invalid") << '\n';
    }
    return 0;
}
`,
    explanation:
      "标识符从第二个字符起可以使用数字，但首字符不能是数字；关键字虽然满足字符规则，也不能用作变量名。",
  }),
  program({
    id: "2022-A-prog02",
    paper: "2022-A",
    year: 2022,
    recent: true,
    sourceStatus: "ai_supplement",
    sourceNote: "原卷无答案；依据原题样例补全输入输出约束",
    chapter: 5,
    topicIds: ["K19", "K22"],
    title: "奇数优先升序排列",
    prompt:
      "输入非负整数个数 n（0≤n≤1000）和 n 个整数。将奇数排在偶数之前，两组内部都按升序排列，输出一行，数字之间以一个空格分隔。",
    starterCode: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> values(n);
    for (int &value : values) cin >> value;

    // 在这里排序并按要求输出
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "10\n10 9 8 7 6 5 4 3 2 1\n",
        expected: "1 3 5 7 9 2 4 6 8 10\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "6\n2 4 6 1 3 5\n",
        expected: "1 3 5 2 4 6\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "5\n11 7 8 3 10\n",
        expected: "3 7 11 8 10\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> values(n);
    for (int &value : values) cin >> value;
    sort(values.begin(), values.end());
    stable_partition(values.begin(), values.end(), [](int value) {
        return value % 2 != 0;
    });
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << values[i];
    }
    cout << '\n';
    return 0;
}
`,
    explanation:
      "先整体升序排序，再稳定分组，就能同时满足“奇数在前”和“组内升序”，且不会打乱同组元素的升序关系。",
  }),
  program({
    id: "2022-B-prog01",
    paper: "2022-B",
    year: 2022,
    recent: true,
    sourceStatus: "ai_supplement",
    sourceNote: "原卷无答案；依据原题样例补全输入输出约束",
    chapter: 5,
    topicIds: ["K19", "K22"],
    title: "偶数优先升序排列",
    prompt:
      "输入非负整数个数 n（0≤n≤1000）和 n 个整数。将偶数排在奇数之前，两组内部都按升序排列，输出一行，数字之间以一个空格分隔。",
    starterCode: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> values(n);
    for (int &value : values) cin >> value;

    // 在这里排序并按要求输出
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "10\n10 9 8 7 6 5 4 3 2 1\n",
        expected: "2 4 6 8 10 1 3 5 7 9\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "5\n5 2 9 4 7\n",
        expected: "2 4 5 7 9\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "4\n0 3 8 1\n",
        expected: "0 8 1 3\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> values(n);
    for (int &value : values) cin >> value;
    sort(values.begin(), values.end());
    stable_partition(values.begin(), values.end(), [](int value) {
        return value % 2 == 0;
    });
    for (int i = 0; i < n; ++i) {
        if (i) cout << ' ';
        cout << values[i];
    }
    cout << '\n';
    return 0;
}
`,
    explanation:
      "本题与 A 卷分组方向相反。稳定分组可保留排序后的相对次序，因此两组内部仍然升序。",
  }),
  program({
    id: "2022-B-prog02",
    paper: "2022-B",
    year: 2022,
    recent: true,
    sourceStatus: "ai_supplement",
    sourceNote: "原卷无答案；将原题 printStart 函数改写为完整判题程序",
    chapter: 5,
    topicIds: ["K24", "K26"],
    title: "筛选指定首字母单词",
    prompt:
      "第一行输入一个英文大写字母 ch，第二行输入一行由大写字母单词和单个空格组成的句子。输出句子中所有以 ch 开头的单词，单词间用一个空格分隔；没有匹配单词时输出一个空行。",
    starterCode: String.raw`#include <iostream>
#include <string>
using namespace std;

int main() {
    char ch;
    cin >> ch;
    cin.get();
    string sentence;
    getline(cin, sentence);

    // 在这里输出匹配的单词
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "C\nCats Can Climb High Clouds\n",
        expected: "Cats Can Climb Clouds\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "A\nApple And Banana Also\n",
        expected: "Apple And Also\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "Z\nAlpha Beta Gamma\n",
        expected: "\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    char target;
    cin >> target;
    cin.get();
    string sentence;
    getline(cin, sentence);
    istringstream input(sentence);
    string word;
    bool first = true;
    while (input >> word) {
        if (!word.empty() && word[0] == target) {
            if (!first) cout << ' ';
            cout << word;
            first = false;
        }
    }
    cout << '\n';
    return 0;
}
`,
    explanation:
      "按空白拆分单词，只保留首字符等于目标字符的项，并单独控制分隔空格，可避免行首或行尾多出空格。",
  }),
  program({
    id: "2021-prog01",
    paper: "2021",
    year: 2021,
    recent: true,
    sourceStatus: "ocr_partial",
    sourceNote: "原卷级数公式 OCR 不完整；根据题目要求与标准 sin 级数重建测试接口",
    chapter: 4,
    topicIds: ["K18"],
    title: "用无穷级数计算 sin(x)",
    prompt:
      "输入弧度 x 和精度 epsilon（0<epsilon<1），利用 sin(x)=x-x^3/3!+x^5/5!-... 计算近似值；当新增项绝对值小于 epsilon 时停止。输出保留 8 位小数。",
    starterCode: String.raw`#include <iostream>
using namespace std;

double Sin(double x, double epsilon) {
    // 使用递推计算每一项，避免每一步重新计算阶乘
    return 0;
}

int main() {
    double x, epsilon;
    cin >> x >> epsilon;
    cout.precision(8);
    cout.setf(ios::fixed);
    cout << Sin(x, epsilon) << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "0.5 0.00000001\n",
        expected: "0.47942554\n",
        public: true,
        compare: "float",
        tolerance: 0.000001,
      },
      {
        name: "隐藏测试1",
        input: "1 0.0000000001\n",
        expected: "0.84147098\n",
        public: false,
        compare: "float",
        tolerance: 0.000001,
      },
      {
        name: "隐藏测试2",
        input: "0 0.000001\n",
        expected: "0.00000000\n",
        public: false,
        compare: "float",
        tolerance: 0.000001,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <cmath>
#include <iomanip>
using namespace std;

double Sin(double x, double epsilon) {
    double term = x;
    double sum = x;
    int n = 1;
    while (fabs(term) >= epsilon) {
        term *= -x * x / ((2.0 * n) * (2.0 * n + 1.0));
        sum += term;
        ++n;
    }
    return sum;
}

int main() {
    double x, epsilon;
    cin >> x >> epsilon;
    cout << fixed << setprecision(8) << Sin(x, epsilon) << '\n';
    return 0;
}
`,
    explanation:
      "相邻两项的比值是 -x^2/((2n)(2n+1))。保存上一项后递推可把每轮工作量保持为常数，不必重复求幂和阶乘。",
  }),
  program({
    id: "2021-prog02",
    paper: "2021",
    year: 2021,
    recent: true,
    sourceStatus: "ocr_partial",
    sourceNote: "原卷答案为 OCR 整理；平台补充统一输入格式以验证函数模板",
    chapter: 6,
    topicIds: ["K31", "K22"],
    title: "泛型冒泡排序",
    prompt:
      "第一行输入类型标记 I（整数）或 C（字符），第二行输入元素个数 n，第三行输入 n 个值。用函数模板实现冒泡排序并按升序输出，元素之间以空格分隔。",
    starterCode: String.raw`#include <iostream>
#include <vector>
using namespace std;

template <class T>
void bubbleSort(vector<T> &values) {
    // 在这里完成冒泡排序
}

int main() {
    char type;
    int n;
    cin >> type >> n;
    if (type == 'I') {
        vector<int> values(n);
        for (int &value : values) cin >> value;
        bubbleSort(values);
        for (int i = 0; i < n; ++i) cout << (i ? " " : "") << values[i];
    } else {
        vector<char> values(n);
        for (char &value : values) cin >> value;
        bubbleSort(values);
        for (int i = 0; i < n; ++i) cout << (i ? " " : "") << values[i];
    }
    cout << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "I\n10\n0 2 1 9 6 7 4 8 5 3\n",
        expected: "0 1 2 3 4 5 6 7 8 9\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "C\n4\na s d f\n",
        expected: "a d f s\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "I\n5\n-1 8 -3 8 0\n",
        expected: "-3 -1 0 8 8\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <vector>
#include <utility>
using namespace std;

template <class T>
void bubbleSort(vector<T> &values) {
    const int n = static_cast<int>(values.size());
    for (int end = n - 1; end > 0; --end) {
        bool changed = false;
        for (int i = 0; i < end; ++i) {
            if (values[i + 1] < values[i]) {
                swap(values[i], values[i + 1]);
                changed = true;
            }
        }
        if (!changed) break;
    }
}

int main() {
    char type;
    int n;
    cin >> type >> n;
    if (type == 'I') {
        vector<int> values(n);
        for (int &value : values) cin >> value;
        bubbleSort(values);
        for (int i = 0; i < n; ++i) cout << (i ? " " : "") << values[i];
    } else {
        vector<char> values(n);
        for (char &value : values) cin >> value;
        bubbleSort(values);
        for (int i = 0; i < n; ++i) cout << (i ? " " : "") << values[i];
    }
    cout << '\n';
    return 0;
}
`,
    explanation:
      "函数模板对类型 T 只要求支持比较和交换；提前结束标志能让已有序输入在第一轮后停止。",
  }),
  program({
    id: "2021-prog03",
    paper: "2021",
    year: 2021,
    recent: true,
    sourceStatus: "ocr_partial",
    sourceNote: "原卷函数 twoWords 的完整上下文受 OCR 影响；按原题语义改造为整行文本测试",
    chapter: 5,
    topicIds: ["K20", "K24", "K26"],
    title: "全部句子中的最长与最短单词",
    prompt:
      "第一行输入整数 n，随后输入 n 行句子。句子只含字母单词和单个空格，首尾无空格。输出出现过的长度最大的单词和长度最小的单词；长度并列时取最早出现的那个，两个结果各占一行。",
    starterCode: String.raw`#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    cin >> n;
    cin.get();
    string longest, shortest;

    // 读取 n 行并维护最长、最短单词

    cout << longest << '\n' << shortest << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "2\nI love programming very much\nC plus plus is useful\n",
        expected: "programming\nI\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "3\nA bb ccc\nbb dddd ccc\neeeee f\n",
        expected: "eeeee\nA\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "1\none two three\n",
        expected: "three\none\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <string>
#include <sstream>
using namespace std;

int main() {
    int n;
    cin >> n;
    cin.get();
    string longest, shortest;
    for (int line = 0; line < n; ++line) {
        string sentence;
        getline(cin, sentence);
        istringstream input(sentence);
        string word;
        while (input >> word) {
            if (longest.empty() || word.size() > longest.size()) longest = word;
            if (shortest.empty() || word.size() < shortest.size()) shortest = word;
        }
    }
    cout << longest << '\n' << shortest << '\n';
    return 0;
}
`,
    explanation:
      "题目要求并列时取最早出现的单词，所以只在严格更长或严格更短时更新，等长时保持原值。",
  }),
  program({
    id: "2019-prog01",
    paper: "2019",
    year: 2019,
    recent: true,
    sourceStatus: "official",
    sourceNote: "题目与参考答案据原卷；平台统一输出格式",
    chapter: 4,
    topicIds: ["K18"],
    title: "十进制转 2 至 16 进制",
    prompt:
      "输入一个十进制正整数 d 和目标进制 k（2≤k≤16），输出 d 的 k 进制表示。10 至 15 的数码使用大写 A 至 F。",
    starterCode: String.raw`#include <iostream>
using namespace std;

int main() {
    long long d;
    int k;
    cin >> d >> k;

    // 反复取余、倒序输出
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "60 16\n",
        expected: "3C\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "10 2\n",
        expected: "1010\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "255 16\n",
        expected: "FF\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    long long d;
    int k;
    cin >> d >> k;
    string digits;
    do {
        int remainder = static_cast<int>(d % k);
        digits.push_back(remainder < 10
            ? static_cast<char>('0' + remainder)
            : static_cast<char>('A' + remainder - 10));
        d /= k;
    } while (d > 0);
    reverse(digits.begin(), digits.end());
    cout << digits << '\n';
    return 0;
}
`,
    explanation:
      "第一次求余得到最低位，因此需要把数字依次存入容器，最后反向输出。使用 do-while 可正确处理小于进制数的输入。",
  }),
  program({
    id: "2019-prog02",
    paper: "2019",
    year: 2019,
    recent: true,
    sourceStatus: "official",
    sourceNote: "题目参考答案据原卷；平台改为每次输入一个日期并输出次日",
    chapter: 10,
    topicIds: ["K44", "K45"],
    title: "TDate 类与次日日期",
    prompt:
      "输入月、日、年，使用日期类逻辑计算并输出下一天，格式为 m/d/yyyy。需要正确处理月末、年末和闰年。",
    starterCode: String.raw`#include <iostream>
using namespace std;

class TDate {
private:
    int month;
    int day;
    int year;

    bool isLeapYear() const {
        return (year % 400 == 0) || (year % 4 == 0 && year % 100 != 0);
    }

    int daysInMonth() const {
        // 补全每月天数
        return 31;
    }

public:
    TDate(int m, int d, int y) : month(m), day(d), year(y) {}

    void nextDay() {
        // 补全进入下一日、下一月、下一年的逻辑
    }

    void print() const {
        cout << month << '/' << day << '/' << year << '\n';
    }
};

int main() {
    int month, day, year;
    cin >> month >> day >> year;
    TDate date(month, day, year);
    date.nextDay();
    date.print();
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "2 28 2020\n",
        expected: "2/29/2020\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "12 31 2020\n",
        expected: "1/1/2021\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "2 28 2100\n",
        expected: "3/1/2100\n",
        public: false,
      },
      {
        name: "隐藏测试3",
        input: "4 30 2024\n",
        expected: "5/1/2024\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
using namespace std;

class TDate {
private:
    int month;
    int day;
    int year;

    bool isLeapYear() const {
        return year % 400 == 0 || (year % 4 == 0 && year % 100 != 0);
    }

    int daysInMonth() const {
        static const int days[] = {
            0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31
        };
        if (month == 2 && isLeapYear()) return 29;
        return days[month];
    }

public:
    TDate(int m, int d, int y) : month(m), day(d), year(y) {}

    void nextDay() {
        if (++day > daysInMonth()) {
            day = 1;
            if (++month > 12) {
                month = 1;
                ++year;
            }
        }
    }

    void print() const {
        cout << month << '/' << day << '/' << year << '\n';
    }
};

int main() {
    int month, day, year;
    cin >> month >> day >> year;
    TDate date(month, day, year);
    date.nextDay();
    date.print();
    return 0;
}
`,
    explanation:
      "先递增日，超过当月天数再归 1 并递增月；月超过 12 时归 1 并递增年。闰年规则包含整百年份的例外。",
  }),
  program({
    id: "2018-prog01",
    paper: "2018",
    year: 2018,
    recent: false,
    sourceStatus: "corrected",
    sourceNote: "原题限定 1000 以内；平台增加输入上限 n 以便隐藏测试覆盖不同数据",
    chapter: 4,
    topicIds: ["K14", "K16"],
    title: "范围内的完数",
    prompt:
      "输入正整数 n（2≤n≤10000），输出不超过 n 的所有完数。完数等于除自身外的全部正因子之和。结果按升序输出，数字间用一个空格分隔。",
    starterCode: String.raw`#include <iostream>
using namespace std;

bool isPerfect(int value) {
    // 求真因子之和
    return false;
}

int main() {
    int n;
    cin >> n;
    bool first = true;
    for (int value = 2; value <= n; ++value) {
        if (isPerfect(value)) {
            if (!first) cout << ' ';
            cout << value;
            first = false;
        }
    }
    cout << '\n';
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "1000\n",
        expected: "6 28 496\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "30\n",
        expected: "6 28\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "8128\n",
        expected: "6 28 496 8128\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
using namespace std;

bool isPerfect(int value) {
    if (value < 2) return false;
    int sum = 1;
    for (int factor = 2; factor * factor <= value; ++factor) {
        if (value % factor == 0) {
            sum += factor;
            int partner = value / factor;
            if (partner != factor) sum += partner;
        }
    }
    return sum == value;
}

int main() {
    int n;
    cin >> n;
    bool first = true;
    for (int value = 2; value <= n; ++value) {
        if (isPerfect(value)) {
            if (!first) cout << ' ';
            cout << value;
            first = false;
        }
    }
    cout << '\n';
    return 0;
}
`,
    explanation:
      "成对枚举因子只需检查到 sqrt(value)。1 是每个大于 1 的数的真因子，可以先放入和；正整数本身不计入。",
  }),
  program({
    id: "2020-prog01",
    paper: "2020",
    year: 2020,
    recent: true,
    sourceStatus: "corrected",
    sourceNote: "原卷 OCR 在该题后混入相邻页内容；按清晰可辨的题意恢复",
    chapter: 2,
    topicIds: ["K08", "K18"],
    title: "秒数转换为时分秒",
    prompt:
      "输入一个非负整数表示秒数，输出 h:m:s。小时不限制为两位数，分和秒固定输出两位；例如 10000 输出 2:46:40。",
    starterCode: String.raw`#include <iostream>
using namespace std;

int main() {
    long long total;
    cin >> total;

    // 补全时分秒换算，注意输出补零
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "10000\n",
        expected: "2:46:40\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "59\n",
        expected: "0:00:59\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "7384\n",
        expected: "2:03:04\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    long long total;
    cin >> total;
    long long hours = total / 3600;
    total %= 3600;
    int minutes = static_cast<int>(total / 60);
    int seconds = static_cast<int>(total % 60);
    cout << hours << ':' << setw(2) << setfill('0') << minutes
         << ':' << setw(2) << seconds << '\n';
    return 0;
}
`,
    explanation:
      "一小时 3600 秒、一分钟 60 秒。取整得到小时和分钟后，用余数继续拆出分钟与秒；setw 与 setfill 控制两位补零。",
  }),
  program({
    id: "2020-prog02",
    paper: "2020",
    year: 2020,
    recent: true,
    sourceStatus: "corrected",
    sourceNote: "原题说明受 OCR 损坏；按经典 n 盏灯轮流拨动规则恢复并要求输出最终亮灯编号",
    chapter: 4,
    topicIds: ["K16"],
    title: "一百盏灯的开关状态",
    prompt:
      "有 n 盏灯，初始全部关闭。第 i 个人拨动所有编号为 i 的倍数的灯，i 从 1 到 n。输入 n（1≤n≤100000），按升序输出最后仍亮着的灯编号。",
    starterCode: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;

    // 想一想：开关被拨动奇数次的灯有什么共同点
    return 0;
}
`,
    tests: [
      {
        name: "公开样例",
        input: "10\n",
        expected: "1 4 9\n",
        public: true,
      },
      {
        name: "隐藏测试1",
        input: "1\n",
        expected: "1\n",
        public: false,
      },
      {
        name: "隐藏测试2",
        input: "25\n",
        expected: "1 4 9 16 25\n",
        public: false,
      },
    ],
    referenceCode: String.raw`#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    bool first = true;
    for (int value = 1; value * value <= n; ++value) {
        if (!first) cout << ' ';
        cout << value * value;
        first = false;
    }
    cout << '\n';
    return 0;
}
`,
    explanation:
      "编号 k 的灯会被 k 的每个正因子对应的人拨动。通常因子成对出现，只有完全平方数有一个平方根因子使总次数为奇数，所以最终亮着的是完全平方数。",
  }),
];

module.exports = questions;
