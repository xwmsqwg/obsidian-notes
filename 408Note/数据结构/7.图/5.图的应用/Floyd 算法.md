**弗洛伊德算法**一次求出所有顶点对的最短距离。把顶点按 A、B、C……编号，每一轮都多允许一个顶点作为中转。

## 1. 从两种走法推公式

初始矩阵只考虑直接边，对角线为 0，无边为 $\infty$。有平行边时取最小权值。若允许自环，对角线应取 $D[i][i]=\min(0,自环最小权值)$，避免遗漏负权自环。加入中转点 k 后，最短路要么沿用原方案，要么由两段拼成。

$$
\begin{aligned}
经k的距离&=从i到k的距离+从k到j的距离\\
新距离&=\min(原距离,经k的距离)\\
D[i][j]&=\min(D[i][j],D[i][k]+D[k][j])
\end{aligned}
$$

**k 必须在最外层**，因为本轮所有点对的两段距离都依赖上一轮已经允许的中转点。若要还原路径，可同时存下一跳。经 k 变短时令 `next[i][j] = next[i][k]`。

## 2. 观察矩阵的 A 行

无向边及权值为 `AB 4、AC 3、BC 2、BD 5、CD 7、CE 6、DE 1、DF 8、EF 4`。

- 允许 B 中转，$D[A][D]=4+5=9$。
- 允许 C 中转，$D[A][E]=3+6=9$。
- 允许 D 中转，$D[A][F]=9+8=17$。
- 允许 E 中转，$D[A][F]=\min(17,9+4)=13$。最后允许 F 中转，A 行不再变化。

```dataviewjs
await dv.view("image/树与图演示", "floyd");
```

行列均按 A～F 排列。无向图的最终矩阵对称，A 行与[[Dijkstra 算法]]从 A 出发的结果一致。

$$
D=\begin{pmatrix}
0&4&3&9&9&13\\
4&0&2&5&6&10\\
3&2&0&7&6&10\\
9&5&7&0&1&5\\
9&6&6&1&0&4\\
13&10&10&5&4&0
\end{pmatrix}
$$

## 3. 复杂度与负环

三个循环各遍历所有顶点，时间 $O(|V|^3)$，距离矩阵占 $O(|V|^2)$。直接在原矩阵更新只需常数额外空间。能处理负边，但若最终某个 $D[k][k]<0$，说明存在负环，能经该负环到达的相关点对没有有限最短距离。

## 4. C 实现

示例用 `INF` 表示不可达，有限值相加在 `int` 范围内。先判两段可达，避免 `INF` 加负数产生虚假的短路。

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

bool floyd(int dist[N][N])
{
    for (int k = 0; k < N; ++k)
    {
        for (int i = 0; i < N; ++i)
        {
            for (int j = 0; j < N; ++j)
            {
                if (dist[i][k] == INF || dist[k][j] == INF)
                {
                    continue;
                }
                int candidate = dist[i][k] + dist[k][j];
                if (candidate < dist[i][j])
                {
                    dist[i][j] = candidate;
                }
            }
        }
    }
    for (int i = 0; i < N; ++i)
    {
        if (dist[i][i] < 0)
        {
            return false;
        }
    }
    return true;
}

int main(void)
{
    if (!floyd(graph))
    {
        return 1;
    }
    for (int i = 0; i < N; ++i)
    {
        for (int j = 0; j < N; ++j)
        {
            printf("%3d", graph[i][j]);
        }
        putchar('\n');
    }
    assert(graph[0][5] == 13 && graph[5][0] == 13);
    assert(graph[1][4] == 6 && graph[3][5] == 5);
    return 0;
}
```
