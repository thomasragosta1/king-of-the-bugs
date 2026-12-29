'use strict';
// ─────────────────────────────────────────────────────────────
// finds_random.js — things that turn up by chance while you walk. See world/finds.js for how they work.
// First the pictures, then the happenings: overhead, lying about, visitors, visitors who come back.
// ─────────────────────────────────────────────────────────────
{
const WILD=['mossywoods','murkypond','hollow','hivemeadow'],TOWN=['mosswick','lilyport','sporeham','joadsrest'],OUT=[...WILD,...TOWN];

// ═════════════ PEOPLE AND ANIMALS THAT ARE NOT IN THE BUG BOOK ═════════════
// mini: 16×16 on the map, facing left. draw: 64×64 for the talk box and the notebook.
const eye=(p,x,y,r=2.4)=>{p.ell(x,y,r,r+.3,'#231a2c');p.set(x-1,y-1,'#fff');if(r>2){p.set(x,y-1,'#fff');p.set(x-1,y,'#fff');}};

defBug('snail',{
  mini(p,f){const s=ramp('#b8683a'),b=ramp('#e2c08c');p.rect(11,9,5,4,'#3f78cc');p.rect(11,9,5,1,'#7fb0f0');p.set(13,8,'#6b4630');p.set(12,11,'#f0c848');p.set(14,11,'#f0c848');p.limb([[11,13],[4,13],[2.4,10.5]],1.2,1.1,b);p.line(2,9,f?1:2,6,b[3]);p.line(4,9,f?4:5,6,b[2]);p.set(f?1:2,6,'#231a2c');p.set(f?4:5,6,'#231a2c');p.ball(8,8.5,3.8,3.7,s);p.ring(8,8.6,2.3,2.2,s[1]);p.set(8,8,s[0]);p.set(7,7,s[4]);p.outline();},
  draw(p,f){const s=ramp('#b8683a'),b=ramp('#e2c08c'),c=ramp('#3f78cc'),d=f?1:0;
    p.limb([[46,38],[46,32],[54,32],[54,38]],1,1,'#6b4630');p.grect(42,38,18,15,c);p.rect(42,43,18,1,c[1]);p.rect(45,38,2,15,'#8a5a34');p.rect(55,38,2,15,'#8a5a34');p.rect(49,42,4,3,'#f0c848');p.ell(46,54,1.6,1.6,'#2a2436');p.ell(56,54,1.6,1.6,'#2a2436');
    p.limb([[44,53],[18,53],[11,49],[10,40]],4.6,4,b);p.limb([[40,54],[14,54]],2,2,b);p.limb([[8,38],[5-d,27]],1.3,1.1,b);p.limb([[13,38],[15-d,27]],1.3,1.1,b);p.ball(5-d,25,2.6,2.6,'#fff');p.ball(15-d,25,2.6,2.6,'#fff');p.rect(3-d,24,2,2,'#231a2c');p.rect(13-d,24,2,2,'#231a2c');p.line(7,44,10,45,b[0]);
    p.ball(29,34,15,14.5,s,{dither:.4});p.clip();p.ring(29,35,10.5,10,s[1],1.6);p.ring(30,36,6,5.6,s[1],1.5);p.ell(30.5,36.5,2,1.8,s[0]);p.curve(18,29,22,21,31,21,s[4],1.6);p.unclip();p.outline();}});

const SHEEPDRESS={
  fi_r_sheep1:{mini(p){p.line(5,10,7,12,'#33283a');p.rect(6,11,3,2,'#33283a');p.set(7,11,'#7fd0f0');},
    draw(p){p.path([[20,30],[25,40],[31,44]],'#33283a',1.6);p.grect(26,42,13,9,ramp('#4a4458'));p.rect(29,40,5,2,'#4a4458');p.ball(32,46,3.4,3.4,'#7fd0f0',{spec:true});p.rect(36,43,2,1,'#f06050');}},
  fi_r_sheep2:{mini(p){p.rect(1,2,6,1,'#f2d06a');p.rect(2,1,4,1,'#f2d06a');p.rect(2,2,4,1,'#d8483c');p.rect(1,6,4,2,'#1d1626');p.set(1,6,'#68607c');},
    draw(p){const h=ramp('#f2d06a');p.ball(16,13,14,3.4,h);p.ball(16,9,8,6,h);p.clip();p.rect(8,10,17,2.4,'#d8483c');p.unclip();p.rect(5,22,8,6,'#1d1626');p.rect(15,22,7,6,'#1d1626');p.rect(13,23,3,1,'#1d1626');p.rect(6,23,2,2,'#8078a0');p.rect(16,23,2,2,'#8078a0');}},
  fi_r_sheep3:{over(p,big){const c=big?[15,24,14.5,15]:[3.6,6.6,4,4.2];p.ell(c[0],c[1],c[2],c[3],'#bfe8ff48');p.ring(c[0],c[1],c[2],c[3],'#d8f2ff',1);if(big){p.curve(5,20,6,13,13,12,'#ffffff',1.6);p.rect(6,38,19,3,'#c8d0dc');p.rect(6,40,19,1,'#8890a4');}else{p.set(1,4,'#fff');p.set(2,3,'#fff');p.rect(2,10,4,1,'#c8d0dc');}}},
};
for(const id in SHEEPDRESS){const D=SHEEPDRESS[id];defBug(id,{
  mini(p,f){const w=ramp('#f6eedc'),k=ramp('#5a4654');for(const[x,o]of[[6,0],[8,1],[11,1],[13,0]])p.line(x,12,x-(o===f?1:0),14,'#3c2e3c');p.ball(9.5,8.6,5.2,4,w);for(const[x,y]of[[6,6],[9,5],[12,6],[14,9],[13,11],[8,12],[11,12]])p.ball(x,y,1.7,1.6,w);p.ball(3.6,7.2,2.2,2.6,k);p.set(6,6,k[1]);p.set(2,6,'#fff');p.set(3,6,'#231a2c');p.ball(4,4.5,1.8,1.3,w);if(D.mini)D.mini(p);p.outline();if(D.over)D.over(p,false);},
  draw(p,f){const w=ramp('#f6eedc'),k=ramp('#5a4654'),d=f?1:0;for(const[x,o]of[[26,0],[33,1],[46,1],[52,0]])p.limb([[x,46],[x-(o===d?1:0),57]],2.4,2,k);
    p.ball(39,34,18,14,w,{dither:.3});for(const[x,y,r]of[[24,26,6],[32,21,6.5],[41,20,6.5],[50,24,6.5],[56,32,6],[54,41,6],[45,46,6],[35,47,6],[26,43,6],[22,35,5.6]])p.ball(x,y+(r>6?0:d*.5),r,r*.92,w);p.ball(59,37,3,3,w);
    p.limb([[23,24],[29,29]],2.6,1.8,k);p.ball(15,26,8.6,10.6,k,{dither:.3});p.ball(13,33,6,4.6,k);p.set(9,33,k[0]);p.set(12,34,k[0]);p.line(9,37,14,37,k[0]);for(const[x,y]of[[10,16],[15,14],[20,17]])p.ball(x,y,4.2,3.6,w);eye(p,11,25);eye(p,18,25);if(D.draw)D.draw(p);p.outline();if(D.over)D.over(p,true);}});}

defBug('fi_r_dust',{
  mini(p,f){const g=ramp('#a59aac'),y=f?1:0;p.ball(8.6,10.6+y*.4,4.6,3.6-y*.4,g,{dither:.8});p.ball(4,9.4,2.6,2.3,g,{dither:.6});p.limb([[4,8],[3.2,3+y]],1,1,g);p.limb([[5.6,8],[6.4,3+y]],1,1,g);p.ball(13.4,11,1.4,1.4,'#d8d0dc');p.set(3,9,'#231a2c');p.outline();for(const[x,y2]of[[10,5],[14,7],[1,12],[12,14]])p.set(x,y2+(f?-1:0),'#c8bed0');},
  draw(p,f){const g=ramp('#a59aac'),d=f?1:0,R=seeded(5);p.ball(37,40+d,20,16-d,g,{dither:1});for(let i=0;i<40;i++){const a=R()*6.28,k=R();p.line(37+Math.cos(a)*18,40+Math.sin(a)*14,37+Math.cos(a)*(20+k*5),40+Math.sin(a)*(16+k*4),k>.5?g[3]:g[2]);}
    p.limb([[17,26],[13,8+d]],3.4,2.6,g);p.limb([[25,25],[29,7+d]],3.4,2.6,g);p.limb([[17,24],[14,11+d]],1.2,.8,'#d8a8b8');p.limb([[25,23],[28,10+d]],1.2,.8,'#d8a8b8');p.ball(20,33,12,10.5,g,{dither:1});p.ball(57,44,5,5,'#ddd6e2',{dither:.6});eye(p,14,32);eye(p,24,32);p.rect(18,36,2,1,'#e88aa0');p.line(19,37,19,39,'#54485c');p.ball(16,54,6,3,g);p.ball(30,55,6,2.6,g);p.path([[33,30],[38,34],[36,38]],'#7a4424',1);p.outline();}});

// ═════════════ THINGS IN THE SKY AND ON THE GROUND ═════════════
const GOOSE=[0,1].map(f=>findArt('fi_r_goose'+f,24,20,p=>{const b=ramp('#a08468'),w=ramp('#f4ecdc'),k='#2c2430';if(!f)p.gpoly([[10,9],[13,0],[17,1],[17,9]],ramp('#7c6450'));p.limb([[9,11],[4,8]],1.2,1.2,k);p.ball(3.4,7,1.9,1.7,k);p.set(4,7,'#fff');p.set(4,8,'#fff');p.rect(0,7,2,1,'#f0a040');p.ball(13,11,5.8,3,b);p.clip();p.rect(6,13,14,3,w[3]);p.unclip();p.poly([[17,9],[22,8],[21,12],[17,13]],w[4]);p.line(18,9,22,8,k);
  if(f){p.gpoly([[9,11],[17,11],[19,18],[15,18]],b,{from:[9,10],to:[18,20]});p.line(15,18,19,18,'#5c4838');}else{p.gpoly([[8,10],[16,10],[15,3],[11,2]],b,{from:[9,1],to:[16,12]});p.line(11,2,14,2,'#5c4838');}p.outline();}));

const SOCKC=['#e8584c','#f8e8c0','#4c9cd8','#f8c840','#70b858'].map(x=>ramp(x)),
sockAt=(i,v,x,y)=>{const k=Math.floor(clamp(v,0,.99)*5),w=SOCKC[1][k],r=SOCKC[clamp(i,0,4)];return i===0&&y%6<2||i===2&&(x+y)%7<2?w:i===4&&y%8<3?SOCKC[3][k]:r[k];};
const SOCKS=findArt('fi_r_socks',40,38,p=>{p.ball(19.5,17,16,16,'#888');p.clip();
  for(let y=0;y<34;y++)for(let x=0;x<40;x++){if(!(p.get(x,y)>>>24))continue;const u=(x-19.5)/Math.sqrt(Math.max(.1,1-((y-17)/17)**2))/16.5;p.set(x,y,sockAt(Math.floor((u+1)*2.5),(x-19.5)*-.02+(17-y)*.022+.55,x,y));}
  p.unclip();p.gpoly([[10,30],[29,30],[25,36],[14,36]],SOCKC[0]);p.outline();});
const LIMP=findArt('fi_r_limp',50,17,p=>{for(let x=2;x<47;x++){const h=5+4*Math.sin(x*.16+.6)+2*Math.sin(x*.43)+(x<8?x-8:x>40?40-x:0)*.7,b=14+Math.round(Math.sin(x*.3)*.8);for(let y=Math.round(b-Math.max(2,h));y<=b;y++)p.set(x,y,sockAt(Math.floor((x-2)/9),1.05-(y-(b-h))/(h+1)*.8-(x%9<2?.25:0),x,y));}p.outline();});
const NUT=findArt('fi_r_nut',18,11,p=>{const r=ramp('#b87a44');p.ball(8.5,2,7.6,7.6,r,{dither:.4});for(let x=0;x<18;x++)for(let y=0;y<2;y++)p.set(x,y,null);p.rect(1,2,15,1,r[4]);for(const x of[4,8,12])p.curve(x,3,x-1,6,x+(x<8?2:x>8?-2:0),8,r[1]);p.outline();});
/** The sock balloon and its pilot. x = middle, y = bottom of the basket. o:{fill:0..1 how much air is in it, dir, wave, hop} */
const drawBalloon=(g,x,y,t,o={})=>{const f=o.fill===undefined?1:o.fill;x=Math.round(x*2)/2;y=Math.round(y*2)/2;g.save();g.imageSmoothingEnabled=false;
  if(f<=.02)g.drawImage(LIMP(),x+7,y-15);else{const w=Math.round(lerp(50,40,f)),h=Math.round(lerp(16,38,f)),k=ease.inOut(f);if(f>.9){g.fillStyle='#4a3428';for(const d of[-1,1])for(let i=0;i<14;i++)g.fillRect(Math.round(x+d*(7-i*.12)-.5),y-9-i,1,1);}g.drawImage(SOCKS(),Math.round(lerp(x+7,x-w/2,k)),Math.round(lerp(y-h+1,y-22-h,k)),w,h);}
  g.drawImage(BugArt.mini('jumper',o.dir||'left',Math.floor(t/12)%2),x-8,y-20-(o.hop?Math.abs(Math.sin(t*.2))*3:0));g.drawImage(NUT(),x-9,y-10);
  if(o.wave){const u=Math.floor(t/7)%2;g.fillStyle='#231a2c';g.fillRect(x+5,y-19-u*2,2,5);g.fillRect(x+5+u,y-21-u*2,3,3);g.fillStyle='#fff';g.fillRect(x+6+u,y-20-u*2,1,1);}g.restore();};


const PUFFER=[0,1].map(f=>findArt('fi_r_puff'+f,18,17,p=>{const r=ramp('#f2e8d4');p.limb([[9,12],[9,15]],3,2.4,'#c8b090');p.ball(8.5,8+f*.5,7,6.4-f*.5,r,{dither:.5});p.clip();for(const[x,y]of[[5,7],[11,5],[12,10],[7,11],[4,10]]){p.set(x,y,r[1]);p.set(x-1,y-1,r[4]);}p.unclip();p.ell(8.5,2+f,1.4,.6,'#7a6048');p.outline();}));

const TUB=[0,1].map(f=>findArt('fi_r_tub'+f,46,42,p=>{const w=ramp('#eef0f6'),s=ramp('#f0b890'),c=ramp('#f088b0'),b=ramp('#c08a50');
  p.limb(f?[[30,20],[37,28],[40,38]]:[[30,18],[37,17],[42,11]],1.4,1.2,b);p.ball(f?40:42,f?38:10,2.4,2.8,'#f4e8c8');
  p.ball(21,21,7.4,8,s);p.limb([[26,20],[32,f?22:18]],2,1.8,s);p.ball(20,12,7,7,s);p.ball(20,7.6,7.6,5.4,c);p.clip();for(const[x,y]of[[16,6],[21,4],[25,8],[19,9]])p.set(x,y,'#fff');p.unclip();p.rect(12,11,16,1.4,c[1]);p.rect(15,14,1,2,'#231a2c');p.rect(20,14,1,2,'#231a2c');p.ball(17.4,16.6,1.7,1.3,s);p.limb([[13,18],[22,18.6]],1.3,1.2,'#fbf4ec');
  for(const[x,y,r]of[[9,24,3],[14,25,3.4],[20,26,3],[27,25,3.4],[33,24,2.8]])p.ball(x,y+(f?.6:0),r,r*.8,'#ffffff');
  p.gpoly([[3,26],[39,26],[36,36],[31,40],[11,40],[6,36]],w,{from:[8,24],to:[34,44]});p.rect(1,25,40,3,w[4]);p.rect(1,28,40,1,w[1]);p.rect(8,31,3,4,w[4]);p.outline();p.rect(36,20,2,5,'#d8b040');p.rect(34,19,4,2,'#f0d060');}));

const BLIMP=findArt('fi_r_blimp',132,58,p=>{const r=ramp('#b8c0dc'),k=ramp('#f07a4c');p.gpoly([[104,18],[126,4],[128,18],[116,24]],k);p.gpoly([[104,32],[126,46],[128,32],[116,26]],k,{from:[104,24],to:[128,56]});p.ball(62,24,58,21,r,{dither:.5});p.clip();p.rect(0,40,132,3,k[2]);p.ell(5,24,7,14,k[2]);p.curve(14,14,50,2,96,8,'#ffffff',2);for(const x of[34,62,90])p.curve(x,3,x+4,24,x,45,r[1],1);p.unclip();p.gpoly([[104,24],[130,22],[130,27],[104,28]],k);
  p.gpoly([[48,44],[78,44],[73,53],[53,53]],ramp('#8890b0'));for(const x of[54,60,66,71])p.rect(x,46,3,3,'#fff4b0');p.rect(18,14,86,18,'#8a90ac');p.rect(19,15,84,16,'#17121f');p.outline();});

const WHALE=findArt('fi_r_whale',176,84,p=>{const b=ramp('#7ea6ea'),w=ramp('#e6f0ff');p.limb([[96,36],[132,40],[154,34]],22,4,b);p.gpoly([[150,36],[164,14],[175,12],[168,28],[172,44],[160,44]],b,{from:[150,12],to:[172,48]});p.ball(62,38,58,27,b,{dither:.7});
  p.clip();p.ball(46,60,52,20,w,{dither:.5});for(let i=0;i<7;i++)p.curve(6+i*3,48+i*3.4,34,56+i*4,72-i*2,54+i*3.6,b[3],1);const R=seeded(11);for(let i=0;i<34;i++){const x=20+R()*140,y=12+R()*34;p.set(x,y,'#ffffff');if(i%4===0){p.set(x-1,y,'#dcecff');p.set(x+1,y,'#dcecff');p.set(x,y-1,'#dcecff');p.set(x,y+1,'#dcecff');}}p.curve(20,20,60,8,112,20,b[4],1.6);p.curve(4,42,22,50,40,45,b[0],1.4);p.unclip();
  p.gpoly([[58,54],[80,56],[96,78],[84,80],[66,70]],b,{from:[58,52],to:[92,84]});p.gpoly([[112,20],[122,10],[126,22]],b);p.ell(30,38,2.4,2.6,'#22305c');p.set(29,37,'#fff');p.curve(25,33,30,31,35,34,b[1],1);p.outline('#c8dcff');});
defBug('fi_r_tub',{mini(p,f){},draw(p,f){const q=new Px(46,42);TUB[f](q);for(let y=0;y<42;y++)for(let x=0;x<46;x++){const c=q.get(x,y);if(c>>>24)p.d[(y+14)*p.w+x+9]=c;}}});

// ═════════════ LITTLE HELPERS ═════════════
const me=()=>World.player,lead=()=>G.party.find(b=>b.hp>0),away=e=>Math.abs(e.x-me().x)+Math.abs(e.y-me().y);
/** How bright it is on a map: 1 = day, .6 = dusk, .3 = night */
const bright=m=>{const l=typeof m.light==='function'?m.light():m.light;if(!l||l==='day'||l==='dream')return 1;if(l==='dusk')return .6;if(l[0]!=='#')return .3;return(parseInt(l.slice(1,3),16)+parseInt(l.slice(3,5),16)+parseInt(l.slice(5,7),16))/765;};
const on=(L,ok)=>m=>L.includes(m.id)&&(!ok||ok(m)),day=m=>bright(m)>.65,night=m=>bright(m)<.62;
/** A place just outside the picture, ahead of the player if there is one, so nobody pops up out of thin air. */
const ahead=(h,o={})=>{const p=me(),[dx,dy]=DIRS[p.dir],ok=o.ok||(()=>true),q=Object.assign({min:7,max:16,off:true},o);return h.spot(Object.assign({},q,{ok:(x,y)=>((x-p.x)*dx+(y-p.y)*dy)>=5&&ok(x,y)}))||h.spot(q);};
const busy=e=>Happen.called(e)||World.promptAt&&World.promptAt.ent===e&&!me().moving;
/** Gives a visitor a mind of its own. When its time is up it still walks away like everybody else. */
const mind=(e,fn,always)=>{e.brain=()=>{if(e.go==='cross')Happen.brain(e);else if(always||!busy(e))fn(e);};return e;};
const leave=(e,speed)=>{e.go='cross';e.path=null;e.to=null;e.wait=0;if(speed)e.speed=speed;};
const stepTo=(e,x,y,speed)=>{const pa=World.pathFor(e,x,y);return!!(pa&&pa.length&&World.tryStep(e,pa[0],speed,true));};
/** Runs every frame while the visitors are here */
const tick=(h,fn)=>h.thing('fi_r_none',0,0,{life:1e9,tick:t=>{if(!h.guests.length)h.unthing(t);else fn(t);}});
defObj('fi_r_none',{w:1,h:1,solid:false,flat:true,draw(){}});
/** A picture for the notebook, 76×76 */
const page=(sky,paint)=>{let c;return()=>{if(!c){c=makeCanvas(76,76);const g=c.getContext('2d');g.fillStyle=sky;g.fillRect(0,0,76,76);g.imageSmoothingEnabled=false;paint(g);}return c;};};
const shade=(g,x,y,w,a=.15)=>{g.globalAlpha=a;g.fillStyle='#141032';g.beginPath();g.ellipse(x,y,w,w*.32,0,0,7);g.fill();g.globalAlpha=1;};
const whaleSong=(r=1)=>Sfx('song',{r:.36*r,v:.7}),shutter=()=>{Sfx('click');Sfx('light',{v:.3});},achoo=async s=>{Sfx('gust',{r:2.4,v:.5});await s.wait(16);Sfx('spray',{r:.75});Sfx('squeak',{r:.8,v:.35});};

// ═════════════ OVERHEAD ═════════════
// ── geese that can spell. Wave, and they spell something else ──
{const V=[[0,28],[16,18],[16,38],[32,8],[32,48],[48,-2],[48,58],[64,-12],[64,68],[80,-22]],HI=[[0,0],[0,19],[0,38],[21,19],[42,0],[42,19],[42,38],[78,0],[78,19],[78,38]],LOVE=[[16,-6],[62,-6],[-2,8],[39,8],[80,8],[4,27],[74,27],[20,44],[58,44],[39,60]];
let S=[],out=0;
const spots=(t,i)=>{let n=S.length-1;while(n&&t<S[n][0])n--;const a=S[Math.max(0,n-1)][1][i],b=S[n][1][i],k=smooth((t-S[n][0]-i*5)/60);return[lerp(a[0],b[0],k),lerp(a[1],b[1],k)];};
defHappening('fi_r_geese',{maps:on(['mosswick','mossywoods','murkypond','hivemeadow','sporeham','wreckage'],day),again:true,name:'GEESE THAT CAN SPELL',note:'You waved at some geese that spelled HI in the sky. They made you a heart, and nobody is ever going to believe it.',
  pic:page('#9cd0f0',g=>LOVE.forEach(([x,y],i)=>g.drawImage(GOOSE[i%2](),0,0,24,20,x*.62+4,y*.72+8,18,15))),
  run(h){S=[[0,V],[190,HI]];out=470;Sfx('honk',{v:.4});let honk=0;h.show({life:640,label:'Wave',draw(g,t){const d=Math.max(0,t-out),x0=(t<150?lerp(250,70,ease.out(t/150)):70-(t-150)*.05)-(d<40?d*d*.03:48+(d-40)*2.4);
      if(t>190&&!honk){honk=1;Sfx('honk',{v:.4});}
      for(let j=0;j<2;j++)for(let i=0;i<10;i++){const[a,b]=spots(t,i),x=x0+a,y=52+b+Math.sin(t*.06+i*1.7)*1.5;if(j)g.drawImage(GOOSE[Math.floor((t+i*5)/9)%2](),Math.round(x*2)/2,Math.round(y*2)/2);else shade(g,x+12,y+66,8,.14);}},
    wish:async s=>{const k=Happen.sky;await s.jump('player');Sfx('honk',{v:.5});await s.read('The geese talk about it. *Honk. Honk honk.*');if(k){S=[[0,V],[k.t-1,spots(k.t,0)&&(k.t<190?V:HI)],[k.t,LOVE]];out=k.t+280;k.life=out+110;}await h.seen(s,'fi_r_geese');}});}});}

// ── a blimp that knows a lot about you ──
{const lamps=(()=>{const C=new Map();return str=>{let c=C.get(str);if(!c){const w=str.length*8,b=makeCanvas(w,8),q=b.getContext('2d');q.font='8px "Press Start 2P", monospace';q.textBaseline='top';q.fillStyle='#fff';q.fillText(str,0,0);const d=q.getImageData(0,0,w,8);for(let i=0;i<d.data.length;i+=4){const v=d.data[i+3]>110;d.data[i]=255;d.data[i+1]=176;d.data[i+2]=60;d.data[i+3]=v?255:0;}q.putImageData(d,0,0);c=b;if(C.size>12)C.clear();C.set(str,c);}return c;};})();
const news=()=>{const hat=GEAR.hat[G.gear.hat],n=G.stats.steps;return[`HELLO ${(G.name||'YOU').toUpperCase()}!`,G.gear.hat==='none'||!hat?'NICE HAIR!':'NICE '+hat.name+'!',`YOU HAVE WALKED ${n.toLocaleString('en-US')} STEPS!`,n%2?'DRINK SOME WATER!':'TIE YOUR SHOE!'].join('   ');};
defHappening('fi_r_blimp',{maps:['mushicity','neonrow','storeroof'],again:true,name:'THE BLIMP',note:'You waved at a blimp that knew your name, your hat and your steps. It wrote: WE SAW THAT!',
  pic:page('#8cb8e8',g=>{g.drawImage(BLIMP(),5,18,66,29);g.fillStyle='#ffb03c';[[17,26,1,6],[18,29,2,1],[20,26,1,6],[22,26,1,6],[25,26,1,4],[25,31,1,1]].forEach(r=>g.fillRect(...r));shade(g,38,66,24,.25);}),
  run(h){const txt=news();let saw=-1;Sfx('engine',{v:.25});h.show({life:920,label:'Wave',draw(g,t){const x=Math.round((246-t*.43)*2)/2,y=Math.round((26+Math.sin(t*.018)*5)*2)/2;shade(g,x+64,y+128,58,.14);g.drawImage(BLIMP(),x,y);
      const w=Math.floor(t/3)%2;g.fillStyle=w?'#e8f0ff':'#7884a8';g.fillRect(x+131,y+17,2,8);g.fillStyle=w?'#7884a8':'#e8f0ff';g.fillRect(x+131,y+25,2,8);
      g.save();g.beginPath();g.rect(x+20,y+16,82,14);g.clip();if(saw>=0){if(Math.floor((World.t-saw)/14)%4<3)g.drawImage(lamps(Math.floor((World.t-saw)/56)%2?'THAT!':'WE SAW'),x+(Math.floor((World.t-saw)/56)%2?41:37),y+19);}else{const c=lamps(txt),L=c.width+90;g.drawImage(c,Math.round(x+102-(t*.95)%L),y+19);}g.restore();},
    wish:async s=>{await s.jump('player');saw=World.t;Sfx('ding');await s.wait(100);await h.seen(s,'fi_r_blimp');}});}});}

// ── very rare ──
{const swim=(g,x,y,z,t)=>{const im=WHALE(),n=44,w=im.width/n;for(let i=n-1;i>=0;i--){const k=i/n,dy=Math.sin(t*.045-k*2.6)*(.6+k*k*11)*z;g.drawImage(im,i*w,0,w,im.height,x+i*w*z,Math.round((y+dy)*2)/2,w*z+(z<1?.4:0),im.height*z);}};
defHappening('fi_r_whale',{maps:on(['high','murkypond','lilyport','mossywoods','hivemeadow','joadsrest','hollow']),weight:1,again:true,name:'THE WHALE',note:'You saw a whale swim across the sky, with a small one behind it. You did not say anything for a while.',
  pic:page('#5a78c8',g=>{g.imageSmoothingEnabled=true;swim(g,3,16,.41,0);swim(g,46,52,.15,10);g.fillStyle='#fff';[[8,8],[30,5],[62,12],[14,62],[36,58]].forEach(q=>g.fillRect(q[0],q[1],1,1));}),
  run(h){let wink=-99;whaleSong();h.show({life:1180,label:'Look',draw(g,t){const f=Math.min(1,t/60,(1180-t)/60),x=248-t*.4,y=36+Math.sin(t*.012)*9;shade(g,x+80,y+140,70,.1);g.globalAlpha=.94;swim(g,x,y,1,t);g.globalAlpha=.94;g.imageSmoothingEnabled=true;swim(g,x+190,y+52+Math.sin(t*.03)*6,.34,t*1.7);
      if(t<wink+24||t%420>408){const e=Math.round((y+Math.sin(t*.045-.45)*1)*2)/2;g.fillStyle='#9cc4f2';g.fillRect(x+27,e+35,6,6);g.fillStyle='#22305c';g.fillRect(x+27,e+38,6,1);}
      for(let i=0;i<26;i++){const k=(t*.006+hash2(i,3))%1,a=x+20+hash2(i,7)*230,b=y+10+hash2(i,9)*70+k*26;g.globalAlpha=(1-k)*.9*f;g.fillStyle=i%3?'#fff':'#bfe0ff';g.fillRect(a,b,1,1);if(k<.3){g.fillRect(a-1,b,3,1);g.fillRect(a,b-1,1,3);}}g.globalAlpha=1;},
    wish:async s=>{wink=Happen.sky?Happen.sky.t:0;whaleSong(1.25);await s.wait(70);await s.read('It winked. You don\'t say *anything* for a while.');await h.seen(s,'fi_r_whale');},end(){if(!foundIt('fi_r_whale'))Script.run(s=>h.seen(s,'fi_r_whale'));}});}});}

// ── fireflies: press A when they blink, four times running ──
{const BEAT=84,dot=(()=>{let c;return()=>{if(!c){c=makeCanvas(26,26);const g=c.getContext('2d'),q=g.createRadialGradient(13,13,0,13,13,13);q.addColorStop(0,'rgba(236,255,140,.95)');q.addColorStop(.2,'rgba(214,244,96,.55)');q.addColorStop(1,'rgba(180,220,60,0)');g.fillStyle=q;g.fillRect(0,0,26,26);}return c;};})();
let F={};const off=t=>{const p=t%BEAT;return p>BEAT/2?p-BEAT:p;};
defHappening('fi_r_fireflies',{maps:on(['lilyport','hollow','mosswick','mossywoods','murkypond','hivemeadow','joadsrest'],night),again:true,name:'THE FIREFLIES',note:'All the fireflies blink at the same time. You blinked with them, and you were very good at it.',
  pic:page('#1c2448',g=>{for(let i=0;i<17;i++){const x=hash2(i,1)*66-6,y=hash2(i,2)*62-6;g.drawImage(dot(),x,y);g.fillStyle='#fcffd8';g.fillRect(x+12,y+12,2,2);}}),
  tryIt:async()=>{for(let i=0;i<5&&Happen.sky;i++){Happen.sky.t=BEAT*(4+i)-2;World.player.dir='down';Happen.press();await Test.run(3);await Test.settle();}},
  run(h){const p=me(),R=[];for(let i=0;i<80;i++)R.push({x:p.px+8+rnd(-170,170),y:p.py+rnd(-150,130),o:rnd(-34,34),s:rnd(9)});F={n:0,hit:-99,miss:-999,all:0};
    h.show({life:2100,label:'Blink',draw(g,t){const sync=clamp((t-60)/260,0,1),c=World.cam,edge=Math.min(1,t/50,(this.life-t)/60),N=F.all?80:32+F.n*8;
      for(let i=0;i<N;i++){const q=R[i],x=q.x+Math.sin(t*.011+q.s*5)*14-c.x,y=q.y+Math.sin(t*.017+q.s*3)*9-c.y;if(x<-14||y<-14||x>VW+14||y>VH+14)continue;let b=Math.max(0,1-Math.abs(off(t+q.o*(1-sync)))/15);if(t-F.miss<70)b*=.12;if(F.all)b=Math.max(b,clamp((t-F.all-Math.hypot(x-VW/2,y-VH/2)*.35)/24,0,1)*(.7+.3*Math.sin(t*.1+q.s)));
        g.globalAlpha=b*edge;g.drawImage(dot(),Math.round(x)-13,Math.round(y)-13);g.fillStyle='#fcffd8';g.fillRect(Math.round(x)-1,Math.round(y)-1,2,2);g.globalAlpha=(1-b)*.7*edge;g.fillStyle='#4a5030';g.fillRect(Math.round(x)-1,Math.round(y),2,1);}
      const k=1-(t-F.hit)/30;if(k>0&&k<=1){const w=60+F.n*22;g.globalAlpha=k*.9;g.drawImage(dot(),me().px+8-c.x-w/2,me().py+4-c.y-w/2,w,w);}g.globalAlpha=1;},
    wish:async s=>{const k=Happen.sky;if(!k)return;k.used=false;if(F.all)return;F.hit=k.t;if(Math.abs(off(k.t))>14||k.t<200){F.n=0;F.miss=k.t<200?-999:k.t;Sfx('pop',{v:.5});UI.toast(k.t<200?'Not yet! Wait until they blink together.':'Too early or too late!');return;}
      F.n++;Sfx('ding',{r:.8+F.n*.14});if(F.n===1)UI.toast('You blinked with them! Again!');if(F.n<4)return;F.all=k.t;k.used=true;k.life=k.t+420;Sfx('light');await s.wait(50);await s.read('You are one of the *fireflies* now. They took a vote.');await h.seen(s,'fi_r_fireflies');}});}});}

// ═════════════ LYING ABOUT ═════════════
// ── a puffball with good manners ──
{let P={};const SICK=['#e8d8b8','#c8b088','#fff4dc'];
defObj('fi_r_puff',{w:1,h:1,size:[18,20],solid:false,draw(g,x,y,t){const a=World.t-P.at,f=a<16?1:0;g.drawImage(PUFFER[f](),x-1,Math.round(y-16+(f?1:0)));if(t%90<1&&!f)World.parts.push({k:'dot',x:x+8,y:y-15,vx:rnd(-.1,.1),vy:-.15,g:0,t:0,life:50,c:SICK[0]});}});
defHappening('fi_r_puff',{maps:['hollow','sporeham','mossywoods'],name:'A POLITE PUFFBALL',pic:page('#a8cc88',g=>g.drawImage(PUFFER[0](),0,0,18,17,11,12,54,51)),note:'You poked a puffball and sneezed. Somebody said "Bless you!" and you still don\'t know who.',
  run(h){const a=ahead(h,{open:true});if(!a)return false;P={at:-99};const poof=()=>{P.at=World.t;Sfx('spores');Sfx('pop');for(let i=0;i<26;i++)World.parts.push({k:'dot',x:a[0]*TS+8+rnd(-4,4),y:a[1]*TS+rnd(-3,3),vx:rnd(-.9,.9),vy:rnd(-1.3,-.2),g:.012,t:0,life:rint(40,80),c:pick(SICK),s:rint(1,3)});};
    h.thing('fi_r_puff',a[0],a[1],{label:'Poke',talk:async s=>{poof();await s.wait(34);await s.emote('player','...',30);await achoo(s);await s.jump('player',1.4);World.burst(me().px+8,me().py+4,'drop',7);await s.wait(30);
      const i=await s.choose(null,'"Bless you!" says *somebody*. There is nobody here.',['Thank you','Who said that?']);await s.wait(30);await s.read(i?'"*Nobody,*" says nobody.':'"*You\'re welcome!*" says nobody.');if(i)Sfx('spores',{v:.4});await h.seen(s,'fi_r_puff');}});}});}

// ═════════════ VISITORS ═════════════
// ── twelve caterpillars who all follow the one in front ──
{let K={};const RING=[[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[2,3],[1,3],[0,3],[0,2],[0,1]];
defHappening('fi_r_circle',{maps:['mossywoods','hivemeadow','high','mosswick','wreckage'],name:'THE CATERPILLAR CIRCLE',pic:'bug:tentcat',note:'You met twelve caterpillars walking in a circle, and then they all walked behind you. They found a leaf in the end.',
  tryIt:async()=>{const p=me(),e=Happen.guests[0];World.place(p,e.x,e.y+1);World.talkTo(e);await Test.settle();for(let i=0;i<40&&!foundIt('fi_r_circle');i++){K.n=99;await Test.run(10,false);await Test.settle();}},
  run(h){const W=World,ok=(x,y)=>{for(let j=-1;j<5;j++)for(let i=-1;i<5;i++)if(!W.ground(x+i,y+j)||W.kind(x+i,y+j)==='tall'||W.entAt(x+i,y+j))return false;return RING.every(([i,j])=>h.good(x+i,y+j,{},null,null));};const a=ahead(h,{max:18,ok})||h.spot({min:5,max:18,ok});if(!a)return false;K={lead:null,n:0};
    const L=RING.map(([x,y],i)=>h.guest({id:'fi_r_cat'+i,bugSprite:'tentcat',name:'CATERPILLAR',x:a[0]+x,y:a[1]+y,life:4200,label:'Look',talk:async(s,e)=>{if(K.done){await s.read('It is eating. It waves with *six* feet.');return;}if(K.lead){await s.read('It is following the one in front. The one in front is following *you*.');return;}
        const i=await s.choose(null,'*Twelve caterpillars*, each one following the one in front. There is no *first* one.',['Say "Follow me!"','Walk with them']);
        if(i){await s.read('It is fun, but it goes *nowhere*.');return;}const n=L.indexOf(e);K.lead=L.map((_,j)=>L[(n-j+12)%12]);K.n=0;K.from=G.stats.steps;Sfx('hop');for(const c of L){c.vz=1.6;c.z=.01;}await s.read('Twelve caterpillars look at *you*.');}}));
    L.forEach((e,i)=>{e.at=i;mind(e,e=>{if(K.done){Happen.brain(e);return;}if(!K.lead){if(L.some(c=>c.moving&&c.step>1||RING[(c.at+1)%12][0]+a[0]===me().x&&RING[(c.at+1)%12][1]+a[1]===me().y)||L.some(busy))return;const q=RING[e.at=(e.at+1)%12];W.tryStep(e,dirTo(e.x,e.y,a[0]+q[0],a[1]+q[1]),30,true);return;}
        const k=K.lead.indexOf(e),T=W.tail||[],f=k?K.lead[k-1]:T[T.length-1]||me(),x=f.fx,y=f.fy,d=Math.abs(e.x-x)+Math.abs(e.y-y);if(!d||x===me().x&&y===me().y)return;const v=me().run?6:d>1?8:11;if(d===1)W.tryStep(e,dirTo(e.x,e.y,x,y),v,true);else stepTo(e,x,y,v);});});
    tick(h,()=>{if(!K.lead||K.done||Script.running||me().moving)return;K.n=Math.max(K.n,G.stats.steps-K.from);if(K.n<22)return;K.done=true;const e=K.lead[0];Script.run(async s=>{e.emote={k:'!',t:50};Sfx('emote');await s.wait(40);await s.read('The first caterpillar has found a *leaf*. The others have found the first caterpillar.');for(const c of L){World.burst(c.px+8,c.py+4,'heart',2);c.go='wander';c.hx=c.x;c.hy=c.y;c.life=700+rint(0,300);}Sfx('crunch');await h.seen(s,'fi_r_circle');});});}});}

// ── a very long plank ──
defChar('fi_r_mover',Object.assign({},CHARS.man2,{hat:'cap',hatC:'#e8a030',top:'overalls',topC:'#4878b0',innerC:'#f0e4c8',extra:[],backdrop:['#e8c890','plain']}));
{let B=null;const LEN=4;
defObj('fi_r_plank',{w:1,h:1,solid:false,flat:true,draw(){},over(g){if(!B||B.man.gone&&B.ant.gone)return;const s=B.s,x0=B.man.px+8-s*8,x1=B.ant.px+8+s*7,y0=B.man.py-3,y1=B.ant.py+2,n=Math.round(Math.abs(x1-x0)),x=Math.min(x0,x1),a=x0<x1?y0:y1,b=x0<x1?y1:y0;for(let i=0;i<=n;i+=2){const y=Math.round((a+(b-a)*i/n)*2)/2;g.fillStyle='#4a2c1c';g.fillRect(x+i-(i?0:1),y-1,i&&i<n-1?2:3,7);g.fillStyle='#e8b878';g.fillRect(x+i,y,2,1);g.fillStyle=i%22<2||i%34===8?'#a87040':'#d09858';g.fillRect(x+i,y+1,2,3);g.fillStyle='#8a5830';g.fillRect(x+i,y+4,2,1);}}});
defHappening('fi_r_plank',{maps:['mushicity','wreckage'],name:'THE LONG PLANK',pic:'fi_r_mover',note:'You met a man who carries a very long plank all by himself. Only you know about the ant on the other end.',
  tryIt:async()=>{const e=Happen.guests[1];World.place(me(),e.x,e.y+1);World.talkTo(e);await Test.settle();},
  run(h){const W=World,p=me(),L=[];for(let dy=-4;dy<=4;dy++)for(const s of[1,-1]){const y=p.y+dy,from=p.x+s*9,to=p.x-s*(8+LEN);let ok=true;for(let x=from+s*LEN;x!==to-s&&ok;x-=s)if(!W.ground(x,y)||W.kind(x,y)==='ledge'||W.exitAt(x,y)||h.hidden(x,y)||W.entAt(x,y)&&W.entAt(x,y)!==p)ok=false;if(ok)L.push([from,y,s,to]);}if(!L.length)return false;const[x,y,s,to]=pick(L),dir=s>0?'left':'right';
    const man=h.guest({id:'fi_r_man',sprite:'fi_r_mover',name:'MAN WITH A PLANK',x,y,life:3000,talk:async(q,e)=>{const i=await q.choose('fi_r_man','Careful! *Long plank!* And I carry it all by *myself*.',['Wow!','Look behind you']);e.dir=i?OPP[dir]:'down';await q.wait(24);await q.say('fi_r_man',i?'I see a plank. What am I looking *for?*':'I know! It doesn\'t even feel *heavy*.');e.dir=dir;}});
    const ant=h.guest({id:'fi_r_antb',bugSprite:'leafcutter',name:'ANT',x:x+s*LEN,y,life:3000,label:'Look',talk:async q=>{const c=['Give it a berry','Say nothing'],b=hasItem('berry'),i=b?await q.choose(null,'The *ant* winks at you.',c):1;if(b&&!i){addItem('berry',-1);Sfx('eat');World.burst(ant.px+8,ant.py,'heart',6);await q.wait(30);}else if(!b)await q.read('The *ant* winks at you.');await h.seen(q,'fi_r_plank');}});
    man.dir=ant.dir=dir;B={man,ant,s};for(const e of[man,ant])e.brain=()=>{};h.thing('fi_r_plank',x,y,{life:1e9,tick(t){if(!h.guests.length)return h.unthing(t);if(man.gone||ant.gone){man.gone=ant.gone=true;return;}man.life=ant.life=99;if(man.moving||ant.moving||busy(man)||busy(ant))return;if(man.x===to){man.gone=ant.gone=true;return;}if([man,ant].some(e=>W.entAt(e.x-s,e.y,e))){if(!man.emote)man.emote={k:'sweat',t:60};return;}for(const e of[man,ant])W.tryStep(e,dir,20,true);}});}});}

// ── a line for nothing ──
defHappening('fi_r_line',{maps:['formica'],name:'THE LINE',pic:'bug:leafcutter',note:'You stood in line with some ants, all the way to the front. There was nothing there, but it was a great view.',
  run(h){const W=World,a=h.spot({min:3,max:12,ok:(x,y)=>{for(let j=0;j<7;j++)for(const i of[-1,0,1])if(!W.ground(x+i,y-j)||W.entAt(x+i,y-j)&&W.entAt(x+i,y-j)!==me()||!i&&!h.good(x,y-j,{},null,null)||W.kind(x+i,y-j)==='ledge')return false;return me().x!==x||me().y>y||me().y<y-7;}});if(!a)return false;let busyNow=false;
    const[x,y]=a,L=[];const talk=async(s,e)=>{if(busyNow)return;const n=L.indexOf(e);if(n<0){await s.read('The ant is telling everybody about the *front of the line*.');return;}if(await s.choose(e.id,n?'I don\'t know what this line is *for*. But it is moving!':'I am *next!* I don\'t know what for.',['Get in line','No thanks'],{pic:'bug:leafcutter',cancel:1}))return;
      busyNow=true;const p=me();await s.walk('player',[x,y]);p.dir='up';for(let k=0;k<5;k++){const f=L.shift();await s.wait(40);Sfx('ding',{v:.5});f.dir=k%2?'left':'right';W.tryStep(f,f.dir,14,true);await s.wait(16);f.hx=f.x;f.hy=f.y;f.go='wander';f.life=1400;f.brain=Happen.brain;for(const c of[...L,p])W.tryStep(c,'up',16,true);Sfx('step');await s.wait(22);}
      W.tryStep(p,'up',16,true);await s.wait(24);await s.read('You are *first in line!* There is nothing here.');const z=h.guest({id:'fi_r_last',bugSprite:'leafcutter',name:'ANT',x,y:y+1<W.map.h&&W.ground(x,y+1)?y+1:y,go:'wander',life:1600,talk:async s=>s.say('fi_r_last','I am *first* now. This is the best day of my life.',{pic:'bug:leafcutter'}),label:'Talk'});z.dir='up';await s.walk('fi_r_last',[x,p.y+1],{speed:9});p.dir='down';await s.wait(10);
      const i=await s.choose('fi_r_last','Excuse me. What is this line *for?*',['No idea','It is worth it'],{pic:'bug:leafcutter'});await s.say('fi_r_last',i?'I *knew* it!':'*Great.* I will wait here.',{pic:'bug:leafcutter'});await h.seen(s,'fi_r_line');};
    for(let i=0;i<5;i++){const e=h.guest({id:'fi_r_line'+i,bugSprite:'leafcutter',name:'ANT',x,y:y-5+i,life:3600,talk});e.dir='up';e.def.noturn=true;mind(e,()=>{e.dir='up';if(chance(.004)){e.vz=1.2;e.z=.01;}});L.push(e);}}});

// ── a bee giving directions ──
{let D={};const dance=()=>{const e=D.e;if(!e||e.gone||e.go||e.moving)return;const n=D.slow?150:92,k=(World.t%n)/n,lap=Math.floor(World.t/n)%2?1:-1,[dx,dy]=DIRS[D.dir],go=k<.55,f=go?lerp(-9,11,k/.55):11-20*smooth((k-.55)/.45),s=go?Math.sin(World.t*.9)*1.6:Math.sin((k-.55)/.45*Math.PI)*9*lap;e.px=e.x*TS+dx*f+dy*s;e.py=e.y*TS+dy*f+dx*s;if(dx)e.dir=go?D.dir:OPP[D.dir];else e.dir=lap>0?'left':'right';if(go&&World.t%5===0)World.parts.push({k:'spark',x:e.px+8,y:e.py+12,t:0,life:D.slow?52:32,c:'#f8d848'});};
defObj('fi_r_floor',{w:1,h:1,solid:false,flat:true,draw(g,x,y){dance();shade(g,x+8,y-3,15,.08);}});
defHappening('fi_r_waggle',{maps:['hivemeadow','hive','mossywoods','mosswick'],name:'THE BEE DANCE',pic:'bug:honeybee',note:'Bees dance to show each other where the good flowers are. You understood one!',
  tryIt:async()=>{const e=Happen.guests[0];World.place(me(),e.x,e.y+1);Test.picks=[DIRN.indexOf(D.dir)<0?0:['up','down','left','right'].indexOf(D.dir)];World.talkTo(e);await Test.settle();},
  run(h){const a=ahead(h,{open:true})||h.spot({min:4,max:9,open:true});if(!a)return false;const e=h.guest({id:'fi_r_bee',bugSprite:'honeybee',name:'HONEYBEE',x:a[0],y:a[1],life:3400,label:'Look',talk:async(s,e)=>{
      const i=await s.choose(null,D.slow?'It does the dance again. *Very slowly*. For you.':'A dancing bee is telling you where the good *flowers* are. Which way?',['Up','Down','Left','Right']);if(['up','down','left','right'][i]!==D.dir){Sfx('buzz',{v:.6});e.emote={k:'...',t:50};await s.wait(30);await s.read('The bee looks at you for a *long* time.');D.slow=true;return;}
      Sfx('buzz',{v:.6});World.burst(e.px+8,e.py,'heart',5);e.go='gone';e.px=e.x*TS;e.py=e.y*TS;const n=9;for(let k=0;k<n;k++){World.tryStep(e,D.dir,5,true);await s.wait(6);}await s.wait(30);for(let k=0;k<n;k++){World.tryStep(e,OPP[D.dir],5,true);await s.wait(6);}await s.give('honey',1);await h.seen(s,'fi_r_waggle');leave(e,8);}});
    D={e,dir:pick(DIRN)};e.brain=()=>{if(e.go==='cross')Happen.brain(e);};h.thing('fi_r_floor',a[0],a[1],{life:1e9,tick(t){if(e.gone||e.go==='cross')h.unthing(t);}});}});}

// ── very shy. Stand still and it comes to you ──
{let U={};
defHappening('fi_r_dust',{maps:['piphouse','jessehouse','school','margocabin','lily_inn','inn_spore','house_oyster','house_button','beehouse','cocoonhotel','cafe','shoehouse'],name:'A SHY DUST BUNNY',pic:'bug:fi_r_dust',note:'You stood very still, and a dust bunny sat on your shoe. You sneezed, and then there were two.',
  tryIt:async()=>{for(let i=0;i<60&&!U.tame;i++)await Test.run(20,false);if(U.e&&U.tame)World.talkTo(U.e);await Test.settle();},
  run(h){const a=h.spot({min:3,max:9});if(!a)return false;U={still:0};World.burst(a[0]*TS+8,a[1]*TS+10,'dust',9,{c:'#b8aebe'});Sfx('rustle',{v:.6});
    const e=U.e=mind(h.guest({id:'fi_r_dust',bugSprite:'fi_r_dust',name:'DUST BUNNY',x:a[0],y:a[1],life:4200,label:'Pet',talk:async(s,e)=>{if(!U.tame){Sfx('hop');World.burst(e.px+8,e.py+8,'dust',8,{c:'#b8aebe'});await s.read('You have to be *very still* for this one.');U.still=-40;return;}
        await s.read('The *dust bunny* sits on your shoe. You try not to *sneeze*.');await s.emote('player','...',40);await achoo(s);await s.jump('player',1.4);World.burst(e.px+8,e.py+8,'dust',22,{c:'#b8aebe',v:1.4});const q=DIRN.map(d=>[e.x+DIRS[d][0],e.y+DIRS[d][1]]).find(q=>World.free(q[0],q[1],e,'down')&&!World.exitAt(q[0],q[1]))||[e.x,e.y];const z=h.guest({id:'fi_r_dust2',bugSprite:'fi_r_dust',name:'DUST BUNNY',x:q[0],y:q[1],go:'wander',life:900,label:'Look',talk:async s=>s.read('This one is *new*.')});z.vz=2;z.z=.01;await s.wait(50);e.go='wander';e.brain=Happen.brain;e.hx=e.x;e.hy=e.y;e.life=900;await h.seen(s,'fi_r_dust');}}),
      e=>{const p=me(),d=away(e);if(p.moving){U.still=0;U.tame=false;if(d<4){const o=DIRN.filter(k=>World.free(e.x+DIRS[k][0],e.y+DIRS[k][1],e,k)&&!World.exitAt(e.x+DIRS[k][0],e.y+DIRS[k][1])).sort((a,b)=>Math.hypot(e.x+DIRS[b][0]-p.x,e.y+DIRS[b][1]-p.y)-Math.hypot(e.x+DIRS[a][0]-p.x,e.y+DIRS[a][1]-p.y))[0];if(o&&World.tryStep(e,o,9)){e.jump=5;}}return;}
        if(++U.still<60||U.still%24)return;if(d===1){if(!U.tame){U.tame=true;e.dir=dirTo(e.x,e.y,p.x,p.y);e.emote={k:'heart',t:60};Sfx('squeak',{v:.4});}return;}if(stepTo(e,p.x,p.y,16)){e.jump=5;Sfx('hop',{v:.3});}},true);}});}

// ── a cat with somewhere else to be ──
defHappening('fi_r_cat',{maps:['neonrow','mushicity','lilyport','mosswick'],again:true,name:'A CAT WHO WAS NOT FOLLOWING YOU',pic:'cat',note:'You walked down the street with a cat behind you. It wants you to know that it was not following you.',
  run(h){const a=ahead(h);if(!a)return false;h.guest({id:'fi_r_cat',sprite:'cat',name:'CAT',x:a[0],y:a[1],go:'follow',speed:9,life:2600,label:'Look',talk:async(s,e)=>{if(e.told){e.dir='up';await s.read('The cat looks at the sky. It has never seen you before.');return;}e.told=1;const i=await s.choose(null,'The cat is *not* following you. It was going here anyway.',['You are following me','Of course not']);
    if(i){Sfx('heart');World.burst(e.px+8,e.py,'heart',3);await s.read('It walks a little closer. By *accident*.');}else{e.dir=OPP[dirTo(e.x,e.y,me().x,me().y)];Sfx('pop');await s.read('It looks the other way. You have *never met*.');e.wait=150;}await h.seen(s,'fi_r_cat');}});}});

// ── very rare: somebody you know well ──
{let Z={};
defHappening('fi_r_twin',{maps:['mossywoods','hollow','mushicity','neonrow','wreckage','hivemeadow','murkypond'],weight:1,name:'YOU',pic:'player',note:'You met somebody who looks just like you, and you both said hi at the same time. You wonder what the other notebook says.',
  run(h){const p=me(),W=World,L=[];for(const d of DIRN)for(const n of[7,6,5]){let ok=true;for(let i=1;i<=n+1&&ok;i++)ok=W.free(p.x+DIRS[d][0]*i,p.y+DIRS[d][1]*i,p,d)&&h.good(p.x+DIRS[d][0]*i,p.y+DIRS[d][1]*i,{},null,null);if(ok){L.push([d,n]);break;}}if(!L.length)return false;const[d,n]=pick(L),x=p.x+DIRS[d][0]*n,y=p.y+DIRS[d][1]*n,b=lead();W.parts.push({k:'puff',x:x*TS+8,y:y*TS+10,t:0,life:14});Sfx('warp',{v:.25});
    const both=(s,t)=>s.say(null,t,{pic:'player',name:'YOU AND YOU'});
    const e=h.guest({id:'fi_r_twin',sprite:p.sprite||'player',name:G.name||'YOU',x,y,solid:true,life:2600,talk:async(s,e)=>{e.dir=OPP[p.dir];const i=await s.choose(null,b?`It is *you*. Even the *${bugName(b)}* is the same.`:'It is *you*. Even the shoes are the same.',['Hi','Who are you?']),a=['Hi!','Who are you?'][i];await both(s,a);await both(s,'I said that *first!*');e.dir=p.dir;p.dir=OPP[e.dir];await s.wait(40);p.dir=e.dir;e.dir=OPP[p.dir];await s.wait(40);await h.seen(s,'fi_r_twin');e.solid=false;leave(e,12);}});
    e.dir=OPP[p.dir];if(b){Z.pet=mind(h.guest({id:'fi_r_twinpet',bugSprite:b.id,gold:b.gold,name:bugName(b),x:x+DIRS[d][0],y:y+DIRS[d][1],life:2700}),q=>{const k=Math.abs(q.x-e.fx)+Math.abs(q.y-e.fy);if(e.gone)leave(q);else if(k&&!(e.fx===e.x&&e.fy===e.y))k===1?W.tryStep(q,dirTo(q.x,q.y,e.fx,e.fy),e.dur||12,true):stepTo(q,e.fx,e.fy,9);});}
    e.brain=()=>{if(e.go==='cross'){Happen.brain(e);return;}e.dir=OPP[p.dir];if(p.moving&&p.step<3)W.tryStep(e,e.dir,p.dur);};}});}

// ═════════════ VISITORS WHO COME BACK ═════════════
// ── the balloon spider: first overhead, later stuck on the ground ──
{const NM={pic:'bug:jumper',name:'BALLOON PILOT'};let B={};
defHappening('fi_r_balloon1',{maps:['mossywoods','murkypond','hivemeadow','mosswick','hollow'],name:'THE SOCK BALLOON',note:'You met a jumping spider in a balloon made of socks. It asked you how to steer, and you did your best.',
  pic:page('#9cd4f4',g=>{g.save();g.translate(38,72);drawBalloon(g,0,0,3);g.restore();g.fillStyle='#fff';g.fillRect(4,20,12,3);g.fillRect(7,18,6,2);g.fillRect(60,44,12,3);g.fillRect(63,42,6,2);}),
  run(h){let wave=0;Sfx('fire',{v:.4});h.show({life:760,label:'Wave',draw(g,t){const x=-34+t*.42,y=132-t*.05+Math.sin(t*.03)*5;shade(g,x,y+44,17,.2);drawBalloon(g,x,y,t,{dir:'right',wave:t%200<90||wave});if(t%170<16){g.fillStyle=t%4<2?'#ffb040':'#fff0a0';g.fillRect(Math.round(x)-1,Math.round(y)-25,3,4);}},
    wish:async s=>{await s.jump('player');wave=1;Sfx('squeak',{v:.5});const i=await s.choose('fi_r_balloon','HELLO DOWN THERE! How do you *steer* one of these?',['Pull the red sock!','Blow on it!','You can\'t!'],NM);s.flag('fi_r_steer',i+1);await s.say('fi_r_balloon',['The red one! *Thank you!*','Blow on it! Of *course!*','Oh, good. I thought it was just *me*.'][i],NM);await h.seen(s,'fi_r_balloon1');}});}});
defObj('fi_r_crash',{w:3,h:1,size:[48,38],solid:false,draw(g,x,y,t){shade(g,x+8,y-2,12+B.fill*4,.2);if(B.up<260)drawBalloon(g,x+8,y-2-B.up,t,{fill:B.fill,hop:B.fill>0&&B.fill<1,wave:B.up>0||t%160<60,dir:B.up?'right':'left'});}});
defHappening('fi_r_balloon2',{flags:{fi_r_steer:1},tryIt:async go=>{const t=Happen.things[0];World.place(me(),t[1],t[2]+1);me().dir='up';if(go)G.party.reverse();World.interact();await Test.settle();},maps:['sporeham','wreckage','joadsrest','antlionpit','hivemeadow','high','undergrass'],if:()=>flag('fi_r_steer'),name:'THE BALLOON TAKES OFF',pic:page('#9cd4f4',g=>{g.save();g.translate(24,70);drawBalloon(g,0,0,3,{fill:0});g.restore();}),note:'You found the balloon spider on the ground with no air. Your bug flapped its wings until the socks were full again.',
  run(h){const free=(x,y)=>World.free(x,y,null,'down'),a=ahead(h,{open:true,ok:(x,y)=>[-1,0,1].every(j=>free(x+1,y+j)&&free(x+2,y+j)&&free(x+3,y+j))&&!h.hidden(x+1,y)&&!h.hidden(x+2,y)});if(!a)return false;B={fill:0,up:0};const t=h.thing('fi_r_crash',a[0],a[1],{life:9000,label:'Talk',usable:()=>!B.up,tick(){if(B.up){B.up+=.4+B.up*.012;if(B.up>250)h.unthing(t);}},talk:async s=>{const say=x=>s.say('fi_r_balloon',x,NM),b=lead();
      if(!B.met){B.met=1;Sfx('squeak',{v:.5});const w=+flag('fi_r_steer')||3;await say(['I pulled the red sock, like you said! That was the one that keeps it *up*.','I blew on it, like you said! Now I am out of air, and so is the *balloon*.','You were right! You really *can\'t* steer it.'][w-1]);}
      if(!b||BUGS[b.id].type!=='FLYING'){await say('I need *wind!* Do you have a *FLYING* bug? Put it in front!');return;}
      await say(`Wait. Your ${bugName(b)} has *wings!*`);const p=me();for(let i=1;i<=90;i++){B.fill=smooth(i/90);if(i%6===0)World.parts.push({k:'dot',x:p.px+8+rnd(-6,6),y:p.py+4+rnd(-8,4),vx:(a[0]*TS+20-p.px)/50,vy:(a[1]*TS-10-p.py)/50,g:0,t:0,life:22,c:'#ffffff',s:2});if(i%22===1)Sfx('whoosh',{v:.6});await s.wait(1);}
      Sfx('powerup',{v:.5});await say('It\'s going up! *THANK YOU!* ...Wait! How do I *steer* it?');B.up=.5;await s.wait(20);await h.seen(s,'fi_r_balloon2');}});}});}

// ── writing on the ground, with a stick. The answer comes back somewhere else ──
{const DIRT=['mosswick','mossywoods','hollow','hivemeadow','wreckage','joadsrest','moon','high'],SOFT=new Set(['path','sand','mud']);
const ABC={A:'.#.|#.#|###|#.#|#.#',B:'##.|#.#|##.|#.#|##.',D:'##.|#.#|#.#|#.#|##.',E:'###|#..|##.|#..|###',G:'.##|#..|#.#|#.#|.##',H:'#.#|#.#|###|#.#|#.#',I:'#|#|#|#|#',L:'#..|#..|#..|#..|###',M:'#...#|##.##|#.#.#|#...#|#...#',N:'#..#|##.#|#.##|#..#|#..#',O:'.#.|#.#|#.#|#.#|.#.',R:'##.|#.#|##.|#.#|#.#',S:'.##|#..|.#.|..#|##.',T:'###|.#.|.#.|.#.|.#.',W:'#...#|#...#|#.#.#|##.##|#...#',Y:'#.#|#.#|.#.|.#.|.#.','?':'##.|..#|.#.|...|.#.','.':'.|.|.|.|#'};
const write=(p,str,cx,y,sz=2)=>{const G=[...str].map(c=>c===' '?null:ABC[c].split('|')),w=G.reduce((n,r)=>n+(r?r[0].length*sz+sz:sz*2),0);let x=Math.round(cx-w/2);for(const r of G){if(!r){x+=sz*2;continue;}r.forEach((row,j)=>[...row].forEach((c,i)=>{if(c==='#'){const u=x+i*sz,v=y+j*sz;p.rect(u+1,v+1,sz,sz,'#fff0c890');p.rect(u,v,sz,sz,'#4a2c1cd8');}}));x+=r[0].length*sz+sz;}};
const doodle=(p,cx,cy,hat)=>{const c='#4a2c1cd8';p.ring(cx,cy,8,7,c,1.6);p.rect(cx-4,cy-3,2,3,c);p.rect(cx+3,cy-3,2,3,c);p.curve(cx-4,cy+2,cx,cy+6,cx+5,cy+1,c,1.4);p.line(cx+1,cy+4,cx+2,cy+6,c);if(hat){p.line(cx-10,cy-7,cx+10,cy-7,c);p.rect(cx-10,cy-7,20,2,c);p.rect(cx-6,cy-15,12,8,'#4a2c1c60');p.ring(cx,cy-11,6,4,c,1.2);}};
const ground=(id,L,w)=>findArt('fi_r_dirt'+id,64,46,p=>{for(let y=0;y<46;y++)for(let x=0;x<64;x++){const d=Math.hypot((x-32)/31,(y-23)/22)+vnoise(x*.2,y*.2,4)*.16;if(d<.98)p.set(x,y,d>.9?'#fff4d024':'#fff4d03c');}L.forEach(([t,y,z])=>write(p,t,32,y,z));if(w)w(p);});
const FIRST=[['HELLO?',5,2],['ANYBODY THERE?',18,1]],MINE=[p=>write(p,'YES',32,30,2),p=>write(p,'NO',32,30,2),p=>doodle(p,32,34)],BACK=[ground('b0',[['YES',4,1],['OH GOOD.',14,1],['ME TOO.',26,2]]),ground('b1',[['NO',4,1],['OH.',12,1],['WAIT.',22,2]]),ground('b2',[],p=>doodle(p,32,28,true))],heart=p=>{for(const[x,y]of[[-3,-3],[3,-3]])p.ell(55+x*.8,37+y,3.4,3,'#d83850d8');p.poly([[49.5,35.5],[60.5,35.5],[55,42]],'#d83850d8');};
const STICK=findArt('fi_r_stick',26,12,p=>{const w=ramp('#a87040');p.limb([[2,9],[23,3]],1.4,1.1,w);p.line(12,6,15,9,w[2]);p.gpoly([[21,3],[24,0],[25,3]],ramp('#6cc050'));p.outline();});
defObj('fi_r_dirt',{w:1,h:1,flat:true,solid:false,size:[24,14],draw(g,x,y,t,o){const q=o.o.st,im=q.back!==undefined?BACK[q.back]():ground('f',FIRST)();y-=17;g.drawImage(im,x+8-32,y-31);const over=(k,f)=>{g.save();g.beginPath();g.rect(x+8-32,y-31,64*Math.min(1,q.n/40),46);g.clip();g.drawImage(findArt('fi_r_mine'+k,64,46,f)(),x-24,y-31);g.restore();};if(q.mine!==undefined)over(q.mine,MINE[q.mine]);if(q.heart)over('h',heart);const w=q.wr?Math.round(Math.sin(t*.7)*3):0;shade(g,x+(q.wr?-20+q.n*1.4:24),y+10,8,.14);g.drawImage(STICK(),x+(q.wr?-20+q.n*1.4:14),y-(q.wr?14:4)+w);}});
const lay=(h,st,talk)=>{const soft=(x,y)=>SOFT.has(World.kind(x,y)),a=h.spot({min:2,max:7,open:true,ok:(x,y)=>[-1,0,1].every(i=>soft(x+i,y)&&World.free(x+i,y,null,'down'))&&[-1,0,1].every(i=>soft(x+i,y-1))&&soft(x,y-2)});if(!a)return false;const t=h.thing('fi_r_dirt',a[0],a[1],{life:5400,label:'Read',st,talk:async s=>{if(st.done)return s.read('You wrote that. You have nice *handwriting*, for a stick.');await talk(s,async k=>{st[k[0]]=k[1];st.wr=1;for(st.n=0;st.n<40;st.n++){if(st.n%8===0)Sfx('dig',{v:.35,r:1.5});if(st.n%6===0)World.burst(a[0]*TS-14+st.n*1.1,a[1]*TS+4,'dust',2,{c:'#e8c898'});await s.wait(1);}st.wr=0;await s.wait(20);});st.done=1;}});};
const tryIt=async()=>{const t=Happen.things[0];World.place(me(),t[1],t[2]+1);me().dir='up';World.interact();await Test.settle();};
const dirtPic=(k,L,w)=>findArt('fi_r_dirtpic'+k,64,64,p=>{p.rect(0,0,64,64,'#d8a870');for(let i=0;i<60;i++)p.set(hash2(i,1)*64,hash2(i,2)*64,i%2?'#c08c58':'#f0c890');L.forEach(([t,y,z])=>write(p,t,32,y,z));if(w)w(p);p.limb([[36,58],[58,50]],1.6,1.2,ramp('#a87040'));});
defHappening('fi_r_dirt1',{maps:DIRT,name:'HELLO?',pic:dirtPic(1,[['HELLO?',14,2],['ANYBODY THERE?',30,1]]),note:'Somebody wrote on the ground with a stick: HELLO? ANYBODY THERE? The stick was still there, so you wrote something back.',tryIt,
  run(h){return lay(h,{},async(s,put)=>{const i=await s.choose(null,'*"HELLO? ANYBODY THERE?"* The stick is still here.',['Write YES','Write NO','Draw a funny face']);await put(['mine',Math.max(0,i)]);s.flag('fi_r_dirt',Math.max(0,i)+1);s.flag('fi_r_dirtat',World.map.id);await h.seen(s,'fi_r_dirt1');});}});
defHappening('fi_r_dirt2',{flags:{fi_r_dirt:1,fi_r_dirtat:'dept'},maps:m=>DIRT.includes(m.id)&&m.id!==flag('fi_r_dirtat'),if:()=>flag('fi_r_dirt'),name:'ME TOO',pic:dirtPic(2,[['ME TOO.',20,2]]),note:'You found the writing on the ground again, in a different place. Somebody out there answers their mail.',tryIt,
  run(h){const w=(+flag('fi_r_dirt')||1)-1;return lay(h,{back:w},async(s,put)=>{await s.read(['You know that stick. *"YES. OH GOOD. ME TOO."*','You know that stick. *"NO. OH. ...WAIT."*','It is your funny face. Somebody gave it a *hat*.'][w]);await s.give('berry',1);await put(['heart',1]);await s.read('You draw a *heart*. You don\'t know who it is for.');await h.seen(s,'fi_r_dirt2');});}});}

// ── a man in a bathtub: on the water, and later not on the water ──
{let T={};const NM={pic:'bug:fi_r_tub',name:'MAN IN A BATHTUB'},DUCK=findArt('fi_r_duck',11,10,p=>{const y=ramp('#f8d040');p.ball(5.5,6,3.8,2.6,y);p.ball(3,3,2.2,2.1,y);p.set(2,2,'#231a2c');p.rect(0,3,1,1,'#e87830');p.set(9,4,y[3]);p.outline();});
const tubArt=dry=>({w:dry?3:1,h:1,size:[46,42],solid:!!dry,draw(g,x,y,t){if(dry)x+=16;const o=T.dry?0:T.off(),a=T.dry?1:clamp(1-(Math.abs(o)-50)/34,0,1),b=T.dry?0:Math.round(Math.sin(t*.05)*2)/2,px=x+8-23+T.dx*13+o*T.sx,py=y-37+(T.dx?2:0)+b+o*T.sy,f=T.dry?t%240<30?1:0:Math.abs(o)>.5?Math.floor(t/20)%2:t%160<20?1:0;if(a<=0)return;g.globalAlpha=a;
    if(T.dry)shade(g,px+21,y-3,22,.22);else{const s=T.sx||1,qx=px+(s>0?48:-14)+Math.sin(t*.04)*1.5,qy=py+27+Math.sin(t*.06+1);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(px+4,py+38,34,1);g.fillRect(px+9+Math.sin(t*.05)*3,py+40,24,1);g.fillRect(qx+1,qy+9,9,1);g.drawImage(DUCK(),Math.round(qx),Math.round(qy*2)/2);}
    if(!T.dry){g.drawImage(TUB[f](),0,0,46,38,px,py,46,38);}else g.drawImage(TUB[f](),px,py);if(t%46<1&&a>.9)World.parts.push({k:'ring',x:px+rint(8,34),y:py+16,vx:0,vy:-.25,g:0,t:0,life:26});g.globalAlpha=1;}});
defObj('fi_r_tub',tubArt());defObj('fi_r_tubdry',tubArt(true));
defHappening('fi_r_tub1',{maps:['murkypond','lilyport'],name:'A MAN IN A BATHTUB',pic:'bug:fi_r_tub',note:'You met a man in a bathtub who was looking for the ocean. You pointed, and he looked very sure of himself.',
  tryIt:async()=>{await Test.run(240,false);World.place(me(),T.at[0],T.at[1]);me().dir=T.d;World.interact();await Test.settle();},
  run(h){const wet=(x,y)=>World.kind(x,y)==='water'&&!World.objs.some(o=>x>=o.x-1&&x<=o.x+o.w&&y>=o.y&&y<=o.y+1),L=[];h.spot({min:2,max:12,wet:true,ok:(x,y)=>{for(const d of['up','left','right']){const[dx,dy]=DIRS[d];if([1,2,3,4,5].every(i=>wet(x+dx*i,y+dy*i))&&(d==='up'?wet(x-1,y-1)&&wet(x+1,y-1):wet(x+dx*2,y-1)))L.push([x,y,d]);}return false;}});if(!L.length)return false;const[x,y,d]=pick(L),[dx,dy]=DIRS[d];
    let k=0,out=0;T={at:[x,y],d,dx,sx:dx||0,sy:dy,off:()=>out?out*out*.012:84*(1-ease.out(clamp(k/200,0,1)))};Sfx('splash',{v:.5});const t=h.thing('fi_r_tub',x+dx,y+dy,{life:5400,label:'Talk',usable:()=>k>150&&!out,tick(){k++;if(out&&++out>95)h.unthing(t);else if(out%30===1)Sfx('splash',{v:.4});if(!out&&t.life<20)out=1;},talk:async s=>{const say=q=>s.say('fi_r_tub',q,NM);
      const i=await s.choose('fi_r_tub','Ahoy! Which way is the *ocean?*',['That way','You are in a bathtub'],NM);s.flag('fi_r_tub',i+1);await say(i?'I know. A *ship* costs too much.':'That way! I *knew* it.');out=1;await h.seen(s,'fi_r_tub1');}});}});
defHappening('fi_r_tub2',{flags:{fi_r_tub:1},maps:['wreckage','antlionpit','joadsrest'],if:()=>flag('fi_r_tub'),name:'THE BATHTUB, AGAIN',pic:page('#f0dca8',g=>{g.fillStyle='#e0c48c';g.fillRect(0,56,76,20);g.drawImage(TUB[0](),15,20);}),note:'You met the man in the bathtub again, in the desert. He thinks the ocean will be back in a minute.',
  run(h){const free=(x,y)=>World.free(x,y,null,'down'),a=ahead(h,{open:true,ok:(x,y)=>[-1,0,1].every(j=>free(x+1,y+j)&&free(x+2,y+j)&&free(x+3,y+j))&&h.good(x+1,y,{},null,null)&&h.good(x+2,y,{},null,null)});if(!a)return false;T={dry:true,dx:0,sx:0,sy:0};h.thing('fi_r_tubdry',a[0],a[1],{solid:true,life:7200,label:'Talk',talk:async s=>{const say=q=>s.say('fi_r_tub',q,NM);if(T.met){await say('Any minute now.');return;}T.met=1;const i=await s.choose('fi_r_tub','It\'s *you!* I found the beach. It is a *very* big beach. But the water is out.',['It will be back soon','This is a desert'],NM);
      await say(i?'A desert? ...Then nobody will mind if I *sing*.':'That\'s what I thought. Would you pass me the *soap?*');if(i){Sfx('song');World.burst(a[0]*TS+24,a[1]*TS-20,'note',8,{c:'#4878d8'});}else World.burst(a[0]*TS+24,a[1]*TS-14,'ring',4);await h.seen(s,'fi_r_tub2');}});}});}

// ── a sheep on vacation. You meet her three times, if you travel enough ──
{const talkTo=(n,fn)=>h=>{const a=ahead(h,{open:true});if(!a)return false;h.guest({id:'fi_r_sheep',bugSprite:'fi_r_sheep'+n,name:'SHEEP',x:a[0],y:a[1],go:'wander',speed:18,life:4200,talk:async(s,e)=>{if(e.done){await s.say('fi_r_sheep',e.done,{pic:'bug:fi_r_sheep'+n});return;}await fn(s,e,(q)=>s.say('fi_r_sheep',q,{pic:'bug:fi_r_sheep'+n}),h);}});};
const snap=async s=>{me().dir='down';await s.wait(20);shutter();Fx.flash('#ffffff',14);await s.wait(26);};
defHappening('fi_r_sheep1',{maps:['mosswick','mossywoods','murkypond','hivemeadow'],name:'A SHEEP ON VACATION',pic:'bug:fi_r_sheep1',note:'You met a sheep with a camera, and she took your picture. She said you were very good at standing there.',
  run:talkTo(1,async(s,e,say,h)=>{const i=await s.choose('fi_r_sheep','I am on *vacation!* What should I look at?',['The view up north','The south is nice','Me'],{pic:'bug:fi_r_sheep1'});s.flag('fi_r_sheep',i+1);await say(['North! But first: *hold still!*','South! But first: *hold still!*','Oh! Yes! *Hold still!*'][i]);await snap(s);await say('*Beautiful!* You are very good at standing there.');e.done='I am having a *great* time.';await h.seen(s,'fi_r_sheep1');e.life=600;})});
defHappening('fi_r_sheep2',{flags:{fi_r_sheep:1},maps:['wreckage','joadsrest','mushicity','sporeham','lilyport'],if:()=>flag('fi_r_sheep'),name:'THE SHEEP, AGAIN',pic:'bug:fi_r_sheep2',note:'You met the sheep again, far from home. She showed you the picture of you, and your eyes were closed.',
  run:talkTo(2,async(s,e,say,h)=>{const w=+flag('fi_r_sheep')||1;e.emote={k:'heart',t:50};Sfx('heart');await s.wait(30);await say(['It\'s *you!* I went north. There was a *wall*. I took forty pictures of it.','It\'s *you!* I went south. There was a *hole*. I took forty pictures of it.','It\'s *you!* I looked at your picture the whole way here.'][w-1]);if(await s.yes(null,'She shows you the picture. Your eyes are *closed*.','Try again','I like it')){await snap(s);await say('Got it! ...Oh. You *blinked*.');}else await say('Me too. You look so *peaceful*.');s.flag('fi_r_sheepb');e.done='The *food* here is very good. I ate a map.';await h.seen(s,'fi_r_sheep2');e.life=600;})});
defHappening('fi_r_sheep3',{flags:{fi_r_sheep:1,fi_r_sheepb:1},maps:['moon','depot','undergrass','high'],if:()=>flag('fi_r_sheepb'),name:'THE SHEEP, VERY FAR AWAY',pic:'bug:fi_r_sheep3',note:'You met the sheep one more time, and she gave you the picture. This time your eyes are open.',
  run:talkTo(3,async(s,e,say,h)=>{await say('It\'s *you!* AGAIN! I got on the wrong bus. ...Don\'t *blink*.');await snap(s);await s.read('She gives you the picture. Your eyes are *open*. A little of the sheep is in it, too.');World.burst(e.px+8,e.py,'heart',6);await s.give('honey',1);e.done='One more week. Then I have to go back to being a sheep.';await h.seen(s,'fi_r_sheep3');e.life=900;})});}

// ═════════════ THE FIRST THREE ═════════════
// ── a snail with somewhere to be ──
defHappening('snail',{maps:OUT,name:'A SNAIL WITH A SUITCASE',pic:'bug:snail',note:'You met a snail with a tiny suitcase. It was moving to a new leaf. The new leaf was about one shoe away.',
  run(h){const a=ahead(h,{max:12,open:true});if(!a)return false;h.guest({id:'hap_snail',bugSprite:'snail',name:'SNAIL',x:a[0],y:a[1],go:'cross',speed:96,life:3600,talk:async(s,e)=>{
    await s.read('*"Can\'t chat. I\'m moving out."* It points at a leaf, about as far away as your *shoe*.');await h.seen(s,'snail');}});}});

// ── press A while it falls ──
defHappening('fallingstar',{maps:m=>OUT.includes(m.id)||m.id==='high',weight:7,name:'A FALLING STAR',pic:page('#1c2850',g=>{for(let i=0;i<16;i++){g.fillStyle='#8898d0';g.fillRect(hash2(i,1)*74,hash2(i,2)*74,1,1);}for(let i=0;i<20;i++){g.globalAlpha=1-i/21;g.fillStyle=i<3?'#fff':'#f8e890';const z=i<3?6:Math.max(1,5-i/5);g.fillRect(16+i*2.6,50-i*1.9-z/2,z,z);}g.globalAlpha=1;g.fillStyle='#fff';g.fillRect(12,50,14,2);g.fillRect(18,44,2,14);}),note:'You made a wish. You are not supposed to say what it was, so this page just says: it was a good one.',
  run(h){const y0=20+rnd(30);Sfx('chime',{v:.5});h.show({life:150,label:'Wish',draw(g,t,k){const x=250-k*280,y=y0+k*60;for(let i=0;i<14;i++){g.globalAlpha=(1-i/14)*.9;g.fillStyle=i<3?'#fff':'#f8e890';g.fillRect(Math.round(x+i*4),Math.round(y-i*.9),i<3?3:2,i<3?3:1);}g.globalAlpha=1;},
    wish:async s=>{const i=await s.choose(null,'A *falling star!* You wish for...',['Snacks','A golden bug','More sleep']);if(i)await s.read(i===1?'Somewhere far away, something *sparkles*.':'You *yawn*. That counts.');if(i===0)await s.give('berry',1);if(i===1){if(!(G.lure>0))s.flag('lure_star',1);G.lure=Math.max(G.lure,120);}await h.seen(s,'fallingstar');}});}});

// ── a message in a bottle ──
const BOTTLE=findArt('bottle',18,14,p=>{const g=ramp('#6cc0a4');p.ball(6.5,7.5,5.6,3.6,g);p.poly([[10,5],[14,6],[14,9],[10,10]],g[2]);p.rect(14,6,2,3,'#a8703c');p.set(14,6,'#d8a068');p.rect(4,6,5,4,'#f8f0d8');p.rect(4,9,5,1,'#d8c8a0');p.rect(5,7,3,1,'#8878a0');p.line(3,5,8,4,'#e8fff4');p.set(11,6,'#e8fff4');p.outline();});
defHappening('bottle',{maps:['murkypond','lilyport'],name:'A MESSAGE IN A BOTTLE',pic:BOTTLE,note:"You found a note in a bottle that said: 'Please put this back. It was not finished.' You put it back.",
  run(h){const a=ahead(h,{min:3,max:14,wet:true,ok:(x,y)=>DIRN.some(d=>/water|shallow/.test(World.kind(x+DIRS[d][0],y+DIRS[d][1])||''))});if(!a)return false;const t=h.thing(null,a[0],a[1],{art:BOTTLE,label:'Look',over(g,x,y,t){const k=t%110;if(k<14){g.fillStyle='#fff';g.fillRect(x+4,y+6,1,1);if(k>3&&k<10){g.fillRect(x+3,y+6,3,1);g.fillRect(x+4,y+5,1,3);}}},talk:async s=>{
    await s.read('A *bottle*, with a note. *"PLEASE PUT THIS BACK. IT WAS NOT FINISHED."*');h.unthing(t);Sfx('splash');await s.wait(30);await h.seen(s,'bottle');}});}});
}
