'use strict';
// ─────────────────────────────────────────────────────────────
// finds_spore.js — odd things to discover in Sporeham, Mushroom Hollow and High, High, High.
// None of it has to do with the story. See world/finds.js for how they work.
//   sp_chimes the mushroom piano (Sporeham)         sp_gary    a lost balloon (Sporeham, High, Sporeham again)
//   sp_stage  a stage in the woods (behind the Hollow) sp_scope   a periscope in the pond (the Hollow)
//   sp_limbo  a limbo contest (north of the pond)    sp_dancers five mushrooms that want to see your hat
//   sp_date   dinner for two under a lid (Le Sty)    sp_stare   a staring contest (Granny Oyster's)
//   sp_train  a toy train under the bed              sp_cloud   a cloud that looks like your best bug
//   sp_gnats  a happening over Sporeham              sp_drizzle a happening up in the clouds
// ─────────────────────────────────────────────────────────────
{
const num=k=>+G.flags[k]||0,PI=Math.PI;
/** A picture painted once: pic('id',w,h,p=>{…}) */
const pic=(k,w,h,f)=>pic[k]||(pic[k]=pxCanvas(w,h,f));
/** How far the player is from a spot in world pixels */
const far=(x,y)=>{const p=World.player;return p?Math.hypot(p.px+8-x,p.py+8-y):999;};
const lead=()=>G.party.find(b=>b.hp>0)||G.party[0];
const wears=h=>G.gear&&G.gear.hat===h;
/** The round cap of a mushroom with its gills showing underneath. cx,cy is the middle of the rim. */
const dome=(p,cx,cy,rx,ry,c,o={})=>{const r=ramp(c),g=ramp(o.gill||'#f0d8c0');
  p.ell(cx,cy+.6,rx-.6,Math.max(1.2,ry*.3),g[1]);p.ell(cx,cy+.2,rx-1.6,Math.max(1,ry*.2),g[2]);
  for(let y=-Math.ceil(ry);y<=1;y++)for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++){const a=x/(rx+.3),b=(y-1)/(ry+.8),q=a*a+b*b;if(q>1)continue;p.set(cx+x,cy+y,p._tone(r,clamp(-a*.34-b*.44+Math.sqrt(1-q)*.36+.12,0,.999),Math.round(cx+x),Math.round(cy+y),.35));}
  if(o.spots!==false){p.clip();for(const[a,b,s]of o.spots||[[-.5,-.45,.2],[.12,-.72,.18],[.56,-.34,.17],[-.06,-.24,.13]])p.ell(cx+a*rx,cy+b*ry,Math.max(.6,s*rx),Math.max(.5,s*rx*.7),'#fff6ea');p.unclip();}};
/** Tiny letters for signs, three wide */
const ABC={L:'#..#..#..#..###',O:'####.##.##.####',S:'####..###..####',T:'###.#..#..#..#.',F:'####..##.#..#..',U:'#.##.##.##.####',N:'####.##.##.##.#',D:'##.#.##.##.###.'};
const word=(p,x,y,s,c)=>{[...s].forEach((l,i)=>{const b=ABC[l]||'';for(let k=0;k<15;k++)if(b[k]==='#')p.set(x+i*4+k%3,y+(k/3|0),c);});};
/** A close look: the world goes dark, and a picture of w×h world pixels is held up in a gold frame. Returns its corner on the screen. */
const closeUp=(w,h,paint)=>{X.fillStyle='rgba(14,12,30,.74)';X.fillRect(0,0,GW,GH);const x=Math.round(GW/2-w),y=Math.round((GH-26)/2-h);
  cutRect(x-10,y-8,w*2+20,h*2+20,'rgba(8,6,20,.5)',8);cutRect(x-10,y-10,w*2+20,h*2+20,'#3a2430',7);cutRect(x-8,y-8,w*2+16,h*2+16,'#e8c070',6);cutRect(x-6,y-6,w*2+12,h*2+12,'#b88038',5);cutRect(x-3,y-3,w*2+6,h*2+6,'#4a2c30',2);
  X.save();X.beginPath();X.rect(x,y,w*2,h*2);X.clip();X.translate(x,y);X.scale(2,2);paint(X);X.restore();return[x,y];};
/** Any button or tap at all */
const anyKey=()=>!!(Input.tap||['a','b','up','down','left','right','start'].some(b=>Input.pressed(b)));

// ═════════ THE MUSHROOM PIANO ═════════ Sporeham, in front of Granny Oyster's
const CAPS=['#e0484c','#f08a3c','#f0c83c','#6cc04c','#38b8a4','#4c90e8','#9468e0','#e870b4'],NOTES=[0,2,4,5,7,9,11,12],SONG=[0,0,4,4,5,5,4];
const ding=(i,v=1)=>{const r=Math.pow(2,NOTES[i]/12);Sfx('ding',{r:.3337*r,v});Sfx('bounce',{r:.8+i*.1,v:.18*v});};
const PIANO={hit:Array(8).fill(-99),last:-1,fans:null,off:null,wild:false};
/** One singer, 40×66, feet at the bottom. sing: eyes shut, mouth open. Low notes are big. */
const singer=(i,sing)=>pic('singer'+i+sing,40,70,p=>{const k=i/7,rx=16.5-k*5,ry=13-k*3.4,h=46-k*20,b=67,w=6.4-k*1.6,S=ramp('#f0e0cc');
  p.gpoly([[20-w*.8,b-h],[20+w*.8,b-h],[20+w,b-6],[20+w*1.25,b],[20-w*1.25,b],[20-w,b-6]],[S[1],S[2],S[3],S[3],S[4]],{from:[20-w,0],to:[20+w*1.3,0]});p.ell(20,b-.5,w*1.3,1.6,S[2]);
  dome(p,20,b-h,rx,ry,CAPS[i]);p.ell(20,b-h+3.4,w*.8,1.2,S[1]);
  const y=b-h*.5+1,D='#3a2438';if(sing){for(const x of[17,22]){p.rect(x-1,y-1,3,1,D);p.set(x-1,y,D);p.set(x+1,y,D);}p.ell(20,y+5,2,2.4,'#8a2c40');p.rect(19,y+6,2,1,'#f07888');}else{for(const x of[17,22]){p.rect(x,y-2,1.6,3,D);p.set(x,y-2,'#fff');}p.rect(19,y+3,3,1,D);p.set(18,y+2,D);p.set(22,y+2,D);}
  p.set(15,y+2,'#f4a8a0');p.set(25,y+2,'#f4a8a0');p.outline();});
const LOG=(p,x0,x1,y,h)=>{const r=ramp('#8a5c3c'),m=ramp('#6cae58');for(let x=x0;x<=x1;x++)for(let j=0;j<h;j++){const v=1-j/h,n=vnoise(x/9,j/1.7,5);p.set(x,y+j,r[clamp(Math.floor(v*3.4+n*1.7-.2),0,4)]);}
  for(let x=x0+2;x<x1;x+=1)if(vnoise(x/6,3,8)>.52)for(let j=0;j<1+vnoise(x/3,9,2)*h*.22;j++)p.set(x,y+j,m[j?2:3]);
  p.ell(x1,y+h/2-.5,h*.3,h/2,r[1]);p.ell(x1,y+h/2-.5,h*.24,h/2-1.2,'#e0b888');p.ring(x1,y+h/2-.5,h*.15,h*.3,'#b88858');p.set(x1,y+h/2-1,'#a87048');};
defObj('fi_sp_piano',{w:3,h:1,size:[60,34],art(){},label:'Tap',draw(g,x,y,t){
  // now and then a drop of dew falls on one of them, and it rings
  const T0=230,n=Math.floor(t/T0),k=t%T0,w=[0,4,7,2,5,3,6,1][n%8],d=far(x+24,y-8);if(k===34&&PIANO.last!==n){PIANO.last=n;PIANO.hit[w]=t;if(d<104&&!Script.running&&!Dialog.active){ding(w,.5*(1-d/120));World.burst(PIANO.x[w]+x-6,y-24,'note',1,{c:CAPS[w],v:.5,g:-.01,life:46});}}
  g.drawImage(pic('pianolog',62,16,p=>{LOG(p,3,55,2,10);p.outline();p.behind=true;p.ell(30,13,29,2.4,'#1c164058');p.behind=false;}),x-7,y-13);
  for(let i=0;i<8;i++){const im=pic('pianocap'+i,14,24,p=>{const q=i/7,rx=5.4-q*1.6,h=14-q*6;p.rect(6,22-h,3-(q>.5),h,'#e8d8c4');p.rect(6,22-h,1,h,'#fff6ea');dome(p,7,22-h,rx,rx*.86,CAPS[i],{spots:[[-.35,-.5,.2],[.4,-.35,.16]]});p.outline();}),a=t-PIANO.hit[i],s=a>=0&&a<26?Math.sin(a*.6)*(1-a/26)*.32:Math.sin(t*.05+i)*.02;g.drawImage(im,x-6+PIANO.x[i]-7*(1+s),y-11-24*(1-s)+2,14*(1+s),24*(1-s));}
  // whoever came to listen is still standing there when you look up, looking the other way
  if(PIANO.fans!==null){const u=PIANO.off===null?0:t-PIANO.off;if(u>150||t<PIANO.fans)PIANO.fans=PIANO.off=null;else[[-14,-1,'slug'],[-31,4,'cricket'],[-47,-2,'fungus'],[-25,-13,'millipede']].forEach(([a,b,id],i)=>{const s=-1,h=PIANO.wild&&u===0?Math.abs(Math.sin(t*.14+i))*5:u>0?Math.abs(Math.sin(t*.25+i))*2:0;g.globalAlpha=clamp((150-u)/40,0,1);g.drawImage(BugArt.mini(id,s<0?'left':'right',(t>>4)+i&1),Math.round(x+a+s*u*.35),Math.round(y+b-15-h));g.globalAlpha=1;});}
  if(k<34){g.fillStyle='#c8f0ff';g.fillRect(x-6+PIANO.x[w],y-70+k*k*.045,1,3);}}});
PIANO.x=[5,13,20,27,34,40,46,51];
const NIGHT=()=>pic('pianonight',240,216,p=>{const C=['#2a2458','#342a6a','#46307a','#5e3a88','#804894','#a85c9c','#d07ca0'];
  for(let y=0;y<216;y++)for(let x=0;x<240;x++){const v=clamp(y/172,0,.999)*7+(BAYER[((y&3)<<2)|(x&3)]-.5)*.9;p.set(x,y,C[clamp(Math.floor(v),0,6)]);}
  p.ball(206,36,13,13,'#f4e8b8',{amb:.45});p.ell(201,33,12,12,C[1]);
  for(const[x,b,s,c]of[[16,176,30,'#4c3474'],[222,180,36,'#4c3474'],[62,170,20,'#6a3e80'],[180,168,18,'#6a3e80'],[122,166,14,'#7c4688']]){p.rect(x-s*.2,b-s*2,s*.4,s*2,c);for(let y=0;y<s*.8;y++){const w=Math.sqrt(1-(y/(s*.8))**2)*s;p.rect(x-w,b-s*2-y,w*2,1,c);}p.ell(x,b-s*2,s,s*.16,mixHex(c,'#000000',.18));}
  for(let y=160;y<216;y++)for(let x=0;x<240;x++){const e=163+Math.sin(x*.05)*3+vnoise(x/5,1,4)*4;if(y<e)continue;p.set(x,y,y<e+2?'#5c8c74':vnoise(x/7,y/4,6)>.62?'#325a5c':'#2a4c54');}
  LOG(p,-6,226,146,34);for(const[x,s]of[[14,5],[230,6],[196,3.6]]){p.rect(x-1,206-s*2,2,s*2,'#e0d0d8');dome(p,x,206-s*2,s,s*.8,'#58b0b8');}});
/** Which key a finger just touched (Input.tap only comes when it is lifted, too late for music). Sliding on to the next key counts, and so does a second finger. at(p): the key under that spot, or null. */
const keyed=(o,at)=>{const h=Input.hold,q=Input.tap,c=h&&!h.back?at(h):null,old=o._c,had=o._h;o._c=c;o._h=!!h;if(q&&q.y<GH-30)Input.tap=null;return old===undefined?null:c!==null?(c===old?null:c):q&&!h&&!had?at(q):null;};
Scenes.register('fi_sp_piano',{modal:true,
  enter(){this.sel=0;this.hit=Array(8).fill(-99);this.ps=[];this.n=0;this.at=0;this.won=0;this.crowd=[lead()&&lead().id||'slug','cricket','slug','fungus','millipede','mayfly','carrion'];},
  play(i){this.sel=i;this.hit[i]=this.t;this.n++;ding(i);const x=17+i*28;for(let k=0;k<3;k++)this.ps.push({x:x+rnd(-8,8),y:92+i*3,vx:rnd(-.3,.3),vy:-.5-rnd(.5),t:0,c:CAPS[i],k:k?'dot':'note'});
    this.at=SONG[this.at]===i?this.at+1:i===SONG[0]?(this.at===2?2:1):0;
    if(this.at===SONG.length){this.at=0;this.done=true;this.won=this.t;Sfx('applause');for(let k=0;k<40;k++)this.ps.push({x:rnd(240),y:rnd(-60,-4),vx:rnd(-.2,.2),vy:rnd(.5,1.2),t:-20,c:pick(CAPS),k:'conf',life:200});}},
  update(){World.t++;for(const q of this.ps){q.t++;q.x+=q.vx+(q.k==='conf'?Math.sin(q.t*.1)*.3:0);q.y+=q.vy;}this.ps=this.ps.filter(q=>q.t<(q.life||50));
    if(Test.fast){if(this.t===3){SONG.forEach(i=>this.play(i));}if(this.t>5)Scenes.pop({n:this.n,done:this.done});return;}
    if(Input.pressed('b')){Sfx('back');Scenes.pop({n:this.n,done:this.done});return;}
    if(Input.repeat('left')){this.sel=(this.sel+7)%8;Sfx('select');}if(Input.repeat('right')){this.sel=(this.sel+1)%8;Sfx('select');}
    if(Input.pressed('a'))this.play(this.sel);const i=keyed(this,p=>p.y>90&&p.y<390?clamp(Math.floor((p.x-6)/56),0,7):null);if(i!==null)this.play(i);},
  draw(){const t=this.t;X.save();X.scale(2,2);X.drawImage(NIGHT(),0,0);
    for(let i=0;i<34;i++){const x=hash2(i,3)*240,y=hash2(i,8)*96,b=Math.sin(t*.05+i*2),w=this.won&&t-this.won<240;X.globalAlpha=w?1:.35+b*.3;X.fillStyle=w?CAPS[(i+(t>>3))%8]:'#fff8e0';X.fillRect(x|0,y|0,1,1);if(w||b>.86){X.fillRect((x|0)-1,y|0,3,1);X.fillRect(x|0,(y|0)-1,1,3);}}X.globalAlpha=1;
    // the song sheet, on two strings
    const sw=Math.sin(t*.03)*1;X.fillStyle='#d8c8b8';X.fillRect(66,0,1,14);X.fillRect(154,0,1,14);X.drawImage(pic('sheetm',100,24,p=>{p.rect(1,1,98,22,'#f8ecd0');p.rect(1,20,98,3,'#e0cca8');for(const y of[6,10,14,18])p.rect(6,y,88,1,'#d8c4a0');for(const x of[6,93])p.ell(x,3,1,1,'#b84848');p.outline();}),60,Math.round(12+sw));
    SONG.forEach((n,i)=>{const x=71+i*13,y=Math.round(12+sw)+17-n*1.7,on=i<this.at||this.won&&t-this.won<240;X.fillStyle='#3a2438';X.fillRect(x-3,y-2,7,5);X.fillRect(x-2,y-3,5,7);X.fillRect(x+3,y-9,1,8);X.fillStyle=CAPS[n];X.fillRect(x-2,y-2,5,5);if(on){X.fillStyle='#fff';X.fillRect(x-1,y-1,3,3);}});
    for(let i=0;i<8;i++){const a=t-this.hit[i],s=a>=0&&a<30?Math.sin(a*.55)*(1-a/30)*.26:Math.sin(t*.045+i*.8)*.012,im=singer(i,a>=0&&a<24?1:0),x=17+i*28;if(a>=0&&a<24){X.globalAlpha=(1-a/24)*.5;X.fillStyle=CAPS[i];X.beginPath();X.arc(x+3,110+i*3,20+a*.5,0,7);X.fill();X.globalAlpha=1;}
      const w=40*(1+s),h=70*(1-s);X.drawImage(im,x+3-w/2,153-h,w,h);if(i===this.sel&&!(Input.mode==='touch'&&Touch.on)){const y=78+i*5.4+Math.sin(t*.14)*2;X.fillStyle='#1c2030';X.fillRect(x-2,y-1,11,6);X.fillRect(x,y+5,7,2);X.fillRect(x+2,y+7,3,2);X.fillStyle='#f8d048';X.fillRect(x-1,y,9,4);X.fillRect(x+1,y+4,5,2);X.fillRect(x+3,y+6,1,2);}}
    // whoever comes to listen
    this.crowd.forEach((id,i)=>{const k=ease.out((this.n-i*4+(i?0:6))/6),b=Math.max(0,Math.sin((t-Math.max(...this.hit))*.5+i))*(t-Math.max(...this.hit)<20?3:0)+(this.won&&t-this.won<240?Math.abs(Math.sin(t*.16+i))*6:0);if(k<=0)return;const L=[120,92,150,62,180,34,208];X.drawImage(BugArt.mini(id,L[i]<120?'right':'left',(t>>4)+i&1),L[i]-8,Math.round(204-26+26*(1-k)-b)+6,16,16);});
    for(const q of this.ps){if(q.t<0)continue;X.globalAlpha=clamp(2-q.t/(q.life||50)*2,0,1);X.fillStyle=q.c;const x=Math.round(q.x),y=Math.round(q.y);if(q.k==='note'){X.fillRect(x,y-6,1,7);X.fillRect(x-3,y,4,3);X.fillRect(x+1,y-6,3,2);}else X.fillRect(x,y,2,q.k==='conf'&&(q.t>>3)&1?1:2);}
    X.globalAlpha=1;X.restore();const touch=Input.mode==='touch';UI.footer(touch?[['b','Done']]:[['a','Play'],['b','Done']]);T(touch?'Tap the mushrooms':'Left, right: pick one',GW-12,GH-7,20,'#d8dcec','right');}});
