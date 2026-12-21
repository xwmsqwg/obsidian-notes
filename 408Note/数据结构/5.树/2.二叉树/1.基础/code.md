
```c
#include <stdlib.h>

typedef char Tree_Data_Type;

//树结点结构体
typedef struct TreeNode
{
    Tree_Data_Type data;
    struct TreeNode* LeftChild;
    struct TreeNode* RightChild;
}TreeNode;

typedef TreeNode* ElementType;

char str[] = "ABDH#K###E##CFI###G#J##";//#表示 NULL
int idx = 0;



//创建二叉树
void CreateBTree(ElementType* T)
{
    Tree_Data_Type ch;
    ch = str[idx++];
    if(ch == '#')
    {
        *T = NULL;
    }
    else
    {
        *T = (ElementType)malloc(sizeof(TreeNode));
        (*T)->data = ch;
        CreateBTree(&(*T)->LeftChild);
        CreateBTree(&(*T)->RightChild);
    }
}
```
