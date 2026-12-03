```c
#include <stdio.h>
#include <stdlib.h>
typedef int ElemType;

typedef struct TreeNode
{
    ElemType data;
    struct TreeNode* Left_Child, *Right_Child;
}BSTNode;



//插入
BSTNode* InsertBST(BSTNode* T,ElemType x)
{ 
    if(T == NULL)//如果树为空
    {
        T = (BSTNode*)malloc(sizeof(BSTNode));//为该元素开辟一片空间
        T->data = x;
        T->Left_Child = NULL;
        T->Right_Child = NULL;
    }
    else
    {
        if(T->data > x)
        {
            T->Left_Child = InsertBST(T->Left_Child, x);
        }
        else if(T->data < x)
        {
            T->Right_Child = InsertBST(T->Right_Child, x);
        }
        else
        {
            printf("树已满，插入失败\n");
        }
    }
    return T;
}



//查找
BSTNode* SearchBST(BSTNode* T,ElemType x)
{ 
    if(T == NULL)
    {
        printf("树为空\n");
        return T;
    }
    else if( T->data > x)//如果查找的元素小于当前节点，则查找左子树
    {
        return SearchBST(T->Left_Child, x);
    }
    else if(T->data < x)   
    {
        return SearchBST(T->Right_Child, x);
    }
    else
    {
        printf("查找成功\n");
        return T;
    } 
}



//遍历
void InOrder(BSTNode* T)
{
    if(T != NULL)
    {
        InOrder(T->Left_Child);
        printf("%d ", T->data);
        InOrder(T->Right_Child);
    }
}



//寻找最小节点
BSTNode* FindMinBST(BSTNode* T)
{ 
    if(T == NULL)
    {
        printf("树为空\n");
        return T;
    }
    if(T->Left_Child != NULL)
    {
        return FindMinBST(T->Left_Child);
    }
    return T;
}



//寻找最大节点
BSTNode* FindMaxBST(BSTNode* T)
{ 
    if(T == NULL)
    {
        printf("树为空\n");
        return T;
    }
    if(T->Right_Child != NULL)
    {
        return FindMaxBST(T->Right_Child);
    }
    return T;
}



//删除
BSTNode* DeleteBST(BSTNode* T,ElemType x)
{
    //情况一：树为空
    if(T == NULL)
    {
        printf("树为空\n");
        return T;
    }
    
    //先递归查找要删除的节点
    if(x < T->data)
    {
        T->Left_Child = DeleteBST(T->Left_Child, x);
    }
    else if(x > T->data)
    {
        T->Right_Child = DeleteBST(T->Right_Child, x);
    }
    else
    {
        //找到要删除的节点
        //如果是叶子结点
        if(T->Left_Child == NULL && T->Right_Child == NULL)
        {
            free(T);
            T = NULL;
        } 
        //如果只有右子树
        else if(T->Left_Child == NULL && T->Right_Child != NULL)
        { 
            BSTNode* temp = T->Right_Child;
            free(T);
            T = temp;
        }
        //如果只有左子树
        else if(T->Left_Child != NULL && T->Right_Child == NULL)
        {
            BSTNode* temp = T->Left_Child;
            free(T);
            T = temp;
        }
        //如果有左右子树
        else
        {
            BSTNode* temp_1 = FindMinBST(T->Right_Child);
            T->data = temp_1->data;
            T->Right_Child = DeleteBST(T->Right_Child, temp_1->data);
        }
    }
    return T;
}



int main()
{   
    int array[] = {5, 3, 7, 2, 4, 6, 8, 1, 9};
    int n = sizeof(array) / sizeof(array[0]);
    //初始化树根为空
    BSTNode* root = NULL;
    //创建树
    for(int i = 0;i < n;i++)
    {
        root = InsertBST(root, array[i]);
    }
    //遍历当前树
    printf("当前树中序遍历：\n");
    InOrder(root);
    //插入节点
    root = InsertBST(root, 11);
    printf("插入节点11后,当前树中序遍历:\n");
    InOrder(root);
    root = InsertBST(root, 9);
    printf("插入节点9后,当前树中序遍历:\n");
    InOrder(root);
    //查找最大值and最小值
    int max = FindMaxBST(root)->data;
    printf("\n当前树最大值为:%d\n", max);
    int min = FindMinBST(root)->data;
    printf("当前树最小值为:%d\n", min);
    //删除节点
    root = DeleteBST(root, 5);
    printf("删除节点5后,当前树中序遍历:\n");
    InOrder(root);
}
```
