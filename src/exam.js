const examTime=120*60*1000;
let testId='A';
const leftOf=m=>Math.max(0,Math.ceil((m.start+examTime-Date.now())/1000));
const answered=(m,num)=>!!m.answers[num]?.trim();
function examAuto(){
 let ended=false;
 for(let [a,m] of Object.entries(S.mocks))if(m.status==='live'&&leftOf(m)<=0){finishExam(a,true);ended=true}
 return ended
}
function examScore(a){
 const m=S.mocks[a],parts=K.papers[a];let obj=0,sub=0,max=0,rest=0,fix=[];
 if(!m||m.status!=='done')return {};
 for(let q of parts){
   if(q.opts.length){
    if(m.answers[q.num]===q.key)obj+=q.score;else fix.push(q.related)
   }else if(m.scores[q.num]==null)rest++;else{
    sub+=m.scores[q.num];max+=q.score;
    if(m.scores[q.num]<q.score)fix.push(q.related)
   }
 }
 return {obj,sub,rest,max,fix:uniq(fix).sort((x,y)=>Number(isTop(y))-Number(isTop(x)))}
}
function finishExam(a,auto=false){
 let m=S.mocks[a];if(!m||m.status!=='live')return;
 if(!auto&&!confirm('本卷共 19 题。还有 '+K.papers[a].filter(q=>!answered(m,q.num)).length+' 题未在网页记录。交卷后进入评分，确认结束作答吗？'))return;
 m.status='done';m.end=Math.min(Date.now(),m.start+examTime);m.i=10;save();
 if(!auto)go('exam/'+a);
}
function startExam(a){
 let m=S.mocks[a];
 if(m&&m.status!=='done'){go('exam/'+a);return}
 let other=Object.keys(S.mocks).find(x=>S.mocks[x].status==='live');
 if(other){toast('请先完成 '+other+' 卷。');return}
 if(m&&!confirm('重新计时会清除 '+a+' 卷以前的答题与评分。需要保留旧成绩时，请先导出进度。确定重做吗？'))return;
 S.mocks[a]={status:'live',start:Date.now(),end:0,i:0,answers:{},scores:{}};save();go('exam/'+a)
}
function examHome(){
 return sectionName('闭卷手算　/　120 分钟','模拟考','按教室题型照自编。每套选择 10 × 2，简答 2 × 10，解答 5 × 10，算法设计 2 × 5。满分 100 分。')+`<div class="grid2 tests">${Object.keys(K.papers).map(a=>{
   let m=S.mocks[a],r=examScore(a);
   return `<section class="box spaced"><div class="over">${a==='A'?'基础卷　/　对照步骤':'综合卷　/　迁移练习'}</div>
   <h2>${a} 卷　·　${a==='A'?'树、图与平均查找长度':'计算、推演与代码'}</h2>
   <p>${a==='A'?'先用这套检验点名内容。特别留意哈夫曼编码、两种最小生成树、拓扑排序和查找长度。':'在新数据上复现过程。练习有向图、树与森林、不同排序的一趟结果和指针边界。'}</p>
   <p class="examStatus">${!m?'未开始':m.status==='live'?'进行中　还剩 <strong data-timer="'+a+'">'+clock(leftOf(m))+'</strong>':r.rest?'客观题 '+r.obj+' / 20　·　待自评 '+r.rest+' 题':'得分合计 '+(r.obj+r.sub)+' / 100'}</p>
   <div class="actions">${m?link('#exam/'+a,m.status==='done'?'看评分和解析':'继续作答','main',false):btn('start exam','开始计时 '+ico('time'),a,'main')}${m?.status==='done'?btn('start exam','重做本卷',a,'line'):''}</div></section>`
 }).join('')}</div>
 <div class="box spaced topgap"><h2>准备一张草稿纸</h2>
 <p>建议选择题 15 分钟，简答 20 分钟，解答 60 分钟，算法设计 15 分钟，留 10 分钟检查。正式考试按照片要求不能提前交卷。模拟时允许主动结束。</p>
 <p>开始后计时连续进行，切换页面或关闭窗口仍计算用时。选择题自动判分，主观题对照步骤自行打分。空白题也要给分或记 0 分。相关练习单独记录。</p>
 <div class="actions">${link(LINKS.mock,'打印两套试卷及评分参考','line')}${link(LINKS.exam,'原始题型照片','link')}</div></div>`
}
function examScreen(){
 let a=extra;if(!Object.hasOwn(K.papers,a)||!S.mocks[a])return examHome();
 testId=a;
 let m=S.mocks[a],paper=K.papers[a],q=paper[m.i],i=q.num,done=m.status==='done',res=examScore(a);
 const v=m.answers[i]||'';
 let words=done?`<strong>${res.rest?'已评 '+(res.sub+res.obj)+' / '+(20+res.max):'总评 '+(res.obj+res.sub)+' / 100'}</strong>　·　用时 ${clock(Math.max(0,Math.round((m.end-m.start)/1000)))}`:`剩余时间 <strong data-timer="${a}">${clock(leftOf(m))}</strong>`;
 const status=n=>!done?answered(m,n.num)?'answered':'':n.opts.length?m.answers[n.num]===n.key?'right':'wrong':m.scores[n.num]==null?'':m.scores[n.num]===n.score?'right':'wrong';
 return `<div class="row backrow"><a class="link" href="#exam">${ico('back')} 模拟考</a>${pill('自编 '+a+' 卷 · '+(done?'评分与复盘':'限时作答'),'mint')}</div>
 <div class="split mocklayout"><div class="box spaced" id="examask"><div class="row"><div class="over">第 ${i} 题　/　${q.type}题</div>${pill(q.score+' 分')}</div>
 <div class="question">${textFmt(q.ask)}</div>
 ${q.opts.length?`<div class="opts">${q.opts.map((opt,j)=>{
   let c='ABCD'[j];
   return `<label class="option ${done&&c===q.key?'right':done&&v===c?'wrong':''}"><input type="radio" name="examopt" value="${c}" ${c===v?'checked':''} ${done?'disabled':''}><b>${c}</b>${esc(opt)}</label>`
 }).join('')}</div>`:done?`<div class="memo"><div class="over">我的答题记录</div>${textFmt(v||'未在网页记录，纸笔作答请自行对照。')}</div>`:`<label>作答区<textarea id="examText" rows="11" spellcheck="false" placeholder="也可画在纸上，再在这里记下关键结论。输入时自动暂存。">${esc(v)}</textarea></label>`}
 ${done?`<section class="marking"><h3>${q.opts.length?'参考选项 '+q.key+'　·　'+(v===q.key?'答对 +2':v?'你的选项 '+esc(v):'未作答'):'评分建议　'+q.key+' 分'}</h3><div class="answer">${textFmt(q.solution)}</div>
 ${q.opts.length?'':`<div class="actions"><label for="give">本题自评</label>${selBox('give',Object.fromEntries([['-', '待打分'],...Array.from({length:q.score+1},(_,i)=>['s'+i,i+' 分'])]),m.scores[i]==null?'-':'s'+m.scores[i],'本题分数')}</div>`}
 <div class="actions">${btn('card','练同类题 '+esc(q.related),q.related,'link')}${uniq([q.unit,C[q.related].unit]).map(u=>link('#unit/'+u,'回顾第 '+u+' 段','link',false)).join('')}${isTop(q.related)?link('#must','返回百分百考专项','link',false):''}</div></section>`:''}
 <div class="actions seq">${i>1?btn('exam i',ico('back')+' 上一题',i-2,'line'):''}${i<19?btn('exam i','下一题 '+ico('next'),i,'main'):done&&res.rest?btn('exam i','跳到未评题',paper.find(x=>!x.opts.length&&m.scores[x.num]==null).num-1,'main'):done?link('#exam','回到成绩','main',false):btn('finish exam','交卷',a,'main')}</div></div>
 <aside><div class="box side sticky"><div class="timer">${words}</div>
 <div class="indexboard">${paper.map((x,j)=>btn('exam i',pad(x.num),j,'anum '+status(x)+(j===m.i?' picked':''),'aria-label="第 '+x.num+' 题"')).join('')}</div>
 ${done?`<p>选择题 ${res.obj} / 20　·　主观题 ${res.sub} / ${res.max}<br>${res.rest?'还有 '+res.rest+' 题待自评。':'全部评完。'}</p>
 <p class="help">绿色为满分，橙色为未得满分，留白待评。补练优先安排点名题。</p>${startButton(res.fix,'补练 '+res.fix.length+' 题','main wide','模拟 '+a+' 卷 · 失分补练')}`:`<p class="help" id="gauge">已填写 ${paper.filter(x=>answered(m,x.num)).length} / 19，点击题号可跳转。</p>${btn('finish exam','结束并交卷',a,'line wide')}`}</div></aside></div>`
}
function answerNow(v){
 let m=S.mocks[testId];if(!m||m.status!=='live')return;
 if(leftOf(m)<=0){finishExam(testId,true);draw();return}
 m.answers[m.i+1]=v;save();
 Q('#gauge').textContent='已填写 '+K.papers[testId].filter(x=>answered(m,x.num)).length+' / 19，点击题号可跳转。';
 Q('.anum.picked').classList.toggle('answered',!!v.trim())
}
function tick(){
 if(Q('[data-sprint]'))refreshSprint();
 if(examAuto()){if(['exam','plan'].includes(route)&&!D.open)draw(true);toast('模拟考已到时，作答已保存。')}
 for(let e of QA('[data-timer]')){
  let m=S.mocks[e.dataset.timer];if(m?.status==='live'){let n=leftOf(m);e.textContent=clock(n);e.classList.toggle('bad',n<=600)}
 }
}
