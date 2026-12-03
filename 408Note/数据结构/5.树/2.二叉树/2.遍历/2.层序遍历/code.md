```c
#include <stdio.h>
#include <stdlib.h>
#define MAX_SIZE 100
typedef char Tree_Data_Type;

//树结点结构体
typedef struct TreeNode
{
    Tree_Data_Type data;
    struct TreeNode* LeftChild;
    struct TreeNode* RightChild;
}TreeNode;

typedef TreeNode* ElementType;

//队列结构体
typedef struct
{
    ElementType* Data;
    int front, rear;
}Queue;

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



//初始化队列
Queue* InitQueue()
{
    Queue* Q = (Queue*)malloc(sizeof(Queue));
    Q->Data = (ElementType*)malloc(MAX_SIZE * sizeof(ElementType));
    Q->front = 0;
    Q->rear = 0;
    return Q;
}


//判断队列是否为空
int QueueEmpty(Queue* Q)
{
    if(Q->front == Q->rear)
    {
        printf("队列已空\n");
        return 1;
    }
    else
    {
        return 0;
    }
}



//入队
int enQueue(Queue* Q, ElementType x)
{ 
    if((Q->rear + 1) % MAX_SIZE == Q->front)
    {
        printf("队列已满\n");
        return 0;
    }
    else
    {
        Q->Data[Q->rear] = x;
        Q->rear = (Q->rear + 1) % MAX_SIZE;
        return 1;
    }
}



//出队
int deQueue(Queue* Q, ElementType* x)
{ 
    if(Q->front == Q->rear)
    {
        printf("队列已空\n");
        return 0;
    }
    else
    {
        *x = Q->Data[Q->front];
        Q->front = (Q->front + 1) % MAX_SIZE;
        return 1;
    }
}



//计算队内元素的个数
int QueueLength(Queue* Q)
{
    if(!QueueEmpty(Q))
    {
        return Q->rear - Q->front;
    }
    else
    {
        return 0;
    }
} 



//求二叉树高度（借队列层序遍历）
int BTreeHeight(TreeNode* root)
{
    if(root == NULL)
    {
        return 0;
    }//如果根结点为空，程序退出
    int depth = 0;//初始化深度为0
    Queue* q = InitQueue();
    enQueue(q, root);//根结点入队

    while(!QueueEmpty(q))//判断条件：队列不为空
    {
        int count = QueueLength(q);//从函数中获取队列中元素个数    
        while (count > 0)
        {
            TreeNode* current;//定义一个当前结点
            deQueue(q, &current);//把当前结点出队
            if(current->LeftChild != NULL)//如果左子树不为为空
            {
                enQueue(q, current->LeftChild);//把左子树入队
            }
            if(current->RightChild != NULL)//如果右子树不为为空
            {
                enQueue(q, current->RightChild);//把右子树入队
            }
            count--;//把队列中元素个数清0，进行下一层遍历
        }
        depth++;//每进行一层遍历，深度加1
    }
    return depth;
}



int main()
{
    TreeNode* root;
    CreateBTree(&root);
    printf("层序遍历的深度为：%d\n", BTreeHeight(root));
    return 0;
}
```
