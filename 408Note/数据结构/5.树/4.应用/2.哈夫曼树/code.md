## **1.下标**

数组从 `1` 开始，`0` 表示无父结点或孩子。`n` 个叶子在 `1～n`，新结点放在 `n+1～2n-1`，最后一个结点是根。输入为非负整数权值，总权值和 WPL 须能用 `int` 表示。

`Select` 每轮扫描一次，在 `parent == 0` 的候选里挑两个最小值，建树耗时 $O(n^2)$。`CreateHCode` 从叶子向根走，得到的是逆序，所以**从缓冲区末尾往前填**。

![[Pasted image 20261206151530.png]]


---

## **2. 建树和求 WPL**

WPL 等于每一轮合并权值的总和。建树后，把下标位于 `n+1～2n-1` 的内部结点权值相加即可，不需要生成编码。

```c
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct
{
    int weight;
    int parent;
    int lchild, rchild;
} HTNode;

typedef HTNode* HuffmanTree;


// 选择尚无父结点的两个最小权值；同权时取下标较大的。
// end：表示当前已经创建的所有节点的最后一个下标
void Select(HuffmanTree ht, int end, int* s1, int* s2)
{
    *s1 = 0;
    *s2 = 0;
    for (int i = 1; i <= end; ++i)
    {
        if (ht[i].parent != 0)
        {
            continue;
        }
        if (*s1 == 0 || ht[i].weight <= ht[*s1].weight)
        {
            *s2 = *s1;
            *s1 = i;
        }
        else if (*s2 == 0 || ht[i].weight <= ht[*s2].weight)
        {
            *s2 = i;
        }
    }
}


// 建树成功后由调用者释放数组。
HuffmanTree CreateHT(int* weights, int n)
{
    if (n <= 0 || n > INT_MAX / 2)
    {
        return NULL;
    }
    HuffmanTree ht = calloc(2 * n, sizeof(HTNode));
    if (ht == NULL)
    {
        return NULL;
    }

    for (int i = 1; i <= n; ++i)
    {
        ht[i].weight = weights[i - 1];
    }
    for (int i = n + 1; i < 2 * n; ++i)
    {
        int s1, s2;
        Select(ht, i - 1, &s1, &s2);
        ht[s1].parent = i;
        ht[s2].parent = i;
        ht[i].lchild = s1;
        ht[i].rchild = s2;
        ht[i].weight = ht[s1].weight + ht[s2].weight;
    }
    return ht;
}


// 累加所有合并产生的结点权值；只有一个叶子时，循环不执行。
int GetWPL(HuffmanTree ht, int n)
{
    int wpl = 0;
    for (int i = n + 1; i < 2 * n; ++i)
    {
        wpl += ht[i].weight;
    }
    return wpl;
}
```

---

## 2. 生成哈夫曼编码

只求 WPL 时不用下面这段。需要输出编码时，再接上它。单个字符约定编码为 `0`，但树的 WPL 仍是 `0`。

```c
// 生成一个叶结点的编码，buffer 至少有 n + 1 格。
char* CreateHCode(HuffmanTree ht, int leaf, char* buffer, int n)
{
    int pos = n;
    buffer[pos] = '\0';
    if (n == 1)
    {
        buffer[--pos] = '0';
        return &buffer[pos];
    }

    int child = leaf;
    int parent = ht[child].parent;
    while (parent != 0)
    {
        buffer[--pos] = ht[parent].lchild == child ? '0' : '1';
        child = parent;
        parent = ht[child].parent;
    }
    return &buffer[pos];
}
```

