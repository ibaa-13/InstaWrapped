const player=$('#player'), audio=new Audio();
const tracks=d.tracks||[];
const most=Math.max(0,...tracks.map(t=>t.count));
const winners=tracks.map((t,i)=>i).filter(i=>tracks[i].count===most);
let current=winners[Math.floor(Math.random()*winners.length)]??0;
let selected=tracks.length?current:'synth', localURL, enabled=false, touchedSound=false;
const names=tracks.map(t=>t.dates.map(s=>date(s).replace(/, [0-9]+$/,'')).join(' / '));
$('#explain').textContent=tracks.length
  ? 'Story dates identify each clip. Your most repeated audio loops by default. Ties are picked at random.'
  : 'Play the built-in beat or pick an audio file from this device.';
function options(){
  $('#tracks').replaceChildren();
  function item(id,text){
    const b=document.createElement('button');
    b.textContent=(selected===id?'●  ':'▷  ')+text;
    b.setAttribute('aria-pressed',String(selected===id));
    b.onclick=()=>choose(id);
    $('#tracks').append(b);
  }
  if(tracks.length)item('mix','Story mix • '+tracks.length+' clips');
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
async function sound(on,reload=false){
  enabled=on;
  audio.pause();
  if(beat){clearInterval(beat);beat=null}
  if(ctx&&!on)ctx.suspend();
  try{
    if(on && selected==='synth'){
      ctx??=new AudioContext();
      await ctx.resume();
      if(enabled&&selected==='synth'){pulse();beat=setInterval(pulse,265)}
    }else if(on){
      audio.volume=.58;
      audio.loop=selected!=='mix';
      if(reload||!audio.src)audio.src=selected==='file'?localURL:'data:audio/mpeg;base64,'+tracks[current].audio;
      if(!reduced && window.AudioContext){
        ctx??=new AudioContext();
        await ctx.resume();
      }
      await audio.play();
      if(ctx)reactiveSound(ctx,audio);
    }
    report();
  }catch(e){
    if(e.name==='AbortError')return;
    enabled=false;
    report();
    $('#status').textContent='Cannot play this audio. Choose another track.';
  }
}
function choose(id){
  touchedSound=true;
  selected=id;
  current=typeof id==='number'?id:0;
  options();
  sound(true,true);
}
audio.onended=()=>{
  if(selected==='mix'&&enabled){
    current=(current+1)%tracks.length;
    sound(true,true);
  }
};
$('#local').onchange=e=>{
  const file=e.target.files[0];
  if(!file)return;
  if(localURL)URL.revokeObjectURL(localURL);
  localURL=URL.createObjectURL(file);
  choose('file');
};
$('#music').onclick=()=>{play(false);options();player.showModal()};
$('#sound').onclick=()=>{touchedSound=true;sound(!enabled)};
document.onvisibilitychange=()=>{if(document.hidden){play(false);sound(false)}};
