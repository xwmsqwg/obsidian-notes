// 指针保存节点编号，0 代表 nullptr。两题分别生成自己的步骤，拖动时只读快照。
const cycle = input === 142;
const doc = dv.container.ownerDocument;
const panel = doc.createElement("div");
panel.className = "ll-race";
dv.container.append(panel);
const labels = cycle ? ["有环", "无环"] : ["奇数 · 5 个", "偶数 · 6 个"];
panel.innerHTML = `
<style>
.ll-race{--slow:#155caa;--fast:#a34a08;--hit:#087659;--muted:var(--text-muted);--line:var(--background-modifier-border);--paper:var(--background-primary);--well:var(--background-secondary);--ink:var(--text-normal);--mono:var(--font-monospace);color:var(--ink);font:14px/1.55 var(--font-interface);container-type:inline-size;margin:12px 0 18px;min-width:0;text-align:left}
.theme-dark .ll-race{--slow:#88c6ff;--fast:#ffbc70;--hit:#75ddb1}
.ll-race *{box-sizing:border-box}
.ll-race .race-row{display:flex;align-items:center;flex-wrap:wrap;gap:6px}
.ll-race button{height:31px;padding:0 11px;border:1px solid var(--line);border-radius:6px;background:var(--paper);color:var(--ink);box-shadow:none;cursor:pointer;font:13px var(--font-interface)}
.ll-race button:focus-visible,.ll-race input:focus-visible{outline:2px solid var(--slow);outline-offset:2px}
.ll-race button:disabled{cursor:default;opacity:.42}
.ll-race button:hover:not(:disabled){border-color:var(--slow)}
.ll-race button[aria-pressed=true]{color:var(--slow);border-color:color-mix(in srgb,var(--slow) 60%,var(--line));background:color-mix(in srgb,var(--slow) 10%,var(--paper));font-weight:600}
.ll-race button[data-act=next]:not(:disabled){background:var(--slow);color:var(--paper);font-weight:600}
.ll-race .race-count{margin-left:auto;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.ll-race .race-diagram{margin:10px 0 8px;border-radius:8px;background-color:color-mix(in srgb,var(--well) 65%,var(--paper));background-image:radial-gradient(color-mix(in srgb,var(--muted) 16%,transparent) .8px,transparent .9px);background-size:16px 16px}
.ll-race svg{display:block;width:100%;max-width:620px;height:auto;margin:auto;overflow:visible}
.ll-race svg text{text-anchor:middle;font:600 19px var(--mono)}
.ll-race svg .race-label{font-size:15px}
.ll-race svg .race-null{font-size:14px}
.ll-race .race-msg{min-height:3.1em;margin:9px 0 6px;overflow-wrap:anywhere}
.ll-race .race-msg b{color:var(--slow);margin-right:10px}
.ll-race .race-msg b.done{color:var(--hit)}
.ll-race input[type=range]{display:block;width:100%;height:5px;padding:0;margin:14px 0;cursor:pointer;accent-color:var(--slow);background:linear-gradient(to right,var(--slow) var(--progress),var(--line) var(--progress))}
.ll-race .race-lines{background:var(--well);border-radius:6px;padding:5px 0;margin-top:8px;font:13px/1.65 var(--mono);overflow-wrap:anywhere}
.ll-race .race-lines div{white-space:pre-wrap;border-left:3px solid transparent;padding:1px 10px;color:var(--muted)}
.ll-race div.race-active{border-color:var(--fast);background:color-mix(in srgb,var(--fast) 10%,transparent);color:var(--fast);font-weight:600}
@container (max-width:420px){
.ll-race button{padding:0 7px;font-size:12px}
.ll-race .race-row{gap:4px}
.ll-race .race-msg{min-height:4.65em}
.ll-race .race-lines{font-size:12px}
.ll-race svg .race-label,.ll-race svg .race-null{font-size:18px}
.ll-race svg text{font-size:22px}
}
</style>
<div class="race-row" role="group" aria-label="示例选择">
  <button aria-pressed="true">${labels[0]}</button><button aria-pressed="false">${labels[1]}</button>
  <span class="race-count"></span>
</div>
<div class="race-diagram"><svg role="img"></svg></div>
<div class="race-row">
  <button data-act="prev">上一步</button><button data-act="next">下一步</button>
  <button data-act="play">自动播放</button><button data-act="reset">重置</button>
</div>
<input type="range" min="0" step="1" aria-label="${input} 演示步骤">
<div class="race-msg" aria-live="polite"></div>
<div class="race-lines" aria-label="当前执行语句"></div>`;

