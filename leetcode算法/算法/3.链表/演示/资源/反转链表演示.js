// 两道题都固定节点的位置，只改变 next 的指向。节点编号从 1 开始，指针值 0 表示空。
const part = input === 92;
const doc = dv.container.ownerDocument;
const panel = doc.createElement("div");
panel.className = "ll-rev";
dv.container.append(panel);
panel.innerHTML = `
<style>
.ll-rev{--blue:#155caa;--green:#117454;--gold:#a34a08;--dim:var(--text-muted);--line:var(--background-modifier-border);--paper:var(--background-primary);color:var(--text-normal);font:14px/1.55 var(--font-interface);container-type:inline-size;min-width:0;text-align:left;margin:8px 0 16px}
.theme-dark .ll-rev{--blue:#8ec5ff;--green:#71d6b3;--gold:#ffbd71}
.ll-rev *{box-sizing:border-box}
.ll-rev .ll-row,.ll-rev .ll-vars{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.ll-rev button{height:31px;padding:3px 10px;font:13px var(--font-interface);border:1px solid var(--line);box-shadow:none;cursor:pointer;color:var(--text-normal);background:var(--paper)}
.ll-rev button:hover:not(:disabled){border-color:var(--blue)}
.ll-rev button:nth-child(2):not(:disabled){background:var(--blue);color:var(--paper);font-weight:600}
.ll-rev button:disabled{opacity:.4;cursor:default}
.ll-rev .ll-count{font-size:13px;font-variant-numeric:tabular-nums;color:var(--dim);margin-left:auto}
.ll-rev input[type=range]{display:block;width:100%;margin:10px 0;accent-color:var(--blue)}
.ll-rev .ll-desc{min-height:3.1em;overflow-wrap:anywhere}
.ll-rev .ll-desc b{color:var(--blue);margin-right:8px}
.ll-rev svg{display:block;width:100%;max-width:610px;height:auto;margin:0 auto}
.ll-rev svg text{font-family:var(--font-interface);text-anchor:middle;font-weight:600}
.ll-rev .ll-vars{font:13px/1.6 var(--font-monospace);gap:3px 18px;border-block:1px solid var(--line);padding:6px 0}
.ll-rev .ll-vars span{white-space:nowrap}
.ll-rev .ll-vars b{color:var(--blue)}
.ll-rev .ll-src{background:var(--background-secondary);margin-top:9px;padding:6px 0;font:13px/1.6 var(--font-monospace);border-radius:5px}
.ll-rev .ll-src div{border-left:3px solid transparent;padding:0 9px;white-space:pre-wrap;overflow-wrap:anywhere}
.ll-rev .ll-src .ll-active{background:color-mix(in srgb,var(--gold) 12%,transparent);color:var(--gold);border-color:var(--gold);font-weight:600}
.ll-rev .ll-key{display:flex;flex-wrap:wrap;gap:2px 14px;font-size:12px;color:var(--dim)}
@container (max-width:450px){.ll-rev button{padding:3px 6px}.ll-rev .ll-count{margin-left:0}.ll-rev .ll-src,.ll-rev .ll-vars{font-size:12px}.ll-rev .ll-desc{min-height:4.65em}}
</style>
<div class="ll-row"><button>上一步</button><button>下一步</button><button>自动播放</button><button>重置</button><span class="ll-count"></span></div>
<input type="range" min="0" aria-label="反转步骤">
<div class="ll-desc" aria-live="polite"></div>
<div class="ll-key"><span style="color:var(--blue)">当前节点</span><span style="color:var(--green)">已反转</span><span style="color:var(--gold)">刚改的指向</span><span>∅ 为空指针</span></div>
<svg viewBox="0 0 480 158" role="img"></svg>
<div class="ll-vars"></div><div class="ll-src"></div>`;
const el = q => panel.querySelector(q);
const [prev, next, play, reset] = panel.querySelectorAll("button");
const range = el("input");
const source = part ? [
    "ListNode* beforeReverse = nullptr;",
    "ListNode* currNode = head;",
    "beforeReverse = currNode;",
    "currNode = currNode->next;",
    "ListNode* tail = currNode;",
    "ListNode* newHead = nullptr;"
] : [
    "ListNode* newHead = nullptr;",
    "ListNode* currNode = head;"
];
const loop = source.length;
source.push("ListNode* nextNode = currNode->next;",
    "currNode->next = newHead;",
    "newHead = currNode;",
    "currNode = nextNode;");
