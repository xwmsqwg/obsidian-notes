// 固定输入，逐步记录本题的状态。由笔记库原有的播放器控制进度。
const steps = [];
let title;
function step(phase, msg, code, vars, scene) {
    steps.push({phase, msg, code, vars, scene});
}
const cell = (value, style = "") => '<span class="' + style + '">' + value + '</span>';
const label = value => cell(value, "axis");
const grid = (cols, cells) => '<div class="aw-grid" style="grid-template-columns:' + cols + '">' + cells.join("") + '</div>';
const caption = text => '<div class="aw-key">' + text + '</div>';
const list = a => "[" + a.join(", ") + "]";

if (input === 1) {
    title = "两数之和 · 先查再存";
    const nums = [3, 2, 4], target = 6, index = new Map();
    function scene(i, hit, saved) {
        const active = j => j === hit ? "final" : j === i ? "read" : j < i ? "past" : "";
        const table = [...index];
        return grid("4em repeat(3,1fr)", [
            label("下标"), ...nums.map((_, j) => label(j)),
            label("nums"), ...nums.map((x, j) => cell(x, active(j)))
        ]) + caption("哈希表　·　数值 → 下标") +
        grid("repeat(2,1fr)", [0,1].map(k => {
            if (!table[k]) return cell("—","axis");
            const [value, pos] = table[k];
            return cell(value + " → " + pos, pos === hit ? "final" : saved && pos === i ? "write" : "");
        }));
    }
    step("准备","目标和为 6。蓝色标出当前数，绿色标出在左边找到的数。","unordered_map<int, int> index;","target = 6　｜　表为空",scene(-1));
    for (let i = 0; i < nums.length; i++) {
        const remain = target - nums[i], hit = index.get(remain);
        const vars = "i = " + i + "　｜　remain = 6 − " + nums[i] + " = " + remain;
        step("查找", hit !== undefined ? "表里有 " + remain + "，对应下标 " + hit + "。" :
             i === 0 ? "要找另一个 3。此时表为空，当前的 3 不能和自己相加。" : "要找 4，表里只有 3。", 
             "auto it = index.find(remain);",vars,scene(i,hit));
        if (hit !== undefined) {
            step("返回","2 + 4 = 6。题目要的是这两个数的下标。","return {it->second, i};","答案 = " + list([hit,i]),scene(i,hit));
            break;
        }
        index.set(nums[i],i);
        step("存入","记下 " + nums[i] + " 的下标 " + i + "，供右边的数查询。","index[nums[i]] = i;",vars,scene(i,undefined,true));
    }
}

if (input === 303) {
    title = "一维前缀和 · 区间 [2, 4]";
    const nums = [1,2,3,4,5,6], sums = [0], columns = [0,1,2,3,4,5,6];
    function scene(i, query = 0) {
        return grid("3.9em repeat(7,minmax(0,1fr))", [
            label("下标"), ...columns.map(j=>label(j)),
            label("nums"), ...nums.map((x,j) => cell(x, query ? (j <= 4 && (query === 1 || j >= 2) ? query === 1 ? "read" : "final" : "") : j === i ? "read" : "")),label(""),
            label("preSum"), ...columns.map(j=>cell(sums[j] ?? "·", query ? (j === 5 ? "read" : j === 2 && query >= 2 ? "write" : "") : j === i+1 ? "write" : j === i ? "read" : ""))
        ]) + caption(query ? (query === 1 ? "先取前 5 项" : "减去前 2 项　·　绿色是保留的区间") : "蓝色为加数　·　橙色为新写入的和");
    }
    step("起点","前 0 个数的和为 0。数组多开一格，最后一格才能存下全部 6 个数的和。","preSum.resize(n + 1, 0);","preSum[0] = 0",scene(-1));
    nums.forEach((x,i)=>{
        sums.push(sums[i]+x);
        step("累加","把下标 " + i + " 的数加进去，得到前 " + (i+1) + " 个数的和。","preSum[i + 1] = preSum[i] + nums[i];",
             "preSum[" + (i+1) + "] = " + sums[i] + " + " + x + " = " + sums[i+1],scene(i));
    });
    step("取右端","下标 4 的数是第 5 个数，取前 5 项的和 15。","preSum[right + 1]","right = 4　｜　preSum[5] = 15",scene(-1,1));
    step("减左侧","减掉下标 0 和 1 的数，剩下下标 2、3、4，区间和为 12。","return preSum[right + 1] - preSum[left];","preSum[5] − preSum[2] = 15 − 3 = 12",scene(-1,2));
}

