const id = input;
const steps = [];
const indices = n => Array.from({length:n},(_,i)=>i);
const value = x => x === Infinity ? "∞" : x ?? "·";
let title, data, rows, cols, answer, finalCode;
function grid(read, write, done) {
    const cell = (text, type) => `<span class="${type}">${value(text)}</span>`;
    let html = `<div class="aw-grid" style="grid-template-columns:44px repeat(${cols.length},minmax(22px,1fr))">`;
    html += cell("", "axis") + cols.map(x=>cell(x,"axis")).join("");
    data.forEach((row,r)=>{
        html += cell(rows[r],"axis");
        row.forEach((x,c)=>{
            const type = write && write[0]===r && write[1]===c ? (done?"final":"write") :
                read.some(([a,b])=>a===r && b===c) ? "read" : x==null?"":"past";
            html += cell(x,type);
        });
    });
    return html + '</div><div class="aw-key"><b style="color:var(--blue)">读入</b>　<b style="color:var(--gold)">写入</b>　· 尚未计算</div>';
}
function save(phase,msg,code,vars,read=[],write=null) {
    steps.push({phase,msg,code,vars,scene:grid(read,write,phase==="结果")});
}
const pair = (r,c) => [r,c];
if (id===198 || id===213) {
    const ring = id===213, nums = ring ? [4,1,2,7] : [2,7,9,3,1];
    const n = nums.length;
    title = ring ? "首尾相邻 · 两个区间" : "相邻两间只能选一间";
    rows = ring ? ["nums","不选尾","不选首"] : ["nums","dp"];
    cols = indices(n);
    data = [nums,Array(n).fill(null)];
    if (ring) data.push(Array(n).fill(null));
    function rob(lo,hi,row) {
        const dp = data[row];
        const vars = "区间 ["+lo+", "+hi+"]";
        dp[lo] = nums[lo];
        dp[lo+1] = Math.max(nums[lo],nums[lo+1]);
        save("起点","第一间直接取值，前两间只能选金额较大的一间。",lo?"dp[2] = max(nums[2], nums[1]);":"dp[1] = max(nums[0], nums[1]);",vars,[[0,lo],[0,lo+1]],[row,lo+1]);
        for(let i=lo+2;i<=hi;i++){
            const skip=dp[i-1], take=dp[i-2]+nums[i];
            dp[i]=Math.max(skip,take);
            save("比较",`不选得 ${skip}，选这一间得 ${dp[i-2]} + ${nums[i]} = ${take}，取 ${dp[i]}。`,
                "dp[i] = max(dp[i-1], dp[i-2] + nums[i]);",vars+"    i = "+i+(ring?"":`    first = ${dp[i-2]}    second = ${skip}（更新前）`),
                [[row,i-1],[row,i-2],[0,i]],[row,i]);
        }
        return dp[hi];
    }
    const a=rob(0,ring?n-2:n-1,1);
    const b=ring?rob(1,n-1,2):0;
    answer = Math.max(a,b);
    save("结果",ring?`两个区间分别能取 ${a} 和 ${b}，最终取 ${answer}。`:"最后一格已经考虑了所有房子，答案是 "+answer+"。",
        ring?"return max(ans_0, ans_1);":"return dp[n-1];",ring?`ans_0 = ${a}    ans_1 = ${b}`:"dp[n-1] = "+a,[],b>a?[2,n-1]:[1,ring?n-2:n-1]);
} else if ([70,3693,2466].includes(id)) {
    const cost=id===3693, strings=id===2466, n=cost?4:5;
    const dp=Array(n+1).fill(null), costs=[1,2,3,4];
    title=cost?"跳 1、2、3 级 · 最小成本":strings?"长度 3 到 5 · 累加方案数":"每次走 1 或 2 阶";
    cols=indices(n+1);
    rows=cost?["dp","成本"]:["dp"];
    data=cost?[dp,["—",...costs]]:[dp];
    dp[0]=cost?0:1;
    const info=strings?"zero = 1    one = 2    low = 3    high = 5":"n = "+n;
    save("起点",cost?"从第 0 阶出发，不付成本。":strings?"长度为 0 时，空串是一种方案。":"停在原地算一种走法。",cost?"dp[0] = 0;":"dp[0] = 1;",info,[],[0,0]);
    let ans=0;
    for(let i=1;i<=n;i++){
        const refs=[1,2,3].filter(k=>k<=i && (cost||k<3));
        const terms=refs.map(k=>dp[i-k]+(cost?k*k:0));
        dp[i]=cost?costs[i-1]+Math.min(...terms):terms.reduce((a,b)=>a+b);
        const msg=cost?`落在第 ${i} 阶，付 ${costs[i-1]}，再加最小的前驱成本 ${Math.min(...terms)}，共 ${dp[i]}。`:
            `${strings?"长度":"阶数"}为 ${i}，从 ${refs.map(k=>i-k).join("、")} 转移，得到 ${dp[i]} 种方案。`;
        const code=cost?["","dp[1] = dp[0] + costs[0] + 1;","dp[2] = min(dp[1]+costs[1]+1, dp[0]+costs[1]+4);"][i] || "dp[i] = costs[i-1] + min({dp[i-1]+1, dp[i-2]+4, dp[i-3]+9});":
            strings?(i===1?"dp[i] ← dp[i-zero]":"dp[i] ← (dp[i-zero] + dp[i-one]) mod 1 000 000 007"):i===1?"dp[1] = 1;":"dp[i] = dp[i-1] + dp[i-2];";
        save("转移",msg,code,cost?`i = ${i}    前驱加跳跃代价 = [${terms.join(", ")}]`: info+"    i = "+i,refs.map(k=>[0,i-k]).concat(cost?[[1,i]]:[]),[0,i]);
        if(strings&&i>=3){
            ans+=dp[i];
            save("累加",`长度 ${i} 在区间内，加上这 ${dp[i]} 种，累计 ${ans} 种。`,"ans ← (ans + dp[i]) mod 1 000 000 007","ans = "+ans,[[0,i]]);
        }
    }
    answer=strings?ans:dp[n];
    save("结果",strings?"三个长度合计 3 + 5 + 8 = 16 种。":cost?"沿 0 → 1 → 2 → 4，最小成本为 13。":"走到第 5 阶共有 8 种方案。",strings?"return ans;":"return dp[n];",info,strings?[[0,3],[0,4],[0,5]]:[],strings?null:[0,n]);
} else {
    const edit=id===72, lcs=id===1143, path=id===64, bag=id===494;
    const g=[[1,3,1],[1,5,1],[4,2,1]], items=bag?[1,1,2,2]:[1,2,5];
    const m=edit||lcs?5:path?3:items.length, n=bag?2:id===322?5:3;
    title=edit?"编辑距离 · abcde → ace":lcs?"公共子序列 · abcde 和 ace":path?"最小路径和 · 右移或下移":bag?"目标和 2 · 容量 2":"凑出 5 元 · 最少硬币数";
    rows=edit||lcs?["空",..."abcde"]:path?["边界","行 0","行 1","行 2"]:["空",...items.map(x=>(bag?"取到 ":"币 ")+x)];
    cols=edit||lcs?["空",..."ace"]:path?["边界",0,1,2]:indices(n+1);
    data=indices(m+1).map(()=>Array(n+1).fill(null));
    for(let j=0;j<=n;j++) data[0][j]=edit?j:path?(j===1?0:Infinity):bag?Number(j===0):id===322&&j?Infinity:0;
    for(let i=1;i<=m;i++) if(path||edit||lcs)data[i][0]=path?(i===1?0:Infinity):edit?i:0;
    const start=path?"起点上方和左方补 0，其他边界为 ∞。":edit?"从空串变成前 j 个字符要插入 j 次，反向同理。":lcs?"只要有一个串为空，公共子序列长度就为 0。":bag?"用 0 件物品凑 0，只有空集一种。":"没有硬币时只能凑出 0，∞ 表示暂时凑不出。";
    save("初始化",start,path?"dp[0][1] = dp[1][0] = 0;":edit?"dp[i][0] = i;  dp[0][j] = j;":lcs?"dp[0][j] = dp[i][0] = 0;":bag?"memo[0][0] = 1;":"memo[0][0] = 0;",path?"grid = [[1,3,1], [1,5,1], [4,2,1]]":bag?"nums = [1,1,2,2]    capacity = (6 − 2) / 2 = 2":id===322?"coins = [1,2,5]    amount = 5":"行看 abcde，列看 ace");
    for(let r=1;r<=m;r++) for(let c=(bag||id===322?0:1);c<=n;c++){
        const i=r-1,j=c-1,up=data[i][c],left=data[r][j],diag=data[i][j];
        let msg, code, deps, vars;
        if(lcs||edit){
            const a="abcde"[i], b="ace"[j];
            vars=`i = ${i}    j = ${j}    比较 ${a} 和 ${b}`;
            if(a===b){
                deps=[[i,j]];data[r][c]=diag+(lcs?1:0);
                msg=lcs?`字符相同，左上角 ${diag} 加 1。`:`字符相同，不需要操作，继承左上角的 ${diag}。`;
                code=lcs?"dp[i+1][j+1] = dp[i][j] + 1;":"dp[i+1][j+1] = dp[i][j];";
            } else {
                deps=[[r,j],[i,c]];if(edit)deps.push([i,j]);
                data[r][c]=edit?1+Math.min(up,left,diag):Math.max(up,left);
                msg=edit?`插入、删除、替换分别花 ${left+1}、${up+1}、${diag+1} 步，取最小值。`:`两个末尾字符不同，分别去掉一个，保留 ${up} 和 ${left} 中较大的值。`;
                code=edit?"dp[i+1][j+1] = min({dp[i+1][j], dp[i][j+1], dp[i][j]}) + 1;":"dp[i+1][j+1] = max(dp[i][j+1], dp[i+1][j]);";
            }
        } else if(path){
            deps=[[r,j],[i,c]];data[r][c]=Math.min(left,up)+g[i][j];
            vars=`grid[${i}][${j}] = ${g[i][j]}    dp[${r}][${c}] = ${data[r][c]}`;
            msg=`从左、上两格中取较小的代价，再加当前格。min(${value(left)}, ${value(up)}) + ${g[i][j]} = ${data[r][c]}。`;
            code="dp[i+1][j+1] = min(dp[i+1][j], dp[i][j+1]) + grid[i][j];";
        } else {
            const x=items[i], rest=c-x, prev=bag?i:r;
            deps=[[i,c]];
            vars = `i = ${i}    ${bag?"nums":"coins"}[i] = ${x}    ${bag?"currCap":"currAm"} = ${c}`;
            if(rest<0){
                data[r][c]=up;msg=`${c} 小于 ${x}，只能沿用上一行。`;
                code=bag?"memo[i+1][currCap] = memo[i][currCap];":"memo[i+1][currAm] = memo[i][currAm];";
            } else {
                const take=data[prev][rest];
                deps.push([prev,rest]);
                data[r][c]=bag?up+take:Math.min(up,take+1);
                msg=bag?`不选有 ${up} 种，选一次再从上一行凑 ${rest} 有 ${take} 种，共 ${up+take} 种。`:`可以重复用 ${x} 元，读本行金额 ${rest}。比较 ${value(up)} 和 ${value(take)} + 1。`;
                code=bag?"memo[i+1][currCap] = memo[i][currCap] + memo[i][currCap-nums[i]];":"memo[i+1][currAm] = min(memo[i][currAm], memo[i+1][currAm-coins[i]] + 1);";
            }
        }
        save("转移",msg,code,vars,deps,pair(r,c));
    }
    answer=data[m][n];
    finalCode=bag?"return memo[n][capacity];":id===322?"return ans != INT_MAX/2 ? ans : -1;":"return dp[m][n];";
    save("结果",lcs?"最长公共子序列是 ace，长度为 3。":edit?"删除 b 和 d，最少 2 次操作。":path?"沿 1 → 3 → 1 → 1 → 1，最小路径和为 7。":bag?"选两个 1，或单独选任意一个 2，共 3 种。":"使用一枚 5 元硬币就足够。",finalCode,(bag||id===322?"memo":"dp")+`[${m}][${n}] = ${answer}`,[],[m,n]);
    if (bag) {
        // 与笔记中的两行滚动数组对照，保留同一组输入，只改变存储位置。
        data=[[1,0,0],[null,null,null]];
        rows=["行 0","行 1"];
        save("滚动数组","刚才的每一行只读上一行。现在复用两行，观察写入位置交替变化。","memo[0][0] = 1;","nums = [1,1,2,2]    capacity = 2");
        for (let i=0;i<m;i++) {
            const from=i%2,to=(i+1)%2;
            for(let currCap=0;currCap<=n;currCap++){
                const rest=currCap-items[i],deps=[[from,currCap]];
                const skip=data[from][currCap],take=rest<0?0:data[from][rest];
                data[to][currCap]=skip+take;
                if(rest>=0)deps.push([from,rest]);
                save("复用",`读第 ${from} 行，覆盖第 ${to} 行。${rest<0?"容量不足，直接继承 "+skip+"。":skip+" + "+take+" = "+(skip+take)+"。"}`,
                    rest<0?"memo[(i+1)%2][currCap] = memo[i%2][currCap];":"memo[(i+1)%2][currCap] = memo[i%2][currCap] + memo[i%2][currCap-nums[i]];",
                    `i = ${i}    nums[i] = ${items[i]}    currCap = ${currCap}`,deps,[to,currCap]);
            }
        }
        if(data[m%2][n]!==answer)throw Error("两种递推结果不一致");
        save("结果","4 件物品处理完毕，答案在第 0 行，和二维表相同。","return memo[n%2][capacity];","memo[0][2] = "+answer,[],[m%2,n]);
    }
}
await dv.view("images1/演示资源/步骤播放器", {title,steps});
