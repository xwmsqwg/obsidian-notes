// 只播放本地示例产生的快照。各题单独控制步骤，切换笔记时停止计时。
const {title, steps} = input;
const doc = dv.container.ownerDocument;
const box = doc.createElement("section");
box.className = "algo-walk";
dv.container.append(box);
box.innerHTML = `
<style>
.algo-walk{--blue:#155caa;--green:#087659;--gold:#a34a08;--fg:var(--text-normal);--dim:var(--text-muted);--line:var(--background-modifier-border);--paper:var(--background-primary);--well:var(--background-secondary);font:14px/1.55 var(--font-interface);color:var(--fg);container-type:inline-size;min-width:0;text-align:left;margin:12px 0 20px}
.theme-dark .algo-walk{--blue:#88c6ff;--green:#75ddb1;--gold:#ffbc70}
.algo-walk *{box-sizing:border-box}
.algo-walk .aw-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
.algo-walk .aw-count{margin-left:auto;color:var(--dim);font-size:13px;font-variant-numeric:tabular-nums}
.algo-walk .aw-graph{background-color:color-mix(in srgb,var(--well) 65%,var(--paper));background-image:radial-gradient(color-mix(in srgb,var(--dim) 14%,transparent) .8px,transparent .9px);background-size:16px 16px;border-radius:8px;margin:9px 0;padding:10px;overflow-x:auto}
.algo-walk button{height:31px;padding:0 11px;border:1px solid var(--line);border-radius:6px;background:var(--paper);color:var(--fg);box-shadow:none;cursor:pointer;font:13px var(--font-interface)}
.algo-walk :focus-visible{outline:2px solid var(--blue);outline-offset:2px}
.algo-walk button:disabled{cursor:default;opacity:.42}
.algo-walk button:hover:not(:disabled){border-color:var(--blue)}
.algo-walk button:nth-child(2):not(:disabled){background:var(--blue);color:var(--paper);font-weight:600}
.algo-walk input[type=range]{display:block;width:100%;height:5px;padding:0;margin:14px 0;cursor:pointer;accent-color:var(--blue);background:linear-gradient(to right,var(--blue) var(--progress),var(--line) var(--progress))}
.algo-walk .aw-msg{min-height:3.1em;margin:8px 0;overflow-wrap:anywhere}
.algo-walk .aw-msg b{color:var(--blue);margin-right:10px}
.algo-walk .aw-vars,.algo-walk .aw-line{font:13px/1.6 var(--font-monospace);overflow-wrap:anywhere;white-space:pre-wrap}
.algo-walk .aw-vars{margin-top:7px;border-top:1px solid var(--line);padding-top:6px}
.algo-walk .aw-line{background:color-mix(in srgb,var(--gold) 9%,var(--well));border-left:3px solid var(--gold);color:var(--gold);padding:5px 9px}
.algo-walk .aw-grid{display:grid;gap:4px;max-width:470px;margin:2px auto 6px;text-align:center;font:600 15px var(--font-monospace)}
.algo-walk .aw-grid span{display:grid;place-items:center;border-radius:5px;min-height:31px;border:1px solid var(--line);background:var(--paper)}
.algo-walk .aw-grid .axis{font:12px var(--font-interface);min-height:23px;color:var(--dim);background:transparent;border:none}
.algo-walk .aw-grid .past{color:var(--green)}
.algo-walk .aw-grid .read{border-color:var(--blue);color:var(--blue);background:color-mix(in srgb,var(--blue) 10%,var(--paper))}
.algo-walk .aw-grid .write{border-color:var(--gold);color:var(--gold);background:color-mix(in srgb,var(--gold) 16%,var(--paper))}
.algo-walk .aw-grid .final{color:var(--paper);background:var(--green)}
.algo-walk .aw-key{font-size:12px;color:var(--dim);text-align:center;margin:4px auto}
.algo-walk svg{display:block;width:100%;height:auto;max-height:224px;margin:0 auto}
.algo-walk svg text{text-anchor:middle;font-family:var(--font-monospace);font-weight:600}
.algo-walk .aw-pair{display:grid;grid-template-columns:1.12fr 1fr;align-items:center;gap:10px}
.algo-walk .aw-entry{border-left:2px solid var(--line);padding:4px 7px;font:13px/1.55 var(--font-monospace);overflow-wrap:anywhere}
.algo-walk .aw-entry.current{border-color:var(--blue);background:color-mix(in srgb,var(--blue) 9%,transparent);color:var(--blue)}
@container (max-width:435px){.algo-walk button{font-size:12px;padding:0 6px}.algo-walk .aw-grid{gap:2px;font-size:13px}.algo-walk .aw-graph{padding:7px}.algo-walk .aw-pair{grid-template-columns:1fr;gap:2px}.algo-walk .aw-pair svg{max-height:164px}.algo-walk .aw-entry{display:inline-block;margin:3px;font-size:12px}.algo-walk .aw-msg{min-height:4.6em}}
@media(prefers-reduced-motion:no-preference){.algo-walk .aw-graph.aw-motion .write,.algo-walk .aw-graph.aw-motion .current{animation:aw-appear .25s ease-out}@keyframes aw-appear{from{opacity:.48;transform:translateY(-2px)}to{opacity:1;transform:none}}}
</style>
<div class="aw-row"><strong></strong><span class="aw-count"></span></div>
<div class="aw-graph"><div class="aw-scene"></div><div class="aw-vars"></div></div>
<div class="aw-row"><button>上一步</button><button>下一步</button><button>自动播放</button><button>重置</button></div>
<input type="range" min="0" step="1">
<div class="aw-msg" aria-live="polite"><b></b><span></span></div>
<div class="aw-line"></div>`;
const el = selector => box.querySelector(selector);
const [prev, next, play, reset] = box.querySelectorAll("button");
const slider = el("input");
el("strong").textContent = title;
slider.setAttribute("aria-label",title + " 演示步骤");
slider.max = steps.length - 1;
let index, timer;
function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = "自动播放";
}
function show(i, motion = false) {
    index = i;
    const s = steps[i];
    slider.value = i;
    slider.style.setProperty("--progress", 100*i/(steps.length-1)+"%");
    prev.disabled = !i;
    next.disabled = i === steps.length-1;
    if (next.disabled) stop();
    el(".aw-count").textContent = (i+1)+" / "+steps.length+" 步";
    el(".aw-graph").classList.toggle("aw-motion",motion);
    el(".aw-scene").innerHTML = s.scene;
    el(".aw-vars").textContent = s.vars;
    el(".aw-msg b").textContent = s.phase;
    el(".aw-msg span").textContent = s.msg;
    el(".aw-line").textContent = s.code;
}
prev.onclick = () => {stop(); show(index-1);};
next.onclick = () => {stop(); show(index+1,true);};
slider.oninput = () => {stop(); show(+slider.value);};
reset.onclick = () => {stop(); show(0);};
play.onclick = () => {
    if (timer) return stop();
    if (next.disabled) show(0);
    play.textContent = "暂停";
    timer = setInterval(() => box.isConnected && box.getClientRects().length ? show(index+1,true) : stop(),1500);
};
dv.component.register(stop);
show(0);
