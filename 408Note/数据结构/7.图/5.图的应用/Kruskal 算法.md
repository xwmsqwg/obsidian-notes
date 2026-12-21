**把边按权值从小到大排序，只有两端属于不同连通分量时才选。** 用[[并查集|并查集]]判断是否成环。

## 1. 判断与终止条件

$$
\begin{aligned}
可选边&\iff 两端所在集合不同\\
&\iff findRoot(u)\ne findRoot(v)\\
已选边数&=顶点数-当前分量数
\end{aligned}
$$

已选边形成森林。若两端已经连通，原来就有一条路径，再加该边必然成环。成功合并 $|V|-1$ 次即可结束，所有边都处理完仍不够则图不连通。

## 2. 同权边按字母顺序检查

无向边及权值为 `AB 4、AC 3、BC 2、BD 5、CD 7、CE 6、DE 1、DF 8、EF 4`。

1. 选 DE（1）、BC（2）、AC（3）。此时分组为 `ABC | DE | F`。
2. 检查 AB（4）。A、B 已经能经 C 互达，跳过 AB。
3. 选 EF（4），分组变为 `ABC | DEF`。
4. 选 BD（5）合并最后两组。已有 5 条边，权值 $1+2+3+4+5=15$，后面的边无需再看。

```dataviewjs
await dv.view("image/树与图演示", "kruskal");
```

## 3. 复杂度与易错点

常用比较排序耗时 $O(|E|\log |E|)$，并查集按大小合并并压缩路径，通常排序占主要时间。并查集占 $O(|V|)$ 辅助空间，边表占 $O(|E|)$。适合边较少的图。同权边可以按不同顺序检查，最终总权值相同。

## 4. C 实现

边表每条无向边只存一次。根位置存集合大小的负数，下标 0 也是合法的双亲。

```c
#include <assert.h>
#include <stdbool.h>
#include <stdio.h>

#include <stdlib.h>

enum { N = 6 };
typedef struct
{
    int u, v, weight;
} Edge;

int compareEdge(const void* left, const void* right)
{
    const Edge* a = left;
    const Edge* b = right;
    if (a->weight != b->weight)
    {
        return (a->weight > b->weight) - (a->weight < b->weight);
    }
    if (a->u != b->u)
    {
        return a->u - b->u;
    }
    return a->v - b->v;
}

int findRoot(int parent[], int currVertex)
{
    if (parent[currVertex] < 0)
    {
        return currVertex;
    }
    parent[currVertex] = findRoot(parent, parent[currVertex]);
    return parent[currVertex];
}

bool kruskal(Edge edges[], int edgeCount, int* total)
{
    int parent[N], selected = 0;
    *total = 0;
    for (int i = 0; i < N; ++i)
    {
        parent[i] = -1;
    }
    qsort(edges, edgeCount, sizeof(Edge), compareEdge);
    for (int i = 0; i < edgeCount && selected < N - 1; ++i)
    {
        int rootA = findRoot(parent, edges[i].u);
        int rootB = findRoot(parent, edges[i].v);
        if (rootA == rootB)
        {
            continue;
        }
        // 根记录负大小，数值越小，集合越大。
        if (parent[rootA] > parent[rootB])
        {
            int temp = rootA;
            rootA = rootB;
            rootB = temp;
        }
        parent[rootA] += parent[rootB];
        parent[rootB] = rootA;
        *total += edges[i].weight;
        ++selected;
    }
    return selected == N - 1;
}

int main(void)
{
    Edge edges[] = {
        {0,1,4}, {0,2,3}, {1,2,2}, {1,3,5}, {2,3,7},
        {2,4,6}, {3,4,1}, {3,5,8}, {4,5,4}
    };
    int total;
    if (!kruskal(edges, 9, &total))
    {
        return 1;
    }
    printf("%d\n", total);
    assert(total == 15);
    if (kruskal(edges, 4, &total))
    {
        return 1;
    }
    return 0;
}
```
