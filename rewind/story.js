const $ = s => document.querySelector(s);
const d = JSON.parse($('#data').textContent);
const num = n => n.toLocaleString('en-US');
const date = s => new Date(s+'T12:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
const range = ([a,b]) => date(a)+(a===b?'':' – '+date(b));
const year = String(d.year);
const repository='github.com/ibaa-13/InstaWrapped';
const ink='#141313', pink='#ff79ba', lime='#d6fe46', cream='#fff9e9', blue='#95baff', orange='#ff6637';
const loop = (n,f) => Array.from({length:n},(_,i)=>f(i)).join('');
const circle = (x,y,r,c=ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const label = (s,x,y,size,c=ink) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="1000" letter-spacing="-.06em" text-anchor="middle" fill="${c}">${s}</text>`;
const star = (x,y,k,c=ink) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="bounce" fill="${c}" d="M0 -60 Q4 -4 52 0 Q4 4 0 60 Q-4 4 -52 0 Q-4 -4 0 -60"/></g>`;
function burst(r,n=18,ratio=.8,c=lime){
  return `<polygon fill="${c}" points="${loop(n*2,i=>{
    const a=i*Math.PI/n, k=i%2?r*ratio:r;
    return [300+k*Math.cos(a),300+k*Math.sin(a)]+' ';
  })}"/>`;
}
const face = `<g transform="rotate(-13 300 300)"><g class="blink">
  <ellipse cx="269" cy="273" rx="12" ry="32"/><ellipse cx="331" cy="273" rx="12" ry="32"/></g>
  <path d="M232 314 C250 398 350 398 368 314 M218 320 l27 -12 M354 308 l27 12" fill="none" stroke="${ink}" stroke-width="11" stroke-linecap="round"/></g>`;
function vinyl(){
  return ribbon(cream)+`${circle(300,300,246)}
    <g class="spin">${loop(18,i=>`<circle cx="300" cy="300" r="${132+i*6.3}" fill="none" stroke="${pink}" stroke-width="${i%5===0?2:1}" opacity=".52"/>`)}
    <path d="M67 300 A233 233 0 0 1 120 152L204 221 A125 125 0 0 0 175 300Z M533 300 A233 233 0 0 1 480 448L396 379 A125 125 0 0 0 425 300Z" fill="url(#shine)"/>
    ${loop(3,i=>`<path transform="rotate(${120*i} 300 300)" d="M300 62a238 238 0 0 1 55 6" stroke="${cream}" stroke-width="4" fill="none"/>`)}</g>
    ${circle(300,300,120,lime)}${face}
    <g transform="translate(465 127) rotate(13)"><g class="float"><rect x="-110" y="-52" width="220" height="104" rx="52" fill="${cream}" stroke="${ink}" stroke-width="5"/>${label(year,0,25,73)}</g></g>
    <path class="float" d="M47 434q-7 64 57 28t39 28t41 25t53 31" stroke="${lime}" stroke-width="24" fill="none" stroke-linecap="round"/>
    ${star(112,109,1.05,cream)}${star(53,163,.47)}${star(511,460,1.22,cream)}${star(564,409,.54)}`;
}
function flower(text,color){
  return `<g class="spin">${loop(12,i=>`<ellipse transform="rotate(${i*30} 300 300)" cx="300" cy="166" rx="67" ry="132" fill="${color}" stroke="${ink}" stroke-width="5"/>`)}</g>
    ${circle(300,300,146)}${text?label(text,300,329,84,cream):circle(300,300,139,lime)+face}`;
}
function sticker(text,color){
  return `<g class="spin">${burst(273,20,.84,ink)}</g><g transform="rotate(-12 300 300)">${label(text,300,335,Math.min(138,710/text.length),color)}</g>${star(79,122,.8,cream)}${star(510,466,1,cream)}`;
}
const heart = `<g class="heartbeat">${loop(7,i=>`<path style="animation-delay:${i*.1}s" transform="translate(300 300) scale(${1-i*.115}) translate(-300 -300)" d="M300 537 C-178 233 119 -62 300 151 C481 -62 778 233 300 537Z" fill="${i%2?ink:pink}"/>`)}</g>${star(53,348,.9,cream)}${star(524,96,1,cream)}`;
const pages=[];
function add(title,bg,accent,value,line,sub,art){
  pages.push({title,bg,accent,value,line,sub,art});
}
const noun=(n,word,plural=word+'s')=>n===1?word:plural;
add('Your year',pink,lime,null,'', '',vinyl());
const genre=d.genres[0];
add('Your story soundtrack',blue,lime,genre?genre[1]:'♫',
  genre?(genre[1]===1?'story':'stories')+' tagged '+escapeText(genre[0])+'.':'Pick your soundtrack.',
  d.tracks?.length?'Let the mix play or choose a clip to keep on repeat.':'Play the built-in beat or choose a song from your device.',
  cassette());
const musicRows=d.songs;
if(musicRows.length){
  const tie=musicRows.filter(row=>row[1]===musicRows[0][1]).length;
  add('Top story songs',blue,lime,musicRows[0][1]+'×',
    tie>1?`${tie} songs tied for first.`:'Your most frequent story song.',
    'Ranked by stories with an explicit track title.',
    podium(musicRows.slice(0,6),lime,true));
}
if(d.days) add('The streak',lime,pink,d.streak,d.streak===1?'day at a time.':'consecutive days with recorded actions.',
  d.posting?'You showed up. But how often did you actually post?':'Darker squares mean more actions. Orange marks your busiest day.',calendarArt(d.calendar));
if(d.posting){
  const [days,start,end]=d.posting;
  add('Your posting streak',orange,lime,days,days===1?'day in your longest posting run.':'days in a row with a story or post.',
    range([start,end])+'. '+(days===1?'A limited series. One episode, no cliffhanger.':days>6?'You had a longer run than some Netflix shows.':'A mini-series. Short, sweet and absolutely no filler.'),flame());
}
if(d.messages) add('In the DMs',blue,lime,d.messages,`${noun(d.messages,'message')} in ${num(d.threads)} ${noun(d.threads,'chat')}.`,
  (d.sent?`You sent ${num(d.sent)}. `:'')+'Ranked by sent + received, including groups.',
  podium(d.combined,lime));
if(d.sharedTo.length) add('Gossip & Meme Partners',lime,pink,d.sharedTo[0][1],
  noun(d.sharedTo[0][1],'share')+' sent to your #1.',
  d.sharedTo[0][1]===1?'The pilot episode of your meme exchange.':'Your most trusted distribution list. “Don’t send this to anyone” has entered the chat.',
  podium(d.sharedTo,pink));
if(d.laughs) add('The laugh track',orange,cream,d.laughs,noun(d.laughs,'message')+' with a “jaja” or “haha”.',
  `Your longest typed laugh ran to ${d.laughLength} letters. ${d.laughLength<8?'A polite little chuckle.':'A standing ovation from two keys.'}`,sticker('JAJA!',lime));
const quiz = d.emojis.length===3 && d.emojis[0][1]>d.emojis[1][1] ? pages.length : -1;
if(quiz>=0) add('Emoji pop quiz',cream,pink,'Guess!','Which emoji did you type most in DMs?',
  'Pick your tiny emotional support character.',sticker('?',pink));
function voiceLine(count){
  if(count===1)return 'A surprise guest appearance from your vocal cords.';
  if(count<5)return 'Your voice is a limited edition. The rest was subtitled.';
  if(count<30)return 'Every now and then, a story needed the original cast.';
  if(count<100)return 'You gave your friends a podcast. They never found the unsubscribe button.';
  return 'Your friends know the sound of your voice at 2× speed better than at 1×.';
}
if(d.voice) add('Mic check',pink,lime,d.voice,d.voice===1?'voice note sent.':'voice notes sent.',
  voiceLine(d.voice),microphone());
if(d.shares&&year!=='2026') add('The delivery service',pink,lime,d.shares,noun(d.shares,'share')+' sent in the DMs.',
  'Your love language is “this reminded me of you.”',
  `<g class="float">${loop(6,i=>`<path d="M45 222L555 66 351 542 254 316Z M254 316 555 66" transform="translate(${-i*8} ${i*11}) scale(.96)" stroke="${ink}" stroke-width="6" fill="${i===5?lime:cream}"/>`)}</g>${star(128,108,1)}${star(470,427,1,cream)}`);
if(d.shares&&year==='2026') add('The AI boom',blue,lime,'$0',
  'in venture funding.',
  d.shares<10?`You shared ${num(d.shares)} ${noun(d.shares,'post')} by DM. Your recommendation engine is still in private beta.`:
  `You made ${num(d.shares)} recommendations by DM. Silicon Valley calls that an AI startup. ${d.shares>=100?'Your friends call it “please, it’s 2 AM.”':'You call it sending memes.'}`,robot());
if(d.stories) add('The director’s cut',lime,blue,d.stories,noun(d.stories,'story','stories')+' published.',
  `You dropped ${d.storyPeak[1]} on ${date(d.storyPeak[0])}. ${d.posts?'Meanwhile, the grid got '+num(d.posts)+(d.posts===1?' post. ':' posts. '):''}Exclusively in cinemas for 24 hours.`,
  `<g class="float">${loop(5,i=>`<g transform="rotate(${i*9-22} 300 420)"><rect x="141" y="82" width="318" height="437" rx="46" stroke="${ink}" stroke-width="6" fill="${[pink,cream,orange,ink,blue][i]}"/>${i===4?circle(300,300,121,lime)+face+loop(8,j=>`<rect x="${168+j*34}" y="119" width="30" height="5" fill="white"/>`):''}</g>`)}</g>${star(523,378,1)}`);
if(d.likes+d.hearts) add('Heart department',cream,pink,d.likes+d.hearts,noun(d.likes+d.hearts,'heart')+' handed out.',
  `${[d.hearts&&num(d.hearts)+' story '+noun(d.hearts,'like'),d.likes&&num(d.likes)+' post '+noun(d.likes,'like')].filter(Boolean).join(' and ')}. ${d.comments?'You also left '+num(d.comments)+' '+noun(d.comments,'comment')+'. ':''}A very hands-on approach to emotional support.`,heart);
if(d.saves) add('For later',blue,lime,d.saves,noun(d.saves,'post')+' saved for later.',
  'Later is a magical place where you have unlimited free time and all the ingredients.',flower('SAVE',lime));
if(d.actions>=10){
  const hour=d.hours.indexOf(Math.max(...d.hours));
  add('Rush hour',orange,lime,(hour%12||12)+(hour<12?' AM':' PM'),d.hours.filter(n=>n===d.hours[hour]).length>1?'was one of your busiest hours.':'was your busiest hour.',
    `${num(d.hours[hour])} ${noun(d.hours[hour],'action')} in that hour. ${d.night===0?'Nothing between midnight and 5 AM. Your pillow won.':d.night<10?'Only '+num(d.night)+' between midnight and 5 AM. Sleep made the cut.':'You logged '+num(d.night)+' between midnight and 5 AM. Sleep sent a follow request.'}`,
    dial(d.hours,lime));
}
if(d.chatPeak && d.chatPeak[1]>=100) add('Inbox overload',pink,cream,d.chatPeak[1],`messages on ${date(d.chatPeak[0])}.`,
  'Sent and received in a single day. Somewhere, a group of three typing dots is asking for overtime.',chatArt());
if(d.night>=100 && d.night>=d.actions*.15) add('After hours',blue,lime,d.night,
  'actions between midnight and 5 AM.','You and the moon were running the night shift. One of you was getting paid in sunlight.',moon());
if(d.stories>30&&d.posts>0&&d.stories>d.posts*10) add('Your posting personality',orange,lime,'24h',
  'The Disappearing Act.',
  `${num(d.stories)} stories. ${num(d.posts)} grid ${d.posts===1?'post':'posts'}. You treat the feed like a museum and Stories like a group chat.`,trophy());
function highlights(data){
  const entries=[
    [data.messages,'message'],[data.stories,'story','stories'],
    [data.likes+data.hearts,'heart'],[data.streak,'day streak','day streak'],
    [data.saves,'saved post'],[data.voice,'voice note'],[data.shares,'share'],
    [data.comments,'comment'],[data.days,'active day'],[data.threads,'chat']
  ];
  return entries.filter(([n])=>n>0).slice(0,4).map(([n,label,plural])=>
    [num(n),noun(n,label,plural)]);
}
const recap=highlights(d);
add('The credits','#30218b',lime,null,'Stop doomscrolling.','Go get some rest.',sleepyPhone());

function finale(page){
  const sides=[0,1].map(side=>`<div class="recap side${side}">${recap.map(([value,name],i)=>
    i%2===side?`<div class="stat" style="--i:${i}"><strong>${value}</strong><span>${name}</span></div>`:'').join('')}</div>`);
  return `<article class="finale" data-bg="${page.bg}">${sides[0]}
    <div class="copy">
      <div class="kicker">That’s a wrap · ${year}</div>
      <h2>${page.line}</h2><p>${page.sub}</p>
    </div>
    <div class="art" aria-hidden="true"><svg viewBox="0 0 600 600" fill="${ink}">${page.art}</svg></div>
    ${sides[1]}<div class="finalActions">
      <button class="cta">Replay <b>↻</b></button>
      <a href="https://${repository}" target="_blank" rel="noopener noreferrer">${repository} ↗</a>
    </div></article>`;
}

const main=$('main'), menu=$('dialog'), auto=$('#auto');
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function setMotion(on){
  reduced=!on;
  document.body.classList.toggle('still',reduced);
  $('#motion').setAttribute('aria-pressed',String(on));
  $('#motion span').textContent=$('#motion').title=on?'Motion on':'Motion off';
  if(reduced)document.querySelectorAll('.outgoing,.curtain').forEach(el=>el.remove());
}
setMotion(!reduced);
$('#motion').onclick=()=>{
  setMotion(reduced);
  if(reduced)play(false);
  show(index);
};
let revealTimer;
let index=0, playing=false, timer, frame;
function play(enabled){
  clearTimeout(timer);
  clearTimeout(revealTimer);
  if(enabled && index===quiz)revealTimer=setTimeout(()=>answer(-1),4600);
  playing=enabled;
  auto.textContent=enabled?'Ⅱ':'▶';
  auto.setAttribute('aria-label',enabled?'Pause slideshow':'Play slideshow');
  const active=$('nav button[aria-current]');
  if(active)active.classList.toggle('timing',enabled);
  if(enabled) timer=setTimeout(()=>show(index+1),8500);
}
function answer(choice){
  if(index!==quiz||!$('.choices'))return;
  const [icon,total]=d.emojis[0];
  $('h2').textContent=num(total);
  $('p').textContent=(choice===0?'Nailed it! ':choice===-1?'':'Plot twist! ')+icon+' took the crown.';
  $('small').textContent='Your DM podium  •  '+d.emojis.map(([e,n])=>e+' '+num(n)).join('   /   ');
  $('.choices').remove();
  confetti($('.art'),pink);
  $('.art svg').innerHTML=sticker(icon,cream);
  if(playing){clearTimeout(timer);timer=setTimeout(()=>show(index+1),5000)}
}
function show(n){
  const previous=index;
  index=(n+pages.length)%pages.length;
  const p=pages[index], last=index===pages.length-1;
  play(playing&&!last&&index!==0);
  if(main.firstElementChild)syncSoundtrack(index);
  document.body.style.setProperty('--bg',p.bg);
  document.body.style.setProperty('--accent',p.accent);
  const old=main.querySelector("article");
  transition(old,n<previous,p.accent);
  document.body.classList.toggle("night",last);
  main.innerHTML=last?finale(p):`<article data-bg="${p.bg}"><div class="copy">
    <div class="kicker">${index?p.title:range([d.start,d.end])}</div>
    ${!index&&d.wideRange?'<div class="rangeWarning" role="status">Heads up! This recap includes older years.</div>':''}
    ${index?`<h2>${num(p.value)}</h2><p>${p.line}</p><small>${p.sub}</small>`:'<h1>Insta<br>Wrapped</h1>'}
    ${!index?`<button class="cta">${reduced?'Play with animations':'Play my year'} <b>→</b></button>`:''}</div>
    <div class="art" aria-hidden="true"><svg viewBox="0 0 600 600" fill="${ink}">
    <defs><linearGradient id="shine"><stop stop-color="white" stop-opacity=".24"/><stop offset="1" stop-color="white" stop-opacity=".03"/></linearGradient></defs>
    ${p.art}</svg></div></article>`;
  if(p.title==='Your story soundtrack'||p.title==='Top story songs'){
    const button=document.createElement('button');
    button.className='pick';
    button.textContent='♫  Choose music';
    button.onclick=()=>$('#music').click();
    $('.copy').append(button);
  }
  if(p.title==='In the DMs'&&d.sentTo.length)dmSwitch();
  if(index===quiz){
    const group=document.createElement('div');
    group.className='choices';
    [2,0,1].forEach(i=>{
      const b=document.createElement('button');
      b.textContent=d.emojis[i][0];
      b.onclick=()=>answer(i);
      group.append(b);
    });
    $('.copy').append(group);
  }
  if($('main .cta')) $('main .cta').onclick=()=>{
    if(!index && reduced)setMotion(true);
    if(!index && !touchedSound && tracks.length)sound(true,true);
    play(!reduced);show(1);
  };
  $('#prev').disabled=!index;
  $('#next').setAttribute('aria-label',last?'Back to cover':'Next chapter');
  $('#count').textContent=String(index+1).padStart(2,'0')+' / '+pages.length;
  for(const parent of [$('nav'),$('#list')]){
    [...parent.children].forEach((b,i)=>{
      b.classList.toggle('done',i<index);
      b.classList.toggle('timing',i===index&&playing);
      if(i===index)b.setAttribute('aria-current','step');
      else b.removeAttribute('aria-current');
    });
  }
  directScene(p,!old);
  stageScene(p,previous);
  if(main.dataset.sent!=='true')moveRanks(previous,index);
  main.dataset.sent='false';
  cancelAnimationFrame(frame);
  if(!reduced&&typeof p.value==='number'){
    const heading=$('h2'), start=performance.now()+360;
    function tick(t){
      const progress=Math.max(0,Math.min(1,(t-start)/1360));
      heading.textContent=num(Math.round(p.value*(1-(1-progress)**4)));
      if(progress<1)frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
}
function dmSwitch(){
  const controls=document.createElement('div');
  controls.className='dmSwitch';
  const bySent=document.createElement('button'), both=document.createElement('button');
  controls.append(both,bySent);
  both.textContent='All messages';
  bySent.textContent='Sent by you';
  function select(sent,refresh){
    bySent.setAttribute('aria-pressed',String(sent));
    both.setAttribute('aria-pressed',String(!sent));
    if(!refresh)return;
    play(false);
    cancelAnimationFrame(frame);
    $('main h2').textContent=num(d.messages);
    $('main small').textContent=sent?
      `You sent ${num(d.sent)} overall. Ranked by your sends in one-to-one chats.`:pages[index].sub;
    $('main .art svg').innerHTML=podium(sent?d.sentTo:d.combined,lime);
    main.dataset.sent=String(sent);
  }
  select(false,false);
  both.onclick=()=>select(false,true);
  bySent.onclick=()=>select(true,true);
  $('.copy').append(controls);
}
pages.forEach((p,i)=>{
  for(const parent of [$('nav'),$('#list')]){
    const b=document.createElement('button');
    if(parent.id)b.textContent=String(i+1).padStart(2,'0')+'  /  '+p.title;
    b.setAttribute('aria-label',p.title);
    b.onclick=()=>{menu.close();play(false);show(i)};
    parent.append(b);
  }
});
$('#menu').onclick=()=>{play(false);menu.showModal()};
$('#prev').onclick=()=>show(Math.max(0,index-1));
$('#next').onclick=()=>show(index+1);
auto.onclick=()=>{
  if(!index&&reduced)setMotion(true);
  if(!index&&!touchedSound&&tracks.length)sound(true,true);
  if(!index||index===pages.length-1){play(true);show(1)}
  else play(!playing);
};
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]'))return;
  if(e.key==='ArrowRight')$('#next').click();
  if(e.key==='ArrowLeft')$('#prev').click();
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();auto.click()}
});
let startX;
main.ontouchstart=e=>startX=e.touches[0].clientX;
main.ontouchend=e=>{
  const delta=e.changedTouches[0].clientX-startX;
  if(Math.abs(delta)>45)$(delta<0?'#next':'#prev').click();
};
let ctx,beat,step=0;
function pulse(){
  const t=ctx.currentTime;
  const chord=[[45,52,60,64],[41,48,57,60],[48,55,59,64],[43,50,59,62]][Math.floor(step/8)%4];
  function note(key,volume,length,wave){
    const source=ctx.createOscillator(),gain=ctx.createGain();
    source.type=wave;
    source.frequency.value=440*2**((key-69)/12);
    gain.gain.setValueAtTime(0,t);
    gain.gain.linearRampToValueAtTime(volume,t+.014);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    source.connect(gain).connect(ctx.destination);
    source.start(t);source.stop(t+length);
  }
  if(step%4===0||step%8===3)note(chord[0],.14,.52,'triangle');
  if(step%4===2)chord.slice(1).forEach(k=>note(k,.045,.48,'sine'));
  if(step%3)note(chord[[2,3,1,2,3][step%5]]+12,.032,.3,'sine');
  step++;
}
show(0);
attachTilt();