const PIANOTALK=async s=>{if(!foundIt('sp_chimes'))await s.read('Eight mushrooms on a log, big to small. A drop of water hits one. *Ding.*');const r=await s.scene('fi_sp_piano')||{};if(!r.n)return;PIANO.fans=World.t;PIANO.off=null;PIANO.wild=!!r.done;
  if(r.done&&!flag('fi_sp_song')){setFlag('fi_sp_song');await s.read(['You played the whole song! The bugs go crazy.','Somebody throws money. It hits you in the head.']);await s.money(120);}
  else if(!foundIt('sp_chimes'))await s.read('You look up. There is a crowd. They all act like they were just walking by.');
  PIANO.off=World.t;await s.found('sp_chimes');};
extendMap('sporeham',{objects:[['fi_sp_piano',15,10,{talk:PIANOTALK}]]});
defFind('sp_chimes',{map:'sporeham',at:[15,10],flags:{c3_done:1},name:'THE MUSHROOM PIANO',note:'Eight mushrooms on a log, and every one of them is a note. You gave a small concert, and bugs came.',
  pic:()=>pic('picpiano',30,30,p=>{p.rect(0,0,30,30,'#46307a');p.rect(0,24,30,6,'#8a5c3c');p.rect(0,24,30,1,'#c89868');[[7,0,7,5.4,13],[16,3,5.4,4.4,10],[24,5,4.2,3.6,7]].forEach(([x,c,rx,ry,h])=>{p.rect(x-1,24-h,3,h,'#f0e0cc');dome(p,x,24-h,rx,ry,CAPS[c]);});p.outline();})});

// ═════════ GARY ═════════ a tale in three places: a string with nothing on it at the lookout, a balloon up in the sky, and the lookout again
const BALLOON=()=>pic('gary',24,28,p=>{p.ball(11.5,11,9.6,10.4,'#e83c50',{dither:.4});p.clip();p.ell(7,6,2,2.8,'#ff9aa0');p.set(6,5,'#fff');p.set(7,4,'#fff');p.unclip();p.poly([[9.5,25],[11.5,21],[14,25]],'#a82440');const D='#4a1428';for(const x of[8,14]){p.rect(x,9,2,3,D);p.set(x,9,'#fff');}p.path([[7,15],[9,17],[12,18],[15,17],[17,15]],D);p.outline();});
/** Him on his string. x,y is where the string is tied. */
const drawGary=(g,x,y,t,len=26,k=1,lean=0)=>{const w=Math.sin(t*.035)*3+lean,b=Math.sin(t*.05)*1.5,top=y-len+b;g.fillStyle='#f4ecd8';for(let i=0;i<=len;i++){const u=i/len;g.fillRect(Math.round(x+w*u+Math.sin(u*5+t*.04)*1.4*u*(1-u)*3),Math.round(y-i+b*u),1,1);}
  const im=BALLOON();g.save();g.translate(Math.round(x+w),Math.round(top));g.rotate(w*.02);g.drawImage(im,Math.round(-12*k),Math.round(-26*k),24*k,28*k);g.restore();};
const GARY={puff:null};
/** What Nibs ties him to in the end. Before that there is only her, holding one end of a string. */
defObj('fi_sp_post',{w:1,h:1,size:[16,24],solid:false,art(){},draw(g,x,y,t){const home=flag('fi_sp_gary')===2;
  if(home){g.drawImage(pic('garypost',20,24,p=>{p.limb([[9,21],[9.4,12],[9,5]],3,2.6,'#9a6844');p.ell(9,4.6,3,1.4,'#e0b888');p.outline();p.behind=true;p.ell(10,21.6,7,1.8,'#1c164050');p.behind=false;}),x-1,y-24);drawGary(g,x+8,y-13,t,24,1,3);g.fillStyle='#fff';for(let i=0;i<4;i++)g.fillRect(x+5,y-15+i*2,6,1);return;}
  if(GARY.puff!==null){drawGary(g,x+14,y-8,t,24,clamp(GARY.puff,.12,1),-2);return;}
  // a string, held up very straight, with nothing on it
  const w=Math.sin(t*.05)*2;g.fillStyle='#fff8e4';for(let i=0;i<=30;i++){const u=i/30;g.fillRect(Math.round(x+18+w*u*u+Math.sin(u*6+t*.06)*1.6*u),y-9-i,1,1);}g.fillRect(Math.round(x+17+w+Math.sin(6+t*.06)*1.6),y-41,3,1);}});
defObj('fi_sp_gary',{w:1,h:1,size:[24,40],art(){},label:'Look',draw(g,x,y,t){drawGary(g,x+9,y-5,t,24,1,5);g.fillStyle='#f4ecd8';g.fillRect(x+7,y-6,5,1);g.fillStyle='#f8d048';g.fillRect(x+5,y-9,4,4);g.fillStyle='#a87820';g.fillRect(x+5,y-6,4,1);}});
const garyUp=async s=>{await s.read(['A red *balloon.* His string is caught on the edge of the cloud, and somebody drew a face on him.','There is a tag on the string. It says *GARY.*']);
  if(await s.choose(null,'He looks like he has been up here for a while.',['Take him down','Leave him'],{cancel:1})!==0){await s.read('Gary keeps smiling. It is the only face he has.');return;}
  setFlag('fi_sp_gary',1);s.refresh();s.sfx('squeak');s.burst([44,48],'puff',4);await s.wait(20);await s.read('*Pffffffffft.* You let the air out, fold Gary up, and put him in your pocket. He is still smiling.');};
const garyKid=async s=>{const k=num('fi_sp_gary');if(k===2){await s.say('sp_nibs',pick(["He says he's sorry. He *always* says that.",'He is grounded until *Friday.*']));return;}
  if(!k){const met=flag('fi_sp_nibs');setFlag('fi_sp_nibs');if(!met){await s.read('She is holding a string. There is *nothing* on the other end.');await s.say('sp_nibs',["Hi! I'm walking *Gary.*",'He is a balloon. He went to look at something. He will be *right back.*']);}else{await s.emote('sp_nibs','...',50);await s.say('sp_nibs','*Any minute* now.');}return;}
  await s.say('sp_nibs',['He will be *right*...','What is that in your pocket? Is that *GARY?!*']);await s.jump('sp_nibs',2.6);
  GARY.puff=.12;for(let i=1;i<=5;i++){s.sfx(i%2?'whoosh':'squeak',{v:.6});const a=GARY.puff,b=i/5;for(let k=1;k<=12;k++){GARY.puff=lerp(a,b,ease.out(k/12));await s.wait(1);}await s.wait(8);}
  s.burst([49,8],'heart',8);s.sfx('heart');await s.wait(30);await s.say('sp_nibs',['You went *UP,* Gary. We talked about UP.','You are *grounded.*']);setFlag('fi_sp_gary',2);GARY.puff=null;s.refresh();s.sfx('squeak');s.burst([48,8],'dust',4);await s.wait(16);await s.read('She ties him to a stick. Then she ties him to it four more times.');
  await s.say('sp_nibs','Thank you for bringing him home. You can have my *second* best rock.');await s.give('shinyrock',1);await s.found('sp_gary');};
extendMap('sporeham',{objects:[['fi_sp_post',48,9,{}]],npcs:[{id:'sp_nibs',name:'NIBS',sprite:'mini:ladylarva',x:49,y:9,dir:'left',if:()=>!c3Night(),talk:garyKid}]});
extendMap('high',{objects:[['fi_sp_gary',44,49,{if:'!fi_sp_gary',talk:garyUp}]]});
defFind('sp_gary',{map:'sporeham',at:[49,9],flags:{c3_done:1,c4_done:1},name:'GARY',note:'Gary is a balloon. He went up, because he is a balloon. You found him in the sky and brought him home. Now he is grounded until Friday.',
  pic:()=>pic('picgary',32,32,p=>{p.rect(0,0,32,32,'#a8dcf8');p.ell(6,27,8,4,'#fff');p.ell(15,30,9,4,'#fff');p.ball(17,13,9.6,10.4,'#e83c50',{dither:.4});p.ell(13,8,2,2.8,'#ff9aa0');p.poly([[15,27],[17,23],[20,27]],'#a82440');for(const x of[14,20]){p.rect(x,11,2,3,'#4a1428');p.set(x,11,'#fff');}p.path([[13,17],[15,19],[18,20],[21,19],[23,17]],'#4a1428');}),
  tryIt:async()=>{Test.picks=[0];World.load('high',43,49,'right');await Test.run(2,false);World.interact();await Test.settle();World.load('sporeham',49,10,'up');await Test.run(2,false);World.interact();}});

// ═════════ THE LITTLE STAGE ═════════ through a gap in the trees, top left of the Hollow
const LAMP=[9*16+8,9*16+2],SHOW={open:0,me:false,with:null,act:null,t0:0,clap:0,x:0};
{const m=MAPS.hollow;m.auto=m.auto.filter(o=>!(o[1]===7&&o[2]===16));}
/** The gap: dark, with a light moving about somewhere behind it */
defObj('fi_sp_gap',{w:1,h:1,solid:false,size:[34,40],art(){},light:{x:8,y:-12,r:34,c:'#ffc870',a:.9,flicker:true},draw(g,x,y,t){
  g.drawImage(pic('gap',36,44,p=>{const S=ramp('#cbbcd8');p.poly([[7,42],[8,20],[12,10],[18,7],[25,10],[29,20],[30,42]],'#1c1636');p.poly([[11,42],[12,24],[18,14],[24,24],[26,42]],'#2c2048');
    p.limb([[9,42],[8,28],[11,14]],3.6,2.4,S);p.limb([[28,42],[30,27],[26,13]],3.8,2.4,S);dome(p,9,13,10,8,'#7c78c4',{gill:'#58b8b0'});dome(p,28,12,9,7,'#4a8c94',{gill:'#58b8b0'});p.outline();}),x-10,y-43);
  const k=.6+Math.sin(t*.13)*.14+Math.sin(t*.31)*.1,a=Math.sin(t*.021)*2.4;// a small light, far back between the trunks, and what it throws on the ground
  for(const[r,q,c]of[[9,.16,'#ff9040'],[6.4,.24,'#ff9c48'],[4,.42,'#ffb860'],[2.2,.8,'#ffdc88'],[1.1,1,'#fff8e0']]){g.globalAlpha=q*k;g.fillStyle=c;for(let j=-Math.ceil(r);j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j))*.8);if(w>0)g.fillRect(Math.round(x+8+a-w),Math.round(y-15+j),w*2+1,1);}}
  g.globalAlpha=k*.3;g.fillStyle='#ffb860';for(let j=0;j<9;j++)g.fillRect(Math.round(x+8+a*.4-3-j*.7),y-5+j,Math.round(7+j*1.4),1);g.globalAlpha=1;}});
const CLOTH=['#5c1234','#84203c','#b03048','#d04c54','#f07c70'];
/** Half a curtain, w wide. The folds get tighter the further it is pulled back. */
const drape=w=>pic('drape'+w,42,54,p=>{for(let x=0;x<w;x++){const f=Math.sin(x/w*21+.6),e=47+Math.round(f*1.2);for(let y=0;y<e;y++)p.set(x,y,CLOTH[clamp(Math.floor((.52+f*.36-(y<7?.16:0)+(BAYER[((y&3)<<2)|(x&3)]-.5)*.12)*5),0,4)]);p.set(x,e,f>0?'#fff0a8':'#f0b848');p.set(x,e+1,'#b87828');}});
/** What is painted on the wall behind you: a moon on a string, stars, and hills cut out of cardboard */
const SCENERY=()=>pic('scenery',80,56,p=>{for(let y=0;y<56;y++)for(let x=0;x<80;x++)p.set(x,y,['#28306c','#34408c','#4456a8','#6478c4'][clamp(Math.floor(y/15+(BAYER[((y&3)<<2)|(x&3)]-.5)*.9),0,3)]);
  for(const[x,y]of[[8,10],[22,17],[30,7],[42,14],[70,24],[12,26],[52,8]]){p.rect(x,y,1,1,'#fff8c0');p.set(x-1,y,'#c8d0f0');p.set(x+1,y,'#c8d0f0');p.set(x,y-1,'#c8d0f0');p.set(x,y+1,'#c8d0f0');}
  p.rect(62,0,1,9,'#c8b088');p.ball(62,16,7.6,7.6,'#f4cc50');p.ell(65,14,5,5.6,null);for(let y=8;y<22;y++)for(let x=60;x<72;x++)if(!p.get(x,y))p.set(x,y,['#28306c','#34408c'][y>13?1:0]);p.set(57,15,'#8a5820');p.path([[57,19],[59,20],[60,19]],'#8a5820');
  p.ell(18,54,26,17,'#1c5460');p.ell(18,55,25,16,'#2c7c74');p.ell(16,56,20,12,'#409c80');p.ell(62,56,30,15,'#1c5460');p.ell(62,57,29,14,'#38907c');p.ell(60,58,22,10,'#54b088');for(const x of[6,30,50,72])p.rect(x,44,3,2,'#e8d8a8');});
