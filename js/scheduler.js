"use strict";
/* Pure scheduling engine (no DOM access). simulate(processes, type, quantum) -> {rows, timeline, summary}.
   type: FCFS | SJF | SRTF | Priority | Priority-P | RR */
function validate(ps,q){if(!ps.length)throw Error("Add at least one process.");if(ps.length>20)throw Error("Maximum 20 processes.");if(!Number.isInteger(q)||q<1||q>100)throw Error("Quantum must be 1–100.");const names=new Set();for(const p of ps){if(!p.id.trim())throw Error("Process IDs cannot be blank.");if(names.has(p.id))throw Error("Process IDs must be unique.");names.add(p.id);for(const k of ["arrival","burst","priority"]){if(!Number.isInteger(p[k]))throw Error("All values must be whole numbers.");}if(p.arrival<0||p.arrival>1000||p.burst<1||p.burst>1000||p.priority<1||p.priority>1000)throw Error("Arrival 0–1000, burst 1–1000, priority 1–1000.");}}
function simulate(ps,type,q){
 validate(ps,q);
 const items=ps.map((p,i)=>({...p,index:i,remaining:p.burst,first:null,completion:null})), timeline=[];
 let time=0,done=0;
 const push=(id,start,end)=>{if(end<=start)return;const prev=timeline[timeline.length-1];if(prev&&prev.id===id&&prev.end===start)prev.end=end;else timeline.push({id,start,end});};
 const pick=(ready)=>ready.sort((a,b)=>type==="FCFS"?(a.arrival-b.arrival||a.index-b.index):type==="SJF"?(a.burst-b.burst||a.arrival-b.arrival||a.index-b.index):(a.priority-b.priority||a.arrival-b.arrival||a.index-b.index))[0];
 if(type==="SRTF"||type==="Priority-P"){
  // Reconsider after every one-unit interval so newly arrived processes can preempt.
  while(done<items.length){
   const ready=items.filter(p=>p.remaining>0&&p.arrival<=time);
   if(!ready.length){const next=Math.min(...items.filter(p=>p.remaining>0).map(p=>p.arrival));push("Idle",time,next);time=next;continue;}
   ready.sort((a,b)=>type==="SRTF"?(a.remaining-b.remaining||a.arrival-b.arrival||a.index-b.index):(a.priority-b.priority||a.arrival-b.arrival||a.index-b.index));
   const p=ready[0];if(p.first===null)p.first=time;
   push(p.id,time,time+1);time++;p.remaining--;
   if(p.remaining===0){p.completion=time;done++;}
  }
 }else if(type!=="RR"){
 while(done<items.length){
 const ready=items.filter(p=>p.completion===null&&p.arrival<=time);
 if(!ready.length){const next=Math.min(...items.filter(p=>p.completion===null).map(p=>p.arrival));push("Idle",time,next);time=next;continue;}
 const p=pick(ready);p.first=time;push(p.id,time,time+p.burst);time+=p.burst;p.completion=time;done++;
 }
 }else{
 const arrivals=[...items].sort((a,b)=>a.arrival-b.arrival||a.index-b.index);
 const queue=[];let ai=0;
 const enqueue=()=>{while(ai<arrivals.length&&arrivals[ai].arrival<=time)queue.push(arrivals[ai++]);};
 while(done<items.length){
 enqueue();
 if(!queue.length){const next=arrivals[ai].arrival;push("Idle",time,next);time=next;enqueue();}
 const p=queue.shift();if(p.first===null)p.first=time;
 const length=Math.min(q,p.remaining);push(p.id,time,time+length);time+=length;p.remaining-=length;
 enqueue();if(p.remaining>0)queue.push(p);else{p.completion=time;done++;}
 }
 }
 const rows=items.map(p=>({id:p.id,arrival:p.arrival,burst:p.burst,priority:p.priority,first:p.first,completion:p.completion,turnaround:p.completion-p.arrival,waiting:p.completion-p.arrival-p.burst,response:p.first-p.arrival}));
 const start=0,end=time,elapsed=end-start,busy=items.reduce((s,p)=>s+p.burst,0);
 const mean=k=>rows.reduce((s,p)=>s+p[k],0)/rows.length;
 return {type,quantum:q,rows,timeline,summary:{avgWaiting:mean("waiting"),avgTurnaround:mean("turnaround"),avgResponse:mean("response"),utilization:100*busy/elapsed,throughput:items.length/elapsed,makespan:elapsed,finish:end}};
}
