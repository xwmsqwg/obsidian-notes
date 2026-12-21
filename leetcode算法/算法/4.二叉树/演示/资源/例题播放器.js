// 只负责播放；每道题在自己的笔记里记录递归步骤。
const {tree, pos, steps, source, title, key, alt} = input;
const doc = dv.container.ownerDocument;
const panel = doc.createElement("div");
panel.className = "bt tree-trace";
dv.container.append(panel);
panel.innerHTML = `
<style>
.tree-trace{--ink:var(--text-normal);--sub:var(--text-muted);--edge:var(--background-modifier-border);--paper:var(--background-primary);--wash:var(--background-secondary);--go:#2267bf;--back:#087563;--tone:var(--go);font:14px/1.5 var(--font-interface);color:var(--ink);container-type:inline-size;min-width:0;text-align:left}
.theme-dark .tree-trace{--go:#83b9ff;--back:#69d5b5}
.tree-trace *{box-sizing:border-box}
.tree-trace .bt-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.tree-trace button{font:inherit;font-size:13px;line-height:1.4;height:30px;padding:3px 10px;box-shadow:none;border:1px solid var(--edge);color:var(--ink);background:var(--paper);cursor:pointer}
.tree-trace button:hover:not(:disabled){background:var(--wash)}
.tree-trace button.bt-next:not(:disabled){background:var(--go);color:var(--paper);border-color:var(--go);font-weight:600}
.tree-trace button:disabled{opacity:.42;cursor:default}
.tree-trace .bt-count{font-variant-numeric:tabular-nums;color:var(--sub);margin-left:auto;font-size:13px}
.tree-trace .bt-range{display:block;width:100%;margin:10px 0;accent-color:var(--go)}
.tree-trace .bt-stage{display:grid;grid-template-columns:1fr 1fr;align-items:start;gap:12px;margin:9px 0}
.tree-trace .bt-stage>div{min-width:0}
.tree-trace .bt-label{color:var(--sub);font-size:12px;margin-bottom:4px}
.tree-trace svg{display:block;width:100%;height:auto;max-height:238px;margin:auto;overflow:visible}
.tree-trace svg text{font-family:var(--font-interface);font-weight:600;font-size:14px;fill:var(--ink);text-anchor:middle}
.tree-trace .bt-frame{display:flex;align-items:center;justify-content:space-between;gap:4px;padding:4px 6px;border-left:3px solid var(--edge);font-size:12px;min-height:28px}
.tree-trace .bt-frame b{font:12px var(--font-monospace)}
.tree-trace .bt-frame:last-child,.tree-trace .bt-active{background:color-mix(in srgb,var(--tone) 12%,transparent);color:var(--tone);border-color:var(--tone)}
.tree-trace .bt-vars{border-top:1px solid var(--edge);margin-top:6px;padding-top:6px;font:12px/1.55 var(--font-monospace);white-space:pre-wrap;overflow-wrap:anywhere}
.tree-trace .bt-note{display:flex;align-items:baseline;gap:9px;min-height:48px;padding:4px 0}
.tree-trace .bt-phase{flex:none;color:var(--tone);font-weight:700}
.tree-trace .bt-code{font:12px/1.55 var(--font-monospace);background:var(--wash);padding:6px 0;border-radius:6px;overflow-x:auto;margin:0 0 5px}
.tree-trace .bt-code>div{border-left:3px solid transparent;padding:0 9px;white-space:pre-wrap;overflow-wrap:anywhere;min-width:100%}
.tree-trace .bt-code .bt-active{border-color:var(--tone);font-weight:600}
.tree-trace .bt-code i{font-style:normal;display:inline-block;text-align:right;width:2ch;margin-right:12px;opacity:.6;user-select:none}
@container (max-width:460px){.tree-trace .bt-stage{grid-template-columns:1fr;gap:3px}.tree-trace svg{max-height:165px}.tree-trace .bt-code{font-size:12px}.tree-trace .bt-code>div{white-space:pre-wrap;overflow-wrap:anywhere;width:auto}.tree-trace button{padding:3px 7px}.tree-trace .bt-note{min-height:68px}}
</style>
<div class="bt-row"><strong class="bt-title"></strong><span class="bt-count"></span></div>
<input class="bt-range" type="range" min="0" aria-label="递归步骤">
<div class="bt-row"><button>上一步</button><button class="bt-next">下一步</button><button>自动播放</button><button>重置</button></div>
<div class="bt-note" aria-live="polite"><span class="bt-phase"></span><span class="bt-msg"></span></div>
<div class="bt-stage">
  <div><div class="bt-label bt-key"></div><svg viewBox="0 0 288 237" role="img" aria-label="${alt}"></svg></div>
  <div><div class="bt-label">调用栈 · 最下方是当前调用</div><div class="bt-stack"></div><div class="bt-vars"></div></div>
</div>
<div class="bt-code"></div>`;
const el = s => panel.querySelector(s);
const [prev,next,play,reset] = panel.querySelectorAll("button");
const range = el("input");
let index, timer;

