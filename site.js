'use strict';
const $=(s,el=document)=>el.querySelector(s), $$=(s,el=document)=>Array.from(el.querySelectorAll(s));
const safe=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const path={
 code:'<path d="m7 6-6 6 6 6m10-12 6 6-6 6m-3-15-4 18"/>',
 terminal:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/>',
 challenges:'<path d="M12 5.5C9 3.8 5.7 4 2 5v14c3.5-1.1 6.6-1.2 10 .5 3.4-1.7 6.5-1.6 10-.5V5c-3.8-1-7-1.2-10 .5Zm0 0v14"/>',
 sound:'<path d="M11 5 6 9H3v6h3l5 4zM15 8a5.5 5.5 0 0 1 0 8m3-11a9.5 9.5 0 0 1 0 14"/>',
 mute:'<path d="M11 5 6 9H3v6h3l5 4zM16 10l5 5m0-5-5 5"/>',
 save:'<path d="M5.5 4.8A1.8 1.8 0 0 1 7.3 3h9.4a1.8 1.8 0 0 1 1.8 1.8V21L12 16.7 5.5 21Z"/>',
 trophy:'<path d="M6 3h12v5c0 4-2.8 7.5-6 7.5S6 12 6 8zM6 5H2v2q0 5 6 5m10-7h4v2q0 5-6 5m-4 4v4m-5 1h10"/>',
 play:'<path d="M6 4.7a1 1 0 0 1 1.5-.9l12 7.3a1 1 0 0 1 0 1.8l-12 7.3A1 1 0 0 1 6 19.3Z" fill="currentColor" stroke="none"/>',
 stop:'<rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/>',
 check:'<path d="m4 12 5 5L20 6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',
 tune:'<path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/>',
 reset:'<path d="M3 5v5h5m-5 0a9 9 0 1 1 2 8"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M3 16v4h18v-4"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 collapse:'<path d="M9 4v5H4m11-5v5h5M9 20v-5H4m11 5v-5h5"/>',
 hint:'<path d="M9 18h6m-5 3h4m-5-6c0-2-3-3-3-6a6 6 0 0 1 12 0c0 3-3 4-3 6Z"/>',
 grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18m6-18v18"/>',
 crown:'<path d="m3 6 5 4 4-7 4 7 5-4-2 11H5Zm3 14h12"/>',
};
function icon(id,n=20,fill=false){return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+path[id]+'</svg>'}
const ornament='<span class="ornament" aria-hidden="true">❧<i>✦</i>❧</span>';
const action=(id,label,svg,extra='')=>'<button type="button" class="square '+extra+'" data-act="'+id+'" title="'+label+'" aria-label="'+label+'">'+icon(svg,19)+'</button>';
const storageKey='darbarcode:royal:1';
let saved={},persistent=true;
try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}')||{}}catch{persistent=false}
saved.marked??=[];saved.solved??={};saved.drafts??={};saved.inputs??={};
function store(){
 try{localStorage.setItem(storageKey,JSON.stringify(saved))}catch{persistent=false}
}
let toastTimer;
function notice(text){const el=$('#message');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2700)}
let page='challenges',current=null,editor=null,busy=false,cycle=0,tab='problem',level='All',topic='All',searchTerm='',lastResult=null,visual=null;
const main=$('#main'),header=$('#header'),modal=$('#panel'),score=$('#score');
score.volume=.38;
function isMarked(id){return saved.marked.includes(id)}
function solved(){return tasks.filter(t=>saved.solved[t.id]).length}
function menu(){
 const group=current?'challenges':page;
 header.innerHTML='<div class="nav-wrap"><a class="wordmark" href="#challenges"><img src="crown.svg" width="46" height="39" alt="">DarbarCode</a><nav aria-label="Main">'+[['challenges','Challenges','challenges'],['playground','Playground','terminal'],['saved','Saved','save']].map(([id,label,svg])=>'<a href="#'+id+'" '+(id===group?'aria-current="page"':'')+'>'+icon(svg,18)+label+'</a>').join('')+'</nav><div class="nav-actions">'+action('sound','Play music','mute','music')+'<span class="bar"></span><button data-act="progress" class="prog" title="View progress">'+icon('trophy')+'<span id="doneCount">'+solved()+' / '+tasks.length+'</span><span class="solved-text">solved</span></button></div></div>';
 musicState();
}
function musicState(){
 const b=$('[data-act="sound"]');if(!b)return;
 b.innerHTML=icon(score.paused?'mute':'sound',21);b.title=score.paused?'Play music':'Pause music';
 b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',!score.paused);
}
score.onplay=score.onpause=musicState;
function bookmark(t){
 const active=isMarked(t.id),label=(active?'Remove bookmark for ':'Save ')+t.title;
 return '<button class="square bookmark" data-bookmark="'+t.id+'" aria-label="'+label+'" title="'+label+'" aria-pressed="'+active+'">'+icon('save',19,active)+'</button>'
}
function footer(){
 return '<footer><div><img src="crown.svg" alt="" width="29" height="24"> DarbarCode</div><a href="#playground">Python playground</a><button data-act="help">How it works</button></footer>'
}
function illustration(t){
 if(!t.key)return '<img src="'+t.image+'.webp" alt="'+t.art+'">';
 const i=+t.image.slice(5)-1;
 return '<span class="miniature" role="img" aria-label="'+safe(t.art)+'"><i style="background-image:url(court'+(1+Math.floor(i/4))+'.webp);background-position:'+(i%2?'99.3%':'0.7%')+' '+(i%4>=2?'99.3%':'0.7%')+'"></i></span>';
}
function card(t){
 const badge=saved.solved[t.id]?'<span class="cleared">'+icon('check',15)+'Solved</span>':'';
 return '<article class="card"><a class="cardlink" href="#challenge/'+t.id+'"><div class="card-art '+t.image+'">'+illustration(t)+badge+'</div><div class="cardtext"><div class="tags"><span>'+t.topic+'</span><i></i><span class="level '+t.level+'">'+t.level+'</span></div><h3>'+t.title+'</h3><p>'+t.tagline+'</p></div></a>'+bookmark(t)+'</article>'
}
function gallery(){
 const needle=searchTerm.trim().toLowerCase();
 const matches=tasks.filter(t=>(page!=='saved'||isMarked(t.id))&&(level==='All'||t.level===level)&&(topic==='All'||t.topic===topic)&&[t.title,t.topic,t.tagline,t.story,t.fn,t.id].join(' ').toLowerCase().includes(needle));
 const filters=!!needle||level!=='All'||topic!=='All';
 $('#count').textContent=matches.length;
 $('#cards').innerHTML=matches.map(card).join('')||'<div class="empty">'+icon(filters?'tune':'save',32)+'<h3>'+(filters?'No matching challenges':'No saved challenges yet')+'</h3><p>'+(filters?'Try a different search or remove filters.':'Use the bookmark on any challenge to keep it here.')+'</p>'+(filters?'<button class="button gold" data-act="clear-filter">Clear filters</button>':'<a class="button gold" href="#challenges">Browse challenges</a>')+'</div>';
}
function libraryTools(){
 const choices=[...new Set(tasks.map(t=>t.topic))].sort();
 return '<label class="finder"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input aria-label="Search challenges" id="search" placeholder="Search challenges" type="search" maxlength="70"></label><label class="filter topic"><select id="topic" aria-label="Filter by topic"><option value="All">All topics</option>'+choices.map(s=>'<option>'+s+'</option>').join('')+'</select>'+icon('down',15)+'</label>'
}
function home(){
 const fav=page==='saved', next=tasks.find(t=>saved.drafts[t.id]!=null&&!saved.solved[t.id])||tasks.find(t=>!saved.solved[t.id])||tasks[0];
 main.innerHTML=(fav?'':'<section class="hero"><div class="painting"><img src="rani.webp" fetchpriority="high" alt="'+tasks[0].art+'"></div><div class="hero-inner"><div class="hero-copy"><h1>Every algorithm<br><em>has a story.</em></h1><p>Practice Python through coding challenges inspired by the royal courts of India.</p><div class="cta"><a href="#challenge/'+next.id+'" class="button gold">'+icon('code',21)+(saved.drafts[next.id]!=null&&!saved.solved[next.id]?'Continue coding':'Start coding')+'</a><button data-act="trailer" class="button film"><span>'+icon('play',16)+'</span>Watch trailer</button></div></div></div></section>')+
 '<div class="catalog '+(fav?'collection':'')+'"><div class="sectionhead"><h2>'+(fav?'Saved challenges':'Coding challenges')+' <small id="count" aria-live="polite"></small></h2><span class="rule"></span>'+libraryTools()+'<label class="filter">'+icon('tune',16)+'<select id="difficulty" aria-label="Filter by difficulty"><option value="All">All levels</option>'+['Easy','Medium','Hard'].map(k=>'<option>'+k+'</option>').join('')+'</select>'+icon('down',15)+'</label></div><div id="cards"></div></div>'+footer();
 $('#search').oninput=e=>{searchTerm=e.target.value;gallery()};
 $('#topic').onchange=e=>{topic=e.target.value;gallery()};
 $('#difficulty').onchange=e=>{level=e.target.value;gallery()};
 gallery();
}
function panel(title,body,cl=''){
 modal.className=cl;
 modal.innerHTML='<div class="paneltitle"><h2 id="dialogname">'+title+'</h2>'+action('close','Close','x')+'</div>'+body;
 modal.setAttribute('aria-labelledby','dialogname');if(!modal.open)modal.showModal()
}
let resumeMusic=false;
modal.onclose=()=>{modal.innerHTML='';if(resumeMusic){score.play().catch(()=>{});resumeMusic=false}};
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}};
function progress(){
 panel('Your progress','<img class="court" src="court.webp" alt=""><div class="progress-summary"><span>'+solved()+' of '+tasks.length+' challenges solved</span><progress max="'+tasks.length+'" value="'+solved()+'"></progress></div>'+tasks.map(t=>'<a class="progressrow" href="#challenge/'+t.id+'"><span class="thumb">'+illustration(t)+'</span><span>'+t.title+'<small>'+(saved.solved[t.id]?'Solved':saved.drafts[t.id]!=null?'In progress':'Not started')+'</small></span>'+icon(saved.solved[t.id]?'check':'right')+'</a>').join('')+'<p class="small">'+(persistent?'Progress and drafts are saved in this browser.':'Storage is disabled. Progress lasts only until you close this page.')+'</p>');
}
function pretty(v){
 return (Array.isArray(v)&&v.length&&Array.isArray(v[0]))?'['+v.map(r=>JSON.stringify(r).replaceAll(',',', ')).join(',\n ')+']':(JSON.stringify(v)??'None').replaceAll(',',', ')
}
function brief(){
 const t=current,v=t.samples[0];return '<p>'+t.story+'</p><h3>Your task</h3><p>'+t.task+'</p><p>'+t.format+'</p><div class="example"><div class="minor">Example</div><code>'+t.fn+'('+safe(pretty(v))+')</code><div class="minor">Expected output</div><code>'+safe(pretty(answer(t,v)))+'</code></div><p>'+t.example+'</p><h3>Input limits</h3><p>'+t.constraint+'</p>'+t.hints.map((h,i)=>'<details><summary>'+icon('hint',17)+'Hint '+(i+1)+icon('down',15)+'</summary><p>'+h+'</p></details>').join('')+'<button class="textbtn" data-tab="visual">'+icon('grid',17)+'Explore the example</button>'
}
function showTab(which){
 pauseTrace();
 tab=which;$$('[data-tab]',main).forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===which));
 const area=$('#lesson');area.scrollTop=0;
 if(which==='problem')area.innerHTML=brief();
 if(which==='solution'){
  area.innerHTML='<h3>How it works</h3><p>'+current.note+'</p><p>'+current.cost+'</p><button class="button gold" data-act="load">'+icon('code',18)+'Try solution</button><pre class="reference">'+safe(current.solution)+'</pre><p class="small">Try solution loads the reference into your editor and runs the current input.</p>';
 }
 if(which==='visual')renderVisual(area,current);
}
function getText(){return editor?.state.doc.toString()??''}
function putText(s){editor.dispatch({changes:{from:0,to:editor.state.doc.length,insert:s},selection:{anchor:0}}); editor.scrollDOM.scrollTop=0}
function workspace(){
 const p=!current,t=current,id=p?'playground':t.id;
 const left=p?'':'<section class="lesson box"><div class="strip '+t.image+'">'+(t.key?illustration(t):'')+'<div class="tags">'+t.topic+'<i></i><span class="level '+t.level+'">'+t.level+'</span></div><h1>'+t.title+'</h1>'+bookmark(t)+'</div><div class="tabs">'+[['problem','Problem'],['visual','Visualize'],['solution','Solution']].map(([k,s])=>'<button data-tab="'+k+'">'+s+'</button>').join('')+'</div><div id="lesson" tabindex="0"></div></section>';
 const proj=p?'<h1>'+icon('terminal',26)+'Python playground</h1><span class="small">Python runs in your browser</span>':'<a href="#challenges">'+icon('left',17)+'All challenges</a><button class="code-jump" data-act="jump">'+icon('code',17)+'Go to editor</button><div class="sibling"><span class="small">Challenge '+(tasks.indexOf(t)+1)+' of '+tasks.length+'</span><label class="filter topic"><select id="switchChallenge" aria-label="Switch challenges">'+tasks.map(x=>'<option value="'+x.id+'" '+(x===t?'selected':'')+'>'+safe(x.title)+'</option>').join('')+'</select>'+icon('down',15)+'</label></div>';
 main.innerHTML='<div class="desk '+(p?'solo':'')+'"><div class="crumb">'+proj+'</div><div class="columns">'+left+'<div class="bench box"><div class="toolbar"><span class="lang">'+icon('code',18)+'Python 3</span><span class="written" id="savedText">'+(saved.drafts[id]!=null?'Draft saved':'')+'</span>'+action('reset','Reset code','reset')+action('copy','Copy code','copy')+action('download','Download Python file','download')+action('expand','Expand editor','expand')+'</div><div id="editor"></div><div class="controls"><span class="binding">Ctrl + Enter to run</span><button class="button '+(p?'gold':'quiet')+'" data-act="run">'+icon('play',16)+'Run code</button>'+(p?'':'<button data-act="submit" class="button gold">'+icon('check',17)+'Submit</button>')+'</div><div class="console"><div class="tabs"><button data-console="input" aria-pressed="true">'+(p?'Standard input':'Test input')+'</button><button data-console="result" aria-pressed="false" id="outputTab">Output</button></div><div class="consolepane"><div id="inputPanel">'+(p?'<label for="test">Lines to pass to input()</label>':'<div class="samples">'+t.samples.map((_,k)=>'<button data-sample="'+k+'">Case '+(k+1)+'</button>').join('')+'</div><label for="test">'+t.input+'</label>')+'<textarea id="test" rows="'+(p?3:2)+'" spellcheck="false" placeholder="'+(p?'Optional input, one line at a time':'')+'"></textarea>'+(p?'':'<div class="limit">'+t.constraint+'</div>')+'</div><div id="result" aria-live="polite" hidden>Run your code to see the output.</div></div></div></div></div></div>';
 $('#test').value=saved.inputs[id]??(p?'':JSON.stringify(t.samples[0]));
 $('#test').oninput=()=>{
  if(t?.key){
   visual=null;
   if(tab==='visual'){
    let parsed;try{parsed=JSON.parse($('#test').value)}catch{}
    if(validInput(t,parsed))renderTrace($('#lesson'),t);
   }
  }
  saved.inputs[id]=$('#test').value;store();flagSample();markOutputOld()
 };
 flagSample();
 if(t){$('#switchChallenge').onchange=e=>{location.hash='challenge/'+e.target.value};showTab('problem')}
 editor=makeEditor($('#editor'),saved.drafts[id]??(p?playgroundDefault:t.starter),s=>{
   if(busy)PythonRunner.cancel();
   saved.drafts[id]=s;store();$('#savedText').textContent=persistent?'Draft saved':'Session only';
   markOutputOld()
 },()=>execute(false));
 PythonRunner.preload().catch(()=>{});
}
function markOutputOld(){if(lastResult){$('#outputTab').textContent='Output · earlier run';lastResult=null}}
function flagSample(){
 if(current)$$('[data-sample]').forEach((el,i)=>el.setAttribute('aria-pressed',$('#test').value.replace(/\s/g,'')===JSON.stringify(current.samples[i])));
}
function consoleTab(name){
 $('#inputPanel').hidden=name!=='input';$('#result').hidden=name!=='result';
 $$('[data-console]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.console===name));
 $('.consolepane').scrollTop=0
}
function status(v){
 for(const button of $$('[data-act=load],[data-act=reset]'))button.disabled=v;
 busy=v;
 const run=$('[data-act=run]'),submit=$('[data-act=submit]');
 run.innerHTML=v?icon('stop',16)+'Stop':icon('play',16)+'Run code';if(submit)submit.disabled=v;
}
function resultBox(text,error=false){
 const box=$('#result');box.innerHTML=text;box.classList.toggle('failed',error);
 $('.consolepane').scrollTop=0;
}
function printBlock(s,title=''){
 if(!s)return '';
 return (title?'<div class="minor">'+title+'</div>':'')+'<pre>'+safe(s)+'</pre>'
}
function detailsFor(r,input,t){
 const want=answer(t,input);
 const fmt=v=>{let s=pretty(v);return s.length>3600?s.slice(0,3600)+'…':s};
 return (r.error?printBlock(r.error,'Python error'):printBlock(r.value===null?'None':fmt(r.value),'Your output'))+printBlock(fmt(want),'Expected')+printBlock(fmt(input),'Input')+printBlock(r.printed,'Console')
}
async function execute(submit){
 if(busy){if(!submit)PythonRunner.cancel();return}
 const token=++cycle,t=current,raw=$('#test').value;
 let inputs=[null];
 consoleTab('result');$('#outputTab').textContent='Output';lastResult=null;
 if(innerWidth<=900) $('.controls').scrollIntoView({block:'start',behavior:'smooth'});
 if(t){
  if(submit)inputs=t.tests;
  else{
   let input;try{input=JSON.parse(raw)}catch{}
   if(!validInput(t,input)){resultBox('<b>Check your input</b><p>'+t.constraint+'</p><button class="textbtn" data-console="input">Edit input</button>',true);return}
   inputs=[input]
  }
 }
 
 status(true);resultBox('<div class="working"><i></i>Starting Python…</div>');
 try{
  const rows=await PythonRunner.run({source:getText(),inputs,name:t?.fn||'',stdin:t?'':raw},()=>resultBox('<div class="working"><i></i>Running…</div>'));
  if(cycle!==token)return;
  lastResult=rows;
  if(!t){
   const r=rows[0];
   resultBox((r.error?'<b>Python error</b>':'<b>Finished</b>')+printBlock(r.printed)+printBlock(r.error)+(!r.printed&&!r.error?'<p>No output. Use print() to display a value.</p>':''),!!r.error);
   return
  }
  const states=rows.map((r,i)=>!r.error&&matches(t,r.value,answer(t,inputs[i])));
  const n=states.filter(Boolean).length,passed=n===inputs.length&&states.length===inputs.length;
  let label=submit?(passed?'Accepted':'Not yet solved'):(passed?'Example passed':rows[0].error?'Python error':'Output differs');
  const position=tasks.indexOf(t);
  let next=tasks.slice(position+1).concat(tasks.slice(0,position)).find(x=>!saved.solved[x.id]);
  let html='<div class="verdict '+(passed?'good':'bad')+'">'+icon(passed?'check':'x',20)+label+(submit?' · '+n+' / '+inputs.length+' passed':'')+'</div>';
  if(passed&&submit){
    saved.solved[t.id]=true;store();$('#doneCount').textContent=solved()+' / '+tasks.length;
    html+='<a class="textbtn" href="'+(next?'#challenge/'+next.id:'#challenges')+'">'+(next?'Next challenge · '+next.title:'All challenges solved · View challenges')+'</a>'
  }
  if(!submit){
    if(passed)html+='<button class="textbtn" data-act="see">Visualize this result</button>';
    else if(getText()===t.starter)html+='<p>Complete the starter function, or <button class="textbtn" data-act="load">try the solution</button>.</p>';
    html+=detailsFor(rows[0],inputs[0],t)
  }else{
    const first=states.indexOf(false);
    if(rows.length<inputs.length)html+='<p>Tests stopped at the first Python error. '+(inputs.length-rows.length)+' remaining.</p>';
    html+=rows.map((r,i)=>'<details '+(i===first?'open':'')+'><summary class="'+(states[i]?'good':'bad')+'">'+icon(states[i]?'check':'x',16)+'Test '+(i+1)+(states[i]?' passed':' failed')+icon('down',15)+'</summary>'+detailsFor(r,inputs[i],t)+'</details>').join('')
  }
  resultBox(html,!passed);
  lastResult={input:inputs[0],value:rows[0].value,passed};
 }catch(e){if(cycle===token)resultBox('<b>Run ended</b>'+printBlock(e.message),true)}
 finally{if(cycle===token)status(false)}
}

function replaceCode(mode){
 if(busy){notice('Stop the current run first.');return}
 const starter=current?.starter??playgroundDefault;
 const request=mode==='load',replacement=request?current.solution:starter;
 function commit(){
   putText(replacement);
   if(request){execute(false)}
   else{consoleTab('input');$('#result').textContent='Run your code to see the output.';$('#outputTab').textContent='Output';editor.focus()}
 }
 if(getText()===starter||getText()===replacement||!getText().trim()){commit();return}
 panel(request?'Try the reference solution?':'Reset your code?','<p>This replaces your current draft. You can undo it in the editor with Ctrl + Z.</p><div class="confirm"><button data-act="close" class="button quiet">Cancel</button><button class="button gold" id="confirm">'+(request?'Load and run':'Reset code')+'</button></div>');
 $('#confirm').onclick=()=>{modal.close();commit()}
}
function toggleExpand(){
 const wide=$('.desk').classList.toggle('expanded');
 const b=$('[data-act="expand"]');b.innerHTML=icon(wide?'collapse':'expand',19);b.title=wide?'Restore layout':'Expand editor';b.setAttribute('aria-label',b.title);
 editor.requestMeasure();window.scrollTo(0,0)
}
const actions={
 sound:()=>{if(score.paused)score.play().catch(()=>notice('Could not start music.'));else score.pause()},
 progress,close:()=>modal.close(),
 jump:()=>{$('.bench').scrollIntoView({block:'start'});editor.contentDOM.focus({preventScroll:true})},
 trailer:()=>{
  resumeMusic=!score.paused;score.pause();
  panel('DarbarCode','<video controls autoplay playsinline src="trailer.mp4" aria-label="DarbarCode trailer with instrumental music"></video>','cinema')
 },
 'clear-filter':()=>{level=topic='All';searchTerm='';$('#search').value='';$('#topic').value='All';$('#difficulty').value=level;gallery()},
 help:()=>panel('How it works','<p>Open a challenge and complete the Python function. Choose a sample or enter your own input. Run code checks one case. Submit checks the full test set and records your progress.</p><p>Visualize lets you explore each puzzle by hand. Try solution loads a working example. In the new challenges, use Play or drag the slider to follow each step. Choose Test input in the trace menu to explore your custom case. The playground runs standalone scripts with optional standard input.</p><p>Python runs locally in your browser. Each run starts fresh and has a six-second time limit. Extra packages and network access are unavailable.</p>'),
 reset:()=>replaceCode('reset'),load:()=>replaceCode('load'),expand:toggleExpand,
 run:()=>execute(false),submit:()=>execute(true),
 see:()=>{if(!lastResult){notice('Run your latest code first.');return}visual={value:lastResult.input,output:lastResult.value};if($('.desk.expanded'))toggleExpand();showTab('visual');$('.lesson').scrollIntoView({block:'start'})},
 copy:async()=>{
   try{await navigator.clipboard.writeText(getText());notice('Code copied')}
   catch{editor.dispatch({selection:{anchor:0,head:getText().length}});editor.focus();notice('Code selected. Press Ctrl + C to copy.')}
 },
 download:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([getText()],{type:'text/plain'}));a.download=(current?.fn||'playground')+'.py';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
};
document.addEventListener('click',event=>{
 const b=event.target.closest('button,a');if(!b)return;
 if(b.tagName==='A'&&modal.open)modal.close();
 if(b.id==='skip'){event.preventDefault();main.focus();return}
 const ds=b.dataset;
 if(ds.bookmark){
   const t=tasks.find(t=>t.id===ds.bookmark),remove=isMarked(t.id);
   saved.marked=remove?saved.marked.filter(n=>n!==t.id):[...saved.marked,t.id];store();
   if(page==='saved')gallery();else b.outerHTML=bookmark(t);
   notice(remove?'Removed from saved':'Challenge saved');
 }else if(ds.tab)showTab(ds.tab);
 else if(ds.console)consoleTab(ds.console);
 else if(ds.sample!==undefined){
   $('#test').value=JSON.stringify(current.samples[Number(ds.sample)]);$('#test').oninput()
 }else if(ds.act&&actions[ds.act])actions[ds.act]();
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!modal.open&&$('.desk.expanded'))toggleExpand()
});
function route(){
 pauseTrace();
 if(modal.open)modal.close();
 ++cycle;PythonRunner.cancel();editor?.destroy();editor=null;busy=false;level=topic='All';searchTerm='';visual=null;lastResult=null;
 const [view,id]=location.hash.slice(1).split('/');
 current=view==='challenge'?tasks.find(t=>t.id===id)||null:null;
 page=current?'challenge':['playground','saved'].includes(view)?view:'challenges';
 document.title=(current?.title||({playground:'Playground',saved:'Saved challenges',challenges:'Coding challenges'}[page]))+' · DarbarCode';
 document.body.dataset.page=page;menu();
 if(current||page==='playground')workspace();else home();
 window.scrollTo(0,0)
}
window.addEventListener('hashchange',route);route();