defObj('fi_sp_stage',{w:5,h:1,size:[104,74],art(){},label:'Go up',light:{x:40,y:-30,r:80,c:'#ffe0a0',a:1},draw(g,x,y,t){const ox=x-12,oy=y-76,by=oy+66;
  g.drawImage(SCENERY(),ox+12,oy+14);
  g.drawImage(pic('boards',84,14,p=>{for(let i=0;i<7;i++){p.poly([[42+(i-3.5)*10.6,0],[42+(i-2.5)*10.6-1,0],[42+(i-2.5)*12-1,12],[42+(i-3.5)*12,12]],i&1?'#c48850':'#b07440');p.line(42+(i-3.5)*10.6,0,42+(i-3.5)*12,12,'#8a5430');}p.rect(4,0,76,1,'#8a5430');}),ox+10,oy+59);
  if(SHOW.me){const a=t-SHOW.t0,dance=SHOW.act==='dance',X=ox+52+Math.round(SHOW.x),j=dance?Math.abs(Math.sin(a*.18))*5:SHOW.act==='sing'?Math.abs(Math.sin(a*.09))*1.6:0;
    if(SHOW.with){const b=SHOW.with,k=clamp((a-44)/40,0,1),bx=ox+52+lerp(48,17,k),jj=k<1?Math.abs(Math.sin(a*.3))*2:Math.abs(Math.sin(a*.2+1))*9,d=k<1?'left':['left','up','right','down'][(a>>2)&3];g.fillStyle='rgba(40,16,30,.3)';g.beginPath();g.ellipse(bx,by+1,6,2,0,0,7);g.fill();const im=BugArt.mini(b.id,d,(a>>2)&1,{gold:b.gold});g.drawImage(im,Math.round(bx-im.width/2),Math.round(by+1-im.height-jj));}
    g.fillStyle='rgba(40,16,30,.3)';g.beginPath();g.ellipse(X,by+1,7,2.4,0,0,7);g.fill();Chars.draw(g,World.player.sprite,X,Math.round(by+1-j),dance?['down','left','up','right'][(a>>3)&3]:'down',dance?[1,0,2,0][(a>>2)&3]:0,{t});}
  const w=clamp(Math.round(lerp(41,11,SHOW.open)/2)*2-1,11,41),im=drape(w),pk=SHOW.open<=0?clamp(Math.sin(t*.011)*6-4.4,0,1):0;g.drawImage(im,ox+12,oy+13);g.save();g.translate(ox+93,oy+13);g.scale(-1,1);g.drawImage(im,0,0);g.restore();
  if(pk>0){g.save();g.beginPath();g.rect(ox+52,oy+40,16,26);g.clip();g.drawImage(BugArt.mini('fruitfly','right',0),Math.round(ox+38+pk*12),oy+47);g.restore();}// somebody checks how many people came
  g.drawImage(pic('stagefront',108,84,p=>{const S=ramp('#cbbcd8'),W=ramp('#a8744c');for(const X of[8,99]){p.limb([[X,80],[X+(X<50?1:-1),44],[X,14]],4.2,3,S);dome(p,X,15,9,9,X<50?'#d8688c':'#8c74d0',{gill:'#58b8b0'});}
    for(let i=0;i<78;i++){const f=Math.sin(i*.36),h=8+Math.round(Math.abs(Math.sin(i/78*PI*5))*4);for(let j=0;j<h;j++)p.set(15+i,12+j,CLOTH[clamp(Math.floor((.5+f*.3-j*.02)*5),0,4)]);p.set(15+i,12+h,'#f8d060');p.set(15+i,13+h,'#b87828');}p.rect(13,10,82,3,'#e0a848');p.rect(13,10,82,1,'#fff0a8');
    p.rect(11,69,86,11,W[2]);p.rect(11,69,86,2,W[4]);p.rect(11,78,86,2,W[0]);for(let i=0;i<5;i++){p.rect(11+i*17.2,71,1,8,W[1]);p.set(14+i*17.2,73,W[4]);p.set(25+i*17.2,76,W[1]);}
    for(let i=0;i<5;i++){const X=20+i*17;p.ell(X,69,3.6,2.4,'#5a3a28');p.ell(X,68,3,2,'#c89858');p.ell(X-1,67.6,1.4,1,'#f0d090');}p.outline();p.behind=true;p.ell(54,80,50,3,'#1c164050');p.behind=false;}),ox-2,oy-2);
  for(let i=0;i<5;i++){const X=ox+18+i*17,f=Math.sin(t*.3+i*2)*.8;g.fillStyle='#ff9c38';g.fillRect(X-1,Math.round(oy+61-f),3,4);g.fillStyle='#fff4c0';g.fillRect(X,Math.round(oy+63-f*.5),1,2);}}});
defObj('fi_sp_lamp',{w:1,h:1,size:[24,30],art(){},light:{x:8,y:-16,r:56,c:'#ffd080',a:.95,flicker:true},draw(g,x,y,t){g.drawImage(pic('lampstump',24,30,p=>{const W=ramp('#96643c');p.rect(5,19,14,8,W[2]);p.rect(5,19,3,8,W[3]);p.rect(16,19,3,8,W[1]);p.ell(12,27,8,2,W[1]);p.ell(12,19,7,2.4,'#e0b888');p.ring(12,19,3.4,1.2,'#b88858');p.rect(8,6,9,12,'#ffe8a0');p.rect(8,6,9,2,'#fff8d8');p.rect(7,16,11,2,'#5a5468');p.rect(7,4,11,2,'#5a5468');p.rect(9,2,7,2,'#7a748c');p.rect(12,6,1,10,'#c89850');p.outline();p.behind=true;p.ell(12,27,10,2,'#1c164058');p.behind=false;}),x-4,y-28);
  const f=Math.sin(t*.3)*.8;g.fillStyle='#ff9c38';g.fillRect(x+7,Math.round(y-17-f),3,4);g.fillStyle='#fff';g.fillRect(x+8,Math.round(y-15-f*.5),1,2);}});
defObj('fi_sp_stool',{w:1,h:1,size:[18,14],solid:false,variants:3,art(p,o,v){p.rect(7,6,4,6,'#e8dcd0');p.rect(7,6,1,6,'#fff');dome(p,9,6,6.4,4,['#d8688c','#e0a050','#8c74d0'][v],{gill:'#58b8b0'});p.outline();p.behind=true;p.ell(9,12,6,1.6,'#1c164058');p.behind=false;}});
const SEATS=[[5,6,'slug'],[7,7,'cricket'],[4,8,'millipede'],[6,9,'shroomfly'],[13,6,'fungus'],[11,7,'grub'],[14,8,'mayfly'],[12,9,'carrion']],WHISPER=['Shh! It\'s *starting.*',"I come every night. I still don't know what it's *about.*",'Down in *front!*','I brought snacks. I ate the snacks.','Last night a leaf fell on the stage. *Best show ever.*','I\'m going to be in a show one day.','Is it over? I only live for *one day.*','You are blocking the *stage.* ...Oh. You ARE the show.'];
const JOKES=[['"What has four wheels and *flies?*"','"A *garbage truck.*"','The fly in the back nods slowly. It *is* a good truck.'],['"What is worse than finding a worm in your apple?"','"Finding *half* a worm."','Nobody laughs. The grub in the second row covers its eyes.']];
const clap=async(s,w)=>{SHOW.clap=World.t;SHOW.wild=w?World.t:-999;s.sfx('applause',{v:w?1:.6});if(w)s.sfx('crowd');await s.wait(w?60:40);};
const ACTS={
  async joke(s){const n=num('fi_sp_joke');setFlag('fi_sp_joke',n+1);const[a,b,c]=JOKES[n%2];await s.read(a);await s.wait(20);await s.read(b);await s.wait(40);s.sfx(n%2?'drip':'ding');await s.read(c);if(n%2===0)await clap(s);},
  async sing(s){for(const n of[0,4,7,12,16]){s.sfx('bell',{v:.4,r:2**((n+3)/12)});s.burst([9,3],'note',2,{c:'#fff0a0'});await s.wait(16);}s.sfx('squeak',{r:1.5});await s.wait(30);const c=World.ent('sp_aud1');if(c)c.dir='down';await s.read(['You sing one *very* high note.','The cricket covers its knees. That is where its *ears* are.']);if(c)c.dir='right';await clap(s);},
  async dance(s){const b=lead();SHOW.with=b?{id:b.id,gold:b.gold}:null;for(let i=0;i<(Test.fast?2:9);i++){s.sfx(i%2?'tick':'knock',{v:.5,r:1.2});await s.wait(18);}await clap(s);await s.read(b?`Halfway through, *${bugName(b)}* walks on and does it *better.*`:'You dance alone. It goes on a little too long.');SHOW.with=null;},
  async stand(s){await s.wait(70);await s.read('You just stand there.');await s.wait(50);await clap(s,1);for(const[x,y]of SEATS)s.burst([x,y],'heart',3);await s.wait(30);await s.read('They go *WILD.* It is the best thing they have ever seen.');if(!flag('fi_sp_coins')){setFlag('fi_sp_coins');for(let i=0;i<8;i++)World.burst(7*16+rnd(80),4*16-6,'spark',2,{c:'#f8d048'});await s.money(80);}}};
const perform=async s=>{const old=foundIt('sp_stage'),p=World.player,L=['Tell a joke','Sing','Dance','Just stand there'];
  if(await s.choose(null,old?'The same crowd is here. They *remember* you.':'A little stage. The curtain is closed. Everybody is looking at *you.*',['Go up there','Not today'],{cancel:1})!==0){if(!old)await s.read('Somebody in the back says *"Awww."*');return;}
  if(p.x!==9||p.y!==5)await s.walk('player',[9,5]);const tail=(World.tail||[]).filter(f=>!f.hidden);
  try{await s.fadeOut(10);p.hidden=true;tail.forEach(f=>f.hidden=true);Object.assign(SHOW,{me:true,open:0,x:0,act:null});await s.fadeIn(10);s.sfx('whoosh',{v:.6});for(let i=1;i<=30;i++){SHOW.open=ease.inOut(i/30);await s.wait(1);}await s.wait(20);
    for(let n=0;n<5;n++){const k=await s.choose(null,n?'They want *more.*':'It is very quiet. What do you do?',n?[...L,'Take a bow']:L,n?{cancel:4}:{});if(k===4||k<0)break;SHOW.act=['joke','sing','dance','stand'][k];SHOW.t0=World.t;await ACTS[SHOW.act](s);SHOW.act=null;await s.found('sp_stage');}
    s.sfx('whoosh',{v:.6});for(let i=30;i>=0;i--){SHOW.open=ease.inOut(i/30);await s.wait(1);}await s.fadeOut(10);}
  finally{Object.assign(SHOW,{me:false,open:0,act:null,with:null});p.hidden=false;tail.forEach(f=>f.hidden=false);p.dir='down';}
  await s.fadeIn(10);};
defMap('fi_sp_show',{name:'THE LITTLE STAGE',theme:'spore',music:'night',bg:'hollow',weather:'fireflies',light:'#5c5aa4',lantern:0,start:[9,13],startDir:'up',nocompanion:true,legend:{M:{t:'grass',obj:'ch03_tree'}},gates:{gap:[9,13]},
  rows:['MMMMMMMMMMMMMMMMMMM','MMMMMMMMMMMMMMMMMMM','MMMMMMMMMMMMMMMMMMM','MMMMM.........MMMMM','MMMM...........MMMM','MMM.....===.....MMM','MMM....=====....MMM','MMM.....===.....MMM','MMM.....===.....MMM','MMM.....===.....MMM','MMM.....===.....MMM','MMM.....===.....MMM','MMMM....===....MMMM','MMMMMM..===..MMMMMM','MMMMMMMM===MMMMMMMM','MMMMMMMM===MMMMMMMM','MMMMMMMMMMMMMMMMMMM'],
  objects:[['fi_sp_stage',7,4,{talk:perform}],['fi_sp_lamp',9,9,{}],['glowshroom',4,5,{}],['glowshroom',14,5,{}],['mushroom_s',4,10,{}],['mushroom_s',14,10,{}],...SEATS.map(([x,y])=>['fi_sp_stool',x,y,{}])],
  npcs:SEATS.map(([x,y,id],i)=>({id:'sp_aud'+i,name:'AUDIENCE',sprite:'mini:'+id,x,y,dir:x<9?'right':'left',noturn:true,talk:s=>s.say('sp_aud'+i,WHISPER[i])})),
  exits:[{x:8,y:14,w:3,h:1,to:'hollow',at:[7,17],dir:'down',fixed:true}],
  drawOver(g,cx,cy,t){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=(SHOW.me?.17:.09)+Math.sin(t*.1)*.015;g.fillStyle='#ffd890';g.beginPath();g.moveTo(LAMP[0]-3,LAMP[1]-12);g.lineTo(LAMP[0]+3,LAMP[1]-12);g.lineTo(9*16+8+26,5*16-10);g.lineTo(9*16+8-26,5*16-10);g.fill();g.beginPath();g.ellipse(9*16+8,5*16-11,26,6,0,0,7);g.fill();g.restore();},
  update(W){const c=W.t-SHOW.clap,w=W.t-(SHOW.wild===undefined?-999:SHOW.wild)<150;for(const e of W.ents){if(!/^sp_aud/.test(e.id))continue;const i=+e.id.slice(6);if(e.z<=5){e.z=5;e.vz=0;if(SHOW.clap&&c>=0&&c<(w?150:60)&&(c+i*5)%(w?13:19)===0)e.vz=w?2.2:1.5;}}}});
extendMap('hollow',{objects:[['fi_sp_gap',7,16,{}]],exits:[{x:7,y:16,w:1,h:1,to:'fi_sp_show',at:[9,13],dir:'up',fixed:true}]});
defFind('sp_stage',{map:'fi_sp_show',at:[9,4],flags:{c3_done:1},name:'THE LITTLE STAGE',note:'There is a stage behind a gap in the trees, and bugs come to watch it every night. You went up there. You did not have a plan.',
  pic:()=>{const c=makeCanvas(76,76),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(SCENERY(),0,2,74,54,0,8,76,56);g.fillStyle='#b07440';g.fillRect(0,60,76,16);g.fillStyle='#c48850';for(let i=0;i<4;i++)g.fillRect(4+i*20,60,9,16);g.globalAlpha=.4;g.fillStyle='#fff0b0';g.beginPath();g.ellipse(38,66,20,6,0,0,7);g.fill();g.globalAlpha=1;Chars.draw(g,'player',38,67,'down',0,{t:0});const d=drape(17);g.drawImage(d,-2,4,22,66);g.save();g.translate(78,4);g.scale(-1,1);g.drawImage(d,0,0,22,66);g.restore();g.fillStyle='#b03048';g.fillRect(0,0,76,9);g.fillStyle='#f8d060';g.fillRect(0,9,76,2);return c;}});

// ═════════ SOMEBODY IN THE POND ═════════ a periscope at the far shore. It turns to look at you.
const SCOPE={dip:0,sway:0,blub:-99},BRASS=['#5c3a18','#94682c','#c89440','#ecc468','#fff0b0'];
/** The top of it. d: -2 left … 0 straight at you … 2 right */
const scopePic=d=>pic('scope'+d,30,34,p=>{p.limb([[15,33],[15,10]],3.2,3.2,BRASS);p.rect(11,20,9,2,BRASS[1]);p.rect(11,20,9,1,BRASS[4]);p.rect(11,28,9,2,BRASS[1]);p.rect(11,28,9,1,BRASS[4]);
  const a=Math.abs(d),s=Math.sign(d);if(a===2){p.limb([[15,10],[15+s*8,9]],4.2,5,BRASS);p.ell(15+s*10,9,2.2,5.4,BRASS[1]);p.ell(15+s*10.6,9,1.3,4,'#8cd8f0');p.set(15+s*10,7,'#fff');}
  else{p.ball(15,9,6.4,6.4,BRASS);const X=15+s*3;p.ell(X,9.4,5,5,BRASS[1]);p.ell(X,9.4,4,4,'#2c4c78');p.ell(X,9.8,3.2,3.2,'#58a8d8');p.ell(X-.6,9,1.8,1.8,'#b8ecfc');p.set(X-2,8,'#fff');p.set(X-1,7,'#fff');}p.outline();});
