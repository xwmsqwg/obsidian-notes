**链栈：带头结点**

---

## 结构要点

- `head` 是不存放栈元素的头结点，`head->next` 才指向栈顶。入栈是在头结点后插入新节点，出栈是摘下并释放头结点后的第一个节点。
- 出栈入栈必须在头部进行，可以直接用头节点（哨兵节点）操作，更便捷

---

## 代码实现

> 本示例假设内存分配成功。

```c
#include <stdbool.h>
#include <stdlib.h>

typedef int ElemType;

// 链栈节点结构体
typedef struct StackNode
{
    ElemType data;
    struct StackNode* next;
} StackNode;


// 1. 创建带头结点的链栈
StackNode* CreateStack(void)
{
    StackNode* head = (StackNode*)malloc(sizeof(StackNode));
    head->next = NULL;
    return head;
}


// 2. 判断栈是否为空
bool StackEmpty(const StackNode* head)
{
    return head->next == NULL;
}


// 3. 入栈
bool StackPush(StackNode* head, ElemType elem)
{
    StackNode* new_node = (StackNode*)malloc(sizeof(StackNode));
    new_node->data = elem;
    new_node->next = head->next;
    head->next = new_node;
    return true;
}


// 4. 出栈
bool StackPop(StackNode* head, ElemType* val)
{
    if (StackEmpty(head))
    {
        return false;
    }
    StackNode* pop_node = head->next;
    *val = pop_node->data;
    head->next = pop_node->next;
    free(pop_node);
    return true;
}


// 5. 读取栈顶元素
bool StackPeek(const StackNode* head, ElemType* val)
{
    if (StackEmpty(head))
    {
        return false;
    }
    *val = head->next->data;
    return true;
}


// 6. 销毁链栈
void DestroyStack(StackNode* head)
{
    while (head != NULL)
    {
        StackNode* next = head->next;
        free(head);
        head = next;
    }
}
```
