function draw(keep=false){
 let y=keep?scrollY:0;stopClip();close();
 let p=Q('#heard');if(p)p.pause();
 if(location.hash==='#content'){ROOT.focus();return}
 let parts=location.hash.slice(1).split('/');
 route=parts[0]==='aprep'?'audit':(parts[0]||'plan');extra=parts[1]||'';
 if(!['plan','study','must','unit','bank','review','exam','audit','files'].includes(route))route='study';
 let n=Number(extra);
 studyUnit=Number.isInteger(n)&&n>=1&&n<=10?n:1;
 examAuto();
 nav();
 if(route==='bank'&&Object.hasOwn(C,extra)){filterClear()}
 let body=({plan:calendarPage,study:routeOverview,must:mustPage,unit:()=>oneUnit(studyUnit),bank,review:reviews,exam:examScreen,audit:showAudit,files:fileMain})[route]();
 ROOT.innerHTML=body;
 document.title=(Q('main h1')?.textContent||'数据结构')+' · 期末复习室';
 if(route==='bank'){banklist();if(!keep&&Object.hasOwn(C,extra))train([extra],'单题练习',true)}
 if(route==='files')deckres();
 if(route==='audit'){
   let avail=evrows(),t=targetKey;targetKey='';
   if(t&&EV[t]){locateEv(t,true);return}
   if(currentEv){locateEv(currentEv.key,false);return}
   if(avail.length)playHere(avail[0],false)
 }
 jumpTo(y)
}
function refreshQuizBase(){
 if(route==='bank'){let y=scrollY;banklist();jumpTo(y)}
 else if(['plan','unit','study','must','review','exam'].includes(route))draw(true)
}
function exitDialog(){
 let from=M.querySelector('.quizbody')||D.classList.contains('score')||D.classList.contains('sheetModal');
 close();if(from)refreshQuizBase()
}
function filterClear(){
 filters={txt:'',kind:'all',ch:'all',state:'all',lesson:'all',count:28}
}
function star(k){
 if(!Object.hasOwn(C,k))return;
 let active=!S.star[k];if(active)S.star[k]=true;else delete S.star[k];save();
 for(let b of QA('.bookmark'))if(b.dataset.z===k){
    b.classList.toggle('marked',active);b.setAttribute('aria-pressed',String(active));
    if(b.closest('dialog'))b.innerHTML=(active?'已收藏':'收藏')+ico('pin')
 }
 if(route==='bank'&&filters.state==='saved')banklist();
 if(!D.open&&route==='review')draw(true)
}
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-a]');if(!b||b.disabled)return;
 let a=b.dataset.a,z=b.dataset.z||'';
 switch(a){
 case 'close':case 'finish':exitDialog();break;
 case 'settings':settings();break;
 case 'export':exportProgress();break;
 case 'import':Q('#restore').click();break;
 case 'save settings':if(!Q('#examDate').checkValidity()||Q('#examDate').value&&!isPlanDate(Q('#examDate').value)){Q('#examDate').reportValidity();break}S.speed=Number(Q('#speed').value);S.exam=Q('#examDate').value||K.schedule.exam;save();close();if(route!=='audit'&&route!=='files')draw(true);toast('学习设置已保存。');break;
 case 'train':train(openKeys(z),b.dataset.label);break;
 case 'card':if(Object.hasOwn(C,z))train([z],'单题练习',true);break;
 case 'star':star(z);break;
 case 'resume':resume();break;
 case 'hint':hint();break;
 case 'learn':hint(true);break;
 case 'reveal':reveal();break;
 case 'grade':grade(z);break;
 case 'jump':go(z);break;
 case 'topo':hitTopo(z);break;
 case 'topoundo':topoPath=topoPath.slice(0,-1);topoRender('');break;
 case 'topoclear':topoPath='';topoRender('');break;
 case 'play marked':playClip(b);break;
 case 'top go':Q('#top'+Number(z))?.scrollIntoView({block:'start'});break;
 case 'sprint view':case 'sprint start':case 'sprint grade':sprintAct(a,z);break;
 case 'plan check':case 'plan single':case 'plan print':handlePlan(a,z,b);break;
 case 'watched':S.watched[z]=!S.watched[z];save();draw(true);break;
 case 'group':case 'lesson':case 'saved bank':case 'clear bank':
   filterClear();
   if(a==='lesson')filters.lesson='p'+z;
   if(a==='group'){if(z==='zcode'){filters.kind='hw';filters.state='codes'}else filters.kind=z}
   if(a==='saved bank')filters.state='saved';go('bank');break;
 case 'more bank':filters.count+=48;banklist();break;
 case 'clear ev':auditF={text:'',type:'all',file:'all',unit:0};Q('#esearch').value='';Q('#efile').value=Q('#etype').value='all';Q('#eunit').value='u0';evrows();break;
 case 'hear':hear(z);break;
 case 'seek':if(innerWidth<850)locateEv(z);else playHere(EV[z]);break;
 case 'again':if(currentEv)playHere(currentEv);break;
 case 'rewind':{let p=Q('#heard');if(p&&p.readyState){p.currentTime=Math.max(0,p.currentTime-5);p.play().catch(()=>{})}}break;
 case 'start exam':startExam(z);break;
 case 'finish exam':finishExam(z);break;
 case 'exam i':{let m=S.mocks[testId];if(!m)return;m.i=+z;save();draw()}break;
 }
});
document.addEventListener('input',e=>{
 let t=e.target,v=t.value;
 if(t.id==='dayNote'){S.dayNotes[t.dataset.day]=v;save()}
 if(t.id==='ownNote'){S.notes[t.dataset.unit]=v;save()}
 if(t.id==='banksearch'){filters.txt=v;filters.count=28;banklist()}
 if(t.id==='esearch'){auditF.text=v;evrows()}
 if(t.id==='decksearch')deckres();
 if(t.id==='examText')answerNow(v)
});
document.addEventListener('change',e=>{
 let t=e.target,v=t.value,key={qkind:'kind',qchapter:'ch',qpart:'lesson',qstate:'state'}[t.id];
 if(key){filters[key]=v;filters.count=28;banklist()}
 if(['efile','etype','eunit'].includes(t.id)){
  auditF.file=Q('#efile').value;auditF.type=Q('#etype').value;auditF.unit=Number(Q('#eunit').value.slice(1));evrows()
 }
 if(t.id==='audioRate')Q('#heard').playbackRate=Number(v);
 if(t.id==='deckch')deckres();
 if(t.name==='examopt')answerNow(v);
 if(t.id==='give'){
  let m=S.mocks[testId];if(!m||m.status!=='done')return;
  if(v==='-')delete m.scores[m.i+1];else m.scores[m.i+1]=Number(v.slice(1));save();draw(true)
 }
});
D.addEventListener('cancel',e=>{e.preventDefault();exitDialog()});
window.addEventListener('hashchange',()=>draw());
window.addEventListener('pageshow',()=>tick());
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();reviewClock()}});
setInterval(tick,1000);
let lastCount=-1;
let dayClock=dateKey();
function reviewClock(){
 let n=dueIDs().length;
 if(!D.open&&!Q('#dayNote:focus')&&dayClock!==dateKey()){
   dayClock=dateKey();nav();
   if(route==='plan'||route==='review'||route==='must'||route==='study'){draw(route!=='plan');return}
 }
 if(lastCount!==n&&!D.open&&(!Q('#marked')||Q('#marked').paused)){
  lastCount=n;nav();
  if(route==='review'||route==='study'||route==='must')draw(true);
  if(route==='plan'&&!Q('#dayNote:focus')&&Q('#planDue'))Q('#planDue').innerHTML=planReview(calendarDay())
 }
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
draw();lastCount=dueIDs().length;setInterval(reviewClock,25000);
if(!storeOK)toast('本窗口可能无法保存。关闭前建议导出学习进度。');
