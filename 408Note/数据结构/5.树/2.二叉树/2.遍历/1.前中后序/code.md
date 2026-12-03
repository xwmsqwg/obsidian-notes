```cpp
typedef char ElemType;

// 二叉树结点定义
typedef struct TreeNode
{
    ElemType data;
    struct TreeNode* LeftChild;
    struct TreeNode* RightChild;
} TreeNode;

typedef TreeNode* BiTree; // 二叉树指针别名

// 前序遍历（根 -> 左 -> 右）
void PreOrder(BiTree T)
{
    if (T == NULL)
    {
        return;
    }

    printf("%c", T->data);
    PreOrder(T->LeftChild);
    PreOrder(T->RightChild);
}

// 中序遍历（左 -> 根 -> 右）
void InOrder(BiTree T)
{
    if (T == NULL)
    {
        return;
    }

    InOrder(T->LeftChild);
    printf("%c", T->data);
    InOrder(T->RightChild);
}

// 后序遍历（左 -> 右 -> 根）
void PostOrder(BiTree T)
{
    if (T == NULL)
    {
        return;
    }

    PostOrder(T->LeftChild);
    PostOrder(T->RightChild);
    printf("%c", T->data);
}
```