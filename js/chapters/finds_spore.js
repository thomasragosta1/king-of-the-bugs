'use strict';
// ─────────────────────────────────────────────────────────────
// finds_spore.js — odd things to discover in Sporeham, Mushroom Hollow and High, High, High.
// None of it has to do with the story. See world/finds.js for how they work.
//   sp_chimes  the mushroom piano (Sporeham)        sp_gary     a lost balloon (Sporeham, High, Sporeham again)
//   sp_shadows the shadow theater (behind the Hollow) sp_skip   skipping stones (the pond)
//   sp_rock    a rock that moves when you're away   sp_dancers  five mushrooms that want to see your hat
//   sp_lids    a lid under a lid (Le Sty)           sp_stare    a staring contest (Granny Oyster's)
//   sp_domino  dominoes under the bed               sp_cloud    a cloud that looks like your best bug
//   sp_gnats   a happening over Sporeham            sp_drizzle  a happening up in the clouds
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
Scenes.register('fi_sp_piano',{modal:true,
  enter(){this.sel=0;this.hit=Array(8).fill(-99);this.ps=[];this.n=0;this.at=0;this.won=0;this.crowd=[lead()&&lead().id||'slug','cricket','slug','fungus','millipede','mayfly','carrion'];},
  play(i){this.sel=i;this.hit[i]=this.t;this.n++;ding(i);const x=17+i*28;for(let k=0;k<3;k++)this.ps.push({x:x+rnd(-8,8),y:92+i*3,vx:rnd(-.3,.3),vy:-.5-rnd(.5),t:0,c:CAPS[i],k:k?'dot':'note'});
    this.at=SONG[this.at]===i?this.at+1:i===SONG[0]?(this.at===2?2:1):0;
    if(this.at===SONG.length){this.at=0;this.done=true;this.won=this.t;Sfx('applause');for(let k=0;k<40;k++)this.ps.push({x:rnd(240),y:rnd(-60,-4),vx:rnd(-.2,.2),vy:rnd(.5,1.2),t:-20,c:pick(CAPS),k:'conf',life:200});}},
  update(){World.t++;for(const q of this.ps){q.t++;q.x+=q.vx+(q.k==='conf'?Math.sin(q.t*.1)*.3:0);q.y+=q.vy;}this.ps=this.ps.filter(q=>q.t<(q.life||50));
    if(Test.fast){if(this.t===3){SONG.forEach(i=>this.play(i));}if(this.t>5)Scenes.pop({n:this.n,done:this.done});return;}
    if(Input.pressed('b')){Sfx('back');Scenes.pop({n:this.n,done:this.done});return;}
    if(Input.repeat('left')){this.sel=(this.sel+7)%8;Sfx('select');}if(Input.repeat('right')){this.sel=(this.sel+1)%8;Sfx('select');}
    if(Input.pressed('a'))this.play(this.sel);if(Input.tap&&Input.tap.y>90&&Input.tap.y<390){this.play(clamp(Math.floor((Input.tap.x-6)/56),0,7));Input.tap=null;}},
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
    X.globalAlpha=1;X.restore();UI.footer([['a','Play'],['b','Done']]);}});
const PIANOTALK=async s=>{if(!foundIt('sp_chimes'))await s.read('Eight mushrooms on a log, big to small. A drop of water hits one. *Ding.*');const r=await s.scene('fi_sp_piano')||{};if(!r.n)return;PIANO.fans=World.t;PIANO.off=null;PIANO.wild=!!r.done;
  if(r.done&&!flag('fi_sp_song')){setFlag('fi_sp_song');await s.read(['You played the whole song! The bugs go crazy.','Somebody throws money. It hits you in the head.']);await s.money(120);}
  else if(!foundIt('sp_chimes'))await s.read('You look up. There is a crowd. They all act like they were just walking by.');
  PIANO.off=World.t;await s.found('sp_chimes');};
extendMap('sporeham',{objects:[['fi_sp_piano',15,10,{talk:PIANOTALK}]]});
defFind('sp_chimes',{map:'sporeham',at:[15,10],flags:{c3_done:1},name:'THE MUSHROOM PIANO',note:'Eight mushrooms on a log, and every one of them is a note. You gave a small concert, and bugs came.',
  pic:()=>pic('picpiano',30,30,p=>{p.rect(0,0,30,30,'#46307a');p.rect(0,24,30,6,'#8a5c3c');p.rect(0,24,30,1,'#c89868');[[7,0,7,5.4,13],[16,3,5.4,4.4,10],[24,5,4.2,3.6,7]].forEach(([x,c,rx,ry,h])=>{p.rect(x-1,24-h,3,h,'#f0e0cc');dome(p,x,24-h,rx,ry,CAPS[c]);});p.outline();})});

// ═════════ GARY ═════════ a tale in three places: a poster on the lookout, a balloon up in the sky, and the poster again
const BALLOON=()=>pic('gary',24,28,p=>{p.ball(11.5,11,9.6,10.4,'#e83c50',{dither:.4});p.clip();p.ell(7,6,2,2.8,'#ff9aa0');p.set(6,5,'#fff');p.set(7,4,'#fff');p.unclip();p.poly([[9.5,25],[11.5,21],[14,25]],'#a82440');const D='#4a1428';for(const x of[8,14]){p.rect(x,9,2,3,D);p.set(x,9,'#fff');}p.path([[7,15],[9,17],[12,18],[15,17],[17,15]],D);p.outline();});
/** Him on his string. x,y is where the string is tied. */
const drawGary=(g,x,y,t,len=26,k=1,lean=0)=>{const w=Math.sin(t*.035)*3+lean,b=Math.sin(t*.05)*1.5,top=y-len+b;g.fillStyle='#f4ecd8';for(let i=0;i<=len;i++){const u=i/len;g.fillRect(Math.round(x+w*u+Math.sin(u*5+t*.04)*1.4*u*(1-u)*3),Math.round(y-i+b*u),1,1);}
  const im=BALLOON();g.save();g.translate(Math.round(x+w),Math.round(top));g.rotate(w*.02);g.drawImage(im,Math.round(-12*k),Math.round(-26*k),24*k,28*k);g.restore();};
const GARY={puff:null};
defObj('fi_sp_poster',{w:1,h:1,size:[28,38],art(){},label:'Read',draw(g,x,y,t,o){const home=flag('fi_sp_gary')===2;
  g.drawImage(pic('poster'+home,30,38,p=>{const W=ramp('#9a6844');p.rect(13,18,4,18,W[2]);p.rect(13,18,1,18,W[4]);p.rect(16,18,1,18,W[1]);p.rect(3,2,24,24,'#fbf4e0');p.rect(3,24,24,2,'#e0d0ac');p.rect(25,2,2,24,'#ece0c0');
    if(home){word(p,5,4,'FOUND','#3c8c54');}else word(p,7,4,'LOST','#3a50b0');
    p.ell(15,14,4,4.6,'#e84858');for(const[a,b,c,d]of[[12,12,17,11],[11,15,18,14],[12,17,17,17]])p.line(a,b,c,d,'#ff8a90');p.set(13,13,'#4a1428');p.set(16,13,'#4a1428');p.path([[13,15],[14,16],[16,16],[17,15]],'#4a1428');p.path([[15,19],[16,21],[14,23]],'#6a6a80');p.rect(14,1,2,2,'#e8b038');p.outline();p.behind=true;p.ell(15,35,8,2,'#1c164050');p.behind=false;}),x-7,y-37);
  if(home||GARY.puff!==null){const k=home?1:clamp(GARY.puff,.12,1);drawGary(g,x+8,y-35,t,22,k,3);if(home){g.fillStyle='#fff';for(let i=0;i<3;i++)g.fillRect(x+6,y-37+i*2,5,1);}}}});
defObj('fi_sp_gary',{w:1,h:1,size:[24,40],art(){},label:'Look',draw(g,x,y,t){drawGary(g,x+9,y-5,t,24,1,5);g.fillStyle='#f4ecd8';g.fillRect(x+7,y-6,5,1);g.fillStyle='#f8d048';g.fillRect(x+5,y-9,4,4);g.fillStyle='#a87820';g.fillRect(x+5,y-6,4,1);}});
const garyPoster=async s=>{if(flag('fi_sp_gary')===2){await s.read(['The poster says *FOUND* now.','Somebody added, very small: *"He is grounded until Friday. Please do not talk to him."*']);return;}
  await s.read(['A poster, done in crayon. *"LOST: GARY. He is red. He is a balloon."*','*"Last seen: going UP."*']);};
