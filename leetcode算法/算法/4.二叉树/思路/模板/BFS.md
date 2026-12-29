即进行层序遍历处理每一层的信息

```cpp
class Solution {
public:
    int xxx(TreeNode* root) {
        int ans = 0

		// 创建队列存储每一层的节点
        queue<TreeNode*> q;
        q.push(root);

        while(!q.empty())
        {
            // 先固定本层节点数，避免把新入队的下一层也处理掉
            int size = q.size();

			// 处理当前层
            for(int i = 0; i < size; i++)
            {
                TreeNode* currNode = q.front();
                q.pop();


				// 存储下一层
                if(currNode->left != nullptr)
                {
                    q.push(currNode->left);
                }
                if(currNode->right != nullptr)
                {
                    q.push(currNode->right);
                }
            }

            ans.push_back(level);
        }

        return ans;
    }
};
```