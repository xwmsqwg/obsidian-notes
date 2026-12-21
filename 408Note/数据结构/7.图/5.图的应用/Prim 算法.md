**从一个顶点出发，每轮把树外的一个顶点用最轻的跨边接入。** [[1.最小生成树|最小生成树的换边证明]]解释了为什么这一步安全。

## 1. 比较的是哪一个数

`lowCost[v]` 表示把树外顶点 v 直接接到当前树所需的最小边权。`parent[v]` 记录这条边在树内的端点。起点的代价置 0，其余先置无穷。

$$
\begin{aligned}
新的接入代价&=\min(原接入代价,新入树点到它的边权)\\
lowCost[v]&=\min(lowCost[v],w(u,v))
\end{aligned}
$$

每轮选代价最小的树外顶点 u，更新相邻树外顶点。若剩余代价都是无穷，则起点无法连接全图。

## 2. 从 A 开始手算

无向边及权值为 `AB 4、AC 3、BC 2、BD 5、CD 7、CE 6、DE 1、DF 8、EF 4`。

| 加入 | 选边 | 更新后的关键变化 | 累计 |
|---|---|---|---|
| A | 无 | B 为 4，C 为 3 | 0 |
| C | AC | B 降到 2，D 为 7，E 为 6 | 3 |
| B | CB | D 从 7 降到 5 | 5 |
| D | BD | E 降到 1，F 为 8 | 10 |
| E | DE | F 从 8 降到 4 | 11 |
| F | EF | 全部加入 | **15** |

DE 权值只有 1，但最初 D、E 都在树外，所以不能第一步就选它。对照[[Kruskal 算法]]的第一步。

```dataviewjs
await dv.view("image/树与图演示", "prim");
```

## 3. 复杂度与易错点

邻接矩阵每轮扫描全部顶点选最小值，再扫描一行更新，共 $|V|$ 轮，时间 $O(|V|^2)$，辅助空间 $O(|V|)$。适合稠密图。用 `visited` 区分是否入树，权值为 0 的边也可以选。

## 4. C 实现

```c
#include <assert.h>
#include <stdbool.h>
#include <stdio.h>

enum { N = 6, INF = 1000000 };

// 例图路径和远小于 INF。无边用 INF，对角线为 0。
int graph[N][N] = {
    { 0, 4, 3, INF, INF, INF },
    { 4, 0, 2, 5, INF, INF },
    { 3, 2, 0, 7, 6, INF },
    { INF, 5, 7, 0, 1, 8 },
    { INF, INF, 6, 1, 0, 4 },
    { INF, INF, INF, 8, 4, 0 }
};

bool prim(int start, int parent[], int* total)
{
    bool visited[N] = {false};
    int lowCost[N];
    *total = 0;
    for (int i = 0; i < N; ++i)
    {
        lowCost[i] = INF;
        parent[i] = -1;
    }
    lowCost[start] = 0;
    for (int i = 0; i < N; ++i)
    {
        int u = -1;
        for (int v = 0; v < N; ++v)
        {
            if (!visited[v] && (u == -1 || lowCost[v] < lowCost[u]))
            {
                u = v;
            }
        }
        if (u == -1 || lowCost[u] == INF)
        {
            return false;
        }
        visited[u] = true;
        *total += lowCost[u];
        for (int v = 0; v < N; ++v)
        {
            // 只比较跨边本身的权值。
            if (!visited[v] && graph[u][v] < lowCost[v])
            {
                lowCost[v] = graph[u][v];
                parent[v] = u;
            }
        }
    }
    return true;
}

int main(void)
{
    int parent[N], total;
    if (!prim(0, parent, &total))
    {
        return 1;
    }
    assert(total == 15 && parent[1] == 2);
    printf("%d\n", total);
    for (int i = 0; i < N - 1; ++i)
    {
        graph[i][5] = graph[5][i] = INF;
    }
    if (prim(0, parent, &total))
    {
        return 1;
    }
    return 0;
}
```
