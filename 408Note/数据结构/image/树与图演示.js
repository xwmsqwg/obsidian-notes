// 每帧保存一个独立快照，回退不会重新执行算法。
const mode = input;
const tree = mode === "thread";
const dag = mode === "topo" || mode === "critical";
const walk = mode === "dfs" || mode === "bfs";
const vertices = [..."ABCDEF"];
const edges = (dag ? "AB3 AC2 BD2 BE3 CE2 DF4 EF2" :
    walk ? "AB AC BD BE CE DF EF" : "AB4 AC3 BC2 BD5 CD7 CE6 DE1 DF8 EF4")
    .split(" ").map(s => [s[0], s[1], Number(s[2] || 1)]);
const idx = v => vertices.indexOf(v);
const edgeName = (a,b) => a < b ? a+b : b+a;
const around = u => edges.flatMap(([a,b,w]) => a===u ? [[b,w]] : !dag && b===u ? [[a,w]] : []);
const blank = () => Array(6).fill("–");
const format = value => value === Infinity ? "∞" : String(value);
const frames = [];
let code, legend = "粗线为已选边，橙色为本轮，虚线为跳过";
let state = {done:[], chosen:[], focus:"", hot:[], rows:[], mark:[], note:"", skip:false};
function frame(line, text, patch = {})
{
    Object.assign(state, {hot:[], mark:[], skip:false}, patch);
    frames.push(structuredClone({...state, line, text}));
}

