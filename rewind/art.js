// Chart geometry is shared by the animated player and the printable SVG.
function escapeText(value) {
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function ribbon(color) {
  return `<g class="drift">${loop(13,i=>`<ellipse cx="300" cy="300" rx="284" ry="116"
    transform="rotate(${i*9-55} 300 300)" fill="none" stroke="${color}" stroke-width="2.5"/>`)}</g>`;
}
function podium(rows, accent, music=false) {
  const gap=Math.min(109,510/rows.length);
  return ribbon(cream)+rows.map(([name,n,dates],i)=>{
    const y=300+(i-(rows.length-1)/2)*gap, h=gap-10;
    const w=404*n/rows[0][1];
    const words=Array.from(name);
    const text=words.length>25?words.slice(0,24).join('')+'…':name;
    const size=Math.min(33,490/Math.max(1,Array.from(text).length));
    const details=dates?.slice(0,3).map(s=>date(s).replace(/, [0-9]+$/,'')).join('   /   ');
    return `<g ${dates?'data-track="'+i+'" tabindex="0" role="button" aria-label="Play clip '+(i+1)+'"':''} transform="translate(300 ${y}) rotate(${i%2?1:-1})">
      <g class="row" style="animation-delay:${.12*i}s">
      <rect x="-268" y="${-h/2+6}" width="544" height="${h}" rx="23" fill="${ink}"/>
      <rect x="-274" y="${-h/2}" width="544" height="${h}" rx="23" fill="${i?cream:accent}" stroke="${ink}" stroke-width="4"/>
      ${circle(-225,0,28)}${label(music?'♪':i+1,-225,10,30,cream)}
      <text x="-181" y="${dates?0:4}" font-size="${size}" font-weight="900" letter-spacing="-1">${escapeText(text)}</text>
      <text x="245" y="5" text-anchor="end" font-size="29" font-weight="900">${num(n)}${music?'×':''}</text>
      ${details?`<text x="-179" y="25" font-size="19" font-weight="700">${details}</text>`:`<rect x="-178" y="17" width="404" height="7" rx="4" fill="${ink}" opacity=".13"/>
      <rect class="meter" style="animation-delay:${.22+i*.12}s" x="-178" y="17" width="${w}" height="7" rx="4" fill="${ink}"/>`}
      </g></g>`;
  }).join('')+star(548,21,.46)+star(41,573,.5,cream);
}
function dial(values, color) {
  const max=Math.max(...values);
  return `${circle(300,300,267)}${loop(120,i=>`<path d="M300 42v${i%5?6:13}" stroke="${cream}" stroke-width="2" transform="rotate(${i*3} 300 300)"/>`)}
    ${loop(24,i=>`<g transform="rotate(${i*15} 300 300)">
    <path class="hand" style="animation-delay:${i*.04}s" d="M300 191V${186-107*values[i]/max}"
    stroke="${values[i]===max?color:i<6?blue:pink}" stroke-width="19" stroke-linecap="round"/>
    ${i%3?'':`<g transform="rotate(${-i*15} 300 69)">${label(i,300,77,22,cream)}</g>`}</g>`)}
    ${circle(300,300,83,cream)}<g class="orbit"><path d="M300 233v67l45 19" fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"/></g>
    ${circle(300,300,12,orange)}${star(504,97,1,cream)}${star(86,492,.88,color)}`;
}
function calendarArt(values){
  const max=Math.max(...values);
  const cols=20, rows=Math.ceil(values.length/cols);
  return `<g transform="rotate(-6 300 300)">
  <rect x="61" y="48" width="498" height="530" rx="34"/>
  <rect x="48" y="36" width="498" height="530" rx="34" fill="${cream}" stroke="${ink}" stroke-width="5"/>
  ${loop(8,i=>`<rect x="${88+i*57}" y="14" width="18" height="51" rx="9"/>`)}
  ${label('DAILY ACTIVITY',298,117,42)}
  ${loop(values.length,i=>{
    const x=86+i%cols*22,y=139+Math.floor(i/cols)*(389/rows);
    return `<rect class="dot" style="animation-delay:${(i%cols+Math.floor(i/cols))*.035}s" x="${x}" y="${y}" rx="5" width="18" height="${Math.min(18,350/rows)}" fill="${values[i]===max?orange:ink}" opacity="${values[i]?Math.min(1,.27+Math.sqrt(values[i]/max)):.06}"/>`;
  })}</g><g transform="translate(183 175) scale(.73)"><g class="stamp">${burst(143,18,.83,pink)}${circle(300,300,109,lime)}${face}</g></g>`;
}
function cassette(){
  return ribbon(ink)+`<g transform="rotate(-11 300 300)"><g class="float">
    <rect x="49" y="152" width="520" height="335" rx="30" fill="${ink}"/>
    <rect x="39" y="139" width="520" height="335" rx="30" fill="${orange}" stroke="${ink}" stroke-width="6"/>
    <rect x="66" y="166" width="466" height="220" rx="18" fill="${cream}" stroke="${ink}" stroke-width="5"/>
    ${label('STORY MIX    /    '+year,300,218,34)}
    <rect x="92" y="236" width="415" height="128" rx="64"/>
    ${[161,439].map(x=>`<g transform="translate(${x} 300)"><g class="orbit">${circle(0,0,49,cream)}${circle(0,0,22)}${loop(8,i=>`<rect x="-6" y="-40" width="12" height="12" transform="rotate(${i*45})"/>`)}</g></g>`).join('')}
    ${loop(15,i=>`<rect class="wave" style="animation-delay:-${i*.19}s" x="${230+i*9.5}" y="273" width="6" height="54" rx="3" fill="${lime}"/>`)}
    <path d="M120 472l32-65h296l32 65Z"/>${circle(192,443,12,cream)}${circle(407,443,12,cream)}
    </g></g>${star(487,91,1.1,cream)}${star(85,526,.84)}`;
}
function chatArt(){
  return ribbon(cream)+loop(3,i=>`<g transform="translate(${i%2?133:48} ${74+155*i}) rotate(${i%2?7:-7} 200 80)">
    <g class="row" style="animation-delay:${i*.26}s"><path d="M60 0h290a60 60 0 0 1 60 60v33a60 60 0 0 1-60 60H104L41 193l8-41Q0 144 0 93V60A60 60 0 0 1 60 0Z" fill="${[lime,ink,pink][i]}" stroke="${ink}" stroke-width="6"/>
    ${loop(3,j=>`<circle class="typing" style="animation-delay:-${j*.18}s" cx="${133+j*71}" cy="79" r="21" fill="${i===1?cream:ink}"/>`)}</g></g>`)+star(501,60,.8);
}
function trophy(){
  return ribbon(cream)+`<g class="float"><path d="M158 134H58Q53 304 202 308M442 134H542Q547 304 398 308" fill="none" stroke="${ink}" stroke-width="30"/>
  <path d="M278 345h44v112h-44zM168 448h264v78H168z"/>
  <path d="M131 81H469Q461 373 300 373T131 81" fill="${lime}" stroke="${ink}" stroke-width="7"/>
  <g transform="translate(0 -85)">${face}</g>${label('MVP',300,505,54,cream)}</g>${star(477,74,1,cream)}${star(124,388,.82)}`;
}

function flame(){
  const shape='M285 54 C396 97 458 211 419 271 Q481 231 493 187 C627 463 431 561 300 557 C105 553 5 399 125 203 Q126 302 196 323 C123 182 316 173 285 54Z';
  return ribbon(cream)+`<g class="fire">
  <path d="${shape}" stroke="${ink}" stroke-width="14" fill="${pink}"/>
  <g transform="translate(84 158) scale(.72)"><path d="${shape}" fill="${lime}"/></g>
  <g transform="translate(0 80)">${face}</g></g>
  ${loop(9,i=>`<g transform="translate(${118+i*45} ${206+Math.cos(i*5)*42})">
  <path class="ember" style="animation-delay:-${i*.34}s" fill="${i%2?lime:cream}" d="M-8 0L0 -19 8 0 0 16Z"/></g>`)}
  ${star(119,142,.8)}${star(471,102,.63,cream)}`;
}

function robot(){
  return ribbon(cream)+`<g class="bot">
    <path d="M300 158V91" stroke="${ink}" stroke-width="16"/>
    ${circle(300,80,31,ink)}${circle(300,80,23,pink)}
    <rect x="36" y="237" width="528" height="130" rx="48" fill="${ink}"/>
    <rect x="72" y="143" width="456" height="340" rx="94" fill="${cream}" stroke="${ink}" stroke-width="10"/>
    <rect x="99" y="174" width="402" height="224" rx="74" fill="${ink}"/>
    <g class="visor">${[210,389].map(x=>`<path d="M${x-31} 282q31-68 62 0" stroke="${lime}" stroke-linecap="round" stroke-width="19" fill="none"/>`).join('')}</g>
    <path d="M266 322q34 45 68 0" fill="none" stroke="${pink}" stroke-width="13" stroke-linecap="round"/>
    ${loop(9,i=>`<rect x="${182+i*27}" y="423" width="18" height="28" rx="8" class="wave" style="animation-delay:-${i*.2}s"/>`)}
    </g><g transform="translate(432 457) rotate(-12)"><g class="float"><rect x="-106" y="-45" width="212" height="90" rx="45" fill="${pink}" stroke="${ink}" stroke-width="6"/>${label('HUMAN',0,15,43)}</g></g>
    ${star(101,108,.81)}${star(489,80,.56,cream)}`;
}

function microphone(){
  return `<g class="audioLines">${loop(31,i=>{
    const height=64+174*(.5+.5*Math.sin(i*2.7))**2;
    return `<rect class="wave" style="animation-delay:-${i*.13}s" x="${20+i*18.3}" y="${300-height/2}" width="11" height="${height}" rx="6"/>`;
  })}</g>
  <g transform="rotate(12 300 300)"><g class="mic">
    <path d="M164 246V275a136 136 0 0 0 272 0v-29M300 414v92M228 507h144" fill="none" stroke="${ink}" stroke-width="28" stroke-linecap="round"/>
    <rect x="197" y="49" width="206" height="321" rx="103" fill="${lime}" stroke="${ink}" stroke-width="10"/>
    ${loop(4,i=>`<path d="M201 ${148+i*24}h45 M399 ${148+i*24}h-45" stroke="${ink}" stroke-width="10" stroke-linecap="round"/>`)}
    <g transform="translate(105 82) scale(.65)">${face}</g>
  </g></g>${star(105,112,1,cream)}${star(494,426,.85)}
  <g transform="translate(439 113) rotate(-12)"><g class="float">
    <rect x="-70" y="-32" width="140" height="64" rx="32" fill="${cream}" stroke="${ink}" stroke-width="5"/>
    <circle class="record" cx="-39" cy="0" r="12" fill="${orange}"/>${label('REC',15,11,31)}</g></g>`;
}
function moon(){
  return `${circle(300,300,234)}${circle(300,300,181,cream)}${circle(376,226,161)}
    ${star(367,233,1.3,lime)}${star(438,132,.6,pink)}${star(94,453,.92)}`;
}

function sleepyPhone(){
  return `<g class="dreamOrbit">
    ${loop(22,i=>{
      const a=2*Math.PI*i/22;
      return circle(300+268*Math.cos(a),300+235*Math.sin(a),i%3===0?5:2.5,cream);
    })}
  </g>
  ${star(85,151,.87,lime)}${star(510,351,.75,cream)}${star(171,59,.41,pink)}
  <g class="bed">
    <path d="M85 419Q46 347 139 350Q264 312 427 340Q560 315 515 408Q584 482 468 478Q277 537 141 493Q22 505 85 419Z" fill="${blue}" stroke="${ink}" stroke-width="10"/>
    <g transform="rotate(-14 300 300)"><g class="sleeper">
      <rect x="165" y="78" width="278" height="399" rx="57"/>
      <rect x="154" y="66" width="277" height="396" rx="55" fill="${lime}" stroke="${ink}" stroke-width="10"/>
      <rect x="245" y="86" width="95" height="18" rx="10"/>
      <g class="sleepEyes" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round">
        <path d="M197 208q29 42 60 0M322 208q29 42 60 0"/>
      </g>
      ${circle(213,252,15,pink)}${circle(364,252,15,pink)}
      <ellipse class="snore" cx="289" cy="270" rx="14" ry="17"/>
    </g></g>
    <g class="blanket">
      <path d="M90 347Q119 307 238 332T475 316Q523 330 503 416Q499 540 316 532Q94 548 90 347Z" fill="${pink}" stroke="${ink}" stroke-width="10"/>
      <path d="M99 371Q128 331 238 356T497 340" fill="none" stroke="${ink}" stroke-width="8"/>
      ${star(187,428,.48,cream)}${star(289,474,.45,cream)}${star(396,423,.56,cream)}
    </g>
  </g>
  ${loop(3,i=>`<g transform="translate(${444+i*43} ${180-i*49})"><g class="zzz" style="--i:${i}">${label('Z',0,0,37+i*12,cream)}</g></g>`)}`;
}
