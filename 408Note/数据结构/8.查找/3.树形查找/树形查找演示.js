// 三篇笔记共用。每帧保存树和说明，回退不重新执行插入。
const avl = input === "avl", rb = input === "rb";
const views = [];
const leaves = [[2,5],[7,9,12],[16,19]];
const node = (key,left=null,right=null) => ({key,left,right});
const balanced = node(20,node(10),node(30));
function frame(tree,title,detail,focus,red=[]) {
    return {tree,title,detail,focus,red};
}
if (avl) {
    for (const [kind,a,b,c] of [["LL",30,20,10],["RR",10,20,30],["LR",30,10,20],["RL",10,30,20]]) {
        const left = b<a, inside = (c<b)!==left;
        const attach = (k,t) => t.key<k ? node(k,t) : node(k,null,t);
        const single = left ? "右旋" : "左旋";
        const steps = [
            frame(node(a),"插入根",a+" 成为根，平衡因子为 0。",a),
            frame(attach(a,node(b)),"插入 "+b,b+" 是 "+a+" 的"+(left?"左":"右")+"孩子，树仍然平衡。",b),
            frame(attach(a,attach(b,node(c))),"插入 "+c,"从 "+c+" 向上，第一个失衡祖先是 "+a+"。从它向下的路径为 "+kind+"。",a)
        ];
        if (inside) steps.push(frame(attach(a,attach(c,node(b))),left?"先左旋":"先右旋",
            "以 "+b+" 为轴旋转，"+c+" 接替它的位置，转成 "+(left?"LL":"RR")+" 型。",c));
        steps.push(frame(balanced,(inside?"再":"")+single+" "+a,"20 成为根。中序仍是 10、20、30，三个结点的 BF 都为 0。",20));
        views.push([kind+" · "+[a,b,c].join(" → "),steps]);
    }
} else if (rb) {
    const added = node(20,node(10,node(5)),node(30));
    views.push(["红叔 · 插入 5",[
        frame(balanced,"插入前","根为黑色，两个孩子为红色。省略的空孩子均为黑色 NIL。",20,[10,30]),
        frame(added,"出现双红","新结点 5 和父结点 10 都是红色。叔结点 30 也是红色。",5,[5,10,30]),
        frame(added,"向上变色","父 10、叔 30 变黑，祖父 20 变红。继续向上检查 20。",20,[5,20]),
        frame(added,"根染黑","20 已经是根，将它染黑。每条从根到 NIL 的路径黑高都为 2（不计根）。",20,[5])
    ]],["黑叔 · 插入 20",[
        frame(node(30,node(10)),"插入前","30 为黑色，10 为红色。30 的右孩子是黑色 NIL。",30,[10]),
        frame(node(30,node(10,null,node(20))),"出现双红","新结点 20 在父结点 10 的右侧。叔结点为黑色 NIL，路径为 LR。",20,[10,20]),
        frame(node(30,node(20,node(10))),"左旋 10","让 20 上升，10 成为它的左孩子。现在是 LL 型，仍有双红。",20,[10,20]),
        frame(balanced,"变色并右旋","20 变黑、30 变红，再对 30 右旋。根为 20，双红消失。",20,[10,30])
    ]]);
} else {
    // index 表示索引中的槽，leaf 表示从左往右编号的叶子。
    const keys = leaves.flat();
    function scan(low,high,upper=false) {
        const index = upper ? [5,12,19] : [7,16], steps = [];
        const out = [];
        function add(title,detail,slot=-1,leaf=-1,pos=-1) {
            steps.push({title,detail,index,slot,leaf,pos,found:[...out]});
        }
        let i=0;
        for (;i<index.length;i++) {
            const k=index[i], pass=upper ? low>k : low>=k;
            add("查索引", low+(low===k?" = ":low<k?" < ":" > ")+k+"，"+
                (pass?(upper?"跳过这个孩子。":"越过分隔键，向右找。"):"选中第 "+(i+1)+" 个孩子。"),i);
            if (!pass) break;
        }
        if (upper && i===index.length) {
            add("查找失败","超过最后一个上界 19，没有候选叶子，直接停止。",i-1);
            return steps;
        }
        const groups=leaves;
        add("进入叶子","访问第 "+(i+1)+" 个叶子，寻找第一个不小于 "+low+" 的关键字。",-1,i);
        for (let j=i;j<groups.length;j++) {
            if (j>i) add("沿叶子链","当前叶子已读完，沿 next 向右，无需回到根。",-1,j);
            for(const k of groups[j]){
                const pos=keys.indexOf(k);
                if(k>high){
                    add(out.length?"停止":"查找失败",k+" 已超过 "+high+"，后续关键字只会更大。",-1,j,pos);
                    return steps;
                }
                if(k>=low)out.push(k);
                add(k<low?"继续":low===high?"命中":"收录",k<low?k+" 小于下界，跳过。":"在叶子中读到 "+k+"。",-1,j,pos);
                if(low===high && k===low)return steps;
            }
            if(low===high){
                add("查找失败","候选叶子已经查完，单点查找在这里结束。",-1,j);
                return steps;
            }
        }
        return steps;
    }
    views.push(["范围 · [7, 16]",scan(7,16)],["单点 · 7",scan(7,7)],["单点 · 6",scan(6,6)],["上界法 · 20",scan(20,20,true)]);
}

