## 带哨兵的链队列（C）

`front` 始终指向哨兵，`front->next` 才是真正的队头；`rear` 在非空时指向最后一个数据结点。空队时 `rear == front`，因此入队不用为第一个元素单独写分支。**删掉最后一个数据结点时，必须把 `rear` 指回哨兵。**

![[Pasted image 20261126133952.png]]

![[Pasted image 20261126202400.png]]


```c
#include <stdbool.h>
#include <stdlib.h>

typedef int ElemType;

// 链队列结点定义
typedef struct QueueNode
{
    ElemType data;
    struct QueueNode* next;
} QueueNode;

// 带哨兵的链队列结构体
typedef struct
{
    QueueNode* front;  // 哨兵结点
    QueueNode* rear;   // 尾结点；空队时指向哨兵
} Queue;


// 1. 创建带哨兵的链队列
Queue* CreateQueue(void)
{
    Queue* Q = (Queue*)malloc(sizeof(Queue));
    QueueNode* dummy = (QueueNode*)malloc(sizeof(QueueNode));

    dummy->next = NULL;
    Q->front = dummy;
    Q->rear = dummy;
    return Q;
}


// 2. 判断队列是否为空
bool QueueEmpty(const Queue* Q)
{
    return Q->front == Q->rear;
}


// 3. 入队：将新结点接到队尾
bool QueueEnqueue(Queue* Q, ElemType x)
{
    QueueNode* node = (QueueNode*)malloc(sizeof(QueueNode));
    node->data = x;
    node->next = NULL;
    Q->rear->next = node;
    Q->rear = node;
    return true;
}


// 4. 出队：摘下并释放第一个数据结点
bool QueueDequeue(Queue* Q, ElemType* out)
{
    if (QueueEmpty(Q))
    {
        return false;
    }

    QueueNode* node = Q->front->next;
    *out = node->data;
    Q->front->next = node->next;

    // 删掉最后一个数据结点后，队尾重新指向哨兵
    if (Q->rear == node)
    {
        Q->rear = Q->front;
    }

    free(node);
    return true;
}


// 5. 获取队头元素，不删除结点
bool QueueGetFront(const Queue* Q, ElemType* out)
{
    if (QueueEmpty(Q))
    {
        return false;
    }

    *out = Q->front->next->data;
    return true;
}


// 6. 销毁队列：释放数据结点、哨兵和队列对象
void DestroyQueue(Queue* Q)
{
    if (Q == NULL)
    {
        return;
    }

    QueueNode* node = Q->front;
    while (node != NULL)
    {
        QueueNode* next = node->next;
        free(node);
        node = next;
    }
    free(Q);
}
```
