队列沿用 [[3.队列/2.循环队列/code.md|循环队列笔记]] 的写法：`front` 指向队头前一格，`rear` 指向队尾，入队和出队都**先移动下标，再读写**。队列存的是 `TreeNode*`，不是整数。

```c
#define LEVEL_QUEUE_CAPACITY 100


typedef struct {
    TreeNode* data[LEVEL_QUEUE_CAPACITY];
    int front, rear;
} LevelQueue;


bool QueueEmpty(LevelQueue* q)
{
    return q->front == q->rear;
}


bool QueuePush(LevelQueue* q, TreeNode* node)
{
    int next = (q->rear + 1) % LEVEL_QUEUE_CAPACITY;
    if (next == q->front) return false;
    q->rear = next;
    q->data[next] = node;
    return true;
}


bool QueuePop(LevelQueue* q, TreeNode** out)
{
    if (QueueEmpty(q)) return false;
    q->front = (q->front + 1) % LEVEL_QUEUE_CAPACITY;
    *out = q->data[q->front];
    return true;
}


bool LevelOrder(TreeNode* startNode)
{
    if (startNode == NULL)
        return true;

    LevelQueue q = {0};
    QueuePush(&q, startNode);

    TreeNode* currNode;

    while (!QueueEmpty(&q))
    {
        QueuePop(&q, &currNode);
        printf("%c\n", currNode->data);

        if (currNode->LeftChild)
        {
            if (!QueuePush(&q, currNode->LeftChild))
                return false;
        }

        if (currNode->RightChild)
        {
            if (!QueuePush(&q, currNode->RightChild))
                return false;
        }
    }
    return true;
}

```

```cpp
class Solution {
public:
    vector<vector<int>> levelOrder(TreeNode* root)
    {
        if(root == nullptr)
        {
            return {};
        }

        vector<vector<int>> ans;
        queue<TreeNode*> q;
        q.push(root);

        while(!q.empty())
        {
            vector<int> vals;
            int n = q.size();

            for(int i = 0; i < n; i++)
            {
                TreeNode* currNode = q.front();
                q.pop();

                vals.push_back(currNode->val);

                if(currNode->left)
                {
                    q.push(currNode->left);
                }

                if(currNode->right)
                {
                    q.push(currNode->right);
                }
            }

            ans.push_back(vals);
        }

        return ans;
    }
};
```