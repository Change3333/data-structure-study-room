const topics=K.priority;
const isTop=k=>!!C[k]?.hot;
const topIds=topics.flatMap(g=>g.core);
const topAll=topics.flatMap(g=>[...g.core,g.test]);
function readiness(g){
 const solved=g.core.filter(k=>last(k)==='ok').length;
 const passed=solved===g.core.length,exam=last(g.test)==='ok';
 const retryTime=(attempt(g.test)?.log||[]).findLast(l=>l.grade!=='ok')?.time||0;
 const coreMastery=k=>{let log=attempt(k)?.log||[];let invalid=log.findLastIndex(v=>v.grade!=='ok');return log.slice(invalid+1)};
 const when=passed?Math.max(...g.core.map(k=>coreMastery(k)[0]?.time||0)):Infinity;
 const since=Math.max(when,retryTime);
 const transfer=exam&&attempt(g.test).log.some(l=>l.grade==='ok'&&l.time>since&&!sameDay(since,l.time));
 const steady=passed&&transfer;
 let state=steady?'已跨日通过':passed?exam?'等跨日复测':'待做变式':g.core.some(studied)?'练习中':'未开始';
 return {solved,passed,steady,state,exam,when}
}
function specialBox(){
 let done=topIds.filter(k=>last(k)==='ok').length,master=topics.filter(g=>readiness(g).steady).length;
 return `<a href="#must" class="priorityline"><span class="hoticon">${ico('pin',18)}</span><span class="pline"><b>老师点名的“百分百考”</b><small>第一章 · 哈夫曼 · Prim 与 Kruskal · 拓扑排序 · 哈希与 ASL</small></span><span class="pstat">独立答对 ${done} / 10　·　跨日通过 ${master} / 5 组</span><span class="hotaction">去专项 ${ico('next',16)}</span></a>`
}
function firstRetests(now=Date.now()){
 return topics.filter(g=>{
   const t=readiness(g);
   if(!t.passed||t.steady||now<=t.when||sameDay(now,t.when))return false;
   const l=attempt(g.test)?.log.at(-1);
   return !l||l.time<now&&!sameDay(l.time,now)&&l.grade==='ok';
 }).map(g=>g.test)
}
function reviewTop(){return dueIDs().filter(isTop)}
function groupVideos(g){
 let u=U[g.unit-1],q=K.course[g.v-1];
 let linkUrl='https://www.bilibili.com/video/BV1eaCPYSEtH/?p='+g.v+'&t='+secs(g.fr);
 return `<div class="refs">${link('#unit/'+g.unit,ico('book',15)+' 第 '+g.unit+' 段 · 连看 '+mm(u.seconds),'link',false)}
 ${link(linkUrl,ico('play',15)+' 复看 P'+pad(g.v)+' '+g.fr+'–'+g.to,'link')}
 ${link(LINKS.pdf+'#page='+parseInt(g.pp),'讲义 '+g.pp+' 页','link')}</div>`
}
function focusClips(g){
 return `<div class="listenStrip"><span>听老师讲</span>${g.clips.map((c,i)=>btn('play marked',ico('play',13)+c.name+' '+c.n+' · '+c.at,g.num+'-'+i,'clipBtn','aria-pressed="false"')).join('')}</div><div class="listenSlot" id="listen${g.num}"></div>
 <details class="clipRefs"><summary>原段、转录和校订依据</summary><div class="refs">${g.ev.map(k=>listen(k,'录音 '+k.replace('/',' · '))).join('')}</div></details>`
}
function stopClip(){
 const p=Q('#marked');
 if(p){p.pause();p.ontimeupdate=p.onloadedmetadata=p.onerror=p.onplay=null;p.parentElement.replaceChildren()}
 for(let el of QA('.clipBtn[aria-pressed="true"]'))el.setAttribute('aria-pressed','false')
}
function playClip(el){
 let [num,j]=el.dataset.z.split('-').map(Number),c=topics[num-1]?.clips[j],wrap=Q('#listen'+num);
 if(!c||!wrap)return;
 const before=el.getAttribute('aria-pressed')==='true';
 stopClip();if(before)return;
 el.setAttribute('aria-pressed','true');
 wrap.innerHTML=`<audio controls id="marked" preload="metadata" aria-label="${esc(c.name)}课堂片段"></audio><div class="clipCaption" role="status">录音 ${c.n}　${c.start}–${c.end}　·　播至段尾自动暂停</div>`;
 const p=Q('#marked'),a=secs(c.start),b=secs(c.end),msg=wrap.querySelector('.clipCaption');
 p.src=K.audio[c.n].file+'#t='+a+','+b;
 p.onloadedmetadata=()=>{if(p.isConnected&&Math.abs(p.currentTime-a)>1)p.currentTime=a};
 p.onplay=()=>{if(p.currentTime>b-.25||p.currentTime<a-.3)p.currentTime=a};
 p.ontimeupdate=()=>{if(p.currentTime>=b&&!p.paused)p.pause()};
 p.onerror=()=>{msg.textContent='播放器未能载入。请确认从完整目录打开复习室，或展开下面的校订依据。'};
 p.play().catch(()=>{if(p.isConnected&&!p.error)msg.textContent='请点播放器播放。录音 '+c.n+'　'+c.start+'–'+c.end})
}

