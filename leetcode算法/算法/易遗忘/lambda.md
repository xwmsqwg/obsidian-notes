```
[捕获列表](参数列表) -> 返回类型 
{ 
	函数体 
}
```

*example*
```cpp
auto dfs = [&](auto&& self, int i, int c) -> int {
    return self(self, i - 1, c); 
};
// 初始调用时也要传自己：dfs(dfs, n - 1, m);
```

*解释*
- `[&]`:按引用的方式，捕获当前作用域内的所有外部变量。
- `this auto&& dfs`:这个 Lambda 本身,调用时要把自己当参数传进去