// Natural Earth 1:110m country outlines, bundled locally. No tile server.
const outlines=/*world*/[];

const mapLimit=14, hopTime=1120, mapStart=1450;
function mapTime(count){
  return Math.max(8500,mapStart+(Math.min(count,mapLimit)-1)*hopTime+2200);
}

function atlas(areas){
  // Cut at the largest empty longitude gap, so e.g. Fiji stays together.
  const longs=areas.map(p=>p[1]).sort((a,b)=>a-b);
  let gap=0, west=longs[0];
  longs.forEach((x,i)=>{
    const next=longs[i+1]??longs[0]+360;
    if(next-x>gap){gap=next-x;west=next%360}
  });
  const center=west+(360-gap)/2;
  const wrap=x=>((x-center+900)%360)-180;
  const lats=areas.map(p=>p[0]);
  const middle=(Math.max(...lats)+Math.min(...lats))/2;
  const ratio=Math.max(.32,Math.cos(middle*Math.PI/180));
  const offsets=areas.map(([lat,lon])=>[wrap(lon)*ratio,middle-lat]);
  const scale=194/Math.max(6,...offsets.map(([x,y])=>Math.hypot(x,y)));
  const project=([x,y])=>[Math.round(300+x*scale),Math.round(300+y*scale)];
  const points=offsets.map(project);
  const land=[];
  for(const [,ring] of outlines){
    const xs=ring.map(p=>p[0]);
    const mid=(Math.min(...xs)+Math.max(...xs))/2;
    const delta=wrap(mid)-mid;
    for(const shift of [delta-360,delta,delta+360]){
      const shape=ring.map(([lon,lat])=>project([(lon+shift)*ratio,middle-lat]));
      if([0,1].some(k=>shape.every(p=>p[k]<35)||shape.every(p=>p[k]>565)))continue;
      land.push('M'+shape.join('L')+'Z');
    }
  }
  return {points,land:land.join(''),halfWidth:180*ratio*scale};
}

function cityTicket([name,code],i,last){
  const caption=name||`Stop ${String(i+1).padStart(2,'0')}`;
  const ctx=document.createElement('canvas').getContext('2d');
  ctx.font='900 39px Arial, sans-serif';
  const width=Math.min(333,Math.ceil(ctx.measureText(caption).width));
  return `<g class="arrival" opacity="${last?1:0}">
    ${label(name?'NEAR':'PIN',-150,-35,22,cream)}
    <text x="-46" y="17" text-anchor="middle" font-family="Arial, sans-serif"
      font-weight="900" font-size="39" textLength="${width}" lengthAdjust="spacingAndGlyphs">${escapeText(caption)}</text>
    ${label(escapeText(code||'✦'),184,15,38)}
  </g>`;
}

