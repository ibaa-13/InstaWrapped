// Optional integration test against a locally generated report.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');

(async () => {
  const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL});
  try {
    const page = await browser.newPage({reducedMotion:'reduce',hasTouch:true});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', req => {
      if (/^https?:/.test(req.url())) errors.push('External request');
    });
    await page.goto(pathToFileURL(path.resolve('output/index.html')).href);
    assert.equal(await page.locator('h1').textContent(),'Ready?');
    assert.equal(await page.locator('.brand').textContent(),'InstaWrapped');
    assert.equal(await page.locator('.brand').getAttribute('href'),'https://github.com/ibaa-13/InstaWrapped');
    assert.equal(await page.locator('#menu,#list').count(),0);
    assert.ok(await page.evaluate(()=>{
      const i=pages.findIndex(p=>p.title==='Gossip & Meme Partners');
      return i<0 || ['The AI boom','The delivery service'].includes(pages[i-1].title);
    }));
    for (const [width,height] of [[1100,680],[375,812],[320,568],[768,1024],[820,390],[1024,900]]) {
      await page.setViewportSize({width,height});
      const issues = await page.evaluate(() => {
        const failures = [];
        const box = selector => document.querySelector(selector).getBoundingClientRect();
        for (let i=0; i<pages.length; i++) {
          show(i);
          const copy = box('.copy'), art = box('.art');
          if(i===pages.length-1){
            const link=box('.finalActions a');
            if(link.left<0||link.right>innerWidth||link.bottom>box('footer').top)failures.push('repo');
          }
          if (copy.top < box('header').bottom-3 || copy.bottom > box('footer').top+3 ||
              (copy.bottom>art.top+15 && copy.right>art.left+60)) failures.push(i);
        }
        show(0);
        return failures;
      });
      assert.deepEqual(issues, [], 'Layout at '+width+'px: '+issues);
    }
    await page.setViewportSize({width:1100,height:680});

    async function preview(name) {
      if (!process.env.PREVIEW) return;
      await page.waitForTimeout(950);
      await page.screenshot({path:'output/'+name+'.png'});
    }

    const results=await page.evaluate(async()=>{
      const sizes=[];
      const proto=CanvasRenderingContext2D.prototype, original=proto.fillText;
      let credits=0;
      proto.fillText=function(value,x,y,...args){
        if(value==='github.com/ibaa-13/InstaWrapped'&&x===540&&y>1600&&y<1750)credits++;
        return original.call(this,value,x,y,...args);
      };
      for(let i=0;i<pages.length;i++){
        show(i);
        const handle=main.querySelector('.accountSticker text')?.textContent;
        const showHandle=d.username&&(i===0||i===pages.length-1);
        if(handle!==(showHandle?'@'+d.username:undefined))throw Error('Unexpected handle placement');
        const portrait=main.querySelector('image.portrait');
        const expected=!!d.portrait&&(i===0||i===pages.length-1);
        if(!!portrait!==expected)throw Error('Unexpected profile photo placement');
        const image=await createImageBitmap(await storyPNG());
        if(portrait){
          // Confirm the browser paints the nested raster when exporting the SVG.
          const canvas=document.createElement('canvas');
          canvas.width=1080;canvas.height=1920;
          const ctx=canvas.getContext('2d');
          ctx.drawImage(image,0,0);
          portrait.setAttribute('visibility','hidden');
          const blank=await createImageBitmap(await storyPNG());
          portrait.removeAttribute('visibility');
          credits--;
          ctx.globalCompositeOperation='difference';
          ctx.drawImage(blank,0,0);
          blank.close();
          const pixels=ctx.getImageData(0,0,1080,1920).data;
          let changed=0;
          for(let j=0;j<pixels.length;j+=4)if(pixels[j]+pixels[j+1]+pixels[j+2]>24)changed++;
          if(changed<5000)throw Error('Profile photo missing from PNG');
        }
        sizes.push([image.width,image.height]);
        image.close();
      }
      show(0);
      proto.fillText=original;
      if(credits!==pages.length)throw Error('Missing repository on a PNG');
      return sizes;
    });
    assert.ok(results.every(([w,h])=>w===1080&&h===1920));
    assert.equal(await page.evaluate(()=>reduced),true);
    if(await page.locator('nav [aria-label="On the map"]').count()){
      await page.click('nav [aria-label="On the map"]');
      await page.locator('main .pin').first().tap({force:true});
      assert.equal(await page.locator('main .locator').getAttribute('visibility'),'visible');
      await page.evaluate(()=>show(0));
    }
    const rush=page.locator('nav [aria-label="Rush hour"]');
    if(await rush.count()){
      await rush.click();
      await page.locator('main [data-hour="0"]').tap();
      assert.ok((await page.locator('main .hourReadout').textContent()).includes('00:00'));
      await page.locator('main .art').focus();
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.locator('main .art').getAttribute('aria-valuenow'),'23');
      await page.mouse.move(0,0);
      for(let h=0;h<24;h++){
        const box=await page.locator('main [data-hour="'+h+'"]').boundingBox();
        await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
        assert.ok(await page.evaluate(i=>{
          const text=main.querySelectorAll('.hourReadout text');
          return text[0]?.textContent.startsWith(String(i).padStart(2,'0')+':00') &&
            text[1]?.textContent===num(d.hours[i]);
        },h),'Hour '+h);
      }
      await preview('rush');
      await page.mouse.move(0,0);
      assert.equal(await page.locator('main .hourReadout text').count(),0);
      await page.evaluate(()=>show(0));
    }
    await page.click('main .cta');
    await page.waitForFunction(()=>!reduced&&playing&&main.getAnimations({subtree:true}).length>0);
    await page.waitForTimeout(1500);
    assert.equal(await page.locator('main .kicker').innerText().then(t=>t.toLowerCase()),'your story soundtrack');
    assert.equal(await page.locator('nav [aria-label="A short sample"]').count(),0);
    await page.click('main .pick');
    assert.ok(await page.evaluate(()=>player.open&&!playing));
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>playing);
    assert.ok(await page.evaluate(()=>document.querySelector('#stage').width>=innerWidth));
    await page.click('#motion');
    assert.ok(await page.evaluate(()=>reduced&&!playing));
    assert.ok(await page.evaluate(()=>voiceLine(3)!==voiceLine(150)));
    assert.equal(await page.evaluate(()=>pages.some(p=>p.title==='Your DM regulars')),false);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.reload();
    if(process.env.PREVIEW)await page.waitForTimeout(1800);
    await preview('cover');
    const saves=page.locator('nav [aria-label="For later"]');
    if(await saves.count()){
      await saves.click();
      assert.equal(await page.locator('main .fileDrop').count(),3);
      assert.ok(await page.evaluate(()=>main.querySelector('.minute').getAnimations().length));
      await page.waitForTimeout(1400);
      await preview('saves');
      await page.setViewportSize({width:375,height:812});
      await preview('saves-phone');
      await page.setViewportSize({width:1100,height:680});
      await page.evaluate(()=>show(0));
    }
    const mapButton=page.locator('nav [aria-label="On the map"]');
    if(await mapButton.count()){
      await mapButton.click();
      assert.ok(await page.evaluate(()=>{
        const path=main.querySelector('.hop');
        const coast=main.querySelector('.terrain path');
        const {points}=atlas([[0,179],[0,-179],[2,179]]);
        return path.getAnimations().length && coast.getTotalLength()>0 &&
          Math.abs(points[0][0]-points[1][0])<100 &&
          main.querySelectorAll('.pin').length===Math.min(14,d.places.areas.length);
      }));
      assert.equal(await page.locator('main .locator').count(),0);
      await page.waitForSelector('main .locator',{state:'attached'});
      await page.waitForTimeout(400);
      assert.ok(await page.evaluate(()=>{
        const arrivals=[...main.querySelectorAll('.arrival')];
        return arrivals.length===main.querySelectorAll('.pin').length &&
          +getComputedStyle(arrivals.at(-1)).opacity===1;
      }));
      const pin=page.locator('main .pin').first();
      const box=await pin.boundingBox();
      await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
      assert.ok(await page.evaluate(()=>main.querySelector('.selectedCity').textContent.includes(d.places.labels[0][0])));
      assert.equal(await page.locator('main .locator').getAttribute('visibility'),'visible');
      await page.mouse.move(0,0);
      assert.equal(await page.locator('main .locator').getAttribute('visibility'),'hidden');
      await page.locator('main .art').focus();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('ArrowDown');
      assert.ok(await page.evaluate(()=>main.querySelector('.selectedCity').textContent.includes(d.places.labels[1][0])));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(1100);
      await preview('map');
      await page.setViewportSize({width:375,height:812});
      await page.evaluate(()=>{
        const areas=[[40.7,-74],[35.7,139.7],[-33.9,151.2],[-33.9,18.4],[-34.6,-58.4],[64.1,-21.9]];
        const labels=[['New York','US'],['Tokyo','JP'],['Sydney','AU'],['Cape Town','ZA'],
          ['Buenos Aires','AR'],['Reykjavík','IS']];
        const {points}=atlas(areas);
        if(points.some(([x,y])=>Math.hypot(x-300,y-300)>196))throw Error('Clipped pin');
        main.querySelector('svg').innerHTML=mapArt({areas,labels});
        animateMap(main);
        const arrivals=[...main.querySelectorAll('.arrival')];
        for(let i=0;i<areas.length;i++){
          for(const a of main.getAnimations({subtree:true})){
            a.pause();
            a.currentTime=mapStart+i*hopTime+400;
          }
          const shown=arrivals.filter(n=>+getComputedStyle(n).opacity>.5);
          if(shown.length!==1||!shown[0].textContent.includes(labels[i][0]))throw Error('Wrong city');
        }
        cancelAnimationFrame(frame);
        main.querySelector('h2').textContent=String(areas.length);
        main.querySelector('p').textContent='places across 6 countries.';
        main.querySelector('small').textContent='6 geotagged uploads. Your camera roll needs a passport.';
      });
      await preview('world');
      await page.setViewportSize({width:1100,height:680});
      await page.evaluate(()=>show(0));
    }
    await page.click('main .cta');
    if(await page.evaluate(()=>tracks.length>0)){
      await page.waitForFunction(()=>audio.loop&&audio.currentTime>0&&tracks[current].count===most);
      if(await page.evaluate(()=>tracks.length>1 && pages.length>=5)){
        const first=await page.evaluate(()=>{play(false);show(2);return current});
        await page.evaluate(()=>show(3));
        await page.waitForFunction(()=>audio.dataset.key===String(score[3])&&audio.currentTime>0);
        assert.notEqual(await page.evaluate(()=>current),first);
        await page.waitForFunction(()=>spare.paused&&audio.volume>.57);
        await page.click('#music');
        await page.click('#tracks button:nth-child(2)');
        await page.keyboard.press('Escape');
        await page.evaluate(()=>show(1));
        await page.waitForFunction(()=>selected===0&&audio.dataset.key==='0'&&audio.loop);
        await page.evaluate(()=>show(3));
        assert.equal(await page.evaluate(()=>current),0);
        await page.click('#music');
        await page.click('#tracks button:first-child');
        await page.keyboard.press('Escape');
        await page.waitForFunction(()=>selected==='mix'&&current===score[index]&&audio.dataset.key===String(current));
        await page.click('#sound');
        await page.evaluate(()=>show(1));
        assert.ok(await page.evaluate(()=>!enabled&&audio.paused&&spare.paused&&current===score[1]));
        await page.click('#sound');
        await page.waitForFunction(()=>!audio.paused&&audio.dataset.key===String(score[1]));
      }
      await page.click('#sound');
    }
    await page.waitForTimeout(1800);
    await page.evaluate(()=>{play(false);show(0)});
    const rank=await page.evaluate(()=>pages.findIndex(p=>p.title==='In the DMs'));
    if(rank>=0){
      await page.evaluate(i=>show(i),rank);
      await page.waitForTimeout(840);
      if(await page.locator('.dmSwitch').count()){
        await page.click('.dmSwitch button:last-child');
        assert.equal(await page.locator('main .row').count(),await page.evaluate(()=>d.sentTo.length));
        await page.click('.dmSwitch button:first-child');
      }
      await page.click('#next');
      await page.waitForTimeout(1300);
      assert.equal(await page.locator('.outgoing').count(),0);
    }
    await page.evaluate(()=>{play(false);show(0)});
    await page.waitForTimeout(800);
    const download=page.waitForEvent('download');
    await page.click('#save');
    const file=await download;
    assert.ok(file.suggestedFilename().endsWith('.png'));
    if(process.env.PREVIEW)await file.saveAs('output/story.png');
    await page.click('#music');
    await page.click('#tracks button:first-child');
    await page.waitForFunction(()=>enabled&&(!tracks.length||audio.currentTime>0));
    if(await page.evaluate(()=>tracks.length>0)){
      await page.click('#tracks button:nth-child(2)');
      await page.waitForFunction(()=>audio.loop&&audio.currentTime>0);
    }
    await page.keyboard.press('Escape');
    await page.click('#sound');
    if(process.env.PREVIEW){
      for(const title of ['The streak','Mic check','The AI boom','Your story soundtrack','Your posting personality']){
        if(await page.evaluate(t=>pages.some(x=>x.title===t),title)){
          await page.evaluate(t=>show(pages.findIndex(x=>x.title===t)),title);
          await page.waitForTimeout(1000);
          await preview(title);
        }
      }
      await page.evaluate(()=>show(0));
    }
    await page.click('#sound');
    await page.click('#sound');
    await page.click('main .cta');
    await page.click('#auto');
    if (await page.locator('nav [aria-label="Emoji pop quiz"]').count()) {
      await page.click('nav [aria-label="Emoji pop quiz"]');
      await page.click('main .choices button:first-child');
      await preview('quiz');
      assert.equal(await page.locator('main .choices').count(),0);
    }
    await page.click('nav button:last-child');
    assert.equal(await page.locator('main .cta').innerText().then(t=>t.startsWith('Replay')),true);
    await page.waitForTimeout(2700);
    assert.equal(await page.locator('main .finalActions a').getAttribute('href'),'https://github.com/ibaa-13/InstaWrapped');
    assert.ok(await page.locator('main .stat').count()>0);
    assert.equal(await page.locator('main h2').textContent(),'Stop doomscrolling.');
    if(process.env.PREVIEW){
      await page.screenshot({path:'output/ending.png'});
      await page.setViewportSize({width:375,height:812});
      await page.screenshot({path:'output/phone.png'});
    }
    await page.click('main .cta');
    assert.equal(await page.evaluate(()=>index),1);
    assert.deepEqual(errors,[]);
    console.log('Browser checks passed');
  } finally {
    await browser.close();
  }
})();