const garyUp=async s=>{await s.read(['A red *balloon.* His string is caught on the edge of the cloud, and somebody drew a face on him.','There is a tag on the string. It says *GARY.*']);
  if(await s.choose(null,'He looks like he has been up here for a while.',['Take him down','Leave him'],{cancel:1})!==0){await s.read('Gary keeps smiling. It is the only face he has.');return;}
  setFlag('fi_sp_gary',1);s.refresh();s.sfx('squeak');s.burst([44,48],'puff',4);await s.wait(20);await s.read('*Pffffffffft.* You let the air out, fold Gary up, and put him in your pocket. He is still smiling.');};
const garyKid=async s=>{if(flag('fi_sp_gary')===2){await s.say('sp_nibs',"He says he's sorry. He *always* says that.");return;}
  await s.say('sp_nibs',['I come up here every day to look for him.','...What is that in your pocket? Is that *GARY?!*']);await s.jump('sp_nibs',2.6);
  GARY.puff=.12;for(let i=1;i<=5;i++){s.sfx(i%2?'whoosh':'squeak',{v:.6});const a=GARY.puff,b=i/5;for(let k=1;k<=12;k++){GARY.puff=lerp(a,b,ease.out(k/12));await s.wait(1);}await s.wait(8);}
  setFlag('fi_sp_gary',2);GARY.puff=null;s.refresh();s.burst([48,7],'heart',8);s.sfx('heart');await s.wait(30);
  await s.say('sp_nibs',['You went *UP,* Gary. We talked about UP.','You are *grounded.*']);await s.read('She ties him to the poster. Then she ties him to it four more times.');
  await s.say('sp_nibs','Thank you for bringing him home. You can have my second best rock.');await s.give('shinyrock',1);await s.found('sp_gary');};
extendMap('sporeham',{objects:[['fi_sp_poster',48,9,{talk:garyPoster}]],npcs:[{id:'sp_nibs',name:'NIBS',sprite:'mini:ladylarva',x:49,y:9,dir:'left',if:'fi_sp_gary',talk:garyKid}]});
extendMap('high',{objects:[['fi_sp_gary',44,49,{if:'!fi_sp_gary',talk:garyUp}]]});
defFind('sp_gary',{map:'sporeham',at:[49,9],flags:{c3_done:1,c4_done:1},name:'GARY',note:'He went up, because he is a balloon. You found him in the sky and brought him home. Now he is grounded until Friday.',
  pic:()=>pic('picgary',32,32,p=>{p.rect(0,0,32,32,'#a8dcf8');p.ell(6,27,8,4,'#fff');p.ell(15,30,9,4,'#fff');p.ball(17,13,9.6,10.4,'#e83c50',{dither:.4});p.ell(13,8,2,2.8,'#ff9aa0');p.poly([[15,27],[17,23],[20,27]],'#a82440');for(const x of[14,20]){p.rect(x,11,2,3,'#4a1428');p.set(x,11,'#fff');}p.path([[13,17],[15,19],[18,20],[21,19],[23,17]],'#4a1428');}),
  tryIt:async()=>{Test.picks=[0];World.load('high',43,49,'right');await Test.run(2,false);World.interact();await Test.settle();World.load('sporeham',49,10,'up');await Test.run(2,false);World.interact();}});

// ═════════ THE LITTLE SHADOW THEATER ═════════ through a gap in the trees, top left of the Hollow
const LAMP=[9*16+8,9*16+2],SHOW={act:null,t0:0,clap:0,hop:-1};
{const m=MAPS.hollow;m.auto=m.auto.filter(o=>!(o[1]===7&&o[2]===16));}
/** The gap: dark, with a light moving about somewhere behind it */
defObj('fi_sp_gap',{w:1,h:1,solid:false,size:[34,40],art(){},light:{x:8,y:-12,r:34,c:'#ffc870',a:.9,flicker:true},draw(g,x,y,t){
  g.drawImage(pic('gap',36,44,p=>{const S=ramp('#cbbcd8');p.poly([[7,42],[8,20],[12,10],[18,7],[25,10],[29,20],[30,42]],'#1c1636');p.poly([[11,42],[12,24],[18,14],[24,24],[26,42]],'#2c2048');
    p.limb([[9,42],[8,28],[11,14]],3.6,2.4,S);p.limb([[28,42],[30,27],[26,13]],3.8,2.4,S);dome(p,9,13,10,8,'#7c78c4',{gill:'#58b8b0'});dome(p,28,12,9,7,'#4a8c94',{gill:'#58b8b0'});p.outline();}),x-10,y-43);
  const k=.6+Math.sin(t*.13)*.14+Math.sin(t*.31)*.1,a=Math.sin(t*.021)*2.4;// a small light, far back between the trunks, and what it throws on the ground
  for(const[r,q,c]of[[9,.16,'#ff9040'],[6.4,.24,'#ff9c48'],[4,.42,'#ffb860'],[2.2,.8,'#ffdc88'],[1.1,1,'#fff8e0']]){g.globalAlpha=q*k;g.fillStyle=c;for(let j=-Math.ceil(r);j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j))*.8);if(w>0)g.fillRect(Math.round(x+8+a-w),Math.round(y-15+j),w*2+1,1);}}
  g.globalAlpha=k*.3;g.fillStyle='#ffb860';for(let j=0;j<9;j++)g.fillRect(Math.round(x+8+a*.4-3-j*.7),y-5+j,Math.round(7+j*1.4),1);g.globalAlpha=1;}});
/** Hand shadows, 72×56, all in one dark color. f: 0..1 how far the wings, ears or jaws are open */
const HAND='#4a2a44';
const shadowOf=(k,f)=>pic('hand'+k+f,72,56,p=>{const u=f/3,c=HAND;
  if(k===0){const w=-16+u*26;for(const s of[-1,1])p.poly([[36,30],[36+s*12,24+w*.5],[36+s*32,20+w],[36+s*30,27+w*.9],[36+s*22,30+w*.6],[36+s*20,34+w*.5],[36+s*10,36]],c);p.ell(36,32,6,7,c);p.ell(36,24,4.4,4.4,c);p.poly([[33,37],[39,37],[42,48],[30,48]],c);p.poly([[39,22],[46,24],[39,27]],c);}
  if(k===1){p.ell(38,36,13,11,c);p.ell(28,40,8,7,c);p.limb([[40,28],[42-u*8,16],[40-u*18,6+u*5]],4.4,3,[c]);p.limb([[47,30],[52+u*5,18],[54+u*14,8+u*6]],4.4,3,[c]);p.poly([[28,56],[30,42],[52,42],[56,56]],c);p.set(31,35,'#fbe0a8');p.ell(32,35,1.6,1.8,'#fbe0a8');}
  if(k===2){const o=2+u*9;p.ell(36,40,17,13,c);p.rect(24,44,24,12,c);for(const s of[-1,1]){p.limb([[36+s*8,30],[36+s*(14+o),20],[36+s*(10+o),8],[36+s*(3+o*.8),3]],4,1.6,[c]);p.limb([[36+s*(12+o*.9),14],[36+s*(5+o*.6),12]],2.2,1,[c]);p.ell(36+s*12,34,1.6,1.6,'#fbe0a8');}}});
