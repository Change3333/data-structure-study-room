// Local, optional checks of selected results. No evaluation of user expressions.
const asText=(s)=>String(s??'').normalize('NFKC').trim().toLowerCase();
const words=s=>asText(s).split(/[\s,，;；、｜|、→]+/u).filter(Boolean);
const keyTerm=s=>asText(s).replace(/[\s。]/g,'');
const numberValue=s=>{
 let t=asText(s).replace(/÷/g,'/').replace(/\s*\/\s*/g,'/'),r=t.match(/^(\d+(?:\.\d+)?|\.\d+)(?:\/(\d+(?:\.\d+)?|\.\d+))?$/);
 if(!r||r[2]!==undefined&&Number(r[2])===0)return NaN;
 return Number(r[1])/Number(r[2]||1)
};
function checkOne(slot,raw){
 const [label,expected,help,mode]=slot;
 if(!asText(raw))return null;
 let exact=(a,b)=>mode==='code'?a===String(b):Math.abs(numberValue(a)-b)<1e-8;
 let warn=detail=>({ok:false,detail});
 if(mode==='sets'||mode==='terms'){
   let tokens=words(raw).map(keyTerm);
   if(tokens.length!==expected.length)return warn('按指定项数填写，词与词用空格或顿号分隔。');
   let seen=new Set();
   for(let i=0;i<tokens.length;i++){
     let n=expected.findIndex(x=>x.split('/').includes(tokens[i]));
     if(n<0)return warn('第 '+(i+1)+' 项未匹配。可用课本里的名称，其他表述请对照解析自评。');
     if(seen.has(n))return warn('有重复概念。'+help);
     if(mode==='terms'&&n!==i)return warn('从第 '+(i+1)+' 个名称开始检查。'+help);
     seen.add(n);
   }
 }else if(mode==='chars'){
   const val=asText(raw).replace(/[ →,，、\-]/g,'');
   if(!expected.split('/').includes(val))return warn(help);
 }else if(mode==='edges'){
   const edges=asText(raw).replace(/[（(]([0-9])[,、 ]\s*([0-9])[）)]/g,'$1$2').replace(/v|[()]/g,'').replace(/([0-9])\s*[-–—]\s*([0-9])/g,'$1$2');
   const arr=words(edges);
   if(!arr.every(x=>/^\d{2}$/.test(x)))return warn('每条边写成两个端点的编号，边之间用空格分隔。');
   let i=arr.findIndex((x,i)=>x.split('').sort().join('')!==expected[i]);
   if(i<0&&arr.length!==expected.length)i=arr.length;
   if(i>=0)return warn('请检查第 '+(i+1)+' 条选中的边。'+help);
 }else if(typeof expected==='number'){
   const n=numberValue(raw);
   if(!Number.isFinite(n))return warn('请用非负整数、小数或分数填写，分母不能为零。');
   if(Math.abs(n-expected)>(mode==='asl'?0.0005000001:1e-8))return warn(help);
 }else{
   const a=words(raw);
   if(mode==='code'&&!a.every(w=>/^[01]+$/.test(w)))return warn('保留前导 0，用空格分隔每个码字。');
   if(mode!=='code'&&!a.every(w=>Number.isFinite(numberValue(w))))return warn('只填数字，相邻两项之间加空格。');
   if(a.length>expected.length)return warn('多写了 '+(a.length-expected.length)+' 项。'+help);
   for(let i=0;i<a.length;i++)if(!exact(a[i],expected[i])){
      const where=mode==='code'?'字符 '+String.fromCharCode(65+i):mode==='start'?'初址 '+i:'第 '+(i+1)+' 项';
      return warn('从'+where+'起复查。'+help);
   }
   if(a.length<expected.length)return warn('已填的前 '+a.length+' 项都符合，还有 '+(expected.length-a.length)+' 项。');
 }
 return {ok:true,detail:'这一项正确。'}
}
const aslSlot=(name,n,d,tips)=>[name,n/d,tips,'asl'];
function tableSteps(id){
 const hset={
 J04:[[16,74,60,43,54,90,46,31,29,88,77],13,13,1,0],
 J05:[[16,74,60,43,54,90,46,31,29,88,77],13,13,1,0],
 J06:[[7,8,30,11,18,9,14],10,7,3,0],
 R20:[[0,5,1,6],8,5,1,0],
 H05:[[6,13,3,10,20,27],9,7,2,1]
 };
 let [keys,m,p,b,c]=C[id].drill?.hset||hset[id],n=keys.length,occ=Array(m).fill(false),bucket=Array.from({length:p},()=>[]),initial=[],landing=[],success=[],fail=[];
 for(let key of keys){
   let start=(key*b+c)%p,adr=start;initial.push(start);
   bucket[start].unshift(key);
   while(occ[adr])adr=(adr+1)%m;
   occ[adr]=true;landing.push(adr);success.push((m+adr-start)%m+1);
 }
 for(let i=0;i<p;i++){
   let times=1;
   while(occ[(i+times-1)%m])times++;
   fail.push(times)
 }
 const total=r=>r.reduce((s,v)=>s+v,0),size=bucket.map(x=>x.length);
 let fields=[['初址 · 按输入次序',initial,'只代入哈希函数，此时先不处理冲突。']];
 if(id==='J06'||id==='H05'||id.startsWith('D'))fields.unshift(['n、m、p · 依次填写',[n,m,p],'区分关键字数、表长和能产生的不同初址数。']);
 if(id!=='J05'){
  fields.push(['线性落点 · 按输入次序',landing,'从初址开始，已占用就按表长回绕。'],
  ['成功探测次数 · 按输入次序',success,'包含最初探测和最后命中的位置。'],
  ['失败探测次数 · 从初址 0 开始',fail,'只列可能的初址，失败时计入停止的空格。','start'],
  aslSlot('线性成功 ASL',total(success),n,'把所有命中的探测次数相加，除以关键字数。'),
  aslSlot('线性失败 ASL',total(fail),p,'每一个等可能的初址都数一次，检查分母和停止的空格。'))
 }
 if(id==='J05'||id==='H05'||id.startsWith('D')){
   if(id==='J05')fields.push(['3 号桶和 12 号桶 · 按头插依次写出两条链的关键字',bucket[3].concat(bucket[12]),'一个桶一个桶写，后插入的关键字在链首。']);
   fields.push(['拉链失败比较次数 · 从初址 0 开始',size,'每个可能的初址写一个数，只计算与关键字的比较。','start'],
   aslSlot('拉链成功 ASL',total(size.map(t=>t*(t+1)/2)),n,'链内从 1 开始计，成功分母为记录数。'),
   aslSlot('拉链失败 ASL',total(size),p,'空链比较 0 次，所有链长之和除以可能初址数。'))
 }
 return fields
}
function mergeSteps(id){
 let weight=C[id].drill?.weights||(id==='H02'?[3,5,10,14,21,31]:[7,19,2,6,32,3,21,10]),scale=id==='R19'?100:1;
 let code=weight.map(()=>'');const pool=weight.map((w,j)=>({w,group:[j]})),newWeight=[];
 while(pool.length>1){
  pool.sort((a,b)=>a.w-b.w);
  let a=pool.shift(),b=pool.shift(),w=a.w+b.w;
  for(let j of a.group)code[j]='0'+code[j];
  for(let j of b.group)code[j]='1'+code[j];
  pool.push({w,group:a.group.concat(b.group)});newWeight.push(w/scale);
 }
 let out=[['每一轮产生的新权'+(scale===100?' · 写成概率':''),newWeight,'每轮都从剩下的全部权里取两个最小者，新权也要放回。'],['按字符表顺序填写码字',code,'较小权放在左边，左 0 右 1。写码时从根走到叶子。','code'],['WPL',weight.reduce((s,w,i)=>s+w*code[i].length,0)/scale,'把新权之和与每个叶权乘码长的总和对照。']];
 if(id!=='R19')out.push(['译出的字符', C[id].drill?.word.toLowerCase()||'eafd','从根开始读到一个叶子就输出，然后回到根。','chars']);
 return out
}
function edgeSteps(id){
 const diagram=diagrams[C[id].fig],V=Object.keys(diagram.nodes);
 const E=diagram.arcs.map(s=>[s.split(':')[0],Number(s.split(':')[1])]).sort((a,b)=>a[1]-b[1]);
 let inc=new Set(['0']),p=[],k=[],skip=[],total=0,cl=Object.fromEntries(V.map(t=>[t,t]));
 while(inc.size<V.length){
    let [edge,w]=E.find(([e])=>inc.has(e[0])!==inc.has(e[1]));
    p.push(edge);inc.add(edge[0]);inc.add(edge[1]);total+=w
 }
 for(let [edge]of E){
    let u=cl[edge[0]],v=cl[edge[1]];
    if(u===v)skip.push(edge);
    else{k.push(edge);for(let t of V)if(cl[t]===v)cl[t]=u}
    if(k.length===V.length-1)break
 }
 return [['Prim · 按选中次序写边',p,'只比较一端在已选点集内、另一端在外的边。','edges'],['Kruskal · 按选中次序写边',k,'边权从小到大，两个端点已连通就跳过。','edges'],['Kruskal 在完成前跳过的成环边',skip,'判断当时两个端点之间是否已经存在路径。','edges'],['树的总权',total,'只相加选中的边，跳过的边不计。']]
}
function slots(id){
 let logics=['集合/集合结构','线性/线性结构/线性表','树/树形/树形结构/树型/树型结构/树状结构/树结构','图/图状/图形/图形结构/图状结构/图结构/网状/网状结构/图或网状结构'],
 storage=['顺序/顺序存储/顺序存储结构','链式/链式存储/链式存储结构/链/链接存储','索引/索引存储/索引存储结构','散列/散列存储/散列存储结构/哈希/哈希存储/hash'],
 groups=[['四种逻辑结构 · 顺序不限',logics,'看数据元素之间的关系。','sets'],['四种存储结构 · 顺序不限',storage,'看关系在计算机中如何表示。','sets']];
 switch(id){
   case 'M01':return groups;
   case 'D11':return [['一行、书名、所有图书记录的名称',['数据元素/元素','数据项/字段/项/域','数据对象/对象'],'先分清整条记录、字段和对象。','terms'],slots('H01')[0],['改用单链表后，逻辑结构是否改变','不变/没有/不/否/没变/不改变/没有改变/未改变','检查排列先后关系是否变化。','chars']];
   case 'D21':return [['四种逻辑结构 · 按题目次序',logics,'按场景判断元素间的关系。','terms'],['四种存储结构 · 按题目次序',storage,'区分存储、指针、目录和初址。','terms'],slots('H01')[0]];
   case 'D12':case 'D22':return mergeSteps(id);
   case 'D13':case 'D23':return edgeSteps(id);
   case 'D14':case 'D24':{
     let {topo:g,remaining,plus}=C[id].drill;
     return [['各顶点初始入度 · 从 1 开始',[...g.v].map(v=>g.arcs.filter(e=>e[1]===v).length),'每条弧只增加终点入度。'],['原图拓扑序列总数',g.expected.length,'还原每个分支的入度，查漏和去重。'],['加 '+plus+' 后的合法序列数',remaining.length,'若有环则没有完整序列。若无环就筛选符合新增先后的序列。']]
   }
   case 'D15':case 'D25':return tableSteps(id);
   case 'R18':return [['整条记录、姓名、全体记录依次属于什么', ['数据元素/元素','数据项/项/字段/域','数据对象/对象'],'按一条记录、其中一项、同类记录全体来区分。','terms']];
   case 'H01':return [['数据结构的三个方面 · 顺序不限',['逻辑结构/逻辑','存储结构/存储/物理结构/物理','运算/数据的运算/数据运算/操作/数据操作'],'依次想想抽象关系、计算机中的表示、允许的操作。','sets'],...groups,['顺序表改为单链表后改变的方面','存储/存储结构/物理/物理结构','比较元素之间的先后关系是否改变。','chars']];
   case 'H02':case 'R19':return mergeSteps(id);
   case 'H03':case 'R01':case 'R02':return edgeSteps(id);
   case 'H04':return [['初始入度 · 从顶点 1 开始',[0,0,2,1,2],'每条弧只给它的终点增加入度。'],['加入 5→2 后能否全部输出 · 填能或不能','不能/不可以/否/不行/不能完成/不能全部输出','检查新增弧是否与现有路径成环。','chars']];
   case 'J04':case 'J05':case 'J06':case 'R20':case 'H05':return tableSteps(id);
   case 'R05':return [['查 20 的路径',[25,10,15,20],'向下取整，每次剔除刚比较过的中间项。'],['查 26 的路径',[25,30,28],'找不到时，在最后一个实际关键字处停笔。'],aslSlot('成功 ASL',33,11,'根从第一层开始数。'),aslSlot('失败 ASL',44,12,'用外部空位的父结点层数，区分关键字数和失败区间数。')];
   case 'J03':return [['中序序列','abcd','注意题目给的是二叉排序树。','chars'],['先序序列','badc','从后序末项找到根，再用中序切分左右区间。','chars'],aslSlot('成功 ASL',8,4,'把每个结点的比较次数加起来再平均。'),aslSlot('失败 ASL',12,5,'对空位的父结点层号求平均。')];
   default:return []
 }
}
function stepPanel(id,f){
 let fields=slots(id);if(!fields.length)return '';
 let sample=fields.some(a=>a[3]==='edges')?'每条边写两个端点编号，如 01 23。无向边两端可交换。':fields.some(a=>a[3]==='asl')?'ASL 可写分数或至少三位小数。':'';
 return `<details id="stepLab" class="lab stepLab" ${f.stepOpen?'open':''}>
 <summary>分步核对 · ${fields.length} 项可填</summary>
 <p class="help">先在纸上写，再核对想查的行。多项用空格隔开。${sample} 只检查填过的内容，出现纠错提示后，本次按需要复习记录。</p>
 <div class="stepFields">${fields.map((r,i)=>`<label for="stp${i}"><span>${r[0]}</span>
 <input type="text" id="stp${i}" maxlength="210" spellcheck="false" autocomplete="off" value="${esc(f.stepValues?.[i]||'')}" aria-describedby="msg${i}"><small id="msg${i}"></small></label>`).join('')}</div>
 <div class="actions"><button type="button" id="stepGo" class="line">核对已填项</button><button type="button" class="minor" id="stepClear">清空本表</button></div>
 <p class="stepResult" role="status"></p></details>`
}
function wireSteps(id,f){
 let box=Q('#stepLab');if(!box)return;
 const fields=slots(id),nodes=[...box.querySelectorAll('input')],status=box.querySelector('.stepResult');
 box.ontoggle=()=>{if(!box.isConnected)return;f.stepOpen=box.open;if(!f.peek)save()};
 const capture=()=>{f.stepValues=nodes.map(n=>n.value);if(!f.peek)save()};
 nodes.forEach((node,j)=>{
   node.oninput=()=>{capture();node.removeAttribute('aria-invalid');Q('#msg'+j).textContent='';status.textContent=''};
   node.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(j<nodes.length-1)nodes[j+1].focus();else Q('#stepGo').click()}}
 });
 Q('#stepClear').onclick=()=>{for(let node of nodes){node.value='';node.removeAttribute('aria-invalid');node.nextElementSibling.textContent=''}capture();status.textContent='';nodes[0].focus()};
 Q('#stepGo').onclick=()=>{
   let filled=0,wrong=0,focus;
   nodes.forEach((node,i)=>{
     let r=checkOne(fields[i],node.value);
     Q('#msg'+i).textContent=r?.detail||'';
     if(!r){node.removeAttribute('aria-invalid');return}
     filled++;node.setAttribute('aria-invalid',String(!r.ok));
     if(!r.ok){wrong++;focus??=node}
   });
   status.textContent=!filled?'至少填一行再核对。':wrong?`已核对 ${filled} 项，${wrong} 项需复查。先看标记，再独立重算。`:`已填的 ${filled} 项都正确。${filled<fields.length?'还有 '+(fields.length-filled)+' 项未填。':''}请再对照解析，检查纸上的过程。`;
   if(wrong){hint();focus.focus({preventScroll:true});focus.scrollIntoView({block:'center'})}
   else if(!filled)nodes[0].focus();
   else status.scrollIntoView({block:'nearest'});
 }
}
