- 用数组实现的**固定容量整数大根堆**，堆顶在 `data[1]`，`data[0]` 不存结点。容量为 `capacity` 时实际分配 `capacity + 1` 格。初始化成功后再操作；建堆、插入、取顶和删除用返回值报告成功或失败。`GetHeapTop` 只看不删，`HeapDeleteMax` 只删不取。原理见 [[堆|堆]]。

```c
typedef int Heap_Element;

typedef struct Heap
{
    Heap_Element* data;  // 堆数据
    int size;            // 当前结点数
    int capacity;        // 最大结点数（不含下标 0）
} Heap;


// 1. 初始化堆
Heap* HeapInit(int capacity)
{
    if (capacity <= 0 || capacity == INT_MAX)
    {
        return NULL;
    }

    Heap* heap = malloc(sizeof(Heap));
    if (heap == NULL)
    {
        return NULL;
    }

    heap->data = calloc(capacity + 1, sizeof(Heap_Element));
    if (heap->data == NULL)
    {
        free(heap);
        return NULL;
    }

    heap->size = 0;
    heap->capacity = capacity;

    return heap;
}


// 2. 查询：判断堆是否为空
int HeapEmpty(Heap* heap)
{
    return heap->size == 0;
}


// 判断堆是否已满
int HeapFull(Heap* heap)
{
    return heap->size == heap->capacity;
}


// 获取结点数
int HeapLength(Heap* heap)
{
    return heap->size;
}


// 读取堆顶，不删除
int GetHeapTop(Heap* heap, Heap_Element* result)
{
    if (HeapEmpty(heap))
    {
        return 0;
    }

    *result = heap->data[1];
    return 1;
}


// 3. 堆调整：交换两个元素
void Swap(int* a, int* b)
{
    int temp = *a;
    *a = *b;
    *b = temp;
}


// 插入后上浮
void HeapAdjustUp(Heap* heap, int index)
{
    while (index > 1)
    {
        int parent = index / 2;  // 双亲下标

        // 如果子结点大于父结点，则交换（最大堆）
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


// 建堆或删除堆顶后下沉
void HeapAdjustDown(Heap* heap, int index)
{
	/*
	叶子节点  ：1 ~ n/2
	非叶子节点：n/2+1 ~ n
	*/
    while (index <= heap->size / 2)
    {
        int Lchild = 2 * index;      // 左孩子
        int Rchild = 2 * index + 1;  // 右孩子
        int largest = index;

        // 找出父结点和左右孩子中的最大值
        if (Lchild <= heap->size && heap->data[Lchild] > heap->data[largest])
        {
            largest = Lchild;
        }
        if (Rchild <= heap->size && heap->data[Rchild] > heap->data[largest])
        {
            largest = Rchild;
        }

        // 如果最大值不是当前结点，交换并继续下沉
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


// 4. 建堆：从最后一个非叶结点开始下沉
int BuildHeap(Heap* heap, int arr[], int n)
{
    // 先检查容量，失败时保留原堆。
    if (n < 0 || n > heap->capacity || (n > 0 && arr == NULL))
    {
        return 0;
    }

    // 将所有元素复制到堆中
    for (int i = 0; i < n; i++)
    {
        heap->data[i + 1] = arr[i];
    }
    heap->size = n;

    // 从最后一个非叶结点 n / 2 开始，逆序下沉。
    for (int i = n / 2; i >= 1; i--)
    {
        HeapAdjustDown(heap, i);
    }

    return 1;
}


// 插入元素
int HeapInsert(Heap* heap, Heap_Element element)
{
    if (HeapFull(heap))
    {
        return 0;
    }

    // 将新元素添加到末尾
    heap->size++;
    heap->data[heap->size] = element;

    // 上浮调整，维护堆性质
    HeapAdjustUp(heap, heap->size);

    return 1;
}


// 删除堆顶
int HeapDeleteMax(Heap* heap)
{
    if (HeapEmpty(heap))
    {
        return 0;
    }

    // 将最后一个元素移到堆顶
    heap->data[1] = heap->data[heap->size];
    heap->size--;

    // 下沉调整，维护堆性质
    HeapAdjustDown(heap, 1);

    return 1;
}


// 5. 打印堆
void DispHeap(Heap* heap)
{
    if (HeapEmpty(heap))
    {
        return;
    }

    printf("堆内容 (size=%d): ", heap->size);
    for (int i = 1; i <= heap->size; i++)
    {
        printf("%d ", heap->data[i]);
    }
    printf("\n");
}


// 释放堆内存
void DestroyHeap(Heap* heap)
{
    if (heap == NULL)
    {
        return;
    }

    free(heap->data);
    free(heap);
}
```

---

## 最小运行示例

把下面的 `main` 接在操作集后面。建堆、插入、删除后的堆顶依次是 `8 → 9 → 8`。

```c
int main(void)
{
    int data[] = {3, 8, 5};
    Heap* heap = HeapInit(4);
    if (heap == NULL)
    {
        return 1;
    }

    Heap_Element top;
    if (!BuildHeap(heap, data, 3) || !GetHeapTop(heap, &top))
    {
        DestroyHeap(heap);
        return 1;
    }
    printf("build = %d\n", top);

    if (!HeapInsert(heap, 9) || !GetHeapTop(heap, &top))
    {
        DestroyHeap(heap);
        return 1;
    }
    printf("insert = %d\n", top);

    if (!HeapDeleteMax(heap) || !GetHeapTop(heap, &top))
    {
        DestroyHeap(heap);
        return 1;
    }
    printf("delete = %d\n", top);

    DestroyHeap(heap);
    return 0;
}
```