const box=dv.container.createDiv({cls:"search-tree-view"});
box.innerHTML=`
<style>
.search-tree-view{--go:#195fb0;--ok:#006f5c;--bad:#b43d27;--paper:var(--background-primary);--edge:var(--background-modifier-border);font:14px/1.55 var(--font-interface);color:var(--text-normal);text-align:left;min-width:0}
.theme-dark .search-tree-view{--go:#8bbfff;--ok:#71dfb4;--bad:#ffad92}
.search-tree-view .st-tools{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.search-tree-view :is(button,select){font-size:13px;height:30px;padding:3px 9px;cursor:pointer}
.search-tree-view .st-next:enabled{background:var(--go);color:var(--paper)}
.search-tree-view button:disabled{opacity:.45;cursor:default}
.search-tree-view .st-count{font-size:13px;margin-left:auto;color:var(--text-muted)}
.search-tree-view input[type=range]{display:block;width:100%;accent-color:var(--go);margin:10px 0}
.search-tree-view .st-stage{border:1px solid var(--edge);border-radius:10px;background:var(--background-secondary);padding:6px}
.search-tree-view svg{display:block;max-width:560px;width:100%;height:auto;margin:auto}
.search-tree-view svg text{font-family:var(--font-interface);font-size:19px;font-weight:600;text-anchor:middle}
.search-tree-view .st-status{margin:9px 0;padding:4px 10px;border-left:3px solid var(--go);min-height:3.2em;background:color-mix(in srgb,var(--go) 7%,transparent)}
.search-tree-view .st-status b{color:var(--go);margin-right:10px}
.search-tree-view .st-result{text-align:center;color:var(--ok);font-weight:600;font-size:13px}
</style>
<div class="st-tools"><select aria-label="选择例题"></select><button>上一步</button><button class="st-next">下一步</button><button>自动播放</button><button>重置</button><span class="st-count"></span></div>
<input type="range" aria-label="查找与调整步骤" min="0">
<div class="st-stage"><svg viewBox="0 0 540 244" role="img"></svg><div class="st-result"></div></div>
<div class="st-status" role="status"><b></b><span></span></div>`;
const el=s=>box.querySelector(s);
const select=el("select"),range=el("input"),svg=el("svg");
const [prev,next,play,reset]=box.querySelectorAll("button");
views.forEach(([name])=>select.createEl("option",{text:name}));
const line=(x,y,a,b,hot=false)=>`<path d="M${x} ${y}L${a} ${b}" stroke="${hot?"var(--go)":"var(--text-muted)"}" stroke-width="${hot?3.6:1.7}"/>`;
const label=(x,y,t,c="var(--text-normal)",size=19)=>`<text x="${x}" y="${y}" fill="${c}" style="font-size:${size}px">${t}</text>`;
function drawTree(s){
    let edges="",nodes="";
    function visit(n,x,y,gap){
        if(!n)return 0;
        const child=(t,dx)=>{
            if(!t)return 0;
            edges+=line(x,y,x+dx,y+82,t.key===s.focus);
            return visit(t,x+dx,y+82,gap*.55);
        };
        const left=child(n.left,-gap),right=child(n.right,gap),bf=left-right;
        const active=n.key===s.focus, red=s.red.includes(n.key);
        const fill=rb?(red?"#bb263d":"#19283a"):active?"var(--go)":"var(--paper)";
        const ring=avl&&Math.abs(bf)>1?"var(--bad)":"var(--go)";
        if(active||Math.abs(bf)>1)nodes+=`<circle cx="${x}" cy="${y}" r="26" stroke="${ring}" stroke-width="3" fill="none"/>`;
        nodes+=`<circle cx="${x}" cy="${y}" r="21" fill="${fill}" stroke="${rb?"#8798ad":"var(--go)"}" stroke-width="1.5"/>`;
        nodes+=label(x,y+7,n.key,rb?"white":active?"var(--paper)":"var(--text-normal)",20);
        nodes+=label(x,y+43,rb?(red?"红":"黑"):"BF "+(bf>0?"+":"")+bf,rb?"var(--text-normal)":Math.abs(bf)>1?"var(--bad)":"var(--text-muted)",16);
        return Math.max(left,right)+1;
    }
    visit(s.tree,270,30,132);
    svg.innerHTML=edges+nodes;
    el(".st-result").textContent=avl?"BF = 左高 − 右高 · 橙圈标出失衡结点":"蓝圈标出本步关注的结点 · 空孩子均为黑色 NIL";
}
function drawPages(s){
    const upper=s.index.length===3, xs=[80,270,460];
    let content=label(270,23,upper?"孩子上界 · 找首个 ≥ 目标的键":"分隔键 · 相等时向右", "var(--text-muted)",17);
    function page(x,y,keys,offset){
        keys.forEach((k,j)=>{
            const hit=offset>=0&&s.found.includes(k);
            const current=offset<0?j===s.slot:s.pos===offset+j;
            const color=hit?"var(--ok)":current?"var(--go)":"var(--paper)";
            const cx=x+(j-(keys.length-1)/2)*44;
            content+=`<rect x="${cx-22}" y="${y-20}" width="44" height="40" rx="5" stroke="${current?"var(--go)":"var(--text-muted)"}" stroke-width="${current?3:1}" fill="${color}"/>`;
            content+=label(cx,y+7,k,current||hit?"var(--paper)":"var(--text-normal)");
        });
    }
    for(const [i,x] of xs.entries()){
        content+=line(270+(i-1)*44,82,x,161,i===s.leaf && s.title==="进入叶子");
        if(s.leaf===i)content+=`<rect x="${x-74}" y="154" width="148" height="56" rx="9" fill="none" stroke="var(--go)" stroke-width="3"/>`;
        content+=label(x,235,"叶 "+(i+1),s.leaf===i?"var(--go)":"var(--text-muted)",16);
    }
    page(270,62,s.index,-1);
    leaves.forEach((row,i)=>page(xs[i],182,row,leaves.flat().indexOf(row[0])));
    for(const [i,x,end] of [[1,134,189],[2,351,406]]){
        const hot=s.leaf===i && s.title==="沿叶子链";
        content+=line(x,182,end,182,hot)+line(end-9,175,end,182,hot)+line(end-9,189,end,182,hot);
    }
    svg.innerHTML=content;
    el(".st-result").textContent="结果  "+(s.found.join("、")||"∅");
}
let timer,step,steps;
function stop(){clearInterval(timer);timer=null;play.textContent="自动播放";}
function show(i){
    step=i;
    const s=steps[i];
    range.value=i;
    prev.disabled=i===0;
    next.disabled=i===steps.length-1;
    if(next.disabled)stop();
    el(".st-count").textContent=(i+1)+" / "+steps.length+" 步";
    el(".st-status b").textContent=s.title;
    el(".st-status span").textContent=s.detail;
    svg.setAttribute("aria-label",select.value+"，"+s.title+"。"+s.detail);
    if(s.tree)drawTree(s);else drawPages(s);
}
function start(){stop();steps=views[select.selectedIndex][1];range.max=steps.length-1;show(0);}
select.onchange=reset.onclick=start;
prev.onclick=()=>{stop();show(step-1);};
next.onclick=()=>{stop();show(step+1);};
range.oninput=()=>{stop();show(Number(range.value));};
play.onclick=()=>{
    if(timer)return stop();
    if(next.disabled)show(0);
    play.textContent="暂停";
    timer=setInterval(()=>box.isConnected?show(step+1):stop(),1600);
};
dv.component.register(stop);
start();