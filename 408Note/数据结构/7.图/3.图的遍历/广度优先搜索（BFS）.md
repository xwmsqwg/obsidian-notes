**广度优先搜索**借助队列，先访问到起点边数少的顶点。树的层序遍历就是这种访问方式。图可能有环或多条路到达同一点，所以要在**入队时**标记。

## 1. 看队列怎样变化

![[Pasted image 20261118153322.png]]

与[[深度优先搜索（DFS）|DFS]]使用同一张无向图。边为 `AB、AC、BD、BE、CE、DF、EF`，邻接点按字母升序检查。队首在左。

- A 出队后，队列为 `B C`，两点距离都是 1。
- B 出队后，队列为 `C D E`。C 也能走到 E，但 E 已入队，不能重复加入。
- C、D 依次出队后，队列为 `E F`。E 再遇到 F 时同样跳过。

出队序列为 **A B C D E F**，分层为 `A | B C | D E | F`。

```dataviewjs
await dv.view("image/树与图演示", "bfs");
```

---

## 2. 为什么能求无权图最短路径

队列先处理完第 $k$ 层，才处理第 $k+1$ 层。若首次发现的顶点还能用更少的边到达，它就应该在更早的一层被发现。

$$
\begin{aligned}
起点距离&=0\\
新顶点距离&=当前顶点距离+1\\
dist[v]&=dist[u]+1
\end{aligned}
$$

首次发现 F 时记录 `prev[F] = D`，沿前驱反查得到 `F ← D ← B ← A`，反过来即 `A → B → D → F`，共 3 条边。`A → B → E → F` 同样短。改变邻接点次序可能改变前驱，最少边数不变。

> [!warning] 边权不同要重新选算法
> BFS 优化边数。对于边权不全相同的非负权图，求权值和最小的路径见[[Dijkstra 算法]]。

## 3. 复杂度

队列最多容纳 $|V|$ 个顶点。邻接表时间 $O(|V|+|E|)$，邻接矩阵时间 $O(|V|^2)$，辅助空间 $O(|V|)$。单源计算结束后，`dist = -1` 表示不可达。若要遍历整图，再从未访问顶点启动 BFS，分量之间没有有限距离。

## 4. C 实现

用 `dist` 是否为 -1 表示是否已发现。每个顶点最多入队一次。

```c
#include <assert.h>
#include <stdbool.h>
#include <stdio.h>

enum { N = 6 };

int graph[N][N] = {
    { 0, 1, 1, 0, 0, 0 },
    { 1, 0, 0, 1, 1, 0 },
    { 1, 0, 0, 0, 1, 0 },
    { 0, 1, 0, 0, 0, 1 },
    { 0, 1, 1, 0, 0, 1 },
    { 0, 0, 0, 1, 1, 0 }
};

void bfs(int start, int dist[], int prev[])
{
    int queue[N], front = 0, rear = 0;
    for (int i = 0; i < N; ++i)
    {
        dist[i] = -1;
        prev[i] = -1;
    }
    dist[start] = 0;
    queue[rear++] = start;
    while (front < rear)
    {
        int currVertex = queue[front++];
        putchar('A' + currVertex);
        for (int i = 0; i < N; ++i)
        {
            if (graph[currVertex][i] && dist[i] == -1)
            {
                // 入队时就确定层数，避免同层的其他顶点重复加入它。
                dist[i] = dist[currVertex] + 1;
                prev[i] = currVertex;
                queue[rear++] = i;
            }
        }
    }
}

int main(void)
{
    int dist[N], prev[N];
    bfs(0, dist, prev);
    assert(dist[5] == 3 && prev[5] == 3);
    assert(prev[3] == 1 && prev[1] == 0);
    return 0;
}
```