let ghost=null,all=null;
/** The flat dark shape of anybody: f draws them into a 40×44 picture with their feet at 20,38 */
const silhouette=f=>{const c=ghost||(ghost=makeCanvas(40,44)),q=c.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,40,44);q.imageSmoothingEnabled=false;f(q);q.globalCompositeOperation='source-in';q.fillStyle=HAND;q.fillRect(0,0,40,44);q.globalCompositeOperation='source-over';return c;};
defObj('fi_sp_sheet',{w:5,h:1,size:[104,74],art(){},label:'Perform',light:{x:40,y:-36,r:84,c:'#ffe0a0',a:1},draw(g,x,y,t){const ox=x-12,oy=y-74;
  g.drawImage(pic('sheet',104,78,p=>{const S=ramp('#cbbcd8');for(const X of[7,96]){p.limb([[X,74],[X+(X<50?1:-1),40],[X,12]],4,2.8,S);dome(p,X,14,8,8,X<50?'#d8688c':'#8c74d0',{gill:'#58b8b0'});}
    p.path([[8,17],[30,20],[52,21],[74,20],[95,17]],'#8a7050');for(let i=0;i<78;i++)for(let j=0;j<49;j++){const e=48+Math.sin(i*.24)*1.6,X=13+i,Y=20+j+Math.round(Math.sin(i/77*PI)*1.4);if(j>e)continue;const d=Math.hypot((i-39)/44,(j-23)/30),f=Math.sin(i*.17+Math.sin(j*.05)*1.2),v=1-d*.85+f*.1+(BAYER[((Y&3)<<2)|(X&3)]-.5)*.16;p.set(X,Y,j<2?'#fff4d0':v>.78?'#fff0c0':v>.52?'#fbe0a8':v>.28?'#ecc48c':'#cf9c78');}
    for(const X of[14,33,52,71,89]){p.rect(X,17+Math.round(Math.sin((X-13)/77*PI)*2),2,5,'#c87848');p.set(X,17+Math.round(Math.sin((X-13)/77*PI)*2),'#f0b080');}p.outline();}),ox,oy-2);
  g.save();g.beginPath();g.rect(ox+13,oy+20,78,47);g.clip();const cx=ox+52,by=oy+69;
  if(SHOW.act!==null){const k=SHOW.act,a=t-SHOW.t0,f=[0,1,2,3,3,2,1,0][Math.floor(a/(k===2?4:5))%8],up=ease.out(a/14);g.globalAlpha=.86;g.drawImage(shadowOf(k,f),Math.round(cx-36+(k===0?Math.sin(a*.05)*10:0)),Math.round(by-56+(1-up)*50-(k===0?4+Math.sin(a*.09)*4:0)));}
  else{const show=(e,f)=>{const d=LAMP[1]-(e.py+15);if(d<6||e.py<5*16-2)return;const k=clamp(46/d,1,3),X=cx+(e.px+8-LAMP[0])*Math.min(k,2);if(!all)all=makeCanvas(78,48);const q=all.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(silhouette(f),Math.round(X-20*k)-(ox+13),Math.round(by-1-38*k-(e.z||0)*k)-(oy+20),Math.round(40*k),Math.round(44*k));};if(all)all.getContext('2d').clearRect(0,0,78,48);
    const fr=e=>e.moving?[1,0,2,0][Math.floor(e.anim*2)%4]:0;for(const e of World.tail||[])if(!e.hidden&&e.bug)show(e,q=>q.drawImage(BugArt.mini(e.bug,e.dir,(t>>4)&1),12,22));const p=World.player;if(p&&!p.hidden)show(p,q=>Chars.draw(q,p.sprite,20,38,p.dir,fr(p),{t}));if(all){g.globalAlpha=.8;g.drawImage(all,ox+13,oy+20);}}
  g.restore();g.globalAlpha=1;}});
defObj('fi_sp_lamp',{w:1,h:1,size:[24,30],art(){},light:{x:8,y:-16,r:56,c:'#ffd080',a:.95,flicker:true},draw(g,x,y,t){g.drawImage(pic('lampstump',24,30,p=>{const W=ramp('#96643c');p.rect(5,19,14,8,W[2]);p.rect(5,19,3,8,W[3]);p.rect(16,19,3,8,W[1]);p.ell(12,27,8,2,W[1]);p.ell(12,19,7,2.4,'#e0b888');p.ring(12,19,3.4,1.2,'#b88858');p.rect(8,6,9,12,'#ffe8a0');p.rect(8,6,9,2,'#fff8d8');p.rect(7,16,11,2,'#5a5468');p.rect(7,4,11,2,'#5a5468');p.rect(9,2,7,2,'#7a748c');p.rect(12,6,1,10,'#c89850');p.outline();p.behind=true;p.ell(12,27,10,2,'#1c164058');p.behind=false;}),x-4,y-28);
  const f=Math.sin(t*.3)*.8;g.fillStyle='#ff9c38';g.fillRect(x+7,Math.round(y-17-f),3,4);g.fillStyle='#fff';g.fillRect(x+8,Math.round(y-15-f*.5),1,2);}});
defObj('fi_sp_stool',{w:1,h:1,size:[18,14],solid:false,variants:3,art(p,o,v){p.rect(7,6,4,6,'#e8dcd0');p.rect(7,6,1,6,'#fff');dome(p,9,6,6.4,4,['#d8688c','#e0a050','#8c74d0'][v],{gill:'#58b8b0'});p.outline();p.behind=true;p.ell(9,12,6,1.6,'#1c164058');p.behind=false;}});
const SEATS=[[5,6,'slug'],[7,7,'cricket'],[4,8,'millipede'],[6,9,'shroomfly'],[13,6,'fungus'],[11,7,'grub'],[14,8,'mayfly'],[12,9,'carrion']],WHISPER=['Shh! It\'s *starting.*',"I come every night. I still don't know what it's *about.*",'Down in *front!*','I brought snacks. I ate the snacks.','The *rabbit* is my favorite. It makes me cry every time.','I\'m going to be in a show one day.','Is it over? I only live for *one day.*','You are blocking the *screen.* ...Oh. You ARE the show.'];
/** What happens when somebody steps in front of the lamp */
const perform=async s=>{const L=['Bird','Rabbit','Stag beetle','Just stand there'];if(!foundIt('sp_shadows'))await s.read(['A bedsheet, a lamp, and a crowd of bugs. Your *shadow* is up on the screen.','Everybody is looking at you.']);
  if(World.player.x!==9||World.player.y!==6)await s.walk('player',[9,6]);s.face('player','up');
  for(let n=0;n<5;n++){const k=await s.choose(null,n?'They want *more.*':'What do you do with your hands?',n?[...L,'Take a bow']:L,n?{cancel:4}:{});if(k===4)break;
    if(k<3){SHOW.act=k;SHOW.t0=World.t;s.sfx(['whoosh','rustle','whoosh'][k],{v:.6});for(let i=0;i<4;i++){await s.wait(26);if(k===2)s.sfx('click',{r:.6});if(k===0)s.sfx('whoosh',{v:.25,r:1.3});}
      SHOW.clap=World.t;s.sfx('applause',{v:.6});await s.wait(34);await s.read(['The bird flaps its wings. The crowd goes *ooooh.*','The rabbit wiggles its ears. Somebody in the back starts to cry.','The jaws go *snap!* The front row jumps.'][k]);SHOW.act=null;}
    else{await s.wait(70);await s.read('You just stand there.');await s.wait(50);SHOW.clap=World.t;SHOW.wild=World.t;s.sfx('crowd');s.sfx('applause');for(const[x,y]of SEATS)s.burst([x,y],'heart',3);await s.wait(50);await s.read('They go *WILD.* It is the best thing they have ever seen.');
      if(!flag('fi_sp_coins')){setFlag('fi_sp_coins');await s.money(80);}}
    await s.found('sp_shadows');}
  await s.jump('player',1.6);};
defMap('fi_sp_show',{name:'THE LITTLE SHADOW THEATER',theme:'spore',music:'night',bg:'hollow',weather:'fireflies',light:'#5c5aa4',lantern:0,start:[9,13],startDir:'up',nocompanion:true,legend:{M:{t:'grass',obj:'ch03_tree'}},gates:{gap:[9,13]},
  rows:['MMMMMMMMMMMMMMMMMMM','MMMMMMMMMMMMMMMMMMM','MMMMMMMMMMMMMMMMMMM','MMMMM.........MMMMM','MMMM...........MMMM','MMM.....===.....MMM','MMM....=====....MMM','MMM.....===.....MMM','MMM.....===.....MMM','MMM.....===.....MMM','MMM.....===.....MMM','MMM.....===.....MMM','MMMM....===....MMMM','MMMMMM..===..MMMMMM','MMMMMMMM===MMMMMMMM','MMMMMMMM===MMMMMMMM','MMMMMMMMMMMMMMMMMMM'],
  objects:[['fi_sp_sheet',7,4,{talk:perform}],['fi_sp_lamp',9,9,{}],['glowshroom',4,5,{}],['glowshroom',14,5,{}],['mushroom_s',4,10,{}],['mushroom_s',14,10,{}],...SEATS.map(([x,y])=>['fi_sp_stool',x,y,{}])],
  npcs:SEATS.map(([x,y,id],i)=>({id:'sp_aud'+i,name:'AUDIENCE',sprite:'mini:'+id,x,y,dir:x<9?'right':'left',noturn:true,talk:s=>s.say('sp_aud'+i,WHISPER[i])})),
  exits:[{x:8,y:14,w:3,h:1,to:'hollow',at:[7,17],dir:'down',fixed:true}],
  drawOver(g,cx,cy,t){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.1+Math.sin(t*.1)*.015;g.fillStyle='#ffd890';g.beginPath();g.moveTo(LAMP[0]-3,LAMP[1]-12);g.lineTo(LAMP[0]+3,LAMP[1]-12);g.lineTo(9*16+8+39,5*16-8);g.lineTo(9*16+8-39,5*16-8);g.fill();g.restore();},
  update(W){const c=W.t-SHOW.clap,w=W.t-(SHOW.wild===undefined?-999:SHOW.wild)<150;for(const e of W.ents){if(!/^sp_aud/.test(e.id))continue;const i=+e.id.slice(6);if(e.z<=5){e.z=5;e.vz=0;if(SHOW.clap&&c>=0&&c<(w?150:60)&&(c+i*5)%(w?13:19)===0)e.vz=w?2.2:1.5;}}}});
