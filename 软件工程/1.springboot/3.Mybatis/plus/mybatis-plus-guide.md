# MyBatis-Plus 常用方法与传参指南

**先看第 1、2、5 节**，理解实体、主键和 Wrapper 分别何时传，再按需查具体方法。进阶功能不用先学完。

示例来源：**IOTBackend**。未在 IOTBackend 业务代码中展示的用法会标为教学示例。MyBatis 基础与后续顺序见 [[1.springboot/3.Mybatis/0.MyBatis 学习索引.md|MyBatis 学习索引]]。

涉及的主要类：

- `UserRepository extends BaseMapper<User>`
- `CategoryRepository extends BaseMapper<Category>`
- `AuthServiceImpl`
- `UserServiceImpl`
- `CategoryServiceImpl`

---

## 1. `BaseMapper<T>` 是什么

```java
public interface UserRepository extends BaseMapper<User> {
}
```

```java
public interface CategoryRepository extends BaseMapper<Category> {
}
```

`BaseMapper<T>` 是 MyBatis-Plus 提供的通用单表 Mapper。

其中的泛型 `T` 表示当前 Mapper 操作的实体类型：

```text
UserRepository   -> User   -> users 表
CategoryRepository -> Category -> categories 表
```

实体类通过注解和字段映射数据库表：

```java
@TableName("categories")
public class Category {

    @TableId(type = IdType.AUTO)
    private Integer id;

    private String name;
    private Integer creatorId;
}
```

IOTBackend 的示例配置启用了驼峰映射：

```yaml
mybatis-plus:
  configuration:
    map-underscore-to-camel-case: true
```

因此：

```text
creatorId -> creator_id
createTime -> create_time
```

---

## 2. 方法参数为什么不同

不同方法需要描述的信息不同，所以参数类型不同：

| 方法 | 参数 | 作用 |
|---|---|---|
| `insert(entity)` | 实体对象 | 用实体插入一条记录（实际列由映射和字段策略决定） |
| `selectById(id)` | 主键值 | 按主键查询 |
| `selectOne(wrapper)` | 查询条件 | 查询一条数据 |
| `selectList(wrapper)` | 查询条件 | 查询多条数据 |
| `selectCount(wrapper)` | 查询条件 | 统计符合条件的数据数量 |
| `updateById(entity)` | 实体对象 | 按主键更新数据 |
| `deleteById(id)` | 主键值 | 按主键删除数据 |
| `delete(wrapper)` | 删除条件 | 按条件删除数据 |
| `update(entity, wrapper)` | 实体对象和条件 | 按条件更新指定字段 |

可以简单记为：

```text
实体对象：告诉 MyBatis-Plus 要写入或更新哪些字段
主键值：告诉 MyBatis-Plus 操作哪一行
Wrapper：告诉 MyBatis-Plus 使用什么查询条件
```

---

## 3. 插入：`insert(entity)`

IOTBackend 创建分类的核心写法（省略业务校验）：

```java
Category category = new Category();
category.setName(returnName);
category.setCreatorId(creatorId);
category.setCreateTime(now);
category.setUpdateTime(now);

categoryRepository.insert(category);
```

`insert` 需要一个实体对象，因为它需要知道每个字段的值。

大致生成的 SQL：

```sql
insert into categories
    (name, creator_id, create_time, update_time)
values
    (?, ?, ?, ?)
```

`id` 不需要手动设置，因为数据库使用自增主键：

```java
@TableId(type = IdType.AUTO)
private Integer id;
```

插入完成后，数据库生成的 ID 通常会回填到实体对象：

```java
categoryRepository.insert(category);
Integer generatedId = category.getId();
```

`insert` 的返回值是影响行数：

```java
int affectedRows = categoryRepository.insert(category);
```

IOTBackend 创建分类时使用回填的 `category.getId()` 构造 `CategoryVO`。

适用场景：

```java
userRepository.insert(user);
categoryRepository.insert(category);
```

不要把普通字符串直接传给 `insert`：

```java
// 错误：insert 需要实体对象，不是分类名称字符串
categoryRepository.insert(name);
```

---

## 4. 按主键查询：`selectById(id)`

IOTBackend 查询当前登录用户的核心写法：

```java
User user = userRepository.selectById(userId);
```

大致生成的 SQL：

```sql
select *
from users
where id = ?
```

参数只需要主键值：

```java
User user = userRepository.selectById(1);
```

适用场景：

```java
userRepository.selectById(userId);
categoryRepository.selectById(categoryId);
```

不需要为这种查询创建 Wrapper：