defObj('fi_sp_scope',{w:1,h:1,size:[26,34],art(){},label:'Look',draw(g,x,y,t){const p=World.player,dx=p.px-x,dy=p.py+16-y,n=Math.hypot(dx,dy)>190,d=n?Math.round(Math.sin(t*.012)*2.4):Math.abs(dx)>Math.abs(dy)*1.6?Math.sign(dx)*2:Math.abs(dx)>10?Math.sign(dx):0,b=Math.sin(t*.05)*1.2,h=(30+b)*(1-SCOPE.dip),wy=y-3;
  if(h>1){g.save();g.beginPath();g.rect(x-12,wy-50,40,50);g.clip();g.translate(x+8,wy);g.rotate(SCOPE.sway*.22);g.drawImage(scopePic(clamp(d,-2,2)),-15,Math.round(-h));g.restore();}
  g.strokeStyle='rgba(222,240,255,.8)';g.lineWidth=1;for(const k of[0,1]){const q=(t*.02+k*.5)%1;g.globalAlpha=(1-q)*.9;g.beginPath();g.ellipse(x+8.5,wy+.5,5+q*8,1.6+q*2.6,0,0,7);g.stroke();}g.globalAlpha=1;
  const u=t-SCOPE.blub;if(u<90)for(let i=0;i<9;i++){const q=(u-i*8)/22;if(q<0||q>1)continue;g.globalAlpha=1-q;g.strokeStyle='#e8f8ff';g.beginPath();g.arc(Math.round(x+8+Math.sin(i*2.4)*7)+.5,Math.round(wy-q*9)+.5,1+(i%3)+q,0,7);g.stroke();}g.globalAlpha=1;}});
/** What you see down there. Backswimmers do everything upside down. */
const POOLROOM=()=>pic('poolroom',176,132,p=>{for(let y=0;y<132;y++)for(let x=0;x<176;x++)p.set(x,y,['#2c6480','#34748c','#3c8498'][((x>>3)&1)+(((x*3+y*5)%37)<2?1:0)]);
  p.rect(0,104,176,28,'#8a5c3c');for(let i=0;i<9;i++){p.rect(i*20,104,1,28,'#6a4028');p.rect(i*20+1,104,18,2,'#b07c50');}p.rect(0,100,176,4,'#e8c890');p.rect(0,100,176,1,'#fff0c8');
  p.ell(88,118,56,9,'#a8405c');p.ell(88,117,52,7.4,'#d0607c');p.ell(88,117,40,5,'#e888a0');
  p.gpoly([[96,54],[136,54],[142,112],[94,112]],ramp('#5c9c68'));p.ball(98,92,8,16,'#6cb078');p.ball(140,92,8,16,'#4c8c5c');p.ell(118,98,16,6,'#8ccc90');for(const x of[108,118,128])p.set(x,68,'#38704c');p.rect(100,110,4,6,'#6a4028');p.rect(134,110,4,6,'#6a4028');
  p.rect(48,72,3,34,'#c89440');p.poly([[36,72],[42,48],[58,48],[64,72]],'#f8dc88');p.poly([[36,72],[42,48],[47,48],[42,72]],'#fff8d0');p.rect(36,72,28,2,'#c89440');p.ell(50,107,9,3,'#c89440');
  p.ell(76,92,13,3.4,'#c08850');p.ell(76,91,13,3.2,'#e0b078');p.rect(75,94,3,16,'#8a5c3c');p.rect(72,83,8,6,'#f8f4ec');p.ring(81,86,2.4,2.4,'#f8f4ec');p.ell(76,83,4,1.4,'#8a4c2c');
  p.rect(66,16,42,46,'#fbf4e0');p.rect(66,60,42,2,'#d8c8a0');p.rect(106,16,2,46,'#e8dcc0');p.rect(85,13,4,5,'#e84858');for(let i=0;i<3;i++)p.rect(71,48+i*4,[30,24,18][i],1,'#8a8098');p.outline();});
const downThere={draw(g,k){g.save();g.translate(0,132);g.scale(1,-1);g.drawImage(POOLROOM(),0,0);Chars.draw(g,World.player.sprite,86,45,'down',0,{t:0});const look=k>130;g.save();g.translate(118,96);if(!look)g.rotate(Math.sin(k*.05)*.03);g.drawImage(BugArt.get('backswim',{frame:(k>>4)&1}),-34,-46,64,64);g.restore();if(!look){g.fillStyle='#fffdf4';g.fillRect(84,72,20,15);g.fillStyle='#a8a0b8';for(let i=0;i<5;i++)g.fillRect(86,74+i*2.6,i===2?10:16,1);}g.restore();
    const e=clamp((k-150)/10,0,1);if(e>0){g.globalAlpha=e;g.fillStyle='#5c1c24';g.fillRect(0,0,176,132);const b=k%90<6?.08:1,sx=Math.sin(k*.05)*6;for(const[r,c]of[[64,'#7c2830'],[58,'#a83840'],[50,'#c85048'],[40,'#e87858']]){g.fillStyle=c;g.beginPath();g.ellipse(88+sx*.3,66,r,r*b,0,0,7);g.fill();}g.fillStyle='#1c0c18';g.beginPath();g.ellipse(88+sx,66,24,24*b,0,0,7);g.fill();if(b===1){g.fillStyle='#fff';g.beginPath();g.ellipse(78+sx,55,8,8,0,0,7);g.fill();g.fillRect(100+sx,76,4,4);}g.globalAlpha=1;}
    // the round window you are looking through
    g.fillStyle='#0c0a18';g.beginPath();g.rect(-2,-2,180,136);g.arc(88,66,62,0,7);g.fill('evenodd');g.strokeStyle='#94682c';g.lineWidth=5;g.beginPath();g.arc(88,66,64,0,7);g.stroke();g.strokeStyle='#ecc468';g.lineWidth=2;g.beginPath();g.arc(88,66,65,0,7);g.stroke();g.globalAlpha=.12;g.fillStyle='#fff';g.beginPath();g.ellipse(66,38,22,12,-.6,0,7);g.fill();g.globalAlpha=1;}};
Scenes.register('fi_sp_down',{modal:true,update(){if(this.t===150)Sfx('pop',{r:.6});if(Test.fast||this.t>300||this.t>40&&this.t!==this._no&&(Input.pressed('a')||Input.pressed('b')||Input.tap)&&this.t>190){Input.tap=null;Scenes.pop(1);}},draw(){closeUp(176,132,g=>downThere.draw(g,this.t));}});
const dip=async(s,to)=>{const a=SCOPE.dip;for(let i=1;i<=18;i++){SCOPE.dip=lerp(a,to,ease.inOut(i/18));await s.wait(1);}};
const scopeTalk=async s=>{const old=foundIt('sp_scope');if(!flag('fi_sp_scope')){await s.read(['There is a *periscope* in the pond.','You step to the left. It turns to the left.']);setFlag('fi_sp_scope');}
  const i=await s.choose(null,old?'The periscope nods. It knows you by now.':'It is looking right at you.',['Wave','Make a face','Look into it'],{cancel:0});
  if(i===1){await s.emote('player','star',30);await dip(s,1);s.sfx('bubble');SCOPE.blub=World.t;await s.wait(34);s.sfx('bubble',{r:1.3});await s.wait(40);await s.read('Bubbles come up. A *lot* of bubbles. Somebody down there is laughing.');await dip(s,0);}
  else if(i===2){s.sfx('squeak',{r:.7});await s.scene('fi_sp_down');await dip(s,1);s.sfx('splash',{v:.5});SCOPE.blub=World.t;await s.wait(30);await s.read(old?'You look at each other for a while. It is nice.':['A *backswimmer* lives down there. Everything in the room is upside down. That is how backswimmers like it.',"There was a picture on the wall. It was *you.* It said: *\"Human. Small. Very common.\"*"]);await dip(s,0);await s.found('sp_scope');}
  else{for(let k=0;k<60;k++){SCOPE.sway=Math.sin(k*.3);if(k%20===0)s.sfx('squeak',{v:.4,r:1.2});await s.wait(1);}SCOPE.sway=0;await s.read('The periscope waves back. It does it with its whole body. It is *all* body.');}
  SCOPE.dip=0;};
extendMap('hollow',{objects:[['fi_sp_scope',48,37,{talk:scopeTalk}]]});
defFind('sp_scope',{map:'hollow',at:[48,37],flags:{c3_done:1},name:'SOMEBODY IN THE POND',note:'There is a periscope in the pond. A backswimmer is looking at you through it. It writes about people the way you write about bugs.',
  pic:()=>pic('picscope',32,32,p=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++)p.set(x,y,y<14?'#7f9a78':'#5a54b0');p.rect(0,14,32,1,'#a8c0e8');const q=new Px(30,34);p.limb([[16,28],[16,11]],3.2,3.2,BRASS);p.ball(16,10,7,7,BRASS);p.ell(16,10.6,5.4,5.4,BRASS[1]);p.ell(16,10.6,4.4,4.4,'#2c4c78');p.ell(16,11,3.4,3.4,'#58a8d8');p.ell(15.4,10,2,2,'#b8ecfc');p.set(14,9,'#fff');p.outline();p.rect(4,28,24,4,'#5a54b0');p.ring(16,28,9,2.4,'#c8d8ff');})});

// ═════════ HOW LOW CAN YOU GO ═════════ a dead end of a glade north of the pond. Two twigs, one stick, and a line of bugs.
const LIM={i:0,mine:null,who:null,k:0,squash:1,fell:0,boing:-99};
const BARS=[14,9,5,0],TURN=150,LINE=[['pillbug',1],['cockroach',.7],['treehopper',1]];
const limbar=()=>pic('limbar',40,6,p=>{p.limb([[2,3],[38,3]],1.5,1.3,'#d8a868');for(let i=0;i<5;i++)p.rect(6+i*7,2,3,3,i&1?'#e84858':'#f8f0e0');p.outline();});
defObj('fi_sp_limbo',{w:3,h:3,solid:['...','...','###'],size:[48,60],art(){},label:'Look',draw(g,x,y,t){const X=x+24,Y=y-20,q=t%(TURN*3),n=Math.floor(q/TURN),u=(q%TURN)/TURN,mine=LIM.mine;
  let who=mine?mine.id:LINE[n][0],k=mine?LIM.k:u<.55?u/.55*.86+.02:1.2,sq=mine?LIM.squash:LINE[n][1],h=BARS[LIM.i],hit=!mine&&n===2&&u>.3,drop=hit?clamp((u-.3)/.05,0,1):LIM.fell;if(!mine&&n===2&&k>.5&&k<1.1)k=.5;
  if(!mine&&n===2&&u>.8)drop=1-clamp((u-.8)/.1,0,1);
  const bug=(id,cx,cy,s,z=0,d='down',gold)=>{g.fillStyle='rgba(20,16,50,.25)';g.beginPath();g.ellipse(cx,cy,6,2,0,0,7);g.fill();const im=BugArt.mini(id,d,(t>>3)&1,{gold});g.drawImage(im,Math.round(cx-im.width/2-(1-s)*3),Math.round(cy+1-im.height*s-z),im.width+Math.round((1-s)*6),Math.round(im.height*s));};
  // the ones who are waiting, and everybody who came to watch
  LINE.forEach(([id],i)=>{const w=mine?i:(i-n+3)%3;if(!mine&&w===0)return;bug(id,X-10+(w-(mine?0:1))*16,Y-24,1,Math.sin(t*.1+i*2)>.8?1:0);});
  const by=lerp(Y-20,Y+16,k),low=h<8&&k>.32&&k<.66?Math.min(sq,Math.max(.22,h/12)):k>.32&&k<.66?Math.min(1,sq,(h+2)/14):1,front=k>.5,wob=t-LIM.boing<30?Math.sin((t-LIM.boing)*.9)*(1-(t-LIM.boing)/30)*3:0,lift=h===0&&k>.38&&k<.62?3:0;
  const gate=()=>{g.drawImage(pic('limpost',50,34,p=>{for(const s of[0,1]){const a=5+s*38;p.limb([[a,32],[a+(s?.6:-.6),16],[a,3]],1.9,1.3,'#8a5c38');p.limb([[a,8],[a+(s?-4:4),3]],1,.8,'#8a5c38');for(let i=0;i<4;i++)p.rect(a-2,31-[14,9,5,1][i]-1,4,1,'#f8e8b0');}p.outline();p.behind=true;p.ell(5,32,5,1.6,'#1c164050');p.ell(43,32,5,1.6,'#1c164050');p.behind=false;}),X-25,Y-31);
    g.save();g.translate(X,Y-h-3-lift+drop*(h+1)+wob);g.rotate(drop?.12*drop:0);g.drawImage(limbar(),-20,-3);g.restore();};
  const me=()=>{if(k<=1.02&&k>=0)bug(who,X,by,low,0,'down',mine&&mine.gold);};if(front){gate();me();}else{me();gate();}
  if(!mine&&n===2&&u>.3&&u<.8)for(let i=0;i<3;i++){const a=t*.12+i*2.1;g.fillStyle='#fff8a0';g.fillRect(Math.round(X+Math.cos(a)*7),Math.round(Y-20+Math.sin(a)*2),2,2);}
  bug('ladybug',X+38,Y+2,1,Math.max(0,Math.sin(t*.13))*3,'left');bug('honeybee',X+36,Y+17,1,3+Math.max(0,Math.sin(t*.13+2))*3,'left');}});
/** How tall it is, in pixels, the way it walks around */
const tallOf=b=>{const im=BugArt.mini(b.id,'down',0),d=im.getContext('2d').getImageData(0,0,im.width,im.height).data;let a=99,z=0;for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++)if(d[(y*im.width+x)*4+3]>40){a=Math.min(a,y);z=Math.max(z,y);}return z-a+1;};
const under=async(s,sq,to=1,n=54)=>{const a=LIM.k;LIM.squash=sq;for(let i=1;i<=n;i++){LIM.k=lerp(a,to,i/n);if(i%9===0)s.sfx('tick',{v:.3,r:1.3});await s.wait(1);}};
const limTalk=async s=>{const old=foundIt('sp_limbo'),b=lead(),C=t=>s.say('sp_lim',t);if(!b)return s.read('Two twigs, a stick, and a line of bugs. They are going *under* the stick.');const n=bugName(b),turn=G.stats.steps;
  await C(old?'You came back! We made it *lower.*':'*How low* can you go? Everybody gets a turn! What have you got?');s.sfx('chirp');
  const i=await s.choose(null,'There is a line of bugs. They all look at you.',[`Send ${n}`,'Go yourself','Just watch'],{cancel:2});if(i===2)return s.read('A treehopper goes next. He has a big *spike* on his back. He never makes it. He comes every day.');
  if(i===1){await s.wait(20);await s.read('The stick comes up to your *ankle.* You step over it.');await s.emote('sp_lim','...',50);return C('That is the *opposite* of limbo.');}
  const tall=tallOf(b)>12;LIM.mine={id:b.id,gold:b.gold};LIM.i=0;LIM.k=.02;LIM.fell=0;
  try{s.sfx('bell',{v:.4});await under(s,1);s.sfx('applause',{v:.4});await s.wait(20);LIM.i=1;LIM.k=.02;s.sfx('tick');await C('*Lower!*');
    if(tall){await under(s,1,.42,24);LIM.boing=World.t;s.sfx('bounce');s.sfx('bump');await s.wait(40);await s.read(`*Bonk.* *${n}* takes two steps back. It thinks about it.`);await under(s,1,.1,16);}
    await under(s,.55);s.sfx('applause',{v:.6});s.burst([43,32],'star',8);await s.wait(24);LIM.i=2;LIM.k=.02;await C('*LOWER!*');await under(s,.3,1,80);s.sfx('squeak');s.sfx('applause');s.burst([43,32],'star',12);await s.wait(24);
    LIM.i=3;LIM.k=.02;s.sfx('drop');await s.wait(20);await C('Only two of you left! *LOWEST!*');await s.read(`Now the stick is on the *ground.* *${n}* looks at the stick. Then it looks at you.`);
    LIM.mine={id:'cockroach'};LIM.k=.02;await under(s,.22,1,96);s.sfx('fanfare');s.sfx('crowd');s.burst([43,32],'star',16);await s.wait(20);await s.read(old?`The cockroach wins again. *${n}* gets second place again. They shake hands. It takes a while.`:['The cockroach goes *under it anyway.* They can fit under almost anything.',`*${n}* gets second place!`]);}
  finally{LIM.mine=null;LIM.i=0;LIM.k=0;LIM.fell=0;}
  if(!old){await C('Here is your trophy. It is a rock. But it is a *nice* rock.');await s.give('shinyrock',1);await s.found('sp_limbo');}};
