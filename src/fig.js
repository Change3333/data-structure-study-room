let seqFig=0;
const diagrams={
  newmst:{sz:[345,220],nodes:{0:[72,33],1:[246,33],2:[32,170],3:[193,139],4:[302,187]},arcs:['01:6','02:4','12:2','13:7','23:8','24:10','34:1'],alt:'换题复测，五个顶点七条边'},
  newtop:{sz:[422,248],nodes:{1:[38,48],2:[38,189],3:[190,48],4:[190,189],5:[358,120]},arcs:['13','23','24','35','45'],dir:true,alt:'增加一条弧前的五点活动网络'},
  newhf:{sz:[420,344],nodes:{a:[221,27],b:[132,97],c:[322,97],d:[64,166],e:[194,166],f:[270,166],g:[382,166],h:[136,234],i:[234,234],j:[83,302],k:[177,302]},arcs:['ab','ac','bd','be','cf','cg','eh','ei','hj','hk'],labels:['84','32','52','D','18','E','F','8','C','A','B'],alt:'六字符，左 0 右 1，内部结点写合并权'},
  digraph:{sz:[400,220],nodes:{1:[38,44],2:[38,177],3:[215,177],4:[215,44],5:[356,110]},arcs:['12:2','14:6','23:8','24:3','43:1','45:9','35:5'],dir:true,alt:'带权有向图，顶点按 1 至 5 编号'},
  mstL:{sz:[325,220],nodes:{0:[92,31],1:[36,177],2:[179,143],3:[282,184]},arcs:['01:3','02:1','12:2','13:4','23:5'],alt:'板书左图，四个顶点与五条无向边'},
  mstR:{sz:[345,220],nodes:{0:[72,33],1:[246,33],2:[32,170],3:[193,139],4:[302,187]},arcs:['01:3','02:4','12:2','13:5','24:6','34:1'],alt:'板书右图，五个顶点与六条无向边'},
  topo:{sz:[475,215],nodes:{1:[43,40],2:[157,176],3:[157,40],4:[287,40],5:[433,176],6:[365,102],7:[267,137]},arcs:['13','34','24','25','27','76','46','45'],dir:true,prefix:'C',alt:'图 8.43 课程先后关系，按零入度顶点分支'},
  general:{sz:[370,215],nodes:{A:[180,32],B:[98,105],C:[180,105],D:[262,105],E:[42,183],F:[132,183],G:[262,183]},arcs:['AB','AC','AD','BE','BF','DG'],alt:'原树，A 的孩子是 B、C、D'},
  binary:{sz:[370,310],nodes:{A:[168,29],B:[105,91],C:[172,152],D:[256,215],E:[40,152],F:[103,215],G:[195,278]},arcs:['AB','BC','CD','BE','EF','DG'],alt:'对应二叉树，左边为第一个孩子，右边为下一个兄弟'},
  bst:{sz:[310,195],nodes:{B:[153,30],A:[72,99],D:[230,99],C:[167,166]},arcs:['BA','BD','DC'],alt:'B 为根，左 A，右 D，D 左 C'},
  zigzag:{sz:[300,190],nodes:{A:[171,29],B:[105,94],C:[171,161]},arcs:['AB','BC'],alt:'一条交替向左向右的单支链'},
  binarySearch:{sz:[590,258],nodes:{a:[287,30],b:[143,97],c:[428,97],d:[58,162],e:[203,162],f:[354,162],g:[496,162],h:[111,228],i:[253,228],j:[406,228],k:[548,228]},arcs:['ab','ac','bd','be','cf','cg','dh','ei','fj','gk'],labels:[25,10,30,2,15,28,35,3,20,29,40],alt:'第 273 页折半查找内部结点，根为 25'},
  bst12:{sz:[440,380],nodes:{a:[182,28],b:[89,92],c:[258,92],d:[35,155],e:[195,155],f:[348,155],g:[90,222],h:[144,222],i:[402,222],j:[144,285],k:[349,285],l:[295,347]},arcs:['ab','ac','bd','ce','cf','dg','eh','fi','gj','ik','kl'],labels:[25,18,46,2,39,53,4,32,74,11,67,60],alt:'例 9.3 十二个结点的二叉排序树'}
};
function graph(name,selected=null,drop='',fixed=''){
 const g=diagrams[name];if(!g)return '';const id='arrow'+(++seqFig);let [w,h]=g.sz,body='';
 const chosen=selected?.map(x=>x.split(':')[0]);
 const verts=new Set(chosen?.join('')||fixed);
 for(let s of g.arcs){
  let [ab,k]=s.split(':'),[a,b]=ab,[x,y]=g.nodes[a],[u,v]=g.nodes[b],r=Math.hypot(u-x,v-y),dx=(u-x)/r,dy=(v-y)/r;
  let yes=chosen?.includes(ab),dropped=drop===ab,dim=chosen&&!yes&&!dropped;
  let color=dropped?'#ac452b':dim?'#bfc8c4':yes?'#166151':'#52706c';
  if(g.dir){u-=22*dx;v-=22*dy}
  let mx=(x+u)/2,my=(y+v)/2;
  if(name==='mstL'&&ab==='13')my+=2;
  body+=`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${color}" stroke-width="${yes?4.5:2}" ${dropped?'stroke-dasharray="6 5"':''} ${g.dir?'marker-end="url(#'+id+')"':''}/>`;
  if(k)body+=`<rect x="${mx-12}" y="${my-11}" width="24" height="22" rx="4" fill="#fff"/><text x="${mx}" y="${my+6}" text-anchor="middle" fill="${yes?'#115747':dim?'#83938f':'#9c472e'}" font-size="17" font-weight="650">${k}</text>`
 }
 let i=0;
 for(let [k,[x,y]]of Object.entries(g.nodes)){
  let sel=verts.has(k);
  body+=`<circle cx="${x}" cy="${y}" r="19" fill="${sel?'#115747':'#f8fbf8'}" stroke="${sel?'#115747':'#42645e'}" stroke-width="2"/><text x="${x}" y="${y+6}" font-size="17" text-anchor="middle" fill="${sel?'#fff':'#143d36'}" font-weight="650">${g.labels?.[i]??((g.prefix||'')+k)}</text>`;i++
 }
 return `<svg class="graph" role="img" aria-label="${g.alt}" viewBox="0 0 ${w} ${h}"><defs><marker id="${id}" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 0,8Z" fill="#52706c"/></marker></defs>${body}</svg>`
}
function huff(){
 let pts={r:[215,27,100],s:[103,95,40],t:[354,95,60],b:[46,168,19],g:[162,168,21],u:[283,168,28],e:[459,168,32],v:[207,238,11],w:[368,238,17],x:[118,313,5],d:[252,313,6],a:[321,313,7],h:[424,313,10],c:[60,389,2],f:[167,389,3]};
 let body='';
 for(let edges of ['rst','sbg','tue','uvw','vxd','wah','xcf']){
  let [a,b,z]=edges;
  [b,z].forEach((dest,i)=>{
   let [x,y]=pts[a],[u,v]=pts[dest];let mx=(x+u)/2,my=(y+v)/2;
   body+=`<path d="M${x},${y}L${u},${v}" stroke="#54706c" stroke-width="2"/><text x="${mx+(i?13:-15)}" y="${my}" font-size="16" text-anchor="middle" fill="#a94a2c">${i}</text>`
  })
 }
 for(let [k,[x,y,num]]of Object.entries(pts)){
  let isLeaf='abcdefgh'.includes(k);
  body+=`<rect x="${x-28}" y="${y-17}" width="56" height="34" rx="${isLeaf?17:2}" fill="${isLeaf?'#e6f1eb':'#fff'}" stroke="#125f52" stroke-width="1.5"/><text x="${x}" y="${y+5}" text-anchor="middle" fill="#163b34" font-size="16">${isLeaf?k+' ':''}${num}</text>`
 }
 return `<figure><svg viewBox="0 0 512 425" class="graph" role="img" aria-label="例 7.20 哈夫曼编码树">${body}</svg><figcaption>所有频率放大 100 倍。圆角叶子标有字符，方形分支标合并权。</figcaption></figure>`
}
function matrix(head,rows){
 return `<div class="tablewrap"><table><thead><tr>${head.map(x=>'<th>'+esc(x)+'</th>').join('')}</tr></thead><tbody>${rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
function figure(k){
 if(!k||k==='-')return '';
 if(diagrams[k])return '<figure>'+graph(k)+'</figure>';
 if(k.startsWith('answer'))return dailyFigure(k.slice(6));
 if(k==='huffman')return huff();
 if(k==='floyd')return '<div class="matgroup">'+K.math.F06.map((a,i)=>'<div><strong> '+(i?'经过 0 至 '+(i-1):'初始')+'</strong>'+matrix(['点',0,1,2,3],a.map((r,i)=>[i,...r]))+'</div>').join('')+'</div>';
 if(k==='leftSteps'||k==='rightSteps'||k==='newsteps'){
   let grp=k==='leftSteps',variant=grp?'mstL':k==='newsteps'?'newmst':'mstR',data=K.math[grp?'F09左':k==='newsteps'?'H03':'F09右'];
   return ['prim','kruskal'].map(alg=>{
    let es=data[alg],frames=es.map((x,i)=>[es.slice(0,i+1),'','选 '+x.replace(':','，权 ')]);
    if(alg==='kruskal')frames.splice(es.length-1,0,[es.slice(0,-1),data.dropped[0].slice(0,2),'跳过 '+data.dropped[0].slice(0,2)+'，会成环']);
    return `<h3>${alg==='prim'?'Prim · 从 V₀ 展开':'Kruskal · 按边权从小到大'}</h3><div class="stepgrid">${frames.map(([sel,drop,label])=>`<figure>${graph(variant,sel,drop)}<figcaption>${label}</figcaption></figure>`).join('')}</div>`
   }).join('')
 }
 if(['hash10','hash13','chain','newhash'].includes(k)){
   let z=K.math[k==='hash10'?'题6':k==='newhash'?'H05':'题4-5'],head=['地址',...z.arr.map((q,i)=>i)];
   if(k==='chain')return matrix(head,[['桶内',...z.chains.map(q=>q.join('→')||'—')],['失败',...z.chains.map(q=>q.length)]]);
   let ok=z.arr.map((v,i)=>v===null?'—':z.probe.find(p=>p.at(-1)===i).length);
   return matrix(head,[['表',...z.arr.map(v=>v??'空')],['成功',...ok],['失败',...z.arr.map((v,i)=>z.miss[i]??'—')]])
 }
 if(k[0]==='c'){
  let v=K.code[k]||'';
  return `<h3>C 语言参考写法</h3><details><summary>查看类型定义和辅助函数</summary><pre>${esc(K.code.header+'\n\n'+K.code.aux)}</pre></details><pre>${esc(v)}</pre>${link(LINKS.cf,ico('save')+'完整 C 文件与自测','link')}`
 }
 return ''
}
function pointerIllustration(){
 return `<svg viewBox="0 0 404 192" class="diagram" role="img" aria-label="将 26 插入第 3 位，先向右移动原来的后两项">
 <g font-size="13" fill="#577068" text-anchor="middle">${[0,1,2,3,4].map((v,i)=>`<text x="${48+i*76}" y="24">${v}</text>`).join('')}</g>
 ${[[12,19,38,41,''],[12,19,26,38,41]].map((row,r)=>row.map((v,i)=>`<rect x="${14+i*76}" y="${35+r*102}" width="68" height="43" rx="6" stroke="${i===2&&r?'#a84b26':'#96b4aa'}" ${v===''?'stroke-dasharray="4 4"':''} fill="${i===2&&r?'#ffecda':v===''?'none':'#ffffff'}"/><text x="${48+i*76}" y="${63+r*102}" font-family="Consolas,monospace" font-size="21" fill="${i===2&&r?'#9d441f':'#14594c'}" text-anchor="middle">${v}</text>`).join('')).join('')}
 <g fill="none" stroke="#287365" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M200 83Q202 104 237 106T276 131m-8-6 8 6 4-10M276 83Q278 104 313 106T352 131m-8-6 8 6 4-10"/><path stroke="#ad512c" d="M158 111h20q22 0 22 20l-6-7m6 7 6-7"/></g><text x="149" y="115" text-anchor="end" font-size="14" fill="#9d441f">插入 26</text></svg>`
}
