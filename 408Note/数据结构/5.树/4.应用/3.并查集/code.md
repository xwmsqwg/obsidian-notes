先按 Data 找元素，再沿 Parent 找根。合并时把小集合挂到大集合下面。

```c
typedef struct
{
    int Data;
    int Parent;
} SetType;


// 初始化，让每个数据都是一个集合，-1表示它们的孩子仅有他们自己
void InitSet(SetType s[], int n)
{
    for (int i = 0; i < n; ++i)
    {
        s[i].Parent = -1;
    }
}


// 按元素值查找，返回它的根的下标。
int Find(SetType s[], int n, int x)
{
    int i = 0;
    // 先找到当前元素的下标
    while (i < n && s[i].Data != x)
    {
        ++i;
    }
    // 遍历了所有集合均没有找到
    if (i == n)
    {
        return -1;
    }
    // 找当目标值之后进行查找它的根
    while (s[i].Parent >= 0)
    {
        i = s[i].Parent;
    }
    return i;
}


// x、y 是元素值。找到两组后，把小组挂到大组下面。
void Union(SetType s[], int n, int x, int y)
{
    int rootX = Find(s, n, x);
    int rootY = Find(s, n, y);
    // 没有找到他们的根 or 他们的根是一样的
    if (rootX == -1 || rootY == -1 || rootX == rootY)
    {
        return;
    }
    // 判断哪个树的节点更多（由于是负数，反着比）
    // 同时保证 X 始终是节点更多的树
    if (s[rootX].Parent > s[rootY].Parent)
    {
        int temp = rootX;
        rootX = rootY;
        rootY = temp;
    }

    s[rootX].Parent += s[rootY].Parent;
    s[rootY].Parent = rootX;
}
```