extendMap('hollow',{objects:[['fi_sp_gap',7,16,{}]],exits:[{x:7,y:16,w:1,h:1,to:'fi_sp_show',at:[9,13],dir:'up',fixed:true}]});
defFind('sp_shadows',{map:'fi_sp_show',at:[9,4],flags:{c3_done:1},name:'THE LITTLE SHADOW THEATER',note:'Behind a gap in the trees, bugs sit and watch shadows on a bedsheet. For one night, the show was you.',
  pic:()=>pic('picshow',72,72,p=>{p.rect(0,0,72,72,'#fbe0a8');p.ell(36,34,30,28,'#fff0c0');const c=HAND;p.ell(38,44,13,11,c);p.ell(28,48,8,7,c);p.limb([[40,36],[40,22],[36,10]],4.4,3,[c]);p.limb([[47,38],[54,26],[60,16]],4.4,3,[c]);p.poly([[26,72],[30,50],[52,50],[58,72]],c);p.ell(32,43,1.6,1.8,'#fbe0a8');})});

// ═════════ SOMEBODY IN THE POND ═════════ a pile of flat stones on the far shore
/** Something you play right in the picture: the world stays on the screen. o:{update(toy),draw(g,toy),done} */
Scenes.register('fi_sp_toy',{modal:true,enter(o){this.o=o;if(o.start)o.start(this);},update(){World.t++;World.updParts();this.o.update(this);},
  draw(){X.save();X.scale(2,2);X.translate(-Math.round(World.cam.x*2)/2,-Math.round(World.cam.y*2)/2);this.o.draw(X,this);X.restore();if(this.o.hud)this.o.hud(this);}});
const PEBBLE=()=>pic('pebble',9,7,p=>{p.ball(4,3,3,1.8,'#a8a4b8',{dither:.3});p.set(3,2,'#f0eef8');p.outline();});
defObj('fi_sp_stones',{w:1,h:1,size:[20,16],art(p){const L=[[5,12,4,2.2,'#8c88a0'],[13,12,4,2.2,'#a09078'],[9,10,4.4,2.2,'#98a4b0'],[8,7,3.6,1.8,'#b4a89c'],[10,4.6,2.8,1.6,'#a8a4b8']];for(const[x,y,a,b,c]of L){p.ell(x,y+1,a,b,ramp(c)[0]);p.ball(x,y,a,b,c,{dither:.3});p.set(x-2,y-1,'#f4f0f8');}p.outline();p.behind=true;p.ell(10,14,9,1.8,'#1c164058');p.behind=false;}});
/** One flight across the water. toy.r = how many times it skipped. best: how many the stone does by itself (the one that comes back) */
const flight=(x0,y,dir,auto)=>({
  start(q){q.x=x0;q.y0=y;q.n=0;q.u=0;q.len=22;q.h=20;q.dur=22;q.y=y;q.press=-99;q.early=false;q.pops=[];q.wait=0;q.sink=0;},
  update(q){const T=q.t,W=Math.max(4,9-q.n*.6);q.pops=q.pops.filter(k=>T-k.t<46);if(q.sink){if(T-q.sink>40)Scenes.pop(q.n);return;}
    const left=q.dur*(1-q.u);if(!auto&&(Input.pressed('a')||Input.tap)){Input.tap=null;if(q.n||q.u>.25){if(left<=W+3||q.wait)q.press=T;else q.early=true;}}
    if(Test.fast&&!auto)q.press=T;
    if(q.wait){q.wait--;if(T-q.press<=W){q.wait=0;this.skip(q);}else if(!q.wait)this.drown(q);return;}
    q.u+=1/q.dur;q.x+=dir*q.len/q.dur;q.y=y-q.h*4*q.u*(1-q.u)-(q.n?0:8*(1-q.u));
    if(q.u>=1){q.y=y;if(auto?q.n<auto:!q.early&&T-q.press<=W+3)this.skip(q);else if(auto){Sfx('knock',{v:.5,r:1.5});Scenes.pop(q.n);}else if(q.early)this.drown(q);else q.wait=Math.round(W);}},
  skip(q){q.n++;q.u=0;q.early=false;q.press=-99;q.pops.push({x:q.x,n:q.n,t:q.t});Sfx('drip',{r:.8+q.n*.09});Sfx('splash',{v:.22,r:1.4});World.burst(q.x,y,'ring',1,{v:0,vy:0,g:0,life:26});World.burst(q.x,y-2,'drop',5,{c:'#d8f0ff',v:.8});if(auto){q.len=(q.goal||140)/auto;q.h=11;q.dur=15;if(q.n===auto){q.len=14;q.h=13;q.dur=16;}}
    else{const k=Math.pow(.9,q.n);q.len=27*k;q.h=17*k;q.dur=Math.max(13,Math.round(24*k));if(q.x<39.6*16){q.sink=q.t;}}},
  drown(q){q.sink=q.t;q.gone=true;Sfx('splash',{v:.7});World.burst(q.x,y-2,'drop',12,{c:'#c8e8ff',v:1.2});World.burst(q.x,y,'ring',2,{v:0,vy:0,g:0,life:34});},
  draw(g,q){if(!q.gone){if(!auto&&!q.sink){const left=q.wait?0:q.dur*(1-q.u),lx=q.x+dir*q.len*(1-q.u),hot=left<=Math.max(4,9-q.n*.6)+3;g.strokeStyle=hot?'#ffe060':'rgba(255,255,255,.75)';g.lineWidth=1;g.beginPath();g.ellipse(lx,y,4+left*.55,2+left*.26,0,0,7);g.stroke();}
      g.fillStyle='rgba(30,24,80,.35)';g.beginPath();g.ellipse(q.x,y+1,3.4,1.4,0,0,7);g.fill();g.drawImage(PEBBLE(),Math.round(q.x-4),Math.round(q.y-5));}
    for(const k of q.pops){const a=q.t-k.t,z=Math.min(1,a/6);X.globalAlpha=clamp(2-a/23,0,1);H(String(k.n),k.x,y-10-ease.out(a/30)*12,Math.round(5+z*3+(k.n>4?2:0)),k.n>4?'#ffe060':'#fff','center');X.globalAlpha=1;}},
  hud(q){if(auto||q.told>240)return;q.told=(q.told||0)+1;const s='Press '+(Input.mode==='touch'?'A or tap':Input.label('a'))+' when it hits the water';const w=textW(s,20)+32;UI.panel((GW-w)/2,GH-52,w,34,'dark');T(s,GW/2,GH-29,20,'#fff','center');}});
const skipStones=async s=>{const best=num('fi_sp_skips'),p=World.player,n=num('fi_sp_throws');
  if(await s.choose(null,best?`Flat stones, in a neat pile. Your best throw is *${best}.*`:'Flat stones, in a neat pile. The pond is very still.',['Throw one','Not now'],{cancel:1})!==0)return;
  if(p.x!==49||p.y!==37)await s.walk('player',[49,37]);s.face('player','left');await s.wait(8);s.sfx('whoosh');p.vz=1.6;p.z=.01;const y=37*16+7,r=await s.scene('fi_sp_toy',flight(p.px,y,-1,0))||0;
  setFlag('fi_sp_throws',n+1);if(r>best)setFlag('fi_sp_skips',r);await s.wait(20);
  if(r<1){await s.read('*Plop.* It just sinks.');if(n<1)return;}else await s.read(r===1?'*One* skip!':`*${r}* skips!${r>best&&best?' That is your *best* one yet.':''}`);
  if(r<3&&n<1&&!foundIt('sp_skip')){await s.read('The water goes still again.');return;}
  // and then it comes back, one better
  const k=Math.max(r,num('fi_sp_skips'),2)+1;await s.wait(60);s.sfx('drip');await s.wait(26);const f=flight(40.4*16,y,1,k),st=f.start;f.start=q=>{st(q);q.goal=p.px-6-40.4*16-26;q.len=12;};await s.scene('fi_sp_toy',f);s.burst([48.6,37],'dust',6);await s.wait(24);await s.emote('player','?',50);
  if(!foundIt('sp_skip'))await s.read(['Your stone comes *back.*',`It skipped *${k}* times. You look at the man on the dock. He shakes his head. It was not him.`]);else await s.read(`It comes back. *${k}* skips. One better than you, as always.`);
  // …almost nobody
  PEEK.t=World.t;await s.wait(96);PEEK.t=-999;s.sfx('bubble');await s.wait(16);await s.found('sp_skip');};