extendMap('hollow',{objects:[['fi_sp_limbo',42,30,{if:()=>!c3Night(),talk:limTalk}]],npcs:[{id:'sp_lim',name:'JUDGE',sprite:'mini:cricket',x:41,y:32,dir:'right',noturn:true,if:()=>!c3Night(),talk:limTalk}]});
defFind('sp_limbo',{map:'hollow',at:[43,32],flags:{c3_done:1},name:'HOW LOW CAN YOU GO',note:'Your best bug won second place in a limbo contest. A cockroach came first. A cockroach always comes first.',
  pic:()=>{const c=pxCanvas(34,34,p=>{p.rect(0,0,34,34,'#8cae7c');p.ell(17,26,15,5,'#a8c490');for(const a of[4,30])p.limb([[a,30],[a,6]],1.9,1.4,'#8a5c38');p.limb([[3,15],[31,15]],1.5,1.4,'#d8a868');for(let i=0;i<4;i++)p.rect(6+i*6.4,14,3,3,i&1?'#e84858':'#f8f0e0');p.outline();}),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(BugArt.mini('cockroach','down',0),8,19,19,11);return c;}});

// ═════════ FIVE SHY MUSHROOMS ═════════ a glade east of the stream, in the Hollow. They dance until you come close.
const DANCE={a:[1,1,1,1,1],all:0,t:0};
const HOOFER=(i,s)=>pic('hoofer'+i+s,16,20,p=>{const c=['#e0605c','#58a8b8','#e8a848','#a070d0','#68b068'][i];p.gpoly([[5,9],[11,9],[12,17],[4,17]],'#f4e4d4');p.ell(8,17,4,1.4,'#e0c8b8');dome(p,8,9,7,6,c,{spots:[[-.45,-.45,.22],[.3,-.6,.18]]});const D='#3a2438';if(s===1){p.rect(5,13,2,1,D);p.rect(9,13,2,1,D);}else{p.rect(6,12,1,2,D);p.rect(10,12,1,2,D);}if(s===2){p.rect(7,15,3,1,D);}p.outline();});
defObj('fi_sp_dancers',{w:3,h:1,size:[56,30],art(){},label:'Look',draw(g,x,y,t){const near=far(x+24,y-8)<50&&!wears('capcap')&&DANCE.all<=0,n=clamp(t-DANCE.t,0,60);DANCE.t=t;
  for(let i=0;i<5;i++){const want=near?0:1;for(let j=n;j-->0;)DANCE.a[i]+=clamp(want-DANCE.a[i],i===3?-.018:-.09,.03);const a=DANCE.a[i],q=Math.sin(t*.085+i*1.25),h=Math.max(0,q)*7*a,s=q<0?-q*.2*a:0,X=x-4+i*11+(DANCE.all>0?Math.sin(t*.06)*4:0),Y=y-(i%2?1:6);
    g.fillStyle='rgba(28,22,64,.34)';g.beginPath();g.ellipse(X+6,Y-1,5.4-h*.2,1.7,0,0,7);g.fill();const w=16*(1+s),H1=20*(1-s);g.drawImage(HOOFER(i,near?(a>.02?2:0):q>0?1:2),X+6-w/2,Math.round((Y-H1+2-h)*2)/2,w,H1);
    if(near&&i===3&&a<.3&&(t>>4)%4<2){g.fillStyle='#a8e0ff';g.fillRect(X+13,Y-15+((t>>2)%4),1,2);}}}});
const dancers=async s=>{const n=num('fi_sp_shy');
  if(!wears('capcap')){setFlag('fi_sp_shy',n+1);const h=G.gear.hat;await s.read(!n?['Five little mushrooms. They were *bouncing* a second ago. You saw them.','One of them is out of breath.']:h==='none'?'They look at the top of your head. There is nothing on it. They look away.':[`They look at your *${GEAR.hat[h].name}.* They whisper.`,'It\'s a nice hat. It\'s just not *their* kind of hat.']);return;}
  await s.read(['They look at your *mushroom cap.*','They make room.']);DANCE.all=1;const p=World.player,b=World.follower;
  for(let i=0;i<10;i++){for(const e of[p,b])if(e){e.vz=2.1;e.z=.01;}p.dir=DIRN[(DIRN.indexOf(p.dir)+1)%4];s.sfx('ding',{r:.3337*Math.pow(2,[0,4,7,4,5,9,7,4,2,0][i]/12),v:.6});if(i%2)s.sfx('bounce',{v:.3});World.burst(37*16+4+i*4,16*16+2,'note',1,{c:CAPS[i%8],v:.6,g:-.01,life:50});await s.wait(18);}
  p.dir=dirTo(p.x,p.y,38,16);await s.wait(10);await s.read('They think you are a mushroom. You don\'t tell them.');
  if(!flag('fi_sp_danced')){setFlag('fi_sp_danced');await s.read('One of them gives you a *present*. You still don\'t tell them.');await s.give('honey',1);}DANCE.all=0;await s.found('sp_dancers');};
extendMap('hollow',{objects:[['fi_sp_dancers',37,16,{talk:dancers}]]});
defFind('sp_dancers',{map:'hollow',at:[38,16],flags:{c3_done:1},name:'FIVE SHY MUSHROOMS',note:'Five mushrooms in the Hollow stop dancing when you come near. If you wear a mushroom cap, they think you are one of them. Then you have to dance, too.',
  pic:()=>pic('picshy',24,24,p=>{p.rect(0,0,24,24,'#7f9a78');p.rect(0,19,24,5,'#6a8468');p.gpoly([[8,11],[16,11],[17,21],[7,21]],'#f4e4d4');dome(p,12,11,9,8,'#e0605c');p.rect(9,15,2,1,'#3a2438');p.rect(13,15,2,1,'#3a2438');p.rect(11,17,2,1,'#3a2438');p.outline();}),
  tryIt:async()=>{G.gearOwned.capcap=1;G.gear.hat='capcap';World.load('hollow',38,17,'up');await Test.run(2,false);World.interact();}});

// ═════════ TABLE FOR TWO ═════════ under a silver lid on a side table in Le Sty. Come back later, and later again.
const STEEL=['#46587c','#7890b4','#a8bcd4','#d4e2ec','#f8fcff'];
/** A silver lid, rx wide, bottom rim at cy */
const lid=(p,cx,cy,rx,ry)=>{for(let y=-Math.ceil(ry);y<=0;y++)for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++){const a=x/(rx+.3),b=y/(ry+.5),q=a*a+b*b;if(q>1)continue;let v=Math.sqrt(1-q)*.4+.2-a*.3-b*.12;if(a>.42&&a<.62)v-=.2;if(a>.78)v+=.18;if(a<-.34&&a>-.56&&b>-.78&&b<-.12)v+=.42;p.set(cx+x,cy+y,p._tone(STEEL,clamp(v,0,.999),Math.round(cx+x),Math.round(cy+y),.4));}
  p.rect(cx-rx-1.4,cy,rx*2+3.8,Math.max(1,ry*.07),STEEL[3]);p.rect(cx-rx-1.4,cy+Math.max(1,ry*.07),rx*2+3.8,1,STEEL[0]);const k=Math.max(1.2,rx*.1);p.rect(cx-k*.5,cy-ry-k,k,k*1.2,STEEL[1]);p.ball(cx,cy-ry-k*1.7,k,k,STEEL,{});};
/** How far along they are: 0 the first date, 1 a noodle, 2 the question, 3 a family. It moves on when you have been away for a while. */
const dateNow=()=>{let k=num('fi_sp_date');if(k<3&&G.flags.fi_sp_dateat&&G.stats.steps-G.flags.fi_sp_dateat>160){k++;setFlag('fi_sp_date',k);setFlag('fi_sp_dateat',0);}return k;};
/** A pillbug who is so nervous that he is a ball */
const NERVES=()=>pic('nerves',40,40,p=>{p.ball(20,21,15,15,'#7c94b0',{dither:.3});p.clip();for(let i=-3;i<=3;i++)p.curve(20+i*5.2-4,4,20+i*7.4,21,20+i*5.2-4,38,'#48587c');for(let i=-3;i<=3;i++)p.curve(20+i*5.2-3,5,20+i*7.4+1,20,20+i*5.2-3,36,'#b8cce0');p.unclip();p.ell(14,12,3,2,'#e4f0f8');p.outline();});
const TABLECLOTH=()=>pic('datetable',176,132,p=>{for(let y=0;y<132;y++)for(let x=0;x<176;x++){const f=Math.sin(x*.32+Math.sin(x*.09)*2);p.set(x,y,['#2c1030','#441840','#602450','#7c3060'][clamp(Math.floor((.46+f*.32-y/520+(BAYER[((y&3)<<2)|(x&3)]-.5)*.14)*4),0,3)]);}
  p.ell(88,122,84,18,'#a8b4cc');p.ell(88,119,84,17,'#f4f6fc');p.ell(88,118,74,13.6,'#ccd4e6');p.ell(88,119.4,73,13,'#e6ebf6');p.ell(60,112,26,2,'#ffffff');
  for(const s of[-1,1]){p.limb([[88+s*9,92],[88+s*13,112]],2,1.6,'#9a6844');}p.ell(88,113,14,2.4,'#b8c0d8');
  p.ell(88,84,31,8,'#e8dcf0');p.poly([[57,84],[119,84],[116,98],[110,93],[103,99],[95,94],[88,100],[81,94],[73,99],[66,93],[60,98]],'#d4c0e0');p.ell(88,83,31,7.4,'#fffaff');p.ell(88,82.4,27,5.6,'#f4e8f8');for(let i=0;i<7;i++)p.rect(64+i*8,90,1,5,'#b49cc8');
  p.rect(86,62,5,19,'#f0a0b8');for(let i=0;i<4;i++)p.line(86,65+i*5,90,63+i*5,'#fff4f8');p.rect(88,59,1,3,'#4a2c30');p.ell(88,81,5,1.8,'#e8b850');p.outline();});
const DATE={draw(g,k,n,calm){const b=(i,v=.07)=>Math.round(Math.sin(k*v+i*2)*1.2);g.drawImage(TABLECLOTH(),0,0);const im=(id,x,y,s=1,flip)=>{const a=BugArt.get(id,{frame:(k>>5)&1,flip});g.drawImage(a,Math.round(x-32*s),Math.round(y-60*s),64*s,64*s);};
    const glow=.16+Math.sin(k*.21)*.03;g.save();g.globalCompositeOperation='lighter';for(const[r,a]of[[70,.5],[46,.7],[24,1]]){g.globalAlpha=glow*a;g.fillStyle='#ffb860';g.beginPath();g.ellipse(88,58,r,r*.8,0,0,7);g.fill();}g.restore();
    const f=Math.sin(k*.3)*.8;g.fillStyle='#ff9c38';g.fillRect(87,Math.round(53-f),4,6);g.fillStyle='#fff4c0';g.fillRect(88,Math.round(55-f*.5),2,3);
    if(n===0&&!calm)g.drawImage(NERVES(),Math.round(14+Math.sin(k*.9)*(k%70<26?1.4:.3)),74);else if(n===2)im('pillbug',36,104+b(1),1,true);else im('pillbug',34,108+b(1),1,true);
    im('ladybug',144,108+b(2),1);
    if(n===1){g.fillStyle='#8a4c30';g.fillRect(0,0,0,0);const y=74;for(const[c,o]of[['#8a5820',1],['#f8dc88',0]]){g.fillStyle=c;for(let i=0;i<=52;i++){const u=i/52;g.fillRect(62+i,Math.round(y+Math.sin(u*PI)*8+Math.sin(u*14+k*.1)*.8)+o,2,1);}}g.drawImage(pic('noodles',22,12,p=>{p.ell(11,8,9,3,'#d8dcec');p.ell(11,7,8,2.4,'#f4d078');for(let i=0;i<5;i++)p.curve(4+i*3,8,6+i*3,3,8+i*2,7,i&1?'#e0a840':'#fff0b0');p.ball(12,4,2.4,2,'#b8482c');p.outline();}),77,72);}
    if(n===2){const q=k%40;g.drawImage(pic('ring',14,14,p=>{p.ring(7,9,3.6,3.6,'#f0b830',1.6);p.set(5,7,'#fff4b0');p.poly([[5,4],[9,4],[10,2.4],[7,0],[4,2.4]],'#a0ecff');p.set(6,2,'#fff');p.outline();}),64,64+b(1));if(q<16){g.fillStyle='#fff';const s=q<8?1:2;g.fillRect(71-s,65,s*2+1,1);g.fillRect(71,65-s,1,s*2+1);}}
    if(n===3){for(let i=0;i<5;i++){const a=BugArt.mini(i&1?'ladylarva':'pillbug',i<3?'right':'left',(k+i*9>>3)&1),j=Math.max(0,Math.sin(k*.16+i*1.9))*5;g.drawImage(a,54+i*13,68-j+(i&1)*4);}}
    else for(let i=0;i<2+n;i++){const q=(k*.4+i*37)%90,x=88+Math.sin(q*.09+i*3)*12+(i-1)*14,y=52-q*.5;g.globalAlpha=clamp(1.4-q/60,0,1)*(n?1:.7);g.fillStyle='#ff7a98';g.fillRect(x-2,y-1,2,2);g.fillRect(x+1,y-1,2,2);g.fillRect(x-2,y,5,2);g.fillRect(x-1,y+2,3,1);g.fillRect(x,y+3,1,1);}g.globalAlpha=1;}};
Scenes.register('fi_sp_date',{modal:true,enter(a){this.n=a.n;this.calm=a.calm;},update(){if(Test.fast||this.t>50&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;Scenes.pop(1);}},
  draw(){const u=ease.in(clamp((this.t-14)/26,0,1));closeUp(176,132,g=>{DATE.draw(g,this.t,this.n,this.calm);if(u<1&&!this.calm){const a=pic('biglid',156,108,p=>{lid(p,78,98,72,84);p.outline();});g.drawImage(a,10,Math.round(18-u*150));}});if(this.t>70)UI.footer([['a','Put the lid back']]);}});