const find = selector => panel.querySelector(selector);
const svg = find("svg");
const range = find("input");
const [prev, next, play, reset] = panel.querySelectorAll("[data-act]");
const switches = panel.querySelectorAll("[aria-pressed]");
const start = ["ListNode* slow = head;", "ListNode* fast = head;"];
const loop = ["while (fast != nullptr && fast->next != nullptr)", "    slow = slow->next;", "    fast = fast->next->next;"];
if (cycle) loop.push("    if (slow == fast)");
const locate = ["ListNode* p = head;", "while (p != slow)", "    p = p->next;", "    slow = slow->next;"];
const name = node => node || "nullptr";
let count, entry, steps, index, timer;

function trace(mode) {
    count = !cycle && mode === 1 ? 6 : 5;
    entry = cycle && mode === 0 ? 3 : 0;
    const jump = from => from === count ? entry : from + 1;
    let slow = 1, fast = 1, p = 0, round = 0;
    steps = [];
    function save(lines, line, phase, msg, trail = []) {
        steps.push({slow, fast, p, lines, line, phase, msg, trail});
    }
    save(start, 0, "起点", "让 slow 指向第一个节点。");
    save(start, 1, "起点", cycle ? "fast 也从 1 出发。先移动再比较，起点重合不能说明有环。" : "fast 也从 1 出发。观察它走两步时，slow 走了多远。");
    while (fast && jump(fast)) {
        const phase = "第 " + (++round) + " 轮";
        save(loop, 0, phase, "fast 在 " + fast + "，它的下一个节点是 " + jump(fast) + "，可以继续。");
        const from = slow;
        slow = jump(slow);
        save(loop, 1, phase, "slow 走一步，从 " + from + " 到 " + slow + "。", [from]);
        const path = [fast, jump(fast)];
        fast = jump(path[1]);
        save(loop, 2, phase, "fast 走两步，" + [...path, name(fast)].join(" → ") + "。", path);
        if (!cycle) continue;
        save(loop, 3, slow === fast ? "首次相遇" : phase, slow === fast ?
            "两个指针在 " + slow + " 相遇。已经确定有环，还要找到入口。" : "两个指针指向不同节点，继续找相遇点。");
        if (slow !== fast) continue;
        p = 1;
        save(locate, 0, "找入口", "让 p 回到表头，slow 留在 " + slow + "。接下来不再移动 fast。");
        while (p !== slow) {
            save(locate, 1, "找入口", "p 和 slow 还没相遇，这一轮各走一步。");
            const a = p;
            p = jump(p);
            save(locate, 2, "找入口", "p 从 " + a + " 走到 " + p + "，接着移动 slow。", [a]);
            const b = slow;
            slow = jump(slow);
            save(locate, 3, "找入口", b === count ? "沿着 5 指回 3 的箭头，slow 也到达了入口 3。" : "slow 从 " + b + " 走到 " + slow + "。", [b]);
        }
        save(locate, 1, "再次相遇", "p 和 slow 都在 " + p + "，退出循环。");
        save(["return p;"], 0, "环入口", "返回节点 " + p + "。第一次相遇在 " + fast + "，入口在 " + p + "。");
        return;
    }
    save(loop, 0, "停止", fast ? "fast 停在尾节点 " + fast + "，fast->next 为空。" : "fast 已经是 nullptr，不能继续向后走。");
    if (cycle) save(["return nullptr;"], 0, "无环", "到达链表末尾，没有环，返回 nullptr。");
    else save(["return slow;"], 0, "中点", "slow 走了 " + round + " 步，返回" + (count % 2 ? "中点 " : "第二个中点 ") + slow + "。");
}

