// 同一组行程，对照力扣 1094 的两个容量示例。
const trips = [[2,1,5], [3,3,7]];
const maxEnd = Math.max(...trips.map(trip => trip[2]));
const diff = Array(maxEnd + 1).fill(0);
const positions = diff.map((_, i) => i);
const counts = [], steps = [];
let currSum = 0;

function frame(phase, msg, code, vars, row = -1, mark = -1, pos = -1) {
    const cell = (text, cls="") => '<span class="' + cls + '">' + text + '</span>';
    const axis = text => cell(text,"axis");
    const cells = [axis("位置"), ...positions.map(i => cell(i, i===pos ? "read" : ""))];
    trips.forEach(([cnt,start,end], j) => {
        cells.push(axis("第" + (j+1) + "批"));
        for (const i of positions) {
            const on = start <= i && i < end;
            cells.push(on ? cell(cnt, j===row || i===pos ? "read" : "past") : axis("·"));
        }
    });
    cells.push(axis("diff"), ...positions.map(i => cell(diff[i]>0 ? "+"+diff[i] : diff[i],
        i===mark ? "write" : i===pos ? "read" : "")));
    cells.push(axis("人数"), ...positions.map(i => cell(counts[i] ?? "·",
        i===pos ? "read" : counts[i]===5 ? "write" : counts[i]!==undefined ? "past" : "")));
    const status = [4,5].map(capacity => {
        const fail = counts.findIndex(x => x>capacity);
        if (fail>=0) return cell(capacity + " 座 · false","write");
        if (pos===maxEnd) return cell(capacity + " 座 · true","final");
        return cell(capacity + " 座 · " + (pos<0 ? "待检查" : currSum + "/" + capacity),pos<0 ? "" : "read");
    });
    const hint = row>=0 ? "蓝色为乘车路段，橙色为刚修改的差分值" :
        pos<0 ? "每列表示离开该位置时，两批乘客各占多少座位" :
        pos===maxEnd ? "全程最多 5 人，4 座超载，5 座刚好坐满" : pos>=3 ? "4 座车在位置 3 已超载，继续检查 5 座车" : "两种容量都能坐下，继续向右累加";
    const scene = '<div class="aw-grid" style="grid-template-columns:3em repeat(8,minmax(0,1fr))">'
        + cells.join("") + '</div><div class="aw-grid" style="grid-template-columns:1fr 1fr">'
        + status.join("") + '</div><div class="aw-key">' + hint + '</div>';
    steps.push({phase,msg,code,vars,scene});
}

frame("准备","第一批 2 人从 1 坐到 5，第二批 3 人从 3 坐到 7。先记上下车人数，再检查座位够不够。",
      "vector<int> diff(maxEnd + 1, 0);","maxEnd = 7　｜　capacity = 4 或 5");
trips.forEach(([cnt,start,end],j)=>{
    const vars = "cnt = " + cnt + "　｜　start = " + start + "　｜　end = " + end;
    diff[start] += cnt;
    frame("上车","第 " + (j+1) + " 批在位置 " + start + " 上车，从这里开始多 " + cnt + " 人。",
          "diff[start] += cnt;",vars,j,start);
    diff[end] -= cnt;
    frame("下车","位置 " + end + " 已经下车，最后占座的是从 " + (end-1) + " 到 " + end + " 的路段。",
          "diff[end] -= cnt;",vars,j,end);
});
for (const i of positions) {
    const prev = currSum;
    currSum += diff[i];
    counts.push(currSum);
    const msg = [
        "从位置 0 开始，车上还没有人。",
        "第一批 2 人上车，车上有 2 人。",
        "没有人上下车。变化量为 0，车上仍有 2 人。",
        "又上来 3 人。4 座车超载，5 座车刚好坐满。",
        "两批乘客还在车上。5 等于容量，没有超载。",
        "第一批 2 人下车，只剩第二批的 3 人。因此要在位置 5 减去 2。",
        "没有人上下车，车上仍有 3 人。",
        "最后 3 人下车。示例二全程最多 5 人，返回 true。"
    ][i];
    const formula = prev + (diff[i]<0 ? " − " : " + ") + Math.abs(diff[i]) + " = " + currSum;
    const code = i===3 ? "if (currSum > capacity)\n{\n    return false;\n}" :
        i===maxEnd ? "return true;" : "currSum += diff[i];";
    frame("位置 " + i,msg,code,"i = " + i + "　｜　currSum = " + formula,-1,-1,i);
}
await dv.view("images1/演示资源/步骤播放器", {title:"拼车 · 4 座和 5 座的区别",steps});
