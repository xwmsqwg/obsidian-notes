```c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>



//哈夫曼树结构体
typedef struct 
{
    int weight;//权重
    int parent , lchild , rchild;//父节点，左孩子，右孩子
}HTNode;//哈夫曼树结构体的别名

typedef HTNode* HuffmanTree;//哈夫曼树结构体类型指针的别名



void Select(HuffmanTree HT , int end , int* s1 , int* s2);//先声明，CreateHT里要用



//创建哈夫曼树
void CreateHT(HuffmanTree* HT , int* weight , int n)
//参数：HT为哈夫曼树，weight为权值数组，n为节点个数
{
    if(n<=1)
    {
        return;
    }//如果只有一个编码就相当于0
    int m = 2*n-1;//哈夫曼树总结点数，n是叶子结点个数，其余n-1个是合并出来的
    *HT = (HuffmanTree)malloc((m+1)*sizeof(HTNode));//0号位置不用，所以开m+1个
    HuffmanTree p = *HT;
    for(int i = 1;i <= n;i++)//先把n个叶子结点放进去
    {
        (p+i)->weight = weight[i-1];
        (p+i)->parent = (p+i)->lchild = (p+i)->rchild = 0;
    }
    for(int i = n+1;i <= m;i++)//其余的结点先全部置空
    {
        (p+i)->weight = 0;
        (p+i)->parent = (p+i)->lchild = (p+i)->rchild = 0;
    }
    for(int i = n+1;i <= m;i++)//每次取两个权重最小的合成一个新结点
    {
        int s1 , s2;
        Select(*HT , i-1 , &s1 , &s2);//在前面已经建好的结点里挑两个最小的
        (*HT)[s1].parent = (*HT)[s2].parent = i;
        (*HT)[i].lchild = s1;
        (*HT)[i].rchild = s2;
        (*HT)[i].weight = (*HT)[s1].weight + (*HT)[s2].weight;
    }
}



//寻找两个最小的权值
void Select(HuffmanTree HT , int end , int* s1 , int* s2)
//参数：HT为哈夫曼树，end为存放节点的最终位置，s1和s2为HT数组中两个最小权重的节点的位置
{
    int min1 , min2;//min1存最小的权值，min2存次小的权值
    int i = 1;//数组下标初始为1

    while(i <= end && HT[i].parent != 0)//找到第一个还没有参与合并的结点
    {
        i++;
    }
    min1 = HT[i].weight;
    *s1 = i;

    i++;
    while(i <= end && HT[i].parent != 0)//再找到第二个还没有参与合并的结点
    {
        i++;
    }
    if(HT[i].weight < min1)//先拿这两个比一下，小的当min1，大的当min2
    {
        min2 = min1;
        *s2 = *s1;
        min1 = HT[i].weight;
        *s1 = i;
    }
    else
    {
        min2 = HT[i].weight;
        *s2 = i;
    }

    for(int j = i+1;j <= end;j++)//剩下的结点依次和min1、min2比较
    {
        if(HT[j].parent != 0)
        {
            continue;//已经有父结点，说明它已经参与过合并
        }
        if(HT[j].weight < min1)//比最小的还小：原来的min1降成min2
        {
            min2 = min1;
            min1 = HT[j].weight;
            *s2 = *s1;
            *s1 = j;
        }
        else if(HT[j].weight < min2)//介于两者之间：它成为新的min2
        {
            min2 = HT[j].weight;
            *s2 = j;
        }
    }
}
```
