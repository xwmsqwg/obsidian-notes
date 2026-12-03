```c
# include <stdio.h>
# include <stdlib.h>
#define Max 100

typedef int Heap_Element;

typedef struct Heap
{
    Heap_Element* data; // 堆数据
    int size;           // 当前元素个数（已使用数组空间）
    int capacity;       // 容量（数组中的总容量）
}Heap;



// 两数交换
void Swap(int* a, int* b)
{
    int temp = *a;
    *a = *b;
    *b = temp;
}



// 上浮操作：用于插入时维护堆性质（从下往上调整）
void HeapAdjustUp(Heap* heap, int index)
{
    while (index > 0)
    {
        int parent = (index - 1) / 2;  // 父节点索引
        
        // 如果子节点大于父节点，则交换（最大堆）
        if (heap->data[index] > heap->data[parent])
        {
            Swap(&heap->data[index], &heap->data[parent]);
            index = parent;  // 继续向上检查
        }
        else
        {
            break;  // 已经满足堆性质，退出
        }
    }
}



// 下沉操作：用于删除时维护堆性质（从上往下调整）
void HeapAdjustDown(Heap* heap, int index)
{
    int largest = index;
    
    while (1)  // 用 1 代替 true
    {
        int Lchild = 2 * index + 1;  // 左孩子
        int Rchild = 2 * index + 2;  // 右孩子
        largest = index;
        
        // 找出父节点和左右孩子中的最大值
        if (Lchild < heap->size && heap->data[Lchild] > heap->data[largest])
        {
            largest = Lchild;
        }
        if (Rchild < heap->size && heap->data[Rchild] > heap->data[largest])
        {
            largest = Rchild;
        }
        
        // 如果最大值不是当前节点，交换并继续下沉
        if (largest != index)
        {
            Swap(&heap->data[index], &heap->data[largest]);
            index = largest;  // 继续向下调整
        }
        else
        {
            break;  // 已经满足堆性质，退出
        }
    }
}



// 初始化堆
Heap* HeapInit(int capacity)
{
    Heap* heap = (Heap*)malloc(sizeof(Heap));
    if (heap == NULL)
    {
        printf("内存分配失败\n");
        return NULL;
    }
    
    heap->data = (Heap_Element*)malloc(sizeof(Heap_Element) * capacity);
    if (heap->data == NULL)
    {
        printf("内存分配失败\n");
        free(heap);
        return NULL;
    }
    
    heap->size = 0;
    heap->capacity = capacity;
    
    printf("堆初始化成功，容量：%d\n", capacity);
    return heap;
}



int HeapEmpty(Heap* heap)
{
    return heap->size == 0 ? 1 : 0;//表达式为真则执行1；假则执行0
}



int HeapFull(Heap* heap)
{
    return heap->size == heap->capacity ? 1 : 0;
}



int HeapLength(Heap* heap)
{
    return heap->size;
}


int GetHeapTop(Heap* heap, Heap_Element* result)
{
    if (HeapEmpty(heap))
    {
        printf("堆为空，无法获取堆顶元素\n");
        return 0;
    }
    else
    {
        *result = heap->data[0];
        return 1;
    }
}



//插入元素
int HeapInsert(Heap* heap, Heap_Element element)
{
    if (HeapFull(heap))
    {
        printf("堆已满，无法插入元素\n");
        return 0;
    }
    
    // 将新元素添加到末尾
    heap->data[heap->size] = element;
    heap->size++;
    
    // 上浮调整，维护堆性质
    HeapAdjustUp(heap, heap->size - 1);
    
    printf("插入元素 %d 成功\n", element);
    return 1;
}



// 删除堆顶元素
int HeapDeleteMax(Heap* heap)
{
    if (HeapEmpty(heap))
    {
        printf("堆为空，无法删除\n");
        return 0;
    }
    
    // 将最后一个元素移到堆顶
    heap->data[0] = heap->data[heap->size - 1];
    heap->size--;
    
    // 下沉调整，维护堆性质
    HeapAdjustDown(heap, 0);
    
    printf("删除堆顶元素成功\n");
    return 1;
}



// 打印堆
void DispHeap(Heap* heap)
{
    if (HeapEmpty(heap))
    {
        printf("堆为空\n");
        return;
    }
    
    printf("堆内容 (size=%d): ", heap->size);
    for (int i = 0; i < heap->size; i++)
    {
        printf("%d ", heap->data[i]);
    }
    printf("\n");
}



// 释放堆内存
void DestroyHeap(Heap* heap)
{
    if (heap != NULL)
    {
        if (heap->data != NULL)
        {
            free(heap->data);//data是一个数组
        }
        free(heap);
        printf("堆已销毁\n");
    }
}



// 从数组构建最大堆（自底向上）
void BuildHeap(Heap* heap, int arr[], int n)
{
    // 重置计数器
    heap->size = 0;
    
    // 将所有元素复制到堆中
    for (int i = 0; i < n; i++)
    {
        heap->data[i] = arr[i];
        heap->size++;
    }
    
    // 从最后一个非叶子节点开始（同样也是最后一个叶子结点的父节点），自底向上调整
    // 最后一个非叶子节点的索引 = n/2 - 1
    for (int i = n/2 - 1; i >= 0; i--)
    {
        HeapAdjustDown(heap, i);
    }
    
    printf("从数组构建最大堆完成\n");
}



int main()
{
    printf("--- 1. 初始化堆 ---\n");
    Heap* heap = HeapInit(Max);
    if (heap == NULL)
    {
        return 1;
    }
    
    printf("\n--- 2. 检查堆状态 ---\n");
    printf("堆是否为空：%s\n", HeapEmpty(heap) ? "是" : "否");
    printf("堆是否已满：%s\n", HeapFull(heap) ? "是" : "否");
    
    printf("\n--- 3. 插入元素 ---\n");
    int test_data[] = {10, 5, 20, 3, 15, 8, 25, 12};
    for (int i = 0; i < 8; i++)
    {
        HeapInsert(heap, test_data[i]);
    }
    DispHeap(heap);
    
    printf("\n--- 4. 获取堆顶元素 ---\n");
    Heap_Element max;
    if (GetHeapTop(heap, &max))
    {
        printf("堆顶元素：%d\n", max);
    }
    
    printf("\n--- 5. 删除堆顶元素 ---\n");
    if (HeapDeleteMax(heap))
    {
        printf("第一次删除后：");
        DispHeap(heap);
    }
    
    if (HeapDeleteMax(heap))
    {
        printf("第二次删除后：");
        DispHeap(heap);
    }
    
    printf("\n--- 6. 获取堆大小 ---\n");
    printf("当前堆大小：%d\n", HeapLength(heap));
    
    printf("\n--- 7. 从数组构建最大堆 ---\n");
    int arr[] = {2, 3, 8, 1, 4, 9, 10, 7, 16, 14};
    int n = sizeof(arr) / sizeof(arr[0]);
    
    printf("原始数组：");
    for (int i = 0; i < n; i++)
    {
        printf("%d ", arr[i]);
    }
    printf("\n");
    
    BuildHeap(heap, arr, n);
    DispHeap(heap);
    
    printf("\n--- 8. 销毁堆 ---\n");
    DestroyHeap(heap);
    
    printf("\n===== 所有操作完成 =====\n");
    
    return 0;
}
```
