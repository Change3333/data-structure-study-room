// The day number is the stable key. Moving the exam shifts dates but never deletes attempts.
for(const c of Object.values(C))if(c.drill?.diagram)diagrams[c.fig]=c.drill.diagram;
const cal=K.schedule, days=cal.days, weekCN='日一二三四五六';
const dayWithin=day=>Math.max(1,Math.min(days.length,day)), todayNumber=()=>days.length-examGap();
function calendarDay(){
 let id=Number(extra);
 return days[(Number.isInteger(id)&&id>=1&&id<=days.length?id:dayWithin(todayNumber()))-1]
}
function planLogDay(tag){
 const m=String(tag).match(/^(日程|回访) (\d{1,2}) ·/);
 return m&&Number(m[2])<=days.length?Number(m[2])*(m[1]==='回访'?-1:1):0
}
function dayDate(i){
 let dt=new Date(midnight(S.exam));dt.setDate(dt.getDate()+i-days.length);return dt
}
function printDay(i,long=false,week=false){
 let d=dayDate(i);return (long?(d.getMonth()+1)+' 月 '+d.getDate()+' 日':(d.getMonth()+1)+'/'+d.getDate())+(week?' 周'+weekCN[d.getDay()]:'')
}
const dTime=t=>t.seconds?Math.ceil(t.seconds/(60*rate())):t.minutes,dayMin=d=>d.tasks.reduce((s,t)=>s+dTime(t),0);
const ticked=t=>!!S.planTicks[t.key],atDay=i=>dateKey(+dayDate(i)),calhref=i=>'#plan/'+i;
const planGrades=(id,k)=>(attempt(k)?.log||[]).filter(l=>l.planDay===id||(!l.planDay&&dateKey(l.time)===atDay(id)));
function dayResult(id,k){
 const direct=planGrades(id,k).at(-1);if(direct)return direct.grade;
 // Earlier general practice counts once for an initial course exercise, never as a later retest.
 if(id<=11&&U.some(u=>u.core.includes(k))&&!days.slice(0,id-1).some(d=>d.questions.includes(k))){
    let a=(attempt(k)?.log||[]).findLast(l=>!l.planDay&&dateKey(l.time)<atDay(id));
    if(a)return a.grade
 }
 return ''
}
function correctionIds(t,d){
 let fixes=examScore(t.paper).fix||[],others=d.tasks.filter(a=>a!==t).flatMap(a=>a.ids||[]);
 let usable=fixes.filter(k=>!others.includes(k));
 // Do not double-assign a correction that is already in today's required school set.
 if(fixes.length)return usable.slice(0,3);
 return t.defaults
}
const dayIds=(d,t)=>t.type==='fix'?correctionIds(t,d):t.ids||[];
function stepStatus(d,t){
 if(t.type==='video')return t.segments.map(s=>!!S.watched[s.watch]);
 if(t.type==='quiz')return t.ids.map(k=>!!dayResult(d.id,k));
 if(t.type==='mock')return [S.mocks[t.paper]?S.mocks[t.paper].status==='done':ticked(t)];
 if(t.type==='fix')return [ticked(t)&&(!S.mocks[t.paper]||examScore(t.paper).rest===0),...dayIds(d,t).map(k=>!!dayResult(d.id,k))];
 return [ticked(t)]
}
function dayStatus(d){
 let p=d.tasks.map(t=>stepStatus(d,t)),steps=p.map(a=>a.every(Boolean)),all=p.flat(),done=all.filter(Boolean).length;
 return {steps,done,progress:steps.filter(Boolean).length,count:all.length,complete:steps.every(Boolean),started:done>0}
}
function markStatus(entry){
 let list=entry.q.map(k=>dayResult(entry.day,k));
 return list.every(v=>v==='ok')?'pass':list.every(Boolean)?'done':list.some(Boolean)?'part':''
}
function markName(r){return ({pass:'独立答对',done:'已做，需再练',part:'练习中'})[r]||'待完成'}
const roundStats=r=>{let a=r.map(markStatus);return {done:a.filter(v=>v==='pass'||v==='done').length,ok:a.filter(v=>v==='pass').length}};
function sixStatus(g){
 let v=cal.rounds[g.num-1],s=roundStats(v);
 return `<div class="sixStrip"><div class="row"><b>六轮练习</b><span>已做 ${s.done}/6　独立答对 ${s.ok}/6</span></div><div class="stripCells">${v.map(r=>{let status=markStatus(r);return link(calhref(r.day),`<span>第 ${r.r} 轮</span><b>${printDay(r.day)}</b><small>${markName(status)}</small>`,'stripCell '+status,false)}).join('')}</div></div>`
}
function roundMatrix(){
 return `<div class="roundGrid" aria-label="五组必练题的六轮安排">
  <div class="roundHead"><b>老师点名</b>${cal.names.map((v,i)=>`<span>${i+1} · ${v}</span>`).join('')}</div>
  ${cal.rounds.map((a,i)=>`<div class="roundRow"><div><b>${topics[i].short}</b><small>已做 ${roundStats(a).done}/6</small></div>${a.map(r=>{
    let status=markStatus(r);return `<a href="${calhref(r.day)}" class="${status}" aria-label="${topics[i].short}第${r.r}轮 ${printDay(r.day)} ${r.q.join(' ')} ${markName(status)}"><b><i>${r.r} · </i>${printDay(r.day)}</b><small>${markName(status)}</small></a>`
  }).join('')}</div>`).join('')}</div>`
}
function planSwitcher(all=false){
 return `<div class="calSwitch row"><div class="tabsCal"><a href="#plan" class="${!all?'pick':''}">${all?'回到今天':'每日任务'}</a><a href="#plan/all" class="${all?'pick':''}">19 天总表</a></div>
  <div class="refs">${S.exam===cal.exam&&rate()===1?link(LINKS.calendar,ico('book',15)+'打印日历','link'):btn('plan print',ico('book',15)+'打印日历','','link')}${btn('settings',ico('tune',15)+(S.exam===cal.exam?'暂按 ':'考试 ')+printDay(19,true)+'　'+rate()+'×','','link')}</div></div>`
}
function dayControls(d,foot=false){
 let i=d.id,now=todayNumber();
 return `<div class="planNav">${i>1?link(calhref(i-1),ico('back',15)+'前一天','line',false):'<span></span>'}
  ${i!==now&&now>=1&&now<=19?link('#plan','回到今天','link',false):link('#plan/all',foot?'查看全部日期':'选择日期','link',false)}
  ${i<19?link(calhref(i+1),'下一天'+ico('next',15),'line',false):'<span></span>'}</div>`
}
function tinyCalendar(d){
 const id=d.id,t=todayNumber(),zero=(dayDate(1).getDay()+6)%7,states=days.map(dayStatus),n=states.filter(z=>z.complete).length;
 const backlog=days.filter(a=>a.id<t&&!states[a.id-1].complete);
 return `<section class="box calBox"><div class="row"><h3>备考日历</h3>${link('#plan/all','已完成 '+n+'/19 天 '+ico('next',13),'link',false)}</div>
 <div class="miniCal"><div class="weekday">${[...'一二三四五六日'].map(s=>'<span>'+s+'</span>').join('')}</div>
 <div class="calCells">${'<span></span>'.repeat(zero)}${days.map(a=>{
    const i=a.id,dt=dayDate(i),state=states[i-1],exam=i===19,tag=exam?'考试':[13,16].includes(i)?(i===13?'A 卷':'B 卷'):[12,15,17].includes(i)?'混练':i===t?'今天':i===1||dt.getDate()===1?(dt.getMonth()+1)+'月':'';
    return `<a href="${calhref(i)}" ${i===id?'aria-current="date"':''} title="${printDay(i,true)} · ${a.title}" aria-label="${printDay(i,true)} · ${a.title} · ${state.complete?'已完成':state.started?'进行中':'未开始'}" class="${state.complete?'complete':state.started?'part':''} ${i===t?'isnow':''} ${i===id?'current':''} ${[12,15,17].includes(i)?'mixed':''} ${[13,16,19].includes(i)?'mockDate':''}"><b>${dt.getDate()}</b><small>${tag}</small></a>`
 }).join('')}</div></div>
 <div class="calLegend"><span><i></i>做过部分</span><span><i></i>已完成</span><span>${printDay(1)} — ${printDay(19)}</span></div>
 ${backlog.length&&t<=19?`<details class="backlog"><summary>此前有 ${backlog.length} 天没做完</summary><p class="help">先完成当天点名题，有余力再补。补做时打开相应日期，记录会归入那一天。</p>${backlog.map(a=>link(calhref(a.id),printDay(a.id)+'　'+a.title,'link',false)).join('<br>')}</details>`:''}</section>`
}
function agendaHot(d){
 const nr=roundStats(cal.rounds.flat());
 return `<section class="box calBox hotCal"><div class="row"><h3>百分百考 · 六轮</h3>${link('#must','去专项 '+ico('next',13),'link',false)}</div>
  <p class="help">五组各练 6 轮　已做 ${nr.done}/30　独立答对 ${nr.ok}/30</p>
  ${cal.rounds.map((a,i)=>`<div class="hotDots"><span>${topics[i].short}</span>${a.map(r=>{
   let z=markStatus(r),desc=topics[i].short+' · 第 '+r.r+' 轮 · '+printDay(r.day)+' · '+markName(z);
   return `<a class="${z} ${d.id===r.day?'selected':''}" href="${calhref(r.day)}" title="${desc}" aria-label="${desc}">${z==='pass'?ico('yes',15):r.r}</a>`
  }).join('')}</div>`).join('')}
  <small>点数字看当轮任务。深绿为独立答对，橙色为做完还需再练。</small></section>`
}
function dailyExtra(){
 let n=todayNumber(),max=n===18?1:2;
 if(n<1||n>18||n===13||n===16)return {n,ids:[],credit:[],max:0};
 let d=days[n-1],credit=Object.keys(S.attempts).filter(k=>attempt(k).log.some(l=>l.planDay===-n));
 let planned=d.tasks.flatMap(t=>dayIds(d,t)),all=dueIDs().filter(k=>!credit.includes(k)&&(!planned.includes(k)||dayResult(n,k)==='miss'));
 let priority=k=>last(k)==='miss'?3:last(k)==='hard'?2:!studied(k)?1:0;
 // The due queue already ranks teacher priorities within an outcome.
 let ids=all.sort((a,b)=>priority(b)-priority(a)).slice(0,Math.max(0,max-credit.length));
 return {n,ids,credit,max}
}
function personalRecap(){
 let ks=Object.keys(S.attempts).map(k=>{
  let failed=attempt(k).log.filter(v=>v.grade!=='ok');
  return {k,count:failed.length,lastBad:failed.at(-1)?.time||0,why:failed.findLast(v=>v.why)?.why||S.errors[k]||'',open:last(k)!=='ok'}
 }).filter(v=>v.count).sort((a,b)=>Number(b.open)-Number(a.open)||Number(isTop(b.k))-Number(isTop(a.k))||b.count-a.count||b.lastBad-a.lastBad).slice(0,2);
 if(!ks.length)return '';
 return `<div class="recapMine"><b>从你的记录中选出</b>${ks.map(v=>`<details><summary>${esc(v.k)}　${esc(C[v.k].title)}</summary><p>${v.why?esc(v.why):esc(questionHint(C[v.k]))}</p></details>`).join('')}</div>`
}
function reviewLimit(){
 const {n,ids,credit,max}=dailyExtra();
 const body=n===19?'考试日只做 8 分钟口述，今天不用清空队列。':n<1||n>19?'下面保留全部练习记录，可按需翻查。':!max?'今天以限时模考为主，不额外加题。':ids.length?'今天额外建议 '+ids.length+' 题，优先重试到期的错题。':'今天的额外回顾已完成或暂无到期题，接着做当天主任务。';
 return `<div class="box calReviewBanner"><div><strong>${body}</strong><small>下方完整队列供查漏，不要求每天全部做完。导航数字只显示今天建议加练的题数。</small></div>
 <div class="refs">${startButton(ids,'今天回顾 '+ids.length+' 题','main','回访 '+n+' · 到期复习')}${link('#plan','回到日程 '+ico('next',14),'link',false)}</div></div>`
}
function planReview(d){
 let {n,ids,credit,max}=dailyExtra();if(d.id!==n||!max)return '';
 return `<section class="box calBox dueBox"><div class="row"><h3>到期回顾</h3>${link('#review','全部到期 '+ico('next',13),'link',false)}</div>
 <p class="help">${ids.length?'如果有余力，再做这 '+ids.length+' 道。优先补错题，不计入当天预计用时。':credit.length?'今天已追加回顾 '+credit.length+' 题，先做主任务。':'今天先完成主任务。另有题目到期时，这里最多加 '+max+' 道。'}</p>
 ${ids.length?`<p class="shortList">${ids.map(k=>esc(k+'　'+C[k].title)).join('<br>')}</p>${startButton(ids,'复习 '+ids.length+' 题','line','回访 '+n+' · 到期复习')}`:''}
 </section>`
}
function dayLink(id){return link(calhref(id),printDay(id,true)+'　'+days[id-1].title+ico('next',13),'link',false)}
function quickMark(t,title,doneTitle='已完成',extra=''){
 let done=ticked(t);return btn('plan check',(done?ico('yes',16):'<span class="checkShape" aria-hidden="true"></span>')+esc(done?doneTitle:title),t.key,'line quickMark '+(done?'checked':''),'aria-pressed="'+done+'" '+extra)
}
function gradeLine(t,d,ks=dayIds(d,t)){
 let tag='日程 '+d.id+' · '+t.label;
 let open=ks.filter(k=>!dayResult(d.id,k)),q=S.queue,here=q?.tag===tag,hard=ks.filter(k=>['miss','hard'].includes(dayResult(d.id,k)));
 if(!ks.length)return '<p class="help">失分对应题已排进下方的校内练习，不重复加题。</p>';
 let cards=ks.map(k=>{
   let g=dayResult(d.id,k),pin=t.marks?.some(a=>a.q.includes(k));
   return btn('plan single',`<span class="mono">${k}</span><span>${esc(C[k].title)} ${pin?'<i>必练</i>':''}</span><span>${g==='ok'?ico('yes',16)+'独立答对':g==='miss'?'需订正':g==='hard'?'借助提示':ico('next',15)}</span>`,d.id+':'+k,'dailyQuestion '+g,'aria-label="'+esc(k+' '+C[k].title+(g?' '+gradeWord[g]:''))+'"')
 }).join('');
 return `<div class="dayQs">${cards}</div><div class="actions">
  ${here?btn('resume','接着做第 '+(q.index+1)+' 题 '+ico('next'),'','main'):open.length?startButton(open,(open.length===ks.length?'开始练习 · ':'继续剩余 ')+open.length+' 题','main',tag):startButton(ks,'整组重做','line',tag)}
  ${hard.length&&!here?startButton(hard,'再练 '+hard.length+' 道薄弱题','line',tag+' · 订正'):''}<small>${ks.length-open.length} / ${ks.length} 已做　·　${ks.length-open.length-hard.length} 独立答对</small></div>`
}
function videoList(d,t){
 if(t.type==='replay')return `<p>${d.preview}</p><div class="actions">${link(t.url,ico('play',16)+esc(t.caption),'main')}${quickMark(t,'已回看','回看完成')}</div>`;
 return `<p class="videoTip">${d.preview}</p><div class="videoLinks">${t.segments.map(s=>{
 let done=!!S.watched[s.watch];
 return `<div class="videoPart">${link(s.url,`<span class="playBall">${ico('play',19)}</span><span><strong>P${pad(s.p)}　${s.title}</strong><small>${s.fromTime} – ${s.toTime}　·　原速 ${mm(s.duration)}</small></span>${ico('up',14)}`,'videoAnchor')}
 ${btn('watched', (done?ico('yes',16):'<span class="checkShape"></span>')+(done?'看完了':'标记看完'),s.watch,'line quickMark '+(done?'checked':''),'aria-label="P'+pad(s.p)+' '+s.fromTime+' 至 '+s.toTime+' 标记看完" aria-pressed="'+done+'"')}</div>`
 }).join('')}</div>
 <div class="refs subRefs">${pdf(parseInt(d.notes),'笔记第 '+d.notes+' 页')}${link('#unit/'+t.unit,'学习段详解 '+ico('next',14),'link',false)}<small>视频在 B 站打开，看完后手动勾选。</small></div>`
}
function mockTask(t,d){
 let a=t.paper,m=S.mocks[a],end=m?.status==='done',running=m?.status==='live',score=examScore(a);
 let state=end?(score.rest?`选择题 ${score.obj} 分，另有 ${score.rest} 道主观题待自评。`:`已完成评分，总分 ${score.obj+score.sub} / 100。`):running?`正在计时，还剩 <strong data-timer="${a}">${clock(leftOf(m))}</strong>。`:ticked(t)?'纸卷已完成，次日核分订正。':'19 题，100 分。开始后连续计时，离开网页也会计时，到时自动交卷。';
 return `<p>${state}</p><div class="actions">${m?link('#exam/'+a,end?'查看评分与解析':'继续 '+a+' 卷','main',false):btn('start exam','开始计时 '+ico('time'),a,ticked(t)?'line':'main')}
 ${link(LINKS.mock+'#page='+(a==='A'?1:7),'纸卷第 '+t.pages+' 页','link')}${!m?quickMark(t,'用纸卷完成','纸卷已做完'):''}</div>
 <small>选择 20 分 · 简答 20 分 · 解答 50 分 · 算法设计 10 分</small>`
}
function dailyTask(d,t,j,done){
 let content='',tag='';const type=t.type;
 if(type==='recall'){
   content=`<p>${esc(t.ask)}</p>${d.id===3&&j===2?`<div class="refs">${pdf(32,'笔记第 32 页')}${book(138)}</div>`:''}<details class="recallAnswer"><summary>先回忆，再看核对要点</summary><p>${esc(t.solution)}</p></details>
   ${d.id===18&&j===3?personalRecap():''}<div class="actions">${quickMark(t,'已回忆并核对','已核对')}</div>`
 }else if(type==='video'||type==='replay')content=videoList(d,t);
 else if(type==='quiz'){
   tag=t.marks.length?`<div class="roundLabel">${t.marks.length>=5?'百分百考 · 全部五组':t.marks.map(q=>topics[q.g-1].short).join('、')}　/　第 ${t.marks[0].r} 轮</div>`:'';
   content=`<p>${esc(t.why)}</p>${t.marks.length===5?sprintOffer(t):''}${gradeLine(t,d)}`
 }else if(type==='mock')content=mockTask(t,d);
 else if(type==='fix'){
   const a=t.paper,m=S.mocks[a],r=examScore(a),end=m?.status==='done',isDone=ticked(t);
   const suggest=end?r.rest?'还剩 '+r.rest+' 题需要自评。先完成评分，再用下方题组补练。':r.fix.length?'有 '+r.fix.length+' 道关联练习。下方优先列不与今天其他任务重复的 3 道以内。':'本卷满分。用备用题检查能否迁移。':m?'这套卷还未交。请先交卷并完成评分。':'纸卷可对照评分页订正。下方列出 3 道备用练习。';
   content=`<p>${esc(t.why)}</p><div class="asideNote">${suggest}</div>
   <div class="actions">${m?link('#exam/'+a,end?'回到评分页':'继续答卷','line',false):link('#exam','进入模拟考','line',false)}${link(LINKS.mock+'#page='+(a==='A'?13:17),'纸卷评分参考','link')}
    ${quickMark(t,'已完成卷面订正','卷面已订正',!isDone&&m&&(!end||r.rest)?'disabled title="请先完成本卷评分"':'')}</div>${gradeLine(t,d)}`
 }
 return `<section class="box taskCard ${done?'checkedTask':''} ${tag?'markedTask':''}" data-task="${t.key}"><div class="taskTop"><span class="taskNum">${done?ico('yes',19):pad(j+1)}</span><div>${tag}<h2>${esc(t.label)}</h2></div><div class="taskTime">${ico('time',15)} ${dTime(t)} 分钟</div></div><div class="taskContent">${content}</div></section>`
}
function currentDayPage(d){
 let i=d.id,act=todayNumber(),state=dayStatus(d),m=dayMin(d),howMany=d.tasks.reduce((s,t)=>s+dayIds(d,t).length+(t.type==='mock'?19:0),0);
 let pre=act<1?'今天在计划开始之前，先预览第 1 天。':act>19?'暂定考试日期已过，可在学习设置修改日期。':'';
 let prompt=state.complete?'当天任务已完成':`已完成 ${state.progress} / ${d.tasks.length} 项`,note=S.dayNotes[i-1]||'';
 return `<div class="planLayout"><div class="dayMain">
 ${pre?'<p class="asideNote">'+pre+'</p>':''}
 <div class="dayHero"><div class="dayMeta"><span>${act===i?'今天 · ':''}${printDay(i,true,true)}</span><span>第 ${pad(i)} / 19 天　·　${d.phase}</span></div>
 <h1>${esc(d.title)}</h1><p>${esc(d.aim)}</p>
 <div class="heroNums"><span>${ico('time')} 约 ${m} 分钟</span><span>${ico('play',16)} ${d.seconds?(d.tasks.some(t=>t.type==='replay')?'复看 ':'看课 ')+Math.ceil(d.seconds/60/rate())+' 分钟':'不看新课'}</span><span>${ico('edit',16)} ${howMany?howMany+' 题':'考前口述'}</span></div>
 <div class="heroBottom"><span>${prompt}</span>${progress(state.done,state.count)}<span>${i===19?'考试日':'距考试 '+(19-i)+' 天'}</span></div></div>
 ${dayControls(d)}${i===19?'':cardResume()}${note?`<div class="dayMemo"><b>前一天给自己的提醒</b><div>${textFmt(note)}</div></div>`:''}
 <div id="planTasks">${d.tasks.map((t,j)=>dailyTask(d,t,j,state.steps[j])).join('')}</div>
 <section class="box taskCard dayWrite"><label for="dayNote">${i===19?'考后记一笔':'留给明天的提醒'}<small>只写一两条错因或检查动作，本机自动保存。${i<19?'下一天会显示这段话。':''}</small></label>
 <textarea maxlength="6000" id="dayNote" data-day="${i}" placeholder="例如，先看表长和哈希模数，再决定在哪里回绕。" rows="2">${esc(S.dayNotes[i]||'')}</textarea>
 ${i<19?`<div class="nextLesson">下一天　${dayLink(i+1)}</div>`:''}</section>
 ${dayControls(d,true)}</div>
 <aside class="dayAside">${tinyCalendar(d)}<div id="planDue">${planReview(d)}</div>${agendaHot(d)}
 <section class="box calBox method"><h3>怎么用这一天</h3>
 <p>${i===19?'先口述两组提示，时间紧就跳过。具体考试时间和考场以学校通知为准。':'按顺序做。当天视频可以连看，到标明的结束点再回来。习题先在纸上写，核对后自评，做过与独立答对分开记录。'}</p>
 ${d.notes?pdf(parseInt(d.notes),'蜂考笔记第 '+d.notes+' 页'):''}
 <div class="refs">${link(LINKS.priority,'五组专项讲义','link')}${link(LINKS.pdf,'校内手算讲义','link')}</div><small>原速或已设倍速估时，不含暂停、休息及临时加练。${S.exam===cal.exam?'1 月 10 日为暂定日期。':'按设置中的日期倒排。'}</small>
 ${btn('settings','修改日期、倍速或备份 '+ico('tune',15),'','link')}</section></aside></div>`
}
function dayOverview(d){
 const state=dayStatus(d),i=d.id,vs=d.tasks.filter(t=>t.seconds);
 let ts=d.tasks.filter(t=>t.type==='quiz'||t.type==='fix'||t.type==='mock'),rec=d.tasks.filter(t=>t.type==='recall');
 return `<article class="summaryRow ${todayNumber()===i?'todayRow':''}">
 <div class="sumDay"><a href="${calhref(i)}"><span>${todayNumber()===i?'今天　':''}${printDay(i,false,true)}</span><h3>${esc(d.title)}</h3></a><small>${dayMin(d)} 分钟　·　${state.complete?'已完成':state.started?'进行中':'待完成'}</small></div>
 <div class="sumInfo">
 <div><b>看课</b><div>${vs.length?vs.map(t=>t.type==='video'?t.segments.map(s=>link(s.url,ico('play',13)+'P'+pad(s.p)+' '+s.fromTime+'–'+s.toTime,'link')).join('　'):link(t.url,t.caption,'link')).join(''):'不看新课'} ${d.notes?pdf(parseInt(d.notes),'笔记 '+d.notes+' 页'):''}</div></div>
 <div><b>练习</b><div>${ts.length?ts.map(t=>`<div>${esc(t.label)}　<span class="mono">${dayIds(d,t).join(' ')}</span>${t.type==='mock'?'19 题 / 100 分':''}</div>`).join(''):'不加新题'}</div></div>
 <div><b>回顾</b><div>${rec.map(t=>esc(t.label)).join('、')||'按题组先复测，再学新内容'}</div></div>
 </div>${link(calhref(i),'打开 '+ico('next',14),'line',false)}</article>`
}
function allDays(){
 const stats=roundStats(cal.rounds.flat()),m=days.slice(0,18).map(dayMin),ordinary=m.filter((v,i)=>![12,15,17].includes(i)),total=days.filter(d=>dayStatus(d).complete).length;
 return `<div class="box planAll"><div class="over">${dayDate(1).getFullYear()} 年 ${printDay(1,true)} — ${dayDate(19).getFullYear()} 年 ${printDay(19,true)}　·　${total} 天已完成</div><div class="row"><h1>18 天备考与考试日</h1>${btn('plan print','打印当前安排 '+ico('book'),'','line')}</div>
 <p>前 11 天听完蜂考 12 讲，原速 6 小时 21 分 23 秒。普通学习日约 ${Math.min(...ordinary)}–${Math.max(...ordinary)} 分钟。${printDay(13)}、${printDay(16)} 各留完整 120 分钟做卷，次日订正。考前一天 30 分钟，考试日只口述 8 分钟。</p>
 <div class="row matrixTitle"><h2>百分百考 · 每组 6 轮</h2>${link('#must','讲解与老师原话 '+ico('next',13),'link',false)}</div>
 <p class="help">共 30 组次，已做 ${stats.done}，独立答对 ${stats.ok}。点日期直接进当天。D11–D15、D21–D25 是按老师要求自编的两套新题。</p>
 ${roundMatrix()}</div>
 <div class="box sumDays"><div class="row"><h2>每日看课、练习与回顾</h2>${link('#plan','回到今天 '+ico('next',14),'link',false)}</div>
 ${days.map((d,j)=>(j===0||days[j-1].phase!==d.phase?`<div class="sumPhase">${d.phase}</div>`:'')+dayOverview(d)).join('')}</div>`
}
function handlePlan(a,z,b){
 if(a==='plan print'){window.print();return}
 if(a==='plan check'){
   if(S.planTicks[z])delete S.planTicks[z];else S.planTicks[z]=true;save();
   draw(true);Q('[data-a="plan check"][data-z="'+z+'"]')?.focus({preventScroll:true});return
 }
 if(a==='plan single'){
   const [day,k]=z.split(':');if(Object.hasOwn(C,k))train([k],'日程 '+day+' · 单题练习',true)
 }
}
function calendarPage(){
 let all=extra==='all';return `<section class="calendarScreen">${planSwitcher(all)}${all?allDays():currentDayPage(calendarDay())}</section><div class="calendarPaper">${paperCalendar()}</div>`
}
function paperCalendar(){
 const range=dayDate(1).getFullYear()+'.'+printDay(1).replace('/','.')+' — '+dayDate(19).getFullYear()+'.'+printDay(19).replace('/','.');
 const head=(i,title,kicker)=>`<div class="printTitle"><div><span>数据结构　/　期末复习室　　　${range}</span><h2>${title}</h2></div><b>${pad(i)} / 04</b></div><div class="printKicker">${kicker}</div>`;
 const tail=`<div class="printFooter">${S.exam===cal.exam?'暂按 2027 年 1 月 10 日考试，实际以学校通知为准。':'依据所设考试日期排定。'}　按 ${rate()} 倍速估时，休息和额外复习另计。</div>`;
 let part=days.map(d=>{
    let lines=d.tasks.map(t=>{
       let val=t.label;
       if(t.seconds)val=t.caption;
       if(t.type==='mock')val=t.paper+' 卷完整计时，打印版第 '+t.pages+' 页。交卷后保留草稿。';
       if(t.type==='fix')val=t.paper+' 卷订正，先按失分补练。备用 '+t.defaults.join(' ');
       if(t.type==='quiz'){
         const groups=t.marks.map(v=>['','第一章','哈夫曼','生成树','拓扑','哈希'][v.g]).join('、');
         val=(groups?(t.marks.length===5?'五项':groups)+' 第 '+t.marks[0].r+' 轮 · ':'')+t.label+'　'+t.ids.join(' ');
         if(t.marks.length===5)val='五项第 '+t.marks[0].r+' 轮 · 手算纸 '+sprintPages(t).range+' 页　'+t.ids.join(' ');
       }
       return '<div class="pStep '+(t.seconds?'pvideo':'')+'"><span>□ '+val+'</span><i>'+dTime(t)+' 分</i></div>'
    });
    return `<div class="printDay"><div class="pdate"><b>${printDay(d.id)}</b><span>周${weekCN[dayDate(d.id).getDay()]}</span><br>${dayMin(d)} 分钟</div>
      <div class="pbody"><div class="ptop"><h3>${d.title}</h3>${d.notes?'<span>笔记 '+d.notes+' 页</span>':''}</div>
       ${lines.join('')}
       <div class="pgoal">${d.aim}</div></div></div>`
 });
 return [
    ['第一轮 · 从顺序表到图','按每日视频区间连看，学完再回网站动笔。已看、已练、已复习各打一个勾。',0,6],
    ['第二轮 · 重点手算与换题','先做隔日复测，再听当天的视频。第 11 天看完全部 12 讲，第 12 天闭卷混练。',6,12],
    ['冲刺 · 两次限时与订正','A、B 卷各留连续两小时。次日先重做失分题，再选对应题补练，纸卷可用备用题。',12,19]
 ].map(([title,desc,a,b],i)=>`<section class="calSheet s${i+1}">${head(i+1,title,desc)}<div class="printRows">${part.slice(a,b).join('')}</div>${tail}</section>`).join('')+
 `<section class="calSheet s4">${head(4,'百分百考 · 五组各六轮','每组单独检查。独立写对打 ✓，有提示打 △，没做出打 ×。同一轮重复作答按最后一次自评记录。')}
 <div class="paperMatrix"><div class="pmHeader"><b>重点</b>${cal.names.map((v,i)=>'<b>'+v+'</b>').join('')}</div>
 ${cal.rounds.map((entries,i)=>`<div><b>${topics[i].short}</b>${entries.map(r=>`<div><b>□ ${printDay(r.day)}</b><span>${r.q.join(' ')}</span></div>`).join('')}</div>`).join('')}</div>
 <p>D11–D15、D21–D25 是两套自编加练。题号可以在网站练习库检索，校内题、网课题和加练题分别标明来源。</p>
 <h3>每一组要写到哪一步</h3>
 ${topics.map(g=>`<div class="pGuide"><b>${g.short}</b><span>${g.guide.replace("用合并权之和与叶权乘路径长度交叉检查。","用合并权之和与叶权乘码长之和核对 WPL。")}</span></div>`).join('')}
 <h3>到期复习与模考</h3><p>当天错题约 10 分钟后可重试。借助提示的题隔天再做。独立答对后逐步拉开到 1、2、4、7 天，临近考试收拢。网站按实际作答更新，时间紧先做当天点名题。</p>
 <p>选择 10 题 20 分，简答 2 题 20 分，解答 5 题 50 分，算法设计 2 题 10 分。可依次用 15、20、60、15 分钟，最后 10 分钟检查。</p>
 <div class="pMemo">A 卷要改的第一步</div><div class="pMemo">B 卷仍会犯的错</div><div class="pMemo">考前最后看一眼</div>
 ${tail}</section>`
}
// Draw the keyed answer from the same data used by the step checker.
function dailyFigure(id){
 let z=C[id]?.drill;if(!z)return '';
 if(z.hset){
  const arr=z.arr;
  return '<h3>线性探测</h3>'+matrix(['地址',...arr.map((_,i)=>i)],[['关键字',...arr.map(v=>v??'空')],['失败',...arr.map((_,i)=>z.fail[i]??'—')]])+
   '<h3>头插拉链</h3>'+matrix(['初址',...z.chains.map((_,i)=>i)],[['桶内',...z.chains.map(a=>a.join('→')||'—')],['失败',...z.chains.map(a=>a.length)]])
 }
 if(z.prim){
   const key=C[id].fig,arcs=z.diagram.arcs;
   let frames=arr=>`<div class="stepgrid">${arr.map(([set,drop])=>`<figure>${graph(key,set,drop)}<figcaption>${drop?'跳过 '+drop+'，会成环':'选 '+arcs.find(x=>x.startsWith(set.at(-1)+':')).replace(':','，权 ')}</figcaption></figure>`).join('')}</div>`;
   return '<h3>Prim · 从 0 展开</h3>'+frames(z.prim.map((a,i)=>[z.prim.slice(0,i+1),'']))+'<h3>Kruskal · 按权递增</h3>'+frames(z.steps)
 }
 if(z.links){
   const links=Object.fromEntries(z.links.map(([k,w,l,r])=>[k,{w,l,r}]));
   let height=0,left=0,tree=[],verts=[],nodes={};
   function make(k,depth){
     let link=links[k],x,y=29+depth*75;
     if(link){let l=make(link.l,depth+1),r=make(link.r,depth+1);x=(l.x+r.x)/2;
       for(let [a,n]of [[l,0],[r,1]]){
        let px=(a.x+x)/2,py=(y+a.y)/2;
        tree.push(`<path d="M ${x} ${y} L ${a.x} ${a.y}" stroke="#5e8173" stroke-width="2" fill="none"/><circle cx="${px}" cy="${py}" r="10" fill="white"/><text x="${px}" y="${py+5}" fill="#934516">${n}</text>`)
       }
     }else{x=35+left++*82;height=Math.max(height,y)}
     verts.push(link?`<rect x="${x-23}" y="${y-17}" width="46" height="34" rx="3" fill="#e2f1e9" stroke="#28715e"/><text x="${x}" y="${y+5}">${link.w}</text>`:`<circle cx="${x}" cy="${y}" r="21" fill="white" stroke="#28715e"/><text x="${x}" y="${y+5}">${k}</text><text x="${x}" y="${y+40}">${z.labels[k]}</text>`);
     return {x,y}
   }
   make(z.links.at(-1)[0],0);
   return `<figure><svg class="graph" role="img" aria-label="编码树，左 0 右 1" viewBox="0 0 ${left*82-10} ${height+52}" font-size="16" font-weight="600" fill="#163f34" text-anchor="middle">${tree.join('')}${verts.join('')}</svg><figcaption>左 0 右 1 · 叶子下方标频次</figcaption></figure>`
 }
 return ''
}

