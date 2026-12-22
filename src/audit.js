let auditF={text:'',type:'all',file:'all',unit:0},currentEv=null,stopTimer=0;
const explainers=[
 ['14/00:16','题型和范围','以教室照片上的四类题型安排，未新增填空题。'],
 ['14/24:40','转录漏掉约七分钟','补回树的转换、遍历代码、重建和哈夫曼。'],
 ['15/02:02','看清每一步','按 F09 逐图画 Prim 和 Kruskal，别只报总权。'],
 ['15/06:57','拓扑序列要写全','照片作业有 21 种可行序列，分六组检查。'],
 ['15/21:11','查找失败的分母','对 7 取余只从 0～6 起查，表长却是 10。'],
 ['15/23:42','快排课件笔误','教材第 333 页填左坑后 i++，填右坑后 j--。'],
 ['16/04:28','算法设计题量','与题型照片分开看，按两道练。'],
 ['17/02:09','先、后序正好相反','形态是单支树，左右方向可以交替。']
];
const focuses=[
 ['第一轮先练','第一章概念，顺序表与单链表操作，树与森林转换，遍历和重建，哈夫曼，图的两种存储与遍历，Prim、Kruskal、拓扑序列，成功和失败 ASL，四种排序。'],
 ['别漏掉校内补充','课本第 114 页 KMP、138 页二维地址、174 至 179 页树的递归和照片 F08 的五道算法设计。单源最短路先做 Dijkstra。'],
 ['时间紧就后移','Floyd、AOE 完整时间表、复杂平衡调整和红黑树细节。录音对后两者降低了要求。未听清或未单列的内容，仍可用章节小结查漏。']
];
function showAudit(){
 let id=extra.replace('~','/'),u=extra.startsWith('u')?parseInt(extra.slice(1)):0;
 auditF={text:'',type:'all',file:'all',unit:u>=1&&u<=10?u:0};currentEv=EV[id]||null;
 return `${sectionName('4 段录音 · 78 分 24 秒　/　2 份转录 · 11 张照片 · 44 份课件','划重点课 · 逐段核对','把老师的提示、原稿的疑点和核实后的做法分开看。时间按各段录音从零起算。')}
 ${specialBox()}
 <div class="box spaced" id="highlights"><div class="row"><h2>先看容易影响得分的地方</h2>${link(LINKS.pdf,'打印讲义 '+ico('up',14),'link')}</div>
 <div class="auditShort">${explainers.map(([k,t,d])=>btn('hear',`<small>${k.replace('/',' · ')}</small><strong>${t}</strong><span>${d}</span>`,k,'noteJump')).join('')}</div>
 <details><summary>复习优先级与核对方法</summary>${focuses.map(([a,b])=>'<p><b>'+a+'</b>　'+b+'</p>').join('')}<p>按整段录音在本机多次独立识别，再把两份原稿的 70 个正文段落与录音时间、照片、教材和课件交叉核对。另有 5 段属于标题或转录说明。下文是整理后的纪要，算例、补充说明和复习建议由本地整理加入。教室回声会影响术语、数字与否定词。五组“百分百考”来自全课多处点名。存疑处保留原音，题量与分值以题型照为准。</p>
 <p>时间点为回听入口，可提前几秒听上下文。教材按印刷页编号，点击页码会打开清华大学出版社的书目。课件按文件内第几张计数，含隐藏页。照片按文件名排序编号，关联按题意匹配。${link(LINKS.audioTable,'下载对照表','link')}</p></details>
 </div>
 <div class="split auditSplit" id="timeline"><aside class="sticky">
 <section class="box side"><div class="over">原音定位</div><div id="playerinfo" class="playerinfo"></div>
 <audio id="heard" controls preload="metadata" aria-label="课堂录音"></audio>
 <div class="audioTools">${btn('rewind','退 5 秒','','minor')}${btn('again','重听本段','','minor')}${selBox('audioRate',{'1.0':'原速','0.8':'0.8 倍','1.25':'1.25 倍','1.5':'1.5 倍'},'1.0','录音倍速')}</div>
 <label class="check"><input id="loopend" type="checkbox" checked> 到段尾自动暂停</label><div id="openraw"></div></section>
 <section class="box side"><h3>证据来源</h3><div class="vlinks">${link(LINKS.exam,'题型与分数照片','link')}${LINKS.files.map((s,i)=>link(s,esc(s.split('/').at(-1)),'link')).join('')}<a href="#files" class="link">照片、课件和讲义</a></div><p class="help">原录音和原稿都留在本机。播放失败时可直接打开对应文件。</p></section></aside>
 <div><div class="box spaced">
 <div class="searchbar">${ico('search')}<input id="esearch" type="search" placeholder="搜关键字、原稿编号或课件编号" aria-label="搜索录音核对表">${btn('clear ev','全部','','link')}</div>
 <div class="filters">${selBox('efile',{all:'全部录音',f14:'14 · 36:24',f15:'15 · 27:31',f16:'16 · 09:54',f17:'17 · 04:34'},'all','筛选录音')}${selBox('etype',{all:'全部类别',订正:'订正',补录:'原稿漏记',存疑:'仍存疑',核准:'核准',静段:'停顿与环境声'},'all','核对类别')}
 ${selBox('eunit',Object.fromEntries([['u0','全部学习段'],...U.map(r=>['u'+r.id,'第 '+r.id+' 段'])]),'u'+auditF.unit,'学习段')}</div>
 <p id="evCount" class="muted help"></p></div><div id="evrows"></div></div></div>`
}
function deckRef(id,pg){return link(K.slides[id].path,esc(id)+' 第 '+esc(pg.replaceAll('-','–'))+' 张 '+ico('up',11),'link')}
function photoBtn(k,l){return PH[k]?link(PH[k].path,esc(l||k)+' '+ico('up',11),'link'):''}
function piece(r){
 let targ=r.book?book(parseInt(r.book),'教材 '+r.book.replaceAll('-','–').replaceAll(' ','、')+' 页'):'',refs=r.refs.map(k=>`<p><span class="mono">${k}</span>　${esc(K.gem[k])}</p>`).join('');
 let matched=r.tasks||[];
 let sourceNotes='';if(r.key==='15/23:42')sourceNotes=`<div class="asideNote"><b>一趟划分的反例</b><p>输入 3、1、5、4、2。若照课件那两次赋值后的下标更新，输出会变成 2、1、5、3、2，丢了 4。按教材，2 填左坑，5 填右坑，把 3 放回，得到 2、1、3、4、5。</p>${book(333)} ${deckRef('10-02','11')}</div>`
 return `<article class="box evitem" id="ev${r.id}" data-key="${r.key}">
 <div class="evtop">${btn('seek',ico('play',15)+' 录音 '+r.n+'　'+r.at+'–'+mm(r.end),r.key,'audioJump')}${r.hot?link('#must','老师点名','tag ochre',false):''}${pill(r.status,({核准:'mint',订正:'red',补录:'blue',存疑:'ochre'})[r.status]||'')}</div>
 <h3>${esc(r.title)}</h3><p>${esc(r.main)}</p><p class="diff">${esc(r.diff)}</p>${sourceNotes}
 <div class="refs">${targ}${r.slides.map(([i,p])=>deckRef(i,p)).join('')}${r.photos.map(k=>photoBtn(k,k==='T00'?'题型照':k)).join('')}${r.unit?link('#unit/'+r.unit,'去第 '+r.unit+' 段','link',false):''}</div>
 ${matched.length?'<div class="actions">'+showCards(matched)+'</div>':''}
 ${r.refs.length?`<details><summary>对照原转录　${r.refs.join(' / ')}</summary><div class="gemtext"><b>原稿可能含误识，复习以上方订正为准。</b>${refs}</div></details>`:''}
 </article>`
}
function evrows(){
 let a=auditF;
 let r=E.filter(z=>(a.file==='all'||a.file==='f'+z.n)&&(a.type==='all'||a.type===z.status)&&(!a.unit||a.unit===z.unit)&&(!a.text||queryMatch(a.text,[z.key,z.title,z.main,z.diff,z.book,z.photos.join(' '),z.slides.flat().join(' '),...z.refs,...z.refs.map(q=>K.gem[q])])));
 Q('#evrows').innerHTML=r.map(piece).join('')||empty('没有匹配的段落','试试“查找”“树”或“B31”。');
 Q('#evCount').textContent='当前 '+r.length+' / '+E.length+' 段，点时间直接播放。订正包含术语、页码和题意修正。';
 if(currentEv)Q('#ev'+currentEv.id)?.classList.add('current');
 return r
}
function playHere(e,play=true){
 let p=Q('#heard');if(!p||!e)return;
 currentEv=e;
 QA('.evitem.current').forEach(x=>x.classList.remove('current'));Q('#ev'+e.id)?.classList.add('current');
 const name=K.audio[e.n].file;
 Q('#playerinfo').innerHTML=`<strong>${esc(e.title)}</strong><small>录音 ${e.n}　${e.at} – ${mm(e.end)}</small>`;
 Q('#openraw').innerHTML=link(name+'#t='+e.start,'打开录音 '+e.n+' 原件','link')+'<p class="help" id="audioMsg">保留约 2 秒上下文。</p>';
 p.pause();const where=Math.max(0,e.start-2);
 if(p.dataset.n!==String(e.n)||p.error){p.dataset.n=e.n;p.src=name;p.load()}
 const seek=()=>{if(currentEv!==e||!p.isConnected)return;
  p.currentTime=where;p.playbackRate=Number(Q('#audioRate').value);
  if(play)p.play().catch(()=>{if(Q('#audioMsg'))Q('#audioMsg').textContent='点击播放器的播放键即可复听。'})
 };
 if(p.readyState>=1)seek();else{p.currentTime=where;p.onloadedmetadata=seek}
 p.ontimeupdate=()=>{if(Q('#loopend')?.checked&&p.currentTime>=e.end-.04&&!p.paused)p.pause()};
 p.onerror=()=>{if(Q('#audioMsg'))Q('#audioMsg').textContent='当前浏览器无法播放，试试打开原录音文件。'}
}
function locateEv(key,auto=true){
 let r=EV[key];if(!r)return;
 if(!Q('#ev'+r.id)){auditF={text:'',type:'all',file:'all',unit:0};Q('#esearch').value='';Q('#efile').value=Q('#etype').value='all';Q('#eunit').value='u0';evrows()}
 playHere(r,auto);
 const top=Q('#ev'+r.id);if(!top)return;
 if(innerWidth<850)Q('#timeline').scrollIntoView({block:'start'});else top.scrollIntoView({block:'start'});
 if(innerWidth<850){let first=Q('#evrows');first.prepend(top);Q('#audioMsg').textContent='已将所选段落置于筛选栏下方。可退 5 秒听上下文。'}
}
function hear(k){
 if(!EV[k])return;
 close();
 if(route!=='audit'){targetKey=k;go('audit/'+k.replace('/','~'))}
 else locateEv(k,true)
}
function fileMain(){
 return `${sectionName('离线资料 · 原件与索引','学习资料','照片按文件名编号。课件页号从第一张起算，点文件名可用本机办公软件打开。')}
 <div class="filebar">${link(LINKS.calendar,ico('book')+'每日备考日历','line')}${link(LINKS.sprint,'五项闭卷手算纸','line')}${link(LINKS.priority,ico('book')+'百分百考专项','line')}${link(LINKS.corrected,'Word 录音校订稿','line')}${link(LINKS.tests,'模拟题 C 自测','line')}${pdf(1,'蜂考 36 页笔记','line')}${link(LINKS.pdf,ico('book')+'划重点讲义','line')}${link(LINKS.mock,ico('edit')+'模拟卷与评分','line')}${book(1,'教材书目 · 第 7 版','line')}${link(LINKS.notesIndex,'分讲笔记目录','line')}${link(LINKS.plannerTable,'每日任务表','line')}${link(LINKS.cf,ico('save')+'C 语言自测','line')}${link(LINKS.exerciseTable,'全部题目表','line')}${link(LINKS.audioTable,'核对表','line')}</div>
 <div class="asideNote topgap"><b>配套教材</b><p>${esc(LINKS.bookTitle)}。网页保留印刷页码，教材链接指向出版社，不包含全书电子版。</p></div>
 <div class="box spaced topgap" id="decks"><div class="row"><h2>课件检索</h2>${pill('44 份 · 1,821 张','mint')}</div>
 <p class="help">可搜索课件标题与可提取的页内文字。纯图片、公式和动画请以原课件为准。快速排序课件 10-02 第 11 张的修正见 ${listen('15/23:42','录音与教材对照')}。</p>
 <div class="searchbar">${ico('search')}<input id="decksearch" type="search" placeholder="例如 最小生成树、9.13、平衡因子" aria-label="搜索 44 份课件">${selBox('deckch',Object.fromEntries([['all','全部章节'],...K.chapters.map(c=>['c'+c.n,'第 '+c.n+' 章'])]),'all','课件章节')}</div>
 <div id="deckres"></div></div>
 <section class="box spaced topgap" id="pictures"><h2>课堂照片与题型</h2><p class="help">F01 与 F05 同题，F10 对应之前的期中照片。点击图片打开原件。</p><div class="photos">
 ${Object.entries(PH).map(([k,v])=>`<article><a href="${esc(v.path)}" target="_blank" rel="noopener"><img loading="lazy" src="${esc(v.path)}" alt="${esc(v.title)}"></a><div><b>${k}　${v.title}</b><p>${v.note}</p>${startButton(v.tasks,'练对应题','link',v.title)}</div></article>`).join('')}
 </div></section><div class="box spaced topgap"><h2>实验与课内题</h2><p>从期中的十组知识题、十七项实验、逐讲例题和片尾练习进入。个别题面有标注，默认题组已避开条件不完整的题。</p>
 <div class="actions">${btn('group','期中十组','mid','line')}${btn('group','校内实验','lab','line')}${btn('group','课堂例题','example','line')}${btn('group','片尾练习','tail','line')}${link(LINKS.corpus,'原题库数据','line')}</div>
 <details><summary>章节复测与各分集资料</summary>${K.chapters.map(c=>`<div class="chaprow"><div><strong>第 ${c.n} 章 · ${c.title}</strong><small>${c.note}</small></div>${startButton(c.core,'章末复测','line',c.title+' · 章末')}</div>`).join('')}
 ${K.course.map(c=>`<div class="chaprow"><div><strong>P${pad(c.p)} · ${c.title}</strong><small>${c.length}　·　教材 ${esc(c.raw)} 页</small></div><div class="refs">${link(c.url,'视频','link')}${link(c.doc,'分讲笔记','link')}${btn('lesson','相关题',c.p,'link')}</div></div>`).join('')}</details></div>`
}
function deckres(){
 let txt=Q('#decksearch').value.trim(),ch=Q('#deckch').value;
 let a=[],n=0;
 for(let [id,x]of Object.entries(K.slides)){
   if(ch!=='all'&&ch!=='c'+x.ch)continue;
   let match=txt?x.slides.map((s,i)=>[i+1,s]).filter(([i,s])=>queryMatch(txt,[s])):[];
   if(txt&&!match.length&&!queryMatch(txt,[x.title,id]))continue;
   n+=match.length;
   a.push(`<div class="slideItem"><div>${link(x.path,esc(id)+' '+esc(x.title)+' '+ico('up',12),'slidelink')}<small>${x.n} 张${match.length?'　·　匹配 '+match.length+' 张':''}</small></div>
   ${match.length?`<details open><summary>页内匹配</summary>${match.map(([p,s])=>{let index=s.toLowerCase().indexOf(txt.toLowerCase());let pos=Math.max(0,index-26);return `<p><b>第 ${p} 张</b>　${pos?'…':''}${esc(s.slice(pos,pos+128))}${s.length>pos+128?'…':''}</p>`}).join('')}</details>`:''}</div>`)
 }
 Q('#deckres').innerHTML=`<p class="muted help">${a.length} 份课件${txt?'，页内文字匹配 '+n+' 张':''}</p><div class="${txt?'':'decks'}">${a.join('')}</div>`
}
