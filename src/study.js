function uMin(u){return Math.ceil(u.seconds/60/rate())}
function statusU(u){
 let w=u.segs.filter((a,i)=>S.watched[u.id+'-'+i]).length,p=u.core.filter(studied).length;
 return {w,p,all:w===u.segs.length,done:w===u.segs.length&&p===u.core.length,active:w>0||p>0}
}
function focusRow(u){
 const s=statusU(u),flag=s.done?'已完成':s.active?'进行中':u.extra?'补充':'';
 return `<a href="#unit/${u.id}" class="courseRow ${s.done?'done':''}">
 <span class="seq">${s.done?ico('yes',21):pad(u.id)}</span>
 <span class="middle"><strong>${u.title}</strong><small>${u.segs.map(x=>'P'+pad(x.p)).join(' + ')}　·　原速 ${mm(u.seconds)}　·　${s.p}/${u.core.length} 题</small></span>
 ${flag?pill(flag,s.done?'mint':'ochre'):''}${ico('next')}</a>`
}
function todayBox(){
 let d=dueIDs(),w=Object.keys(S.attempts),n=w.filter(k=>sameDay(attempt(k).log.at(-1).time,Date.now())).length,miss=w.filter(k=>last(k)==='miss').length;
 return `<div class="box side taskbox"><div class="over">今日回顾</div>
 <div class="sideCount"><b>${d.length}</b> 题到期 <a class="link" href="#review">复习记录 ${ico('next',15)}</a></div>
 <div class="smstats">今天练过 ${n} 题<span>·</span>待订正 ${miss} 题</div>
 ${d.length?startButton(d.slice(0,10),'先回顾 '+Math.min(10,d.length)+' 题','main wide','到期复习'):'<p class="hint">完成练习后，这里会按答题情况排出复习时间。</p>'}
 </div>`
}
function alerts(){
 const list=[['14/24:40','原稿漏掉的树与编码','从树的转换一路补到哈夫曼。'],['15/21:11','两个分母恰好都是 7','一个数关键字，一个数初址。'],['15/23:42','快排下标的两处笔误','按教材第 333 页核对。']];
 return `<div class="box side"><div class="row"><h3>重点核对</h3><a class="link" href="#audit">全部 ${ico('next',13)}</a></div>${list.map(([k,x,y])=>btn('hear',`<span><strong>${x}</strong><small>${y}</small></span>${ico('ear')}`,k,'sourceRow')).join('')}</div>`
}
function cardResume(){
 let q=S.queue;return q?`<div class="ongoing">${ico('edit')}<span>${esc(q.tag)} · 上次做到第 ${q.index+1} / ${q.ids.length} 题</span>${btn('resume','接着做 '+ico('next',15),'','link')}</div>`:''
}
function routeOverview(){
 const u=(S.focus>1&&!doneU(U[S.focus-1])?U[S.focus-1]:firstU()),rs=statusU(u),done=doneCount(),p=U.slice(0,9).flatMap(x=>x.core).filter(studied).length;
 const shown=u.id===1?pointerIllustration():({2:graph('zigzag'),3:graph('digraph'),4:graph('bst'),5:graph('general'),6:graph('digraph'),7:graph('mstR'),8:graph('binarySearch'),9:pointerIllustration(),10:graph('topo')})[u.id];
 const heroTitle=['顺序表 · 把第 3 位腾出来','指针练习 · 每层只有一个结点','队列应用 · 图的广度优先搜索','二叉树 · 给出遍历顺序','树的转换 · 找第一个孩子','有向图 · 按出边建邻接表','最小生成树 · 从 0 出发','折半查找 · 逐层计数','复用插入操作 · 搬移方向','有向图 · 活动之间的先后'][u.id-1];
 return `<section class="overview">
 <div class="row summary"><div class="over">课程总览 <i></i> 蜂考 12 讲与校内重点</div>${btn('settings',esc(studyDays())+' '+ico('tune',16),'','link')}</div>
 ${specialBox()}
 <div class="hero">
 <div><div class="over">${u.extra?'补充轮':doneU(u)?'回顾':'接下来'}　/　${pad(u.id)} · ${u.segs.map(x=>'P'+pad(x.p)).join(' + ')}</div>
 <h1>${u.title}</h1><p>${u.why}</p>
 <div class="facts"><span>${ico('play',15)} ${rate()} 倍速约 ${uMin(u)} 分钟</span><span>${ico('edit',15)} ${u.core.length} 题 · 约 ${u.practice} 分钟</span></div>
 <div class="actions"><a class="main" href="#unit/${u.id}">${rs.active?'继续本段':'进入本段'} ${ico('next')}</a>${rs.all?startButton(u.core,'开始练习','line','第 '+u.id+' 段'):pdf(parseInt(u.notes),'笔记 '+u.notes+' 页','line')}</div>
 </div>
 <div class="heroArt"><div>${shown}</div><span>${heroTitle}</span></div></div>
 ${cardResume()}
 <div class="split"><div>
 <div class="box role"><div class="row"><h2>第一轮学习</h2><span class="muted">${done} / 9 段　·　${p} / ${U.slice(0,9).reduce((n,u)=>n+u.core.length,0)} 题</span></div>
 ${progress(done,9)}
 <p class="help muted">按主题连续看完再切到练习。第一轮视频原速 5 小时 31 分 36 秒，不含手写和补读。</p>
 ${U.slice(0,9).map(focusRow).join('')}</div>
 <div class="box topgap"><h3>有余力再补</h3>${focusRow(U[9])}<p class="help">两轮合计 6 小时 21 分 23 秒，覆盖 12 讲的全部时段。补充轮表示顺序靠后。</p></div></div>
 <aside>${todayBox()}${alerts()}
 <div class="side box"><div class="row"><h3>考前上手</h3>${pill('120 分钟')}</div><p>先做 10 选择、2 简答、5 解答、2 道算法设计的整卷，再按失分点回看。</p><a class="line wide" href="#exam">打开模拟考 ${ico('next')}</a></div>
 <div class="side box"><h3>还没听过数据结构？</h3><p>先花几分钟复习结构体、指针与引用形参，后续代码可以对照纯 C 版本读。</p>${pdf(2,'从 C 语言衔接页开始')}</div>
 </aside></div></section>`
}
function listQ(ids,only=false){
 return ids.filter(k=>C[k]).map(k=>{let c=C[k],g=last(k);
 return `<div class="qRow"><span class="qid">${esc(k)}</span><button class="qname" data-a="card" data-z="${k}"><strong>${isTop(k)?'<span class="mustmark">点名</span>':''}${esc(c.title)}</strong>${only?'':'<small>'+esc(c.source)+' · 第 '+c.ch+' 章'+(c.part?' · P'+pad(c.part)+' '+esc(c.time):'')+(c.status==='adapt'?' · 有补设条件':'')+'</small>'}</button>
 ${g?pill(gradeWord[g],g==='ok'?'mint':g==='miss'?'red':'ochre'):pill(c.form)}
 ${btn('star',ico('pin'),k,'circle bookmark '+(S.star[k]?'marked':''),'aria-label="收藏 '+k+'" aria-pressed="'+!!S.star[k]+'"')}</div>`
 }).join('')
}
function oneUnit(id){
 let u=U[id-1]||U[0];S.focus=u.id;save();
 const st=statusU(u),first=st.all?0:u.segs.findIndex((a,i)=>!S.watched[id+'-'+i]),np=parseInt(u.notes);
 const exercises=u.core.filter(k=>!studied(k)),themes=K.chapters.filter(c=>u.chapters.includes(c.n));
 return `<div class="row backrow"><a href="#study" class="link">${ico('back')} 全部学习段</a>${btn('settings',rate()+' 倍速估时 '+ico('tune'),'','link')}</div>
 ${sectionName('学习段 '+pad(u.id)+(u.extra?'　·　补充':'　·　原速 '+mm(u.seconds)),u.title,u.why)}
 ${cardResume()}
 <div class="split"><div><section class="box spaced">
 <div class="row"><h2>先连贯看完</h2>${pill('约 '+uMin(u)+' 分钟','mint')}</div>
 <p class="help">每个时间段按原速标注。视频在哔哩哔哩打开，时间链接失效时按这里的分集与起止点播放。</p>
 ${u.segs.map((s,i)=>`<div class="video"><div class="row"><span class="qid">P${pad(s.p)}</span><strong>${s.title}</strong><span class="muted alignRight">${s.fromTime} – ${s.toTime}</span></div>
 <div class="actions">${link(s.url,ico('play')+'从 '+s.fromTime+' 播放',first===i&&!st.all?'main':'line')}
 ${btn('watched',S.watched[id+'-'+i]?ico('yes')+'看完了，撤销':'标记看完',id+'-'+i,'minor '+(S.watched[id+'-'+i]?'on':''),'aria-pressed="'+!!S.watched[id+'-'+i]+'"')}</div>
 <details><summary>讲解位置与课内题 · ${s.topics.length} 个知识点</summary>
 ${K.course[s.p-1].timeline.filter(t=>s.topics.includes(t.id)).map(t=>`<div class="cue">${link(t.url,t.time,'link')} <span>${esc(t.title)}<small>${esc(t.note)}</small></span></div>`).join('')}
 <div class="actions">${startButton(s.examples.filter(k=>C[k]?.status==='ready'),'复练本段课中题','line',s.title+' · 课中复练')}${btn('lesson','看本讲所有条目',String(s.p),'link')}</div></details>
 </div>`).join('')}
 <h3>听课时留意</h3><p>${u.when}</p><div class="asideNote"><b>校内补充</b><p>${u.local}</p></div>
 <div class="actions">${pdf(np,'印刷笔记 '+u.notes+' 页')}${id===3?pdf(32,'KMP 补页'):''}</div></section>
 ${mustUnit(id)}
 <section class="box spaced topgap" id="practice"><div class="row"><h2>合上笔记，再动笔</h2>${pill('约 '+u.practice+' 分钟')}</div><p>练到能做到这一步就可以往下走。${u.goal}</p>
 ${listQ(u.core,true)}
 <div class="actions">${startButton(exercises.length?exercises:u.core,exercises.length?'练剩下的 '+exercises.length+' 题':'重做这组','main','第 '+id+' 段练习')}
 ${id<10?link('#unit/'+(id+1),'下一段','line',false):link('#exam','进入模拟考','line',false)}</div>
 <details><summary>换一组数据再做 · ${u.stretch.length} 题</summary>${listQ(u.stretch,true)}<div class="actions">${startButton(u.stretch,'开始扩展练习','line','第 '+id+' 段扩展')}</div></details>
 </section>
 <section class="box topgap spaced"><h2>章末复测</h2><p class="help">这些题会跨前后几讲。相应章节学完后再做一遍，测试能否换题复现。</p>${themes.map(ch=>`<div class="chaprow"><div><strong>第 ${ch.n} 章 · ${ch.title}</strong><small>${ch.note}</small></div>${startButton(ch.core,ch.core.length+' 题','line',ch.title+' · 章末')}</div>`).join('')}</section></div>
 <aside><div class="box side"><div class="row"><h3>老师怎么说</h3>${link('#audit/u'+id,'本段核对','link',false)}</div>
 ${u.evid.map(k=>btn('hear',`<span><strong>${EV[k].title}</strong><small>录音 ${k.replace('/',' · ')}</small></span>${ico('ear')}`,k,'sourceRow')).join('')}</div>
 <div class="box side"><h3>自己的笔记</h3><p class="help">看完再写一句最容易忘的步骤。输入时自动保存。</p><textarea id="ownNote" data-unit="${id}" rows="6" aria-label="本段笔记" placeholder="卡在哪里，下次先回想什么？">${esc(S.notes[id]||'')}</textarea></div>
 ${todayBox()}</aside></div>`
}
let filters={txt:'',kind:'all',ch:'all',state:'all',lesson:'all',count:28};
let curIds=[];
const qKinds={all:'全部来源',daily:'闭卷加练',hot:'点名复测',set:'课堂综合题',hw:'老师作业',focus:'校内重点练习',mid:'期中',lab:'实验',self:'蜂考配套自测',example:'蜂考课中例题',tail:'蜂考片尾题',extra:'课本与 C 补练',print:'纸本自测'};
function selBox(id,items,current,label){
 return `<select id="${id}" aria-label="${esc(label)}">${Object.entries(items).map(([k,v])=>`<option value="${esc(k)}" ${k===String(current)?'selected':''}>${esc(v)}</option>`).join('')}</select>`
}
function bank(){
 let cs={all:'全部章节'},ps={all:'全部分集'};K.chapters.forEach(a=>cs['c'+a.n]='第 '+a.n+' 章 '+a.title);K.course.forEach(p=>ps['p'+p.p]='P'+pad(p.p)+' '+p.title);
 return `${sectionName('校内题组与蜂考题库','练习库','可按来源、章节、分集和掌握情况筛选。部分条目是同一例题的不同步骤。')}${cardResume()}
 <div class="box spaced"><div class="searchbar">${ico('search')}<input type="search" id="banksearch" value="${esc(filters.txt)}" placeholder="搜题号、关键词或题意，如 M06、拓扑、ASL" aria-label="搜索练习库">${btn('clear bank','清除筛选','','link')}</div>
 <div class="filters">${selBox('qkind',qKinds,filters.kind,'题目来源')}${selBox('qchapter',cs,filters.ch,'章节')}${selBox('qpart',ps,filters.lesson,'分集')}${selBox('qstate',{all:'全部记录',high:'老师点名题',core:'第一轮与补充任务',new:'未作答',lost:'待订正和用过提示',due:'现在到期',saved:'已收藏',codes:'算法设计'},filters.state,'学习状态')}</div>
 <div class="actions">${btn('group','点名复测 5 题','hot','chip')}${btn('group','闭卷加练 10 题','daily','chip')}${btn('group','综合题 10 题','set','chip')}${btn('group','老师作业 10 题','hw','chip')}${btn('group','重点练习 20 题','focus','chip')}${btn('group','五道算法设计','zcode','chip')}${btn('group','期中十组','mid','chip')}${btn('group','实验题','lab','chip')}</div></div>
 <div id="banklist" class="box topgap spaced"></div>`
}
function queryMatch(search,fields){let text=fields.join(' ').toLowerCase().replace(/\s/g,'');return search.toLowerCase().trim().split(/\s+/).every(w=>text.includes(w))}
function banklist(){
 let f=filters,nowdue=new Set(dueIDs());
 let arr=Object.values(C).filter(q=>{
  let k=q.uid,l=last(k);
  return (f.kind==='all'||f.kind===q.kind)&&(f.ch==='all'||f.ch==='c'+q.ch)&&(f.lesson==='all'||f.lesson==='p'+q.part)&&
   (f.state==='all'||({high:isTop(k),core:q.core,new:!l,lost:l==='hard'||l==='miss',due:nowdue.has(k),saved:S.star[k],codes:q.form==='算法设计'}[f.state]))&&
   (!f.txt||queryMatch(f.txt,[k,q.title,q.ask,q.topicNames?.join(' '),q.source,q.form,q.chapter,q.label,q.photoKeys?.join(' ')]))
 });
 let order=Object.keys(qKinds);
 arr.sort((a,b)=>order.indexOf(a.kind)-order.indexOf(b.kind)||a.uid.localeCompare(b.uid));
 let ids=arr.map(x=>x.uid);curIds=ids;
 let batch=ids.filter(k=>C[k].status==='ready'&&!studied(k)).slice(0,8);
 let remake=!batch.length;if(remake)batch=ids.filter(k=>C[k].status==='ready').slice(0,8);
 Q('#banklist').innerHTML=`<div class="row"><h2>${ids.length} 个条目</h2>${startButton(batch,(remake?'再练 ':'先做 ')+batch.length+' 题','main','筛选练习')}</div>
 <p class="help">点击题目可以单独作答。标注补设条件的条目仅供单独辨析，不进入默认题组。</p>
 ${ids.length?listQ(ids.slice(0,f.count)):empty('没有匹配的题目','试试减少一个筛选条件。')}
 ${ids.length>f.count?btn('more bank','继续展开 · 还剩 '+(ids.length-f.count)+' 条','','line wide topgap'):''}`
}
function reviews(){
 let ks=Object.keys(S.attempts),due=dueIDs(),wrong=ks.filter(k=>last(k)!=='ok'),fav=Object.keys(S.star).filter(k=>S.star[k]).length;
 let fresh=new Set(firstRetests()),timeline=uniq([...due,...ks.slice().sort((k,l)=>efficientDue(attempt(k))-efficientDue(attempt(l)))]);
 const history=ks.flatMap(k=>S.attempts[k].log.map(x=>({...x,k}))).sort((a,b)=>b.time-a.time);
 let variations=uniq(wrong.flatMap(k=>[...(C[k].related||[]),...U[C[k].unit-1].stretch])).filter(k=>C[k]&&C[k].status==='ready'&&!ks.includes(k)).slice(0,6);
 return `${sectionName('先回忆，后订正','到期复习','答错约 10 分钟后再试。借助提示的题次日再测，跨日独立答对后才延长间隔。')}${cardResume()}
 ${reviewLimit()}${specialBox()}
 <div class="summarygrid">
 ${[['可回顾题库',due.length],['需订正或提示',wrong.length],['累计练过',ks.length],['已收藏',fav]].map(([l,n])=>`<div class="box number"><span>${l}</span><b>${n}</b></div>`).join('')}</div>
 <div class="split"><div class="box spaced"><div class="row"><h2>完整复习队列</h2>${startButton(due.slice(0,10),'另选前 '+Math.min(10,due.length)+' 题','main','到期复习')}</div>
 ${!ks.length?empty('第一题从哪里开始？','<a href="#unit/1" class="link">从第 1 段听课练习</a>，或者 <a href="#bank" class="link">挑一道已经学过的题</a>。'):''}
 ${timeline.map(k=>{let a=attempt(k),next=fresh.has(k)?Date.now():efficientDue(a);return `<div class="reviewRow"><div>${btn('card','<b>'+esc(k)+' '+esc(C[k].title)+'</b>',k,'plain')}<small>${fresh.has(k)?'点名题 · 跨日换题':gradeWord[last(k)]}　·　已练 ${a?.log?.length||0} 次${S.errors[k]?'　·　'+esc(S.errors[k]):''}</small></div>${pill(next<=Date.now()?'现在可练':humanDate(next),next<=Date.now()?'red':'')}</div>`}).join('')}
 </div><aside>
 <div class="box side"><h3>错题与变式</h3><p class="help">先遮住旧答案，隔一会儿重做，再换同主题或同一段的题检验。</p>
 ${startButton(wrong.slice(0,10),'重练薄弱项','line wide','薄弱项重做')}${startButton(variations,'换题练 '+variations.length+' 道','line wide topgap','关联变式')}<div class="actions">${btn('saved bank','查看收藏','','link')}${btn('settings','调整日期与备份','','link')}</div></div>
 <div class="box side"><h3>最近的练习</h3>${history.slice(0,12).map(a=>`<div class="sourceRow"><span><strong>${a.k} · ${gradeWord[a.grade]}</strong><small>${humanDate(a.time)}${a.first?'　初次':''}</small></span></div>`).join('')||'<p class="help">完成自评后记录会出现在这里。</p>'}</div></aside></div>`
}
