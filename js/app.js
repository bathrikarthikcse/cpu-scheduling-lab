"use strict";
/* UI, state, rendering, live simulator and export. Depends on data.js and scheduler.js. */
let processes=[],quantum=2,last=[],metric="avgWaiting",seq=0;
let animationTimer=null,animationTime=0,animationAlgorithm="FCFS",animationPlaying=false;
const el=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=x=>Number(x).toFixed(2);
function loadPreset(k){processes=(presets[k]||presets.mixed).map((r,i)=>({id:"P"+(i+1),arrival:r[0],burst:r[1],priority:r[2],uid:++seq}));refresh();}
function refresh(){
 el("processRows").innerHTML=processes.map((p,i)=>`<tr><td><input aria-label="Process ID ${i+1}" data-i="${i}" data-key="id" type="text" value="${esc(p.id)}"></td>${["arrival","burst","priority"].map(k=>`<td><input aria-label="${k} for ${esc(p.id)}" type="number" min="${k==="arrival"?0:1}" max="1000" data-i="${i}" data-key="${k}" value="${p[k]}"></td>`).join("")}<td><button class="danger" data-remove="${i}" aria-label="Remove ${esc(p.id)}">×</button></td></tr>`).join("");
 const prev=el("selected").value;
 el("selected").innerHTML=processes.map((p,i)=>`<option value="${i}">${esc(p.id)}</option>`).join("");
 if(prev&&Number(prev)<processes.length)el("selected").value=prev;
 updateSliders();if(el("autoRun").checked)run();
}
function updateSliders(){const p=processes[Number(el("selected").value)||0];for(const k of ["arrival","burst","priority"]){const v=p?p[k]:0;el(k+"Slider").value=Math.min(v,Number(el(k+"Slider").max));el(k+"Value").textContent=v;}}
function run(){
 stopAnimation();
 try{const chosen=[...document.querySelectorAll("#algos input:checked")].map(x=>x.value);if(!chosen.length)throw Error("Select at least one algorithm.");last=chosen.map(a=>simulate(processes,a,quantum));el("error").textContent="";render();syncAnimationAlgorithms();}
 catch(e){last=[];el("error").textContent=e.message;el("results").innerHTML="";el("bars").innerHTML="";el("compareTable").innerHTML="";el("stats").innerHTML="";el("winner").textContent="";resetAnimationView(true);}
}
const label=t=>({SJF:"SJF (Non-preemptive)",SRTF:"SRTF (Preemptive SJF)",Priority:"Priority (Non-preemptive)","Priority-P":"Priority (Preemptive)",RR:"Round Robin"}[t]||t);
function render(){
  const best=[...last].sort((a,b)=>a.summary.avgWaiting-b.summary.avgWaiting)[0];
 el("stats").innerHTML=[["Processes",processes.length],["Algorithms",last.length],["Total burst",processes.reduce((s,p)=>s+p.burst,0)],["RR quantum",quantum]].map(([k,v])=>`<div class="stat"><b>${v}</b><span>${k}</span></div>`).join("");
 el("winner").textContent=`Lowest average waiting time in this workload: ${label(best.type)} (${fmt(best.summary.avgWaiting)} units). This is not a universal ranking; change the workload to compare outcomes.`;
 el("compareTable").innerHTML=last.map(r=>`<tr><td><b>${esc(label(r.type))}</b></td><td>${fmt(r.summary.avgWaiting)}</td><td>${fmt(r.summary.avgTurnaround)}</td><td>${fmt(r.summary.avgResponse)}</td><td>${fmt(r.summary.utilization)}%</td><td>${fmt(r.summary.throughput)}</td></tr>`).join("");
 const nameColors=new Map(processes.map((p,i)=>[p.id,colors[i%colors.length]]));
 el("results").innerHTML=last.map(r=>{
 const total=r.summary.finish||1;
 const segments=r.timeline.map(s=>`<div class="segment ${s.id==="Idle"?"idle":""}" title="${esc(s.id)}: ${s.start}–${s.end}" style="flex:${s.end-s.start};background:${nameColors.get(s.id)||"#68788f"}">${(s.end-s.start)/total>.06?esc(s.id):""}<span class="dur">${s.end-s.start}</span></div>`).join("");
 const boundaryTimes=[r.timeline[0]?.start??0,...r.timeline.map(s=>s.end)];
 const boundaryMarks=r.timeline.map((s,i)=>`<span class="boundary-mark" style="left:${100*s.start/total}%">${s.start}</span>`).join("")+`<span class="boundary-mark boundary-final" style="left:100%">${r.summary.finish}</span>`;
 const rows=r.rows.map(p=>`<tr><td>${esc(p.id)}</td><td>${p.arrival}</td><td>${p.burst}</td><td>${p.first}</td><td>${p.completion}</td><td>${p.waiting}</td><td>${p.turnaround}</td><td>${p.response}</td></tr>`).join("");
 return `<article class="algo"><div class="algoh"><h3>${esc(label(r.type))} ${r.type==="RR"?"(q="+r.quantum+")":""}</h3><span class="pill">${r.timeline.length} execution blocks</span></div><div class="metrics">${[["Avg waiting",r.summary.avgWaiting],["Avg turnaround",r.summary.avgTurnaround],["Avg response",r.summary.avgResponse],["CPU utilization",fmt(r.summary.utilization)+"%"]].map(([k,v])=>`<div class="metric"><b>${typeof v==="number"?fmt(v):v}</b><small>${k}</small></div>`).join("")}</div><div class="timeline"><div class="gantt">${segments}</div><div class="gantt-boundaries">${boundaryMarks}</div><div class="ticks"><span>Start: 0</span><span>Finish: ${r.summary.finish}</span></div></div><div class="legend">${processes.map(p=>`<span><i class="dot" style="background:${nameColors.get(p.id)}"></i>${esc(p.id)}</span>`).join("")}<span><i class="dot" style="background:#68788f"></i>Idle</span></div><div class="table-scroll"><table><thead><tr><th>Process</th><th>Arrival</th><th>Burst</th><th>First start</th><th>Completion</th><th>Waiting</th><th>Turnaround</th><th>Response</th></tr></thead><tbody>${rows}</tbody></table></div></article>`;
 }).join("");
 renderBars();
}
function renderBars(){
 const max=Math.max(.01,...last.map(r=>r.summary[metric]));
 el("bars").innerHTML=last.map((r,i)=>`<div class="barrow"><b>${esc(label(r.type))}</b><div class="track"><div class="fill" style="width:${100*r.summary[metric]/max}%;background:${colors[i]}"></div></div><span>${fmt(r.summary[metric])}${metric==="utilization"?"%":""}</span></div>`).join("");
}
function stopAnimation(){if(animationTimer!==null){clearInterval(animationTimer);animationTimer=null;}animationPlaying=false;const b=el("playAnimation");if(b)b.textContent="▶ Play animation";const icon=el("cpuIcon"),light=el("liveLight");if(icon)icon.classList.remove("playing");if(light)light.classList.remove("playing");}
function syncAnimationAlgorithms(){
 const sel=el("liveAlgorithm"),prev=sel.value;
 sel.innerHTML=last.map(r=>`<option value="${esc(r.type)}">${esc(label(r.type))}</option>`).join("");
 if(last.some(r=>r.type===prev))sel.value=prev;
 animationAlgorithm=sel.value;animationTime=0;resetAnimationView();
}
function resetAnimationView(empty=false){
 animationTime=0;stopAnimation();
 const result=empty?null:last.find(r=>r.type===el("liveAlgorithm").value)||last[0];
 if(!result){el("liveProcess").textContent="No simulation";el("liveProcessInfo").textContent="Select an algorithm and run comparison";el("liveStatus").textContent="Check the input values above";el("liveTrack").innerHTML="";el("readyQueue").innerHTML="";el("liveFinish").textContent="Finish: —";el("liveLight").textContent="INPUT REQUIRED";el("liveProgressFill").style.width="0%";el("liveProgressText").textContent="0% completed";el("liveClock").textContent="0";return;}
 el("liveLight").textContent="READY TO SIMULATE";
 updateAnimationFrame();
}
function updateAnimationFrame(){
 const r=last.find(x=>x.type===el("liveAlgorithm").value)||last[0];if(!r)return;
 const t=animationTime,finish=r.summary.finish;
 const seg=r.timeline.find(s=>s.start<=t&&t<s.end);
 const current=t>=finish?null:seg;
 el("liveClock").textContent=t;
 el("liveFinish").textContent=`Finish: ${finish}`;
 el("liveProgressFill").style.width=(100*Math.min(t/finish,1))+"%";
 el("liveProgressText").textContent=`${Math.round(100*Math.min(t/finish,1))}% completed`;
 const active=current?current.id:"";
 el("liveProcess").textContent=t>=finish?"All completed!":active==="Idle"?"CPU idle":active||"Waiting";
 el("liveProcessInfo").textContent=t>=finish?"Simulation finished successfully":active==="Idle"?"Waiting for the next process to arrive":`Executing ${active} from time ${t} to ${t+1}`;
 const waiting=r.rows.filter(p=>p.arrival<=t&&p.completion>t&&p.id!==active);
 el("readyQueue").innerHTML=waiting.length?waiting.map(p=>`<span class="process-chip">${esc(p.id)}</span>`).join(""):'<small class="muted">No processes waiting</small>';
 el("liveStatus").textContent=t>=finish?"✓ CPU execution completed — review the Gantt chart and metrics below.":active==="Idle"?"CPU idle — no process has arrived yet.":`CPU is running ${active}; ${waiting.length} other process(es) waiting.`;
 el("liveTrack").innerHTML=r.timeline.map(s=>{const d=s.end-s.start,executed=t>=s.end,partial=t>s.start&&t<s.end;const base=colors[Math.max(0,processes.findIndex(p=>p.id===s.id))%colors.length];const bg=s.id==="Idle"?"#8190a8":base;return `<div class="live-track-item ${executed?"executed":""} ${partial?"current":""}" title="${esc(s.id)}: ${s.start}–${s.end}" style="flex:${d};background:linear-gradient(to right,${bg} ${Math.max(0,Math.min(100,100*(t-s.start)/d))}%,#253b55 ${Math.max(0,Math.min(100,100*(t-s.start)/d))}%);opacity:${executed||partial?1:.35}">${d>=2?esc(s.id):""}</div>`;}).join("");
 if(t>=finish){stopAnimation();el("liveLight").textContent="SIMULATION COMPLETE";}
}
function animationStep(){const r=last.find(x=>x.type===el("liveAlgorithm").value)||last[0];if(!r)return;if(animationTime>=r.summary.finish){stopAnimation();return;}animationTime+=1;updateAnimationFrame();}
function startAnimation(){if(!last.length)return;const r=last.find(x=>x.type===el("liveAlgorithm").value)||last[0];if(animationPlaying){stopAnimation();el("liveLight").textContent="PAUSED";return;}if(animationTime>=r.summary.finish)animationTime=0;animationPlaying=true;el("playAnimation").textContent="⏸ Pause";el("liveLight").textContent="SIMULATION RUNNING";el("liveLight").classList.add("playing");el("cpuIcon").classList.add("playing");updateAnimationFrame();animationTimer=setInterval(animationStep,Number(el("animationSpeed").value));}
el("liveAlgorithm").onchange=()=>{animationAlgorithm=el("liveAlgorithm").value;resetAnimationView();};
el("playAnimation").onclick=startAnimation;
el("stepAnimation").onclick=()=>{stopAnimation();animationStep();};
el("restartAnimation").onclick=()=>resetAnimationView();
el("animationSpeed").onchange=()=>{if(animationPlaying){stopAnimation();startAnimation();}};
function download(name,text,type){const blob=new Blob([text],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),500);}
el("processRows").addEventListener("change",e=>{const i=Number(e.target.dataset.i),k=e.target.dataset.key;if(!k||!processes[i])return;processes[i][k]=k==="id"?e.target.value.trim():Number(e.target.value);refresh();});
el("processRows").addEventListener("click",e=>{if(e.target.dataset.remove===undefined)return;processes.splice(Number(e.target.dataset.remove),1);refresh();});
el("add").onclick=()=>{if(processes.length>=20){el("error").textContent="Maximum 20 processes.";return;}processes.push({id:"P"+(++seq),arrival:0,burst:4,priority:2,uid:seq});refresh();};
el("reset").onclick=()=>loadPreset("mixed");el("load").onclick=()=>loadPreset(el("preset").value);
el("random").onclick=()=>{processes=Array.from({length:5},(_,i)=>({id:"P"+(i+1),arrival:Math.floor(Math.random()*8),burst:1+Math.floor(Math.random()*12),priority:1+Math.floor(Math.random()*5),uid:++seq}));refresh();};
el("selected").onchange=updateSliders;
for(const k of ["arrival","burst","priority"]){el(k+"Slider").oninput=e=>{const p=processes[Number(el("selected").value)||0];if(!p)return;p[k]=Number(e.target.value);el(k+"Value").textContent=p[k];const field=document.querySelector(`[data-i="${el("selected").value}"][data-key="${k}"]`);if(field)field.value=p[k];if(el("autoRun").checked)run();};}
el("quantum").oninput=e=>{quantum=Number(e.target.value);el("qValue").textContent=quantum;if(el("autoRun").checked)run();};
el("run").onclick=run;el("algos").onchange=()=>{if(el("autoRun").checked)run();};
el("metricButtons").onclick=e=>{const b=e.target.closest("button[data-metric]");if(!b)return;metric=b.dataset.metric;document.querySelectorAll("#metricButtons button").forEach(x=>x.classList.toggle("primary",x===b));renderBars();};
el("csv").onclick=()=>{if(!last.length)return;const header="Algorithm,Process,Arrival,Burst,Priority,First Start,Completion,Waiting,Turnaround,Response";const lines=last.flatMap(r=>r.rows.map(p=>[r.type,p.id,p.arrival,p.burst,p.priority,p.first,p.completion,p.waiting,p.turnaround,p.response].join(",")));download("cpu_scheduling_results.csv",[header,...lines].join("\n"),"text/csv");};
el("json").onclick=()=>{if(last.length)download("cpu_scheduling_results.json",JSON.stringify({input:processes,quantum,results:last},null,2),"application/json");};
loadPreset("mixed");
