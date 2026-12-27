'use strict';
function flower(n){
 const [col,light]=[['#c74434','#ff9070'],['#dd7a18','#ffcf55'],['#f2e6b0','#fff6e4'],['#108d85','#8cdbca'],['#b83862','#ffb6bc'],['#6e62af','#c3a8ef']][((n||6)+5)%6];
 const count=6+(n%3)*2;
 let petals='';
 for(let i=0;i<count;i++){
   petals+='<g transform="rotate('+i*360/count+' 50 50)"><path d="M50 50Q27 25 50 4Q73 25 50 50" stroke="#f2cf84" fill="'+col+'"/><path d="M50 45Q39 24 50 12Q61 24 50 45" fill="'+light+'"/><circle cx="50" cy="18" r="2.5" fill="'+col+'"/></g>';
 }
 return '<svg viewBox="0 0 100 100" aria-hidden="true">'+petals+'<circle cx="50" cy="50" r="17" fill="#a33c23" stroke="#f7cd89" stroke-width="3"/><circle cx="50" cy="50" r="9" fill="#ffce5a"/></svg>';
}
function renderVisual(el,t){
 if(t.key)return renderTrace(el,t);
 if(!visual)visual={value:t.samples[0]};
 let v=visual.value;
 const h='<div class="viz">';
 function fresh(){visual=null;renderVisual(el,t)}
 if(t.id==='ranis'){
   let n=v,solutions=visual.output??layouts(n),idx=visual.index??0,placed=(visual.placed??solutions[idx]??[]).slice();
   el.innerHTML=h+'<div class="vizheader"><label>Board size <select id="n">'+Array.from({length:9},(_,i)=>'<option '+(n===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label><button id="blank" class="subtle">Clear board</button></div><div class="board" style="--n:'+n+'"></div><div class="vizmsg" aria-live="polite"></div><div class="switches"><button id="prev" aria-label="Previous layout">'+icon('left',17)+'</button><button id="layout"></button><button id="next" aria-label="Next layout">'+icon('right',17)+'</button></div><p>Choose a seat to place or remove a Rani. Red marks show shared columns and diagonals. Each row holds one Rani.</p></div>';
   function paint(){
    visual.placed=placed;visual.index=idx;
    const clash=new Set();
    placed.forEach((c,r)=>{if(c)placed.forEach((z,k)=>{if(z&&k!==r&&(c===z||Math.abs(c-z)===Math.abs(k-r)))clash.add(r)})});
    const filled=placed.filter(Boolean).length;
    $('.board',el).innerHTML=Array.from({length:n*n},(_,i)=>{
      const r=Math.floor(i/n),c=i%n+1,queen=placed[r]===c;
      return '<button data-place="'+i+'" aria-label="Row '+(r+1)+', column '+c+(queen?', Rani':'')+'" class="'+((r+c)%2?'ink ':'sage ')+(queen&&clash.has(r)?'danger':'')+'">'+(queen?icon('crown',30,true):'')+'</button>'
    }).join('');
    $('.vizmsg',el).textContent=clash.size?clash.size+' Ranis are in conflict':filled===n?'Safe layout  ·  ['+placed.join(', ')+']':filled+' of '+n+' placed  ·  No conflicts';
    $('#layout',el).textContent=solutions.length?('Layout '+(idx+1)+' of '+solutions.length):'No safe layouts';
    $('#prev',el).disabled=$('#next',el).disabled=solutions.length<2;
    $('#layout',el).disabled=!solutions.length;
   }
   $('.board',el).onclick=e=>{const b=e.target.closest('[data-place]');if(!b)return;const i=+b.dataset.place,r=Math.floor(i/n),c=i%n+1;placed[r]=placed[r]===c?null:c;paint();$('.board',el).children[i].focus({preventScroll:true})};
   $('#n',el).onchange=e=>{visual={value:+e.target.value};renderVisual(el,t)};
   $('#blank',el).onclick=()=>{placed=[];paint()};
   const step=d=>{idx=(idx+d+solutions.length)%solutions.length;placed=solutions[idx].slice();paint()};
   $('#prev',el).onclick=()=>step(-1);$('#next',el).onclick=()=>step(1);$('#layout',el).onclick=()=>step(0);paint();
 }else if(t.id==='watchtowers'){
   let i=visual.index??0;const counts=visual.output??answer(t,v),high=Math.max(...v);
   el.innerHTML=h+'<h3>Signal reach</h3><div class="towerlist"></div><div class="vizmsg" aria-live="polite"></div><p>Choose a tower. The signal travels to the right through shorter and equal heights. The first taller tower blocks it.</p></div>';
   function draw(){
     visual.index=i;
     const stop=i+counts[i]+1;
     $('.towerlist',el).innerHTML=v.map((height,j)=>'<button data-tower="'+j+'" class="'+(j===i?'origin':j>i&&j<stop?'lit':j===stop?'blocked':'')+'" aria-label="Tower '+(j+1)+', height '+height+', reaches '+counts[j]+'" style="--high:'+Math.round(height/high*120)+'px;--delay:'+Math.min(Math.max(0,j-i)*90,1800)+'ms"><span class="torch"></span><span class="stone"></span><b>'+height+'</b></button>').join('');
     $('.vizmsg',el).textContent='Tower '+(i+1)+' reaches '+counts[i]+(counts[i]===1?' tower':' towers')+(stop<v.length?' before tower '+(stop+1)+'.':'.');
   }
   $('.towerlist',el).onclick=e=>{const b=e.target.closest('[data-tower]');if(!b)return;i=+b.dataset.tower;draw();$('.towerlist',el).children[i].focus({preventScroll:true})};draw();
 }else{
   let step=visual.turns??(visual.output?1:0);
   const n=v.length;
   el.innerHTML=h+'<h3>Quarter turns</h3><div class="flowers" style="--n:'+n+'">'+v.flat().map(x=>'<div class="petal" title="Flower '+x+'">'+flower(x)+'<span>'+x+'</span></div>').join('')+'</div><div class="vizmsg" aria-live="polite"></div><div class="switches"><button id="rotate">Rotate 90° clockwise</button><button id="original">Reset</button></div><p>Follow a flower by its number. The original top row moves to the right edge on the first turn.</p></div>';
   function turn(){
     visual.turns=step;
     const grid=$('.flowers',el);grid.style.transform='rotate('+step*90+'deg)';
     $$('.petal',grid).forEach(b=>b.style.transform='rotate('+(-step*90)+'deg)');
     $('.vizmsg',el).textContent=step%4===0?'Original pattern':(step%4)*90+'° clockwise';
   }
   $('#rotate',el).onclick=()=>{step++;turn()};$('#original',el).onclick=()=>{step=0;turn()};turn();
 }
 if(visual.output){
  const note=document.createElement('button');note.className='textbtn';note.textContent='Return to original example';note.onclick=fresh;$('.viz',el).append(note);
 }
}
