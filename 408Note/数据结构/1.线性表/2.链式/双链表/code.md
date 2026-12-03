### **例子**
1. head ⇄ A ⇄ B → NULL

2. head ⇄ new_node ⇄ A ⇄ B → NULL


### 基础

> 本示例假设内存分配成功。

```c
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef int ElemType;

// 双向链表结点定义
typedef struct ListNode
{
    ElemType data;
    struct ListNode* next;
    struct ListNode* prev;
} ListNode;


// 创建带头结点的链表
ListNode* CreateList(void)
{
    ListNode* head = (ListNode*)malloc(sizeof(ListNode));

    head->next = NULL;
    head->prev = NULL;

    return head;
}


// 头插法
bool ListInsertHead(ListNode* head, ElemType value)
{
    if (head == NULL)
    {
        return false;
    }

    ListNode* new_node = (ListNode*)malloc(sizeof(ListNode));

    new_node->data = value;
    
	// new_node → A
    new_node->next = head->next;
    // head ← new_node
    new_node->prev = head;

	// new_node ← A
    if (head->next != NULL)
    {
        head->next->prev = new_node;
    }
	// head → new_node
    head->next = new_node;

    return true;
}


// 获取尾结点
ListNode* ListGetTail(ListNode* head)
{
    if (head == NULL)
    {
        return NULL;
    }

    ListNode* current = head;

    while (current->next != NULL)
    {
        current = current->next;
    }

    return current;
}


// 尾插法，返回新的尾结点
ListNode* ListInsertTail(ListNode* tail, ElemType value)
{
    if (tail == NULL || tail->next != NULL)
    {
        return NULL;
    }

    ListNode* new_node = (ListNode*)malloc(sizeof(ListNode));

    new_node->data = value;
    new_node->next = NULL;
    new_node->prev = tail;

    tail->next = new_node;

    return new_node;
}


// 打印链表
void DispList(const ListNode* head)
{
    if (head == NULL)
    {
        return;
    }

    const ListNode* current = head->next;

    while (current != NULL)
    {
        printf("%d ", current->data);
        current = current->next;
    }

    printf("\n");
}


// 指定位置插入，位置从1开始
bool ListInsertAt(ListNode* head, int pos, ElemType value)
{
    if (head == NULL || pos < 1)
    {
        return false;
    }

    // 定义前驱结点
    ListNode* previous = head;

    // 查找第pos个位置的前驱结点
    for (int i = 1; i < pos; i++)
    {
        if (previous->next == NULL)
        {
            return false;
        }

        previous = previous->next;
    }

    // 创建新结点
    ListNode* new_node = (ListNode*)malloc(sizeof(ListNode));

    // 插入新结点
    new_node->data = value;
    new_node->prev = previous;
    new_node->next = previous->next;

    // 修改后继结点的前驱指针
    if (new_node->next != NULL)
    {
        new_node->next->prev = new_node;
    }

    previous->next = new_node;

    return true;
}


// 指定位置删除，位置从1开始
bool ListDeleteAt(ListNode* head, int pos, ElemType* deleted_value)
{
    if (head == NULL || pos < 1)
    {
        return false;
    }

    ListNode* previous = head;

    // 查找待删除结点的前驱结点
    for (int i = 1; i < pos; i++)
    {
        if (previous->next == NULL)
        {
            return false;
        }

        previous = previous->next;
    }

    if (previous->next == NULL)
    {
        return false;
    }

    // 保存待删除结点
    ListNode* target = previous->next;

    if (deleted_value != NULL)
    {
        *deleted_value = target->data;
    }

    // 断开待删除结点
    previous->next = target->next;

    // 修改后继结点的前驱指针
    if (target->next != NULL)
    {
        target->next->prev = previous;
    }

    free(target);

    return true;
}
```
