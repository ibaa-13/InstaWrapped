// Choreography uses the browser's animation clock. Static SVG stays exportable.
const easeOut='cubic-bezier(.16,1,.3,1)';
const spring='cubic-bezier(.24,1.46,.36,1)';
function animatePart(node,frames,duration,delay=0,easing=easeOut){
  if(node)node.animate(frames,{duration,delay,easing,fill:'backwards'});
}

// Reveal the new page through an expanding circle with two coloured edges.
function transition(old,reverse,color){
  if(!old||reduced)return;
  document.querySelectorAll('.outgoing').forEach(node=>node.remove());
  const box=main.getBoundingClientRect();
  const shell=document.createElement('aside');
  shell.className='outgoing';
  shell.inert=true;
  shell.setAttribute('aria-hidden','true');
  shell.style.background=old.dataset.bg;
  Object.assign(old.style,{top:box.y+'px',left:box.x+'px',width:box.width+'px',height:box.height+'px'});
  shell.append(old);
  document.body.append(shell);
  const origin=reverse?'98% 75%':'2% 25%';
  const shapes=[{clipPath:'circle(151vmax at '+origin+')'},{clipPath:'circle(0vmax at '+origin+')'}];
  for(const [layer,delay] of [[color,112],[ink,57],[null,0]]){
    const surface=layer?document.createElement('aside'):shell;
    if(layer){
      surface.className='outgoing';
      surface.style.background=layer;
      document.body.insertBefore(surface,shell);
    }
    const a=surface.animate(shapes,{duration:565,delay,easing:'cubic-bezier(.66,.02,.3,1)',fill:'both'});
    a.onfinish=()=>surface.remove();
  }
  animatePart(old.querySelector('.copy'),[{opacity:1},{opacity:0,transform:'translateY(-50px)'}],510,0,'ease-in');
  animatePart(old.querySelector('.art'),[{transform:'none'},{transform:'rotate(-24deg) scale(.58)'}],550,0,'ease-in');
}

function confetti(parent,accent,delay=0){
  if(reduced)return;
  for(let i=0;i<42;i++){
    const bit=document.createElement('span');
    bit.className='paper';
    bit.style.left=i%2?'86%':'14%';
    bit.style.top='58%';
    bit.style.background=[ink,cream,accent,blue][i%4];
    bit.style.borderRadius=i%3?'1px':'50%';
    parent.append(bit);
    const angle=i*2.39996, speed=14+17*(.5+.5*Math.sin(i*11));
    const frames=Array.from({length:21},(_,k)=>{
      const t=k/20;
      const x=Math.cos(angle)*speed*t*.45;
      const y=(Math.sin(angle)*speed-40)*t+53*t*t;
      return {opacity:Math.min(1,(1-t)*4),transform:`translate(${x}vmin,${y}vmin) rotate(${angle*50+t*580}deg) scaleX(${Math.cos(t*13+i)})`};
    });
    const a=bit.animate(frames,{duration:1300+i%7*116,delay:delay+(i%5)*39,fill:'both'});
    a.onfinish=()=>bit.remove();
  }
}

function directScene(page,initial){
  if(reduced)return;
  const base=initial?0:295, art=$('main .art'), title=page.title;
  const reveal=(part,delay)=>animatePart(part,[
    {transform:'translateY(34px)',clipPath:'inset(0 0 100% 0)',opacity:0},
    {transform:'none',clipPath:'inset(0 0 -10% 0)',opacity:1}
  ],780,base+delay);
  reveal($('.kicker'),0);
  reveal($('main p'),300);
  reveal($('main small'),490);
  reveal($('main button'),620);
  const heading=$('main h2');
  if(heading)animatePart(heading,[
    {translate:'-10% 30%',scale:'.85 .32',opacity:0},
    {translate:'0 -4%',scale:'1.04 1.08',opacity:1,offset:.64},
    {translate:'0 0',scale:'1'}
  ],720,base+60,'cubic-bezier(.3,.7,.25,1)');
  if(!index){
    $('h1').innerHTML=['Insta','Wrapped'].map((line,j)=>'<span>'+[...line].map((ch,i)=>
      '<b style="--delay:'+(base+j*135+i*48)+'ms">'+ch+'</b>').join('')+'</span>').join('');
  }
  const swirls=art.querySelectorAll('.drift ellipse');
  swirls.forEach((el,i)=>{
    el.animate([{opacity:.9},{opacity:.25},{opacity:.9}],
      {duration:6400,iterations:Infinity,easing:'ease-in-out',delay:-95*i});
  });
  if(title==='The delivery service'){
    const plane=art.querySelector('.float');
    plane.animate([{translate:'0 0',rotate:'0deg'},{translate:'8% -6%',rotate:'4deg'},
      {translate:'-5% 2%',rotate:'-7deg'},{translate:'0 0',rotate:'0deg'}],
      {duration:4600,delay:base+500,iterations:Infinity,easing:'ease-in-out'});
  }
  if(title==='For later'||title==='The laugh track'||title==='Emoji pop quiz'){
    const petals=art.querySelectorAll('.spin ellipse,.spin polygon');
    petals.forEach((el,i)=>{
      el.style.transformBox='fill-box';el.style.transformOrigin='center';
      animatePart(el,[{scale:'.05',rotate:'-45deg'},{scale:'1',rotate:'0deg'}],790,base+45*i,spring);
    });
  }
  const fly=title==='The delivery service';
  const disc=!index||index===pages.length-1;
  const intro=fly?'translate(-80%,60%) rotate(-38deg) scale(.25)':disc?
    'translateX(75%) rotate(140deg) scale(.74)':'translateY(12%) scale(.81) rotate(-6deg)';
  animatePart(art,[{opacity:0,transform:intro},{opacity:1,transform:'none'}],
    disc||fly?1290:810,base,disc||fly?'cubic-bezier(.22,.94,.26,1.09)':easeOut);
  art.querySelectorAll('.row,.dot,.hand,.meter,.stamp').forEach(node=>{
    for(const animation of node.getAnimations())animation.currentTime=-base;
  });
  art.querySelectorAll('.bounce').forEach((node,i)=>{
    node.animate([{rotate:'-42deg',scale:'0'},{rotate:'0deg',scale:'1'}],
      {duration:620,delay:base+380+i*95,easing:spring,fill:'backwards'});
  });
  if(disc||title==='Your posting streak'||title==='Your posting personality'){
    confetti(art,page.accent,base+610);
  }
  if(title==='The director’s cut'){
    art.querySelectorAll('.float>g').forEach((card,i)=>{
      animatePart(card,[{rotate:'22deg',translate:'70px 120px',opacity:0},
        {rotate:'0deg',translate:'0 0',opacity:1}],900,base+i*125,spring);
    });
  }
  art.querySelectorAll('.row').forEach((row,i)=>{
    row.addEventListener('pointerenter',()=>animatePart(row,[{translate:'0px'},{translate:'-12px'},{translate:'0px'}],450));
    row.querySelectorAll('text').forEach(node=>{
      if(node.getAttribute('text-anchor')==='end')reveal(node,400+i*120);
    });
  });
}