if (part) source.push("tail->next = currNode;", "if (beforeReverse == nullptr)",
    "    return newHead;", "beforeReverse->next = newHead;", "return head;");
else source.push("return newHead;");
for (const line of source) {
    const row = doc.createElement("div");
    row.textContent = line;
    el(".ll-src").append(row);
}

const steps = [], links = [0, 2, 3, 4, 5, 0];
let before = 0, tail, front, curr, after;
const name = n => n === undefined ? "—" : n || "∅";
function save(line, phase, msg, changed = -1) {
    steps.push({line,phase,msg,changed,links:[...links],before,tail,front,curr,after});
}
if (part) {
    save(0, "找前驱", "left = 2，right = 4。还没开始移动，前驱为空。");
    curr = 1;
    save(1, "从头开始", "这里没有额外的头节点，currNode 直接从节点 1 出发。");
    before = curr;
    save(2, "记住前驱", "先让 beforeReverse 记住节点 1，稍后要把它接到新头。");
    curr = links[curr];
    save(3, "定位", "走完 left − 1 步，currNode 指向区间的第一个节点 2。");
    tail = curr;
    save(4, "记住新尾", "原来的区间头 2 反转后会变成尾节点。用 tail 保存它，不再移动。");
    front = 0;
    save(5, "准备反转", "要反转 2、3、4 共 3 个节点。已反转部分暂时为空。");
} else {
    front = 0;
    save(0, "准备", "已反转部分为空，newHead 是空指针。原链表从节点 1 开始。");
    curr = 1;
    save(1, "开始", "currNode 指向第一个待处理的节点 1。每轮把一个节点插到最前面。");
}
const last = part ? 4 : 5;
for (let i = curr; i <= last; i++) {
    after = links[curr];
    save(loop, "保存后继", after ? "先记住节点 " + after + "，改完节点 " + curr + " 的指向后，仍能找到下一站。" : "节点 5 是原链表的尾节点，保存的后继是空指针。");
    links[curr] = front;
    save(loop+1, "接上旧头", front ? "让 " + curr + " 指向 " + front + "。此时 newHead 仍指向 " + front + "。" : "旧头为空，让 " + curr + " 指向空。它将成为反转部分的尾节点。", curr);
    front = curr;
    save(loop+2, "更新新头", "让 newHead 指向 " + front + "。这一步只移动头指针，不再改节点的 next。");
    curr = after;
    save(loop+3, "移动指针", i < last ? "沿保存的后继走到 " + curr + "，下一轮处理它。" : part ? "已反转 3 个节点。停在 5，不要把它也反转。" : "currNode 为空，所有节点都已插好。");
    after = undefined;
}
if (part) {
    links[tail] = curr;
    save(loop+4, "接尾", "tail 始终指向 2。让 2 接到后半段的第一个节点 5。", tail);
    save(loop+5, "检查前驱", "这里前驱是 1，条件不成立，跳过 return newHead。若从第一个节点开始反转，就直接返回新头。");
    links[before] = front;
    save(loop+7, "接头", "把节点 1 的后继从 2 改成 4，原链表的开头仍是 1。", before);
}
const result = [];
for (let n = part ? 1 : front; n; n = links[n]) result.push(n);
save(source.length-1, "完成", "从 " + (part ? "head" : "newHead") + " 沿箭头读，得到 [" + result.join(", ") + "]。");

