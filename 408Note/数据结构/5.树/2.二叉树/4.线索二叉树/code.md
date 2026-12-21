## 不带头结点的中序线索二叉树

[[5.树/2.二叉树/4.线索二叉树/define|对照原树和线索图]]。以 `NULL` 为边界，`prevNode` 初始为空。找后继时先看右标志，找前驱时先看左标志。

建树使用合法的带空标记前序串，`#` 表示空子树。每次递归把根指针的地址传入，因此形参用 `ThreadNode**`。线索化只对原树执行一次。若内存不足，示例程序直接终止。

```c
#include <stdbool.h>
#include <stdio.h>
#include <stdlib.h>

typedef struct ThreadNode
{
    char data;
    struct ThreadNode* lchild;
    struct ThreadNode* rchild;
    bool ltag; // 0 指向孩子，1 指向前驱
    bool rtag; // 0 指向孩子，1 指向后继
} ThreadNode;

void createTree(ThreadNode** root, const char* str, int* index)
{
    char data = str[(*index)++];
    if (data == '#')
    {
        *root = NULL;
        return;
    }
    *root = malloc(sizeof(ThreadNode));
    if (*root == NULL)
    {
        exit(EXIT_FAILURE);
    }
    **root = (ThreadNode){ .data = data };
    createTree(&(*root)->lchild, str, index);
    createTree(&(*root)->rchild, str, index);
}

// 每次递归返回后，调用者都能看到刚访问过的结点。
void threading(ThreadNode* currNode, ThreadNode** prevNode)
{
    if (currNode == NULL)
    {
        return;
    }
    threading(currNode->lchild, prevNode);
    if (currNode->lchild == NULL)
    {
        currNode->ltag = true;
        currNode->lchild = *prevNode;
    }
    if (*prevNode != NULL && (*prevNode)->rchild == NULL)
    {
        (*prevNode)->rtag = true;
        (*prevNode)->rchild = currNode;
    }
    *prevNode = currNode;
    threading(currNode->rchild, prevNode);
}

void createThread(ThreadNode* root)
{
    ThreadNode* prevNode = NULL;
    threading(root, &prevNode);
    if (prevNode != NULL)
    {
        // 最后一个结点没有后继，原右指针仍为 NULL。
        prevNode->rtag = true;
    }
}

ThreadNode* firstNode(ThreadNode* currNode)
{
    while (currNode != NULL && !currNode->ltag)
    {
        currNode = currNode->lchild;
    }
    return currNode;
}

// 传入一个数据结点，右边是孩子时进入右子树找最左结点。
ThreadNode* nextNode(ThreadNode* currNode)
{
    if (currNode->rtag)
    {
        return currNode->rchild;
    }
    return firstNode(currNode->rchild);
}

ThreadNode* predecessor(ThreadNode* currNode)
{
    if (currNode->ltag)
    {
        return currNode->lchild;
    }
    currNode = currNode->lchild;
    while (!currNode->rtag)
    {
        currNode = currNode->rchild;
    }
    return currNode;
}

// 只沿孩子边释放，沿线索递归会重复访问结点。
void destroyTree(ThreadNode* root)
{
    if (root == NULL)
    {
        return;
    }
    if (!root->ltag)
    {
        destroyTree(root->lchild);
    }
    if (!root->rtag)
    {
        destroyTree(root->rchild);
    }
    free(root);
}

void testTree(const char* str, const char* expected)
{
    ThreadNode* root = NULL;
    int index = 0;
    createTree(&root, str, &index);
    createThread(root);
    ThreadNode* currNode = firstNode(root);
    ThreadNode* prevNode = NULL;
    int i = 0;
    while (currNode != NULL)
    {
        if (expected[i] == '\0' || currNode->data != expected[i])
        {
            exit(EXIT_FAILURE);
        }
        if (predecessor(currNode) != prevNode)
        {
            exit(EXIT_FAILURE);
        }
        putchar(currNode->data);
        ++i;
        prevNode = currNode;
        currNode = nextNode(currNode);
    }
    if (expected[i] != '\0')
    {
        exit(EXIT_FAILURE);
    }
    if (prevNode != NULL && !prevNode->rtag)
    {
        exit(EXIT_FAILURE);
    }
    putchar('\n');
    destroyTree(root);
}

int main(void)
{
    testTree("ABDH##I##EJ###CF##G##", "HDIBJEAFCG");
    testTree("X##", "X");
    testTree("#", "");
    return 0;
}
```

依次输出 `HDIBJEAFCG`、`X` 和空行。线索化用 $O(n)$ 时间和 $O(h)$ 递归栈。完成后顺序访问全部结点只需 $O(1)$ 辅助空间。