// Audio energy drives the record grooves, the tape deck and the sound switch.
let analyser, sourceNode, spectrum, audioFrame;
function reactiveSound(context,media){
  if(reduced||!context.createMediaElementSource)return;
  if(!sourceNode){
    sourceNode=context.createMediaElementSource(media);
    analyser=context.createAnalyser();
    analyser.fftSize=256;
    analyser.smoothingTimeConstant=.79;
    sourceNode.connect(analyser);
    analyser.connect(context.destination);
    spectrum=new Uint8Array(analyser.frequencyBinCount);
  }
  cancelAnimationFrame(audioFrame);
  const bars=document.querySelectorAll('#sound i');
  let active, waves, grooves;
  function draw(){
    if(!enabled||media.paused){
      bars.forEach(el=>el.style.removeProperty('scale'));
      return;
    }
    const scene=main.firstElementChild;
    if(active!==scene){
      active=scene;
      waves=scene.querySelectorAll('.wave');
      grooves=scene.querySelectorAll('.spin circle[stroke]');
    }
    analyser.getByteFrequencyData(spectrum);
    bars.forEach((el,i)=>el.style.scale='1 '+(.34+spectrum[i*5+2]/180));
    waves.forEach((el,i)=>el.style.scale='1 '+(.28+spectrum[i*3]/155));
    grooves.forEach((el,i)=>el.style.opacity=.17+spectrum[i*2]/310);
    audioFrame=requestAnimationFrame(draw);
  }
  draw();
}


// Keep the same people visually connected across adjacent leaderboards.
function moveRanks(previous,next){
  if(reduced||!d.named)return;
  const rankings={'In the DMs':d.combined,'Your DM regulars':d.sentTo,
    'Gossip & Meme Partners':d.sharedTo};
  const a=rankings[pages[previous]?.title], b=rankings[pages[next]?.title];
  if(!a||!b)return;
  const slot=(i,length)=>(i-(length-1)/2)*Math.min(109,510/length);
  main.querySelectorAll('.row').forEach((node,i)=>{
    const name=b[i][0], j=a.findIndex(row=>row[0]===name);
    if(j<0||a.filter(r=>r[0]===name).length!==1)return;
    const dy=slot(j,a.length)-slot(i,b.length);
    node.style.animation='none';
    const delay=535+i*94;
    animatePart(node,[
      {transform:'translateY('+dy+'px) scale(.94)',opacity:.7},
      {transform:'translate('+Math.sign(dy)*36+'px,'+dy*.55+'px) scale(.92)',opacity:1,offset:.4},
      {transform:'none',opacity:1}
    ],910,delay,'cubic-bezier(.34,.02,.16,1)');
    const meter=node.querySelector('.meter');
    meter.style.animation='none';
    const ratio=(a[j][1]/a[0][1])/(b[i][1]/b[0][1]);
    animatePart(meter,[{transform:'scaleX('+ratio+')'},{transform:'scaleX(1)'}],940,delay);
  });
}

// Spring-damped parallax. Stop drawing as soon as the illustration settles.
function attachTilt(){
  if(reduced||!matchMedia('(pointer:fine)').matches)return;
  let tx=0,ty=0,x=0,y=0,vx=0,vy=0,id=0;
  function tick(){
    const svg=main.querySelector('.art svg');
    vx=(vx+.09*(tx-x))*.74;
    vy=(vy+.09*(ty-y))*.74;
    x+=vx;y+=vy;
    svg.style.transform='perspective(1100px) rotateY('+x+'deg) rotateX('+(-y)+'deg)';
    if(Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(vx)+Math.abs(vy)>.012)id=requestAnimationFrame(tick);
    else id=0;
  }
  main.addEventListener('pointermove',e=>{
    const box=$('main .art').getBoundingClientRect();
    tx=Math.max(-1,Math.min(1,2*(e.clientX-box.left)/box.width-1))*5;
    ty=Math.max(-1,Math.min(1,2*(e.clientY-box.top)/box.height-1))*5;
    if(!id)id=requestAnimationFrame(tick);
  });
  main.addEventListener('pointerleave',()=>{tx=ty=0;if(!id)id=requestAnimationFrame(tick)});
}
