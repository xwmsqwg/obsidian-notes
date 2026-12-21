const steps=[];
const id=input;
const text=a=>a.length?a.join(" → "):"∅";
let title,result;
// 用下标跟踪节点身份，重复值的节点也能单独标记。
function row(label,values,top=-1,bottom=-1,tags=["",""],done=false) {
    const start=87, gap=Math.min(82,410/Math.max(1,values.length-1));
    const x=i=>start+gap*i;
    let img=`<text x="34" y="51" font-size="13" fill="var(--dim)">${label}</text>`;
    for(const [i,v] of values.entries()){
        const color=done?"var(--green)":i===top?"var(--blue)":i===bottom?"var(--gold)":"var(--dim)";
        if(i){
            const a=x(i-1)+21,b=x(i)-22;
            img+=`<path d="M${a} 46 H${b} m-7 -5 l7 5 -7 5" stroke="var(--dim)" stroke-width="1.8" fill="none"/>`;
        }
        img+=`<g class="${i===top||i===bottom?"current":""}"><circle cx="${x(i)}" cy="46" r="17" fill="var(--paper)" stroke="${color}" stroke-width="2"/><text x="${x(i)}" y="52" fill="${color==='var(--dim)'?'var(--fg)':color}" font-size="16">${v}</text></g>`;
        if(i===top)img+=`<text x="${x(i)}" y="18" font-size="15" fill="var(--blue)">${tags[0]}</text>`;
        if(i===bottom)img+=`<text x="${x(i)}" y="85" font-size="15" fill="var(--gold)">${tags[1]}</text>`;
    }
    return `<svg viewBox="0 0 542 94" role="img" aria-label="${label} ${text(values)}">${img}</svg>`;
}
function save(phase,msg,code,vars,scene){steps.push({phase,msg,code,vars,scene});}
if(id===19){
    title="删除倒数第 2 个节点";
    const nodes=["D",1,2,3,4,5,"∅"];
    let slow=0,fast=0;
    function frame(phase,msg,code){
        save(phase,msg,code,`D = dummy    slow = ${nodes[slow]}    fast = ${nodes[fast]==="∅"?"nullptr":nodes[fast]}`,
             row("链表",nodes,slow,fast,["slow","fast"]));
    }
    frame("起点","从哨兵 D 出发，要让 slow 停在待删节点前面。","ListNode* fast = &dummy;");
    for(let i=1;i<=3;i++){
        fast++;
        frame("拉开距离",`fast 先走 n + 1 步，已走 ${i} / 3 步。`,"fast = fast->next;");
    }
    while(fast<nodes.length-1){
        fast++;slow++;
        frame("同步",`间距保持 3 步，slow 移到 ${nodes[slow]}。`,"fast = fast->next;  slow = slow->next;");
    }
    nodes.splice(slow+1,1);fast--;
    frame("改链接","fast 到达空指针，令 3 直接指向 5，跳过节点 4。","slow->next = slow->next->next;");
    result=nodes.slice(1,-1);
    save("结果","返回哨兵后的第一个节点。","return dummy.next;",text(result),row("结果",result,-1,-1,[],true));
} else if(id===82){
    title="有序链表 · 整组删除";
    const nodes=["D",1,2,2,3,3,4];
    let cur=0;
    const frame=(phase,msg,code)=>save(phase,msg,code,`D = dummy    cur = ${nodes[cur]}    cur->next = ${nodes[cur+1]}`,row("链表",nodes,cur,cur+1,["cur","next"]));
    frame("起点","让 cur 在前面，观察后两个节点。","ListNode* cur = &dummy;");
    while(cur+2<nodes.length){
        const val=nodes[cur+1];
        if(nodes[cur+2]===val){
            frame("重复",`连续出现两个 ${val}，记住这个值。`,"int val = cur->next->val;");
            while(nodes[cur+1]===val){
                nodes.splice(cur+1,1);
                frame("跳过",`跳过一个 ${val}，cur 留在原位。`,"cur->next = cur->next->next;");
            }
        }else{
            cur++;
            frame("保留",`${val} 只出现一次，cur 前进一步。`,"cur = cur->next;");
        }
    }
    result=nodes.slice(1);
    save("结果","只剩一个待检查的节点，可以直接保留。","return dummy.next;",text(result),row("结果",result,-1,-1,[],true));
} else if(id===160){
    title="交换起点 · 找第一个公共节点";
    const A=["A1","A2","C1","C2"],B=["B1","B2","B3","C1","C2"];
    const pPath=[...A,"∅",...B],qPath=[...B,"∅",...A];
    const lines=[["A1","A2"],["B1","B2","B3"],["C1","C2"]];
    const pos={A1:[117,42],A2:[191,42],B1:[43,155],B2:[117,155],B3:[191,155],C1:[314,98],C2:[392,98],"∅":[480,98]};
    function graph(p,q){
        let svg="";
        for(const a of [...lines[0],...lines[1],...lines[2]]){
            const arr=A.includes(a)?A:B;
            const b=arr[arr.indexOf(a)+1]||"∅";
            const [x,y]=pos[a],[u,v]=pos[b],ang=Math.atan2(v-y,u-x)*180/Math.PI;
            svg+=`<path transform="translate(${x} ${y}) rotate(${ang})" d="M21 0 H${Math.hypot(u-x,v-y)-23} m-7 -5 l7 5 -7 5" stroke="var(--dim)" stroke-width="2" fill="none"/>`;
        }
        for(const [name,[x,y]] of Object.entries(pos)){
            const color=name===p&&p===q?"var(--green)":name===p?"var(--blue)":name===q?"var(--gold)":"var(--dim)";
            svg+=`<circle cx="${x}" cy="${y}" r="19" stroke="${color}" stroke-width="2" fill="var(--paper)"/><text x="${x}" y="${y+6}" font-size="16" fill="var(--fg)">${name}</text>`;
            if(name===p)svg+=`<text x="${x}" y="${y-26}" fill="var(--blue)" font-size="17">p</text>`;
            if(name===q)svg+=`<text x="${x}" y="${y+37}" fill="var(--gold)" font-size="17">q</text>`;
        }
        return `<svg viewBox="0 0 520 200" role="img" aria-label="A 和 B 从 C1 起共享尾部">${svg}</svg>`;
    }
    for(let i=0;i<pPath.length;i++){
        const p=pPath[i],q=qPath[i],hit=p===q;
        const msg=hit?"两者指向同一个 C1 节点，这是公共尾部的起点。":pPath[i-1]==="∅"?"p 换到链表 B 的头节点。":qPath[i-1]==="∅"?"q 换到链表 A 的头节点。":p==="∅"||q==="∅"?"先停在空指针，下一轮才换到另一条链表。":i?"两指针各向后移动一次，继续比较节点地址。":"p 从 A1 出发，q 从 B1 出发。C1、C2 是共享的节点。";
        save(hit?"相交":"第 "+i+" 轮",msg,hit?"return p;":i?"p = p == nullptr ? headB : p->next;\nq = q == nullptr ? headA : q->next;":"ListNode* p = headA;  ListNode* q = headB;",`p = ${p}    q = ${q}`,graph(p,q));
        if(hit){result=p;break;}
    }
} else if(id===21){
    title="尾插法 · 合并有序链表";
    const a=[1,3,5],b=[2,3,4],out=["D"];
    function capture(phase,msg,code){
        const scene=row("list1",a.length?a:["∅"],0,-1,["首",""])+row("list2",b.length?b:["∅"],-1,0,["","首"])+row("已接",out,out.length-1,-1,["tail",""]);
        save(phase,msg,code,"D = dummy    tail = "+out.at(-1),scene);
    }
    capture("起点","先让 tail 指向哨兵 D。","ListNode* tail = &dummy;");
    while(a.length&&b.length){
        const useA=a[0]<=b[0],from=useA?"list1":"list2",n=useA?a.shift():b.shift();
        out.push(n);
        capture("尾插",`取 ${from} 的 ${n} 接到尾部，移动该链表的头指针和 tail。`,`tail->next = ${from};  ${from} = ${from}->next;\ntail = tail->next;`);
    }
    result=out.slice(1).concat(a,b);
    save("接余段","list2 已空，直接接上 list1 剩余部分。返回 dummy.next。","tail->next = list1 != nullptr ? list1 : list2;",text(result),row("结果",result,-1,-1,[],true));
} else if(id===148){
    title="归并排序 · 先断开，再合并";
    const calls=[];
    function sort(a){
        calls.push(a);
        const vars=()=>calls.map(x=>"["+x.join(",")+"]").join(" → ");
        if(a.length===1){
            save("返回","只剩一个节点，已经有序。","return head;",vars(),row("当前",a,0,-1,["head",""]));
            calls.pop();return a;
        }
        const k=Math.ceil(a.length/2);
        save("找中点","fast 从第二个节点出发，slow 停在左段末尾。","ListNode* right_head = slow->next;",vars(),row("当前",a,k-1,k,["slow","right_head"]));
        const l=a.slice(0,k),r=a.slice(k);
        save("断链","保存右段起点后断链，先递归左边，再递归右边。","slow->next = nullptr;",vars(),row("左段",l)+row("右段",r));
        const left=sort(l),right=sort(r),merged=[];
        const scene=row("left",left)+row("right",right);
        while(left.length&&right.length)merged.push(left[0]<=right[0]?left.shift():right.shift());
        merged.push(...left,...right);
        save("归并","从两段中依次取较小的头节点，合并成 "+text(merged)+"。","return mergeTwoLists(left, right);",vars(),scene+row("返回",merged,-1,-1,[],true));
        calls.pop();return merged;
    }
    result=sort([4,2,1,3]);
}
await dv.view("images1/演示资源/步骤播放器",{title,steps});
