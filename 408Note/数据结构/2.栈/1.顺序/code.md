**顺序栈：固定容量**

---

## 结构要点

- `top` 是栈顶元素的**数组下标**，空栈为 `-1`。
- 入栈先增加下标再写入，出栈先读取再减少下标。
![[Pasted image 20261126113801.png]]

---

## 代码实现

```c
#include <stdbool.h>

#define MaxSize 100
typedef int ElemType;

// 顺序栈结构体
typedef struct
{
    ElemType data[MaxSize];
    int top;
} ArrayStack;


// 1. 初始化顺序栈
void InitStack(ArrayStack* stack)
{
    stack->top = -1;
}


// 2. 判断栈是否为空
bool StackEmpty(const ArrayStack* stack)
{
    return stack->top == -1;
}


// 3. 判断栈是否已满
bool StackFull(const ArrayStack* stack)
{
    return stack->top == MaxSize - 1;
}


// 4. 入栈
bool StackPush(ArrayStack* stack, ElemType elem)
{
    if (StackFull(stack))
    {
        return false;
    }
    ++stack->top;
    stack->data[stack->top] = elem;
    return true;
}


// 5. 出栈
bool StackPop(ArrayStack* stack, ElemType* val)
{
    if (StackEmpty(stack))
    {
        return false;
    }
    *val = stack->data[stack->top];
    --stack->top;
    return true;
}


// 6. 读取栈顶元素
bool StackPeek(const ArrayStack* stack, ElemType* val)
{
    if (StackEmpty(stack))
    {
        return false;
    }
    *val = stack->data[stack->top];
    return true;
}
```
