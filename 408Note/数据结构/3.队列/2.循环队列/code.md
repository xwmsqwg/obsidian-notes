![[Pasted image 20261126131648.png|465]]



`front` 是队头前一格，`rear` 是队尾元素所在格（非空时）。数组有 `MAX` 个位置，预留一格，最多存 `MAX-1` 个元素。取模绕回，不用搬移数据。推导见 [[3.队列/1.定义/循环队列.md|循环队列]]。

```c
#include <stdbool.h>
#include <stddef.h>

#define MAX 100

typedef int ElemType;

// 循环顺序队列结构体
typedef struct
{
    ElemType data[MAX];
    int front;  // 队头元素的前一格
    int rear;   // 非空时指向队尾元素
} Queue;


// 1. 初始化循环队列
void InitQueue(Queue* Q)
{
    Q->front = 0;
    Q->rear = 0;
}


// 2. 判断队列是否为空
bool QueueEmpty(const Queue* Q)
{
    return Q->front == Q->rear;
}


// 3. 判断队列是否已满
bool QueueFull(const Queue* Q)
{
    return (Q->rear + 1) % MAX == Q->front;
}


// 4. 入队
bool QueueEnqueue(Queue* Q, ElemType x)
{
    if (QueueFull(Q))
    {
        return false;
    }

    Q->rear = (Q->rear + 1) % MAX;  // 先移动，再写入
    Q->data[Q->rear] = x;
    return true;
}


// 5. 出队
bool QueueDequeue(Queue* Q, ElemType* out)
{
    if (QueueEmpty(Q))
    {
        return false;
    }

    Q->front = (Q->front + 1) % MAX;  // 先移动，再取出
    *out = Q->data[Q->front];
    return true;
}


// 6. 获取队头元素，不修改下标
bool QueueGetFront(const Queue* Q, ElemType* out)
{
    if (QueueEmpty(Q))
    {
        return false;
    }

    *out = Q->data[(Q->front + 1) % MAX];  // 只读，不移动 front
    return true;
}
```