const PEEK={t:-999};
defObj('fi_sp_peek',{w:1,h:1,solid:false,size:[4,4],art(){},draw(g,x,y,t){const a=t-PEEK.t;if(a<0||a>110)return;const k=a<16?ease.out(a/16):a>84?1-ease.in((a-84)/14):1,h=Math.round(9*k);if(h<1)return;g.save();g.beginPath();g.rect(x-4,y-22,26,18);g.clip();const im=BugArt.mini('backswim','right',(a>>4)&1);g.drawImage(im,x,y-4-h);g.restore();g.fillStyle='rgba(220,244,255,.8)';const w=9+Math.sin(t*.12);g.fillRect(Math.round(x+8-w),y-4,Math.round(w*2),1);}});
extendMap('hollow',{objects:[['fi_sp_stones',50,37,{label:'Look',talk:skipStones}],['fi_sp_peek',44,37,{}]]});
defFind('sp_skip',{map:'hollow',at:[50,37],times:3,flags:{c3_done:1},name:'SOMEBODY IN THE POND',note:'You skipped a stone across the pond, and somebody skipped it back. They always do one better than you.',
  pic:()=>pic('picskip',32,32,p=>{for(let y=0;y<32;y++)for(let x=0;x<32;x++)p.set(x,y,y<10?'#7f9a78':'#5a54b0');p.rect(0,10,32,1,'#a8c0e8');for(const[x,y,a]of[[6,25,3],[15,20,4],[25,16,3]]){p.ring(x,y,a+1,a*.45,'#a8b8f0');}p.path([[6,24],[10,14],[15,19]],'#d8e0ff');p.path([[15,19],[20,10],[24,13]],'#d8e0ff');p.ball(25,12,4,2.4,'#b8b4c8');p.set(23,11,'#fff');p.outline();})});

// ═════════ THE ROCK THAT WALKS ═════════ between the crossroads and the pond. It only moves when nobody is looking.
const ROCKS=[[32,41],[34,36],[37,36]];
/** Where it is now. It takes its next step once you have looked at it and gone away. */
const rock=()=>{let k=num('fi_sp_rock');if(k<2&&G.flags.fi_sp_rockseen&&World.player){const p=World.player,[x,y]=ROCKS[k];if(G.stats.steps-G.flags.fi_sp_rockseen>70&&(World.map.id!=='hollow'||Math.abs(p.x-x)>8||Math.abs(p.y-y)>7)){k++;setFlag('fi_sp_rock',k);setFlag('fi_sp_rockseen',0);}}return k;};
const ROCK=legs=>pic('rock'+legs,24,20,p=>{if(legs){for(const x of[5,8,11])p.limb([[x,13],[x-2,16],[x-3,18]],1,.8,'#7a4a20');p.ball(3.6,12,2.8,2.6,'#b8702c');p.rect(2,11,1,2,'#1c1020');p.set(2,11,'#fff');}
  p.ball(13,11.2,8.8,6.8,'#7c7488',{dither:.3});p.clip();const C=['#a8a0b4','#c8a880','#7888a0','#d8d0c8','#98705c','#88a090'];
  for(const[x,y,a,b,c]of[[8,8,2.8,2.2,0],[13,6,3,2,1],[18,8,2.8,2.3,2],[6,13,2.4,2.3,3],[11,11.4,2.8,2.4,4],[16,12.4,3,2.4,5],[20,13,2.2,2.2,0],[9,16,2.8,1.8,2],[14.6,17,2.8,1.6,3],[19,17,2.6,1.6,1]]){p.ell(x,y,a+.8,b+.8,'#5c5468');p.ball(x,y,a,b,C[c]);p.set(x-1,y-1,'#fff8f0');}p.unclip();p.outline();p.behind=true;p.ell(13,17.6,9.4,1.8,'#1c164058');p.behind=false;});
defObj('fi_sp_rock',{w:1,h:1,size:[22,18],art(){},label:'Look',draw(g,x,y,t,o){const legs=num('fi_sp_rock')===2&&!ROCKY.shy,b=legs?Math.round(Math.abs(Math.sin(t*.09))):0;g.drawImage(ROCK(legs?1:0),x-5,y-19-b);}});
const ROCKY={shy:false};
/** The groove it leaves behind */
defObj('fi_sp_groove',{w:1,h:1,flat:true,solid:false,size:[4,4],art(){},draw(g,x,y,t,o){const L=o.o.pts;g.drawImage(pic('groove'+o.o.k,o.o.pw,o.o.ph,p=>{for(let i=1;i<L.length;i++){const[a,b]=L[i-1],[c,d]=L[i],n=Math.hypot(c-a,d-b);for(let k=0;k<n;k+=1){const u=k/n,X=lerp(a,c,u),Y=lerp(b,d,u)+Math.sin(k*.35)*.7;if(hash2(i,k,4)<.12)continue;p.rect(X,Y,2,2,'#3a305c6c');p.set(X,Y+2,'#fff4e850');if(k%5===0){p.set(X-2,Y-1,'#3a305c60');p.set(X+3,Y+3,'#3a305c60');}}}}),x,y-16);}});
const rockTalk=async s=>{const k=num('fi_sp_rock'),seen=()=>setFlag('fi_sp_rockseen',Math.max(1,G.stats.steps));
  if(k===0){await s.read(G.flags.fi_sp_rockseen?'Still a rock.':['A round little rock. There is a *groove* in the ground behind it, as if something dragged it here.','You watch it for a whole minute. It doesn\'t do anything. It\'s a rock.']);if(!G.flags.fi_sp_rockseen)seen();return;}
  if(k===1){await s.read(G.flags.fi_sp_rockseen?'You turn around. You turn back. Still a rock.':['It is the same rock. But it was on the *other* side of the road before.','You are almost sure of it.']);if(!G.flags.fi_sp_rockseen)seen();return;}
  ROCKY.shy=true;s.sfx('pop');await s.wait(16);await s.read(['The rock is at the water now. And it had *legs* a second ago.','It saw you. It is being a rock as hard as it can.']);
  if(await s.choose(null,'What do you do?',['Look away','Stare at it'])!==0){await s.read('You stare at it. It is very good at this. It could do this all day.');ROCKY.shy=false;return;}
  const p=World.player,d=OPP[p.dir],[rx,ry]=ROCKS[2];s.face('player',d);await s.wait(50);s.sfx('rustle',{v:.5});await s.wait(34);s.sfx('rustle',{v:.8});ROCKY.shy=false;await s.wait(30);s.face('player','rock');p.dir=dirTo(p.x,p.y,rx,ry);await s.emote('player','heart',40);
  await s.read(['You look at the sky and whistle. Something small sniffs your shoe.','It is a *caddisfly larva.* It made that house itself, out of little stones, and it takes it along everywhere.']);
  const i=await s.choose(null,'It looks at the pond. Then it looks at you.',['Come with me?','Go on home']);setFlag('fi_sp_rock',3);s.refresh();
  if(i===0){s.sfx('heart');s.burst([rx,ry],'heart',6);await s.read('It thinks about it. It doesn\'t need to pack.');await s.bug('caddis',14);}
  else{s.sfx('splash');s.burst([rx+1,ry],'drop',14,{c:'#c8e8ff'});await s.wait(30);await s.read('It walks into the water, house and all. One stone falls off. You can keep it.');await s.give('shinyrock',1);}
  await s.found('sp_rock');};
extendMap('hollow',{objects:[...ROCKS.map(([x,y],i)=>['fi_sp_rock',x,y,{if:()=>rock()===i,talk:rockTalk}]),
  ['fi_sp_groove',32,42,{k:0,pts:[[8,0],[5,14],[10,28],[7,42]],pw:20,ph:46,if:()=>rock()===0}],['fi_sp_groove',32,37,{k:1,pts:[[8,76],[10,58],[22,38],[34,20],[40,2]],pw:52,ph:80,if:()=>rock()===1}],['fi_sp_groove',34,36,{k:2,pts:[[8,10],[24,12],[42,9]],pw:52,ph:18,if:()=>rock()===2}]]});