function mapArt({areas,labels}){
  const {points,land,halfWidth}=atlas(areas);
  // Sample across the whole time span, including the first and last stop.
  const indices=Array.from({length:Math.min(mapLimit,points.length)},(_,i)=>
    Math.round(i*(points.length-1)/(Math.min(points.length,mapLimit)-1)));
  const stops=indices.map(i=>points[i]);
  const routes=stops.slice(1).map(([x,y],i)=>{
    const [a,b]=stops[i], dx=x-a,dy=y-b;
    const bend=Math.min(.38,70/Math.max(1,Math.hypot(dx,dy)));
    const u=(x+a)/2+dy*bend,v=(y+b)/2-dx*bend;
    const curve=`M${a} ${b} Q${u} ${v} ${x} ${y}`;
    return `<g fill="none" stroke-linecap="round" stroke-dasharray="1">
      <path class="halo" d="${curve}" pathLength="1" stroke="${cream}" stroke-width="8"/>
      <path class="hop" d="${curve}" pathLength="1" stroke="${ink}" stroke-width="4"/>
    </g>`;
  }).join('');
  return `<defs>
    <clipPath id="longitudeBand"><rect x="${300-halfWidth}" width="${2*halfWidth}" height="600"/></clipPath>
    <clipPath id="porthole"><circle cx="300" cy="300" r="252"/></clipPath>
    <pattern id="sea" width="42" height="42" patternUnits="userSpaceOnUse">
      <path d="M42 0H0V42" fill="none" stroke="${cream}" stroke-opacity=".32" stroke-width="2"/>
    </pattern>
  </defs>
  ${circle(309,316,275)}${circle(300,300,277)}${circle(300,300,271,cream)}
  <g class="spin">${loop(96,i=>`<path transform="rotate(${3.75*i} 300 300)" d="M300 33v${i%4?6:12}" stroke="${ink}" stroke-width="${i%4?2:5}"/>`)}</g>
  <g clip-path="url(#porthole)">
    ${circle(300,300,253,'#5349e9')}
    <g class="terrain" style="transform-origin:300px 300px">
      <path clip-path="url(#longitudeBand)" d="${land}" fill="${lime}" stroke="${ink}" stroke-opacity=".65" stroke-width="1.5" stroke-linejoin="round"/>
      ${circle(300,300,263,'url(#sea)')}
      ${points.length>mapLimit?points.map(([x,y])=>circle(x,y,5)).join(''):''}
    </g>
    ${routes}
    ${stops.map(([x,y],i)=>`<g transform="translate(${x} ${y})">
      <g class="pin">${circle(0,0,11)}${circle(0,0,7,i===stops.length-1?orange:pink)}</g>
      <circle class="ping" r="12" fill="none" stroke="${ink}" stroke-width="1.5"/>
    </g>`).join('')}
    <g class="jet" opacity="0"><path d="M23 0L-18 -15 -9 0 -18 15Z" stroke="${ink}" stroke-width="3" fill="${cream}" stroke-linejoin="round"/></g>
  </g>
  <circle cx="300" cy="300" r="252" fill="none" stroke="${ink}" stroke-width="5"/>
  <g transform="translate(513 87) rotate(14)">
    ${circle(3,6,60)}${circle(0,0,60)}${circle(0,0,55,pink)}
    <g class="needle"><path d="M0 -48L17 0 0 48 -17 0Z" fill="${cream}" stroke="${ink}" stroke-width="4"/><path d="M0 -48L17 0H-17Z"/></g>
    ${circle(0,0,6)}
  </g>
  <g transform="translate(300 526)">
    <g class="ticket">
      <rect x="-224" y="-32" width="462" height="76" rx="24"/>
      <rect x="-231" y="-39" width="462" height="76" rx="24" fill="${cream}" stroke="${ink}" stroke-width="6"/>
      <path d="M137 -36H207Q228 -36 228 -15V13Q228 34 207 34H137Z" fill="${orange}"/>
      <path d="M137 -36V34" stroke="${ink}" stroke-width="4" stroke-dasharray="7 5"/>
      <rect x="-202" y="-59" width="105" height="32" rx="16"/>

      <g class="arrivals">${indices.map((j,i)=>cityTicket(labels[j],j,i===indices.length-1)).join('')}</g>
    </g>
  </g>
  ${star(55,133,.72,cream)}${star(538,467,.92,cream)}`;
}

