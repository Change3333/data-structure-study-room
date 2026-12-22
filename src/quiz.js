let activeQ=null;
function train(ids,tag='随手练习',single=false){
 if(!ids.length)return;
 let fresh={ids,index:0,tag,seen:false,hint:false,results:[],peek:single};
 if(!single){
  if(S.queue&&S.queue.ids.join(',')===ids.join(',')&&planLogDay(tag)===planLogDay(S.queue.tag)){activeQ=S.queue;openQuestion();return}
  if(S.queue&&!confirm('有一组练习还没结束。切换会保留已答题记录与草稿，结束上一次的题组导航。继续吗？'))return;
  S.queue=fresh;save()
 }
 activeQ=fresh;openQuestion()
}
function resume(){if(S.queue){activeQ=S.queue;openQuestion()}}
const anchorSmall=(k)=>'<span class="mono muted">'+esc(k)+'</span>';
function cardLinks(c){
 let rows=[c.url?link(c.url,ico('play',15)+'P'+pad(c.part)+' '+esc(c.time),'link'):'',c.bookpage?book(c.bookpage):'',c.notes?.length?pdf(c.notes[0],'笔记第 '+c.notes[0]+' 页'):'',c.ev?listen(c.ev,'录音 '+c.ev.replace('/',' · ')):''];
 for(let a of c.photoKeys||[])rows.push(photoBtn(a,'原图 '+a));
 for(let [i,p]of (c.photos||[]).entries())rows.push(link(p,'原图 '+(i+1),'link'));
 return `<div class="refs">${rows.join('')}</div>`
}
function questionHint(c){
 if(c.tip&&c.tip.length<175)return c.tip;
 if(c.form==='算法设计')return '先写数据结构和输入输出约定，再写最小情形。拿空表、空树或单个元素试一次。';
 return ['','想一想什么是对象的关系，什么是计算机里的存放方式。','先把位序、下标或前驱结点标出来，再画一次操作。','明确指针现在指向哪个位置，写清楚判空和判满条件。','写下 i、j 当前所指位置，分开发生失配和下一步比较。','把规模缩小到最小情况，找递归出口。','先数对应元素之前有多少项，再处理一个元素的大小。','从根开始分别标出左、右子树。是否有一条隐藏的中序序列？','先检查方向和权值，再写每轮可选顶点或边。','先写出比较对象与所有等可能结果，明确分母再求和。','先画出有序区、增量或枢轴，并说明内层扫描方向。'][c.ch]
}
function openQuestion(){
 const f=activeQ;if(!f||!f.ids[f.index])return;
 let id=f.ids[f.index],c=C[id],i=f.index,has=!!f.seen;
 const refs=c.status==='adapt'?'<div class="asideNote warn">题面有补设条件　'+esc(c.flag)+'。请按本页给出的条件练习。</div>':'';
 const ins=`<div class="inpad quizbody"><div class="row"><div class="refs">${isTop(id)?pill('百分百考','ochre'):''}${pill(c.source,'mint')}${pill(c.form)}${anchorSmall(id)}</div>${btn('star',(S.star[id]?'已收藏':'收藏')+ico('pin'),id,'minor bookmark '+(S.star[id]?'marked':''))}</div>
 <h2>${esc(c.title)}</h2>${refs}<div class="question">${textFmt(c.ask)}</div>${figure(c.fig)}
 ${topoLab(id)}${stepPanel(id,f)}
 <textarea id="rough" rows="3" placeholder="写出结论和关键步骤，也可在纸上作答。草稿会保存在本地。" aria-label="本题草稿">${esc(f.typed??'')}</textarea>
 ${(S.draft[id]||S.errors[id])?`<details><summary>查看以前的草稿和错因</summary><p class="muted">${esc(S.errors[id]||'')}</p><div>${textFmt(S.draft[id])}</div></details>`:''}
 <div id="hintbox" ${f.hint?'':'hidden'} class="asideNote">${esc(questionHint(c))}</div>
 <div id="showbuttons" class="actions" ${has?'hidden':''}>${btn('reveal','对照解答 '+ico('next'),'','main')}${btn('hint',f.hint?'已看提示':'给个提示','','line')}${btn('learn','先学解法','','minor')}</div>
 <div id="answerWrap" ${has?'':'hidden'}>
 <article id="answer">
 <div class="over">参考解法　/　${esc(c.originType||c.source)}</div>
 <div class="answer">${textFmt(c.answer)}</div>
 ${figure(c.ansfig)}${id==='M10'?huff():''}
 ${c.tip?'<p class="tip">'+esc(c.tip)+'</p>':''}
 ${cardLinks(c)}</article>
 <div class="grading">
 <label>错因或复习提醒<span class="muted">　可以留空</span><input type="text" maxlength="400" id="why" value="${esc(f.why||'')}" placeholder="例如，把表长当成模数"></label>
 <div class="actions">${btn('grade','答错 · 10 分钟后','miss','line danger')}${btn('grade','看提示或只看懂','hard','line')}${btn('grade','独立答对 '+ico('yes'),'ok','main',f.hint?'disabled':'')}</div>
 <p id="gradeMsg" class="help">${f.hint?'看过提示的题会安排明天独立复测。':'只有核对前独立写对才选“独立答对”。纸笔作答也可以自评。'}</p>
 </div></div></div>`;
 modal(`<span>${esc(f.tag)}　·　${i+1} / ${f.ids.length}</span>`,progress(i,f.ids.length)+ins,'quiz');
 if(topoTask(id))topoLoad(id);wireSteps(id,f);
 Q('#rough').oninput=e=>{f.typed=e.target.value;if(!f.peek)save();else{S.draft[id]=f.typed;save()}};
 Q('#why').oninput=e=>{f.why=e.target.value;if(!f.peek)save();else{S.errors[id]=f.why;save()}}
}
function hint(revealToo=false){
 if(!activeQ)return;activeQ.hint=true;save();
 Q('#hintbox').hidden=false;Q('[data-a="hint"]').textContent='已看提示';
 Q('[data-z="ok"][data-a="grade"]').disabled=true;Q('#gradeMsg').textContent='已看过提示，明天再独立做一次。';
 if(revealToo)reveal()
}
function reveal(){
 if(!activeQ)return;activeQ.seen=true;save();
 Q('#answerWrap').hidden=false;Q('#showbuttons').hidden=true;
 Q('#answer').scrollIntoView({block:'start'})
}
function grade(g){
 let f=activeQ;if(!f||!f.seen)return;
 let id=f.ids[f.index];if(f.typed?.trim())S.draft[id]=f.typed.trim();
 let res=record(id,g,f.hint,f.why,planLogDay(f.tag));
 f.results.push({id,grade:res});f.index++;f.hint=false;f.seen=false;f.typed='';f.why='';f.paths=[];f.unfinishedPath='';f.stepValues=[];f.stepOpen=false;
 let end=f.index>=f.ids.length;
 if(!f.peek&&end)S.queue=null;
 save();nav();
 if(end){
   let yes=f.results.filter(x=>x.grade==='ok').length,bad=f.results.filter(x=>x.grade!=='ok').map(x=>x.id);
   modal('本组记录',`<div class="inpad"><div class="over">${esc(f.tag)}</div><h2>${f.results.length} 题中有 ${yes} 题独立答对</h2>
   <p class="help">这是本次的自评。稍后复测时，先遮住旧答案。</p>
   ${f.results.map(x=>`<div class="reviewRow"><div><b>${esc(x.id)}　${esc(C[x.id].title)}</b><small>${gradeWord[x.grade]}</small></div>${pill(humanDate(efficientDue(attempt(x.id))),'mint')}</div>`).join('')}
   <div class="actions">${btn('finish','回到页面','','main')}${bad.length?btn('jump','查看复习安排','review','line'):''}
   ${S.queue?btn('resume','继续之前的题组','','line'):''}</div></div>`,'small score');
   activeQ=null;
 }else{openQuestion();toast('已记录。下次复习在 '+humanDate(efficientDue(attempt(id))))}
}
let topoSet=new Set(),topoPath='',topTask=null;
const topoSettings={
  D14:C.D14.drill.topo,D24:C.D24.drill.topo,
  Z01:{v:'1234567',arcs:diagrams.topo.arcs,prefix:'C',expected:K.math['图8.43']},
  H04:{v:'12345',arcs:diagrams.newtop.arcs,prefix:'',expected:['12345','12435','21345','21435','24135']},
  'S09-06':{v:'ABCD',arcs:['AC','BC','CD'],prefix:'',expected:['ABCD','BACD']}
};
const topoTask=k=>Object.hasOwn(topoSettings,k)?topoSettings[k]:null;
function topoLab(k){
 let g=topoTask(k);if(!g)return '';
 return `<details class="lab"><summary>动手枚举 · 检查零入度与重复序列</summary><p class="help">${['H04','D14','D24'].includes(k)?'先用原图，暂不增加新弧。':''}依次点选顶点。选错会提示未完成的前驱，本次练习计为用过提示。写满 ${g.v.length} 个点自动记一条。也可以先在纸上完成。</p>
 <div id="topolines"></div><div class="actions">${[...g.v].map(n=>btn('topo',g.prefix+n,n,'line')).join('')}</div><div id="topoMsg" role="status"></div>
 <div class="actions">${btn('topoundo',ico('undo')+'退一步','','minor')}${btn('topoclear','清空本条','','minor')}</div><div id="topoList"></div></details>`
}
function topoLoad(id){
 topTask=topoTask(id);topoSet=new Set((activeQ?.paths||[]).filter(p=>topTask.expected.includes(p)));
 topoPath=topTask.expected.some(p=>p.startsWith(activeQ?.unfinishedPath)&&p!==activeQ.unfinishedPath)?activeQ.unfinishedPath:'';
 topoRender('')
}
function topoRender(msg){
 const g=topTask;activeQ.unfinishedPath=topoPath;
 if(!activeQ.peek)save();
 Q('#topolines').innerHTML=`<div class="pathline">${[...topoPath.padEnd(g.v.length,'·')].join('　')}</div>`;
 Q('#topoMsg').textContent=msg;Q('#topoList').textContent='已记 '+topoSet.size+' 条　'+[...topoSet].sort().join(' · ');
 for(let b of QA('[data-a="topo"]'))b.disabled=topoPath.includes(b.dataset.z)
}
function hitTopo(v){
 const g=topTask;if(!g||!g.v.includes(v)||topoPath.includes(v))return;
 let msg='',prev=g.arcs.filter(a=>a[1]===v&&!topoPath.includes(a[0])).map(a=>g.prefix+a[0]);
 if(prev.length){msg=g.prefix+v+' 还要等 '+prev.join('、')+'。';hint()}
 else topoPath+=v;
 if(topoPath.length===g.v.length){
   let dupe=topoSet.has(topoPath);topoSet.add(topoPath);msg=dupe?'这条已记录。':topoSet.size===g.expected.length?g.expected.length+' 条都找到了。':'已收下 '+topoPath;
   activeQ.paths=[...topoSet];topoPath=''
 }
 topoRender(msg)
}