defFind('sp_rock',{map:'hollow',at:[37,36],flags:{c3_done:1,fi_sp_rock:2},name:'THE ROCK THAT WALKS',note:'Every time you came back, it was closer to the water. You looked away, and it turned out to be a caddisfly larva, out for a walk with its house on.',pic:()=>pic('picrock',24,24,p=>{p.rect(0,0,24,24,'#7f9a78');p.stamp({w:24,h:20,d:(()=>{const q=ROCK(1).getContext('2d').getImageData(0,0,24,20).data;return new Uint32Array(q.buffer);})()},0,3);})});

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
  if(!flag('fi_sp_danced')){setFlag('fi_sp_danced');await s.read('One of them gives you a present, from mushroom to mushroom.');await s.give('honey',1);}DANCE.all=0;await s.found('sp_dancers');};
extendMap('hollow',{objects:[['fi_sp_dancers',37,16,{talk:dancers}]]});
defFind('sp_dancers',{map:'hollow',at:[38,16],flags:{c3_done:1},name:'FIVE SHY MUSHROOMS',note:'They only dance when nobody is near, or when you have a mushroom on your head too. Then you have to dance with them.',
  pic:()=>pic('picshy',24,24,p=>{p.rect(0,0,24,24,'#7f9a78');p.rect(0,19,24,5,'#6a8468');p.gpoly([[8,11],[16,11],[17,21],[7,21]],'#f4e4d4');dome(p,12,11,9,8,'#e0605c');p.rect(9,15,2,1,'#3a2438');p.rect(13,15,2,1,'#3a2438');p.rect(11,17,2,1,'#3a2438');p.outline();}),
  tryIt:async()=>{G.gearOwned.capcap=1;G.gear.hat='capcap';World.load('hollow',38,17,'up');await Test.run(2,false);World.interact();}});

// ═════════ A LID UNDER A LID ═════════ a side table in Le Sty
const STEEL=['#46587c','#7890b4','#a8bcd4','#d4e2ec','#f8fcff'];
/** A silver lid, rx wide, bottom rim at cy */
const lid=(p,cx,cy,rx,ry)=>{for(let y=-Math.ceil(ry);y<=0;y++)for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++){const a=x/(rx+.3),b=y/(ry+.5),q=a*a+b*b;if(q>1)continue;let v=Math.sqrt(1-q)*.4+.2-a*.3-b*.12;if(a>.42&&a<.62)v-=.2;if(a>.78)v+=.18;if(a<-.34&&a>-.56&&b>-.78&&b<-.12)v+=.42;p.set(cx+x,cy+y,p._tone(STEEL,clamp(v,0,.999),Math.round(cx+x),Math.round(cy+y),.4));}
  p.rect(cx-rx-1.4,cy,rx*2+3.8,Math.max(1,ry*.07),STEEL[3]);p.rect(cx-rx-1.4,cy+Math.max(1,ry*.07),rx*2+3.8,1,STEEL[0]);const k=Math.max(1.2,rx*.1);p.rect(cx-k*.5,cy-ry-k,k,k*1.2,STEEL[1]);p.ball(cx,cy-ry-k*1.7,k,k,STEEL,{});};
const LID=i=>{const rx=[54,43,33.5,25,17.5,11,6][i],ry=rx*.86,w=Math.ceil(rx*2+10),h=Math.ceil(ry*1.34+8);return pic('lid'+i,w,h,p=>{lid(p,w/2,h-5,rx,ry);p.outline();});};
Scenes.register('fi_sp_lids',{modal:true,enter(){this.n=0;this.fly=[];this.at=-99;this.end=0;},
  up(){this.fly.push({i:this.n,t:this.t,s:this.n&1?-1:1});Sfx('clang',{r:.7*Math.pow(1.17,this.n),v:.8});Sfx('whoosh',{v:.35,r:1+this.n*.1});this.n++;this.at=this.t;if(this.n===7){this.end=this.t;Sfx('star');}},
  update(){if(Test.fast){if(this.n<7)this.up();else Scenes.pop(7);return;}
    if(this.end){if(this.t-this.end>90)Scenes.pop(7);return;}
    if(Input.pressed('b')){Sfx('clang',{r:.6});Scenes.pop(this.n);return;}
    if((Input.pressed('a')||Input.tap&&Input.tap.y<400)&&this.t-this.at>14){Input.tap=null;this.up();}},
  draw(){const t=this.t;closeUp(176,132,g=>{g.drawImage(pic('lidback',176,132,p=>{for(let y=0;y<132;y++)for(let x=0;x<176;x++){const f=Math.sin(x*.32+Math.sin(x*.09)*2),v=.5+f*.36-y/420+(BAYER[((y&3)<<2)|(x&3)]-.5)*.14;p.set(x,y,['#3c1230','#581c40','#7a2850','#9c3860'][clamp(Math.floor(v*4),0,3)]);}
      for(let y=92;y<132;y++)for(let x=0;x<176;x++){const f=Math.sin(x*.12+1)*Math.max(0,(y-104)/28),v=.8+f*.3-(y-92)/90;p.set(x,y,y<94?'#fff':['#b8a4bc','#dccfe0','#f0e8f0','#fffaff'][clamp(Math.floor(v*4),0,3)]);}
      p.ell(88,105,72,11,'#c8b4cc');p.ell(88,102,70,10.4,'#fdfbff');p.ell(88,101.4,60,8.2,'#d8dcec');p.ell(88,102.4,59,7.6,'#eef2fa');}),0,0);
    if(this.n>=7){const k=clamp((t-this.end)/12,0,1);g.save();g.translate(88,99);g.globalAlpha=.8;g.fillStyle='#fff6c0';for(let i=0;i<8;i++){const a=i*PI/4+t*.02,r=(12+Math.sin(t*.1+i)*3)*k;g.fillRect(Math.round(Math.cos(a)*r*1.6)-1,Math.round(Math.sin(a)*r-6)-1,2,2);}g.globalAlpha=1;g.restore();g.drawImage(pic('pea',12,12,p=>{p.ball(6,6,3.6,3.6,'#74c040',{spec:true});p.outline();}),82,90);}
    else{const im=LID(this.n),w=t-this.at,s=w<20?Math.sin(w*.9)*(1-w/20)*1.4:0;g.fillStyle='rgba(120,100,150,.35)';g.beginPath();g.ellipse(88,102,im.width*.5,5,0,0,7);g.fill();g.drawImage(im,Math.round(88-im.width/2+s),102-im.height+3);}
    for(const f of this.fly){const a=t-f.t;if(a>46)continue;const im=LID(f.i),u=a/46;g.save();g.translate(88+f.s*u*u*70,102-im.height/2-ease.out(u)*120);g.rotate(f.s*u*.9);g.drawImage(im,Math.round(-im.width/2),Math.round(-im.height/2));g.restore();}});
    if(!this.end)UI.footer([['a','Lift the lid'],['b','Put it back']]);}});
defObj('fi_sp_lid',{w:1,h:1,size:[24,34],art(p){const C=ramp('#f0e4ee');p.gpoly([[5,17],[19,17],[21,31],[3,31]],C,{from:[3,0],to:[21,0]});for(const x of[7,11,16])p.line(x,20,x-(x<12?1:0)+(x>12?1:0),30,'#c8b0c8');p.ell(12,17,9.4,3,'#fffaff');p.ell(12,17.4,7.4,1.8,'#d4dcec');lid(p,12,16,5,4.8);p.outline();p.behind=true;p.ell(12,31,11,2,'#1c164058');p.behind=false;}});
const lidTalk=async s=>{const old=foundIt('sp_lids');if(!old)await s.read('A small table in the corner, with a silver lid on it. It smells *amazing.*');const n=await s.scene('fi_sp_lids')||0;
  if(n<7){if(n)await s.read(n>2?'You put all the lids back. It must be a *very* small dinner.':'You put the lid back. Now you\'ll never know.');return;}
  if(await s.choose(null,old?'There is a new pea.':['Seven lids. And under the last one: *one pea.*','It is still warm.'],['Eat the pea','Put all the lids back'])===0){s.sfx('chomp');await s.wait(30);await s.heal();await s.read(['It\'s the best pea you ever had.','You save a crumb for each of your bugs. Everybody feels *great.*']);}
  else{for(let i=6;i>=0;i--){s.sfx('clang',{r:.7*Math.pow(1.17,i),v:.5});await s.wait(9);}await s.read(['*Clang. Clang. Clang. Clang. Clang. Clang. Clang.*','You leave the pea in peace.']);}
  await s.found('sp_lids');};
extendMap('pigsty',{objects:[['fi_sp_lid',1,4,{label:'Lift',talk:lidTalk}]]});
defFind('sp_lids',{map:'pigsty',at:[1,4],flags:{c3_done:1,c3_pig:1},name:'A LID UNDER A LID',note:'You lifted seven silver lids, and under the last one there was a pea. You still think about that pea.',
  pic:()=>pic('piclid',30,30,p=>{p.rect(0,0,30,30,'#7a2850');p.ell(15,25,14,3.4,'#fdfbff');lid(p,15,24,11,10);p.outline();})});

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
  setFlag('fi_sp_stare');await s.read(['*He blinked!*','A little bag falls out from behind the frame. A deal is a deal.']);await s.money(150);await s.found('sp_stare');};
