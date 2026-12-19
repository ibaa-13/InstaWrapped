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
  if(index===pages.length-1){
    reveal($('main h2'),160);
    animatePart(art,[{opacity:0,transform:'translateY(55%) scale(.65)'},{opacity:1,transform:'none'}],1100,390,spring);
    return;
  }
  const heading=$('main h2');
  if(heading)animatePart(heading,[
    {translate:'-10% 30%',scale:'.85 .32',opacity:0},
    {translate:'0 -4%',scale:'1.04 1.08',opacity:1,offset:.64},
    {translate:'0 0',scale:'1'}
  ],720,base+60,'cubic-bezier(.3,.7,.25,1)');
  if(!index){
    const title=$('main h1');
    title.innerHTML='<span>'+[...title.textContent].map((ch,i)=>
      '<b style="--delay:'+(base+i*66)+'ms">'+ch+'</b>').join('')+'</span>';
    animatePart(art,[
      {transform:'translate(40%,40%) rotate(38deg) scale(.12)',opacity:0},
      {transform:'translate(-2%,-5%) rotate(-8deg) scale(1.04)',opacity:1,offset:.74},
      {transform:'none',opacity:1}
    ],980,base,'cubic-bezier(.22,.78,.38,1)');
    return;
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
  if(title==='For later')fileSaves(art,base);
  if(title==='The laugh track'||title==='Emoji pop quiz'){
    const petals=art.querySelectorAll('.spin ellipse,.spin polygon');
    petals.forEach((el,i)=>{
      el.style.transformBox='fill-box';el.style.transformOrigin='center';
      animatePart(el,[{scale:'.05',rotate:'-45deg'},{scale:'1',rotate:'0deg'}],790,base+45*i,spring);
    });
  }
  const fly=title==='The delivery service';

  const intro=fly?'translate(-80%,60%) rotate(-38deg) scale(.25)':'translateY(12%) scale(.81) rotate(-6deg)';
  animatePart(art,[{opacity:0,transform:intro},{opacity:1,transform:'none'}],
    fly?1290:810,base,fly?'cubic-bezier(.22,.94,.26,1.09)':easeOut);
  art.querySelectorAll('.row,.dot,.hand,.meter,.stamp').forEach(node=>{
    for(const animation of node.getAnimations())animation.currentTime=-base;
  });
  art.querySelectorAll('.bounce').forEach((node,i)=>{
    node.animate([{rotate:'-42deg',scale:'0'},{rotate:'0deg',scale:'1'}],
      {duration:620,delay:base+380+i*95,easing:spring,fill:'backwards'});
  });
  if(title==='Your posting streak'||title==='Your posting personality'){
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
let analyser, spectrum, audioFrame;
const inputs=new WeakMap();
function reactiveSound(context,media){
  if(reduced||!context.createMediaElementSource)return;
  if(!analyser){
    analyser=context.createAnalyser();
    analyser.fftSize=256;
    analyser.smoothingTimeConstant=.79;

    analyser.connect(context.destination);
    spectrum=new Uint8Array(analyser.frequencyBinCount);
  }
  if(!inputs.has(media)){
    const node=context.createMediaElementSource(media);
    node.connect(analyser);
    inputs.set(media,node);
  }
  cancelAnimationFrame(audioFrame);
  const bars=document.querySelectorAll('#sound i');
  let active, waves, grooves;
  function draw(){
    if(reduced||!enabled||media.paused){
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
    intensity=spectrum[3]/255;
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
  const rankings={'In the DMs':d.combined,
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
  if(!matchMedia('(pointer:fine)').matches)return;
  let tx=0,ty=0,x=0,y=0,vx=0,vy=0,id=0;
  function tick(){
    if(reduced){id=0;return}
    const svg=main.querySelector('.art svg');
    if(svg.querySelector('.terrain,.hand')){id=0;return}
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

// A continuous canvas layer moves behind the SVG figures and the type.
// Work in CSS pixels so the same composition follows the phone layout.
let stageFrame, intensity=0;
function stageScene(page,previous){
  cancelAnimationFrame(stageFrame);
  const canvas=$('#stage'), ctx=canvas.getContext('2d');
  document.querySelectorAll('.curtain').forEach(node=>node.remove());
  ctx.clearRect(0,0,innerWidth,innerHeight);
  if(reduced)return;
  const title=page.title;
  if(index===pages.length-1){
    nightSky(ctx,canvas);
    return;
  }
  const cover=index===0;
  const rank=title==='In the DMs'||title==='Gossip & Meme Partners';
  const audioScene=['Mic check','Your story soundtrack','The laugh track'].includes(title);
  const swirl=['The streak','Your posting streak','The director’s cut','For later'].includes(title);
  const intro={'Your story soundtrack':'LET’S GO','The streak':'ON REPEAT','In the DMs':'INCOMING','Mic check':'SOUND ON',
    'The AI boom':'LOADING','Rush hour':'TICK TOCK','The credits':'THAT’S A WRAP'}[title];
  if(intro&&playing&&index!==previous)kineticCut(intro);
  const start=performance.now();
  let width,height,x,y,r,scale,stamp=-100;
  const art=$('main .art');
  function resize(){
    width=innerWidth;height=innerHeight;
    scale=Math.min(1.5,devicePixelRatio||1);
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    // offset dimensions ignore the temporary entrance transform.
    const box=main.getBoundingClientRect();
    x=box.left+art.offsetLeft+art.offsetWidth/2;
    y=box.top+art.offsetTop+art.offsetHeight/2;
    r=art.offsetWidth*.5;
  }
  const tau=2*Math.PI;
  function path(color,thickness){
    ctx.strokeStyle=color;
    ctx.lineWidth=thickness;
    ctx.stroke();
  }
  function draw(now){
    if(reduced||!art.isConnected)return;
    stageFrame=requestAnimationFrame(draw);
    if(now-stamp<24)return;
    stamp=now;
    if(innerWidth!==width||innerHeight!==height)resize();
    const t=(now-start)/1000;
    intensity*=.93;
    const energy=intensity*.08+.04*Math.sin(t*4);
    ctx.clearRect(0,0,width,height);
    ctx.save();
    const portrait=width/height<.9;
    const edge=portrait?y-r*.86:x-r*.86;
    const mask=portrait?ctx.createLinearGradient(0,edge-r*.23,0,edge+r*.08):
      ctx.createLinearGradient(edge-r*.24,0,edge+r*.12,0);
    mask.addColorStop(0,'transparent');mask.addColorStop(1,'black');
    ctx.translate(x,y);
    ctx.scale(r,r);
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.globalAlpha=Math.min(1,t*2);
    if(cover){
      ctx.rotate(.12*t);
      for(let i=0;i<20;i++){
        const a=tau*i/20;
        const reach=.99+.13*Math.sin(t*2.2+i*1.6);
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.lineTo(reach*Math.cos(a),reach*Math.sin(a));
        ctx.lineTo(reach*Math.cos(a+.125),reach*Math.sin(a+.125));
        ctx.closePath();
        ctx.fillStyle=i%2?cream:'#ffb3db';
        ctx.fill();
      }
    }else if(audioScene){
      // Ripples radiate out of the microphone. Bass bends the ring edges.
      for(let j=0;j<10;j++){
        const k=(t*.31+j/10)%1;
        ctx.beginPath();
        for(let i=0;i<=150;i++){
          const a=tau*i/150;
          const radius=.47+1.22*k+(.055+energy)*Math.sin(a*7+t*4-k*6);
          ctx.lineTo(radius*Math.cos(a),radius*Math.sin(a));
        }
        ctx.globalAlpha=(1-k)*.88;
        path(j%2?cream:page.accent,.035+.06*k);
      }
    }else if(rank||swirl){
      // A stack of travelling S-curves, each with its own phase.
      ctx.rotate((rank?-.35:.32)+Math.sin(t*.85)*.22);
      for(let i=0;i<12;i++){
        const w=i/11, offset=w*.5-.25;
        ctx.beginPath();
        ctx.moveTo(-2.2,.72+offset);
        ctx.bezierCurveTo(-.64,-2.8+Math.sin(t*1.55+w)*.62+offset,
          .15,2.65+offset+Math.cos(t*1.25+w)*.72,2.3,-.9+offset);
        path(i===0||i===11?ink:i%2?cream:page.accent,i===0||i===11?.012:.04);
      }
    }else{
      // Eight long, tapered blades turn into a flower around the record.
      ctx.rotate(t*.36);
      for(let i=0;i<8;i++){
        ctx.rotate(tau/8);
        const reach=1.23+.18*Math.sin(t*2.4+i*1.57)+energy;
        ctx.beginPath();
        ctx.moveTo(0,0);
        ctx.bezierCurveTo(.97,-.65,reach,-.17,reach,.13);
        ctx.bezierCurveTo(reach,.42,.7,.04,0,0);
        ctx.fillStyle=i%2?cream:page.accent;
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.save();
    ctx.globalCompositeOperation='destination-in';
    ctx.fillStyle=mask;ctx.fillRect(0,0,width,height);
    ctx.restore();
  }
  stageFrame=requestAnimationFrame(draw);
}

// Brief full-frame typographic interludes punctuate automatic playback only.
function kineticCut(text){
  const curtain=document.createElement('div');
  curtain.className='curtain';
  curtain.setAttribute('aria-hidden','true');
  const lines=innerHeight>innerWidth?11:7;
  for(let i=0;i<lines;i++){
    const row=document.createElement('div');
    row.textContent=Array(5).fill(text).join(' ✦ ');
    curtain.append(row);
    const sign=i%2?1:-1;
    row.animate([{translate:sign*32+'vw'},{translate:-sign*32+'vw'}],
      {duration:1390,easing:'cubic-bezier(.25,.7,.72,.3)',fill:'both'});
  }
  document.body.append(curtain);
  const effect=curtain.animate([
    {clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0 0 0 0)',offset:.26},
    {clipPath:'inset(0 0 0 0)',offset:.65},{clipPath:'inset(0 0 100% 0)'}
  ],{duration:1310,easing:'ease-in-out',fill:'both'});
  effect.onfinish=()=>curtain.remove();
  // Keep the graphic's entrance visible after the interlude.
  for(const animation of main.getAnimations({subtree:true})){
    if(animation.effect.getTiming().iterations!==Infinity)animation.currentTime-=680;
  }
}

// A quiet finish: an expanding field of stars, then a slow meteor shower.
function nightSky(ctx,canvas){
  const start=performance.now();
  let w,h,last=-100;
  const stars=Array.from({length:105},()=>({
    x:Math.random(),y:Math.random(),r:.6+Math.random()*1.75,phase:Math.random()*6.28
  }));
  function draw(now){
    if(reduced||index!==pages.length-1)return;
    stageFrame=requestAnimationFrame(draw);
    if(now-last<30)return;
    last=now;
    if(w!==innerWidth||h!==innerHeight){
      w=innerWidth;h=innerHeight;
      const density=Math.min(devicePixelRatio||1,1.5);
      canvas.width=w*density;canvas.height=h*density;
      ctx.setTransform(density,0,0,density,0,0);
    }
    const t=(now-start)/1000;
    ctx.clearRect(0,0,w,h);
    const glow=ctx.createRadialGradient(w*.5,h*.55,0,w*.5,h*.55,Math.min(w,h)*.63);
    glow.addColorStop(0,'#754bcf');glow.addColorStop(1,'#20174d00');
    ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    const spread=1-Math.pow(1-Math.min(1,t/1.85),3);
    ctx.fillStyle=cream;
    for(const s of stars){
      const x=w*(.5+(s.x-.5)*spread)+4*Math.cos(s.phase+t);
      const y=h*(.5+(s.y-.5)*spread)+7*Math.sin(s.phase+t*.85);
      ctx.globalAlpha=.42+.31*Math.cos(t*2+s.phase);
      ctx.beginPath();ctx.arc(x,y,s.r,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<3;i++){
      const f=((t+2.7*i)%8)/1.5;
      if(f>1)continue;
      const x=w*(.45+.33*i-.8*f),y=h*(.04+.55*f);
      const tail=ctx.createLinearGradient(x,y,x+120,y-65);
      tail.addColorStop(0,cream);tail.addColorStop(1,'#fff9e900');
      ctx.strokeStyle=tail;ctx.lineWidth=2;ctx.globalAlpha=Math.sin(f*Math.PI);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+120,y-65);ctx.stroke();
    }
    ctx.globalAlpha=1;
  }
  stageFrame=requestAnimationFrame(draw);
}

function fileSaves(art,base){
  const pocket=art.querySelector('.pocket');
  pocket.style.transformOrigin='300px 535px';
  art.querySelectorAll('.fileDrop').forEach((card,i)=>{
    const delay=base+340+i*410;
    const side=[-1,1,0][i];
    animatePart(card,[
      {opacity:0,translate:side*115+'px -250px',rotate:side*30+'deg',scale:'.64'},
      {opacity:1,translate:'0 20px',rotate:'0deg',scale:'1',offset:.65},
      {translate:'0 -12px',offset:.83},{translate:'0 0'}
    ],680,delay,'cubic-bezier(.33,.02,.36,1)');
    animatePart(pocket,[{scale:'1'},{scale:'1.06 .89'},{scale:'.98 1.04'},{scale:'1'}],
      375,delay+390,'ease-in-out');
    card.querySelector('.filePeek').animate([
      {translate:'0 0'},{translate:'0 -39px',offset:.1},
      {translate:'0 4px',offset:.2},{translate:'0 0',offset:.25},{translate:'0 0'}
    ],{duration:4200,iterations:Infinity,delay:base+2260+i*1300,easing:'ease-in-out'});
  });
  for(const [selector,duration] of [['.minute',1900],['.disc',5400]]){
    const node=art.querySelector(selector);
    if(selector==='.disc')node.style.transformOrigin='82px 86px';
    node.animate([{rotate:'0deg'},{rotate:'360deg'}],{duration,iterations:Infinity});
  }
  const bookmark=art.querySelector('.bookmark');
  bookmark.style.transformOrigin='300px 412px';
  animatePart(bookmark,[{scale:'2',opacity:0,rotate:'-20deg'},{scale:'.85',opacity:1,rotate:'0deg'},{scale:'1'}],
    540,base+1660,spring);
}