if (tree)
{
    code = ["中序进入 currNode", "若左孩子为空，左线索指向 prevNode",
        "若前驱的右孩子为空，补上右线索", "prevNode ← currNode", "末结点的右线索指向 NULL"];
    legend = "实线为孩子，蓝虚线指前驱，橙虚线指后继";
    const order = "HDIBJEAFCG";
    const links = [];
    let prev = "∅";
    const seen = [];
    const info = u => "prevNode = "+prev+"    currNode = "+u+"    已访问 "+(seen.join(" ") || "∅");
    frame(0,"从 A 一直沿左孩子走到 H。这里采用不带头结点的写法。",{links,note:info("H"),focus:"H"});
    for (const u of order)
    {
        const left = "HIJFG".includes(u);
        const right = "HIJEFG".includes(prev);
        frame(1, left ? u+" 没有左孩子，左线索指向 "+prev+"。" : u+" 有左孩子，保留原来的孩子边。",
            {note:info(u),focus:u,links:left ? [...links, u+prev] : links});
        if (left) { links.push(u+prev); }
        if (right) { links.push(prev+u); }
        frame(2, prev==="∅" ? "首结点没有前驱，跳过这一步。" :
            right ? "现在才知道 "+prev+" 的后继是 "+u+"，补上右线索。" : prev+" 的右指针已指向孩子，保持不变。",
            {links});
        prev = u;
        seen.push(u);
        frame(3, u==="G"?"记录末结点 G，准备处理右线索。":"记录刚刚访问的 "+u+"，下一次访问时用它作前驱。",{note:info(u),done:seen});
    }
    links.push("G∅");
    frame(4,"G 是最后一个结点。线索化结束，沿后继即可完成中序遍历。",{links,note:"中序    "+seen.join(" ")});
}
else if (walk)
{
    const bfs = mode === "bfs";
    const pending = [], seen = new Set(), output = [], chosen = [];
    const dist = blank(), prev = blank();
    code = bfs ? ["标记 A，距离置 0，A 入队","u ← 队首出队，输出 u","发现未标记的 v，记录距离和前驱","标记 v 并入队，直到队列为空"] :
        ["访问 u，标记并压栈","按顺序找未访问的邻接点 v","递归进入 v","邻接点全部检查完，返回上一层"];
    legend = "粗线是首次发现顶点的树边";
    function snap(line,u,text,hot=[])
    {
        frame(line,text,{focus:u,hot,done:[...seen],chosen,
            rows:bfs?[["距离",...dist],["前驱",...prev]]:[],
            note:(bfs?"队首 → 队尾":"栈底 → 栈顶")+"   "+(pending.join(" ")||"空")+"     输出   "+(output.join(" ")||"∅")});
    }
    if (bfs)
    {
        pending.push("A"); seen.add("A"); dist[0]=0;
        snap(0,"A","起点入队并标记。");
        while (pending.length)
        {
            const u=pending.shift();
            output.push(u);
            snap(1,u,u+" 出队，扫描它的邻接点。");
            for (const [v] of around(u))
            {
                if (seen.has(v)) { continue; }
                dist[idx(v)]=dist[idx(u)]+1;
                prev[idx(v)]=u;
                chosen.push(edgeName(u,v));
                snap(2,v,"从 "+u+" 第一次发现 "+v+"，距离为 "+dist[idx(v)]+"。",[edgeName(u,v)]);
                pending.push(v); seen.add(v);
                snap(3,v,v+" 入队并标记，之后不会重复入队。");
            }
        }
    }
    else
    {
        function dfs(u)
        {
            pending.push(u); seen.add(u); output.push(u);
            snap(0,u,"访问 "+u+"，先沿一条路向深处走。");
            for (const [v] of around(u))
            {
                if (seen.has(v)) { continue; }
                snap(1,u,v+" 尚未访问，准备从 "+u+" 进入 "+v+"。",[edgeName(u,v)]);
                chosen.push(edgeName(u,v));
                snap(2,v,"沿树边 "+u+"–"+v+" 递归。",[edgeName(u,v)]);
                dfs(v);
            }
            pending.pop();
            snap(3,u,pending.length ? u+" 扫描完毕，回到 "+pending.at(-1)+"。" : "栈已空，遍历结束。");
        }
        dfs("A");
    }
}
else if (mode === "prim" || mode === "dijkstra")
{
    const prim = mode==="prim";
    const key = prim ? "接入" : "距离";
    const d=vertices.map((_,i)=>i?Infinity:0), prev=blank(), done=[], chosen=[];
    let total=0;
    code=["起点代价置 0，其余为 ∞",prim?"选择接入代价最小的树外顶点 u":"确定 dist 最小的未确定顶点 u",
        prim?"候选值 ← w(u,v)":"候选值 ← dist[u] + w(u,v)",
        prim?"若更小，更新 lowCost[v] 和 parent[v]":"若更小，更新 dist[v] 和 prev[v]"];
    const parentLabel=prim?"双亲":"前驱";
    function snap(line,u,text,patch={})
    {
        frame(line,text,{focus:u,chosen,done,rows:[[key,...d],[parentLabel,...prev]],
            note:(prim?"入树":"确定")+"顺序   "+(done.join(" ")||"∅")+(prim?"     总权值 "+total:""),...patch});
    }
    snap(0,"A","从 A 开始，各点暂时都未确定。");
    while (done.length<6)
    {
        const u=vertices.filter(v=>!done.includes(v)).sort((a,b)=>d[idx(a)]-d[idx(b)])[0];
        const i=idx(u);
        if (d[i]===Infinity) { break; }
        done.push(u);
        if (i) { chosen.push(edgeName(prev[i],u)); }
        total+=d[i];
        snap(1,u,(prim?"加入 ":"确定 ")+u+"，"+key+"值为 "+d[i]+"。",{mark:["0:"+i],hot:i?[chosen.at(-1)]:[]});
        for (const [v,w] of around(u))
        {
            if (done.includes(v)) { continue; }
            const j=idx(v), next=prim?w:d[i]+w, improve=next<d[j];
            const math=prim?"边权 "+w:d[i]+" + "+w+" = "+next;
            const hot=[edgeName(u,v)];
            snap(2,u,u+" → "+v+"，"+math+(improve?" < ":" ≥ ")+format(d[j])+(improve?"，可以改善。":"，保持原值。"),{hot,skip:!improve,mark:["0:"+j]});
            if (improve)
            {
                d[j]=next; prev[j]=u;
                snap(3,v,v+" 的"+key+"值改为 "+next+"，"+parentLabel+"改为 "+u+"。",{hot,mark:["0:"+j,"1:"+j]});
            }
        }
    }
    code.push(prim?"选满 5 条边，返回总权值":"所有可达点已确定，沿前驱还原路径");
    snap(4,"",prim?"已选 5 条边，总权值为 15。":"全部确定。到 F 的最短路为 A → C → E → F，长度 13。",
        prim?{}:{hot:["AC","CE","EF"]});
}
else if (mode==="kruskal")
{
    code=["所有边按权值升序排列","分别查找两端的集合代表","代表相同，跳过成环边","合并集合，选满 5 条边就停止"];
    const group=[...vertices], chosen=[];
    const sorted=edges.slice().sort((a,b)=>a[2]-b[2]);
    let total=0;
    function snap(line,text,hot=[],skip=false)
    {
        const groups=[...new Set(group)].map(g=>vertices.filter(v=>group[idx(v)]===g).join("")).join(" | ");
        frame(line,text,{chosen,hot,skip,done:[...new Set(chosen.join(""))],
            rows:[["集合",...group]],note:"分组   "+groups+"     总权值 "+total});
    }
    snap(0,sorted.map(([a,b,w])=>a+b+"("+w+")").join("  "));
    for (const [a,b,w] of sorted)
    {
        const x=group[idx(a)], y=group[idx(b)];
        snap(1,"检查 "+a+b+"，权值为 "+w+"。两端代表为 "+x+" 和 "+y+"。",[a+b]);
        if (x===y)
        {
            snap(2,a+" 与 "+b+" 已经连通，加入这条边会成环。",[a+b],true);
            continue;
        }
        const size = z=>group.filter(g=>g===z).length;
        const keep=size(x)>=size(y)?x:y;
        for (let j=0;j<6;++j)
        {
            if (group[j]===x || group[j]===y) { group[j]=keep; }
        }
        chosen.push(a+b); total+=w;
        snap(3,"选入 "+a+b+"，合并两组。已有 "+chosen.length+" 条边。",[a+b]);
        if (chosen.length===5) { break; }
    }
}
else if (mode==="floyd")
{
    code=["初始化直接距离，对角为 0","依次允许 k 作为中转","若 D[i][k] + D[k][j] 更小，更新 D[i][j]"];
    legend="双圈为当前中转点，底色标出本轮变小的距离";
    const d=vertices.map((u,i)=>vertices.map((v,j)=>i===j?0:Infinity));
    for (const [a,b,w] of edges) { d[idx(a)][idx(b)]=d[idx(b)][idx(a)]=w; }
    const matrix=()=>d.map((row,i)=>[vertices[i],...row]);
    frame(0,"初始矩阵只记录直接边。",{rows:matrix(),note:"允许中转   ∅"});
    for (let k=0;k<6;++k)
    {
        const mark=[], changes=[];
        for (let i=0;i<6;++i)
        {
            for (let j=0;j<6;++j)
            {
                const via=d[i][k]+d[k][j];
                if (via<d[i][j])
                {
                    if (i<j) { changes.push(vertices[i]+vertices[j]+" "+format(d[i][j])+"→"+via); }
                    d[i][j]=via;
                    mark.push(i+":"+j);
                }
            }
        }
        frame(mark.length?2:1,"经 "+vertices[k]+" 中转，"+(changes.length?changes.join("，")+"。反向距离同步更新。":"没有更短的走法。"),
            {rows:matrix(),mark,focus:vertices[k],note:"允许中转   "+vertices.slice(0,k+1).join(" ")});
    }
}
else if (mode==="topo")
{
    code=["统计入度，把零入度点入队","取出队首 u，加入拓扑序","删除 u 的出边，终点入度减 1","入度降为 0 的顶点入队","输出数等于顶点数，排序成功"];
    legend="虚线为已删除的弧，双圈为当前顶点";
    const degree=vertices.map(v=>edges.filter(e=>e[1]===v).length);
    const queue=vertices.filter(v=>!degree[idx(v)]), order=[], removed=[];
    function snap(line,u,text,hot=[],mark=[])
    {
        frame(line,text,{focus:u,done:order,removed,hot,mark,rows:[["入度",...degree]],
            note:"队列   "+(queue.join(" ")||"空")+"     输出   "+(order.join(" ")||"∅")});
    }
    snap(0,"A","A 的入度为 0。");
    while (queue.length)
    {
        const u=queue.shift();
        order.push(u); snap(1,u,"输出 "+u+"，依次删除它的出边。");
        for (const [v] of around(u))
        {
            --degree[idx(v)];
            removed.push(u+v);
            snap(2,u,"删除 "+u+" → "+v+"，"+v+" 的入度变为 "+degree[idx(v)]+"。",[u+v],["0:"+idx(v)]);
            if (!degree[idx(v)])
            {
                queue.push(v);
                snap(3,v,v+" 的所有前驱均已输出，现在入队。");
            }
        }
    }
    snap(4,"","6 个顶点已全部输出。B 和 C 也可以交换先后。");
}
else if (mode==="critical")
{
    code=["按拓扑序取最大值，求 ve","用汇点最早时间初始化 vl","按逆拓扑序取最小值，求 vl","计算余量 vl[v] − w(u,v) − ve[u]","选出余量为 0 的关键活动"];
    legend="双圈为本轮事件，末帧粗线连成关键路径";
    const ve=blank(), vl=blank(), chosen=[];
    const rows=()=>[["ve",...ve],["vl",...vl]];
    for (const u of vertices)
    {
        const ins=edges.filter(e=>e[1]===u);
        const times=ins.map(([a,b,w])=>ve[idx(a)]+w);
        ve[idx(u)]=Math.max(0,...times);
        frame(0,u+" 的最早时间"+(times.length?"取 "+times.join("、")+" 中最大值 "+ve[idx(u)]+"。":"为 0。"),
            {rows:rows(),hot:ins.map(([a,b])=>a+b),focus:u,mark:["0:"+idx(u)],note:"顺推   A → F"});
    }
    vl.fill(ve[5]);
    frame(1,"工期为 "+ve[5]+"，用它作为所有事件最迟时间的初始上界。",{focus:"F",rows:rows(),note:"汇点   F"});
    for (const u of [...vertices].reverse().slice(1))
    {
        const outs=around(u);
        const times=outs.map(([v,w])=>vl[idx(v)]-w);
        vl[idx(u)]=Math.min(...times);
        frame(2,u+" 的最迟时间取 "+times.join("、")+" 中最小值 "+vl[idx(u)]+"。",
            {focus:u,rows:rows(),mark:["1:"+idx(u)],hot:outs.map(([v])=>u+v),note:"逆推   F → A"});
    }
    for (const [a,b,w] of edges)
    {
        const slack=vl[idx(b)]-w-ve[idx(a)];
        if (!slack) { chosen.push(a+b); }
        frame(3,a+b+" 的余量为 "+vl[idx(b)]+" − "+w+" − "+ve[idx(a)]+" = "+slack+(slack?"，可以推迟。":"，是关键活动。"),
            {chosen,hot:[a+b],focus:"",mark:["0:"+idx(a),"1:"+idx(b)],note:"检查活动   "+a+" → "+b});
    }
    frame(4,"关键路径 A → B → D → F，工期 3 + 2 + 4 = 9。",{note:"关键活动   "+chosen.join(" ")});
}
const box=dv.container.createDiv({cls:"tg-lesson"});
const prefix="tg"+Math.random().toString(36).slice(2);
box.innerHTML=`
<style>
.tg-lesson{--ink:var(--text-normal);--base:var(--background-primary);--wire:#74859a;--keep:#00736e;--now:#ac5400;--skip:#a03763;--prev:#2363b2;max-width:100%;margin:1.2em 0;padding:.8em 0;border-block:1px solid var(--background-modifier-border);font:inherit;line-height:1.55}
.theme-dark .tg-lesson{--keep:#65d9c9;--now:#ffbf72;--skip:#ffa0c0;--prev:#8ccaff;--wire:#94a3b8}
.tg-lesson .tg-bar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.tg-lesson button{font-size:.87em;min-height:32px;padding:4px 9px}
.tg-lesson button:focus-visible{outline:2px solid var(--now);outline-offset:3px}
.tg-lesson button:disabled{opacity:.45}
.tg-lesson .tg-count{margin-left:auto;font-variant-numeric:tabular-nums;color:var(--text-muted);font-size:.88em}
.tg-lesson svg.tg-plot{display:block;width:100%;max-width:555px;height:auto;margin:.35em auto;overflow:visible}
.tg-lesson .tg-caption{text-align:center;font-size:.84em;color:var(--text-muted);margin-bottom:.6em}
.tg-lesson .tg-matrix{display:grid;grid-template-columns:1.55fr repeat(6,1fr);font-size:.92em;font-variant-numeric:tabular-nums;max-width:540px;margin:auto}
.tg-lesson .tg-matrix span{padding:.12em 0;text-align:center;border-bottom:1px solid var(--background-modifier-border)}
.tg-lesson .tg-head{color:var(--text-muted);font-weight:600}
.tg-lesson .tg-note{font-size:.91em;white-space:pre-wrap;font-variant-numeric:tabular-nums;margin-top:.5em;color:var(--keep);font-weight:600}
.tg-lesson .tg-text{min-height:3.15em;margin:.45em 0;overflow-wrap:anywhere}
.tg-lesson .tg-code{font-family:var(--font-monospace);font-size:.87em;line-height:1.55;overflow-wrap:anywhere}
.tg-lesson .tg-code div{padding:.15em .5em;border-left:3px solid transparent;white-space:pre-wrap}
.tg-lesson .tg-active{background:color-mix(in srgb,var(--now) 13%,transparent);color:var(--now);font-weight:650}
.tg-lesson .tg-code .tg-active{border-left-color:var(--now)}
</style>
<div class="tg-bar"><button>上一步</button><button>自动播放</button><button>下一步</button><button>重置</button><span class="tg-count"></span></div>
<svg class="tg-plot" role="img" xmlns="http://www.w3.org/2000/svg"></svg>
<div class="tg-caption"></div><div class="tg-matrix"></div><div class="tg-note"></div>
<div class="tg-text" aria-live="polite"></div><div class="tg-code tg-pseudo" aria-label="算法伪代码"></div>`;
const el=selector=>box.querySelector(selector);
const plot=el("svg");
const [back,play,next,reset]=box.querySelectorAll("button");
const pos=tree?{A:[282,36],B:[143,114],C:[421,114],D:[79,202],E:[226,202],F:[351,202],G:[497,202],H:[32,288],I:[133,288],J:[222,288]}:
    {A:[44,126],B:[185,38],C:[185,214],D:[375,38],E:[375,214],F:[516,126]};
