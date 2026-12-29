[[5.树/4.应用/4.二叉排序树/二叉排序树|← 返回二叉排序树]]　·　[[#1. 结点与查找|查找]]　·　[[#2. 插入与建树|插入]]　·　[[#3. 删除|删除]]　·　[[#4. 中序遍历与判定|判定]]

下面各段按顺序放在同一个 `.c` 文件中即可运行。沿用二叉树里的 `TreeNode`、`BiTree`、`LeftChild` 和 `RightChild`，关键字用 `int`。

> [!tip] 为什么查找传 `T`，插入和删除传 `&T`？
> 查找只移动当前指针。插入空树或删除根时，根指针本身可能改变。`BiTree` 已经是结点指针，`BiTree*` 就是指向结点指针的指针。

---

## 1. 结点与查找

```c
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>

typedef struct TreeNode
{
    int data;
    struct TreeNode* LeftChild;
    struct TreeNode* RightChild;
} TreeNode;

typedef TreeNode* BiTree;

BiTree searchBST(BiTree T, int target)
{
    while (T != NULL && T->data != target)
    {
        if (target < T->data)
        {
            T = T->LeftChild;
        }
        else
        {
            T = T->RightChild;
        }
    }
    return T;
}
```

---

## 2. 插入与建树

**建树就是从空树开始反复插入。** `insertBST` 返回 `true` 表示插入成功，关键字已存在或分配失败时返回 `false`。

```c
bool insertBST(BiTree* T, int key)
{
    if (*T == NULL)
    {
        BiTree newNode = malloc(sizeof(TreeNode));
        if (newNode == NULL)
        {
            return false;
        }

        newNode->data = key;
        newNode->LeftChild = NULL;
        newNode->RightChild = NULL;
        *T = newNode;
        return true;
    }

    if (key == (*T)->data)
    {
        return false;
    }
    if (key < (*T)->data)
    {
        return insertBST(&(*T)->LeftChild, key);
    }
    return insertBST(&(*T)->RightChild, key);
}
```

插入 7 时，最后一次传入的是结点 6 的右孩子指针的地址。此时执行 `*T = newNode`，就把 7 接到了 6 的右边。

---

## 3. 删除

[[5.树/4.应用/4.二叉排序树/二叉排序树#4. 删除结点|对照删除演示]]。找到目标后，先判断有没有两个孩子。若有，用右子树最小值替换，再去**右子树**删除原来的后继。

```c
bool deleteBST(BiTree* T, int key)
{
    if (*T == NULL)
    {
        return false;
    }

    BiTree currNode = *T;
    if (key < currNode->data)
    {
        return deleteBST(&currNode->LeftChild, key);
    }
    if (key > currNode->data)
    {
        return deleteBST(&currNode->RightChild, key);
    }

    // 两个孩子，先向右一步，再一直向左找后继
    if (currNode->LeftChild != NULL && currNode->RightChild != NULL)
    {
        BiTree nextNode = currNode->RightChild;
        while (nextNode->LeftChild != NULL)
        {
            nextNode = nextNode->LeftChild;
        }
        currNode->data = nextNode->data;
        return deleteBST(&currNode->RightChild, nextNode->data);
    }

    // 只有一个孩子就接上它，叶子则接上 NULL
    if (currNode->LeftChild != NULL)
    {
        *T = currNode->LeftChild;
    }
    else
    {
        *T = currNode->RightChild;
    }
    free(currNode);
    return true;
}
```

> [!question]- 删除根 4 时，为什么不能从根重新删除 6？
> 根的值刚被改成 6，从根查找会再次命中它。原来的后继在右子树中，所以从 `&currNode->RightChild` 继续。找到原来的 6 后，`*T = currNode->RightChild` 把 8 的左指针改为指向 7。

---

## 4. 中序遍历与判定

`prev` 始终指向中序遍历中刚访问过的结点。第一次访问时没有前驱，用 `NULL` 表示，这样即使最小关键字是 `INT_MIN` 也能正确判断。

```c
void inOrder(BiTree T)
{
    if (T == NULL)
    {
        return;
    }
    inOrder(T->LeftChild);
    printf("%d ", T->data);
    inOrder(T->RightChild);
}

bool checkOrder(BiTree T, BiTree* prev)
{
    if (T == NULL)
    {
        return true;
    }
    if (!checkOrder(T->LeftChild, prev))
    {
        return false;
    }
    if (*prev != NULL && (*prev)->data >= T->data)
    {
        return false;
    }
    *prev = T;
    return checkOrder(T->RightChild, prev);
}

bool isBST(BiTree T)
{
    BiTree prev = NULL;
    return checkOrder(T, &prev);
}
```

---

## 5. 运行示例

```c
void destroyBST(BiTree* T)
{
    if (*T == NULL)
    {
        return;
    }
    destroyBST(&(*T)->LeftChild);
    destroyBST(&(*T)->RightChild);
    free(*T);
    *T = NULL;
}

int main(void)
{
    BiTree T = NULL;
    int a[] = {4, 2, 8, 1, 3, 6, 9, 7};
    int n = sizeof(a) / sizeof(a[0]);

    for (int i = 0; i < n; i++)
    {
        if (!insertBST(&T, a[i]))
        {
            destroyBST(&T);
            return 1;
        }
    }

    inOrder(T);
    printf("\n");
    printf("7: %s\n", searchBST(T, 7) ? "found" : "not found");
    printf("5: %s\n", searchBST(T, 5) ? "found" : "not found");

    deleteBST(&T, 4);
    inOrder(T);
    printf("\n");
    printf("BST: %s\n", isBST(T) ? "true" : "false");

    destroyBST(&T);
    return 0;
}
```

**运行结果**

```text
1 2 3 4 6 7 8 9
7: found
5: not found
1 2 3 6 7 8 9
BST: true
```

**复杂度**　查找、插入、删除最坏时间均为 $O(h)$。这里查找用循环，额外空间为 $O(1)$。插入、删除用递归，栈空间为 $O(h)$。完整中序遍历和判定最坏访问 $n$ 个结点，时间为 $O(n)$，栈空间为 $O(h)$。
