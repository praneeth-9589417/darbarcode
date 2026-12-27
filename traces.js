'use strict';
// All state for a diagram is derived from its input. Build a timeline of immutable frames.
function traceFor(t,raw) {
 const frames=[],data=JSON.parse(JSON.stringify(raw));
 const items=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i));
 const total=a=>a.reduce((s,x)=>s+x,0);
 const seq=(a,f=()=>'')=>a.length?'<div class="chips">'+[...a].map((x,i)=>'<span class="chip '+f(i,x)+'">'+safe(x)+'</span>').join('')+'</div>':'<div class="blankline">∅</div>';
 const group=(label,inside)=>'<div class="readout">'+label+'</div>'+inside;
 const stats=(...pairs)=>'<div class="metrics">'+pairs.map(([k,v])=>'<div><small>'+safe(k)+'</small><b>'+safe(v)+'</b></div>').join('')+'</div>';
 const f=(label,html,text)=>frames.push({label,html,text});
 const end=value=>({frames,value});
 const mark=(i,k)=>i===k?'focus':i<k?'past':'';
 const barGraph=(a,color)=>'<div class="bars">'+a.map((x,i)=>'<div class="'+color(i)+'"><span>'+x+'</span><i style="height:'+Math.round(5+83*x/Math.max(1,...a))+'px"></i><small>'+i+'</small></div>').join('')+'</div>';
 const grid=(rows,colors)=>'<div class="cellbox"><div class="casegrid" style="--cols:'+rows[0].length+'">'+rows.map((row,r)=>row.map((v,c)=>'<span class="'+colors(r,c)+'">'+safe(v)+'</span>').join('')).join('')+'</div></div>';
 const table=(vals,cl)=>'<div class="dptable">'+vals.map((v,i)=>'<div class="'+cl(i)+'"><small>'+i+'</small><b>'+safe(v)+'</b></div>').join('')+'</div>';
 const ring=(nodes,hot,old=[])=>{
   const n=nodes.length,rad=Math.min(18,210/Math.max(n,1));
   return '<svg class="circleq" viewBox="0 0 280 256" aria-label="Circular order"><circle cx="140" cy="128" r="103" fill="none" stroke="#b28957" stroke-dasharray="4 5"/>'+nodes.map((v,i)=>{
     let a=i*2*Math.PI/n;
     return '<g class="'+(hot===v?'focus':old.includes(v)?'out':'')+'" transform="translate('+(140+103*Math.sin(a))+' '+(128-103*Math.cos(a))+')"><circle r="'+rad+'"/><text y="4">'+v+'</text></g>';
   }).join('')+'<text x="140" y="120" class="hub">Bearer</text><text x="140" y="149" class="hubnum">'+hot+'</text></svg>'
 };
 switch(t.id){
 case 'pearls':{
   let l=0,r=data.length-1,n=0;
   do{
    const x=data[l]+data[r],pair=x===100&&l<r;
    if(pair)n++;
    f('Two ends of the strand',seq(data,i=>i<l||i>r?'past':i===l||i===r?pair?'ok':'focus':'')+stats(['Target',100],['Pair',l===r?'—':x],['Matches',n]),l===r?'One pearl remains. It cannot pair with itself.':pair?'A match. Keep this pair and move both pointers inward.':x<100?'Too cheap. Move the left pointer to a more expensive pearl.':'Too costly. Move the right pointer to a cheaper pearl.');
    if(x<=100)l++;if(x>=100)r--;
   }while(l<r);return end(n)
 }
 case 'spices':{
    let left=0,right=total(data);
    for(const [i,x] of data.entries()){
      right-=x;
      let theta=left===right?0:left>right?-8:8;
      const beam='<svg class="balance" viewBox="0 0 300 121"><path d="M150 31L134 110H166Z" fill="#9c7343"/><g transform="rotate('+theta+' 150 35)" stroke="#e7b963" fill="none" stroke-width="2"><path d="M38 35H262M24 82L65 35L106 82M194 82L235 35L276 82"/><path d="M24 82Q65 118 106 82ZM194 82Q235 118 276 82Z" fill="#c68738"/><circle cx="150" cy="35" r="8" fill="#fff2c2"/></g></svg>';
      f('Lift jar '+i,beam+seq(data,j=>j===i?'focus':j<i?'ok':'sky')+stats(['Left',left],['Lifted',x],['Right',right]),left===right?'Both pans balance. This is the first valid index.':'Compare the totals without the gold jar. '+(i===data.length-1?'No jar balances the row.':'Move it to the left pan for the next step.'));
      if(left===right)return end(i);left+=x
    }return end(-1)
 }
 case 'drums':{
    const [a,k]=data;let best=0,s=0;
    for(let i=0;i<a.length;i++){s+=a[i];if(i>=k)s-=a[i-k];if(i+1<k)continue;best=Math.max(best,s);
     f('Window of '+k+' beats',barGraph(a,j=>j>i-k&&j<=i?'focus':'')+stats(['Now',s],['Best',best]),i<k?'Add the first '+k+' beats.':'Drop '+a[i-k]+' and add '+a[i]+'. The window stays the same size.');
    }return end(best)
 }
 case 'sapphires':{
    const [a,x]=data;let lo=0,hi=a.length;
    while(lo<hi){const m=(lo+hi)>>1;
      f('Find the lower bound',seq(a,i=>i===m?'focus':i<lo||i>=hi?'past':'')+stats(['Target',x],['Low',lo],['Mid',m],['High',hi]),a[m]<x?'Weight '+a[m]+' falls short. Discard the left half through index '+m+'.':'Weight '+a[m]+' qualifies. Search to its left for an earlier match.');
      if(a[m]<x)lo=m+1;else hi=m
    }
    f('Insertion point',seq([...a,'∅'],i=>i===lo?'ok':'past')+stats(['Index',lo]),lo===a.length?'No sapphire qualifies. Return the length of the tray.':'The first qualifying stone weighs '+a[lo]+'.');
    return end(lo)
 }
 case 'peacock':{
    let counts={};for(let x of data)counts[x]=(counts[x]||0)+1;
    for(let i=0;i<data.length;i++){
      let x=data[i],ok=counts[x]===1;
      f('Count each feather',seq(data,j=>j===i?'focus':data[j]===x?'sky':'')+group('Color totals',seq(Object.entries(counts).map(([c,n])=>c+' × '+n),(_,s)=>s[0]===x?ok?'ok':'focus':'')),ok?'Only one '+x+' occurs. Its first position is '+i+'.':x+' appears '+counts[x]+' times. '+(i+1===data.length?'No color occurs once.':'Check the next position.'));
      if(ok)return end(i)
    }return end(-1)
 }
 case 'gates':{
    const stack=[],need={')':'(',']':'[','}':'{'};
    f('The guard sets out',seq(data)+group('Open gates',seq(stack)),data.length?'Read from left to right. The newest gate sits on the right.':'There are no open gates. An empty record is valid.');
    for(const [i,x] of [...data].entries()){
      const close=need[x],bad=close&&stack.at(-1)!==close;
      if(!bad){if(close)stack.pop();else stack.push(x)}
      const last=i===data.length-1;
      f(close?'Close a gate':'Enter a gate',seq(data,j=>bad&&i===j?'bad':mark(j,i))+group('Open gates · newest at right',seq(stack,j=>j===stack.length-1?'focus':'')),bad?'This closer needs '+close+' at the top. The ledger is invalid.':(close?'Remove the matching '+close+'.':'Push '+x+' onto the stack.')+(last?(stack.length?' Open gates remain.':' All gates have closed.'):''));
      if(bad)return end(0)
    }return end(+!stack.length)
 }
 case 'palanquin':{
   const [n,k]=data,line=items(n,i=>i+1),queue=line.slice(),rest=[];
   while(queue.length){
     const start=queue[0],idx=(k-1)%queue.length;
     queue.push(...queue.splice(0,idx));const who=queue.shift();
     f('Count every '+k+' from the front',ring(line,who,rest)+group('Rest order',seq([...rest,who],i=>i===rest.length?'focus':'')),'Starting with '+start+', count '+k+' around the circle. Bearer '+who+' leaves.'+(queue.length?' Resume at '+queue[0]+'.':''));
     rest.push(who)
   }return end(rest)
 }
 case 'banners':{
   const [a,b]=data,d=items(a.length+1,()=>items(b.length+1,()=>0));
   const draw=(i,j)=>grid([['','∅',...b],...d.map((r,x)=>[x?a[x-1]:'∅',...r.map((z,y)=>x&&y&&(x>i||x===i&&y>j)?'·':z)])],(r,c)=>r===i+1&&c===j+1?'focus':!r||!c?'heading':i&&j&&((a[i-1]===b[j-1])?(r===i&&c===j):(r===i&&c===j+1||r===i+1&&c===j))?'ok':'');
   f('Empty prefixes',draw(0,0),'The first row and column are zero. The empty string shares no motifs.');
   for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
     const same=a[i-1]===b[j-1];d[i][j]=same?d[i-1][j-1]+1:Math.max(d[i-1][j],d[i][j-1]);
     f('Weave the common pattern',draw(i,j),same?'Both motifs are '+a[i-1]+'. Add one to the green diagonal cell.':a[i-1]+' and '+b[j-1]+' differ. Keep the larger of the two green values.');
   }return end(d.at(-1).at(-1))
 }
 case 'audiences':{
   let endAt=0,kept=[];const slots=data.sort((a,b)=>a[1]-b[1]);
   const day=()=>'<div class="times"><div><small>0</small><small>6</small><small>12</small><small>18</small><small>24</small></div>'+slots.map(([s,e],j)=>'<section><i class="'+(j<kept.length?kept[j]?'ok':'bad':'')+'" style="margin-left:'+s/24*100+'%;width:'+(e-s)/24*100+'%"></i><b>'+s+'–'+e+'</b></section>').join('')+'</div>';
   f('Order by finish time',day(),'The first audience to finish leaves the most time for others.');
   for(const [s,e] of slots){const yes=s>=endAt;kept.push(yes);if(yes)endAt=e;
     f('Audience from '+s+' to '+e,day()+stats(['Free at',endAt],['Accepted',kept.filter(Boolean).length]),yes?'Accept this request. The next audience can start at '+endAt+'.':'This request overlaps an accepted audience. Skip it.')}
   return end(kept.filter(Boolean).length)
 }
 case 'jewels':{
   const [cap,all]=data,best=items(cap+1,()=>0);
   const draw=changed=>group('Weight / value',seq(all.map(([w,x])=>w+' / '+x),i=>mark(i,changed)))+group('Capacity and best value',table(best,i=>i===cap?'focus':''));
   f('An empty chest',draw(-1),'With no jewels, every capacity has value zero.');
   all.forEach(([w,x],i)=>{let updates=0;
     for(let c=cap;c>=w;c--){const take=best[c-w]+x;if(take>best[c]){updates++;best[c]=take}}
     f('Consider jewel '+(i+1),draw(i),'Weight '+w+', value '+x+'. Work from right to left to avoid reusing it. This improves '+updates+' of the stored values.')
   });return end(best[cap])
 }
 case 'mint':{
   const [coins,n]=data,d=items(n+1,i=>i?Infinity:0);
   for(let x=0;x<=n;x++){
     const prev=coins.filter(c=>c<=x).map(c=>x-c);
     if(x)d[x]=Math.min(...prev.map(k=>d[k]+1));
     f('Pay '+x+' rupees',group('Available coins',seq(coins,(_,c)=>x>=c&&isFinite(d[x])&&d[x-c]+1===d[x]?'ok':''))+group('Amount and fewest coins',table(d.slice(0,x+1).map(z=>isFinite(z)?z:'∞'),i=>i===x?'focus':prev.includes(i)?'ok':'')),!x?'Pay zero with zero coins.':!isFinite(d[x])?'No last coin can pay this amount exactly.':'Choose a final coin and add one to the best count for the remainder.');
   }return end(isFinite(d[n])?d[n]:-1)
 }
 case 'stepwell':{
   const [n,broken]=data,w=[1];
   for(let i=0;i<=n;i++){
     if(i)w[i]=broken.includes(i)?0:w[i-1]+(w[i-2]||0);
     f('Landing '+i,group('Steps · red stones are broken',seq(items(n+1),j=>broken.includes(j)?'bad':j===i?'focus':j===i-1||j===i-2?'ok':''))+stats(['From −2',w[i-2]||0],['From −1',w[i-1]||0],['Ways',w[i]]),!i?'There is one way to begin on the terrace.':broken.includes(i)?'A broken step cannot receive any paths.':'Add the ways from the previous two steps. There are '+w[i]+' ways to land here.')
   }return end(w[n])
 }

 case 'islands':
 case 'maze':{
   const garden=t.id==='islands',g=data,R=g.length,C=g[0].length,seen=g.map(row=>row.map(()=>-1));
   const show=(a,b)=>grid(g.map((row,i)=>row.map((v,j)=>seen[i][j]>=0?seen[i][j]:garden?(v?'✿':'≈'):(v?'×':'·'))),(i,j)=>i===a&&j===b?'focus':seen[i][j]>=0?'ok':garden?g[i][j]?'land':'sky':g[i][j]?'wall':'');
   f(garden?'Survey the gardens':'Enter the maze',show(-1,-1),garden?'Flowers are dry land. Neighboring gardens share a number only when connected by edges.':'A cross marks a hedge. Distances spread outwards from the top left.');
   let count=0;
   for(let r=0;r<R;r++)for(let c=0;c<C;c++){
    if(!garden&&(r||c))continue;
    if(g[r][c]!==+garden||seen[r][c]!==-1)continue;
    count++;const todo=[[r,c]];seen[r][c]=garden?count:0;
    while(todo.length){
     const [i,j]=garden?todo.pop():todo.shift(),d=seen[i][j];
     for(const [a,b] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]])if(g[a]?.[b]===+garden&&seen[a][b]<0){seen[a][b]=garden?count:d+1;todo.push([a,b])}
     f(garden?'Explore garden '+count:'Move '+d,show(i,j)+stats([garden?'Stack':'Queue',todo.length],[garden?'Gardens':'Distance',garden?count:d]),garden?'Mark the adjacent dry cells before visiting the next patch.':i===R-1&&j===C-1?'The courier has reached the pavilion.':'Expand this cell. Unvisited neighbors are one move further away.');
     if(!garden&&i===R-1&&j===C-1)return end(d)
    }
   }
   if(!garden)f('No passage',show(-1,-1),'The exit is blocked or lies beyond the reachable cells.');
   return end(garden?count:-1)
 }
 case 'rider':
 case 'forts':{
   const [n,edges]=data,dist=items(n,i=>i?Infinity:0),visited=new Set(),links=new Set();
   const diagram=(hot=-1,chosen=-1)=>networkDrawing(n,edges,visited,links,hot,chosen);
   if(t.id==='rider'){
     const prev=items(n,()=>-1);
     const board=i=>diagram(i)+group('City and shortest known time',table(dist.map(x=>isFinite(x)?x:'∞'),j=>j===i?'focus':visited.has(j)?'ok':''));
     f('Departure at city 0',board(-1),'Only the starting city has a known distance. Road labels show travel hours.');
     while(visited.size<n){
       let u=-1;for(let i=0;i<n;i++)if(!visited.has(i)&&isFinite(dist[i])&&(u<0||dist[i]<dist[u]))u=i;
       if(u<0){f('No route',board(-1),'No reachable city remains to explore.');break}
       visited.add(u);if(prev[u]>=0)links.add(prev[u]);
       edges.forEach(([a,b,w],idx)=>{if(a!==u&&b!==u)return;let v=a===u?b:a;if(dist[v]>dist[u]+w){dist[v]=dist[u]+w;prev[v]=idx}});
       f('Settle city '+u,board(u),'The shortest time to city '+u+' is '+dist[u]+' hours.'+(u===n-1?' The dispatch has arrived.':' Update its neighbors.'));
       if(u===n-1)return end(dist[u])
     }
     return end(-1)
   }
   edges.sort((a,b)=>a[2]-b[2]);let groups=items(n),price=0;
   f('Independent forts',diagram(),'Start with '+n+' separate forts. Read roads from the lowest cost upward.');
   for(let [i,[u,v,w]] of edges.entries()){
     const yes=groups[u]!==groups[v];
     if(yes){const a=groups[u],b=groups[v];groups=groups.map(z=>z===a?b:z);price+=w;links.add(i);visited.add(u);visited.add(v)}
     f('Road '+u+' – '+v+'  ·  cost '+w,diagram(-1,i)+stats(['Components',n-links.size],['Spent',price]),yes?'Connect two groups. Green roads are funded.':'Both ends already belong to one group. Skip this road.');
     if(links.size===n-1)break
   }
   return end(links.size===n-1?price:-1)
 }
 case 'dynasty':{
   const rows=[],n=data.length;
   function tree(picked){
    let edges='',nodes='';
    const pos=i=>{let h=Math.floor(Math.log2(i+1)),m=2**h;return [(i+1-m+.5)*360/m,24+h*60]};
    data.forEach((v,i)=>{if(v<0)return;const [x,y]=pos(i);
     if(i){const [a,b]=pos((i-1)>>1);edges+='<path d="M'+a+' '+b+' L'+x+' '+y+'"/>'}
     nodes+='<g class="'+(picked.includes(i)?'focus':'')+'"><circle cx="'+x+'" cy="'+y+'" r="17"/><text x="'+x+'" y="'+(y+5)+'">'+v+'</text></g>'
    });
    return nodes?'<svg class="branching" viewBox="0 0 360 '+(Math.floor(Math.log2(n))*60+52)+'">'+edges+nodes+'</svg>':seq([])
   }
   let q=data.length&&data[0]>=0?[0]:[];
   f('Portraits by generation',tree([]),q.length?'Begin at the root. Each branch leads to the next generation.':'No portrait occupies the root.');
   while(q.length){
    const rev=rows.length%2,next=q.flatMap(i=>[2*i+1,2*i+2]).filter(i=>data[i]>=0);
    let vals=q.map(i=>data[i]);if(rev)vals.reverse();rows.push(vals);
    f('Generation '+rows.length,tree(q)+group(rev?'Read right to left':'Read left to right',seq(vals,()=>'ok')),'Keep the child queue ordered from left to right. Reverse only the displayed row when needed.');
    q=next
   }return end(rows)
 }
 case 'kitchen':{
   let a=data.slice().sort((a,b)=>a-b),cost=0;
   do{
    const w=a.length===1?0:a[0]+a[1];cost+=w;
    f(w?'Lift the two lightest':'Final sack',group('Weights from light to heavy',seq(a,i=>i<2?'focus':''))+stats(['This lift',w],['Total work',cost]),w?'Combine '+a[0]+' and '+a[1]+' into '+w+'. Return it to the collection.':'All the grain is in one sack.');
    if(!w)break;a.splice(0,2,w);a.sort((a,b)=>a-b)
   }while(true);return end(cost)
 }
 case 'festival':{
   const [n,e]=data,need=items(n,()=>0),out=[];
   for(let [a,b] of e)need[b]++;
   while(out.length<n){
    const ready=items(n).filter(i=>need[i]===0),u=ready[0];
    const h=group('Elephant and rules still waiting',table(need.map(x=>x===-1?'✓':x),i=>i===u?'focus':need[i]<0?'past':!need[i]?'ok':''))+group('Royal decrees',seq(e.map(([a,b])=>a+' → '+b),i=>e[i][0]===u?'focus':need[e[i][0]]===-1?'past':''))+group('Procession',seq(u===undefined?out:[...out,u],i=>i===out.length?'focus':''));
    f(u===undefined?'Conflicting decrees':'Send elephant '+u,h,u===undefined?'No elephant is ready. The cycle prevents a full procession.':'Choose the smallest ready label. Remove the highlighted decrees for the next step.');
    if(u===undefined)return end([]);
    out.push(u);need[u]=-1;for(let [a,b] of e)if(a===u)need[b]--
   }return end(out)
 }
 case 'seals':{
   const bin=x=>x.toString(2).padStart(8,'0');let xor=0;
   data.forEach((x,i)=>{let before=xor;xor^=x;
    f('Impression '+(i+1),seq(data,j=>mark(j,i))+group('Running value · '+before,seq(bin(before)))+group('XOR with '+x,seq(bin(x),j=>bin(x)[j]==='1'?'focus':''))+group('New value · '+xor,seq(bin(xor),j=>bin(xor)[j]==='1'?'ok':'')),'A 1 in the middle row flips that bit. Applying the same seal twice restores every bit.')
   });return end(xor)
 }
 }
}
function networkDrawing(n,edges,visited,selected,hot,considered){
 const at=i=>[176+Math.sin(i*2*Math.PI/n)*(n>1?137:0),125-Math.cos(i*2*Math.PI/n)*(n>1?96:0)];
 let lines='',price='',points='';
 const spots=[];
 edges.forEach(([a,b,w],j)=>{
  const [x,y]=at(a),[z,k]=at(b),paint=selected.has(j)?'#82dbc0':considered===j?'#ff947e':'#887550';
  lines+='<path d="M'+x+' '+y+'L'+z+' '+k+'" stroke="'+paint+'" stroke-width="'+(paint==='#887550'?1.7:3.5)+'"/>';
  let p,q;
  for(const m of [.5,.35,.65,.25,.75,.43,.58]){p=x+(z-x)*m;q=y+(k-y)*m;if(spots.every(([l,h])=>Math.hypot(l-p,h-q)>25))break}
  spots.push([p,q]);price+='<rect x="'+(p-11)+'" y="'+(q-10)+'" width="22" height="20" rx="5" fill="#0d182d"/><text x="'+p+'" y="'+(q+4)+'" style="fill:'+paint+'">'+w+'</text>'
 });
 for(let i=0;i<n;i++){const [x,y]=at(i);points+='<g class="'+(i===hot?'focus':visited.has(i)?'ok':'')+'"><circle cx="'+x+'" cy="'+y+'" r="17"/><text x="'+x+'" y="'+(y+5)+'">'+i+'</text></g>'}
 return '<svg class="roads" viewBox="0 0 352 250" role="img" aria-label="Road network">'+lines+price+points+'</svg>'
}
let pauseTrace=()=>{};
function renderTrace(el,t){
 pauseTrace();
 const raw=$('#test').value;
 let custom;try{custom=JSON.parse(raw)}catch{}
 let v=visual?.value??(validInput(t,custom)?custom:t.samples[0]);
 const trace=traceFor(t,v),frames=trace.frames;
 let index=visual?.index??0,timer=0;
 const span=frames.length-1;
 const state={value:v,index};visual=state;
 el.innerHTML='<section class="trace"><div class="tracebar"><label>Trace <select id="tracecase">'+t.samples.map((x,i)=>'<option value="'+i+'">Case '+(i+1)+'</option>').join('')+'<option value="custom">Test input</option></select></label><span class="small" id="position"></span></div><div class="timeline"><button id="back" title="Previous step" aria-label="Previous step">'+icon('left',18)+'</button><button id="motion"></button><button id="forth" title="Next step" aria-label="Next step">'+icon('right',18)+'</button><input type="range" aria-label="Visualization step" id="scrub" min="0" max="'+span+'" step="1"></div><div id="frame"></div><div class="tracekey"><span>Final answer</span><code>'+safe(pretty(trace.value))+'</code></div></section>';
 const sel=$('#tracecase'),slider=$('#scrub'),play=$('#motion');
 const caseIndex=t.samples.findIndex(s=>JSON.stringify(s)===JSON.stringify(v));sel.value=caseIndex<0?'custom':String(caseIndex);
 function draw(){
    const frame=frames[index];state.index=index;
    $('#position').textContent='Step '+(index+1)+' of '+frames.length;
    $('#back').disabled=index===0;$('#forth').disabled=index===span;
    slider.value=index;slider.disabled=span===0;play.disabled=span===0;
    play.textContent=timer?'Pause':index===span&&span?'Replay':'Play';
    $('#frame').innerHTML='<h3>'+safe(frame.label)+'</h3><div class="model">'+frame.html+'</div><p>'+safe(frame.text)+'</p>';
    $('.tracekey').hidden=index!==span
 }
 pauseTrace=()=>{clearInterval(timer);timer=0};
 function go(i){pauseTrace();index=Math.max(0,Math.min(i,span));draw()}
 sel.onchange=()=>{
    const next=sel.value==='custom'?(()=>{try{return JSON.parse($('#test').value)}catch{}})():t.samples[Number(sel.value)];
    if(!validInput(t,next)){notice('Enter a valid test input first.');sel.value=caseIndex<0?'custom':String(caseIndex);return}
    visual={value:next};renderTrace(el,t)
 };
 $('#back').onclick=()=>go(index-1);$('#forth').onclick=()=>go(index+1);
 slider.oninput=()=>go(+slider.value);
 play.onclick=()=>{
   if(timer){go(index);return}
   if(index===span)index=0;
   timer=setInterval(()=>{if(!el.isConnected||!play.isConnected){pauseTrace();return}index++;if(index===span)pauseTrace();draw()},1100);
   draw()
 };
 draw()
}
