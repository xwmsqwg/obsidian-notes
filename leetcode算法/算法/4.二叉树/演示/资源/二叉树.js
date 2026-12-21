const steps = [];
const id = input;
let tree = {4:[2,6],2:[1,3],6:[5,7]}, root=4, title, result;
if (id==="111上" || id==="111下" || id===112 || id===105 || id===102 || id===513) {
    root=3; tree={3:[9,20],20:[15,7]};
}
if(id===110) tree={4:[2,null],2:[1,3]};
if(id===98) tree={4:[2,6],6:[3,7]};
const pos = new Map();
function place(n,x,y,dx) {
    if(n==null)return;
    pos.set(n,[x,y]);
    const [a,b]=tree[n]||[];
    place(a,x-dx,y+68,dx/2);
    place(b,x+dx,y+68,dx/2);
}
place(root,136,26,66);
const marks = new Map(), built = new Set(), stack=[];
const fmt=a=>"["+a.join(", ")+"]";
function draw(node,side,items,focus) {
    let edges="",circles="";
    const visible=n=>id!==105||built.has(n);
    for(const [n,[x,y]] of pos) {
        if(!visible(n))continue;
        for(const child of tree[n]||[]){
            if(child==null||!visible(child))continue;
            const [a,b]=pos.get(child);
            edges+=`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="var(--dim)" stroke-width="1.6"/>`;
        }
        const color=n===node?"var(--blue)":marks.has(n)?"var(--green)":stack.includes(n)?"var(--gold)":"var(--dim)";
        circles+=`<g class="${n===node?"current":""}"><circle cx="${x}" cy="${y}" r="15" stroke="${color}" stroke-width="2" fill="${n===node?color:"var(--paper)"}"/><text x="${x}" y="${y+5}" fill="${n===node?"var(--paper)":"var(--fg)"}" font-size="15">${n}</text></g>`;
        if(marks.has(n))circles+=`<text x="${x}" y="${y+30}" fill="var(--green)" font-size="12">${marks.get(n)}</text>`;
    }
    const frames=items.map((t,i)=>`<div class="aw-entry ${i===focus?"current":""}">${t}</div>`).join("");
    return `<div class="aw-pair"><svg viewBox="0 0 272 204" role="img" aria-label="当前节点 ${node??'空'}">${edges+circles}</svg><div><div class="aw-key">${side}</div>${frames||'<div class="aw-key">空</div>'}</div></div>`;
}
function save(n,phase,msg,code,vars,side="调用栈 · 下方为栈顶",items=stack.map(x=>"dfs("+x+")"),focus=items.length-1) {
    steps.push({phase,msg,code,vars,scene:draw(n,side,items,focus)});
}
if (id===102 || id===513) {
    const first = id===513;
    title=first?"每层第一个节点":"每轮只处理一层";
    const q=[root], ans=[];
    let leftmost=root;
    while(q.length){
        const size=q.length, level=[];
        const capture=(node,phase,msg,line)=>save(node,phase,msg,line,
            `size = ${size}    ${first?"ans = "+leftmost:"level = "+fmt(level)}`,"队列 · 上方为队首",q.map(String),0);
        capture(q[0],"分层",`本层共有 ${size} 个节点，新入队的孩子留到下一轮。`,"int size = q.size();");
        if(first){
            leftmost=q[0];
            capture(leftmost,"取队首",`从左到右入队，所以本层最左边是 ${leftmost}。`,"ans = q.front()->val;");
        }
        for(let i=0;i<size;i++) {
            const n=q.shift();
            if(!first)level.push(n);
            capture(n,"出队",`取出 ${n}，本层还剩 ${size-1-i} 个节点。`,first?"q.pop();":"level.push_back(currNode->val);");
            (tree[n]||[]).forEach((child,j)=>{
                if(child==null)return;
                q.push(child);
                capture(child,"入队",`把 ${n} 的${j?"右":"左"}孩子 ${child} 加到队尾。`,j?"q.push(currNode->right);":"q.push(currNode->left);");
            });
            marks.set(n,"✓");
        }
        if(!first){
            ans.push(fmt(level));
            capture(null,"保存","本层处理完，保存 "+fmt(level)+"。","ans.push_back(level);");
        }
    }
    result=first?leftmost:fmt(ans);
    save(null,"结果",first?"最后记录的队首是最底层最左边的节点。":"队列为空，所有层都已保存。","return ans;","ans = "+result,first?"各层最左节点":"从上到下",first?["3","9","15"]:ans);
} else if(id===230) {
    title="中序遍历 · 第 3 小";
    let n=root,k=3;
    const capture=(v,phase,msg,line)=>save(v,phase,msg,line,`k = ${k}    已访问 ${fmt([...marks.keys()])}`,"st · 下方为栈顶",stack.map(String));
    while(n!=null||stack.length){
        while(n!=null){
            stack.push(n);
            capture(n,"压栈","先存下当前节点，沿左分支继续找更小的值。","st.push(currNode);");
            n=tree[n]?.[0];
        }
        n=stack.pop();
        marks.set(n,"第"+(4-k));
        k--;
        capture(n,"访问",`弹出 ${n} 才算访问，k 减 1 后为 ${k}。`,"k -= 1;");
        if(k===0){
            result=n;
            capture(n,"结果","找到第 3 小的数，剩余节点不用遍历。","return currNode->val;");
            break;
        }
        const right=tree[n]?.[1];
        capture(n,"转右",right?"右子树里还有更大的值。":"这里没有右孩子，回到栈顶。","currNode = currNode->right;");
        n=right;
    }
} else if(id===235) {
    title="搜索树 · 找 1 和 3 的公共祖先";
    let n=root;
    save(n,'起点','树中左侧的值较小，右侧的值较大。先看 1 和 3 是否都在根的同一侧。','TreeNode* currNode = root;','p = 1    q = 3    currNode = 4','待比较的节点',['4']);
    while(n){
        stack.push(n);
        const dir=3<n?0:1>n?1:-1;
        save(n,dir<0?"结果":"比较",dir<0?`1 和 3 分居 ${n} 两侧，返回 ${n}。`:`两个目标都小于 ${n}，只走左子树。`,
            dir<0?"return currNode;":"currNode = currNode->left;",`p = 1    q = 3    currNode = ${n}`,"访问顺序",stack.map(String));
        if(dir<0){result=n;break;}
        n=tree[n][dir];
    }
} else if(id===105) {
    title="前序定根 · 中序分左右";
    const pre=[3,9,20,15,7], midOrder=[9,3,15,20,7];
    function build(preStart,inStart,size){
        if(!size)return null;
        const val=pre[preStart],mid=midOrder.indexOf(val),leftSize=mid-inStart;
        stack.push(val);
        const vars=`前序 ${fmt(pre.slice(preStart,preStart+size))}    中序 ${fmt(midOrder.slice(inStart,inStart+size))}\npreStart = ${preStart}    inStart = ${inStart}    size = ${size}`;
        built.add(val);
        save(val,"取根",`当前前序区间从 ${val} 开始，它是这一段的根。`,"int val = preorder[preStart];",vars);
        save(val,"分段",`中序下标 ${mid} 减去起点 ${inStart}，左边有 ${leftSize} 个节点，右边有 ${size-leftSize-1} 个。`,"int leftSize = mid - inStart;",vars);
        build(preStart+1,inStart,leftSize);
        if(size-leftSize-1)save(val,"右子树",`跳过根和左边的 ${leftSize} 个节点，前序起点变成 ${preStart+leftSize+1}。`,"currNode->right = dfs(preorder, index, preStart + 1 + leftSize, mid + 1, size - 1 - leftSize);",vars);
        build(preStart+1+leftSize,mid+1,size-leftSize-1);
        marks.set(val,"✓");
        save(val,"返回","左右孩子都已确定，把这个节点交给上一层。","return currNode;",vars);
        stack.pop();
        return val;
    }
    result=build(0,0,pre.length);
} else {
    const top=id==="111上", bottom=id==="111下", balance=id===110, sum=id===112, search=id===98;
    title=top?"从根往下 · 记录最浅的叶子":bottom?"从叶子往上 · 返回最小深度":balance?"平衡判断 · 用 −1 表示失衡":sum?"路径总和 · 目标 30":search?"严格区间 · 检查所有祖先":"普通树 · 找 1 和 3 的公共祖先";
    let ans=Infinity,flag=0;
    function dfs(n,acc=0,low=-Infinity,high=Infinity) {
        if(n==null)return search?true:top||sum||id===236?null:0;
        stack.push(n);
        const [a,b]=tree[n]||[null,null];
        const leaf=a==null&&b==null;
        const path=stack.join(" → ");
        const ret=(v,why,code,vars)=>{
            marks.set(n,top?"深"+acc:sum?String(acc):v===null?"∅":typeof v==="boolean"?(v?"✓":"×"):String(v));
            save(n,"返回",why,code,vars);
            stack.pop();
            return v;
        };
        if(top||sum){
            acc+=top?1:n;
            const vars=()=>sum?`currSum = ${acc}   targetSum = 30   flag = ${flag}`:`depth = ${acc}    ans = ${ans===Infinity?"∞":ans}`;
            save(n,"进入",`当前路径 ${path}。${leaf?"到达叶子，可以检查答案。":"还有孩子，继续往下走。"}`,top?"depth += 1;":"currSum += currNode->val;",vars());
            if(leaf){
                if(top)ans=Math.min(ans,acc);
                if(sum&&acc===30)flag=1;
                return ret(null,top?`把深度 ${acc} 和已知最小值比较，保留 ${ans}。`:flag?"路径和等于 30，设 flag 为 1。":"路径和不等于 30，返回上一层。",top?"ans = min(ans, depth);":flag?"flag = 1;":"return;",vars());
            }
            dfs(a,acc);
            if(b!=null){
                save(n,"回到父层",flag?"已找到答案，右侧调用会直接返回。":`当前层仍保留 ${acc}，用这个值继续走右边。`,top?"dfs(currNode->right, depth, ans);":"dfs(currNode->right, currSum, targetSum, flag);",vars());
                if(!flag)dfs(b,acc);
            }
            marks.set(n,top?"深"+acc:String(acc));
            stack.pop();
            return;
        }
        if(search){
            const vars=`low = ${low===-Infinity?"LLONG_MIN":low}    high = ${high===Infinity?"LLONG_MAX":high}`;
            if(n<=low||n>=high)return ret(false,`${n} 虽然小于父节点 6，却没超过根节点 4 给出的下界。`,"return false;",vars);
            save(n,"检查",`${n} 在允许的开区间内，继续把限制传给孩子。`,"if (currNode->val <= low || currNode->val >= high)",vars);
            const ok=dfs(a,0,low,n)&&dfs(b,0,n,high);
            return ret(ok,ok?"两边都合法。":"子树返回 false，当前子树也不合法。","return dfs(currNode->left, low, currNode->val) && dfs(currNode->right, currNode->val, high);",vars);
        }
        const lca=id===236;
        if(lca&&(n===1||n===3))return ret(n,"遇到目标节点，直接把它交给父层。","return currNode;","p = 1    q = 3");
        save(n,"递",leaf?"叶子的左右孩子都为空。":"先处理左边，当前层等待结果。",lca?"TreeNode* left = dfs(currNode->left, p, q);":"int leftDepth = dfs(currNode->left);",lca?"p = 1    q = 3":"currNode = "+n);
        const left=dfs(a);
        save(n,"递","记住左边返回的 "+(left??"空指针")+"，继续计算右边。",lca?"TreeNode* right = dfs(currNode->right, p, q);":"int rightDepth = dfs(currNode->right);",lca?"left = "+(left??"nullptr"):"leftDepth = "+left);
        const right=dfs(b);
        if(lca){
            const both=left&&right;
            const val=both?n:left??right;
            return ret(val,both?"两个目标分居两边，当前节点就是最近公共祖先。":val?"沿有结果的一侧向上传。":"两边都没找到目标。",both?"return currNode;":"return left != nullptr ? left : right;",`left = ${left??"nullptr"}    right = ${right??"nullptr"}`);
        }
        const vars=`leftDepth = ${left}    rightDepth = ${right}`;
        if(balance&&(left===-1||right===-1||Math.abs(left-right)>1))return ret(-1,"左右高度差大于 1，返回 −1 标记失衡。","return -1;",vars);
        if(bottom&&(!left||!right))return ret(left+right+1,leaf?"叶子自身算一层，返回 1。":"空孩子不能作为路径终点，只能走非空的一边。","return leftDepth + rightDepth + 1;",vars);
        const height=(bottom?Math.min:Math.max)(left,right)+1;
        return ret(height,`取${bottom?"较小的深度":"较大的高度"}再加上当前层，返回 ${height}。`,bottom?"return min(leftDepth, rightDepth) + 1;":"return max(leftDepth, rightDepth) + 1;",vars);
    }
    const returned=dfs(root);
    result=top?ans:sum?!!flag:balance?returned!==-1:returned;
    save(null,"结果",top||bottom?"最短路径是 3 → 9，共 2 个节点。":sum?"3 + 20 + 7 = 30，找到一条到叶子的路径。":balance?"根返回 −1，整棵树不平衡。":search?"节点 3 违反祖先约束。":"最近公共祖先是节点 2。",top?"return ans;":sum?"return flag;":balance?"return dfs(root) != -1;":search?"return dfs(root, LLONG_MIN, LLONG_MAX);":id===236?"return dfs(root, p, q);":"return dfs(root);","结果 = "+result,"调用栈已清空",[]);
}
await dv.view("images1/演示资源/步骤播放器",{title,steps});
