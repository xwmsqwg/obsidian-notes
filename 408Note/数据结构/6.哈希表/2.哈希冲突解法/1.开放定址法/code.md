## 线性探测与平方探测公共代码

两种方法共用表结构、建表、销毁、定位、查找、插入、删除和测试。只有两个函数需要分别写，`chooseTableSize` 选表长，`probeIndex` 计算第 `i` 次探测的下标。

**手动组合**　先复制第 1 节，再插入[[6.哈希表/2.哈希冲突解法/1.开放定址法/1.线性探测/2.线性探测实现|线性探测]]或[[6.哈希表/2.哈希冲突解法/1.开放定址法/2.平方探测/2.平方探测实现|平方探测]]中的一份代码，最后接上第 2～5 节。

```dataviewjs
await dv.view("6.哈希表/2.哈希冲突解法/1.开放定址法/完整代码");
```

---

## 1. 表结构与辅助函数

- `key` 保存关键字，`state` 区分从未用过（`Empty`）、已占用（`Legitimate`）和已删除（`Deleted`）。
- `startIndex` 是初始地址。`mod` 保证负关键字和负偏移也能得到合法下标。
- `choosePrime(size)` 在上限内找严格大于 `size` 的最小素数。这里直接用实际表长作除数。

```c
#include <assert.h>
#include <stdbool.h>
#include <stdlib.h>

typedef enum { Empty, Legitimate, Deleted } EntryState;

// 哈希表元素结构体定义
typedef struct
{
    int key;
    EntryState state;
} Cell;

// 哈希表定义
typedef struct
{
    Cell* cells;
    int tableSize;
} HashTable;

enum { MAX_TABLE_SIZE = 10000 };

// 从 size + 1 开始找素数，参数无效或超过上限时返回 0。
static int choosePrime(int size)
{
    if (size < 1 || size >= MAX_TABLE_SIZE)
    {
        return 0;
    }

    for (int candidate = size + 1; candidate <= MAX_TABLE_SIZE; ++candidate)
    {
        // 只需试除到平方根。用除法判断上界，避免计算 divisor * divisor。
        int divisor = 2;
        while (divisor <= candidate / divisor && candidate % divisor != 0)
        {
            ++divisor;
        }
        if (divisor > candidate / divisor)
        {
            return candidate;
        }
    }
    return 0;
}

// 负关键字或向左探测可能产生负余数，将其调整到合法下标范围。
static int mod(long long value, int divisor)
{
    int remainder = (int)(value % divisor);
    return remainder < 0 ? remainder + divisor : remainder;
}
```

**在这里插入一种方法的两个函数**　[[6.哈希表/2.哈希冲突解法/1.开放定址法/1.线性探测/2.线性探测实现|线性探测]] · [[6.哈希表/2.哈希冲突解法/1.开放定址法/2.平方探测/2.平方探测实现|平方探测]]

---

## 2. 创建与销毁

`createTable(8)` 会分配 11 个槽。实际表长由所选方法的 `chooseTableSize` 决定。若给定长度小于 1、上限内找不到合适表长或内存分配失败，返回 `NULL`。

```c
HashTable* createTable(int size)
{
    int tableSize = chooseTableSize(size);
    if (tableSize == 0)
    {
        return NULL;
    }

    HashTable* table = malloc(sizeof(HashTable));
    if (table == NULL)
    {
        return NULL;
    }

    table->cells = malloc(tableSize * sizeof(Cell));
    if (table->cells == NULL)
    {
        free(table);
        return NULL;
    }
    table->tableSize = tableSize;
    for (int i = 0; i < tableSize; ++i)
    {
        table->cells[i].state = Empty;
    }
    return table;
}

void destroyTable(HashTable* table)
{
    if (table != NULL)
    {
        free(table->cells);
        free(table);
    }
}
```

---

## 3. 定位关键字和可插入位置

`locate` 的返回值是 `target` 所在下标，找不到就返回 `-1`。仅在找不到时，插入操作才使用 `availableIndex`。

1. 遇到占用槽就比较关键字，相同则返回当前下标。
2. 遇到[[开放定址法#删除标记|删除标记]]，记住第一个可复用位置，继续往后查，防止插入重复键。
3. 遇到从未用过的空槽就停止。若探测完整张表也没有可用槽，`availableIndex` 保持 `-1`。

```c
// 返回目标所在下标。查找失败时，通过 availableIndex 带回第一个可插入位置。
static int locate(const HashTable* table, int target, int* availableIndex)
{
    int tableSize = table->tableSize;
    int startIndex = mod(target, tableSize);

    *availableIndex = -1;
    // i 从 0 开始，先查初始地址。表满时最多探测 tableSize 次。
    for (int i = 0; i < tableSize; ++i)
    {
        int currIndex = probeIndex(startIndex, i, tableSize);
        const Cell* currCell = &table->cells[currIndex];

        if (currCell->state == Legitimate)
        {
            if (currCell->key == target)
            {
                return currIndex;
            }
            continue;
        }

        // 第一个删除槽或空槽可以复用，后面的槽不能覆盖这个记录。
        if (*availableIndex == -1)
        {
            *availableIndex = currIndex;
        }
        // 只有从未用过的槽能提前判定失败。遇到删除标记还要继续查重。
        if (currCell->state == Empty)
        {
            break;
        }
    }
    return -1;
}
```

---

## 4. 查找、插入和删除

- `find` 查找 `target`，成功返回下标，失败返回 `-1`。
- `insert` 插入 `key`。键已存在时返回 `true`，只保留一份。没有可用槽时返回 `false`。
- `deleteKey` 找到 `target` 后只改状态，保留探测路径。键不存在时返回 `false`。

```c
int find(const HashTable* table, int target)
{
    int availableIndex;
    return locate(table, target, &availableIndex);
}

bool insert(HashTable* table, int key)
{
    int availableIndex;
    if (locate(table, key, &availableIndex) != -1)
    {
        return true;
    }
    // 目标不存在且没有可复用的槽，插入失败。
    if (availableIndex == -1)
    {
        return false;
    }

    table->cells[availableIndex].key = key;
    table->cells[availableIndex].state = Legitimate;
    return true;
}

bool deleteKey(HashTable* table, int target)
{
    int currIndex = find(table, target);
    if (currIndex == -1)
    {
        return false;
    }

    // 如果改为 Empty，后面与它冲突的键可能再也查不到。
    table->cells[currIndex].state = Deleted;
    return true;
}
```

---

## 5. 公共测试

表长为 7 时，10 和 17 分别放入槽 3 和槽 4。插入 24 时，线性探测放入槽 5，平方探测放入槽 2。两种方法都应在删除 17 后仍能找到 24，并允许新键 31 复用槽 4。

```c
int main(void)
{
    HashTable* table = createTable(6);
    assert(table != NULL && table->tableSize == 7);

    // 三个键的初始地址都是 3，第三个键的位置由探测规则决定。
    assert(insert(table, 10));
    assert(insert(table, 17));
    assert(insert(table, 24));
    assert(find(table, 10) == 3);
    assert(find(table, 17) == 4);
    int originalIndex = find(table, 24);
    assert(originalIndex != -1);

    // 删除 17 后，仍能找到 24。重复插入 24 不应占用槽 4。
    assert(deleteKey(table, 17));
    assert(find(table, 24) == originalIndex);
    assert(insert(table, 24));
    assert(find(table, 24) == originalIndex);

    assert(insert(table, 31));
    assert(find(table, 31) == 4); // 复用 17 留下的删除槽
    destroyTable(table);
    return 0;
}
```