function draw(s) {
    const frame = s.stack.at(-1);
    const active = frame ? frame.n : -1;
    let lines = "", nodes = "";
    function edge(a,b,dash=false) {
        lines += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${dash?'var(--tone)':'var(--sub)'}" stroke-width="1.6" stroke-dasharray="${dash?'4 3':'none'}"/>`;
    }
    function node(x,y,n) {
        const current = active === n;
        const reached = s.stack.some(f => f.n === n);
        const color = current ? "var(--tone)" : reached ? "var(--go)" : "var(--sub)";
        nodes += `<circle cx="${x}" cy="${y}" r="16" fill="${current?color:'var(--paper)'}" stroke="${color}" stroke-width="${reached?2.5:1.3}"/><text x="${x}" y="${y+5}" style="fill:${current?'var(--paper)':'var(--ink)'}">${n ?? '∅'}</text>`;
        if (n !== null && s.marks[n] !== undefined)
            nodes += `<text x="${x+33}" y="${y+4}" style="font-size:12px;fill:var(--back)">${s.marks[n]}</text>`;
    }
    for (const id of Object.keys(tree)) {
        for (const child of tree[id]) if (child !== null) edge(pos[id],pos[child]);
        node(...pos[id],Number(id));
    }
    if (active === null) {
        const parent = pos[s.stack.at(-2).n];
        const child = [parent[0]+(frame.side?25:-25),parent[1]+36];
        edge(parent,child,true);
        node(...child,null);
    }
    el("svg").innerHTML = lines + nodes;
}

function show(i) {
    index = i;
    const s = steps[i];
    panel.style.setProperty("--tone", ["归","完成","边界","撤销","保存"].includes(s.phase) ? "var(--back)" : "var(--go)");
    range.value = i;
    prev.disabled = i === 0;
    next.disabled = i === steps.length-1;
    if (next.disabled) stop();
    el(".bt-count").textContent = (i+1) + " / " + steps.length + " 步";
    el(".bt-phase").textContent = s.phase;
    el(".bt-msg").textContent = s.msg;
    el(".bt-stack").innerHTML = s.stack.map(t =>
        `<div class="bt-frame"><b>${t.label}</b><span>${t.status}</span></div>`
    ).join("") || (i===steps.length-1 ? "递归栈已清空" : "准备调用 dfs");
    el(".bt-vars").textContent = s.vars;
    Array.from(el(".bt-code").children).forEach((row,j)=>row.classList.toggle("bt-active",j===s.line));
    draw(s);
}

function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = "自动播放";
}

el(".bt-title").textContent = title;
el(".bt-key").textContent = key;
range.max = steps.length - 1;
source.forEach((line, j) => {
    const row = doc.createElement("div");
    const num = doc.createElement("i");
    num.textContent = j + 1;
    row.append(num,line);
    el(".bt-code").append(row);
});
prev.onclick = () => {stop();show(index-1)};
next.onclick = () => {stop();show(index+1)};
reset.onclick = () => {stop();show(0)};
range.oninput = () => {stop();show(Number(range.value))};
play.onclick = () => {
    if (timer) return stop();
    if (next.disabled) show(0);
    play.textContent = "暂停";
    timer = setInterval(()=>panel.isConnected ? show(index+1) : stop(),1300);
};
dv.component.register(stop);
show(0);