if (input === 20) {
    title = "有效的括号 · 对比第三个字符";
    const cases = ["([])","([)]"].map(s=>({s, stack:[], state:"空栈", failed:false}));
    function scene(i) {
        return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' + cases.map(({s,stack,state,failed})=>{
            const k = failed ? 2 : i;
            const row = grid("repeat(4,1fr)",[...s].map((currChar,j)=>cell(currChar,j===k ? failed?"write":"read" : j<k?"past":"")));
            const column = grid("3em 3.2em", [1,0].flatMap(j=>[
                label(j === stack.length-1 ? "栈顶" : ""),
                cell(stack[j] ?? "·",j === stack.length-1 ? failed?"write":"read" : "")
            ]));
            return '<div>' + row + '<div style="width:7em;margin:10px auto 0">' + column + '</div>' + caption(state) + '</div>';
        }).join("") + '</div>';
    }
    step("对照","两边各有四个字符，分别从空栈开始。观察第三个字符。","stack<char> st;","左：([])　｜　右：([)]",scene(-1));
    for (let i=0;i<4;i++) {
        for (const c of cases) {
            if (c.failed) continue;
            const currChar = c.s[i], need = {")":"(","]":"[","}":"{"}[currChar];
            if (!need) {
                c.stack.push(currChar);
                c.state = currChar + " 入栈";
            } else if (c.stack.at(-1) === need) {
                c.stack.pop();
                c.state = need + currChar + " 配对，弹栈";
            } else {
                c.failed = true;
                c.state = "不匹配 · false";
            }
        }
        if (i<2) step("入栈",i===0?"两侧都读到左圆括号，压入栈中。":"再压入左方括号。下一次配对只能看栈顶的 [。","st.push(currChar);","两边栈顶都是 " + cases[0].s[i],scene(i));
        else if (i===2) step("分歧","左边的方括号配对成功。右边读到右圆括号，栈顶却是左方括号，立即返回 false。","st.empty() || st.top() != match[currChar]","左：弹出 [　｜　右：停止",scene(i));
        else step("弹栈","左边最后一个 ) 和 ( 配对，栈已清空。右边在上一步就已结束。","st.pop();","左：栈空　｜　右：false",scene(i));
    }
    cases[0].state="栈空 · true";
    step("结束","左边读完且栈空，所有括号都已配对。","return st.empty();","左：true　｜　右：false",scene(4));
}

if (input === 933) {
    title = "请求队列 · 左端点也算";
    const q = [], times = [1,100,3001,3002], answers = [];
    function scene(t, phase) {
        const row = Array.from({length:4},(_,i)=>q[i]);
        return caption("队头出队　←　时间从左到右递增　←　队尾入队") +
            grid("repeat(4,1fr)", [
                ...row.map(x=>cell(x ?? "·", x===undefined ? "" : x<t-3000?"write": x===t-3000?"final": x===t?"read":"")),
                ...row.map(x=>label(x===undefined ? "" : x<t-3000?"过期":x===t-3000?"左端点":x===t?"新请求":"有效"))
            ]) + grid("4em repeat(4,1fr)", [
                label("时间"), ...times.map(x=>label(x)),
                label("返回值"), ...times.map((x,i)=>cell(answers[i] ?? "·",t===x && phase==="count"?"final":""))
            ]);
    }
    step("准备","依次收到四次请求。每次都要统计包含当前时刻在内的最近 3000 毫秒的请求。","queue<int> q;","q = []",scene(0));
    for (const t of times) {
        q.push(t);
        const start = t-3000, range = "t = " + t + "　｜　窗口 [" + start + ", " + t + "]";
        step("入队","新请求 " + t + " 加到队尾，左端点移到 " + start + "。","q.push(t);",range,scene(t));
        while (q[0] < start) {
            const old = q.shift();
            step("出队",old + " 小于左端点 " + start + "，移除它。再检查队头 " + q[0] + "，仍在窗口内。","q.pop();",range,scene(t));
        }
        answers.push(q.length);
        step("计数",t===3001?"1 恰好等于 3001 − 3000，仍在闭区间内，保留它。":"队头没有过期，后面的请求也都有效。","return q.size();",range + "　｜　返回 " + q.length,scene(t,"count"));
    }
}

