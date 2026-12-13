// Natural Earth 1:110m country outlines, bundled locally. No tile server.
const outlines=/*world*/[];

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
  const scale=210/Math.max(6,...offsets.map(([x,y])=>Math.hypot(x,y)));
  const project=([x,y])=>[Math.round(300+x*scale),Math.round(300+y*scale)];
  const points=offsets.map(project);
  const land=[];
  for(const ring of outlines){
    const xs=ring.map(p=>p[0]);
    const mid=(Math.min(...xs)+Math.max(...xs))/2;
    const delta=wrap(mid)-mid;
    for(const shift of [delta-360,delta,delta+360]){
      const shape=ring.map(([lon,lat])=>project([(lon+shift)*ratio,middle-lat]));
      if([0,1].some(k=>shape.every(p=>p[k]<35)||shape.every(p=>p[k]>565)))continue;
      land.push('M'+shape.join('L')+'Z');
    }
  }
  return {points,land:land.join('')};
}

function mapArt(areas){
  const {points,land}=atlas(areas);
  // A short highlight reel keeps each stop legible in an eight-second slide.
  const stops=points.length<=14?points:
    Array.from({length:14},(_,i)=>points[Math.round(i*(points.length-1)/13)]);
  const routes=stops.slice(1).map(([x,y],i)=>{
    const [a,b]=stops[i], dx=x-a,dy=y-b;
    const bend=Math.min(.38,70/Math.max(1,Math.hypot(dx,dy)));
    const u=(x+a)/2+dy*bend,v=(y+b)/2-dx*bend;
    return `<path class="hop" d="M${a} ${b} Q${u} ${v} ${x} ${y}" pathLength="1"
      fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-dasharray="1"/>`;
  }).join('');
  return `<defs>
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
      <path d="${land}" fill="${lime}" stroke="${ink}" stroke-width="1.8" stroke-linejoin="round"/>
      ${circle(300,300,263,'url(#sea)')}
      ${points.length>14?points.map(([x,y])=>circle(x,y,5)).join(''):''}
    </g>
    ${routes}
    ${stops.map(([x,y],i)=>`<g transform="translate(${x} ${y})">
      <g class="pin">${circle(0,0,11)}${circle(0,0,7,i===stops.length-1?orange:pink)}</g>
      <circle class="ping" r="12" fill="none" stroke="${ink}" stroke-width="1.5"/>
    </g>`).join('')}
    <g class="jet" opacity="0"><path d="M23 0L-18 -15 -9 0 -18 15Z" stroke="${ink}" stroke-width="3" fill="${cream}" stroke-linejoin="round"/></g>
  </g>
  <circle cx="300" cy="300" r="252" fill="none" stroke="${ink}" stroke-width="5"/>
  <g transform="translate(493 99) rotate(14)">
    ${circle(3,6,60)}${circle(0,0,60)}${circle(0,0,55,pink)}
    <g class="needle"><path d="M0 -48L17 0 0 48 -17 0Z" fill="${cream}" stroke="${ink}" stroke-width="4"/><path d="M0 -48L17 0H-17Z"/></g>
    ${circle(0,0,6)}
  </g>
  <g transform="translate(152 535) rotate(-12)">
    <g class="postmark"><rect x="-116" y="-35" width="232" height="78" rx="39"/>
    <rect x="-119" y="-41" width="232" height="78" rx="39" fill="${orange}" stroke="${ink}" stroke-width="6"/>
    ${label('PIN DROP',-4,11,39)}</g>
  </g>
  ${star(55,133,.72,cream)}${star(538,467,.92,cream)}`;
}

function animateMap(root){
  const find=s=>root.querySelector(s);
  animatePart(find('.terrain'),[
    {transform:'scale(2.4) rotate(-26deg)'},{transform:'none'}
  ],1450,290);
  find('.needle').animate([{rotate:'-28deg'},{rotate:'32deg'},{rotate:'-28deg'}],
    {duration:4400,iterations:Infinity,easing:'ease-in-out'});
  const hops=[...root.querySelectorAll('.hop')];
  const duration=Math.min(1250,4750/hops.length), start=1450;
  const jet=find('.jet');
  hops.forEach((hop,i)=>{
    const delay=start+i*duration, length=hop.getTotalLength();
    animatePart(hop,[{strokeDashoffset:'1'},{strokeDashoffset:'0'}],duration,delay,'linear');
    const frames=Array.from({length:25},(_,j)=>{
      const pos=length*j/24,{x,y}=hop.getPointAtLength(pos);
      const a=hop.getPointAtLength(pos-1), b=hop.getPointAtLength(pos+1);
      const angle=Math.atan2(b.y-a.y,b.x-a.x);
      return {transform:`translate(${x}px,${y}px) rotate(${angle}rad)`,opacity:Math.min(1,j/3,(24-j)/3)};
    });
    jet.animate(frames,{duration,delay});
  });
  root.querySelectorAll('.pin').forEach((pin,i)=>{
    const delay=start+i*duration-100;
    animatePart(pin,[{scale:'0'},{scale:'1'}],450,delay,spring);
    pin.nextElementSibling.animate([{scale:'.4',opacity:0},{scale:'.8',opacity:1,offset:.12},{scale:'3.2',opacity:0}],
      {duration:2100,iterations:Infinity,delay,fill:'backwards',easing:'ease-out'});
  });
  animatePart(find('.postmark'),[{scale:'2.6',opacity:0},{scale:'.86',opacity:1},{scale:'1'}],
    520,start+hops.length*duration,'ease-out');
}