const lines=tree?"AB AC BD BE CF CG DH DI EJ".split(" ").map(ab=>[...ab]):edges;
plot.setAttribute("viewBox",tree?"0 0 560 334":"0 0 560 252");
const ink="var(--ink)", base="var(--base)", wire="var(--wire)", keep="var(--keep)", now="var(--now)";
function draw(s)
{
    const skip="var(--skip)", prev="var(--prev)";
    let svg="<defs>";
    for (const [id,color] of Object.entries({wire,keep,now,skip,prev}))
    {
        svg+=`<marker id="${prefix+id}" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" refX="10" refY="5" orient="auto" viewBox="0 0 10 10"><path d="M0 0L10 5L0 10L2.5 5Z" fill="${color}"/></marker>`;
    }
    svg+="</defs>";
    const text=(x,y,label,color,size=21)=>`<text x="${x}" y="${y}" dy=".35em" fill="${color}" text-anchor="middle" font-size="${size}" font-weight="600">${label}</text>`;
    for (const [a,b,w] of lines)
    {
        const [x,y]=pos[a], [x2,y2]=pos[b], angle=Math.atan2(y2-y,x2-x);
        const name=a+b, active=s.hot.includes(name), ok=s.chosen.includes(name), gone=s.removed?.includes(name)&&!active;
        const color=active?(s.skip?skip:now):ok?keep:wire;
        const id=active?(s.skip?"skip":"now"):ok?"keep":"wire";
        const arrow=dag?`marker-end="url(#${prefix+id})"`:"";
        svg+=`<line x1="${x}" y1="${y}" x2="${x2-22*Math.cos(angle)}" y2="${y2-22*Math.sin(angle)}" stroke="${color}" stroke-width="${active?5:ok?4:2.4}" stroke-dasharray="${gone||s.skip&&active?'7 6':'none'}" opacity="${gone?0.38:1}" ${arrow}/>`;
        if (!tree && !walk && mode!=="topo")
        {
            const cx=(x+x2)/2, cy=(y+y2)/2;
            svg+=`<circle cx="${cx}" cy="${cy}" r="14" fill="${base}"/>`+text(cx,cy,w,active||ok?color:ink,21);
        }
    }
    if (tree)
    {
        // 弯曲线索只连原本空着的指针域，方向按中序前后关系确定。
        const bends={"H∅":[9,249],HD:[25,216],ID:[128,229],IB:[188,203],JB:[337,149],JE:[278,245],EA:[324,132],FA:[380,77],FC:[425,181],GC:[493,136],"G∅":[521,255]};
        for (const name of s.links)
        {
            const [a,b]=name, [x,y]=pos[a], [tx,ty]=pos[b] || (a==="H"?[16,197]:[525,294]);
            const [cx,cy]=bends[name];
            const theta=Math.atan2(ty-cy,tx-cx);
            const left=["H∅","ID","JB","FA","GC"].includes(name);
            const color=left?prev:now, gap=b==="∅"?14:22;
            svg+=`<path d="M${x} ${y} Q${cx} ${cy} ${tx-gap*Math.cos(theta)} ${ty-gap*Math.sin(theta)}" stroke="${color}" fill="none" stroke-width="2.7" stroke-dasharray="6 4" marker-end="url(#${prefix+(left?"prev":"now")})"/>`;
            if (b==="∅") { svg+=text(tx,ty,b,color,22); }
        }
    }
    for (const [v,[x,y]] of Object.entries(pos))
    {
        const active=v===s.focus, done=s.done.includes(v);
        const color=active?now:done?keep:wire;
        if (active) { svg+=`<circle cx="${x}" cy="${y}" r="26" stroke="${color}" stroke-width="2" fill="none"/>`; }
        svg+=`<circle cx="${x}" cy="${y}" r="20" fill="${base}" stroke="${color}" stroke-width="${active||done?4:2.5}"/>`;
        svg+=text(x,y,v,active||done?color:ink,23);
    }
    plot.innerHTML=svg;
    plot.setAttribute("aria-label",s.text+" "+s.note);
}
// 从笔记读取对应的 C 语句。用户改写源码后，找不到的行只显示伪代码。
const anchors = {
    thread:["threading(currNode->lchild", "if (currNode->lchild == NULL)", "if (*prevNode != NULL", "*prevNode = currNode;", "prevNode->rtag = true;"],
    bfs:["dist[start] = 0;", "int currVertex = queue", "dist[i] = dist[currVertex]", "queue[rear++] = i;"],
    dfs:["visited[currVertex] = true;", "if (graph[currVertex][nextVertex]", "dfs(nextVertex);", "return; // 回到上一层"],
    prim:["lowCost[start] = 0;", "visited[u] = true;", "if (!visited[v] && graph", "lowCost[v] = graph", "return true;"],
    kruskal:["qsort(edges", "int rootA = findRoot", "if (rootA == rootB)", "parent[rootB] = rootA;"],
    dijkstra:["dist[start] = 0;", "visited[u] = true;", "int candidate = dist", "dist[v] = candidate;", "for (int v = 5;"],
    floyd:["int graph[N][N]", "for (int k =", "dist[i][j] = candidate;"],
    topo:["if (inDegree[i] == 0)", "int u = order[front", "--inDegree[v];", "order[rear++] = v;", "return rear == N;"],
    critical:["if (weight > 0 && ve[u] +", "vl[i] = ve[order", "if (weight > 0 && vl[v] -", "if (weight > 0 && ve[u] ==", "printf("]
};
const filePath=tree?"5.树/2.二叉树/4.线索二叉树/new_code.md":dv.currentFilePath;
const source=await dv.io.load(filePath);
const fence=String.fromCharCode(96).repeat(3);
const linesC=(source||"").split(fence+"c").slice(1).map(part=>part.split(fence)[0].trim()).join("\n").split(/\r?\n/);
const sourceView=box.createEl("details",{cls:"tg-source"});
sourceView.style.marginTop=".5em";
const label=sourceView.createEl("summary",{text:"查看本步 C 代码"});
const snippet=sourceView.createDiv({cls:"tg-code"});
function showC(line)
{
    const target=linesC.findIndex(s=>s.trim().startsWith(anchors[mode][line]));
    sourceView.hidden=target<0;
    if (target<0) { return; }
    label.textContent="本步 C 代码 · 第 "+(target+1)+" 行";
    const start=Math.max(0,target-2), subset=linesC.slice(start,target+3);
    const indent=Math.min(...subset.filter(s=>s.trim()).map(s=>s.search(/\S/)));
    snippet.replaceChildren();
    subset.forEach((s,j)=>{
        const active=start+j===target;
        snippet.createDiv({cls:active?"tg-active":"",text:(active?"▶ ":"  ")+s.slice(indent)});
    });
}
let timer=null, step=0;
function stop()
{
    clearInterval(timer);
    timer=null;
    play.textContent="自动播放";
}
function show(i)
{
    step=i;
    const s=frames[i];
    back.disabled=i===0;
    next.disabled=i===frames.length-1;
    if (next.disabled) { stop(); }
    el(".tg-count").textContent=(i+1)+" / "+frames.length;
    el(".tg-caption").textContent=legend;
    el(".tg-text").textContent=s.text;
    el(".tg-note").textContent=s.note;
    const matrix=el(".tg-matrix");
    matrix.replaceChildren();
    if (s.rows.length)
    {
        [["",...vertices],...s.rows].forEach((row,r)=>row.forEach((value,c)=>{
            const cell=matrix.createSpan({text:format(value)});
            if (!r || !c) { cell.className="tg-head"; }
            if (s.mark.includes((r-1)+":"+(c-1))) { cell.className="tg-active"; }
        }));
    }
    const area=el(".tg-code");
    area.replaceChildren();
    code.forEach((line,j)=>area.createDiv({cls:j===s.line?"tg-active":"",text:(j===s.line?"▶ ":"  ")+line}));
    showC(s.line);
    draw(s);
}
back.onclick=()=>{stop();show(step-1);};
next.onclick=()=>{stop();show(step+1);};
reset.onclick=()=>{stop();show(0);};
play.onclick=()=>{
    if (timer) { stop(); return; }
    if (next.disabled) { show(0); }
    play.textContent="暂停";
    timer=setInterval(()=>box.isConnected?show(step+1):stop(),1700);
};
dv.component.register(stop);
show(0);