defObj('fi_sp_lid',{w:1,h:1,size:[24,34],art(p){const C=ramp('#f0e4ee');p.gpoly([[5,17],[19,17],[21,31],[3,31]],C,{from:[3,0],to:[21,0]});for(const x of[7,11,16])p.line(x,20,x-(x<12?1:0)+(x>12?1:0),30,'#c8b0c8');p.ell(12,17,9.4,3,'#fffaff');p.ell(12,17.4,7.4,1.8,'#d4dcec');lid(p,12,16,5,4.8);p.outline();p.behind=true;p.ell(12,31,11,2,'#1c164058');p.behind=false;},
  over(g,x,y,t){const Y=y+16,f=.5+Math.sin(t*.2)*.2;g.globalAlpha=f;g.fillStyle='#ffc860';g.fillRect(x+3,Y-18,11,1);g.globalAlpha=1;const q=t%170;if(q<60){g.globalAlpha=clamp(2-q/30,0,1);g.fillStyle='#ff7a98';const X=Math.round(x+8+Math.sin(q*.12)*2),V=Math.round(Y-26-q*.25);g.fillRect(X-2,V-1,2,2);g.fillRect(X+1,V-1,2,2);g.fillRect(X-1,V,3,2);g.fillRect(X,V+2,1,1);g.globalAlpha=1;}}});
const lidTalk=async s=>{const n=dateNow(),seen=flag('fi_sp_dateat')>0;if(!foundIt('sp_date'))await s.read('A silver lid. There is *light* coming out from under it.');
  s.sfx('clang',{r:1.4,v:.5});s.sfx('whoosh',{v:.3});await s.scene('fi_sp_date',{n});
  if(n===0){if(!seen){await s.read(['A *table for two.* The ladybug is on time. The pillbug is so nervous that he is a *ball.*']);if(await s.choose(null,'She looks up at you. She shrugs.',['Whisper: "She likes you."','Put the lid back'],{cancel:1})===0){await s.scene('fi_sp_date',{n,calm:true});await s.read('The ball opens. *One* eye comes out. Then the other one. He says hello.');}else await s.read('You put it back very, very slowly.');}else await s.read('They are still on the *bread.* Give them time.');}
  if(n===1)await s.read(seen?'It is a very long noodle.':['They ordered *one noodle.* He has one end. She has the other.','You put the lid back before it gets *weird.*']);
  if(n===2){if(!seen){await s.read(['He is down on one knee. And another one. He has *fourteen* knees, so it takes a while.','Everybody holds their breath. You too.']);s.sfx('heart');await s.wait(30);await s.read('She says *yes!*');s.burst([1,4],'heart',14);s.sfx('applause',{v:.5});await s.wait(20);await s.read('They give you a piece of the cake. It is a *berry.* It is the whole cake.');await s.give('berry',1);}else await s.read('They are writing the guest list. It has *four hundred* aunts on it.');}
  if(n===3)await s.read(seen?'Somebody is *under* the table now. Somebody is on the candle.':['Table for *seven!* The little ones are jumping on the table. Nobody is eating.','The ladybug and the pillbug both look very tired and very happy.']);
  if(!seen)setFlag('fi_sp_dateat',Math.max(1,G.stats.steps));s.sfx('clang',{r:1.1,v:.4});await s.found('sp_date');};
extendMap('pigsty',{objects:[['fi_sp_lid',1,4,{label:'Lift',talk:lidTalk}]]});
defFind('sp_date',{map:'pigsty',at:[1,4],flags:{c3_done:1,c3_pig:1},name:'TABLE FOR TWO',note:'There is a very small dinner date under a lid at Le Sty. Every time you look, it is going better.',
  pic:()=>{const c=makeCanvas(76,76),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.save();g.translate(-50,-40);DATE.draw(g,20,1);g.restore();return c;}});

// ═════════ UNCLE MORTIMER ═════════ a painting in Granny Oyster's house. His eyes follow you.
/** f: brows 0..1, cheeks 0..1, lids 0..1 (1 shut), px py -1..1 where he looks, sulk */
const morty=(g,ox,oy,k,f)=>{const C='#2c1c34',R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(ox+Math.round(x*k),oy+Math.round(y*k),Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)));};
  for(const s of[-1,1]){const x=32+s*8;g.fillStyle='#fdf6ec';g.beginPath();g.ellipse(ox+x*k,oy+36*k,5.4*k,(4.6-(f.sulk?1.6:0))*k,0,0,7);g.fill();if(f.lids<1){R(x+f.px*2.6-1.8,36+f.py*1.6-2,3.6,4,C);R(x+f.px*2.6-1.6,36+f.py*1.6-1.8,1.2,1.2,'#fff');}
    if(f.lids>0){g.save();g.beginPath();g.rect(ox+(x-7)*k,oy+30*k,14*k,(1.2+10*f.lids)*k);g.clip();g.fillStyle='#eec2a6';g.beginPath();g.ellipse(ox+x*k,oy+36*k,5.8*k,5*k,0,0,7);g.fill();g.restore();R(x-5,31+9.4*f.lids,10,1,C);}else R(x-5,31.4+(f.sulk?1.4:0),10,1,C);
    const b=f.brows*5;for(let i=0;i<9;i++)R(x-4.5+i,29.4-b-(s*(i-4)<0?-.4:.7)*(f.sulk?-1.4:.7)+(i%3===1?-.6:0),1.2,2,'#ece4ec');
    if(f.cheeks>0){g.fillStyle='#e89c88';g.beginPath();g.ellipse(ox+(32+s*13)*k,oy+45*k,(3+f.cheeks*5)*k,(2.6+f.cheeks*4.6)*k,0,0,7);g.fill();g.fillStyle='#f4b8a0';g.beginPath();g.ellipse(ox+(31+s*13)*k,oy+43.6*k,(1.6+f.cheeks*2)*k,(1.2+f.cheeks*1.6)*k,0,0,7);g.fill();}}};
const MORTY=()=>pic('mortybase',64,72,p=>{for(let y=0;y<72;y++)for(let x=0;x<64;x++){const d=Math.hypot((x-26)/40,(y-28)/46),v=1-d+(BAYER[((y&3)<<2)|(x&3)]-.5)*.3;p.set(x,y,v>.62?'#5c7a68':v>.3?'#44605a':v>.02?'#324850':'#263844');}
  p.gpoly([[12,72],[15,61],[25,56],[39,56],[49,61],[52,72]],ramp('#6c3c5c'));p.poly([[27,56],[32,66],[37,56]],'#f8f0e8');p.poly([[29,60],[32,63],[29,66]],'#d83c4c');p.poly([[35,60],[32,63],[35,66]],'#d83c4c');p.rect(31,62,2,2,'#ff7c84');
  const SK=['#b87468','#d89c84','#ecbc9e','#f6d4ba','#fde8d6'];p.ball(16,41,3,4.4,SK);p.ball(48,41,3,4.4,SK);p.ball(32,40,16,18,SK,{dither:.3});
  p.ball(32,43,4,4.4,['#b05c54','#d47c6c','#ec9c88','#f8b8a4','#ffd8c8']);p.set(30,41,'#ffd0bc');p.set(31,41,'#ffd0bc');
  const M=ramp('#e0d8e4');for(const s of[-1,1])p.limb([[32+s*2,49],[32+s*9,50.5],[32+s*15,47],[32+s*18,43]],3.2,1,M);p.rect(29,53,6,1,'#a85848');
  dome(p,32,23,25,17,'#b8543c',{gill:'#ecd4b4',spots:[[-.55,-.42,.15],[-.12,-.7,.13],[.36,-.55,.15],[.72,-.2,.1],[-.24,-.24,.08],[.2,-.18,.09]]});});
const FRAME=(p,w,h)=>{const G5=ramp('#d8a040');p.rect(0,0,w,h,G5[2]);p.rect(0,0,w,2,G5[4]);p.rect(0,0,2,h,G5[3]);p.rect(0,h-2,w,2,G5[1]);p.rect(w-2,0,2,h,G5[1]);p.rect(3,3,w-6,h-6,G5[0]);};
const STARE={won:()=>flag('fi_sp_stare')};
defObj('fi_sp_morty',{w:2,h:1,size:[30,34],art(){},draw(g,x,y,t){const X0=x+1,Y0=y-28;g.drawImage(pic('mortyframe',34,40,p=>{p.at(2,6);p.rect(14,-4,1,3,'#4a3040');p.line(8,1,14,-4,'#8a6a50');p.line(21,1,14,-4,'#8a6a50');FRAME(p,29,31);p.outline();p.at(0,0);}),X0-2,Y0-6);
  g.drawImage(pic('mortysmall',23,25,p=>{const q=MORTY().getContext('2d').getImageData(0,0,64,72).data;for(let j=0;j<25;j++)for(let i=0;i<23;i++){const a=(Math.min(71,Math.floor(j*2.8+1))*64+Math.min(63,Math.floor(i*2.72+1.4)))*4;p.set(i,j,'#'+[q[a],q[a+1],q[a+2]].map(v=>v.toString(16).padStart(2,'0')).join(''));}}),X0+3,Y0+3);
  // two eyes, two pixels each, that go wherever you go. When you turn your back, he blinks.
  const p=World.player;if(!p)return;const sulk=STARE.won()&&!STARE.on,dx=clamp((p.px-x-8)/34,-1,1)*(sulk?-1:1),back=p.dir!=='up'&&far(x+14,y)<70,bl=!sulk&&back&&t%170<9;
  for(const e of[11,17]){g.fillStyle='#fdf6ec';g.fillRect(X0+e-1,Y0+14,4,3);g.fillStyle='#2c1c34';if(bl){g.fillStyle='#dca488';g.fillRect(X0+e-1,Y0+14,4,3);g.fillStyle='#2c1c34';g.fillRect(X0+e-1,Y0+16,4,1);}else g.fillRect(X0+e+Math.round(dx),Y0+(sulk?14:15),2,2);}}});
Scenes.register('fi_sp_stare',{modal:true,enter(){this.over=0;this.win=false;},
  update(){const t=this.t;if(Test.fast){if(t>4)Scenes.pop(true);return;}
    if(this.over){if(t-this.over>(this.win?110:64))Scenes.pop(this.win);return;}
    if(t===90||t===360)Sfx('squeak',{v:.4,r:.6});if(t===200)Sfx('bubble',{v:.5});if(t===300||t===330)Sfx('buzz',{v:.2});if(t===500)Sfx('roll',{v:.4});
    if(t>=640){this.over=t;this.win=true;Sfx('pop');Sfx('squeak',{r:.5});return;}
    if(t>24&&anyKey()){Input.tap=null;this.over=t;Sfx('thud');Input.buzz&&Input.buzz();}},
  draw(){const t=this.t,o=this.over,late=clamp((t-460)/180,0,1),sh=this.win?0:late*Math.sin(t*1.3)*1.2;
    const f={brows:t>90&&t<190?Math.abs(Math.sin((t-90)*.13)):late*.7,cheeks:t>200&&t<290?ease.out((t-200)/20)*(1-ease.in((t-270)/20)):t>360&&t<430?ease.out((t-360)/30)*(1-ease.in((t-410)/20)):late*.8,lids:this.win?((t-o)>8&&(t-o)<26?1:(t-o)>40?.35:0):0,px:0,py:0};
    const fx=t>296&&t<360?(t-296)/64:-1;if(fx>=0){f.px=fx*2-1;f.py=-.2;}if(this.win&&t-o>40){f.px=t-o>70?.9:-.9;f.py=.6;}
    closeUp(148,172,g=>{g.drawImage(pic('stareback',148,172,p=>{for(let y=0;y<172;y++)for(let x=0;x<148;x++)p.set(x,y,(x>>3)&1?'#e8d8dc':'#dccad0');FRAME(p,148,172);for(const[x,y]of[[1,1],[137,1],[1,161],[137,161]]){p.ball(x+5,y+5,5,5,'#f0c060');p.set(x+3,y+3,'#fff4c8');}p.rect(5,5,138,162,'#4a2c28');p.rect(44,153,60,12,'#f0c868');p.rect(44,153,60,1,'#fff0b0');p.rect(44,164,60,1,'#a87430');}),0,0);
      g.save();g.beginPath();g.rect(6,6,136,144);g.clip();g.drawImage(MORTY(),6+Math.round(sh),6,136,153);morty(g,6+Math.round(sh),6,2.125,f);
      if(late>.1&&!this.win)for(let i=0;i<3;i++){const a=(t*.8+i*37)%60;g.fillStyle='#b8ecff';g.fillRect(40+i*31,Math.round(62+a),2,4);g.fillStyle='#fff';g.fillRect(40+i*31,Math.round(62+a),1,1);}
      if(fx>=0)g.drawImage(BugArt.mini('fungus','right',(t>>2)&1),Math.round(-10+fx*150),Math.round(70+Math.sin(t*.2)*7));g.restore();
      T('UNCLE MORTIMER',74,162,9,'#5c3814','center','body',g);});
    if(!o&&t<200){const s='Do not touch anything.';const w=textW(s,20)+32;UI.panel((GW-w)/2,GH-44,w,34,'dark');T(s,GW/2,GH-21,20,'#fff','center');}
    if(o&&!this.win){const k=clamp((t-o)/7,0,1)*(t-o<44?1:Math.max(0,1-(t-o-44)/10));X.fillStyle='#2a1c30';for(let x=0;x<GW;x+=4){const c=Math.sin(x/GW*PI)*40;const h=(GH/2+44)*k-c*(1-k*.2)*.8;if(h>0){X.fillRect(x,0,4,h+(k===1?40:0));X.fillRect(x,GH-h-(k===1?40:0),4,h+40);}}}}});
const stareTalk=async s=>{const n=num('fi_sp_stares');
  if(STARE.won()){if(await s.choose(null,['The sign says: *"UNCLE MORTIMER. He lost a staring contest ONCE."*','He isn\'t looking at you. He isn\'t looking at you *on purpose.*'],['Ask for a rematch','Leave him alone'],{cancel:1})!==0)return;STARE.on=true;}
  else if(await s.choose(null,n?'Uncle Mortimer looks at you. You look at Uncle Mortimer.':['A painting of an old man with a big mushroom hat. His eyes *follow* you.','A small sign says: *"UNCLE MORTIMER. He never lost a staring contest."*'],[n?'Try again':'Stare at him','Look away'],{cancel:1})!==0){if(!n)await s.read('You look away. You are sure that he smiled.');return;}
  const w=await s.scene('fi_sp_stare');STARE.on=false;setFlag('fi_sp_stares',n+1);
  if(!w){await s.read(['You *blinked.* He looks very pleased with himself.','You blinked again. How does he do it?','You blinked. He is made of *paint.* That isn\'t fair.'][Math.min(n,2)]);return;}
  if(STARE.won()){await s.read('He blinked *again.* He wants you to know that there was something in his eye.');return;}
  setFlag('fi_sp_stare');await s.read(['*He blinked!*','A little bag falls out from behind the frame.']);await s.money(150);await s.found('sp_stare');};
extendMap('house_oyster',{objects:[['fi_sp_morty',8,1,{label:'Look',talk:stareTalk}]]});
defFind('sp_stare',{map:'house_oyster',at:[8,1],flags:{c3_done:1},name:'UNCLE MORTIMER',note:'A painting of an old man at Granny Oyster\'s. He never lost a staring contest until he met you. You won by not touching anything at all.',
  pic:()=>pic('picmorty',64,64,p=>{const c=document.createElement('canvas');c.width=64;c.height=72;const g=c.getContext('2d');g.drawImage(MORTY(),0,0);morty(g,0,0,1,{brows:.4,cheeks:0,lids:0,px:0,py:0});const q=g.getImageData(0,4,64,64).data;for(let i=0;i<4096;i++)p.set(i%64,i>>6,'#'+[q[i*4],q[i*4+1],q[i*4+2]].map(v=>v.toString(16).padStart(2,'0')).join(''));})});