if (input === 1046) {
    title = "大根堆 · 每次只取堆顶";
    const heap = [2,7,4,1,8,1];
    const swap = (i,j) => { [heap[i],heap[j]] = [heap[j],heap[i]]; };
    function down(i) {
        while (2*i+1 < heap.length) {
            let child = 2*i+1;
            if (heap[child+1] > heap[child]) child++;
            if (heap[i] >= heap[child]) break;
            swap(i,child);
            i = child;
        }
    }
    function pop() {
        swap(0,heap.length-1);
        const top = heap.pop();
        down(0);
        return top;
    }
    function push(x) {
        heap.push(x);
        let i = heap.length-1;
        while (i>0) {
            const p = (i-1)>>1;
            if (heap[p] >= heap[i]) break;
            swap(p,i);
            i=p;
        }
        return i;
    }
    function scene(mark, removed) {
        const pos = [[160,23],[86,77],[234,77],[49,131],[123,131],[197,131]];
        let graph = '<svg viewBox="0 0 320 155" role="img" aria-label="大根堆，按层排列为 ' + list(heap) + '">';
        heap.forEach((_,i)=>{
            if (!i) return;
            const [x,y]=pos[i],[a,b]=pos[(i-1)>>1];
            graph+='<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="var(--dim)" stroke-width="1.5" opacity=".62"/>';
        });
        heap.forEach((value,i)=>{
            const [x,y]=pos[i], color=i===mark?"gold":i===0?"blue":"dim";
            graph+='<g transform="translate('+x+' '+y+')" class="'+(i===mark?'write':'')+'"><circle r="18" stroke="var(--'+color+')" stroke-width="1.7" fill="var(--paper)"/><text y="6" font-size="18" fill="var(--'+(i===mark||i===0?color:"fg")+')">'+value+'</text></g>';
        });
        return graph+'</svg>'+caption(removed || "蓝色为堆顶　·　橙色为新放回的石头");
    }
    for (let i=(heap.length>>1)-1;i>=0;i--) down(i);
    step("建堆","把 [2, 7, 4, 1, 8, 1] 建成大根堆。每个父节点都不小于孩子，8 在堆顶。","priority_queue<int> maxHeap(stones.begin(), stones.end());","按层查看 " + list(heap),scene());
    let round = 0;
    while (heap.length > 1) {
        const turn = "第 " + (++round) + " 轮";
        const first = pop();
        step(turn,"取走 " + first + "，堆调整后，新的堆顶 " + heap[0] + " 就是原来第二重的石头。","int first = maxHeap.top();  maxHeap.pop();","first = " + first,scene(-1,"已取出 " + first + "　·　再取一次堆顶"));
        const second = pop(), remain=first-second;
        const formula = first + " − " + second + " = " + remain;
        step(turn,"取走 " + second + "。两块石头碰撞，计算重量差。","int second = maxHeap.top();  maxHeap.pop();","first = " + first + "　｜　second = " + second,scene(-1,"已取出 " + first + " 和 " + second));
        if (remain) {
            const mark=push(remain);
            step("放回","将差值 " + remain + " 放回堆中，重新比较下一轮的重量。","maxHeap.push(first - second);",formula,scene(mark));
        } else {
            step("抵消","两块石头同样重，都消失了。无需把 0 放回堆。","if (first != second)",formula,scene());
        }
    }
    step("结束","只剩一块石头，返回它的重量。","return maxHeap.empty() ? 0 : maxHeap.top();","答案 = " + heap[0],scene(-1,"只剩堆顶"));
}

await dv.view("images1/演示资源/步骤播放器", {title,steps});