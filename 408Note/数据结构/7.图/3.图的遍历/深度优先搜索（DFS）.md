**深度优先搜索**从一个顶点出发，优先访问尚未访问的邻接点。当前顶点没有新邻接点时，返回上一层，接着检查尚未扫描的邻接点。

## 1. 递归与回溯

![[Pasted image 20261118152756.png]]

第一次进入顶点就标记 `visited`。递归栈保存当前路径以及每一层接下来要检查的位置。图中有环时，标记可以阻止重复进入。

---

## 2. 从 A 手推

无向边为 `AB、AC、BD、BE、CE、DF、EF`，邻接点按字母升序检查。下例与[[广度优先搜索（BFS）|BFS]]用同一张图。

1. A 先到 B，B 先到 D，D 再到 F，栈为 `A B D F`。
2. F 访问 E，E 访问 C，得到 `A B D F E C`。
3. C 的邻接点 A、E 都已访问，开始退栈。回到 B 时 E 已被访问，回到 A 时 C 也已被访问。

访问序列为 **A B D F E C**。访问顺序取决于起点和邻接点次序。图中只有第一次发现新顶点的边进入 DFS 生成树。

```dataviewjs
await dv.view("image/树与图演示", "dfs");
```

---

## 3. 复杂度与易错点

邻接表扫描每个顶点及其邻接点。无向图中每条边出现两次，$总扫描量=顶点数+2\times 边数$，时间 $O(|V|+|E|)$。邻接矩阵每访问一个顶点要扫描一整行，时间 $O(|V|^2)$。递归栈最深 $O(|V|)$。

无向图不连通时，每次从未访问顶点重新出发，产生一棵新的生成树。若有 $k$ 个连通分量，$森林边数=顶点数-连通分量数=|V|-k$。有向图中启动 DFS 的次数不能直接当作强连通分量数。

## 4. C 实现

矩阵行列 0～5 对应 A～F，1 表示有边。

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

bool visited[N];
char order[N + 1];
int count = 0;

void dfs(int currVertex)
{
    visited[currVertex] = true;
    order[count++] = (char)('A' + currVertex);
    for (int nextVertex = 0; nextVertex < N; ++nextVertex)
    {
        if (graph[currVertex][nextVertex] && !visited[nextVertex])
        {
            dfs(nextVertex);
        }
    }
    return; // 回到上一层，继续检查剩余邻接点
}

int main(void)
{
    for (int i = 0; i < N; ++i)
    {
        if (!visited[i])
        {
            dfs(i);
        }
    }
    puts(order);
    assert(count == N && order[3] == 'F');
    return 0;
}
```