// ═════════ THE LINE UNDER THE BED ═════════ a wind-up train on a loop of track. It goes into a shoebox, and it doesn't come out alone.
const RAIL={ox:18,oy:27,w:112,h:64,r:18,l:11,t:11,R:101,b:55},RL=2*(RAIL.R-RAIL.l-2*RAIL.r)+2*(RAIL.b-RAIL.t-2*RAIL.r)+2*PI*RAIL.r,HALT=46,TRAIN={on:0,d:HALT,me:false,n:0};
/** The point d pixels along the track from the top left: [x,y,direction it goes] */
const onRail=d=>{const{r,l,t,R,b}=RAIL,A=R-l-2*r,B=b-t-2*r,Q=PI*r/2;d=((d%RL)+RL)%RL;const arc=(cx,cy,a0,u)=>{const a=a0+u/r;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r,a+PI/2];};let q;
  if(d<A)q=[l+r+d,t,0];else if((d-=A)<Q)q=arc(R-r,t+r,-PI/2,d);else if((d-=Q)<B)q=[R,t+r+d,PI/2];else if((d-=B)<Q)q=arc(R-r,b-r,0,d);else if((d-=Q)<A)q=[R-r-d,b,PI];else if((d-=A)<Q)q=arc(l+r,b-r,PI/2,d);else if((d-=Q)<B)q=[l,b-r-d,-PI/2];else q=arc(l+r,t+r,PI,d-B);
  const c=Math.cos(q[2]),s=Math.sin(q[2]);return[q[0],q[1],Math.abs(c)>.6?(c>0?'right':'left'):s>0?'down':'up'];};
defObj('fi_sp_track',{w:7,h:4,flat:true,solid:false,size:[4,4],art(){},draw(g,x,y){g.drawImage(pic('track',RAIL.w+4,RAIL.h+8,p=>{const N=Math.round(RL/6);for(let i=0;i<N;i++){const[a,b]=onRail(i*RL/N),[c,d]=onRail(i*RL/N+1),nx=-(d-b),ny=c-a,L=Math.hypot(nx,ny);p.line(a-nx/L*4.4,b-ny/L*3.6+5,a+nx/L*4.4,b+ny/L*3.6+5,'#6a4030',2);p.line(a-nx/L*4.4,b-ny/L*3.6+4,a+nx/L*4.4,b+ny/L*3.6+4,'#b87c4c');}
    for(const s of[-1,1])for(let k=0;k<RL*2;k++){const[a,b]=onRail(k/2),[c,d]=onRail(k/2+1),nx=-(d-b),ny=c-a,L=Math.hypot(nx,ny),X=a+s*nx/L*3,Y=b+s*ny/L*2.6+4;p.set(X,Y+1,'#3c3458');p.set(X,Y,k%9<3?'#ffffff':'#b8bcd8');}}),x,y-RAIL.h);}});
const ENG=(d,f)=>pic('eng'+d+f,34,32,p=>{const RD=ramp('#d84848'),BK=ramp('#3c4468'),GD=ramp('#f0b838'),W=(x,y,r)=>{p.ell(x,y,r,r,'#2c2440');p.ell(x,y,r-1.2,r-1.2,'#f0b838');p.line(x+(f?-r+1.6:0),y+(f?0:-r+1.6),x+(f?r-1.6:0),y+(f?0:r-1.6),'#8a5820');};
  if(d==='side'){p.rect(3,22,28,3,BK[1]);p.gpoly([[4,8],[14,8],[14,23],[4,23]],ramp('#3c88c8'));p.rect(2,6,14,3,BK[2]);p.rect(2,6,14,1,BK[4]);p.rect(6,11,6,6,'#fff0b0');p.rect(6,11,6,1,'#fffbe8');p.ball(22,17,9,6,RD);p.rect(14,11,10,12,RD[2]);p.rect(14,11,10,2,RD[4]);p.rect(14,20,14,3,RD[1]);p.rect(18,11,2,12,GD[2]);p.rect(24,11,2,12,GD[2]);p.rect(22,4,4,8,BK[2]);p.rect(20,2,8,3,BK[3]);p.rect(20,2,8,1,BK[4]);p.ball(16.6,9.6,2,2,GD);p.ball(30,16,2,2.4,'#fff6c0');W(8,25,3.6);W(18,25,3.6);W(26,26,2.6);p.poly([[29,23],[33,28],[27,28]],GD[1]);}
  else{const fr=d==='down';p.rect(7,22,20,4,BK[1]);p.rect(8,7,18,16,fr?RD[2]:'#3c88c8');if(fr){p.ball(17,15,8,8,RD);p.ring(17,15,5.6,5.6,GD[2]);p.ball(17,15,3,3,'#fff6c0');p.rect(15,2,5,7,BK[2]);p.rect(13,1,9,3,BK[3]);p.poly([[9,24],[25,24],[21,29],[13,29]],GD[1]);}else{p.rect(6,5,22,3,BK[2]);p.rect(6,5,22,1,BK[4]);p.rect(11,10,12,7,'#fff0b0');}W(8,26,2.6);W(26,26,2.6);}p.outline();});
const CAR=(c,d,f)=>pic('car'+c+d+f,28,20,p=>{const C=ramp(c),W=x=>{p.ell(x,15,2.8,2.8,'#2c2440');p.ell(x,15,1.6,1.6,'#f0b838');p.set(x+(f?1:0),15+(f?0:1),'#8a5820');};if(d==='side'){p.rect(2,5,24,9,C[2]);p.rect(2,5,24,2,C[4]);p.rect(2,12,24,2,C[1]);p.rect(13,7,1,5,C[1]);p.rect(1,12,1,2,'#3c4468');p.rect(26,12,1,2,'#3c4468');W(7);W(21);}else{p.rect(5,5,18,9,C[2]);p.rect(5,5,18,2,C[4]);p.rect(5,12,18,2,C[1]);W(7);W(21);}p.outline();});
const PAL=[['bunny'],['silverfish'],['bedbug'],['clothesmoth']];
const FLUFF=()=>pic('fluff',18,18,p=>{const G_=ramp('#a8a0b8');p.limb([[6,9],[5,3]],1.4,1.6,G_);p.limb([[11,9],[13,3]],1.4,1.6,G_);for(let i=0;i<8;i++)p.ball(9+Math.cos(i*.8)*4,11+Math.sin(i*.8)*3,2.6,2.4,G_);p.ball(9,11,5,4.4,G_,{amb:.3});p.rect(7,10,1,2,'#fff8c0');p.rect(11,10,1,2,'#fff8c0');p.outline();});
const drawTrain=(g,X0,Y0,t)=>{const T=TRAIN,L=[0,1,2].map(i=>({i,q:onRail(T.d-i*25)})).sort((a,b)=>a.q[1]-b.q[1]),f=(T.d>>2)&1;
  for(const{i,q}of L){const x=X0+q[0],y=Y0+q[1]+6,side=q[2]==='left'||q[2]==='right',fl=q[2]==='left',b=T.on?((T.d>>1)+i)&1:0;g.fillStyle='rgba(20,10,40,.35)';g.beginPath();g.ellipse(x,y+1,side?14:10,2.6,0,0,7);g.fill();g.save();g.translate(Math.round(x),Math.round(y-b));
    if(i===0){g.save();if(fl)g.scale(-1,1);g.drawImage(ENG(side?'side':q[2],f),-17,-30);if(side){g.translate(-17,-15);g.scale(Math.cos(t*(T.on?.4:.03))||.1,1);g.drawImage(pic('windkey',12,12,p=>{p.ring(6,3.4,3,2.8,'#f0c858',1.6);p.ring(6,8.6,3,2.8,'#c89440',1.6);p.rect(5,5,3,2,'#fff0b0');p.outline();}),-6,-6);}g.restore();if(T.n>2)g.drawImage(BugArt.mini('clothesmoth',fl?'left':'right',(t>>3)&1),-16,-44+Math.sin(t*.2));}
    else{if(i===1&&T.me)Chars.draw(g,World.player.sprite,0,-2,side?q[2]:q[2],0,{t});
      if(i===2){if(T.n>0)g.drawImage(FLUFF(),-15,-24-((t>>3)&1));if(T.n>1)g.drawImage(BugArt.mini('silverfish',fl?'left':'right',(t>>3)&1),-1,-23+((t>>3)&1));}
      if(i===1&&T.n>3)g.drawImage(BugArt.mini('bedbug',fl?'left':'right',(t>>3)&1),fl?-20:4,-25);
      g.save();if(fl)g.scale(-1,1);g.drawImage(CAR(i===1?'#f0b838':'#58a878',side?'side':'end',f),-14,-17);g.restore();}
    g.restore();if(i===0&&T.on&&t%7===0)World.parts.push({k:'puff',x:x+(side?fl?-7:7:0),y:y-32,vx:0,vy:-.3,g:0,t:0,life:22});}};
const SHOEBOX=()=>pic('shoebox',64,44,p=>{const C=ramp('#c89058'),L=ramp('#e06c50');p.rect(4,14,56,26,C[2]);p.rect(4,14,3,26,C[3]);p.rect(56,14,4,26,C[1]);p.rect(2,8,60,8,L[2]);p.rect(2,8,60,2,L[4]);p.rect(2,14,60,2,L[1]);p.gpoly([[6,2],[58,2],[62,8],[2,8]],[L[2],L[3],L[4],L[4]]);p.line(6,2,58,2,L[4]);p.rect(24,20,20,11,'#fff4dc');p.rect(24,30,20,1,'#c8b088');p.ell(31,26,5,2.6,'#5878c8');p.rect(33,22,4,4,'#5878c8');p.rect(26,28,12,1,'#2c2440');p.rect(40,23,2,5,'#e06c50');for(const s of[0,1]){const x=s?54:5;p.poly([[x,40],[x,26],[x+5,26],[x+5,40]],'#1c1230');p.rect(s?53:10,25,1,15,C[4]);}p.outline();p.behind=true;p.ell(32,40,32,3,'#1c164060');p.behind=false;});
defObj('fi_sp_train',{w:4,h:1,size:[70,34],art(){},label:'Look',light:{x:58,y:-8,r:44,c:'#ffe8b8',a:.95},draw(g,x,y,t){if(!TRAIN.on)drawTrain(g,RAIL.ox*16,RAIL.oy*16,t);}});
defObj('fi_sp_box',{w:3,h:1,size:[64,44],art(){},text:'A shoebox. There is a hole in each end, and it is *dark* in there. Somebody is whispering.',draw(g,x,y,t){const sh=TRAIN.on&&TRAIN.in?Math.round(Math.sin(t*1.3)):0;if(!TRAIN.on)g.drawImage(SHOEBOX(),x-8+sh,y-41);},over(g,x,y,t){if(TRAIN.on){drawTrain(g,RAIL.ox*16,RAIL.oy*16,t);const sh=TRAIN.in?Math.round(Math.sin(t*1.3)):0;g.drawImage(SHOEBOX(),x-8+sh,y+16-41);}}});
/** Lies over the ride so that it can be cut short. */
Scenes.register('fi_sp_ride',{modal:true,update(){World.update();const q=Input.tap;if(this.t>20&&(Input.pressed('a')||Input.pressed('b')||q&&q.y<GH-30)){Input.tap=null;TRAIN.off=true;}},draw(){UI.footer([['b','Get off']]);}});
const TOOT=async s=>{s.sfx('horn',{v:.5,r:1.7});await s.wait(12);s.sfx('horn',{v:.5,r:1.7});await s.wait(18);};
const trainTalk=async s=>{const old=foundIt('sp_train'),p=World.player,tail=(World.tail||[]).filter(f=>!f.hidden),A=t=>s.say('sp_cond',t);if(!old)await s.read('A wind-up train. The *key* is turning, very slowly.');
  if(await s.choose(null,'There is an empty seat behind the engine.',['Get on','Not now'],{cancel:1})!==0)return;
  await A(old?'Ticket, please. You know I *love* a ticket.':'*Ticket,* please!');await s.read(old?'You give him another *candy wrapper.*':'You don\'t have a ticket. You give him a *candy wrapper.*');s.sfx('eat');await s.wait(24);s.sfx('eat',{r:1.2});await s.wait(20);await A(old?'Delicious. *All aboard!*':'Mmm. *First class.* All aboard!');
  const back=[p.x,p.y,p.dir];try{p.hidden=true;tail.forEach(f=>f.hidden=true);Object.assign(TRAIN,{me:true,on:1,d:HALT,n:0,in:0});s.sfx('dig',{r:1.6,v:.5});await s.wait(16);await TOOT(s);const end=HALT+RL*4;let v=0,wasIn=0;TRAIN.off=false;Scenes.push('fi_sp_ride');
    while(TRAIN.d<end){v=Math.min(1.9,v+.03,Math.max(.35,(end-TRAIN.d)*.03));if(Test.fast)v=40;TRAIN.d+=v;if(TRAIN.off&&TRAIN.d<end-60){await s.fadeOut(10);TRAIN.n=4;TRAIN.d=end-50;v=1;wasIn=0;await s.fadeIn(10);}const q=onRail(TRAIN.d-25),inn=q[1]>40&&q[0]>28&&q[0]<76?1:0;if(inn&&!wasIn){s.sfx('door',{v:.3,r:.7});}if(!inn&&wasIn&&TRAIN.n<4){TRAIN.n++;s.sfx('pop',{r:.9+TRAIN.n*.12});}wasIn=TRAIN.in=inn;if(World.t%8===0)s.sfx('tick',{v:inn?.12:.3,r:World.t%16?1.5:1.2});await s.wait(1);}
    TRAIN.d=HALT;if(Scenes.is('fi_sp_ride'))Scenes.pop();await TOOT(s);await s.wait(20);await s.read(old?'Everybody gets off. The dust bunny wants to go *again.*':['You get off. Then a dust bunny gets off. Then *three more* passengers.','You did not see anybody get on.']);}
  finally{if(Scenes.is('fi_sp_ride'))Scenes.pop();Object.assign(TRAIN,{me:false,on:0,d:HALT,n:0,in:0});p.hidden=false;tail.forEach(f=>f.hidden=false);s.place('player',...back);}
  await s.found('sp_train');};
extendMap('highunder',{objects:[['fi_sp_track',RAIL.ox,RAIL.oy,{if:'c4_tri'}],['fi_sp_train',19,27,{if:'c4_tri',talk:trainTalk}],['fi_sp_box',20,30,{if:'c4_tri',label:'Look'}]],
  npcs:[{id:'sp_cond',name:'CONDUCTOR',sprite:'mini:silverfish',x:18,y:26,dir:'right',noturn:true,if:'c4_tri',talk:async s=>s.say('sp_cond',foundIt('sp_train')?'Next train is *right now.* It is always right now.':['This line goes from *here* to *here.* It is very popular.','No food on the train. ...Unless it is *paper.*'])}]});
defFind('sp_train',{map:'highunder',at:[20,27],flags:{c3_done:1,c4_done:1,c4_tri:1},name:'THE LINE UNDER THE BED',note:'You rode a toy train around under the bed. Every time it came out of the shoebox there was somebody new on it.',
  pic:()=>pic('pictrain',36,36,p=>{p.rect(0,0,36,36,'#3a3068');p.rect(0,27,36,9,'#4c4080');for(let i=0;i<7;i++)p.rect(1+i*5.4,31,3,3,'#b87c4c');p.rect(0,31,36,1,'#e8ecf8');const q=ENG('side',0).getContext('2d').getImageData(0,0,34,32).data;p.stamp({w:34,h:32,d:new Uint32Array(q.buffer)},1,2);})});