function draw(s) {
    const x = n => 44 + 92*(n-1);
    const blue = "var(--blue)", green = "var(--green)", gold = "var(--gold)", dim = "var(--dim)";
    let html = "";
    // 相邻节点用直线。跨节点的接头线走上方，接尾线走下方。
    s.links.forEach((to, from) => {
        if (from === 0) return;
        const a = x(from), b = x(to);
        const color = from === s.changed ? gold : to && to < from ? green : dim;
        let path, tip;
        if (!to && from === 5) {
            path = `M${a+20} 78 h16`;
            tip = `M${a+44} 78 l-10 -5 v10 Z`;
            html += `<text x="${a+57}" y="85" font-size="19" fill="${color}">∅</text>`;
        } else if (!to) {
            path = `M${a} 98 V115`;
            tip = `M${a-5} 113 h10 l-5 9 Z`;
            html += `<text x="${a}" y="141" font-size="19" fill="${color}">∅</text>`;
        } else if (Math.abs(to-from) === 1) {
            const dir = Math.sign(to-from), end = b-dir*22;
            path = `M${a+dir*20} 78 H${end-dir*8}`;
            tip = `M${end} 78 l${-dir*10} -5 v10 Z`;
        } else {
            const down = from === 2, y = down ? 98 : 58, bend = down ? 150 : 5, dir = down ? -1 : 1;
            path = `M${a} ${y} C${a} ${bend} ${b} ${bend} ${b} ${y-dir*9}`;
            tip = `M${b} ${y} l-5 ${-dir*10} h10 Z`;
        }
        html += `<g data-edge="${to}"><path d="${path}" fill="none" stroke="${color}" stroke-width="${from===s.changed?3.3:2}"/><path d="${tip}" fill="${color}"/></g>`;
    });
    for (let i=1; i<=5; i++) {
        const active = i === s.curr;
        const reversed = i >= (part?2:1) && i <= s.front;
        const color = active ? blue : reversed ? green : dim;
        html += `<circle cx="${x(i)}" cy="78" r="19" stroke="${color}" stroke-width="${active?3:1.7}" fill="${active?blue:'var(--paper)'}"/><text x="${x(i)}" y="85" font-size="21" fill="${active?'var(--paper)':reversed?green:'var(--text-normal)'}">${i}</text>`;
    }
    if (s.front) {
        const a = x(s.front);
        const ink = s.line === loop+2 ? gold : green;
        html += `<text x="${a}" y="17" font-size="15" fill="${ink}">newHead</text>`;
        if (!part || s.links[1] === 2) {
            html += `<path d="M${a} 23 V46" stroke="${ink}" stroke-width="2"/><path d="M${a} 56 l-5 -10 h10 Z" fill="${ink}"/>`;
        }
    }
    el("svg").innerHTML = html;
    el("svg").setAttribute("aria-label", s.links.slice(1).map((to,i)=>(i+1)+" 指向 "+name(to)).join("，"));
}
let index = 0, timer;
function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = "自动播放";
}
function show(i) {
    index = i;
    const s = steps[i];
    prev.disabled = !i;
    next.disabled = i === steps.length-1;
    if (next.disabled) stop();
    range.value = i;
    el(".ll-count").textContent = (i+1) + " / " + steps.length + " 步";
    el(".ll-desc").innerHTML = "<b>" + s.phase + "</b>" + s.msg;
    const vars = part ? {beforeReverse:name(s.before),tail:name(s.tail)} : {};
    vars.newHead = name(s.front);
    vars.currNode = name(s.curr);
    vars.nextNode = name(s.after);
    el(".ll-vars").innerHTML = Object.entries(vars).map(([k,v])=>`<span>${k} = <b>${v}</b></span>`).join("");
    Array.from(el(".ll-src").children).forEach((row,j)=>row.classList.toggle("ll-active",j===s.line));
    draw(s);
}
range.max = steps.length-1;
prev.onclick = () => {stop();show(index-1);};
next.onclick = () => {stop();show(index+1);};
reset.onclick = () => {stop();show(0);};
range.oninput = () => {stop();show(Number(range.value));};
play.onclick = () => {
    if (timer) return stop();
    if (next.disabled) show(0);
    play.textContent = "暂停";
    timer = setInterval(()=>panel.isConnected ? show(index+1) : stop(),1200);
};
dv.component.register(stop);
show(0);
