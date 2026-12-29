## 递归遍历：先看当前节点在哪一步处理

入口函数接收根节点 `root`，调用 `dfs(root , ans , x)`。进入 `dfs` 后，`currNode` 表示当前节点，`vector<int>& ans` 引用同一个遍历结果数组，而 `x` 这样的是存在每一个栈帧中独立的当前函数的信息

```cpp
void dfs(TreeNode* currNode , vector<int>& ans)
{
	// 当前栈帧出栈条件
    if(currNode == nullptr)
    {
        return;
    }

	{
		// 此处可以处理当前节点
	}

    // 递归调用左右子树
    dfs(currNode->left , ans);
    dfs(currNode->right , ans);
int xxxxx(TreeNode* root)
{
	// 对dfs调用
	dfs();
}
```