```java
// 没有必要
userRepository.selectOne(
        Wrappers.<User>lambdaQuery()
                .eq(User::getId, userId)
);
```

如果只是按主键查询，优先使用更直接的 `selectById`。

---

## 5. 条件查询：Wrapper

Wrapper 是 MyBatis-Plus 用来描述查询条件的对象。

IOTBackend 用户注册的核心写法：

```java
long count = userRepository.selectCount(
        Wrappers.<User>lambdaQuery()
                .eq(User::getUsername, username)
);
```

IOTBackend 创建分类的核心写法（省略业务校验）：

```java
long count = categoryRepository.selectCount(
        Wrappers.<Category>lambdaQuery()
                .eq(Category::getName, returnName)
);
```

大致生成的 SQL：

```sql
select count(*)
from users
where username = ?
```

或者：

```sql
select count(*)
from categories
where name = ?
```

### 5.1 `Wrappers.<Entity>lambdaQuery()`

```java
Wrappers.<User>lambdaQuery()
```

表示创建一个针对 `User` 实体的 Lambda 查询条件。

```java
Wrappers.<Category>lambdaQuery()
```

表示创建一个针对 `Category` 实体的 Lambda 查询条件。

泛型要和当前 Mapper 的实体一致：

```java
userRepository.selectCount(
        Wrappers.<User>lambdaQuery()
);
```

```java
categoryRepository.selectCount(
        Wrappers.<Category>lambdaQuery()
);
```

### 5.2 `Category::getName` 是什么

```java
.eq(Category::getName, returnName)
```

表示：

```text
Category 的 name 属性等于 returnName
```

对应的字符串写法使用 QueryWrapper，而不是 LambdaQueryWrapper：

```java
.eq("name", returnName)
```

但 Lambda 写法更推荐：

- 字段重命名时 IDE 可以发现引用
- 不容易写错字段名
- MyBatis-Plus 可以根据实体属性映射数据库列名

### 5.3 常用条件方法

```java
.eq(User::getUsername, username)       // =
.ne(User::getUsername, username)       // !=
.gt(Article::getId, id)                // >
.ge(Article::getId, id)                // >=
.lt(Article::getId, id)                // <
.le(Article::getId, id)                // <=
.like(User::getUsername, keyword)      // like
.in(Category::getId, categoryIds)      // in
.isNull(Article::getCoverUrl)          // is null
.isNotNull(Article::getCoverUrl)       // is not null
```

多个条件默认使用 `and`：

```java
Wrappers.<User>lambdaQuery()
        .eq(User::getUsername, username)
        .eq(User::getEmail, email);
```

大致对应：

```sql
where username = ?
  and email = ?
```

---

## 6. 统计：`selectCount(wrapper)`

IOTBackend 创建分类时的查重示例：

```java
long count = categoryRepository.selectCount(
        Wrappers.<Category>lambdaQuery()
                .eq(Category::getName, returnName)
);
```

作用是统计符合条件的记录数量。

大致 SQL：

```sql
select count(*)
from categories
where name = ?
```

IOTBackend 用这个结果提前提示重名；数据库唯一约束仍负责并发下的最终校验：

```java
if (count > 0) {
    throw new BusinessException(ErrorCode.CONFLICT, "分类名称已存在");
}
```

适用场景：

```java
// 判断用户名是否已经存在
long count = userRepository.selectCount(
        Wrappers.<User>lambdaQuery()
                .eq(User::getUsername, username)
);

// 判断某个用户是否存在
long count = userRepository.selectCount(
        Wrappers.<User>lambdaQuery()
                .eq(User::getId, userId)
);
```

返回类型通常按 `long` 接收：

```java
long count = repository.selectCount(wrapper);
```

---

## 7. 查询一条：`selectOne(wrapper)`

IOTBackend 按用户名查询登录用户：

```java
User existUser = userRepository.selectOne(
        Wrappers.<User>lambdaQuery()
                .eq(User::getUsername, username)
);
```

大致 SQL：

```sql
select *
from users
where username = ?
```

单参数版 `selectOne(wrapper)`：查不到返回 `null`，查到一行返回实体，匹配多行会抛异常。它不是「随便返回第一行」。

IOTBackend 按用户名查找时有唯一约束：

```sql
unique (username)
```

如果查询条件可能匹配多条数据，不要使用 `selectOne`，应使用：

```java
List<User> users = userRepository.selectList(wrapper);
```

否则可能出现多结果异常。

---

## 8. 查询多条：`selectList(wrapper)`

教学示例：按创建时间查询分类实体列表。IOTBackend 的分类列表接口实际使用自定义 XML，见第 11 节。