extendMap('house_oyster',{objects:[['fi_sp_morty',8,1,{label:'Look',talk:stareTalk}]]});
defFind('sp_stare',{map:'house_oyster',at:[8,1],flags:{c3_done:1},name:'UNCLE MORTIMER',note:'He never lost a staring contest until he met you. You won by not touching anything at all.',
  pic:()=>pic('picmorty',64,64,p=>{const c=document.createElement('canvas');c.width=64;c.height=72;const g=c.getContext('2d');g.drawImage(MORTY(),0,0);morty(g,0,0,1,{brows:.4,cheeks:0,lids:0,px:0,py:0});const q=g.getImageData(0,4,64,64).data;for(let i=0;i<4096;i++)p.set(i%64,i>>6,'#'+[q[i*4],q[i*4+1],q[i*4+2]].map(v=>v.toString(16).padStart(2,'0')).join(''));})});

// ═════════ THIRTY DOMINOES ═════════ under the bed, along the south end of the floor
const DN=30,DC=['#f4ecd8','#f0707c','#58b8e8','#f8c850','#78c868'],DOM={t0:null,who:null,down:false,pop:null};
/** Where number i stands, in pixels from the left end of the row */
const domAt=i=>[6+i*7,-3+Math.round(Math.sin(i*.42)*4)];
const domino=(c,f)=>pic('dom'+c+f,20,18,p=>{const a=[0,14,34,56,76][f]*PI/180,C=ramp(DC[c]),bx=6,by=15,w=3.4,h=11.4,R=(x,y)=>[bx+x*Math.cos(a)+y*Math.sin(a),by+x*Math.sin(a)-y*Math.cos(a)];
  p.poly([R(0,0),R(w,0),R(w,h),R(0,h)],C[3]);p.poly([R(w-1.2,0),R(w,0),R(w,h),R(w-1.2,h)],C[1]);p.line(...R(.6,h/2),...R(w-.8,h/2),C[0]);for(const[x,y]of[[1.4,h*.25],[1.4,h*.75]])p.set(...R(x,y).map(Math.round),'#3a2848');p.set(...R(.5,h-.5).map(Math.round),'#fff');p.outline();});
defObj('fi_sp_domino',{w:14,h:1,solid:false,size:[214,20],art(){},light:{x:110,y:-6,r:92,c:'#c8b8ff',a:.5},draw(g,x,y,t){if(DOM.who!==World.player){DOM.who=World.player;DOM.t0=DOM.pop=null;DOM.down=false;}   // a new visit: they stand again
  for(let i=0;i<DN;i++){const[a,b]=domAt(i),k=DOM.down?4:DOM.t0===null?0:clamp(Math.floor((t-DOM.t0-i*4.6)/3),0,4);g.drawImage(domino(i%5,k),Math.round(x+a-6),y+b-14);}}});
defObj('fi_sp_jack',{w:1,h:1,size:[26,30],art(){},label:'Look',light:{x:8,y:-22,r:46,c:'#ffe8b8',a:.95},draw(g,x,y,t){const a=DOM.pop===null?-1:t-DOM.pop,up=a>=0;
  g.drawImage(pic('jackbox'+(up?1:0),28,40,p=>{const Y=20;p.gpoly([[4,Y+2],[24,Y+2],[24,Y+17],[4,Y+17]],ramp('#d84c68'));p.rect(4,Y+2,2,15,'#f08898');p.rect(22,Y+2,2,15,'#982c50');for(const[X,c]of[[9,'#f8d050'],[17,'#58c8d8']]){p.poly([[X+2,Y+6],[X+5,Y+9.5],[X+2,Y+13],[X-1,Y+9.5]],c);}p.rect(4,Y+15,20,2,'#f8d050');if(up){p.gpoly([[4,Y+2],[24,Y+2],[27,Y-3],[7,Y-3]],ramp('#a83858'));p.rect(5,Y+1,18,2,'#4a1838');}else{p.rect(3,Y,22,3,'#f8d050');p.rect(3,Y,22,1,'#fff0a8');}p.rect(25,Y+9,2,1,'#c8c8d8');p.outline();p.behind=true;p.ell(14,Y+17,12,2,'#1c164060');p.behind=false;}),x-6,y-38);
  if(up){const h=14+18*Math.exp(-a*.03)*Math.abs(Math.cos(a*.16))+(a<8?a*1.4-11:0),s=Math.sin(a*.2)*7*Math.exp(-a*.014)+Math.sin(t*.05)*1.4;for(let i=0;i<=h;i++){const u=i/h,X=x+8+s*u*u+Math.sin(i*1.15)*3.4;g.fillStyle=Math.cos(i*1.15)>0?'#e8ecf8':'#8c94b0';g.fillRect(Math.round(X)-1,Math.round(y-19-i),2,1);}
    g.drawImage(pic('jackhead',26,26,p=>{p.poly([[5,12],[1,3],[9,6],[13,0],[17,6],[25,3],[21,12]],'#7c58d0');p.poly([[13,0],[17,6],[25,3],[21,12],[13,12]],'#58c8a8');for(const[X,Y]of[[1,3],[13,1],[25,3]])p.ball(X,Y,1.6,1.6,'#f8d050');p.ball(13,15,8,7.4,'#f4d8b8',{dither:.3});p.rect(9,13,2,3,'#2c1c34');p.rect(15,13,2,3,'#2c1c34');p.set(9,13,'#fff');p.set(15,13,'#fff');p.ball(13,17,1.8,1.6,'#f05060');p.path([[9,19],[11,21],[15,21],[17,19]],'#a83848');p.poly([[6,22],[13,20],[20,22],[17,25],[9,25]],'#f8d050');p.outline();}),Math.round(x+8+s-13),Math.round(y-19-h-22));}}});
const domTalk=async s=>{if(DOM.t0!==null||DOM.down){const i=await s.choose(null,'They are all lying down now.',['Set them up again','Walk away whistling'],{cancel:1});if(i===0){await s.fadeOut(20);await s.wait(20);DOM.t0=DOM.pop=null;DOM.down=false;for(let k=0;k<6;k++){s.sfx('tick',{r:.8+k*.05});await s.wait(9);}await s.fadeIn(20);await s.read('It takes you an hour. The last one is the hardest.');}else await s.read('*Whistle, whistle.* It was the wind.');return;}
  const n=num('fi_sp_dom');if(await s.choose(null,n?'Somebody set them all up again.':['Dominoes. Somebody set up *thirty* of them, all in a row, under a bed.','Your finger is very close to the first one.'],['Push it','Do not push it'],{cancel:1})!==0){if(!n)await s.read('You walk away. That was the *hardest* thing you did all day.');return;}
  const p=World.player,o=World.objs.find(o=>o.type==='fi_sp_domino'),ox=(o?o.x:8)*16;await s.pan(11,28,14);DOM.t0=World.t+6;s.sfx('knock',{v:.5});
  for(let i=0;i<DN;i+=2){s.sfx('click',{r:.7+i*.03,v:.5});if(i===8)s.pan(18,28,70);await s.wait(9);}
  DOM.down=true;DOM.pop=World.t;setFlag('fi_sp_dom',n+1);s.sfx('pop');s.sfx('bounce',{r:.7});s.sfx('squeak',{r:.7});for(const c of CAPS)World.burst(23*16+8,28*16-14,'spark',4,{c,v:1.6,g:.03,life:70});await s.wait(26);s.sfx('squeak',{r:.9});await s.wait(70);
  if(!n)await s.read(['*BOING!*','That must have taken somebody all night. You look around. Nobody saw it but you.']);await s.camBack(20);await s.found('sp_domino');};
