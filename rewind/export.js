// Draw a separate portrait composition. Keep buttons and browser chrome out.
async function storyPNG() {
  const chapter=index, page=pages[chapter], cover=chapter===0;
  const svg=$('.art svg').cloneNode(true);
  svg.style.removeProperty('transform');
  svg.setAttribute('xmlns','http://www.w3.org/2000/svg');
  svg.setAttribute('width','1200');
  svg.setAttribute('height','1200');
  svg.setAttribute('font-family','Arial, sans-serif');
  const image=new Image();
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(svg));
  const canvas=document.createElement('canvas');
  canvas.width=1080;
  canvas.height=1920;
  const c=canvas.getContext('2d');
  c.fillStyle=page.bg;
  c.fillRect(0,0,1080,1920);
  c.fillStyle=ink;
  c.textAlign='center';
  function text(value,y,size,weight=900){
    c.font=weight+' '+size+'px Arial, sans-serif';
    c.fillText(value,540,y,930);
  }
  function wrap(value,y,size,weight){
    c.font=weight+' '+size+'px Arial, sans-serif';
    let line='';
    for(const word of value.split(' ')){
      if(line&&c.measureText(line+' '+word).width>938){
        text(line,y,size,weight);
        line='';
        y+=size*1.07;
      }
      line+=(line?' ':'')+word;
    }
    if(line)text(line,y,size,weight);
    return y;
  }
  function finish(caption,night=false){
    c.fillStyle=night?cream:ink;
    text(caption,1655,29,700);
    text('MAKE YOUR OWN AT',1698,26,800);
    c.fillStyle=night?lime:ink;
    text(repository,1744,41,800);
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject()));
  }
  if(chapter===pages.length-1){
    c.fillStyle=lime;
    text('◀◀  InstaWrapped    /    '+year,166,40);
    text('THAT’S A WRAP',268,42,700);
    c.fillStyle=cream;
    text(page.line,402,110);
    c.fillStyle=pink;
    text(page.sub,509,88);
    await image.decode();
    c.drawImage(image,157,538,766,766);
    recap.forEach(([value,label],i)=>{
      const x=recap.length===1?540:297+(i%2)*486;
      const y=1395+Math.floor(i/2)*150;
      c.fillStyle=[lime,pink,blue,cream][i];c.font='900 92px Arial';c.fillText(value,x,y,450);
      c.fillStyle=cream;c.font='bold 32px Arial';c.fillText(label.toUpperCase(),x,y+44,450);
    });
    return finish(range([d.start,d.end]),true);
  }
  text('◀◀  InstaWrapped    /    '+year,166,40);
  text($('.kicker').textContent.toUpperCase(),248,33,700);
  let bottom;
  if(cover){
    if(d.wideRange)text('Includes records from earlier years',310,32,700);
    text(page.line,532,251);
    text(page.sub,637,55,700);
    bottom=658;
  }else{
    const value=index===quiz?$('h2').textContent:num(page.value);
    text(value,462,226);
    bottom=wrap($('main p').textContent,549,62,900);
    const caption=page.title==='On repeat'?'Matching clips from my stories, by genre and date.':$('main small').textContent;
    bottom=wrap(caption,bottom+66,39,500)+36;
  }
  if($('.choices')){text($('.choices').textContent,bottom+64,70);bottom+=84}
  await image.decode();
  const side=Math.min(1000,1625-bottom);
  c.drawImage(image,540-side/2,bottom+(1625-bottom-side)/2,side,side);
  return finish('INSTA WRAPPED     ✦     '+String(chapter+1).padStart(2,'0')+' / '+pages.length);
}

let noticeTimer;
function notify(message){
  clearTimeout(noticeTimer);
  $('#notice').textContent=message;
  noticeTimer=setTimeout(()=>$('#notice').textContent='',3400);
}
$('#save').onclick=async()=>{
  play(false);
  const name='rewind-'+year+'-'+String(index+1).padStart(2,'0')+'.png';
  $('#save').disabled=true;
  try{
    const blob=await storyPNG();
    const anchor=document.createElement('a');
    anchor.download=name;
    anchor.href=URL.createObjectURL(blob);
    anchor.click();
    setTimeout(()=>URL.revokeObjectURL(anchor.href),30000);
    notify('Story ready  •  1080 × 1920');
  }catch{
    notify('Could not save this frame. Try another browser.');
  }finally{
    $('#save').disabled=false;
  }
};