// Keep every area inspectable, including dots skipped by the flight montage.
function exploreMap(svg,{areas,labels}){
  if(!main.contains(svg))return;
  const {points}=atlas(areas);
  const arrivals=svg.querySelector('.arrivals');
  arrivals.insertAdjacentHTML('afterend','<g class="selectedCity"/>');
  const ticket=arrivals.nextElementSibling;
  svg.insertAdjacentHTML('beforeend',`<g class="locator" visibility="hidden" pointer-events="none">
    <circle r="18" fill="none" stroke="${ink}" stroke-width="8"/>
    <circle r="18" fill="none" stroke="${cream}" stroke-width="4"/>
    ${circle(0,0,10,ink)}${circle(0,0,7,orange)}</g>`);
  const marker=svg.lastElementChild;
  const art=svg.parentElement;
  art.removeAttribute('aria-hidden');
  art.tabIndex=0;
  art.setAttribute('role','group');
  art.setAttribute('aria-label','Explore places. Hover, tap or use the up and down arrows.');
  ticket.setAttribute('aria-live','polite');
  let selected=-1;
  function pick(i){
    if(i===selected)return;
    selected=i;
    marker.setAttribute('visibility',i<0?'hidden':'visible');
    arrivals.setAttribute('display',i<0?'inline':'none');
    if(i<0){ticket.replaceChildren();return}
    if(playing)play(false);
    marker.setAttribute('transform',`translate(${points[i]})`);
    ticket.innerHTML=cityTicket(labels[i],i,true);
    if(!reduced)animatePart(ticket,[{translate:'0 9px',opacity:0},{translate:'0 0',opacity:1}],180);
  }
  function inspect(e,tap){
    const pos=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const reach=Math.max(18,(tap?24:12)*600/svg.getBoundingClientRect().width);
    const hits=points.map(([x,y],i)=>({i,r:Math.hypot(x-pos.x,y-pos.y)}))
      .filter(p=>p.r<=reach).sort((a,b)=>a.r-b.r);
    // Let repeated taps cycle through overlapping pins at world scale.
    const next=tap&&hits.length?(hits.findIndex(p=>p.i===selected)+1)%hits.length:0;
    svg.style.cursor=hits.length?'pointer':'';
    pick(hits[next]?.i??-1);
  }
  svg.onpointermove=e=>{if(e.pointerType==='mouse'&&!e.buttons)inspect(e,false)};
  svg.onpointerleave=e=>{if(e.pointerType==='mouse')pick(-1)};
  svg.onclick=e=>inspect(e,e.pointerType==='touch');
  art.onblur=()=>pick(-1);
  art.onkeydown=e=>{
    if(e.key==='Escape')pick(-1);
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const step=e.key==='ArrowDown'?1:-1;
    pick(((selected<0&&step<0?0:selected)+step+points.length)%points.length);
  };
}

function animateMap(root,places){
  const find=s=>root.querySelector(s);
  animatePart(find('.terrain'),[
    {transform:'scale(2.4) rotate(-26deg)'},{transform:'none'}
  ],1450,290);
  find('.needle').animate([{rotate:'-28deg'},{rotate:'32deg'},{rotate:'-28deg'}],
    {duration:4400,iterations:Infinity,easing:'ease-in-out'});
  const hops=[...root.querySelectorAll('.hop')];
  const duration=hopTime, start=mapStart;
  const jet=find('.jet');
  hops.forEach((hop,i)=>{
    const delay=start+i*duration+310, length=hop.getTotalLength();
    const flight=duration-310;
    for(const line of [hop.previousElementSibling,hop]){
      animatePart(line,[{strokeDashoffset:'1'},{strokeDashoffset:'0'}],flight,delay,'linear');
    }
    const frames=Array.from({length:25},(_,j)=>{
      const pos=length*j/24,{x,y}=hop.getPointAtLength(pos);
      const a=hop.getPointAtLength(pos-1), b=hop.getPointAtLength(pos+1);
      const angle=Math.atan2(b.y-a.y,b.x-a.x);
      return {transform:`translate(${x}px,${y}px) rotate(${angle}rad)`,opacity:Math.min(1,j/3,(24-j)/3)};
    });
    const flightAnimation=jet.animate(frames,{duration:flight,delay});
    if(places&&i===hops.length-1){
      flightAnimation.onfinish=()=>exploreMap(jet.ownerSVGElement,places);
    }
  });
  root.querySelectorAll('.pin').forEach((pin,i)=>{
    const delay=start+i*duration-100;
    animatePart(pin,[{scale:'0'},{scale:'1'}],450,delay,spring);
    pin.nextElementSibling.animate([{scale:'.4',opacity:0},{scale:'.8',opacity:1,offset:.12},{scale:'3.2',opacity:0}],
      {duration:2100,iterations:Infinity,delay,fill:'backwards',easing:'ease-out'});
  });
  animatePart(find('.ticket'),[{translate:'0 70px',opacity:0},{translate:'0 0',opacity:1}],
    470,start-290,spring);
  root.querySelectorAll('.arrival').forEach((node,i)=>{
    const last=i===hops.length;
    const frames=[{opacity:0,translate:'0 15px'},{opacity:1,translate:'0 0',offset:.14},
      {opacity:1,translate:'0 0',offset:.88},{opacity:last?1:0,translate:last?'0 0':'0 -12px'}];
    node.animate(frames,{duration,delay:start+i*duration-90,fill:'backwards'});
  });
}