function draw(s, forward) {
    const point = node => 46 + ((node || count + 1) - 1) * (entry ? 106 : 468 / count);
    const second = s.p || s.fast;
    const hasSecond = s.lines !== start || s.line === 1;
    const secondColor = s.p ? "var(--hit)" : "var(--fast)";
    const slowColor = "var(--slow)";
    const last = index === steps.length - 1;
    const result = cycle ? s.p : s.slow;
    const direction = s.line === 2 ? secondColor : slowColor;
    let html = "";
    svg.setAttribute("viewBox", "0 0 560 " + (entry ? 190 : 152));
    const path = (d, color, width=2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
    for (let i=1; i<=count; ++i) {
        const a = point(i), b = point(i === count ? entry : i+1);
        const turn = entry && i === count;
        const edge = turn ?
            `M${a+23} 76 H516 Q544 76 544 104 V140 Q544 170 514 170 H241 Q215 170 215 144 V123 Q215 112 225 104 L${b-21} 93` :
            `M${a+23} 76 H${b-(i===count?33:25)}`;
        const tip = turn ? `M${b-31} 94 l10 -1 -4 9` : `M${b-(i===count?41:33)} 71 l8 5 -8 5`;
        const hop = s.trail.indexOf(i);
        const color = hop < 0 ? "var(--muted)" : direction;
        html += path(edge, color, hop < 0 ? 1.7 : 2.8) + path(tip, color);
        if (hop >= 0 && forward && !doc.defaultView.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            html += `<circle r="4.5" fill="${color}" visibility="hidden"><set attributeName="visibility" to="visible" begin="${hop*.32}s" dur=".32s"/><animateMotion path="${edge}" begin="${hop*.32}s" dur=".32s"/></circle>`;
        }
    }
    for (let n=1; n<=count; ++n) {
        const x = point(n);
        const active = n === s.slow || (hasSecond && n === second);
        const color = last && n === result ? "var(--hit)" : n === s.slow ? slowColor : active ? secondColor : "var(--muted)";
        html += `<circle cx="${x}" cy="76" r="20" stroke="${color}" stroke-width="${active?2.6:1.4}" fill="${active?'color-mix(in srgb,'+color+' 14%,var(--paper))':'var(--paper)'}"/>`;
        if (n === s.slow && hasSecond && n === second && !last) {
            html += path(`M${x-20} 76 a20 20 0 0 0 40 0`,secondColor,2.6);
        }
        html += `<text x="${x}" y="83" fill="${active?color:'var(--ink)'}">${n}</text>`;
    }
    if (!entry) html += `<text x="${point(0)}" y="82" class="race-null" fill="${second?'var(--muted)':secondColor}">nullptr</text>`;
    function pointer(node, label, top, color) {
        const x = point(node);
        const y = top ? 49 : node ? 103 : 92;
        const txt = label + " = " + name(node);
        html += `<text x="${node?x:485}" y="${top?20:142}" class="race-label" fill="${color}">${txt}</text>`;
        html += path(`M${x} ${top?28:123} V${y} m-5 ${top?-7:7} L${x} ${y} l5 ${top?-7:7}`,color,2.2);
        return txt;
    }
    let alt = pointer(s.slow, "slow", true, last && result ? "var(--hit)" : slowColor);
    if (hasSecond) alt += "，" + pointer(second, s.p ? "p" : "fast", false, secondColor);
    svg.setAttribute("aria-label", alt + (entry ? "，节点 5 指向节点 3" : "，链表共有 " + count + " 个节点"));
    svg.innerHTML = html;
    // SVG 的时间轴从页面加载时开始，每步要让新加入的轨迹从零开始。
    if (forward && s.trail.length) svg.setCurrentTime(0);
}

function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = "自动播放";
}
function show(i, forward = false) {
    index = i;
    const s = steps[i];
    prev.disabled = i === 0;
    next.disabled = i === steps.length - 1;
    if (next.disabled) stop();
    range.value = i;
    range.style.setProperty("--progress", 100*i/(steps.length-1) + "%");
    find(".race-count").textContent = (i+1) + " / " + steps.length + " 步";
    find(".race-msg").innerHTML = `<b class="${next.disabled?'done':''}">${s.phase}</b>${s.msg}`;
    const code = find(".race-lines");
    const rows = s.lines.map((line, j) => {
        const row = doc.createElement("div");
        row.textContent = line;
        if (j === s.line) row.className = "race-active";
        return row;
    });
    function brace(text) {
        const row = doc.createElement("div");
        row.textContent = text;
        return row;
    }
    if (s.lines === loop || s.lines === locate) {
        rows.splice(s.lines === loop ? 1 : 2, 0, brace("{"));
        if (cycle && s.lines === loop) rows.push(brace("    { … }"));
        rows.push(brace("}"));
    }
    code.replaceChildren(...rows);
    draw(s, forward);
}
function select(mode) {
    stop();
    switches.forEach((btn, i) => btn.setAttribute("aria-pressed", String(i === mode)));
    trace(mode);
    range.max = steps.length - 1;
    show(0);
}
switches.forEach((btn, i) => btn.onclick = () => select(i));
prev.onclick = () => { stop(); show(index-1); };
next.onclick = () => { stop(); show(index+1, true); };
reset.onclick = () => { stop(); show(0); };
range.oninput = () => { stop(); show(Number(range.value)); };
play.onclick = () => {
    if (timer) return stop();
    if (next.disabled) show(0);
    play.textContent = "暂停";
    timer = setInterval(() => panel.isConnected && panel.getClientRects().length ? show(index+1, true) : stop(), 1400);
};
dv.component.register(stop);
select(0);