```java
List<Category> categories = categoryRepository.selectList(
        Wrappers.<Category>lambdaQuery()
                .orderByAsc(Category::getCreateTime)
);
```

大致 SQL：

```sql
select *
from categories
order by create_time asc
```

如果只需要实体列表，可以使用 `selectList`。

如果需要返回特殊 VO、连接其他表或统计数据，则通常应该写 XML。

---

## 9. 更新：`updateById(entity)`

教学示例：按主键更新实体（假设分类已存在）。实际更新哪些列，还取决于实体字段值和更新策略：

```java
Category category = categoryRepository.selectById(categoryId);
category.setName("新的分类名称");

categoryRepository.updateById(category);
```

大致 SQL：

```sql
update categories
set name = ?,
    creator_id = ?,
    create_time = ?,
    update_time = ?
where id = ?
```

使用前提：

- 实体的主键 `id` 必须有值
- MyBatis-Plus 根据主键定位记录

如果只想更新指定字段，可以使用更新 Wrapper：

```java
categoryRepository.update(
        null,
        Wrappers.<Category>lambdaUpdate()
                .set(Category::getName, "新的分类名称")
                .eq(Category::getId, categoryId)
);
```

大致 SQL：

```sql
update categories
set name = ?
where id = ?
```

更新或删除前要确认有效的 WHERE 条件；传了 Wrapper 不代表它一定含有条件。

---

## 10. 删除：`deleteById` 和 `delete(wrapper)`

以下用 categories 表演示。若实体配置了逻辑删除，通用删除方法生成的语句不一定是物理 `delete`。按主键删除：

```java
categoryRepository.deleteById(categoryId);
```

大致 SQL：

```sql
delete from categories
where id = ?
```

按条件删除：

```java
categoryRepository.delete(
        Wrappers.<Category>lambdaQuery()
                .eq(Category::getId, categoryId)
                .eq(Category::getCreatorId, creatorId)
);
```

大致 SQL：

```sql
delete from categories
where id = ?
  and creator_id = ?
```

删除接口不能只依赖 Mapper。业务层还需要先检查：

- 分类是否存在
- 当前用户是否是创建者
- 分类下是否仍然有文章

---

## 11. IOTBackend 的自定义 XML 方法

`CategoryRepository` 中的这个方法不是 `BaseMapper` 自带的：

```java
List<CategoryVO> selectAllCategories();
```

它是 IOTBackend 自己声明的方法，对应 XML：

```xml
<select id="selectAllCategories"
        resultType="com.xrf.iotbackend.model.vo.CategoryVO">
    ...
</select>
```

之所以写 XML，是因为分类列表需要：

- 查询 `categories`
- 连接 `articles`
- 统计文章数量
- `group by`
- 排序
- 返回 `CategoryVO`

大致 SQL：

```sql
select c.id,
       c.name,
       count(a.id) as article_count,
       c.creator_id,
       c.create_time
from categories c
left join articles a on a.category_id = c.id and a.is_deleted = 0
group by c.id, c.name, c.creator_id, c.create_time
order by c.create_time asc, c.id asc
```

`a.is_deleted = 0` 放在 JOIN 条件里：不统计已逻辑删除的文章，同时保留没有文章的分类。这不是普通单表 CRUD，所以不适合只使用：

```java
categoryRepository.selectList(...)
```

---

## 12. 什么时候使用 BaseMapper，什么时候写 XML

| 遇到什么需求 | 先选什么 |
| --- | --- |
| 单表按主键查询、写入或删除 | 先用 `BaseMapper` 的现成方法 |
| 单表按字段过滤、排序、计数 | 给 `BaseMapper` 方法传 Wrapper |
| 联表、分组统计或要写复杂 SQL | 自定义 Mapper 方法 + XML |

---

## 13. IOTBackend 场景速查

| 场景 | 实际选法 |
| --- | --- |
| 创建分类 | `selectCount(wrapper)` 查重，`insert(entity)` 写入 |
| 获取当前用户 | `selectById(userId)` |
| 用户登录 | `selectOne(wrapper)` 按唯一用户名查询 |
| 分类列表及文章计数 | `selectAllCategories()` + XML |

---

## 14. 最后记忆版

**实体提供字段值，主键定位一行，Wrapper 描述条件，自定义 XML 写复杂 SQL。** 不必背每个方法的签名，先会判断该传哪一种。

参考：[MyBatis-Plus 持久层接口](https://baomidou.com/guides/data-interface/) · [条件构造器](https://baomidou.com/guides/wrapper/)

---