// ═════════ A CLOUD THAT LOOKS LIKE SOMEBODY ═════════ a cushion on the edge of the sky
const CW=76,CH=64,SOFT=['#8c9ce0','#b0c0f2','#d2defc','#edf3ff','#ffffff'];
/** Any picture as a cloud: soft edges, only whites. src(x,y) gives 0 (empty) or the light there, .01..1 */
const cloudify=src=>{const W=CW,H=CH,m=new Float32Array(W*H),o=new Float32Array(W*H),at=(x,y)=>x<0||y<0||x>=W||y>=H?0:m[y*W+x];for(let y=0;y<H;y++)for(let x=0;x<W;x++)m[y*W+x]=src(x,y);let lo=1,hi=0;for(const v of m)if(v){lo=Math.min(lo,v);hi=Math.max(hi,v);}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let n=0,v=0,c=0;const r=1.6+vnoise(x/3.2,y/3.2,7)*2.6;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const d=i*i+j*j,q=at(x+i,y+j);if(q&&d<=r*r)n++;if(d<=3&&q){v+=q;c++;}}if(!n)continue;
    const deep=at(x,y)?1:.0,b=at(x,y+3)?0:.2,l=at(x-1,y-2)?0:.18;o[y*W+x]=clamp((c?((v/c)-lo)/(hi-lo+.01):.6)*.7+.27+l-b-(deep?0:.04)+(BAYER[((y&3)<<2)|(x&3)]-.5)*.12,.02,.999);}
  return o;};
const shapeOf=(k,f)=>shapeOf[k]||(shapeOf[k]=cloudify((()=>{const q=pxCanvas(CW,CH,f).getContext('2d').getImageData(0,0,CW,CH).data;return(x,y)=>{const i=(y*CW+x)*4;return q[i+3]<99?0:clamp((q[i]*.3+q[i+1]*.59+q[i+2]*.11)/255,.04,1);};})()));
const SHAPES=[()=>shapeOf('potato',p=>{p.ball(36,34,25,16,'#e0e0e0');p.ball(50,30,14,13,'#e8e8e8');for(const[x,y]of[[26,30],[40,40],[50,26]])p.ell(x,y,2,1.4,'#909090');}),
  ()=>shapeOf('shoe',p=>{p.gpoly([[22,12],[40,12],[43,28],[60,34],[67,42],[67,48],[14,48],[14,40],[20,30]],ramp('#d8d8d8'));p.rect(13,48,56,5,'#ffffff');p.rect(13,53,56,2,'#808080');for(const[x,y]of[[40,20],[42,26],[48,30],[54,33]]){p.line(x-7,y+1,x,y-1,'#505050',2);}p.ell(29,14,8,2,'#606060');p.ell(61,43,5,4,'#f8f8f8');}),
  id=>shapeOf('bug_'+id,p=>{const q=BugArt.get(id).getContext('2d').getImageData(0,0,64,64).data;for(let i=0;i<4096;i++)if(q[i*4+3]>99){const v=Math.round(clamp(30+(q[i*4]*.34+q[i*4+1]*.5+q[i*4+2]*.16)*1.25,0,255)).toString(16).padStart(2,'0');p.set(6+i%64,i>>6,'#'+v+v+v);}})];
const SKY={on:false,a:null,b:null,t0:0,k:0,cv:null};
const drawCloud=(g,x,y,t)=>{if(!SKY.on)return;const k=clamp((t-SKY.t0)/110,0,1);if(!SKY.cv)SKY.cv=makeCanvas(CW,CH);if(!SKY.id||t-SKY.lt>1||t<SKY.lt){SKY.lt=t;const q=SKY.cv.getContext('2d'),im=SKY.id||(SKY.id=q.createImageData(CW,CH)),d=new Uint32Array(im.data.buffer),col=SKY.col||(SKY.col=SOFT.map(c=>{const n=parseInt(c.slice(1),16);return(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0;}));
    for(let j=0;j<CH;j++){const w=Math.round(Math.sin(j*.16+t*.03)*(1.2+Math.sin(k*PI)*5));for(let i=0;i<CW;i++){const X=clamp(i+w,0,CW-1),n=vnoise(X/7,j/6,3)*.8+.1,v=(n<k*1.0001?SKY.b:SKY.a);const c=v?v[j*CW+X]:0;d[j*CW+i]=c?col[Math.floor(c*5)]:0;}}q.putImageData(im,0,0);}
  g.globalAlpha=SKY.fade;g.drawImage(SKY.cv,Math.round(x-CW/2+Math.sin(t*.012)*3),Math.round(y-CH/2+Math.sin(t*.02)*1.5));g.globalAlpha=1;};
defObj('fi_sp_seat',{w:1,h:1,flat:true,solid:false,size:[20,14],art(){},label:'Sit',draw(g,x,y,t){g.drawImage(pic('seat',26,18,p=>{const C=ramp('#d86c94');p.poly([[4,7],[13,4],[22,7],[23,13],[13,16],[3,13]],C[1]);p.poly([[4,6],[13,3],[22,6],[23,11],[13,14],[3,11]],C[3]);p.ell(13,9,6.6,2.8,C[2]);p.ell(13,9.4,4.6,1.8,C[1]);p.path([[5,7],[13,4],[21,7]],C[4]);for(const[X,Y]of[[3,12],[23,12]]){p.rect(X-1,Y,2,3,'#f8d868');}p.set(13,9,'#f8d868');p.outline();p.behind=true;p.ell(13,14,11,2.6,'#9a94d850');p.behind=false;}),x-5,y-16);drawCloud(g,x+2,y+62,t);}});
const cloudTalk=async s=>{const b=lead(),n=bugName(b),old=foundIt('sp_cloud'),p=World.player,turn=async(f,w)=>{SKY.a=SKY.b;SKY.b=f;SKY.t0=World.t;s.sfx('spores',{v:.3});await s.wait(w);};
  if(!old)await s.read('Somebody left a cushion here, right on the edge of the sky.');if(p.x!==8||p.y!==38)await s.walk('player',[8,38]);s.face('player','down');
  SKY.on=true;SKY.fade=0;SKY.a=null;SKY.b=null;SKY.t0=World.t;await s.pan(8,41,40);const rise=(async()=>{for(let i=1;i<=30;i++){SKY.fade=i/30;await s.wait(1);}})();
  if(!old||num('fi_sp_sits')%3===0){await turn(SHAPES[0](),150);await rise;await s.read(old?'Clouds go by. A potato again.':'Clouds go by. That one looks like a *potato.*');await turn(SHAPES[1](),150);await s.read(old?'And now the shoe.':'Now it looks like a *shoe.*');}
  const again=G.flags['fi_sp_c_'+b.id];await turn(SHAPES[2](b.id),170);await rise;if(World.follower){World.follower.vz=2.2;World.follower.z=.01;s.sfx('chirp');}await s.wait(20);
  await s.read(!old?['Now it looks like...',`...*${n}?!* That is *${n}!*`]:again?`It's *${n}* again. It looks *just* like the last time.`:`This time it's *${n}!*`);
  setFlag('fi_sp_c_'+b.id);setFlag('fi_sp_sits',num('fi_sp_sits')+1);await turn(null,110);for(let i=30;i--;){SKY.fade=i/30;await s.wait(1);}SKY.on=false;if(!old)await s.read(`Then the wind blows it away. ${n} waves at it for a long time.`);await s.camBack(30);await s.found('sp_cloud');};
extendMap('high',{objects:[['fi_sp_seat',8,38,{talk:cloudTalk}]]});
defFind('sp_cloud',{map:'high',at:[8,38],flags:{c3_done:1,c4_done:1},name:'A CLOUD YOU KNOW',note:'You saw a potato, then a shoe, and then the bug that was walking with you. Your other bugs might have a cloud too.',
  pic:()=>pic('piccloud',40,40,p=>{p.rect(0,0,40,40,'#a8dcf8');p.rect(0,28,40,12,'#dcdcfc');for(const[x,y,a,b]of[[12,25,9,6],[24,23,11,8],[18,17,8,7],[31,27,7,5]])p.ball(x,y,a,b,SOFT,{dither:.4});p.path([[13,16],[8,9],[10,4]],'#fff',2);p.path([[21,13],[24,7],[21,3]],'#fff',2);p.rect(17,18,2,3,'#a8b8ea');p.rect(24,19,2,3,'#a8b8ea');})});

// ═════════ BY CHANCE ═════════
/** Sporeham: five fungus gnats on five parachutes */
defHappening('sp_gnats',{maps:['sporeham'],weight:9,name:'FIVE BRAVE GNATS',pic:'bug:fungus',note:'Five gnats floated down on mushroom caps, and you waved. They all waved back, and one of them forgot to hold on.',
  run(h){const p=World.player,w={x:p.px+8,y:p.py-150,t0:World.t,wave:0};
    h.show({life:1000,draw(g){const T0=World.t,a=T0-w.t0,cx=World.cam.x,cy=World.cam.y;for(let i=0;i<5;i++){let x=w.x-68+i*34+Math.sin(a*.022+i*1.9)*9-cx,y=w.y+a*.24+[0,26,8,34,14][i]-cy,sw=Math.sin(a*.022+i*1.9+.6)*.22,loose=0;const wa=w.wave?T0-w.wave:-1;if(i===2&&wa>40){loose=wa-40;}
        if(y>250)continue;const up=wa>10&&wa<130;g.save();g.translate(Math.round(x),Math.round(y));g.rotate(sw);g.drawImage(pic('para'+i,30,20,p=>{dome(p,15,14,12,10,['#e0605c','#58a8b8','#e8a848','#a070d0','#68b068'][i]);p.outline();}),-15,-16);if(!loose){g.fillStyle='#fff8e8';for(let k=0;k<12;k++){g.fillRect(Math.round(-9+k*.7),k,1,1);g.fillRect(Math.round(9-k*.7),k,1,1);}g.drawImage(BugArt.mini('fungus','left',up?(T0>>2)&1:0),-8,8);if(up){g.fillStyle='#3a2438';g.fillRect(6,8-((T0>>2)&1)*2,3,1);g.fillRect(8,6-((T0>>2)&1)*2,1,2);}}g.restore();
        if(loose){const fall=Math.min(loose,44),d=fall*fall*.034,r=Math.max(0,loose-54)*.9;g.drawImage(BugArt.mini('fungus','left',loose>44?(T0>>1)&1:0),Math.round(x-8+(loose>54?Math.sin(loose*.06)*18:0)),Math.round(y+8+d-r));if(loose<44&&(T0>>2)&1){g.fillStyle='#fff';g.fillRect(Math.round(x-1),Math.round(y+d),1,5);g.fillRect(Math.round(x+3),Math.round(y-2+d),1,5);}}}},
      wish:async s=>{await s.read('Five tiny *gnats* are floating down on mushroom caps. You wave at them.');w.wave=World.t;s.sfx('chirp');s.sfx('heart',{v:.5});await s.wait(46);s.sfx('whistle',{r:.7,v:.6});await s.wait(46);s.sfx('chirp',{r:1.3});await s.wait(60);await s.read(['All five wave back. One of them *lets go* to do it.','It falls. Then it remembers that it has *wings.*']);await h.seen(s,'sp_gnats');}});}});
/** High, High, High: a cloud the size of a pillow */
defHappening('sp_drizzle',{maps:['high'],weight:9,if:'c4_done',name:'A VERY SMALL RAIN CLOUD',note:'A very small cloud rained on you and on nobody else. You cheered it up, and now it has a rainbow.',
  pic:()=>pic('picrain',32,32,p=>{p.rect(0,0,32,32,'#c8d4f4');for(const[x,y,a,b]of[[10,13,7,5],[21,13,7.6,5.4],[15,9,7,6]])p.ball(x,y,a,b,'#8c94b4',{dither:.3});p.rect(12,11,2,3,'#2c2c48');p.rect(19,11,2,3,'#2c2c48');p.path([[14,17],[16,16],[18,17]],'#2c2c48');for(const[x,y]of[[8,21],[13,24],[18,21],[23,25],[10,28],[20,29]])p.rect(x,y,1,3,'#5890e0');p.outline();}),
  run(h){const p=World.player,c={x:p.px+70,y:p.py-70,t0:World.t,glad:0,bye:0};
    h.show({life:1500,draw(g,t){const T0=World.t,a=T0-c.t0,P=World.player,late=t>1380||c.bye;for(let i=Math.min(90,T0-(c.at||c.t0));i-->0;){c.x+=((late?P.px+190:P.px+8)-c.x)*(late?.012:.045);c.y+=((late?P.py-150:P.py-34)-c.y)*(late?.012:.045);}c.at=T0;const x=Math.round(c.x-World.cam.x),y=Math.round(c.y-World.cam.y+Math.sin(a*.05)*1.5),gl=c.glad?clamp((T0-c.glad)/40,0,1):0;
        if(gl<1||T0-c.glad<230){for(let i=0;i<9;i++){const u=(a*1.5+i*17)%40;if(gl>0&&hash2(i,2)<gl){g.fillStyle=CAPS[(i+(a>>4))%8];g.fillRect(x-12+i*3+Math.round(Math.sin(u*.2+i)*2),y+6+Math.round(u*.8),2,2);}else{g.fillStyle=i&1?'#5890e8':'#a8d0ff';g.fillRect(x-12+i*3,y+6+Math.round(u*.85),1,3);}}}
        if(gl>0){const r=clamp((T0-c.glad-30)/60,0,1);['#f07078','#f8b858','#f8f080','#80d888','#70b0f0','#b888f0'].forEach((q,i)=>{g.globalAlpha=.75*r*(late?.4:1);g.strokeStyle=q;g.lineWidth=1.5;g.beginPath();g.arc(x,y+24,34-i*1.5,PI,PI+PI*r);g.stroke();});g.globalAlpha=1;}
        g.drawImage(pic('drizzle'+(gl>.5?1:0),40,28,p=>{const C=gl>.5?SOFT:'#8c94b4';for(const[x,y,a,b]of[[10,17,8,6],[30,17,8,6],[20,18,12,6],[15,11,8,7],[25,10,8,8]])p.ball(x,y,a,b,C,{dither:.3});p.outline(gl>.5?'#8c98cc':undefined);}),x-20,y-16);
        const bl=T0%130<6;g.fillStyle='#2c2c48';if(gl>.5){for(const e of[-6,5]){g.fillRect(x+e-1,y-1,3,1);g.fillRect(x+e-1,y,1,1);g.fillRect(x+e+1,y,1,1);}g.fillRect(x-2,y+3,4,1);g.fillRect(x-3,y+2,1,1);g.fillRect(x+2,y+2,1,1);g.fillStyle='#f4a8b8';g.fillRect(x-9,y+2,2,1);g.fillRect(x+8,y+2,2,1);}else{for(const e of[-6,5]){g.fillRect(x+e,y-(bl?0:2),2,bl?1:3);g.fillRect(x+e+(e<0?-1:1),y-4+(e<0?1:1),2,1);}g.fillRect(x-2,y+2,4,1);g.fillRect(x-3,y+3,1,1);g.fillRect(x+2,y+3,1,1);}},
      wish:async s=>{const i=await s.choose(null,['A very small *rain cloud.* It is raining on you. Only on you.','It looks sad.'],['Ask if it is okay','Open your mouth','Tell it a joke']);
        await s.read(i===0?['You ask if it is okay. Nobody ever asked it that before.']:i===1?['You catch a drop. It tastes like *lemonade.* You tell the cloud.','It did not know that.']:['"What do clouds wear under their pants?"','*"Thunderwear."*']);
        c.glad=World.t;s.sfx('chime');s.sfx('get',{v:.5});await s.wait(130);await s.read('It stops raining. It has a *rainbow!* It did not know it had one of those.');c.bye=1;await h.seen(s,'sp_drizzle');}});}});

// ═════════ SOMEBODY WHO HEARS THINGS ═════════ by the café tables
extendMap('sporeham',{npcs:[{id:'sp_yawn',name:'TIRED MAN',sprite:'man1',x:9,y:38,dir:'left',if:()=>!c3Night(),talk:async s=>{await s.say('sp_yawn',['I didn\'t sleep. Somebody was *clapping* again. Way out in the woods, in the middle of the night.','There\'s nobody out there to clap. And who would they clap for?']);}}]});
}