extendMap('highunder',{objects:[['fi_sp_domino',9,28,{if:'c4_tri',label:'Look',talk:domTalk}],['fi_sp_jack',23,28,{if:'c4_tri',talk:async s=>s.read(DOM.pop===null?'A little box. It is shaking, a little bit. It is *waiting* for something.':'He nods at you. He can\'t stop nodding.')}]]});
defFind('sp_domino',{map:'highunder',at:[10,28],flags:{c3_done:1,c4_done:1,c4_tri:1},name:'THIRTY DOMINOES',note:'Somebody set them up under the bed, one by one. You pushed the first one. Of course you did.',
  pic:()=>pic('picdom',32,32,p=>{p.rect(0,0,32,32,'#3a3068');p.rect(0,24,32,8,'#4c4080');const D=(x,c,a)=>{const C=ramp(DC[c]),R=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),26+u*Math.sin(a)-v*Math.cos(a)];p.poly([R(0,0),R(5,0),R(5,15),R(0,15)],C[3]);p.poly([R(3.6,0),R(5,0),R(5,15),R(3.6,15)],C[1]);p.set(...R(2,4).map(Math.round),'#3a2848');p.set(...R(2,11).map(Math.round),'#3a2848');};D(1,1,.95);D(7,2,.7);D(15,3,.3);D(23,0,0);p.outline();})});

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
defHappening('sp_gnats',{maps:['sporeham'],weight:9,name:'FIVE BRAVE GNATS',pic:'bug:fungus',note:'They floated down on mushroom caps, and you waved. They all waved back, and one of them forgot to hold on.',
  run(h){const p=World.player,w={x:p.px+8,y:p.py-150,t0:World.t,wave:0};
    h.show({life:1000,draw(g){const T0=World.t,a=T0-w.t0,cx=World.cam.x,cy=World.cam.y;for(let i=0;i<5;i++){let x=w.x-68+i*34+Math.sin(a*.022+i*1.9)*9-cx,y=w.y+a*.24+[0,26,8,34,14][i]-cy,sw=Math.sin(a*.022+i*1.9+.6)*.22,loose=0;const wa=w.wave?T0-w.wave:-1;if(i===2&&wa>40){loose=wa-40;}
        if(y>250)continue;const up=wa>10&&wa<130;g.save();g.translate(Math.round(x),Math.round(y));g.rotate(sw);g.drawImage(pic('para'+i,30,20,p=>{dome(p,15,14,12,10,['#e0605c','#58a8b8','#e8a848','#a070d0','#68b068'][i]);p.outline();}),-15,-16);if(!loose){g.fillStyle='#fff8e8';for(let k=0;k<12;k++){g.fillRect(Math.round(-9+k*.7),k,1,1);g.fillRect(Math.round(9-k*.7),k,1,1);}g.drawImage(BugArt.mini('fungus','left',up?(T0>>2)&1:0),-8,8);if(up){g.fillStyle='#3a2438';g.fillRect(6,8-((T0>>2)&1)*2,3,1);g.fillRect(8,6-((T0>>2)&1)*2,1,2);}}g.restore();
        if(loose){const fall=Math.min(loose,44),d=fall*fall*.034,r=Math.max(0,loose-54)*.9;g.drawImage(BugArt.mini('fungus','left',loose>44?(T0>>1)&1:0),Math.round(x-8+(loose>54?Math.sin(loose*.06)*18:0)),Math.round(y+8+d-r));if(loose<44&&(T0>>2)&1){g.fillStyle='#fff';g.fillRect(Math.round(x-1),Math.round(y+d),1,5);g.fillRect(Math.round(x+3),Math.round(y-2+d),1,5);}}}},
      wish:async s=>{await s.read('Five tiny *gnats* are floating down on mushroom caps. You wave at them.');w.wave=World.t;s.sfx('chirp');s.sfx('heart',{v:.5});await s.wait(46);s.sfx('whistle',{r:.7,v:.6});await s.wait(46);s.sfx('chirp',{r:1.3});await s.wait(60);await s.read(['All five wave back. One of them *lets go* to do it.','It falls. Then it remembers that it has *wings.*']);await h.seen(s,'sp_gnats');}});}});
/** High, High, High: a cloud the size of a pillow */
defHappening('sp_drizzle',{maps:['high'],weight:9,if:'c4_done',name:'A VERY SMALL RAIN CLOUD',note:'It rained on you and on nobody else. You cheered it up, and now it has a rainbow.',
  pic:()=>pic('picrain',32,32,p=>{p.rect(0,0,32,32,'#c8d4f4');for(const[x,y,a,b]of[[10,13,7,5],[21,13,7.6,5.4],[15,9,7,6]])p.ball(x,y,a,b,'#8c94b4',{dither:.3});p.rect(12,11,2,3,'#2c2c48');p.rect(19,11,2,3,'#2c2c48');p.path([[14,17],[16,16],[18,17]],'#2c2c48');for(const[x,y]of[[8,21],[13,24],[18,21],[23,25],[10,28],[20,29]])p.rect(x,y,1,3,'#5890e0');p.outline();}),
  run(h){const p=World.player,c={x:p.px+70,y:p.py-70,t0:World.t,glad:0,bye:0};
    h.show({life:1500,draw(g,t){const T0=World.t,a=T0-c.t0,P=World.player,late=t>1380||c.bye;for(let i=Math.min(90,T0-(c.at||c.t0));i-->0;){c.x+=((late?P.px+190:P.px+8)-c.x)*(late?.012:.045);c.y+=((late?P.py-150:P.py-34)-c.y)*(late?.012:.045);}c.at=T0;const x=Math.round(c.x-World.cam.x),y=Math.round(c.y-World.cam.y+Math.sin(a*.05)*1.5),gl=c.glad?clamp((T0-c.glad)/40,0,1):0;
        if(gl<1||T0-c.glad<230){for(let i=0;i<9;i++){const u=(a*1.5+i*17)%40;if(gl>0&&hash2(i,2)<gl){g.fillStyle=CAPS[(i+(a>>4))%8];g.fillRect(x-12+i*3+Math.round(Math.sin(u*.2+i)*2),y+6+Math.round(u*.8),2,2);}else{g.fillStyle=i&1?'#5890e8':'#a8d0ff';g.fillRect(x-12+i*3,y+6+Math.round(u*.85),1,3);}}}
        if(gl>0){const r=clamp((T0-c.glad-30)/60,0,1);['#f07078','#f8b858','#f8f080','#80d888','#70b0f0','#b888f0'].forEach((q,i)=>{g.globalAlpha=.75*r*(late?.4:1);g.strokeStyle=q;g.lineWidth=1.5;g.beginPath();g.arc(x,y+24,34-i*1.5,PI,PI+PI*r);g.stroke();});g.globalAlpha=1;}
        g.drawImage(pic('drizzle'+(gl>.5?1:0),40,28,p=>{const C=gl>.5?SOFT:'#8c94b4';for(const[x,y,a,b]of[[10,17,8,6],[30,17,8,6],[20,18,12,6],[15,11,8,7],[25,10,8,8]])p.ball(x,y,a,b,C,{dither:.3});p.outline(gl>.5?'#8c98cc':undefined);}),x-20,y-16);
        const bl=T0%130<6;g.fillStyle='#2c2c48';if(gl>.5){for(const e of[-6,5]){g.fillRect(x+e-1,y-1,3,1);g.fillRect(x+e-1,y,1,1);g.fillRect(x+e+1,y,1,1);}g.fillRect(x-2,y+3,4,1);g.fillRect(x-3,y+2,1,1);g.fillRect(x+2,y+2,1,1);g.fillStyle='#f4a8b8';g.fillRect(x-9,y+2,2,1);g.fillRect(x+8,y+2,2,1);}else{for(const e of[-6,5]){g.fillRect(x+e,y-(bl?0:2),2,bl?1:3);g.fillRect(x+e+(e<0?-1:1),y-4+(e<0?1:1),2,1);}g.fillRect(x-2,y+2,4,1);g.fillRect(x-3,y+3,1,1);g.fillRect(x+2,y+3,1,1);}},
      wish:async s=>{const i=await s.choose(null,['A very small *rain cloud.* It is raining on you. Only on you.','It looks sad.'],['Ask if it is okay','Open your mouth','Tell it a joke']);
        await s.read(i===0?['You ask if it is okay. Nobody ever asked it that before.']:i===1?['You catch a drop. It tastes like *lemonade.* You tell it so.','It did not know that.']:['"What do clouds wear under their pants?"','*"Thunderwear."*']);
        c.glad=World.t;s.sfx('chime');s.sfx('get',{v:.5});await s.wait(130);await s.read('It stops raining. It has a *rainbow!* It did not know it had one of those.');c.bye=1;await h.seen(s,'sp_drizzle');}});}});

// ═════════ SOMEBODY WHO HEARS THINGS ═════════ by the café tables
extendMap('sporeham',{npcs:[{id:'sp_yawn',name:'TIRED MAN',sprite:'man1',x:9,y:38,dir:'left',if:()=>!c3Night(),talk:async s=>{await s.say('sp_yawn',['I didn\'t sleep. Somebody was *clapping* again. Way out in the woods, in the middle of the night.','There\'s nobody out there to clap. And who would they clap for?']);}}]});
}
