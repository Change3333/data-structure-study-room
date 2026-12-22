'use strict';
const K=window.STUDY_PACK,C=K.cards,U=K.sessions,E=K.evidence,EV=Object.fromEntries(E.map(x=>[x.key,x])), PH=K.photos, LINKS=K.paths, Q=sel=>document.querySelector(sel),QA=sel=>Array.from(document.querySelectorAll(sel)),ROOT=Q('#content'),D=Q('#modal'),M=Q('#modalbody');
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch])), pad=x=>String(x).padStart(2,'0'), mm=s=>pad(Math.floor(s/60))+':'+pad(Math.floor(s%60)), secs=m=>m.split(':').reduce((a,x)=>a*60+Number(x),0), clock=s=>s>=3600?Math.floor(s/3600)+':'+mm(s%3600):mm(s), duration=s=>s>=3600?Math.floor(s/3600)+' 小时 '+Math.floor((s%3600)/60)+' 分':Math.floor(s/60)+' 分 '+pad(s%60)+' 秒';
const dateKey=(n=Date.now())=>{const d=new Date(n);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}, sameDay=(a,b)=>dateKey(a)==dateKey(b), midnight=(d)=>new Date(d+'T00:00:00').getTime(), humanDate=t=>{let d=new Date(t);if(!isFinite(t)||!d.getTime())return '未排期';return (sameDay(t,Date.now())?'今天':(d.getMonth()+1)+' 月 '+d.getDate()+' 日')+' '+pad(d.getHours())+':'+pad(d.getMinutes())}, uniq=xs=>Array.from(new Set(xs)), rate=()=>S.speed||1;
const ICONS={
 play:'<path d="M7 4l13 8-13 8z" fill="currentColor" stroke="none"/>',back:'<path d="M20 12H4m7-7-7 7 7 7"/>',next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',up:'<path d="M5 19 19 5M6 5h13v13"/>',book:'<path d="M3 5q5-2 9 1 4-3 9-1v15q-4-2-9 0-5-2-9 0zM12 6v14"/>',yes:'<path d="m4 12 5 5L20 6"/>',save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',pin:'<path d="M6 4h12v17l-6-4-6 4z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',tune:'<path d="M3 7h8m5 0h5M3 17h3m5 0h10"/><circle cx="13.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',ear:'<path d="M3 14v-3a9 9 0 0 1 18 0v6c0 3-5 3-5 1v-5q0-2 5-1M3 12q5-1 5 1v5c0 2-5 2-5-1z"/>',time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1m-.1 7h.1m-.1 7h.1"/>',search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',edit:'<path d="m4 16 12-12 4 4-12 12H4zM14 6l4 4"/>',undo:'<path d="M3 11a9 9 0 1 1 2 8M3 4v7h7"/>'};
const ico=(k,w=17)=>`<svg class="ico" focusable="false" aria-hidden="true" viewBox="0 0 24 24" width="${w}" height="${w}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">${ICONS[k]}</svg>`;
function btn(a,label,z='',cl='',ext=''){return `<button type="button" class="${cl}" data-a="${esc(a)}" data-z="${esc(z)}" ${ext}>${label}</button>`}
function link(href,label,cl='',blank=true){return `<a class="${cl}" href="${esc(href)}" ${blank?'target="_blank" rel="noopener noreferrer"':''}>${label}</a>`}
function pill(text,cl=''){return `<span class="tag ${cl}">${esc(text)}</span>`}
function pdf(p=1,l='印刷笔记',cl='link'){return link(LINKS.notes+'#page='+p,ico('book',15)+esc(l),cl)}
function book(p,l,cl='link'){
 const label=l||'教材第 '+p+' 页';
 return '<a class="'+esc(cl)+'" href="'+esc(LINKS.original)+'" target="_blank" rel="noopener noreferrer" title="'+esc(LINKS.bookTitle+'。列出印刷页码，点击打开出版社书目。')+'">'+esc(label)+' '+ico('up',13)+'</a>'
}
function listen(key,label='',cl='link'){return EV[key]?btn('hear',ico('ear',15)+esc(label||key.replace('/',' · ')),key,cl):''}
function progress(done,total){let n=total?Math.min(100,done*100/total):0;return `<span class="meter" role="progressbar" aria-valuenow="${Math.round(n)}" aria-valuemin="0" aria-valuemax="100"><span style="width:${n}%"></span></span>`}
function startButton(ids,name='开始练习',cls='main',tag='自由练习'){return ids.length?btn('train',name+ico('next'),ids.join(','),cls,'data-label="'+esc(tag)+'"'):''}
const kkey='ds-study-room-local-v3', BASE={v:3,calendarV:1,planTicks:{},dayNotes:{},sprints:{},speed:1,exam:K.schedule.exam,focus:1,watched:{},attempts:{},star:{},draft:{},errors:{},mocks:{},queue:null,notes:{},lastReview:0}, cloned=x=>JSON.parse(JSON.stringify(x));
let storeOK=true,rawState=null;
try{rawState=localStorage.getItem(kkey)}catch(e){storeOK=false}
function isPlanDate(v){return typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&Number.isFinite(midnight(v))&&dateKey(midnight(v))===v}
function stateSafe(r){
 let s=cloned(BASE);if(!r||r.v!==3)return s;
 s.speed=[1,1.25,1.5,1.75,2].includes(r.speed)?r.speed:1;s.exam=r.calendarV===1&&isPlanDate(r.exam)?r.exam:K.schedule.exam;
 for(const d of K.schedule.days){
   if(typeof r.dayNotes?.[d.id]==='string')s.dayNotes[d.id]=r.dayNotes[d.id].slice(0,6000);
   for(const t of d.tasks){
     if(r.planTicks?.[t.key]===true)s.planTicks[t.key]=true;
     let sprint=r.sprints?.[t.key];
     if(t.marks?.length===5&&Number.isFinite(sprint?.start)&&sprint.start>0)s.sprints[t.key]={start:sprint.start,end:Number.isFinite(sprint.end)&&sprint.end>=sprint.start?sprint.end:0};
   }
 }
 s.focus=U.some(x=>x.id===r.focus)?r.focus:1;
 for(let k of Object.keys(C)){
  if(r.star?.[k])s.star[k]=true;
  for(let prop of ['draft','errors'])if(typeof r[prop]?.[k]==='string')s[prop][k]=r[prop][k].slice(0,30000);
  const a=r.attempts?.[k];
  if(a&&Array.isArray(a.log)&&Number.isFinite(a.due)&&Number.isFinite(a.level)){
   const log=a.log.filter(x=>x&&['miss','hard','ok'].includes(x.grade)&&Number.isFinite(x.time)).map(x=>({time:x.time,planDay:Number.isInteger(x.planDay)&&Math.abs(x.planDay)<=19?x.planDay:0,grade:x.grade,hint:!!x.hint,first:!!x.first,why:String(x.why||'').slice(0,500),due:Number(x.due)||0}));
   if(log.length)s.attempts[k]={level:Math.max(0,Math.min(5,Math.trunc(a.level))),due:a.due,log};
  }
 }
 for(const u of U){
  if(typeof r.notes?.[u.id]==='string')s.notes[u.id]=r.notes[u.id].slice(0,30000);
  for(let i=0;i<u.segs.length;i++){let k=u.id+'-'+i;if(r.watched?.[k])s.watched[k]=true}
 }
 let f=r.queue;
 if(f&&Array.isArray(f.ids)&&f.ids.every(k=>Object.hasOwn(C,k))&&Number.isInteger(f.index)&&f.index>=0&&f.index<f.ids.length){
   s.queue={ids:f.ids,index:f.index,tag:String(f.tag||'练习'),hint:!!f.hint,seen:!!f.seen,typed:String(f.typed||'').slice(0,30000),why:String(f.why||'').slice(0,400),stepOpen:!!f.stepOpen,stepValues:Array.isArray(f.stepValues)?f.stepValues.slice(0,16).map(s=>String(s).slice(0,210)):[],unfinishedPath:typeof f.unfinishedPath==='string'&&/^[1-7ABCD]{0,6}$/.test(f.unfinishedPath)?f.unfinishedPath:'',paths:Array.isArray(f.paths)?f.paths.filter(z=>typeof z==='string'&&/^[1-7ABCD]{4,7}$/.test(z)).slice(0,21):[],results:Array.isArray(f.results)?f.results.filter(t=>t&&Object.hasOwn(C,t.id)&&['miss','hard','ok'].includes(t.grade)).map(t=>({id:t.id,grade:t.grade})):[]};
 }
 for(const code of Object.keys(K.papers)){
  let m=r.mocks?.[code];
  if(m&&Number.isFinite(m.start)&&['live','done'].includes(m.status)){
    let v={status:m.status,start:m.start,end:Number(m.end)||0,answers:{},scores:{},i:Math.min(18,Math.max(0,parseInt(m.i)||0))};
    for(let q of K.papers[code]){
      if(typeof m.answers?.[q.num]==='string')v.answers[q.num]=m.answers[q.num].slice(0,30000);
      if(Number.isFinite(m.scores?.[q.num]))v.scores[q.num]=Math.min(q.score,Math.max(0,m.scores[q.num]));
    }
    s.mocks[code]=v;
  }
 }
 return s
}
let S=cloned(BASE);try{if(rawState)S=stateSafe(JSON.parse(rawState))}catch(e){storeOK=false}
function save(){try{localStorage.setItem(kkey,JSON.stringify(S))}catch(e){storeOK=false;toast('本窗口无法保存，请导出进度文件。')}}
let toastTimer;
function toast(t){const e=Q('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),3200)}
let mainTimers=[],route='study',extra='',targetKey='',studyUnit=0;
function modal(label,contents,cl=''){
 stopClip();
 D.className=cl;M.innerHTML=`<div class="modal-title"><div>${label}</div>${btn('close',ico('x',20),'','circle','aria-label="关闭"')}</div>${contents}`;
 if(!D.open)D.showModal();D.scrollTop=0
}
function close(){if(D.open)D.close();M.innerHTML='';activeQ=null}
D.addEventListener('click',e=>{if(e.target===D){const b=D.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY>b.bottom||e.clientY<b.top)exitDialog()}});
function examGap(){return S.exam?Math.round((midnight(S.exam)-midnight(dateKey()))/86400000):null}
function nextDue(days,now=Date.now()){
 let d=new Date(now);d.setDate(d.getDate()+days);d.setHours(7,0,0,0);let t=+d;
 if(!S.exam||examGap()<0)return t;
 let end=midnight(S.exam)-3600000;
 return end>now+3600000?Math.min(t,Math.max(now+3600000,Math.min(end,midnight(S.exam)-86400000+9*3600000))):now+2*3600000
}
function efficientDue(a){if(!a)return Infinity;let latest=a.log.at(-1);if(!S.exam||examGap()<0||sameDay(latest.time,Date.now())&&a.due-latest.time<4*3600000)return a.due;let cap=Math.max(latest.time+2*3600000,midnight(S.exam)-86400000+9*3600000);return Math.min(a.due,cap)}
const attempt=k=>S.attempts[k],last=k=>attempt(k)?.log.at(-1)?.grade||'',studied=k=>!!attempt(k),gradeWord={ok:'独立答对',hard:'借助提示',miss:'答错或没做出'},doneU=u=>u.core.every(studied)&&u.segs.every((p,i)=>S.watched[u.id+'-'+i]),doneCount=()=>U.slice(0,9).filter(doneU).length,firstU=()=>U.find(u=>!doneU(u))||U[8];
function dueIDs(now=Date.now()){
 const ready=Object.keys(S.attempts).filter(k=>efficientDue(attempt(k))<=now);
 const rank=k=>isTop(k)?last(k)==='miss'?4:3:last(k)==='miss'?2:1;
 ready.sort((a,b)=>rank(b)-rank(a)||efficientDue(attempt(a))-efficientDue(attempt(b)));
 return uniq([...ready.filter(k=>rank(k)===4),...firstRetests(now),...ready]);
}
function record(k,grade,hint,why,planDay=0){
 let a=attempt(k)||{level:0,log:[]};const now=Date.now(),prev=a.log.at(-1);
 if(hint&&grade==='ok')grade='hard';
 if(grade==='ok'){
  if(!prev||!sameDay(prev.time,now))a.level=Math.min(5,a.level+1);
  else a.level=Math.max(1,a.level);
  a.due=nextDue([1,1,2,4,7,14][a.level],now)
 }else{
  a.level=0;
  a.due=grade==='miss'?now+10*60000:nextDue(1,now);
 }
 if(!planDay){
   let day=days[todayNumber()-1];
   if(day?.tasks.some(t=>dayIds(day,t).includes(k)))planDay=day.id
 }
 a.log.push({grade,planDay,time:now,hint,first:!prev,why:why||'',due:a.due});
 S.attempts[k]=a;if(why)S.errors[k]=why;save();return grade
}
function exportProgress(){const f=new Blob([JSON.stringify(S,null,1)],{type:'application/json;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download='数据结构-复习进度-'+dateKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
Q('#restore').addEventListener('change',async function(){
 try{
   if(!this.files[0])return;
   const r=JSON.parse(await this.files[0].text());
   if(r.v!==3||!r.attempts||!r.mocks)throw new Error();
   const o=stateSafe(r);
   if(!confirm('备份包含 '+Object.keys(o.attempts).length+' 道题的记录。确定用它替换当前进度吗？'))return;
   S=o;save();close();draw();toast('进度已恢复。')
 }catch(err){toast('文件格式不匹配，请选复习室导出的 JSON。')}finally{this.value=''}
});
function settings(){
 modal('学习设置与进度',`<section class="inpad">
 <h2>按自己的时间调整</h2><div class="grid2">
 <label>考试日期<span class="muted">　暂定 2027 年 1 月 10 日</span><input id="examDate" type="date" min="2000-01-01" max="2099-12-31" value="${esc(S.exam)}"></label>
 <label>观看倍速估算<select id="speed">${[1,1.25,1.5,1.75,2].map(r=>' <option '+(r===rate()?'selected':'')+' value="'+r+'">'+r+' ×</option>').join('')}</select></label></div>
 <p class="help">题型照给出 1 月 10 日至 15 日的区间。改动考试日期会整体移动 19 天计划，保留各天记录。留空恢复 1 月 10 日。倍速只影响网站估时，实际播放请在视频页选择。</p>
 ${btn('save settings','保存设置','','main')}
 <hr><h3>备份学习进度</h3>
 <p>${storeOK?'日程、笔记、观看进度、作答、错因和模考记录只存于此浏览器，网站不会上传它们。公共电脑上请使用自己的浏览器配置文件。':'本窗口不能持久保存。关闭前请手动备份。'}换浏览器、移动文件或清理缓存前，先导出备份。导入会提示确认。</p>
 <div class="actions">${btn('export',ico('save')+'导出进度','','line')}${btn('import','导入进度','','line')}</div>
 <hr><h3>复习怎么排</h3><p>首次独立答对先隔一天。连续跨日答对后再依次间隔 2、4、7 天，约在初学后第 1、3、7、14 天见到。借提示或只读过答案，次日闭卷再做。答错约 10 分钟后再试，改对后次日复测。同日反复刷题不会继续拉长间隔。</p>
 <p class="help">这是一套可调整的练习规则。网站只在你打开时计算到期项目，不会在后台发送提醒。</p>
 </section>`,'small')
}
function go(s){close();if(location.hash==='#'+s)draw();else location.hash=s}
function nav(){
 const n=dailyExtra().ids.length;
 Q('#nav').innerHTML=[['plan','每日计划'],['study','学习路线'],['must','百分百考'],['review','到期复习'],['bank','练习库'],['exam','模拟考'],['audit','录音核对'],['files','学习资料']].map(([val,label])=>`<a href="#${val}" class="${route===val||route==='unit'&&val==='study'?'active':''}" ${route===val?'aria-current="page"':''}>${label}${val==='review'&&n?'<b class="count" title="今天建议额外回顾的题数">'+n+'</b>':''}</a>`).join('');
 Q('#tools').innerHTML=`${pdf(1,'听课笔记','minor')} ${btn('settings',ico('tune',19),'','circle','aria-label="学习设置与备份" title="学习设置与备份"')}`
}
function sectionName(k,t,sub=''){return `<div class="heading"><span class="over">${k}</span><h1>${t}</h1>${sub?'<p>'+sub+'</p>':''}</div>`}
function showCards(ids){return ids.filter(k=>C[k]).map(k=>btn('card',esc(C[k].title)+' '+ico('up',12),k,'chip')).join('')}
function empty(t,body=''){return `<div class="empty"><h3>${t}</h3><p>${body}</p></div>`}
function jumpTo(y=0){window.scrollTo(0,y)}
function textFmt(s){return String(s||'').split('\n').map(line=>`<div class="lineText">${esc(line)||'&nbsp;'}</div>`).join('')}
function studyDays(){let gap=examGap();return gap==null?'按学习进度安排':gap===0?'考试日':gap<0?'检查考试日期':'距考试 '+gap+' 天'}
const openKeys=(x)=>x.split(',').filter(k=>Object.hasOwn(C,k));