function mustPage(){
 let pass=topIds.filter(k=>last(k)==='ok').length,steady=topics.filter(g=>readiness(g).steady).length,eq=reviewTop();
 const tryit=topIds.filter(k=>last(k)!=='ok');
 const recommended=topics.find(g=>!readiness(g).passed);
 const context=recommended?U[recommended.unit-1]:null;
 let d=topics.map(g=>{
   let {solved,passed,steady,state,when}=readiness(g);
   let toDo=g.core.filter(k=>last(k)!=='ok');
   let seen=studied(g.test),active=eq.includes(g.test);
   let due=firstRetests().includes(g.test)?'今天可以独立复测，已加入到期复习。':seen?'上次'+gradeWord[last(g.test)]+'，下次回访 '+humanDate(efficientDue(attempt(g.test)))+'。':passed?active?'今天可以独立复测。':'明天合上笔记，用新数据再做。':'基础题独立做对后，隔一天换题。';
   return `<section class="box spaced hotcard" id="top${g.num}">
   <div class="row"><div class="over">重点 ${pad(g.num)}　/　${g.src}</div>${pill(state,steady?'mint':'ochre')}</div>
   <h2>${g.name}</h2>
   <p>${g.guide}</p>${groupVideos(g)}${sixStatus(g)}
   <div class="evidences"><p>${g.em}</p>${focusClips(g)}</div>
   <div class="row"><h3>先做基础题</h3><small>${solved} / ${g.core.length} 独立答对　·　约 ${g.practice} 分钟</small></div>
   ${listQ(g.core,true)}<div class="actions">${startButton(toDo.length?toDo:g.core,toDo.length?'练这组 '+toDo.length+' 题':'重做这组','main',g.name+' · 基础题')}
   ${startButton([g.test],'换题复测 · '+g.test+'　'+g.testM+' 分钟',active?'main':'line',g.name+' · 闭卷复测')}</div>
   <p class="help">${due}</p>
   <details><summary>同类扩展 · ${g.more.length} 题</summary>${listQ(g.more)}</details></section>`
 }).join('');
 return `${sectionName('最高优先级　/　五组专项','老师说的“百分百考”','把老师在各章和课末的点名合起来练。先按完整学习段听，再对照讲义动笔，最后隔天换一组数据。')}
 ${cardResume()}<div class="split"><div><div class="box spaced warmbox">
 <div class="row"><h2>${eq.length?'现在有 '+eq.length+' 道优先复测':recommended?'先过第 '+recommended.num+' 组　'+recommended.short:'检查跨日复测'}</h2>${pill('独立答对 '+pass+' / 10','ochre')}</div>
 ${progress(pass,10)}<p>${eq.length?'老师点名题到期后在这里优先出现。试着离开答案，把图、表或完整定义重新写出来。':recommended?'初学可回到学习段 '+pad(context.id)+'，把关联知识一起看完。若已听过课，直接做基础题。':'五组基础题均已独立答对。五道变式分别换了场景、权值、图或哈希函数，建议另起一张纸。'}</p>
 <div class="actions">${eq.length?startButton(eq,'优先回访','main','点名题回访'):context?link('#unit/'+context.id,'去连看第 '+context.id+' 段 '+ico('play'),'main',false):''}
 ${tryit.length?startButton(tryit,'连练未过的 '+tryit.length+' 题','line','高优先级基础题'):''}
 ${startButton(topics.map(g=>g.test),'闭卷复测 5 题 · 33 分钟','line','点名变式')}</div></div>
 ${d}</div>
 <aside class="sticky"><section class="box side"><div class="over">跨日通过　${steady} / 5 组</div>
 ${topics.map(g=>btn('top go',`<span><strong>${pad(g.num)}　${g.short}</strong><small>${readiness(g).state}</small></span>${ico('next',15)}`,g.num,'sourceRow')).join('')}
 <hr><p class="help">本组基础题全部独立答对后，在另一天独立做对换题复测，就记为跨日通过。后续答错或借助提示后会重新安排。</p>
 <div class="vlinks">${link(LINKS.priority,ico('book')+'打印专项与答题纸','link')}${listen('17/03:37','课末强调 · 录音 17')}</div></section>
 <div class="box side"><h3>第一次从哪里开始</h3><p class="help">先抓第 1 段概念。树的部分按 04 → 05 学，图按 06 → 07 学，再看 08。对树、图还陌生时，先补起点，复习时再跳到指定分秒。</p><a class="link" href="#study">完整学习路线 ${ico('next',14)}</a></div>
 </aside></div>`
}
function mustUnit(id){
 let arr=topics.filter(g=>g.unit===id);
 if(!arr.length)return '';
 return `<section class="box spaced topgap warmbox"><div class="row"><h2>本段的“百分百考”</h2><a href="#must" class="link">全部专项 ${ico('next',15)}</a></div>
 ${arr.map(g=>`<p><b>${g.name}</b>　${g.guide}</p>${startButton(g.core,'练 '+g.short+' · '+g.core.length+' 题','line',g.name)}`).join('')}
 <p class="help">和下面学习段共用答题记录，做过的题无需立刻再刷。</p></section>`
}
