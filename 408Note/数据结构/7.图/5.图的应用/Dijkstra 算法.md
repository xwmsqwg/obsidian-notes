**迪杰斯特拉算法**求非负权图中一个源点到其余顶点的最短距离。`dist` 记录当前已知的最短距离，`prev` 记录前驱。源点距离为 0，其他顶点先记为 $\infty$。

## 1. 先确定，再松弛

每轮选出还未确定且 `dist` 最小的顶点 u。由于边权非负，经其他未确定顶点绕行的路径不会更短，因此可以确定 u。再试着经 u 改善邻接点 v 的距离，这一步叫**松弛**。

$$
\begin{aligned}
候选距离&=源点到u的距离+边uv的权值\\
新距离&=\min(原距离,候选距离)\\
dist[v]&=\min(dist[v],dist[u]+w(u,v))
\end{aligned}
$$

只有严格变短才更新 `prev[v] = u`。剩余顶点距离全为 $\infty$ 时结束。

## 2. 手推从 A 出发的距离

无向边及权值为 `AB 4、AC 3、BC 2、BD 5、CD 7、CE 6、DE 1、DF 8、EF 4`。 同距离优先选字母靠前的点。每行是本轮松弛后的结果，A 始终为 0。

| 确定 | B | C | D | E | F |
|---|---|---|---|---|---|
| A | 4 | 3 | ∞ | ∞ | ∞ |
| C | 4 | 3 | 10 | 9 | ∞ |
| B | 4 | 3 | 9 | 9 | ∞ |
| D | 4 | 3 | 9 | 9 | 17 |
| E | 4 | 3 | 9 | 9 | 13 |
| F | 4 | 3 | 9 | 9 | 13 |

处理 E 时，$9+4<17$，所以 F 的前驱由 D 改为 E。沿前驱倒推 `F ← E ← C ← A`，得到 **A → C → E → F**，长度 $3+6+4=13$。

```dataviewjs
await dv.view("image/树与图演示", "dijkstra");
```

## 3. 易错点与复杂度

- 第一次发现 F 时距离为 17，仍有机会改善。只求到 F 的路径时，等它被选为最小未确定顶点才可结束。
- 反例为有向边 `A→B 2、A→C 5、C→B −4`。过早确定 B 会错过经 C 得到的距离 1。
- 矩阵实现每轮选点、扫描邻接点各 $O(|V|)$，总时间 $O(|V|^2)$，辅助空间 $O(|V|)$。邻接表配合支持减键的二叉堆可达 $O((|V|+|E|)\log |V|)$。

## 4. C 实现

示例约定非负边权，所有有限路径和小于 `INF`。`prev = -1` 表示没有前驱，还要看距离才能区分源点和不可达点。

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

void dijkstra(int start, int dist[], int prev[])
{
    bool visited[N] = {false};
    for (int i = 0; i < N; ++i)
    {
        dist[i] = INF;
        prev[i] = -1;
    }
    dist[start] = 0;
    for (int i = 0; i < N; ++i)
    {
        int u = -1;
        for (int v = 0; v < N; ++v)
        {
            if (!visited[v] && (u == -1 || dist[v] < dist[u]))
            {
                u = v;
            }
        }
        if (u == -1 || dist[u] == INF)
        {
            break;
        }
        visited[u] = true;
        for (int v = 0; v < N; ++v)
        {
            if (visited[v] || graph[u][v] == INF)
            {
                continue;
            }
            // 累加到 u 的距离，比直接比较最后一条边多了 dist[u]。
            int candidate = dist[u] + graph[u][v];
            if (candidate < dist[v])
            {
                dist[v] = candidate;
                prev[v] = u;
            }
        }
    }
}

int main(void)
{
    int dist[N], prev[N];
    dijkstra(0, dist, prev);
    int expected[] = {0, 4, 3, 9, 9, 13};
    for (int i = 0; i < N; ++i)
    {
        printf("%c=%d ", 'A' + i, dist[i]);
        if (dist[i] != expected[i])
        {
            return 1;
        }
    }
    assert(prev[5] == 4 && prev[4] == 2 && prev[2] == 0);
    assert(prev[1] == 0);
    // 沿前驱逆向输出 F 到 A，若不可达则跳过。
    if (dist[5] != INF)
    {
        putchar('\n');
        for (int v = 5; v != -1; v = prev[v])
        {
            putchar('A' + v);
        }
    }
    return 0;
}
```
