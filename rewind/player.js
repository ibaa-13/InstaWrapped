const player=$('#player');
const tracks=d.tracks||[];
const most=Math.max(0,...tracks.map(t=>t.count));

// The cover shares its music with the opening chapter. Keep the final
// chapter with the preceding pair so the credits never get a tiny cue.
function chapterMix(clips,chapters){
  if(!clips.length)return [];
  const schedule=[];
  const blocks=Math.max(1,Math.floor(chapters/2));
  while(schedule.length<blocks){
    const bag=clips.map((clip,i)=>({i,count:clip.count,tie:Math.random()}));
    bag.sort((a,b)=>b.count-a.count||a.tie-b.tie);
    if(bag.length>1&&bag[0].i===schedule.at(-1)){
      [bag[0],bag[1]]=[bag[1],bag[0]];
    }
    schedule.push(...bag.map(entry=>entry.i));
  }
  return Array.from({length:chapters+1},(_,i)=>
    schedule[Math.min(blocks-1,Math.floor(Math.max(0,i-1)/2))]);
}
const score=chapterMix(tracks,pages.length-1);
let current=score[0]??0, selected=tracks.length?'mix':'synth';
let localURL, enabled=false, touchedSound=false;
let audio=new Audio(), spare=new Audio(), generation=0, fadeFrame;
const names=tracks.map((t,i)=>'Clip '+(i+1)+' · '+t.dates.map(s=>date(s)).join(' / '));
function syncSoundtrack(chapter){
  if(selected!=='mix'||score[chapter]===current)return;
  current=score[chapter];
  if(enabled)sound(true);
  else report();
}
$('#explain').textContent=tracks.length
  ? 'Auto mix changes every two or three chapters, starting with your most repeated clips. Pick a date to loop that clip instead.'
  : 'Play the built-in beat or pick an audio file from this device.';
function options(){
  $('#tracks').replaceChildren();
  function item(id,text){
    const b=document.createElement('button');
    b.textContent=(selected===id?'●  ':'▷  ')+text;
    b.setAttribute('aria-pressed',String(selected===id));
    if(id===current && selected==='mix')b.setAttribute('aria-current','true');
    b.onclick=()=>choose(id);
    $('#tracks').append(b);
  }
  if(tracks.length)item('mix','Auto mix • '+tracks.length+' clips');
  names.forEach((name,i)=>item(i,name));
  if(localURL)item('file','Your local song');
  item('synth','Rewind • Original beat');
}
function report(){
  $('#sound span').textContent=enabled?'Sound on':'Sound off';
  $('#sound').setAttribute('aria-pressed',String(enabled));
  $('#status').textContent=enabled?'Playing • '+(selected==='synth'?'Rewind':selected==='file'?'Local song':names[current]):'Paused';
  $('#sound').title=$('#status').textContent;
}
function crossfade(next,previous){
  const start=performance.now(), volume=previous.volume;
  function tick(now){
    const phase=Math.min(1,Math.max(0,(now-start)/850))*Math.PI/2;
    previous.volume=volume*Math.cos(phase);
    next.volume=.58*Math.sin(phase);
    if(phase<Math.PI/2)fadeFrame=requestAnimationFrame(tick);
    else previous.pause();
  }
  fadeFrame=requestAnimationFrame(tick);
}

async function sound(on,reload=false){
  const request=++generation;
  enabled=on;
  cancelAnimationFrame(fadeFrame);
  spare.pause();
  if(beat){clearInterval(beat);beat=null}
  if(!on||selected==='synth')audio.pause();
  if(ctx&&!on)ctx.suspend();
  try{
    if(on && selected==='synth'){
      ctx??=new AudioContext();
      await ctx.resume();
      if(request!==generation)return;
      pulse();
      beat=setInterval(pulse,265);
    }else if(on){
      const key=selected==='file'?localURL:String(current);
      const switchClip=reload||audio.dataset.key!==key;
      const overlap=switchClip&&!audio.paused;
      const next=overlap?spare:audio;
      if(switchClip){
        next.src=selected==='file'?localURL:'data:audio/mpeg;base64,'+tracks[current].audio;
        next.dataset.key=key;
      }
      next.loop=true;
      next.volume=overlap?0:.58;
      if((!reduced||ctx)&&window.AudioContext){
        ctx??=new AudioContext();
        await ctx.resume();
        if(request!==generation)return;
      }
      await next.play();
      if(request!==generation)return;
      if(overlap){
        spare=audio;
        audio=next;
        crossfade(audio,spare);
      }
      if(ctx)reactiveSound(ctx,audio);
    }
    report();
  }catch(e){
    if(request!==generation)return;
    audio.pause();
    spare.pause();
    enabled=false;
    report();
    $('#status').textContent='Cannot play this audio. Choose another track.';
  }
}
function choose(id){
  touchedSound=true;
  selected=id;
  if(typeof id==='number')current=id;
  if(id==='mix')current=score[index];
  options();
  sound(true,id==='file');
}
$('#local').onchange=e=>{
  const file=e.target.files[0];
  if(!file)return;
  if(localURL)URL.revokeObjectURL(localURL);
  localURL=URL.createObjectURL(file);
  choose('file');
};
let resumeAfterMusic=false;
$('#music').onclick=()=>{
  resumeAfterMusic=playing;
  play(false);
  options();
  player.showModal();
};
player.onclose=()=>{
  if(resumeAfterMusic&&!document.hidden)play(true);
  resumeAfterMusic=false;
};
$('#sound').onclick=()=>{touchedSound=true;sound(!enabled)};
document.onvisibilitychange=()=>{if(document.hidden){play(false);sound(false)}};
