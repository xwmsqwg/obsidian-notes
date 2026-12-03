```c
# include <stdio.h>
# include <stdlib.h>



//两数交换
void Swap(int* a, int* b)
{
    int temp = *a;
    *a = *b;
    *b = temp;
}



//找到父亲和左右孩子中的max
void HeapAdjustDown(int arr[], int i, int n)
//n是数组长度，i是当前节点的索引
{
    int largest = i;//先将最大节点的索引假设为父亲
    //数组下标从0开始，与i从1开始不同，要调整
    int Lchild = 2*i+1;
    int Rchild = 2*i+2;
    if(Lchild < n && arr[Lchild] > arr[largest])
    {
        largest = Lchild;
    }
    if(Rchild < n && arr[Rchild] > arr[largest])
    {
        largest = Rchild;
    }
    if(largest != i)
    {
        Swap(&arr[i], &arr[largest]);
        //递归调用直至符合
        HeapAdjustDown(arr, largest, n);
    }  
}



//堆排序
void HeapSort(int arr[], int n)
{
    //创建最大堆
    /*最后一个节点的索引是 n-1，
    它的父节点索引 = (n-1-1)/2 = (n-2)/2 = n/2 - 1，
    从最后一个节点的父节点开始遍历，
    因为叶子结点已经是堆了，不需要再进行堆化，
    */
    for(int i = n/2-1; i >= 0; i--)
    {
        HeapAdjustDown(arr, i, n);
    }

    //排序
    for(int i = n-1;i>=0;i--)
    {
        Swap(&arr[0], &arr[i]);
        HeapAdjustDown(arr, 0, i);
    }

}



int main()
{
    int arr[] = {2,3,8,1,4,9,10,7,16,14};
    printf("排序前：\n");
    for(int i = 0; i < 10; i++)
    {
        printf("%d ", arr[i]);
    }
    int n = 10;
    HeapSort(arr, n);
    printf("\n排序后:\n");
    for(int i = 0; i < 10; i++)
    {
        printf("%d ", arr[i]);
    }
}
```
