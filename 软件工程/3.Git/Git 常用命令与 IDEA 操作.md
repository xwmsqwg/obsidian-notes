参考：[Git 简明指南（中文版）](https://rogerdudler.github.io/git-guide/index.zh.html)

## 1. 日常提交与推送

- `git status -sb` — 查看当前分支、文件状态，以及与本地记录的上游相比领先或落后多少。
- `git diff` — 查看未暂存的改动；不显示已暂存的改动或 `??` 新文件的内容。
- `git add -- README.md .gitignore` — 暂存这两个文件的当前改动，不清除其他已暂存内容。
- `git add -p` — 交互式选择要暂存的改动块。
- `git diff --cached` — 查看整个暂存区相对 `HEAD` 的差异，确认这次提交不夹带无关改动。
- `git commit -m "docs(deploy): 更新部署说明"` — 用指定说明将整个暂存区提交到本地。
- `git show --stat HEAD` — 查看最新提交的说明、涉及文件和改动统计。
- `git push origin dev` — 把本地 `dev` 推向远端 `origin` 的同名分支；可能包含多笔提交。
- `git push -u origin <分支名>` — 首次推送指定分支，并为它设置上游。

---

## 2. 查看状态、差异和历史

- `git status --short` — 简洁列出暂存、未暂存和未跟踪的文件状态。
- `git diff -- README.md` — 查看 `README.md` 尚未暂存的改动。
- `git diff --cached --name-status` — 只看已暂存的文件名和变更类型，不显示内容差异。
- `git show HEAD` — 查看最新提交的详情和内容差异。
- `git log -1 --name-status` — 查看最新一笔提交及其文件变更类型。
- `git log --oneline --graph --decorate --all` — 用简图查看各引用的提交历史、分支和合并关系。

---

## 3. 创建或克隆仓库

- `git clone <仓库地址>` — 把已有仓库克隆到本地。
- `git init` — 在当前目录初始化 Git 仓库。

---

## 4. 分支、远端与合并

### 创建与切换分支

- `git switch -c feature/article` — 从当前位置创建并切换到 `feature/article`。
- `git switch dev` — 切换到 `dev` 分支。
- `git checkout -b feature/article` — 创建并切换到 `feature/article`，与上面的 `switch -c` 二选一。

### 获取与检查远端更新

- `git fetch origin` — 更新本地的 `origin/*` 远端跟踪引用，不合并到当前分支。
- `git log --oneline --left-right HEAD...origin/dev` — 查看当前提交与 `origin/dev` 各自独有的提交；`<` 是本地一侧，`>` 是远端一侧。
- `git log --oneline origin/dev..dev` — 在 `fetch` 后查看本地 `dev` 有、远端 `dev` 尚未包含的提交。
- `git ls-remote --heads origin refs/heads/dev` — 直接查询远端 `dev` 的最新提交哈希；只看这一个哈希不能判断旧提交是否已经发布。
- `git pull --ff-only` — 获取当前分支的上游更新；只允许快进，分支分叉时停下。

### 将 `dev` 合并到 `main`

- `git switch main` — 切到接收改动的本地 `main`。
- `git pull --ff-only` — 获取当前分支的上游更新；只允许快进，分支分叉时停下。
- `git merge dev` — 把本地 `dev` 合入当前分支。
- `git log -5 --oneline --graph --decorate` — 用简图查看合并后的最近 5 笔提交。

### 解决合并冲突后继续

- `git status` — 列出当前状态，包括尚未解决的冲突。
- `git add -- <冲突文件>` — 暂存已解决冲突的文件，标记该文件已解决。
- `git merge --continue` — 解决并暂存全部冲突后，继续完成这次合并。

---

## 5. 撤销与补救

### 取消暂存，保留工作区改动

- `git restore --staged -- README.md` — 取消暂存 `README.md`，保留工作区里的编辑。

### 丢弃未暂存改动

- `git diff -- README.md` — 查看 `README.md` 尚未暂存的改动。
- `git restore -- README.md` — 用暂存区版本覆盖 `README.md`，丢弃该文件未暂存的改动。

### 撤销已发布的提交

- `git revert <提交哈希>` — 创建一笔新提交来反向撤销指定提交，不改写已有历史。

### 高风险命令（可能丢失本地改动）

- `git reset --hard` — 把暂存区和工作区重置到 `HEAD`，丢弃未提交的已跟踪文件改动，也可能覆盖挡路的未跟踪文件。
- `git clean` — 清理未跟踪文件；先用 `git clean -n` 预览，不实际删除。

---

## 6. IOTBackend：补交部署文件

### 检查远端分支是否包含当前提交

- `git fetch origin` — 更新本地的 `origin/*` 远端跟踪引用，不合并到当前分支。
- `git branch -r --contains HEAD` — 列出包含当前提交的远端跟踪分支。无输出不能证明提交从未发布。

### 确认最新提交未发布：修正原提交

- `git add -- deploy/Dockerfile deploy/docker-compose.yml` — 把漏掉的两个部署文件加入暂存区。
- `git diff HEAD -- deploy/Dockerfile deploy/docker-compose.yml` — 比较这两个工作区文件与 `HEAD` 的差异，核对将写入提交的内容。
- `git commit --amend --no-edit --only -- deploy/Dockerfile deploy/docker-compose.yml` — 用这两个文件的当前工作区内容修正最新提交；沿用原说明，不夹带其他暂存文件。
- `git ls-tree -r --name-only HEAD -- deploy` — 列出当前提交里的 `deploy/` 文件，确认两个文件已经提交。

### 已发布或无法确认：单独补一笔提交

- `git add -- deploy/Dockerfile deploy/docker-compose.yml` — 把漏掉的两个部署文件加入暂存区。
- `git diff HEAD -- deploy/Dockerfile deploy/docker-compose.yml` — 比较这两个工作区文件与 `HEAD` 的差异，核对将写入提交的内容。
- `git commit --only -m "fix(deploy): 补齐部署配置文件" -- deploy/Dockerfile deploy/docker-compose.yml` — 只提交这两个文件的当前工作区内容，另建一笔补救提交。
- `git ls-tree -r --name-only HEAD -- deploy` — 列出当前提交里的 `deploy/` 文件，确认两个文件已经提交。
- `git push origin dev` — 把本地 `dev` 推向远端 `origin` 的同名分支；可能包含多笔提交。

### 检查忽略规则和跟踪状态

- `git check-ignore -v -- deploy/.env deploy/knowledge_blog.jar` — 检查这些路径是否被忽略，以及命中了哪条规则。
- `git ls-files -- deploy/.env` — 检查 `deploy/.env` 是否已被 Git 跟踪。

---

## 7. 发布标签

- `git tag v1.0.0 <提交哈希>` — 在指定提交上创建本地版本标签 `v1.0.0`。
- `git push origin v1.0.0` — 把这个标签推送到 `origin`。

---