function sprintPages(t){
 return {4:{from:1,range:'1–2'},5:{from:3,range:'3–4'},6:{from:5,range:'5–8'}}[t.marks[0].r];
}
function sprintFile(t){
 let info=sprintPages(t);
 return link(LINKS.sprint+'#page='+info.from,ico('book',16)+'手算纸第 '+info.range+' 页','link');
}
function sprintOffer(t){
 let run=S.sprints[t.key];
 return `<div class="sprintOffer"><div class="refs">${btn('sprint view',ico('time',16)+(run?(run.end?'整组再看':'回到闭卷'):'整组闭卷')+' · '+t.minutes+' 分钟',t.key,'main')}${sprintFile(t)}</div>
 <small>${run?.end?'这轮已结束，逐题核对后才记进度。':'先看全部题面，在纸上独立作答。也可以用下方题组逐题练。'}</small></div>`
}
function sprintStatus(t){
 let run=S.sprints[t.key];if(!run)return t.minutes+' 分钟 · 未计时';
 let used=Math.max(0,Math.floor(((run.end||Date.now())-run.start)/1000));
 if(run.end)return '已用 '+clock(used);
 let left=t.minutes*60-used;
 return left>0?'剩余 '+clock(left):'已到时 · 请收笔'
}
function refreshSprint(){
 let a=Q('[data-sprint]');if(!a)return;
 let t=days.flatMap(d=>d.tasks).find(t=>t.key===a.dataset.sprint);
 if(t){a.textContent=sprintStatus(t);a.classList.toggle('bad',a.textContent.includes('到时'))}
}
function sprintAct(a,key){
 const d=days[parseInt(key)-1],t=d?.tasks.find(v=>v.key===key&&v.marks?.length===5);
 if(!t)return;
 let timer=S.sprints[key],nums=dayIds(d,t);
 if(a==='sprint start'){
  if(timer&&!timer.end)return;
  S.sprints[key]=timer={start:Date.now(),end:0};save()
 }
 if(a==='sprint grade'){
   if(timer&&!timer.end){timer.end=Date.now();save()}
   close();draw(true);
   let tag='日程 '+d.id+' · '+t.label,remain=nums.filter(k=>!dayResult(d.id,k));
   if(S.queue?.tag===tag)resume();else train(remain.length?remain:nums,tag);
   return
 }
 const canTime=!timer||timer.end;
 modal(`<span class="sprintHeader"><b>第 ${t.marks[0].r} 轮 · 闭卷</b><span data-sprint="${key}">${sprintStatus(t)}</span></span>`,
 `<div class="inpad"><h2>${esc(t.label)}</h2><p class="help">先在纸上完成整组。计时仅作提醒，关闭窗口后也计时。写完再对照解析，逐题记录结果。</p>
 <div class="refs">${canTime?btn('sprint start',ico('time',16)+(timer?'重新计时':'开始计时'),key,'main'):pill('正在闭卷','mint')}${sprintFile(t)}</div>
 ${nums.map((k,j)=>`<article class="blankQ"><div class="row"><h3>${j+1}. ${esc(C[k].title)}</h3>${pill(k)}</div><div>${textFmt(C[k].ask)}</div>${figure(C[k].fig)}</article>`).join('')}
 <div class="actions">${btn('sprint grade','写完了，逐题核对 '+ico('next'),key,'main')}${btn('close','稍后继续','','line')}</div></div>`,'sheetModal')
}
