'use strict';
// finds_deep.js — odd things to discover in SWATCO Tower, the Undergrass, Formica and Underroot.
// None of it has to do with the story. See world/finds.js for how they work.
{
// ═════════════ tools for this file ═════════════
const has=k=>!!flag(k),steps=()=>G.stats.steps||0,WOOD=ramp('#9c4a34'),BRASS=['#6c4414','#a87420','#dca838','#f8d868','#fff6c0'],free=()=>!Script.running&&!Dialog.active;
/** Pictures painted once and kept */
const memo={},pic=(k,w,h,f)=>memo[k]||(memo[k]=pxCanvas(w,h,f));
/** Lawn things, painted the way the rest of the lawn is: a soft lip of moss, a blade of grass from (x,y) curving to (tx,ty), and a shadow on the ground */
const LAWN=['#1f5c2c','#358a36','#58b048','#8cd45c','#c8f088'],MOSS=['#3c6a2c','#5a9238','#84b84c','#b0d868','#dcf0a0'];
function moss(p,x,y,w,r=MOSS){for(let i=0;i<w;i++){const h=2+Math.round(vnoise((x+i)/4,y/5,3)*4*Math.sin((i+.5)/w*Math.PI));for(let j=0;j<h;j++)p.set(x+i,y+j,j===0?r[3]:j<h-1?r[2]:r[1]);if(i%5===2)p.set(x+i,y-1,r[4]);}}
function blade(p,x,y,tx,ty,w,bow=0,r=LAWN){let last=1e9;for(let i=0;i<=400;i++){const u=i/400,q=1-u,bx=(x+tx)/2+bow,by=(y+ty)/2,cx=q*q*x+2*q*u*bx+u*u*tx,cy=Math.round(q*q*y+2*q*u*by+u*u*ty);if(cy===last)continue;last=cy;const k=w*(u<.1?.8+u*2:Math.pow(1-(u-.1)/.9,.55));for(let j=Math.round(cx-k);j<=Math.round(cx+k);j++){const e=(j-cx)/(k||1);p.set(j,cy,e<-.82?r[1]:e<-.2?r[3]:e<-.02?r[4]:e<.1?r[1]:e<.7?r[2]:r[1]);}}}
const shade=(p,cx,cy,rx,ry,c='#16181a50')=>{p.behind=true;p.ell(cx,cy,rx,ry,c);p.behind=false;};
/** Something shown big over the map while people talk. draw(X,t) in picture pixels, 240×216. unview() puts it away. */
const view=draw=>{const t0=World.t;Happen.show({life:1e9,draw(X){X.save();draw(X,World.t-t0);X.restore();}});},unview=()=>{Happen.sky=null;};
/** A picture for the notebook made from one we already have */
const icon=(k,bg,im,x,y,z=1)=>memo[k]||(memo[k]=(()=>{const c=pxCanvas(38,38,p=>p.rect(0,0,38,38,bg)),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,x,y,im.width*z,im.height*z);return c;})());
const dim=(X,a=.6)=>{X.fillStyle=`rgba(14,12,28,${a})`;X.fillRect(0,0,VW,VH);};
/** The player leaves the ground: nobody follows, and the feet are where we say */
const lift=on=>{for(const f of World.tail||[])f.hidden=on;};
const put=(x,y,dir)=>{const p=World.player;World.place(p,x,y);if(dir)p.dir=dir;p.z=p.vz=0;G.x=x;G.y=y;lift(false);};
/** Hold still in the air: z has to be set every frame, or people fall down */
const air=(px,py,z)=>{const p=World.player;p.px=px;p.py=py;p.z=z;p.vz=0;};
const lead=()=>G.party.find(b=>b.hp>0)||G.party[0];
/** s.wait in a loop: n frames, f(0..1) on each. The checks run fast, so they skip most of it. */
const during=async(s,n,f)=>{const st=Test.fast?Math.ceil(n/8):1;for(let i=0;i<=n;i+=st){f(i/n,i);await s.wait(1);}f(1,n);};

// ═════════════ 1. INSIDE THE MUSIC BOX ═════════════
// Behind the grass at the top of the Undergrass, north of the plaza. The comb is a floor: every tooth you step on plays its note.
defObj('fi_mbox',{w:3,h:1,frames:4,fps:3,size:[92,56],light:{x:24,y:-10,r:30,c:'#ffb860',a:.7},art(p,o,s,f){const W=WOOD,cx=40;
  // the key: one wing towards us, one away
  const k=[9,6,1.5,6][f],kx=79,ky=26;p.rect(68,ky-1,8,4,BRASS[1]);p.rect(68,ky-1,8,1,BRASS[3]);for(const d of[-1,1]){p.ball(kx,ky+d*8,Math.max(1.6,k*.75),7,BRASS,{spec:f!==2});if(k>4)p.ell(kx,ky+d*8,k*.3,2.6,'#3c2414');}p.ball(kx,ky,2.6,3,BRASS);
  // the box, with a lid you can't lift
  p.rect(12,20,57,34,W[1]);p.rect(12,20,57,30,W[2]);for(let y=23;y<50;y+=5)for(let x=12;x<69;x++)if(vnoise(x/9,y,4)>.42)p.set(x,y+Math.round(vnoise(x/7,y,9)*2),W[1]);p.rect(12,20,2,34,W[3]);p.rect(66,20,3,34,W[0]);
  p.gpoly([[8,11],[73,11],[71,20],[10,20]],[W[1],W[2],W[3],W[4]],{from:[8,8],to:[60,24]});p.rect(9,19,63,2,W[0]);p.rect(10,9,61,2,W[4]);
  // a pattern of brass and pearl
  for(const x of[22,59]){p.poly([[x,27],[x+6,35],[x,43],[x-6,35]],BRASS[1]);p.poly([[x,28.5],[x+5,35],[x,41.5],[x-5,35]],'#e8f0ec');p.poly([[x,30],[x+4,35],[x,35]],'#b8e0e0');p.poly([[x-4,35],[x,40],[x,35]],'#f0c8d8');p.set(x-1,32,'#fff');}
  for(const[x,y,q]of[[12,20,1],[61,20,-1]]){p.poly(q>0?[[x,y],[x+8,y],[x,y+8]]:[[x,y],[x+8,y],[x+8,y+8]],BRASS[2]);p.line(x,y,x+7,y,BRASS[4]);}
  // the loose board, and the light behind it
  p.rect(cx-8,30,17,26,'#2a1018');p.poly([[cx-6,56],[cx-6,36],[cx+3,33],[cx+4,56]],'#b8581c');p.poly([[cx-5,56],[cx-4,39],[cx+2,37],[cx+3,56]],'#f8a840');p.poly([[cx-3,56],[cx-2,43],[cx+1,42],[cx+2,56]],'#fff0a8');
  p.poly([[cx+3,31],[cx+12,33],[cx+9,56],[cx,55]],W[3]);p.line(cx+3,31,cx,55,W[4]);p.line(cx+12,33,cx+9,56,W[0]);p.line(cx+7,33,cx+5,54,W[1]);p.set(cx+5,35,'#3c2430');p.set(cx+9,36,'#3c2430');
  moss(p,10,50,22);moss(p,52,51,20);moss(p,14,8,17);p.outline();for(const[x,a,b,w]of[[8,2,14,3],[15,20,24,2.6],[66,60,22,2.6],[74,86,10,3],[50,54,34,2]])blade(p,x,55,a,b,w,3);}});

const MB={note:Array(11).fill(0),a:0,play:-1,wind:0};
const SCALE=[0,2,4,5,7,9,11,12,14,16,17];
/** [beat, tooth, tooth…] */
const TUNE=[[0,0,7],[1,0],[2,4],[3,4,8],[4,5],[5,5,7],[6,4,8],[8,3],[9,3,7],[10,2],[11,2,9],[12,1],[13,1,8],[14,0,7],[16,4,9],[17,4],[18,3],[19,3,8],[20,2,7],[21,2],[22,1,6],[24,0],[24.5,2],[25,4],[25.5,7],[26.5,9]],LONG=28;
const pling=(i,v=1)=>{MB.note[i]=22;Sfx('ding',{r:.667*Math.pow(2,SCALE[i]/12),v});World.parts.push({k:'note',x:(i+2)*16+8,y:62,vx:rnd(-.25,.25),vy:-.7,g:-.004,t:0,life:46,c:['#f06078','#f89048','#f8d048','#80d860','#58c8e8','#8c8cf8','#e078e0','#f06078','#f89048','#f8d048','#80d860'][i]});};
defObj('fi_mbroom',{w:15,h:14,flat:true,size:[240,224],
  solid:['###############','###############','###############','###############','##...........##','##...........##','##...........##','#.............#','#.............#','#.............#','#.............#','#.............#','#.............#','#######.#######'],
  art(p){const V=ramp('#a8304c'),W=WOOD,S=['#5c6480','#8c98b4','#b8c4d8','#dce4f0','#ffffff'];
    p.rect(0,0,240,224,W[1]);for(let y=0;y<224;y+=4)for(let x=0;x<240;x++)if(vnoise(x/14,y,2)>.5)p.set(x,y+Math.round(vnoise(x/9,y,5)*3),W[0]);
    // velvet wall with buttons
    p.rect(12,6,216,22,V[1]);for(let y=0;y<22;y++)for(let x=0;x<216;x++){const u=(x+y)%18,v=(x-y+180)%18;if(u===0||v===0)p.set(12+x,6+y,V[0]);else if(u<5&&v<9)p.set(12+x,6+y,V[2]);if((u===1&&v<9)||(v===1&&u<9))p.set(12+x,6+y,V[3]);}for(let x=9;x<216;x+=18)for(const y of[0,9,18])p.ell(12+x+(y===9?9:0)-9,6+y,1,1,BRASS[3]);
    p.rect(10,4,220,2,BRASS[2]);p.rect(10,4,220,1,BRASS[4]);p.rect(10,28,220,3,BRASS[1]);p.rect(10,28,220,1,BRASS[3]);
    // the pit under the comb
    p.rect(16,31,208,86,'#1c1020');for(let i=0;i<9;i++){p.ring(30+i*24,100,9,9,'#3a2430',2);for(let j=0;j<8;j++)p.set(30+i*24+Math.cos(j*.785)*10,100+Math.sin(j*.785)*10,'#4a303c');}
    // the brass plate the teeth are screwed to
    p.rect(16,112,208,17,BRASS[1]);p.rect(16,112,208,13,BRASS[2]);p.rect(16,112,208,2,BRASS[4]);p.rect(16,125,208,1,BRASS[0]);for(let x=20;x<220;x+=3)if(x%7)p.set(x,116+(x%5),BRASS[3]);for(const x of[40,88,152,200]){p.ball(x,118.5,5,4.4,S,{spec:true});p.line(x-3,120,x+3,117,'#3c4460');}
    // the floor: red felt with a gold border, worn thin where somebody walks
    p.rect(12,130,216,80,V[2]);for(let i=0;i<1500;i++){const x=12+hash2(i,1)*216,y=130+hash2(i,2)*80;p.set(x,y,mixHex(V[2],hash2(i,3)>.5?V[3]:V[1],.4));}p.rect(12,130,216,3,V[0]);
    for(let i=0;i<420;i++){const u=hash2(i,8),x=120+Math.sin(u*9)*6+(hash2(i,9)-.5)*20,y=133+u*76;p.set(x,y,mixHex(V[3],'#e8b8a0',.35));}
    for(const[x,y,w,h]of[[18,136,204,1],[18,203,90,1],[132,203,90,1],[18,136,1,68],[221,136,1,68]])p.rect(x,y,w,h,'#e0a850');for(const[x,y]of[[18,136],[221,136],[18,203],[221,203]])p.ell(x,y,2,2,'#f8d868');
    // front wall and the loose board
    p.rect(0,210,240,14,W[2]);p.rect(0,210,240,2,W[4]);p.rect(0,221,240,3,W[0]);p.rect(0,0,12,224,W[2]);p.rect(228,0,12,224,W[1]);p.rect(11,31,1,179,W[0]);p.rect(228,31,1,179,W[3]);p.rect(112,208,16,16,'#4c8c3c');for(let i=0;i<30;i++)p.rect(112+hash2(i,1)*15,208+hash2(i,2)*14,1,2,i%2?'#8cd45c':'#2f6f34');p.rect(111,207,1,17,W[0]);p.rect(128,207,1,17,W[4]);
    for(const[x,y]of[[2,2],[230,2],[2,214],[230,214]]){p.rect(x,y,8,8,BRASS[2]);p.rect(x,y,8,1,BRASS[4]);p.set(x+3,y+3,BRASS[0]);p.set(x+4,y+3,BRASS[4]);}}});
/** The drum: brass, with a pin for every note. It really is the tune. */
defObj('fi_mbdrum',{w:13,h:2,flat:true,solid:false,draw(X,x,y){const im=pic('drum',216,40,p=>{for(let j=0;j<34;j++){const u=(j-16.5)/17,k=Math.sqrt(Math.max(0,1-u*u)),v=clamp(k*.75-u*.42+.08,0,.99);p.rect(8,3+j,200,1,BRASS[Math.floor(v*5)]);}for(let i=1;i<11;i++)for(let j=0;j<34;j+=2)p.set(8+i*18.2,3+j,BRASS[1]);
      for(const a of[1,205]){p.ball(a+5,20,6,18,BRASS);p.ell(a+5,20,2.4,5,BRASS[0]);}p.outline();});
    const ox=x-4,oy=y-37;X.drawImage(im,ox,oy);for(const[b,...n]of TUNE)for(const i of n){const a=b/LONG*6.2832-MB.a+1.25,s=Math.sin(a),c=Math.cos(a);if(c<.08)continue;const px=ox+12+i*16+10,py=Math.round(oy+20+s*15);X.fillStyle='#5c3810';X.fillRect(px,py+1,3,2);X.fillStyle='#fff6c0';X.fillRect(px,py,2,2);}}});
/** The comb: eleven steel teeth, long ones for the low notes */
defObj('fi_mbcomb',{w:11,h:4,flat:true,solid:false,draw(X,x,y,t){const im=pic('tooth',14,64,p=>{const S=['#5c6480','#8c98b4','#b8c4d8','#dce4f0','#ffffff'];p.rect(1,1,12,62,S[2]);p.rect(1,1,3,62,S[4]);p.rect(4,1,2,62,S[3]);p.rect(11,1,2,62,S[1]);p.rect(1,1,12,2,S[4]);p.rect(12,3,1,60,S[0]);for(let j=6;j<62;j+=2)p.set(7+(j%4),j,S[3]);p.outline();});
    for(let i=0;i<11;i++){const n=MB.note[i],o=n>0?Math.sin(t*2.6)*n*.09:0,top=2+i*1.4,h=62-top;X.fillStyle='rgba(8,4,14,.55)';X.fillRect(x+i*16+3,y-62+top,14,h-6);X.drawImage(im,0,0,14,h,Math.round((x+i*16+1+o)*2)/2,y-64+top-2,14,h);if(n>12){X.fillStyle='rgba(255,250,210,.55)';X.fillRect(Math.round((x+i*16+2+o)*2)/2,y-64+top-1,12,h-8);}}}});
/** The spring, and the handle that winds it */
defObj('fi_mbcrank',{w:2,h:2,label:'Wind it',size:[44,50],art(p){for(let i=0;i<4;i++)p.ell(22,36,17-i,11-i*.6,[BRASS[0],BRASS[1],BRASS[2],BRASS[3]][i]);p.rect(5,28,34,9,BRASS[1]);p.rect(5,28,12,9,BRASS[3]);p.rect(17,28,12,9,BRASS[2]);p.ell(22,27,17,10,BRASS[2]);p.ell(21,26,15,8.6,BRASS[3]);for(let i=0;i<3;i++)p.ring(21,26,12-i*4,7-i*2.2,BRASS[1]);p.ball(21,24,3,3,BRASS);p.outline();shade(p,22,46,18,3);},
  over(X,x,y){const n=((Math.round(MB.wind)%12)+12)%12;X.drawImage(pic('crank'+n,52,44,p=>{const a=n/12*6.2832+.6,cx=26,cy=28,hx=cx+Math.cos(a)*15,hy=cy-3+Math.sin(a)*8;p.line(cx,cy,hx,hy,BRASS[1],4);p.line(cx,cy-1,hx,hy-1,BRASS[3],2);p.ball(cx,cy-1,3,3,BRASS);p.rect(hx-1,hy-6,3,6,BRASS[2]);p.ball(hx,hy-10,4,4,ramp('#c83848'),{spec:true});p.outline();}),x-10,y-22);}});
/** She has been waiting on one leg since the lid was shut */
const dancer=f=>pic('dancer'+f,34,52,p=>{const P=ramp('#f8d8c8'),T=ramp('#f090b0'),H=ramp('#5c3424'),q=[0,1,2,1][f%4],m=f>=4?-1:1,cx=16;p.limb([[cx,49],[cx,34]],1.6,1.8,P);p.limb([[cx,35],[cx+m*[4,7,9][q]*1,31],[cx+m*[1,4,6][q],41]],1.7,1.2,P);p.rect(cx-1,47,3,3,'#e0587c');
    p.ball(cx,31,[14,13,12][q],4.6,T);for(let i=-3;i<=3;i++)p.line(cx+i*2,28,cx+i*4,35,T[1]);p.ell(cx-3,29,6,1.6,T[4]);p.ball(cx,24,3.8,5.6,T);p.rect(cx-1,17,3,3,P[2]);
    p.limb([[cx-3,21],[cx-[8,5,3][q],13],[cx-1,3]],1.5,1.1,P);p.limb([[cx+3,21],[cx+[8,5,3][q],13],[cx+1,3]],1.5,1.1,P);p.ball(cx,14,4,4.4,q===2&&m>0?H:P);p.ball(cx,11.4,4.2,2.8,H);p.ball(cx,8.6,2.2,2,H);if(!(q===2&&m>0)){p.set(cx-2+q*m,14,'#30202c');p.set(cx+1+q*m,14,'#30202c');p.set(cx-3+q*m,16,'#f08098');p.set(cx+3+q*m,16,'#f08098');}p.outline();});
defObj('fi_mbdancer',{w:1,h:1,label:'Look',size:[34,58],art(p){},draw(X,x,y,t){const b=pic('stage',44,22,p=>{p.ell(22,12,20,8,BRASS[1]);p.ell(22,10,20,8,BRASS[3]);p.ell(22,10,18,6.8,'#a8d0e8');p.ell(20,9,14,5,'#d0ecf8');p.line(10,12,18,7,'#ffffff',2);p.line(17,14,24,9,'#f0faff');p.outline();});X.drawImage(b,x-14,y-17);const on=MB.play>=0,f=on?Math.floor(t/7)%8:0,im=dancer(f);X.globalAlpha=.25;X.save();X.translate(x-9,y+2);X.scale(1,-.22);X.drawImage(im,0,0);X.restore();X.globalAlpha=1;X.drawImage(im,x-9,y-54-(on?Math.round(Math.sin(t*.12)):0));}});
CAST.fi_cricket={name:'CRICKET',sprite:'bug:cricket',v:1.2};
defMap('fi_musicbox',{
  name:'THE MUSIC BOX',theme:'home',music:null,bg:'hollow',start:[7,12],startDir:'up',gates:{door:[7,12]},light:'#d8b0b4',
  rows:['###############','###############','#_____________#','#_____________#',...Array(9).fill('#_____________#'),'#######_#######'],
  lights(glow,t){glow(120,214,54,'#ffe8a8',.8);glow(120,96,130,'#ffd8a0',.55);glow(204,150,48,'#ffd0e0',MB.play>=0?.95:.55);},
  objects:[['fi_mbroom',0,0,{}],['fi_mbdrum',1,2,{}],['fi_mbcomb',2,4,{}],['fi_mbcrank',2,9,{talk:s=>windUp(s)}],['fi_mbdancer',12,10,{text:()=>MB.play>=0?'She spins and spins. She never gets dizzy. You are dizzy just from *looking*.':['A tiny dancer, standing on one leg. She looks like she is waiting for a song.']}],
    ['pickup',12,8,{item:{id:'shinyrock',n:1,flag:'fi_mbrock'},if:'!fi_mbrock'}]],
  npcs:[{id:'fi_cricket',bugSprite:'cricket',name:'CRICKET',x:3,y:12,dir:'right',noturn:true,talk:s=>cricketTalk(s)}],
  exits:[{x:7,y:13,to:'undergrass',at:[48,3],dir:'down'}],
  triggers:[{x:2,y:4,w:11,h:3,if:()=>!foundIt('fi_musicbox'),run:async s=>{await s.wait(26);s.emote('player','!',30);await s.wait(34);await s.read(['The floor went *pling*.','You are standing on the metal teeth of a *music box*. Every tooth plays a different note!']);await s.found('fi_musicbox');}}],
  onEnter:async()=>{MB.play=-1;MB.note.fill(0);},
  onStep(x,y){if(y>=4&&y<=6&&x>=2&&x<=12)pling(x-2);},
  update(){for(let i=0;i<11;i++)if(MB.note[i]>0)MB.note[i]--;if(MB.play<0)return;
    // it slows down at the end, the way they do
    const b=MB.play/22,k=b>22?Math.max(.28,1-(b-22)*.16):1;MB.play+=k;const c=MB.play/22;MB.a=c/LONG*6.2832;for(const[t,...n]of TUNE)if(t>=b&&t<c)n.forEach((i,j)=>pling(i,j?.55:.9));if(c>=LONG){MB.play=-1;MB.a=0;Sfx('click',{v:.6});}},
});
async function windUp(s){
  if(MB.play>=0){await s.read('It is still playing.');return;}
  if(!await s.yes(null,'A big handle, for winding it up.','(Wind it up.)','(Leave it.)'))return;
  for(let i=0;i<3;i++){s.sfx('tick');await during(s,22,(k,n)=>{MB.wind+=.8;if(n%5===0)Sfx('click',{r:.7+i*.1+k*.2,v:.6});});await s.wait(6);}
  s.sfx('lever');await s.wait(12);MB.play=0;if(!foundIt('fi_musicbox'))await s.found('fi_musicbox');}
async function cricketTalk(s){
  if(MB.play>=0){await s.say('fi_cricket',['*Louder!* I can\'t hear it!','(You can hear it in your *teeth*.)']);return;}
  if(!has('fi_cr')){s.flag('fi_cr',true);await s.say('fi_cricket',['Oh! A visitor. Watch your feet.','I\'m a cricket. I used to play the best music in the whole yard.','Then I moved in *here*. Now I just listen to the floor.']);return;}
  await s.say('fi_cricket',['Walk on the long ones for the *low* notes.','I like the low ones. They tickle.']);}
/** Two bits that fell off it: a cogwheel out where people walk, a spring a little further in */
defObj('fi_cog',{w:1,h:1,flat:true,solid:false,size:[18,16],art(p){for(let i=0;i<8;i++)p.rect(8+Math.cos(i*.785)*6.4-1,8+Math.sin(i*.785)*5.2-1,3,3,BRASS[i>1&&i<6?3:1]);p.ball(8.5,8,5.6,4.6,BRASS);p.ell(8.5,8,2,1.6,'#7a4c30');p.set(5,6,'#fff6c0');p.outline();}});
defObj('fi_spring',{w:1,h:1,flat:true,solid:false,size:[30,16],art(p){for(let i=0;i<4;i++)p.ring(5+i*6,8,3.6,6,BRASS[i%2?2:3],1.6);p.line(26,12,28,14,BRASS[2],1.4);for(let i=0;i<4;i++)p.set(4+i*6,2,BRASS[4]);p.outline();}});
extendMap('undergrass',{objects:[['fi_mbox',47,2,{z:3.04,door:{to:'fi_musicbox',at:'door',dir:'up'},
  // every so often one tooth lets go by itself. You have to be close to hear it.
  over(X,x,y,t){const p=World.player;if(p&&free()&&t%260<1){const d=Math.hypot(p.px-x-16,p.py-y);if(d<230)Sfx('ding',{r:.667*Math.pow(2,SCALE[Math.floor(t/260)*5%11]/12),v:.5*(1-d/230)});}}}],['fi_cog',48,13,{}],['fi_spring',48,8,{}]]});
defFind('fi_musicbox',{map:'fi_musicbox',at:[7,6],name:'THE SINGING FLOOR',pic:()=>icon('mbpic','#a8304c',dancer(0),2,-1,.95),note:'There is a music box hidden in the tall grass. The floor plays a note for every step. Your feet are musicians now.'});

// ═════════════ 2. THE DANDELION ═════════════
// By the big pond. Blow on it and it lets go. Hold on and so do you. A new one takes 300 steps to grow.
const DAND=[38,50],dandAge=()=>has('fi_dand')?steps()-flag('fi_dand'):999,dandFull=()=>dandAge()>=300;
/** One seed: a little umbrella. a = lean, three of them. s = size */
const seedPic=(a,s)=>pic('seed'+a+s,s?22:14,s?26:17,p=>{const k=s?1.6:1,cx=p.w/2-.5+a*k,ty=5*k,by=p.h-3;p.line(p.w/2-.5-a*k,by,cx,ty,'#cfd8c8');for(let i=-3;i<=3;i++){const x=cx+i*1.75*k,y=ty-(3.6-Math.abs(i)*.75)*k;p.line(cx,ty,x,y,i%2?'#dfeaf2':'#ffffff');p.set(x,y,'#ffffff');if(s){p.set(x-1,y,'#e8f0f8');p.set(x+1,y,'#e8f0f8');}}p.rect(p.w/2-1-a*k,by-1,2,s?4:3,'#8a5a34');p.set(p.w/2-1-a*k,by-1,'#c89058');});
/** The clock itself. n = how many thirds are left */
const dandPic=n=>pic('dand'+n,96,118,p=>{const cx=48,cy=34,G=['#2c5c30','#478c3c','#74b850','#a8dc70','#d8f4a0'];
  for(const[tx,ty,b]of[[8,98,-6],[88,96,6],[22,82,-8],[74,84,8]]){const d=tx<cx?-1:1;blade(p,cx+d*3,114,tx,ty,4.4,b,G);for(let i=1;i<5;i++){const u=i/5,x=lerp(cx+d*3,tx,u)+b*.5*Math.sin(u*3.14),y=lerp(114,ty,u);p.poly([[x,y-3],[x+d*4,y-7],[x+d*2,y+1]],G[2]);p.poly([[x,y+2],[x+d*4,y+5],[x+d*1,y+4]],G[1]);}}
  p.limb([[cx,115],[cx-2,84],[cx+1,58],[cx,cy+4]],3,2.2,['#5c6c38','#8a9c50','#b8c874','#dce8a4','#f4f8d0']);if(n<0){p.ball(cx,cy+2,4,5.5,G);p.line(cx-2,cy-2,cx-3,cy-6,'#f8e060');p.line(cx+1,cy-3,cx+1,cy-7,'#f8e060');p.outline();return;}
  const S=[];for(let i=0;i<150;i++){const y=1-(i+.5)/75,r=Math.sqrt(1-y*y),a=i*2.39996;S.push([Math.cos(a)*r,y,Math.sin(a)*r,i]);}S.sort((a,b)=>a[2]-b[2]);
  const gone=q=>n<3&&(n===0||(n===2?q[0]>.42:q[0]>-.3));for(const q of S)if(q[2]<0&&!gone(q)){const x=cx+q[0]*27,y=cy-q[1]*27;p.line(cx+q[0]*5,cy-q[1]*5,x,y,'#a8b8cc');p.rect(x-1,y,3,1,'#c4d4e4');p.rect(x,y-1,1,3,'#c4d4e4');}
  for(const q of S)if(!gone(q)&&q[3]%2)p.ell(cx+q[0]*17,cy-q[1]*17,5,5,'#eaf4fc38');p.ball(cx,cy,5.5,5,['#6a5030','#947040','#b89458','#d8b87c','#f0dcac']);for(let i=0;i<14;i++)p.set(cx-4+hash2(i,2)*8,cy-3+hash2(i,4)*6,'#5c4024');
  for(const q of S)if(q[2]>=0&&!gone(q)){const x=cx+q[0]*29,y=cy-q[1]*29;p.line(cx+q[0]*6,cy-q[1]*6,x,y,'#d4e0ea');if(q[3]%3===0)p.rect(cx+q[0]*6-1,cy-q[1]*6,2,2,'#8a5a34');const c=q[2]>.6?'#ffffff':'#eef6fc';p.rect(x-2,y,5,1,c);p.rect(x,y-2,1,5,c);p.set(x-1,y-1,'#ffffff');p.set(x+1,y+1,'#c8d8e8');p.set(x+1,y-1,'#ffffff');p.set(x-1,y+1,'#dce8f2');}});
let SEEDS=[],dandLeft=null;
const letGo=(ox,oy,n,o={})=>{for(let i=0;i<n;i++){const a=rnd(6.283),r=rnd(4,28);SEEDS.push({x:ox+Math.cos(a)*r,y:oy+Math.sin(a)*r,vx:rnd(.35,1.15)*(o.v||1),vy:rnd(-.7,-.1),s:chance(.22)?1:0,p:rnd(6.3),w:rnd(4,16)|0,t:0,life:rint(420,760),aphid:o.aphid&&i===0});}};
defObj('fi_dandelion',{w:1,h:1,label:'Look',size:[96,118],art(){},draw(X,x,y,t){const n=dandLeft!==null?dandLeft:dandFull()?3:dandAge()<150?0:-1,im=dandPic(n),sw=Math.sin(t*.021)*1.6+Math.sin(t*.057)*.7;X.fillStyle='rgba(20,30,16,.28)';X.beginPath();X.ellipse(x+8,y-3,26,5,0,0,7);X.fill();
    // it leans from the ground up, a slice at a time
    for(let j=0;j<118;j+=6){const k=Math.pow(1-j/118,1.6);X.drawImage(im,0,j,96,6,Math.round((x-40+sw*k*2.4)*2)/2,y-116+j,96,6);}
    // now and then one goes by itself
    if(n===3&&free()&&t%170===0)letGo(x+22,y-84,1);},
  over(X){let n=clamp(World.t-(this._t||0),0,200);this._t=World.t;for(;n>0;n--)for(const q of SEEDS){q.t++;if(q.w>0)q.w--;else{const g=Math.sin(q.t*.03+q.p);q.x+=q.vx*(.8+.35*Math.sin(q.t*.011+q.p));q.y+=q.vy*.42+g*.24;q.vy+=q.t<70?0:.0011;}}for(const q of SEEDS){const k=Math.min(1,(q.life-q.t)/60);if(k<=0)continue;const a=Math.round(Math.sin(q.t*.03+q.p)*1.4),im=seedPic(a,q.s);X.globalAlpha=k;X.drawImage(im,Math.round((q.x-im.width/2)*2)/2,Math.round((q.y-im.height/2)*2)/2);if(q.aphid)X.drawImage(BugArt.mini('aphid','right',q.t>>4&1),Math.round(q.x-8),Math.round(q.y+9));X.globalAlpha=1;}SEEDS=SEEDS.filter(q=>q.t<q.life);}});
async function dandTalk(s,o){
  const X0=o.x*16+8,Y0=(o.y+1)*16-82,p=World.player;
  if(!dandFull()){await s.read(dandAge()<150?'Just a stem now. All the seeds went on a trip.':'There is a new *bud* on top. Give it time.');return;}
  const c=await s.choose(null,'A dandelion as big as a *tree*. The seeds are shaking. They want to go.',['(Blow on it.)','(Hold on tight and blow.)','(Leave it.)'],{cancel:2});if(c===2)return;
  s.bars(true);s.face('player',o.x<p.x?'left':o.x>p.x?'right':'up');await s.wait(16);
  if(c===0){const say=['*One...*','*Two...*','*Three!*'];for(let i=0;i<3;i++){s.sfx('whoosh',{r:.8+i*.1});await s.wait(10);dandLeft=2-i;letGo(X0,Y0,26,{aphid:i===2});await s.wait(44);await s.read(say[i]);}
    s.sfx('wind');await s.pan(o.x+4,o.y-4,70);await s.wait(150);await s.camBack(60);s.flag('fi_dand',steps()||1);dandLeft=null;await s.read(['They say a dandelion can tell you the time. Three blows, so it\'s *three o\'clock*.','It isn\'t. But it was really pretty.']);s.bars(false);await s.found('fi_dandelion');return;}
  // ── the ride ──
  lift(true);s.sfx('whoosh');const x0=p.px,y0=p.py;p.dir='right';await during(s,18,k=>air(lerp(x0,X0+2,k),y0,Math.sin(k*1.57)*30));dandLeft=1;letGo(X0,Y0,46,{aphid:true});s.sfx('wind');FLY.on=true;FLY.t=World.t;await s.wait(6);dandLeft=0;letGo(X0,Y0,30);
  const x1=X0+2,tx=64*16,ty=49*16;let said=0;const N=520;
  await during(s,N,(k,i)=>{const e=ease.inOut(k),x=lerp(x1,tx,e),z=30+Math.sin(Math.min(1,k*1.15)*3.1416*.5)*46*(k<.82?1:Math.max(0,(1-k)/.18))+Math.sin(i*.05)*5;air(x,lerp(y0,ty,e),k>.985?0:z);p.dir=Math.sin(i*.02)>-.6?'right':'down';p.anim=0;const c=World.cam;c.follow=false;c.x=x+8-VW/2;c.y=lerp(y0,ty,e)+8-VH/2-z*.62*Math.min(1,k*8)*Math.min(1,(1-k)*6);World.clampCam();if(i%130===40)Sfx('wind',{v:.6});if(i===210){World.burst(x+30,ty-60,'note',3,{c:'#fff'});}});
  FLY.on=false;s.sfx('land');World.cam.follow=true;put(64,49,'down');World.burst(tx+8,ty+12,'puff',2);s.flag('fi_dand',steps()||1);dandLeft=null;await s.wait(40);
  await s.read(foundIt('fi_dandelion')?'You let go right on time. You are getting *good* at this.':['You let go. Your feet find the ground. Your stomach is still *up there*.','An aphid was flying next to you the whole way. It nodded, like it takes this one to work.']);s.bars(false);await s.found('fi_dandelion');}
/** The seed you are holding on to, and everybody who left with you */
const FLY={on:false,t:0};
const flock=(X,p,t)=>{const q=World.t-FLY.t,o=Math.max(0,Math.min(1,q/50)),h=p.py-p.z;for(let i=0;i<17;i++){const s=i%3?0:1,x=p.px+(hash2(i,3)-.5)*230+Math.sin(q*.013+i*2)*14+(q-260)*(hash2(i,9)-.5)*.16,y=h+(hash2(i,5)-.5)*170+Math.sin(q*.03+i)*7,im=seedPic(Math.round(Math.sin(q*.03+i)*1.4),s);X.globalAlpha=o;X.drawImage(im,Math.round(x*2)/2,Math.round(y*2)/2);}
  const ax=p.px+46+Math.sin(q*.017)*8,ay=h-6+Math.sin(q*.031)*6,im=seedPic(Math.round(Math.sin(q*.04)*1.4),1);X.drawImage(im,Math.round(ax-3),Math.round(ay-20));X.drawImage(BugArt.mini('aphid','right',q>>4&1),Math.round(ax),Math.round(ay));X.globalAlpha=1;};
extendMap('undergrass',{objects:[['fi_dandelion',...DAND,{talk:dandTalk,over(X,x,y,t,o){o.def.over(X,x,y,t,o);if(FLY.on){const p=World.player;flock(X,p,t);const im=seedPic(Math.round(Math.sin(t*.05)*1.4),1),h=Math.round(p.py-p.z);X.drawImage(im,Math.round(p.px-3),h-23);X.drawImage(seedPic(Math.round(Math.sin(t*.05+1)*1.4),1),Math.round(p.px+5),h-20);}}}]],enter:{run:async()=>{SEEDS=[];dandLeft=null;FLY.on=false;}}});
defFind('fi_dandelion',{map:'undergrass',at:DAND,quest:'c12',flags:{c10_small:1,c10_lawn:1},name:'THE DANDELION CLOCK',pic:()=>pic('dandicon',38,38,p=>{p.rect(0,0,38,38,'#7cc4e8');p.rect(0,24,38,14,'#9cd8f0');p.line(19,38,19,18,'#8a9c50',2);for(let i=0;i<60;i++){const a=i*2.4,r=Math.sqrt(i/60)*12;p.line(19,16,19+Math.cos(a)*r,16+Math.sin(a)*r,'#d4e4f0');}for(let i=0;i<60;i++){const a=i*2.4,r=Math.sqrt(i/60)*13;p.rect(18+Math.cos(a)*r,16+Math.sin(a)*r,2,1,'#ffffff');}p.ball(19,16,3,3,ramp('#b89458'));}),note:'You blew on a dandelion as big as a tree. A hundred seeds took off at once. If you hold on tight, you take off too.'});

// ═════════════ 3. ONE OF THE FLOWERS IS BREATHING ═════════════
// In the flower patch west of the shoe. Two of the three lean with the wind. The third one leans the other way, and blinks.
const petal=(p,x,y,a,l,w,r)=>{for(let i=0;i<=l;i++){const u=i/l,q=w*Math.sin(Math.min(1,u*1.12)*2.9+.18);p.ball(x+Math.cos(a)*i,y+Math.sin(a)*i,Math.max(.8,q),Math.max(.8,q),r);}};
const PINK=['#a83c78','#d86ca0','#f4a0c4','#fcd0e0','#fff4f8'];
const flower=(p,cx,cy,real,bl)=>{const S=['#2c6c34','#489848','#74c060'];p.limb([[cx+1,48],[cx-2,38],[cx,cy+4]],1.4,1.2,S);p.poly([[cx,44],[cx+9,37],[cx+13,38],[cx+6,45]],S[2]);p.line(cx,45,cx+12,38,S[0]);p.poly([[cx-1,41],[cx-9,36],[cx-11,38],[cx-5,42]],S[1]);
  if(real){petal(p,cx,cy,-1.57,9,3.4,PINK);petal(p,cx,cy,-.35,10,3.6,PINK);petal(p,cx,cy,3.5,10,3.6,PINK);petal(p,cx,cy,.9,9,3.2,PINK);petal(p,cx,cy,2.24,9,3.2,PINK);p.ball(cx,cy,3,3,ramp('#f0c038'));p.set(cx-1,cy-1,'#fff8c0');p.set(cx+1,cy+1,'#a06018');return;}
  // legs that look like petals, a body that looks like a bud, and a face that hopes you won't look
  petal(p,cx+1,cy+2,-.15,10,3.4,PINK);petal(p,cx-1,cy+2,3.3,10,3.4,PINK);petal(p,cx+2,cy+3,.75,9,3,PINK);petal(p,cx-2,cy+3,2.4,9,3,PINK);p.ball(cx,cy+5,3.6,5,PINK);p.ball(cx,cy-3,3.2,4,PINK);p.limb([[cx-2,cy-2],[cx-6,cy-8],[cx-3,cy-5]],1.5,1,PINK);p.limb([[cx+2,cy-2],[cx+6,cy-8],[cx+3,cy-5]],1.5,1,PINK);p.poly([[cx-5,cy-11],[cx+5,cy-11],[cx,cy-5]],PINK[3]);
  for(const d of[-1,1]){p.line(cx+d*2,cy-11,cx+d*5,cy-15,PINK[1]);if(bl)p.line(cx+d*4-1,cy-10,cx+d*4+1,cy-10,PINK[0]);else{p.ell(cx+d*4,cy-10,1.6,1.9,'#5c2c70');p.set(cx+d*4-1,cy-11,'#fff');}}p.set(cx,cy-7,PINK[0]);};
defObj('fi_flower',{w:1,h:1,label:'Smell',size:[34,52],art(){},draw(X,x,y,t,o){const me=!!o.o.me,sw=Math.sin(t*.03)*1.5*(me?-1:1),bl=me&&t%190<9,k=me?(bl?'b':''):'r',im=pic('fl'+k,34,52,p=>{flower(p,17,16,!me,bl);p.outline();});X.fillStyle='rgba(20,30,16,.25)';X.fillRect(x+3,y-2,11,2);for(let j=0;j<52;j+=4){const f=1-j/52;X.drawImage(im,0,j,34,4,Math.round((x-9+sw*f*(me?1.5:1))*2)/2,y-50+j,34,4);}}});
extendMap('undergrass',{objects:[['fi_flower',7,38,{text:'It smells like *sugar*. A normal flower. It leans with the wind.'}],['fi_flower',9,37,{text:'It smells like *lemon*. A normal flower. It leans with the wind.'}],
  ['fi_flower',8,37,{me:1,if:'!fi_orchid',talk:async s=>{
    await s.read(['This one doesn\'t smell like anything.','You lean in to smell it better. *The flower leans in to smell you.*']);s.sfx('spot');s.emote('player','!',30);await s.wait(34);
    const r=await s.wild('orchid',42,{bg:'grass'});if(r==='ran'){await s.read('The flower goes back to being a *flower*. It is very good at it.');return;}
    s.flag('fi_orchid',true);s.refresh();World.burst(8*16+8,37*16,'leaf',14,{c:'#f4a0c4'});await s.wait(20);
    await s.read(r==='caught'?'You have a *flower* now. It would like some lunch.':'It bows, folds up its petals, and walks off to be a flower *somewhere else*.');await s.found('fi_orchid');}}]]});
defFind('fi_orchid',{map:'undergrass',at:[8,37],quest:'c12',flags:{c10_small:1,c10_lawn:1},name:'THE FLOWER THAT BLINKED',pic:'bug:orchid',note:'Three pink flowers. Two of them leaned with the wind. The third one was an orchid mantis, and it was doing its best.'});

// ═════════════ 4. THE TEASPOON ═════════════
// Army camp, up by the grass. A spoon on a pebble at one end of the field, three judges looking at the sky at the other.
const STEEL=['#4c5876','#7c88a8','#b0bcd4','#dce6f2','#ffffff'],SP={a:-3,ants:[],on:false,cards:null,up:0};
const SPX=12,SPY=5,spEnd=()=>{const a=SP.a*.065;return[SPX*16+40+44*Math.cos(a),(SPY+1)*16-18+44*Math.sin(a)];},spBowl=()=>{const a=SP.a*.065;return[SPX*16+40-36*Math.cos(a),(SPY+1)*16-18-36*Math.sin(a)];};
defObj('fi_spoon',{w:5,h:1,solid:['#####'],label:'Look',size:[112,48],art(){},draw(X,x,y){const f=Math.round(SP.a);X.drawImage(pic('spoon'+f,120,66,p=>{const a=f*.065,cx=60,cy=40,P=d=>[cx+d*Math.cos(a),cy+d*Math.sin(a)];p.ball(cx,cy+11,11,8,['#4a4440','#6c645c','#948a7c','#bcb2a0','#e0d8c8'],{spec:true});moss(p,cx-12,cy+16,10);moss(p,cx+3,cy+17,9);
      const[bx,by]=P(-36),[nx,ny]=P(-20),[mx,my]=P(12),[ex,ey]=P(44);p.limb([[nx,ny],[mx,my],[ex,ey]],1.7,2.9,STEEL);p.ball(ex,ey,5,2.8,STEEL);p.ball(bx-1,by+1,16,6.2,STEEL);p.ell(bx-1,by-.6,13.4,3.6,STEEL[0]);p.ell(bx-1,by+.2,12.4,3,STEEL[1]);p.ell(bx+2,by+1,8,1.6,STEEL[2]);p.line(nx,ny-1,ex,ey-1,STEEL[4]);p.outline();shade(p,cx,61,44,3.4);}),x+40-60,y-58);},
  over(X,x,y,t){for(const a of SP.ants)Chars.draw(X,'c10:armyant:helmet',Math.round(a.x),Math.round(a.y-a.z),a.d||'left',a.z>4&&!a.set?(t>>2)&3:0,{t});}});
const DIG={0:['.###.','#...#','#...#','#...#','#...#','#...#','.###.'],1:['..#..','.##..','..#..','..#..','..#..','..#..','.###.'],4:['#..#.','#..#.','#..#.','#####','...#.','...#.','...#.'],9:['.###.','#...#','#...#','.####','....#','...#.','.##..']};
const card=n=>pic('card'+n,20,30,p=>{p.rect(9,14,2,15,'#a87440');p.rect(2,2,16,14,'#fffaf0');p.rect(2,14,16,2,'#d8ccc0');p.rect(2,2,16,1,'#ffffff');const c=n===4?'#d83848':n===10?'#e09818':'#2c58a8';const S=String(n);[...S].forEach((d,i)=>p.sprite(S.length>1?(i?9:3):8,5,DIG[d],{'#':c}));p.outline();});
const JX=[29,30,31],JY=4,showCards=s=>Happen.show({life:1e9,draw(X){SP.up=Math.min(1,(World.t-SP.t)/16);SP.cards.forEach((n,i)=>{const k=clamp(SP.up*3-i*.8,0,1);if(k<=0)return;X.drawImage(card(n),Math.round(JX[i]*16-2-World.cam.x),Math.round(JY*16-12-ease.out(k)*16-World.cam.y));});}});
/** An ant hops from where it is onto the end of the handle */
const hopOn=async(s,a,k)=>{const x0=a.x,y0=a.y;await during(s,22,u=>{const[ex,ey]=spEnd();a.x=lerp(x0,ex+k*7,u);a.y=lerp(y0,ey,u);a.z=Math.sin(u*Math.PI)*22;});a.set=true;s.sfx('click',{r:1.6});s.sfx('glass',{v:.25,r:1.8});await s.wait(26);};
async function spoonTalk(s){
  const n=flag('fi_shots')||0;if(!await s.yes(null,n?'The *teaspoon*. There is a *dent* in it, just your size.':'A *teaspoon*, balanced on a pebble. The round end looks about *your size*.','(Sit in the spoon.)','(Leave it.)'))return;
  const p=World.player,A={x:18*16+8,y:6*16-2,z:0},B={x:19*16+8,y:7*16-2,z:0};lift(true);
  const x0=p.px,y0=p.py;s.sfx('hop');await during(s,24,k=>{const[bx,by]=spBowl();air(lerp(x0,bx-8,k),lerp(y0,SPY*16+2,k),Math.sin(k*Math.PI)*18+k*3);});p.dir='right';s.sfx('glass',{v:.35,r:1.2});World.refresh();await s.wait(16);
  const hold=async m=>{await during(s,m,()=>{const[bx]=spBowl();air(bx-8,SPY*16+2,3);});};
  SP.ants=[A,B];SP.on=true;s.hide('fi_spa',true);s.hide('fi_spb',true);
  if(!n){await s.say('fi_spa','*One!*');await hopOn(s,A,-1);await hold(24);await s.say('fi_spb','*Two!*');await hopOn(s,B,1);await hold(40);await s.read('Nothing happens.');await s.say('fi_spa','Hm. We\'re going to need *the others*.');}
  else{hopOn(s,A,-1);await hold(12);await hopOn(s,B,1);}
  s.sfx('whistle');await hold(34);
  // everybody
  const T=[];for(let i=0;i<9;i++){const c={x:0,y:0,z:170+i*26,v:0,set:false,k:i};T.push(c);SP.ants.push(c);}
  let down=0;await during(s,96,()=>{const[ex,ey]=spEnd();for(const c of T){if(c.set)continue;c.v+=.34;c.z-=c.v;c.x=ex+Math.sin(c.k*2.3)*3;c.y=ey;const top=9+c.k*8;if(c.z<=top){c.z=top;c.set=true;down++;Sfx('squeak',{r:1+c.k*.12,v:.4});}}const[bx]=spBowl();air(bx-8,SPY*16+2,3);});
  s.sfx('bounce',{r:.8});s.sfx('bounce',{r:.6});s.shake(3,10);SP.a=3;const[ex,ey]=spEnd(),V=SP.ants.map((c,i)=>({c,vx:rnd(-1.6,1.9),vz:rnd(2.2,4.6)}));for(const c of SP.ants)c.y=ey;
  const fx=spBowl()[0]-8,fy=SPY*16+2,tx=530,ty=86,cam=World.cam,N=128,D=['right','down','left','up'];s.sfx('whoosh');cam.follow=false;
  await during(s,N,(k,i)=>{const z=10+Math.sin(k*Math.PI)*128*(1-k*.1);air(lerp(fx,tx,k),lerp(fy,ty,k),z);p.dir=D[(i>>2)%4];for(const v of V){v.vz-=.22;v.c.x+=v.vx;v.c.z=Math.max(0,v.c.z+v.vz);if(v.c.z===0)v.vx*=.9;}
    cam.x=p.px+8-VW/2;cam.y=lerp(fy,ty,k)+8-VH/2-Math.max(0,z-46);World.clampCam();if(i%7===0&&i>8)World.burst(p.px+8,p.py+8-z,'puff',1);if(i===46)Sfx('wind',{v:.7});});
  p.hidden=true;p.z=0;s.sfx('thud',{r:.8});s.sfx('paper');World.burst(tx+8,ty+4,'puff',9);s.shake(4,14);SP.ants=[];SP.a=-3;s.hide('fi_spa',false);s.hide('fi_spb',false);await s.wait(64);s.sfx('rustle');await s.wait(26);
  p.hidden=false;put(32,6,'down');cam.follow=true;s.jump('player',2.2);s.sfx('pop');World.burst(32*16+8,6*16,'puff',4);await s.wait(44);s.face('player','up');
  const shot=n+1;s.flag('fi_shots',shot);SP.cards=shot===1?[9,9,4]:shot===2?[9,10,4]:shot===3?[10,10,10]:[pick([9,10]),pick([9,10]),pick([4,9,10])];SP.t=World.t;showCards();for(let i=0;i<3;i++){s.jump('fi_j'+i,1.6);s.sfx('pop',{r:1+i*.2});await s.wait(16);}s.sfx(shot===3?'applause':'crowd',{v:.6});await s.wait(40);
  if(shot===1){await s.say('fi_j0','*Nine!* Great spinning.');await s.say('fi_j1','*Nine!* Straight into the mitten.');await s.say('fi_j2','Four. I\'ve seen better.');}
  else if(shot===2)await s.say('fi_j2','Four. You *blinked*.');
  else if(shot===3){await s.say('fi_j2',['Ten. *Ten!* I\'m not crying. It\'s windy.','Here. I was saving this for somebody *great*.']);await s.gear('hat','fi_thimble');await s.say('fi_j2','It\'s a helmet. Don\'t ask what it was before.');}
  else await s.say('fi_j'+rint(0,2),pick(['Good height.','I looked away. Was it good?','You should do this for a living.','My cousin does it *without* the mitten.']));
  unview();SP.cards=null;if(shot===1)await s.found('fi_catapult');}
Object.assign(GEAR.hat,{fi_thimble:{name:'THIMBLE HELMET'}});Object.assign(Chars.looks.hat,{fi_thimble:{hat:'bucket',hatC:'#c8d2e4',hatC2:'#8894b0'}});{const W=Scenes.defs.wardrobe;if(W&&W.HINTS)W.HINTS.fi_thimble='For very good flyers. Three judges have it.';}
Object.assign(CAST,{fi_spa:{name:'SMALL SOLDIER',sprite:'bug:armyant',v:1.5},fi_spb:{name:'SMALL SOLDIER',sprite:'bug:armyant',v:1.7},fi_j0:{name:'FIRST JUDGE',sprite:'bug:ladybug',v:1.1},fi_j1:{name:'SECOND JUDGE',sprite:'bug:weevil',v:.9},fi_j2:{name:'THIRD JUDGE',sprite:'bug:stinkbug',v:.7}});
const judge=(id,x,sprite,a,b)=>({id,sprite,name:'JUDGE',x,y:JY,dir:'up',noturn:true,talk:s=>s.say(id,flag('fi_shots')?b:a)});
extendMap('armycamp',{objects:[['fi_spoon',SPX,SPY,{talk:spoonTalk}]],npcs:[
  {id:'fi_spa',sprite:'c10:armyant:helmet',name:'SMALL SOLDIER',x:18,y:5,dir:'left',noturn:true,talk:s=>s.say('fi_spa',flag('fi_shots')?'Want to go *again?* We want to go again.':['Are you busy? We need somebody for the *round* end.','We tried it with a crumb. The crumb was *very happy*.'])},
  {id:'fi_spb',sprite:'c10:armyant:helmet',name:'SMALL SOLDIER',x:19,y:6,dir:'left',noturn:true,talk:s=>s.say('fi_spb',flag('fi_shots')?'You were up there so long I had a *snack*.':'It\'s our day off. This is *science*.')},
  judge('fi_j0',JX[0],'c10:ladybug:top','Shh. We\'re *waiting*.','You again! Up you go.'),judge('fi_j1',JX[1],'c10:weevil:visor','We\'re waiting for somebody to fall out of the *sky*.','I told them. I *said* somebody would come.'),judge('fi_j2',JX[2],'c10:stinkbug:bonnet','It\'s been a slow day.',['I\'ve been a judge for nine years.','You are the first one who wasn\'t a *crumb*.'])],
  enter:{run:async()=>{SP.ants=[];SP.a=-3;SP.cards=null;}}});
defFind('fi_catapult',{map:'armycamp',at:[14,5],times:3,quest:'c12',flags:{c10_small:1,c10_lawn:1,c10_led:1,c10_camp:1},name:'THE TEASPOON',pic:()=>pic('spoonpic',38,38,p=>{p.rect(0,0,38,38,'#b8845c');p.rect(0,27,38,11,'#a06c48');p.ball(20,27,6,5,ramp('#948a7c'));p.limb([[13,25],[33,15]],1.4,2.4,STEEL);p.ball(9,27,7,3.6,STEEL);p.ell(9,26,5,1.6,STEEL[1]);p.outline();}),note:'You sat in a teaspoon and eleven ants jumped on the other end. You flew across a whole field into a mitten. Three judges were waiting.'});

// ═════════════ 5. THEY ONLY BUILD WHEN NOBODY LOOKS ═════════════
// Fungus farm, in the corner by the road out. Leave the screen, walk a hundred steps, come back: somebody has been busy.
const MH={seen:-1e9},mh=()=>flag('fi_mh')||0;
const SHROOM=ramp('#c8583c'),STEM=['#a08468','#c8b090','#e8d8b8','#f8f0d8','#fffdf0'];
const house=n=>pic('house'+n,76,80,p=>{const cx=36,by=74;
  if(n>=2){p.rect(48,6,8,18,'#8c5444');p.rect(48,6,3,18,'#b87860');p.rect(47,4,10,3,'#d89c78');for(let j=10;j<22;j+=4)p.line(48,j,55,j,'#6c3c34');}
  // the cap, with its brim turned down, the gills under it, then the stem
  for(let y=10;y<=43;y++)for(let x=cx-28;x<=cx+28;x++){const u=(x-cx)/27,v=(y-37)/(y<37?25:6);if(u*u+v*v>1)continue;const l=clamp(.62-u*.42-v*(y<37?.5:-.1)*-1-(y>=37?.28:0),0,.99);p.set(x,y,SHROOM[clamp(Math.floor(l*5+(((x+y)&1)?.18:-.18)),0,4)]);}
  p.clip();for(const[x,y,a,b]of[[23,24,4.6,3.4],[38,17,5,3],[51,29,3.4,3.4],[33,34,3,2],[14,34,2.4,2.4]])if(!(n>=1&&x===38)&&!(n>=2&&x===23)){p.ell(x+.6,y+.8,a,b,SHROOM[1]);p.ell(x,y,a,b,'#fff4e0');p.ell(x-.6,y-.8,a-1.4,b-1.4,'#ffffff');}p.unclip();
  p.ell(cx,42,18,3.6,'#a87858');for(let i=-8;i<=8;i++)p.line(cx+i*2.1,40,cx+i*1.4,45,'#d8b088');
  p.gpoly([[cx-8,42],[cx+8,42],[cx+11,by-1],[cx+8,by+1],[cx-8,by+1],[cx-11,by-1]],[...STEM].reverse().slice(0,4).reverse(),{from:[cx+12,60],to:[cx-9,50]});p.rect(cx-8,42,16,3,STEM[0]);p.line(cx-9,48,cx+9,48,STEM[2]);
  // the ladder and the bucket belong to whoever it is
  const lad=(x,y0,y1,l)=>{p.line(x,y1,x+l,y0,'#a87440',2);p.line(x+6,y1,x+6+l,y0,'#d8a468',2);for(let j=y1-3;j>y0;j-=4){const q=(y1-j)/(y1-y0)*l;p.line(x+q,j,x+6+q,j,'#f0c888');}};
  const door=c=>{p.ell(cx,60,5.5,6,c[1]);p.rect(cx-5,60,11,13,c[1]);p.ell(cx-.5,60.5,4.4,5,c[2]);p.rect(cx-4,60,9,13,c[2]);p.line(cx,57,cx,72,c[1]);p.set(cx+3,66,'#f8d868');p.set(cx-3,59,c[3]);},win=(x,y,r,lit)=>{p.ell(x,y,r+1,r+1,'#7c4c34');p.ell(x,y,r,r,lit?'#ffe890':'#48607c');if(!lit)p.set(x-1,y-1,'#90b0cc');p.line(x-r,y,x+r,y,'#7c4c34');p.line(x,y-r,x,y+r,'#7c4c34');};
  if(n===0){lad(50,24,73,-5);p.ball(16,70,4,4,ramp('#8c98ac'));p.ell(16,67,3.4,1.3,'#4c5468');}
  if(n===1){door(ramp('#c89c60'));win(38,20,4,0);lad(47,18,73,-4);for(const[x,y,r]of[[14,71,3.4],[19,73,2.4],[11,73,2]])p.ball(x,y,r,r*.8,STEM);p.ball(62,71,4,4,ramp('#8c98ac'));p.ell(62,68,3.4,1.3,'#4c5468');}
  if(n===2){door(ramp('#c89c60'));win(38,20,4,0);win(24,27,3,0);for(const x of[8,14,60,66])p.rect(x,64,2,10,'#d8b078');p.rect(6,67,12,2,'#e8c890');p.rect(58,67,12,2,'#e8c890');p.rect(48,40,16,2,'#b88450');p.rect(50,42,2,32,'#a87440');p.rect(61,42,2,32,'#8a5c34');p.line(51,60,62,48,'#a87440',2);p.ball(56,37,3,3,ramp('#e04858'));p.ell(56,35,2.4,1,'#ff8890');}
  if(n>=3){door(ramp('#d83c50'));win(38,20,4,n>3);win(24,27,3,n>3);for(const x of[4,10,16,58,64,70])p.rect(x,63,2,11,'#fff4e0');p.rect(3,66,16,2,'#e8dcc8');p.rect(57,66,16,2,'#e8dcc8');p.rect(56,54,2,18,'#8a5c34');p.ball(57,52,5,3.4,ramp('#4888d0'));p.rect(60,49,3,1,'#f04848');for(const[x,y]of[[34,76],[39,78]])p.ell(x,y,3,1.2,'#a8a098');for(const[x,c]of[[21,'#f8d048'],[25,'#f080b0'],[48,'#80c8f0'],[52,'#f8d048']]){p.line(x,74,x,70,'#4c9048');p.ball(x,69,1.6,1.6,ramp(c));}}
  p.outline();shade(p,cx,76,n>1?33:22,3);});
defObj('fi_house',{w:1,h:1,label:'Look',size:[70,72],light:{get r(){return mh()>3?46:.01;},y:-30,c:'#ffc870',a:.8},art(){},draw(X,x,y,t){
    if(!has('fi_mh_at'))setFlag('fi_mh_at',steps()||1);
    // nobody has looked for a while: get to work
    if(World.t-MH.seen>60&&mh()<4&&steps()-flag('fi_mh_at')>=100){setFlag('fi_mh',mh()+1);setFlag('fi_mh_at',steps());}MH.seen=World.t;const n=mh(),ox=x+3-36,oy=y-77;X.drawImage(house(n),ox,oy);if(n<4)return;
    if(t%34===0)World.parts.push({k:'puff',x:ox+52,y:oy+2,vx:.12,vy:-.3,g:0,t:0,life:70,c:'#e8e0e8'});
    // lanterns on a string, and the family
    const C=['#f86868','#f8d048','#70d878','#60b8f0','#e080e0'];for(let i=0;i<11;i++){const u=i/10,lx=Math.round(ox+3+u*68),ly=Math.round(oy+42+Math.sin(u*Math.PI*2+Math.PI)*-1+Math.abs(Math.sin(u*Math.PI*2))*7),on=((t>>4)+i)%3;X.fillStyle='#3c2c3c';X.fillRect(lx-3,ly-2,7,1);X.fillStyle=C[i%5];X.fillRect(lx-1,ly-1,3,4);if(on){X.fillStyle='#fff8d8';X.fillRect(lx,ly,1,2);}}
    for(let i=0;i<4;i++){const u=(t*.02+i*.31)%1,h=Math.sin(u*Math.PI)*(9+i*2),bx=ox+[4,17,47,60][i],f=u<.5?1:0;X.fillStyle='rgba(20,16,30,.3)';X.fillRect(bx+4,y+1,8,2);X.drawImage(BugArt.mini('springtail',i%2?'left':'right',f),bx,Math.round(y-13-h));}}});
async function houseTalk(s){const n=mh();
  if(n===0){await s.read(['A mushroom, with a *ladder* and a *bucket*.','Somebody is building something. Nobody is here right now.']);return;}
  if(n===1){await s.read(['The mushroom has a *door* now. And a window.','You knock. You hear hammering. The hammering *stops*.']);return;}
  if(n===2){await s.read(['Now there is a *chimney*. And the paint is still wet.','You look away. You look back, very fast. *Nobody.*']);return;}
  if(n===3){await s.read(['A mailbox! There is a note in it, in very small letters.','*"ALMOST DONE. PLEASE STOP LOOKING. WE ARE SHY."*']);return;}
  if(!foundIt('fi_mushhouse')){s.sfx('applause',{v:.5});s.sfx('chime');World.burst(World.player.px+20,World.player.py-30,'star',14,{c:'#f8d048'});await s.read(['It\'s a *housewarming party*. A family of springtails is jumping up and down.','*"It\'s YOU! The one who kept LOOKING!"*','*"We only build when nobody\'s looking. We\'re shy. It took FOREVER."*','They want you to have a piece of the *cake*. It is bigger than all of them together.']);await s.give('jelly',1);await s.found('fi_mushhouse');return;}
  await s.read(pick(['*"Come in! Come in!"* You put your head in. *"So good to have you!"*','They are still jumping. You don\'t think they can *stop*.','One of them waves at you, then remembers that it\'s shy.']));}
extendMap('fungusfarm',{objects:[['fi_house',36,21,{talk:houseTalk}]],enter:{run:async()=>{MH.seen=-1e9;}}});
defFind('fi_mushhouse',{map:'fungusfarm',at:[36,21],quest:'c12',flags:{c10_small:1,c10_lawn:1,c10_led:1,c10_camp:1,c10_farmed:1},tryIt:async n=>{for(let i=0;i<5;i++){G.stats.steps=(G.stats.steps||0)+140;Script.run(s=>s.warp('fungusfarm',35,21,'right'));await Test.settle();await Test.run(10);World.interact();await Test.settle();}},name:'NOBODY SAW THEM BUILD IT',pic:()=>icon('mhpic','#7c5444',house(4),-10,-6,.75),note:'Every time you came back, the mushroom was a bit more of a house. Then it had a party in it. You never saw anyone hold a hammer.'});

// ═════════════ 6. FIVE HUNDRED AND TWELVE DOMINOES ═════════════
// Formica, on the dirt next to the post office. One ant has been lining them up. Step on one and see.
const DM={x:14,y:27,t0:null,ox:0,oy:0,seen:-1e9},DW=32,DH=16,domPic=n=>pic('dompic'+n%3,DW,DH,p=>{
  if(n%3===0){p.rect(0,0,32,16,'#2f8fc8');p.rect(0,12,32,4,'#e8d090');for(const[x,h]of[[2,5],[4,7],[29,6]])for(let i=0;i<h;i++)p.set(x+(i>>1&1),14-i,'#48b068');p.ell(15,7,8,4.6,'#f88830');p.ell(14,6,6,2.4,'#ffb050');p.poly([[22,7],[28,2],[27,7],[28,12]],'#f86820');p.rect(12,3,2,9,'#fff8f0');p.rect(17,4,2,7,'#fff8f0');p.rect(9,5,2,2,'#fff');p.set(9,5,'#203050');p.set(3,4,'#c8ecff');p.set(5,2,'#c8ecff');p.set(4,7,'#c8ecff');}
  else if(n%3===1){p.rect(0,0,32,16,'#78c0f0');['#f05050','#f89840','#f8dc48','#58c868','#5080e8','#9868d8'].forEach((c,i)=>{for(let x=0;x<32;x++){const u=(x-15.5)/(14.5-i*1.4);if(Math.abs(u)<=1)for(let j=0;j<2;j++)p.set(x,Math.round(15-(13.5-i*1.4)*Math.sqrt(1-u*u))+j,c);}});p.ell(15.5,17,6,8,'#78c0f0');for(const x of[3,28])for(const[a,b,r]of[[0,13,3.4],[-3,14,2.6],[3,14,2.6]])p.ell(x+a,b,r,r,'#ffffff');}
  else{p.rect(0,0,32,16,'#5848a0');for(const[x,y]of[[3,3],[6,10],[2,13],[28,4],[25,11],[29,13]]){p.set(x,y,'#ffe870');p.set(x-1,y,'#f8c840');p.set(x+1,y,'#f8c840');p.set(x,y-1,'#f8c840');p.set(x,y+1,'#f8c840');}}});
/** The third picture is whoever walked over it */
const domData=n=>memo['domdata'+n%3]||(memo['domdata'+n%3]=(()=>{const c=pxCanvas(DW,DH,p=>{}),g=c.getContext('2d');g.drawImage(domPic(n),0,0);if(n%3===2)Chars.draw(g,'player',16,22,'down',0,{t:0});const d=g.getImageData(0,0,DW,DH).data;return Array.from({length:DW*DH},(_,i)=>`rgb(${d[i*4]},${d[i*4+1]},${d[i*4+2]})`);})());
const domCell=(X,x,y,k,c)=>{if(k<=0){X.fillStyle='#5c3424';X.fillRect(x+3,y+2,1,2);X.fillStyle='#fffaf0';X.fillRect(x,y-2,3,1);X.fillStyle='#ece0cc';X.fillRect(x,y-1,3,4);X.fillStyle='#b8a48c';X.fillRect(x+2,y-1,1,4);X.fillStyle='#8c7460';X.fillRect(x,y+3,3,1);}
  else if(k<1){X.fillStyle='#ffffff';X.fillRect(x,y,4,2);X.fillStyle=c;X.fillRect(x,y+1,4,2);}else{X.fillStyle='#3c2430';X.fillRect(x,y,4,4);X.fillStyle=c;X.fillRect(x,y,4,3);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(x,y,4,1);}};
const domField=(k,n)=>memo['dom'+k+n%3]||(memo['dom'+k+n%3]=(()=>{const c=document.createElement('canvas');c.width=DW*4+2;c.height=DH*4+4;const g=c.getContext('2d'),D=domData(n);for(let j=0;j<DH;j++)for(let i=0;i<DW;i++)domCell(g,i*4,j*4+3,k,D[j*DW+i]);return c;})());
const domN=()=>flag('fi_dom')||0,WAVE=1.9,domGo=()=>{const p=World.player;DM.ox=clamp((p.px+8-DM.x*16)/4,0,DW);DM.oy=clamp((p.py+12-DM.y*16)/4,0,DH);DM.t0=World.t;DM.len=Math.max(...[[0,0],[DW,0],[0,DH],[DW,DH]].map(([a,b])=>Math.hypot(a-DM.ox,b-DM.oy)))*WAVE+14;setFlag('fi_dom_down',true);setFlag('fi_dom_at',steps());};
defObj('fi_dominoes',{w:8,h:4,flat:true,solid:false,size:[130,66],draw(X,x,y,t){const down=has('fi_dom_down'),n=domN(),top=y-64-3;
    // he sets them up again when you are gone for a while
    if(down&&DM.t0===null&&World.t-DM.seen>60&&steps()-(flag('fi_dom_at')||0)>=200){setFlag('fi_dom_down',false);setFlag('fi_dom',n+1);DM.seen=World.t;return;}DM.seen=World.t;
    if(!down&&foundIt('fi_domino')&&free()){const p=World.player;if(p.x>=DM.x&&p.x<DM.x+8&&p.y>=DM.y&&p.y<DM.y+4)domGo();}
    if(DM.t0===null){X.drawImage(domField(down?1:0,n),x,top);return;}
    const w=(World.t-DM.t0)/WAVE,D=domData(n);for(let j=0;j<DH;j++)for(let i=0;i<DW;i++){const d=Math.hypot(i-DM.ox,j-DM.oy);domCell(X,x+i*4,top+3+j*4,d>w?0:d>w-3?.5:1,D[j*DW+i]);}
    const e=World.t-DM.t0;if(e<DM.len-10&&e%3===0)Sfx('click',{r:1.1+Math.sin(e*.09)*.35+rnd(.2),v:.5});if(e>DM.len)DM.t0=null;}});
CAST.fi_dot={name:'PATIENT ANT',sprite:'bug:leafcutter',v:1.3};
const siege=()=>G.quest==='c10_bridge';
const WHAT=['a *fish*','a *rainbow*','*you*'],peace=()=>!siege();
extendMap('formica',{objects:[['fi_dominoes',DM.x,DM.y,{if:peace}]],npcs:[{id:'fi_dot',sprite:'c10:leafcutter:crumb',name:'PATIENT ANT',x:22,y:28,dir:'left',noturn:true,if:peace,talk:s=>s.say('fi_dot',has('fi_dom_down')?`It was ${WHAT[domN()%3]} the whole time. I'm an *artist!*`:foundIt('fi_domino')?'I put them all back. Different colors this time. Go on. *Step on one.*':['Five hundred and eleven... five hundred and *twelve*. Done!','I don\'t know what it\'s for. I just like *lining things up*. Please don\'t sneeze.'])}],
  triggers:[{x:DM.x,y:DM.y,w:8,h:4,if:()=>peace()&&!has('fi_dom_down')&&!foundIt('fi_domino'),run:async s=>{
    s.bars(true);s.sfx('click');s.emote('player','!',26);await s.wait(20);domGo();s.emote('fi_dot','skull',60);await s.pan(DM.x+4,DM.y+1.5,40);await s.wait(Math.max(20,DM.len-20));s.sfx('chime');await s.wait(50);
    await s.say('fi_dot',['That took me *four months*.','...','Hold on. Is that a *fish?*']);s.jump('fi_dot',2.4);s.sfx('pop');await s.say('fi_dot','I made a *fish!* I didn\'t even know!');await s.camBack(24);s.bars(false);await s.found('fi_domino');}}],
  enter:{run:async()=>{DM.t0=null;DM.seen=-1e9;}}});
defFind('fi_domino',{map:'formica',at:[17,28],quest:'c12',flags:{c10_small:1,c10_lawn:1,c10_pass:1,c10_queue:1,c10_led:1,c10_camp:1,c10_farmed:1},name:'512 DOMINOES',pic:()=>icon('dmpic','#3c2430',domPic(0),3,11),note:'You stepped on one domino and the other 511 fell over too. It turned into a fish. The ant who set them up was the most surprised of all.'});

// ═════════════ 7. THE OTHER STARS ═════════════
// Underroot, on the moss by the road. Somebody left a pillow in a place with no sky.
defObj('fi_bed',{w:2,h:1,solid:false,flat:true,label:'Lie down',size:[40,24],art(p){const Q=['#d8586c','#58a8c8','#f0c050','#78b868','#c080d0'];p.poly([[10,3],[38,3],[39,20],[9,20]],'#7c4a68');for(let i=0;i<5;i++)for(let j=0;j<3;j++){const x=11+i*5.5,y=4+j*5.4,r=ramp(Q[(i*2+j*3)%5]);p.rect(x,y,5,5,r[2]);p.rect(x,y,5,1,r[3]);p.set(x+2,y+2,r[4]);p.set(x+4,y+4,r[1]);}p.poly([[10,3],[17,3],[13,9],[10,10]],'#f8ecd8');p.line(17,3,12,10,'#c8b098');p.ball(6,10,6,7.6,['#a8a0b8','#ccc4d4','#e8e2ec','#fbf8fc','#ffffff']);p.line(3,6,5,9,'#ccc4d4');p.line(9,14,7,12,'#ccc4d4');p.outline();shade(p,22,20,20,3);}});
/** The outline of an open hand, and points along it */
const HAND=[[-14,36],[-19,15],[-36,-3],[-41,-11],[-34,-16],[-21,-5],[-20,-14],[-26,-43],[-21,-50],[-14,-45],[-10,-18],[-9,-52],[-3,-59],[3,-52],[4,-18],[10,-49],[16,-54],[20,-47],[15,-13],[26,-36],[32,-39],[35,-32],[24,-3],[22,16],[15,36]],HP=[];for(let i=1,l=0;i<HAND.length;i++){const[a,b]=HAND[i-1],[c,d]=HAND[i],n=Math.hypot(c-a,d-b);for(;l<n;l+=4.6)HP.push([lerp(a,c,l/n),lerp(b,d,l/n)]);l-=n;}
const GS=Array.from({length:330},(_,i)=>{const y=hash2(i,3),x=hash2(i,7);return{x:x*250-5,y:Math.pow(y,.85)*216,s:hash2(i,1)>.86?2:hash2(i,1)>.5?1:0,p:hash2(i,5)*6.3,w:.012+hash2(i,9)*.03,c:['#9cf8e8','#c8fff0','#78e8f8','#a8f8c0','#88d0ff'][i%5],h:hash2(i,11)};}),GL={hand:0,clap:null};
const ceiling=()=>pic('ceiling',240,216,p=>{for(let y=0;y<216;y++)for(let x=0;x<240;x++){const v=vnoise(x/46,y/40,3)*.6+vnoise(x/17,y/15,8)*.28+(((x+y)&1)?.05:0);p.set(x,y,['#060814','#0a0f20','#0e172c','#142038','#1a2a46'][Math.min(4,Math.floor(v*5.4))]);}
  const R=['#04050c','#0a0a14','#14121e','#201a28'];for(const[a,b,c,w]of[[[-6,40],[50,30],[84,-8],9],[[-8,150],[30,120],[10,60],7],[[248,60],[200,40],[176,-8],10],[[250,170],[210,140],[236,90],7],[[-4,214],[60,190],[120,222],8],[[250,210],[190,196],[140,224],9]])p.limb([a,b,c],w,w*.5,R);});
const glowSky=(X,t)=>{X.drawImage(ceiling(),0,0);const cl=GL.clap===null?1e9:World.t-GL.clap,cx=120,cy=124,sw=Math.sin(World.t*.09)*.2;GL.k=lerp(GL.k||0,GL.hand,1-Math.pow(.965,Math.max(0,World.t-(GL.lt||World.t))));GL.lt=World.t;X.save();
  GS.forEach((q,i)=>{let b=.55+.45*Math.sin(World.t*q.w+q.p);const wake=70+Math.hypot(q.x-120,q.y-90)*1.1+q.h*40;if(cl<wake)b=cl<5?1-cl/5:0;else if(cl<wake+24)b=Math.max(b,1.2-(cl-wake)/24*.4);if(b<=.02)return;let x=q.x+Math.sin(World.t*.004+q.p)*2,y=q.y;
    if(i<HP.length){const k=ease.inOut(clamp(GL.k*1.25-q.h*.25,0,1)),[a,e]=HP[i],v=e-36,hx=cx+(a*Math.cos(sw)-v*Math.sin(sw))*1.25,hy=cy+36+(a*Math.sin(sw)+v*Math.cos(sw))*1.25;x=lerp(x,hx,k);y=lerp(y,hy,k);b=lerp(b,.95,k);}else b*=1-GL.k*.8;
    // each one lets down a thread, with beads on it
    if(q.s===2&&GL.k<.5){X.globalAlpha=b*.28;X.fillStyle='#a8f0e8';const l=10+q.h*16;for(let j=2;j<l;j+=2)X.fillRect(Math.round(x),Math.round(y+j),1,1);X.globalAlpha=b*.7;X.fillRect(Math.round(x),Math.round(y+l),1,2);}
    const z=i<HP.length&&GL.k>.6?1:q.s;X.globalAlpha=b*.16;X.fillStyle=q.c;const r=3+z*2;X.fillRect(Math.round(x-r+1),Math.round(y-r/2+1),r*2-1,r);X.fillRect(Math.round(x-r/2+1),Math.round(y-r+1),r,r*2-1);X.globalAlpha=b;X.fillRect(Math.round(x),Math.round(y),1+(z>0),1+(z>0));if(q.s===2){X.fillStyle='#fff';X.fillRect(Math.round(x),Math.round(y),1,1);}});X.restore();
  if(t<50){X.fillStyle=`rgba(4,5,12,${1-t/50})`;X.fillRect(0,0,VW,VH);}};
async function bedTalk(s){
  if(!await s.yes(null,foundIt('fi_glowsky')?'The pillow is still warm.':'A *pillow* and a blanket. Somebody likes it here.','(Lie down.)','(Leave it.)'))return;
  GL.hand=GL.k=GL.lt=0;GL.clap=null;s.music&&s.music(null);const p=World.player;s.sfx('rustle');await s.fadeOut(24);p.hidden=true;lift(true);view(glowSky);await s.fadeIn(10);await s.wait(foundIt('fi_glowsky')?60:150);
  if(!foundIt('fi_glowsky')){await s.read(['There is no sky down here. But there are *stars*.','You look a little longer. The stars are *glowworms*. Thousands of them.']);await s.found('fi_glowsky');}
  let i;do{i=await s.choose(null,'It\'s very quiet.',['(Wave at them.)','(Clap once.)','(Close your eyes.)'],{cancel:2});
    if(i===0){await s.wait(20);GL.hand=1;s.sfx('chime',{r:.7,v:.5});await s.wait(230);await s.read('They wave *back*.');GL.hand=0;await s.wait(90);}
    if(i===1){s.sfx('hit',{v:.5,r:1.5});GL.clap=World.t;await s.wait(66);await s.read('*Oops.*');GL.clap=World.t-60;await s.wait(30);for(let k=0;k<4;k++){s.sfx('ding',{r:.5+k*.13,v:.35});await s.wait(26);}await s.wait(120);await s.read('One by one, they decide you\'re *okay*.');}
  }while(i<2);
  await s.fadeOut(50);unview();p.hidden=false;lift(false);await s.heal();await s.fadeIn(40);await s.mapMusic();await s.read(pick(['You feel rested. So do your bugs.','You only closed your eyes for a second. Somebody has *tucked you in*.']));}
extendMap('underroot',{objects:[['fi_bed',16,51,{talk:bedTalk}]]});
defFind('fi_glowsky',{map:'underroot',at:[16,51],quest:'c12',flags:{c10_small:1,c10_lawn:1,c11_in:1,c11_first:1},tryIt:async n=>{await walk((await reach(15,51))||[]);World.player.dir='right';World.interact();await Test.settle();},name:'STARS UNDERGROUND',pic:()=>pic('gspic',38,38,p=>{p.rect(0,0,38,38,'#0a0f20');GS.slice(0,60).forEach((q,i)=>{const x=q.x*.16,y=q.y*.18;p.set(x,y,q.c);if(i%5===0){p.set(x+1,y,q.c);p.set(x-1,y,q.c);p.set(x,y+1,q.c);p.set(x,y-1,q.c);}});}),note:'You lay down on somebody\'s pillow, deep underground, and looked at the stars. They were glowworms. Thousands of them.'});

// ═════════════ 8. YOUR TURN ═════════════
// SWATCO Tower. A paper plane in the lobby, one on floor 13, and on floor 27 whoever has been throwing them. Asleep, with a pencil.
const PLN=[4,2,3,1,8],PLY=[0,6,5,7],pl=()=>flag('fi_pl')||0;
const planePic=()=>pic('plane',26,18,p=>{p.poly([[1,8],[24,2],[14,15]],'#c4cce0');p.poly([[1,8],[24,2],[10,10]],'#ffffff');p.poly([[10,10],[24,2],[12,16]],'#94a0c0');p.line(3,8,22,3,'#ffffff');p.line(6,9,10,10,'#d84848');p.outline();});
defObj('fi_plane',{w:1,h:1,solid:false,label:'Pick up',size:[26,20],art(){},draw(X,x,y,t){const f=t%190<16?Math.round(Math.abs(Math.sin(t*.4))*2):0;X.fillStyle='rgba(8,8,24,.35)';X.fillRect(x-1,y-3,18,2);X.drawImage(planePic(),x-5,y-17-f);}});
const DUCKLING=['....##...','...####..','...#o##>>','...####..','#..###...','##.####..','########.','.#######.','..#####..'];
/** The sheet of paper: marks = [square, 'x' | 'o' | 'duck', 0..1 drawn] */
const sheet=(X,marks,line,dy=0)=>{const ox=61,oy=8+dy,c=q=>[ox+27+(q%3)*32,oy+25+Math.floor(q/3)*30];
  X.fillStyle='rgba(0,0,0,.35)';X.fillRect(ox+3,oy+4,118,130);X.fillStyle='#f6f2e4';X.fillRect(ox,oy,118,130);X.fillStyle='#ffffff';X.fillRect(ox,oy,118,1);X.fillStyle='#e2dcc8';X.fillRect(ox,oy+129,118,1);X.lineWidth=1;X.strokeStyle='#dcd6c2';for(const[a,b,d,e]of[[59,0,59,130],[0,0,59,40],[118,0,59,40],[20,130,59,40],[98,130,59,40]]){X.beginPath();X.moveTo(ox+a+.5,oy+b);X.lineTo(ox+d+.5,oy+e);X.stroke();}
  const L=(x0,y0,x1,y1,k,col,w)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0)*k);X.fillStyle=col;for(let i=0;i<=n;i++){const u=i/Math.hypot(x1-x0,y1-y0),j=Math.sin(i*.35+x0)*.7;X.fillRect(Math.round((lerp(x0,x1,u)+j)*2)/2,Math.round((lerp(y0,y1,u)+Math.cos(i*.3+y0)*.7)*2)/2,w,w);}};
  for(const i of[0,1]){L(ox+43+i*32,oy+12,ox+42+i*32,oy+98,1,'#4a4458',2);L(ox+12,oy+40+i*30,ox+106,oy+39+i*30,1,'#4a4458',2);}
  for(const[q,m,k=1]of marks){const[x,y]=c(q);if(m==='x'){L(x-9,y-9,x+9,y+8,clamp(k*2,0,1),'#d83c44',2.5);if(k>.5)L(x+9,y-9,x-9,y+9,k*2-1,'#d83c44',2.5);}else if(m==='o'){X.fillStyle='#2c6cc8';for(let i=0;i<=44*k;i++){const a=i/44*6.6-1.6;X.fillRect(Math.round((x+Math.cos(a)*10+Math.sin(i)*.5)*2)/2,Math.round((y+Math.sin(a)*9)*2)/2,2.5,2.5);}}
    else DUCKLING.forEach((r,j)=>{if(j/9<=k)[...r].forEach((ch,i)=>{if(ch!=='.'){X.fillStyle=ch==='#'?'#2c6cc8':ch==='o'?'#101830':'#e87820';X.fillRect(x-10+i*2.2,y-10+j*2.2,2.2,2.2);}});});}
  X.font='9px "Jersey 10", monospace';X.textAlign='center';X.fillStyle='#4a4458';X.fillText(line,ox+59,oy+117);};
const board=n=>{const M=[];for(let i=0;i<=n;i++){M.push([PLN[i],'x']);if(i<n)M.push([PLY[i],flag('fi_pl'+i)||'o']);}return M;};
const SAY=['YOUR TURN','OH! SOMEBODY\'S THERE!','YOU ARE GOOD AT THIS','LAST ONE. NO PRESSURE.'];
/** One turn: read it, draw something, see it on the paper */
const turn=async(s,n)=>{let M=board(n),k0=World.t,fresh=null,off=null;const line=n&&flag('fi_pl'+(n-1))==='duck'?'IS THAT A DUCK? OK.':SAY[n];s.sfx('paper');view((X,t)=>{dim(X,Math.min(.6,t*.03));const u=ease.out(Math.min(1,t/20));sheet(X,fresh?[...M,[...fresh,Math.min(1,(World.t-k0)/34)]]:M,line,(1-u)*-150+(off===null?0:ease.in(Math.min(1,(World.t-off)/22))*-170));});await s.wait(40);
  const i=await s.choose(null,n===0?'Somebody is playing *tic-tac-toe*. By paper plane.':`They drew another X. They have *two in a row*${n>1?' again':''}.`,[n===0?'(Draw an O.)':'(Block it with an O.)','(Draw a duck.)'],{cancel:0});
  const m=i?'duck':'o';fresh=[PLY[n],m];k0=World.t;for(let j=0;j<4;j++){s.sfx('stamp',{r:1.8+j*.1,v:.25});await s.wait(9);}await s.wait(24);s.flag('fi_pl'+n,m);return async()=>{off=World.t;s.sfx('whoosh');await s.wait(26);unview();};};
/** Fold it, throw it, watch it go up into the dark */
const throwIt=async s=>{const p=World.player,x=p.px+8,y=p.py-6,t0=World.t;p.dir='up';s.sfx('whoosh',{r:1.3});Happen.show({life:1e9,draw(X){const u=(World.t-t0)/70;if(u>1)return;const im=planePic(),k=1-u*.45;X.save();X.translate(Math.round(x-World.cam.x+Math.sin(u*7)*26),Math.round(y-World.cam.y-ease.in(u)*170));X.rotate(-.5+Math.cos(u*7)*.5);X.scale(k*(Math.cos(u*7)<0?-1:1),k);X.drawImage(im,-13,-9);X.restore();}});await s.wait(74);unview();};
const planeAt=n=>async s=>{const away=await turn(s,n);await away();s.flag('fi_pl',n+1);s.refresh();await throwIt(s);await s.read(n===0?'You fold it up and throw it back. It flies *up* and around the corner, all by itself.':'You throw it back. Somebody up there is very good at *folding*.');};
defObj('fi_playdesk',{w:2,h:1,frames:4,fps:2,label:'Look',size:[38,40],light:{x:10,y:-20,r:26,c:'#f8e0a8',a:.6},art(p,o,s,f){OBJ.ch09_desk.art(p,o,3,f);
  // a heap of paper planes under it, one half finished on top, and the hand that is still holding the pencil
  for(const[x,y]of[[3,34],[12,36],[31,35]]){p.poly([[x-4,y],[x+5,y-3],[x+1,y+3]],'#ffffff');p.poly([[x-1,y+1],[x+5,y-3],[x+1,y+3]],'#a8b4d0');}p.poly([[4,23],[13,22],[15,28],[6,29]],'#ffffff');p.line(7,24,11,24,'#c0c8dc');p.line(8,26,12,26,'#c0c8dc');p.ell(17,26,2,1.6,'#f8d0b0');p.line(13,22+(f>1?1:0),17,26,'#f0b830',1);p.set(13,22+(f>1?1:0),'#303040');}});
async function playDesk(s){const n=pl();
  if(foundIt('fi_planes')){await s.read('Still asleep. There is a new sheet on the desk. It says *"BEST OF THREE?"*');return;}
  if(n<2){await s.read(['Asleep, with a *pencil* in one hand. There are paper planes everywhere.',n?'You know this handwriting.':'One of them says *"DEAR ANYBODY, DO YOU WANT TO PLAY?"*']);if(n<2&&!n)return;}
  for(let k=n;k<4;k++){if(k===2&&n===2)await s.read('Asleep, with a pencil in one hand. The plane you threw is *right here on the desk*. There is a new X on it.');const away=await turn(s,k);await away();s.flag('fi_pl',k+1);s.refresh();if(k<3){s.sfx('rustle');await s.wait(20);await s.read(k===n?'The hand *moves*. It draws an X. The snoring never stops.':'The hand moves again.');}}
  view((X,t)=>{dim(X);const M=board(4);sheet(X,M.map(([q,m],i)=>[q,m,i===M.length-1?clamp((t-20)/34,0,1):1]),t>70?'TIE!':'');});await s.wait(96);s.sfx('chime');await s.read(['Nine squares, and nobody won. It\'s a *tie*.','*"Good game,"* says somebody, in their sleep. *"Zzz. Good game."*']);unview();await s.found('fi_planes');}
extendMap('swatlobby',{objects:[['fi_plane',17,17,{if:()=>!pl(),talk:planeAt(0)}]]});
extendMap('swatdisco',{objects:[['fi_plane',16,9,{if:()=>pl()===1,talk:planeAt(1)}]]});
extendMap('swatoffice',{objects:[['fi_playdesk',8,5,{talk:playDesk}]]});
const TOWER={c9_open:1,c9_lift:1,c9_13:1,c9_phones:1,c9_l13:1,c9_l27d:1,c9_27:1,c9_l27:1,c9_l39:1,c9_39:1};
defFind('fi_planes',{map:'swatoffice',at:[8,5],times:2,quest:'c9_up',flags:{...TOWER,fi_pl:2},name:'YOUR TURN',pic:()=>icon('plpic','#3c4470',planePic(),1,7,1.4),note:'Somebody in the tower throws paper planes with tic-tac-toe on them. You threw them back. It was a tie. They were asleep the whole time.'});

// ═════════════ 9. A JAR THAT SAYS EMPTY ═════════════
// SWATCO labs. The glass fogs up. From the inside.
const breath=t=>Math.pow(Math.max(0,Math.sin(t*.028)),2);
const GLASS=['#5c7c94','#8cb4c4','#bcdce4','#e4f6f8','#ffffff'];
defObj('fi_jar',{w:1,h:1,label:'Look',size:[24,46],art(){},draw(X,x,y,t){X.drawImage(pic('jar',30,50,p=>{p.rect(4,42,22,6,'#4c5470');p.rect(4,42,22,1,'#8c98bc');p.rect(6,46,3,3,'#343a54');p.rect(21,46,3,3,'#343a54');for(let y=10;y<42;y++){const w=y<14?8+(y-10):y>39?11:12;p.rect(15-w,y,w*2,1,'#28384c');p.set(15-w,y,GLASS[2]);p.set(15-w+1,y,GLASS[1]);p.set(15+w-1,y,GLASS[1]);}p.rect(7,16,1,20,GLASS[3]);p.rect(22,18,1,16,GLASS[2]);p.rect(9,4,12,6,'#b07c48');p.rect(9,4,12,2,'#dca870');p.rect(9,9,12,1,'#7c5430');p.rect(8,10,14,1,GLASS[3]);p.rect(9,32,12,7,'#f8f4e4');p.line(11,35,18,35,'#6c6478');p.line(11,37,16,37,'#a8a0b0');p.outline();}),x-7,y-48);const b=breath(t);if(b>.04){X.globalAlpha=b*.75;X.fillStyle='#dcecf0';for(let j=0;j<9;j++){const w=Math.round(Math.sqrt(1-Math.pow((j-4)/5,2))*8*Math.min(1,b*1.6));X.fillRect(x+8-w,y-33+j,w*2,1);}X.globalAlpha=1;}}});
const JR={you:null,t:0,it:0,t2:0};
/** Lines a finger could draw on fogged glass. [x,y] with null where the finger lifts. */
const DR={0:{you:[...Array(25)].map((_,i)=>[Math.cos(i*.262)*24,Math.sin(i*.262)*24]).concat([null,[-8,-9],[-8,-4],null,[8,-9],[8,-4],null],[...Array(9)].map((_,i)=>[-12+i*3,6+Math.sin(i/8*3.14)*8])),it:[[-24,-20],[24,-20],null,[-15,-21],[-13,-42],[13,-42],[15,-21],null,[-14,-27],[14,-27],null,[24,2],[34,-8],[38,-6],null,[34,-8],[33,-13]]},
  1:{you:[[0,-24],[7,-7],[24,-7],[10,4],[15,21],[0,11],[-15,21],[-10,4],[-24,-7],[-7,-7],[0,-24]],it:[[-6,-6],[-6,-4],null,[6,-6],[6,-4],null,[-5,0],[-3,3],[0,4],[3,3],[5,0],null,[-9,22],[-11,34],[-16,34],null,[9,22],[11,34],[16,34],null,[-24,-4],[-34,-14],null,[24,-4],[34,-14]]},
  2:{you:[[-22,-16],[-22,16],null,[-22,0],[-4,0],null,[-4,-16],[-4,16],null,[12,-16],[12,16],null,[6,-16],[18,-16],null,[6,16],[18,16]],it:[[-26,28],[-20,36],[-14,28],null,[-20,36],[-20,44],null,[-8,28],[-8,44],[2,44],[2,28],[-8,28],null,[8,28],[8,44],[18,44],[18,28],null,[26,28],[26,39],null,[26,43],[26,44]]}};
const smear=(X,pts,cx,cy,k,w,col)=>{let len=0;const S=[];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(!a||!b)continue;const l=Math.hypot(b[0]-a[0],b[1]-a[1]);S.push([a,b,len,l]);len+=l;}const m=len*k;X.fillStyle=col;for(const[a,b,s,l]of S){if(s>m)break;const n=Math.min(l,m-s);for(let i=0;i<=n;i++){const u=i/(l||1);X.beginPath();X.arc(Math.round(cx+lerp(a[0],b[0],u)),Math.round(cy+lerp(a[1],b[1],u)),w,0,7);X.fill();}}};
const bigJar=(X,t)=>{dim(X,Math.min(.72,t*.03));X.save();X.translate(0,Math.round((1-ease.out(Math.min(1,t/22)))*220));X.drawImage(pic('bigjar',150,166,p=>{for(let y=24;y<164;y++){const u=y<44?(y-24)/20:1,w=y<44?38+Math.round(Math.sqrt(1-(1-u)*(1-u))*30):y>156?68-(y-156):68;for(let x=75-w;x<75+w;x++){const e=(x-75)/w;p.set(x,y,Math.abs(e)>.965?GLASS[0]:e<-.9?GLASS[2]:e<-.84?GLASS[1]:e>.88?'#486478':['#142030','#182838','#1c3042'][Math.min(2,Math.floor(vnoise(x/30,y/26,4)*3))]);}}
    p.rect(16,56,4,70,GLASS[3]);p.rect(16,132,4,8,GLASS[2]);p.rect(130,60,2,60,GLASS[1]);p.rect(44,2,62,22,'#a87440');for(let i=0;i<90;i++)p.set(44+hash2(i,1)*62,3+hash2(i,2)*20,i%2?'#7c5430':'#c89860');p.rect(44,2,62,3,'#dca870');p.rect(38,22,74,4,GLASS[3]);p.rect(38,26,74,2,GLASS[1]);p.outline();}),45,2);
  // the fog breathes; where a finger went it stays clear
  const b=.38+.62*breath(World.t);X.globalAlpha=.78*b;const cx=120,cy=92;for(let j=-48;j<=50;j+=2){const w=Math.round(Math.sqrt(Math.max(0,1-(j/52)*(j/52)))*56/2)*2;X.fillStyle=['#c4d8e0','#cfe2e8','#bcd2dc'][(j>>1)%3===0?0:(j>>1)&1?1:2];X.fillRect(cx-w,cy+j,w*2,2);}X.globalAlpha=1;
  if(JR.you!==null){smear(X,DR[JR.you].you,cx,cy,clamp((World.t-JR.t)/80,0,1),2,'#1c3042');if(JR.it)smear(X,DR[JR.you].it,cx,cy,clamp((World.t-JR.it)/110,0,1),1.5,'#1a3448');}
  X.fillStyle='#d8d0bc';X.fillRect(84,143,72,17);X.fillStyle='#fbf8ec';X.fillRect(84,142,72,17);X.font='15px "Jersey 15", monospace';X.textAlign='center';X.fillStyle='#4a4458';X.fillText('EMPTY',120,155);X.restore();};
async function jarTalk(s){
  JR.you=null;JR.it=0;s.sfx('glass',{v:.4});view(bigJar);await s.wait(34);const first=!foundIt('fi_jar');
  if(first)await s.read(['The label says *EMPTY*. There is nothing in it.','So who is *breathing* on the glass?']);
  const i=await s.choose(null,'The glass is all foggy.',['(Draw a face.)','(Draw a star.)','(Write HI.)','(Leave it.)'],{cancel:3});if(i===3){unview();return;}
  JR.you=i;JR.t=World.t;for(let k=0;k<5;k++){s.sfx('squeak',{r:1.5+Math.sin(k*2)*.3,v:.3});await s.wait(17);}await s.wait(70);
  JR.it=World.t;for(let k=0;k<6;k++){s.sfx('squeak',{r:.8+Math.sin(k*2)*.15,v:.25});await s.wait(19);}s.emote('player','!');await s.wait(50);
  if(first)await s.read([['Something draws a *hat* on it. And a hand, waving.','Something gives it a *face*. And legs. And arms.','Something adds a word. Now it says *HI YOU!*'][i],'It\'s on the *inside* of the glass.']);else await s.read(['It has been working on its *hats*.','It really likes stars.','It has been *waiting* for you to come back.'][i]);
  unview();if(first){await s.read('You check the label again. It still says *EMPTY*.');await s.found('fi_jar');}}
extendMap('swatlabs',{objects:[['fi_jar',14,16,{talk:jarTalk}]]});
defFind('fi_jar',{map:'swatlabs',at:[14,16],quest:'c9_up',flags:TOWER,name:'THE EMPTY JAR',pic:()=>pic('jrpic',38,38,p=>{p.rect(0,0,38,38,'#1c3042');p.ell(19,20,15,14,'#c4d8e0');p.ring(19,21,8,8,'#1c3042',2);p.rect(16,18,1,3,'#1c3042');p.rect(21,18,1,3,'#1c3042');p.line(16,24,21,24,'#1c3042');p.rect(10,12,18,2,'#1c3042');p.rect(14,5,10,8,'#1c3042');p.rect(16,7,6,4,'#c4d8e0');}),note:'The label said EMPTY. You drew on the foggy glass, and something drew back, from the inside. It still says EMPTY.'});

// ═════════════ 10. SHAVE AND A HAIRCUT ═════════════
// The tower roof. There is a knock from the water tank every now and then.
const TK={k:-99};
const KNOCK=[0,11,16.5,22,33];
defObj('fi_pipe',{w:1,h:1,label:'Knock',size:[24,34],art(){},draw(X,x,y,t){if(free()&&t%420===0&&Math.hypot(World.player.x-10,World.player.y-6)<7){TK.k=t;Sfx('knock',{v:.45,r:.7});}const e=t-TK.k,j=e<26?Math.round(Math.sin(e*1.6)*(1-e/26)*1.6):0;X.drawImage(pic('pipe',34,44,p=>{const C=['#5c2c20','#944c30','#c87848','#f0a870','#ffd8a8'];p.limb([[-3,8],[17,8]],4,4,C);p.limb([[19,9],[21,14],[21,40]],4,4,C);p.rect(8,3,4,11,C[1]);p.rect(8,3,2,11,C[3]);p.rect(16,24,11,4,C[1]);p.rect(16,24,11,1,C[3]);p.rect(15,38,13,4,C[1]);p.rect(15,38,13,1,C[3]);p.ell(22,17,2,2.4,C[0]);p.set(23,18,C[3]);p.outline();shade(p,21,42,10,2);}),x-14+j,y-42);if(e<22){X.fillStyle='#fff8e0';for(const[a,b]of[[17,-30],[19,-24],[17,-18]])X.fillRect(x+a+(e>>3),y+b,3,1);}}});
const inTank=(X,t)=>{const a=ease.out(Math.min(1,t/24));dim(X,.8*a);X.beginPath();X.arc(120,74,68*a,0,7);X.save();X.clip();X.fillStyle='#07101c';X.fillRect(0,0,VW,VH);for(let j=0;j<40;j++){const y=46+j*2.4;X.fillStyle=j%3?'#0b2030':'#0e2a3c';X.fillRect(120-68+Math.sin(j*1.7+t*.02)*4,y,136,2);}
    X.fillStyle='#e8f0d0';X.globalAlpha=.8;for(let j=0;j<9;j++){const w=[4,6,7,8,8,7,6,4,2][j];X.fillRect(Math.round(134-w/2+Math.sin(t*.06+j*.8)*1.5),66+j*2,w,1);}X.globalAlpha=1;
    for(let i=0;i<4;i++){const r=((t*.35+i*26)%104);X.strokeStyle=`rgba(150,220,235,${(1-r/104)*.75})`;X.lineWidth=1;X.beginPath();X.ellipse(112,88,r,r*.34,0,0,7);X.stroke();}X.restore();X.strokeStyle='#944c30';X.lineWidth=5;X.beginPath();X.arc(120,74,68*a,0,7);X.stroke();X.strokeStyle='#f0a870';X.lineWidth=1.5;X.beginPath();X.arc(120,74,66*a,3.4,5);X.stroke();};
async function pipeTalk(s){const again=foundIt('fi_tank');
  if(!await s.yes(null,again?'The pipe is quiet. It\'s *waiting*.':'A pipe from the water tank. Something goes *knock* in there, now and then.','(Knock back.)','(Leave it.)'))return;
  // knock, knock-a-knock-knock…
  for(const b of KNOCK)Sfx('stamp',{r:1.25,v:.7,in:b/30});await during(s,82,(k,i)=>{if(KNOCK.some(b=>Math.abs(i-b*2)<1))TK.k=World.t;});await s.wait(46);s.emote('player','...',40);await s.wait(44);
  for(const b of[0,12])Sfx('stamp',{r:.6,v:.9,in:b/30});TK.k=World.t;await s.wait(24);TK.k=World.t;s.shake(2,6);await s.wait(16);s.emote('player','!',36);await s.wait(44);
  if(again){await s.read(pick(['*Knock, knock.* It never misses.','It knocked before you were *finished*. It gets excited.']));return;}
  await s.read('You knock the first part. The tank knocks the *last two*.');
  if(await s.yes(null,'There is a small hole in the pipe.','(Look inside.)','(No thank you.)')){s.sfx('drip');view(inTank);await s.wait(150);await s.read(['Water. The moon. And *one ring*, getting bigger.','There is nobody in there.']);unview();}
  await s.found('fi_tank');}
extendMap('swatroof',{objects:[['fi_pipe',10,5,{talk:pipeTalk}]]});
defFind('fi_tank',{map:'swatroof',at:[10,5],quest:'c9_up',flags:TOWER,name:'KNOCK, KNOCK',pic:()=>pic('tkpic',38,38,p=>{p.rect(0,0,38,38,'#07101c');for(let i=1;i<5;i++)p.ring(19,20,i*4.4,i*2.2,i%2?'#4c94a8':'#2c6478');p.ell(27,9,3,3,'#e8f0d0');}),note:'You knocked on the water tank on the roof: knock, knock-a-knock-knock. Something inside knocked the last two. It is full of water.'});

// ═════════════ 11. THE SUGGESTION BOX ═════════════
// Leafcutter Office. Nobody has used it in years. It is very happy to help.
const SG=[['(A disco ball.)','DISCO BALL'],['(Something green.)','SOMETHING GREEN'],['(A place to nap.)','A PLACE TO NAP']],sgDone=i=>!!((flag('fi_sg')||0)>>i&1),sgAll=()=>(flag('fi_sg')||0)===7;
defObj('fi_box',{w:1,h:1,label:'Look',size:[22,34],art(){},draw(X,x,y,t){const g=flag('fi_sg')||0,wait=!!flag('fi_sgp'),n=[0,1,2].filter(sgDone).length,j=wait&&t%90<10?Math.round(Math.sin(t*1.4)):0;X.drawImage(pic('box'+(n>0?1:0)+(wait?1:0),28,42,p=>{const W=n||wait?['#5c3420','#8c5430','#c08048','#e8b070','#f8d8a0']:['#5c4c44','#7c6c60','#a08c78','#c0ac94','#d8c8b0'];p.rect(12,28,4,11,W[1]);p.rect(12,28,1,11,W[3]);p.rect(7,38,14,3,W[1]);p.rect(7,38,14,1,W[3]);p.rect(3,12,22,17,W[2]);p.rect(3,12,2,17,W[3]);p.rect(23,12,2,17,W[1]);p.rect(3,27,22,2,W[0]);p.poly([[2,12],[26,12],[23,7],[5,7]],W[3]);p.rect(5,7,18,1,W[4]);p.rect(8,9,12,2,'#241818');
      p.rect(7,16,14,8,'#f8f0dc');for(const[a,b,c]of[[9,18,3],[13,18,6],[9,21,8]])p.rect(a,b,c,1,'#6c5c60');if(wait){p.poly([[10,3],[17,2],[18,10],[11,10]],'#ffffff');p.line(12,5,16,5,'#8890a8');}if(!n&&!wait){for(const[a,b]of[[3,11],[25,11],[3,16]])p.line(a,b,a+(a<9?5:-5),b-5,'#e8e4e060');for(let i=0;i<22;i++)p.set(4+hash2(i,1)*20,7+hash2(i,4)*4,'#d8d0c8');}p.outline();shade(p,14,40,9,2);}),x-6+j,y-41);}});
/** What it did about it */
defObj('fi_disco',{w:1,h:1,solid:false,size:[1,1],art(){},over(X,x,y,t){const bx=x+8,by=y-46,C=['#ff70b8','#70e8ff','#ffe860','#90f080','#c890ff'];X.save();for(let i=0;i<14;i++){const a=t*.012+i*.449,r=30+(i%4)*19,px=bx+Math.cos(a)*r*1.25,py=y+20+Math.sin(a)*r*.62;X.globalAlpha=.62;X.fillStyle=C[i%5];X.beginPath();X.ellipse(Math.round(px),Math.round(py),6,3.6,0,0,7);X.fill();X.globalAlpha=.8;X.fillStyle='#ffffff';X.fillRect(Math.round(px)-1,Math.round(py)-1,2,1);}X.restore();
    X.fillStyle='#4c4854';X.fillRect(bx,by-60,1,52);X.drawImage(pic('ball'+(Math.floor(t/8)%4),24,24,p=>{const f=Math.floor(t/8)%4;for(let j=-9;j<=9;j++)for(let i=-9;i<=9;i++){if(i*i+j*j>84)continue;const u=Math.floor((i+20+f*.8)/3.2),v=Math.floor((j+20)/3.2),h=hash2(u*7+f*3,v*5+1.3),l=.5-i*.035-j*.04+h*.45-.2;p.set(12+i,12+j,l>.8?'#ffffff':h>.55?C[Math.floor(h*40)%5]:l>.5?'#d0d8ec':l>.25?'#98a0c0':'#5c648c');}p.rect(10,1,4,3,'#8c8898');p.outline();}),bx-12,by-10);
    if(t%22===0&&free()){const e=World.ent('fi_dance');if(e&&!e.z)e.vz=2;if(chance(.4))World.parts.push({k:'note',x:bx+rnd(-50,50),y:y+rnd(-10,30),vx:rnd(-.2,.2),vy:-.5,g:0,t:0,life:50,c:pick(C)});}}});
defObj('fi_fern',{w:1,h:1,size:[34,50],art(p){const G=['#1f5c2c','#358a36','#58b048','#8cd45c','#c8f088'];for(const[x,y,b]of[[2,20,-4],[32,18,4],[7,6,-6],[27,5,6],[17,1,0],[0,32,-3],[34,31,3]])blade(p,17,38,x,y,3.6,b,G);p.rect(8,36,19,4,'#e87848');p.rect(8,36,19,1,'#ffb080');p.poly([[9,40],[26,40],[23,51],[12,51]],'#c85830');p.rect(11,41,3,9,'#e87848');p.set(14,45,'#30202c');p.set(20,45,'#30202c');p.line(15,48,19,48,'#30202c');p.outline();shade(p,17,51,11,2);}});
defObj('fi_hammock',{w:3,h:1,solid:['###'],label:'Look',size:[52,34],art(){},draw(X,x,y,t){const s=Math.sin(t*.025)*1.5;X.drawImage(pic('poles',60,40,p=>{for(const x of[4,52]){p.rect(x,6,4,31,'#8c5430');p.rect(x,6,1,31,'#c88850');p.ball(x+2,5,3.2,3,ramp('#c88850'));p.rect(x-2,36,8,3,'#6c4028');}p.outline();shade(p,30,38,26,2);}),x-6,y-39);X.save();X.translate(s,0);X.drawImage(BugArt.mini('leafcutter','right',0),Math.round(x+15),y-29);X.drawImage(pic('hammock',48,22,p=>{const C=['#e85870','#fff0d8'];for(let i=0;i<48;i++){const u=i/47*2-1,d=Math.round((1-u*u)*11),h=Math.round((1-u*u)*7)+2;for(let j=0;j<h;j++)p.set(i,2+d+j,j===0?'#ffffff':C[(i>>2)%2]);}p.outline();}),x,y-33);X.restore();
    if(t%60===0)World.parts.push({k:'puff',x:x+30,y:y-34,vx:.1,vy:-.3,g:0,t:0,life:30});}});
CAST.fi_dance={name:'DANCING ANT',sprite:'bug:weaver',v:1.4};
async function boxTalk(s){const p=flag('fi_sgp');
  if(p){await s.read(`You put in a note: *${SG[p-1][1]}*. The box is *thinking about it*. Come back later.`);return;}
  if(flag('fi_sgn')){const n=flag('fi_sgn');s.flag('fi_sgn',0);s.sfx('stamp');await s.read([`A little card comes out of the slot. *"${SG[n-1][1]}: DONE."*`,sgAll()?'*"THAT WAS ALL OF THEM. THANK YOU. I HAVE WAITED A LONG TIME."*':'*"ANYTHING ELSE?"*']);
    if(!foundIt('fi_suggest'))await s.found('fi_suggest');if(sgAll()){await s.read('There is something behind the card. It is a badge: *EMPLOYEE OF THE MONTH*. And your pay.');await s.money(800);await s.read('You don\'t even work here.');return;}}
  if(sgAll()){await s.read('*"NO MORE NOTES, PLEASE. IT IS PERFECT."*');return;}
  const L=[0,1,2].filter(i=>!sgDone(i)),first=!flag('fi_sg');const i=await s.choose(null,first?'*SUGGESTIONS.* It\'s empty. It has been empty for a long time. What does this office need?':'What else does this office need?',[...L.map(i=>SG[i][0]),'(Nothing.)'],{cancel:L.length});if(i>=L.length)return;
  s.sfx('paper');s.flag('fi_sgp',L[i]+1);s.sfx('ding',{r:.7,v:.4});await s.read(first?'You put your note in. The box *shakes* a little, like a happy dog.':'You put your note in. The box is *so* ready.');}
extendMap('antoffice',{objects:[['fi_box',15,12,{if:peace,talk:boxTalk}],['fi_disco',11,8,{if:()=>peace()&&sgDone(0)}],['fi_fern',17,13,{if:()=>peace()&&sgDone(1),text:'It\'s green. It has a *face*. Nobody asked for the face.'}],['fi_hammock',3,12,{if:()=>peace()&&sgDone(2),text:['An ant is asleep in it. There is a *sign-up sheet*. It is six pages long.']}]],
  npcs:[{id:'fi_dance',sprite:'c10:weaver:cap',name:'DANCING ANT',x:14,y:9,dir:'left',noturn:true,if:()=>peace()&&sgDone(0),talk:s=>s.say('fi_dance',['I\'m on my *break*. It started when the ball went up.','I\'m never going back.'])}],
  enter:{if:()=>!!flag('fi_sgp'),run:async()=>{const n=flag('fi_sgp');setFlag('fi_sg',(flag('fi_sg')||0)|1<<(n-1));setFlag('fi_sgn',n);setFlag('fi_sgp',0);World.refresh();}}});
defFind('fi_suggest',{map:'antoffice',at:[15,12],quest:'c12',flags:{c10_small:1,c10_lawn:1,c10_pass:1,c10_queue:1,c10_led:1,c10_camp:1,c10_farmed:1},tryIt:async n=>{for(let i=0;i<4;i++){Script.run(s=>s.warp('antoffice',15,13,'up'));await Test.settle();await Test.run(12);World.interact();await Test.settle();}},name:'SUGGESTIONS',pic:()=>pic('sgpic',38,38,p=>{p.rect(0,0,38,38,'#5c4860');p.rect(6,14,26,18,'#c08048');p.rect(6,14,2,18,'#e8b070');p.poly([[4,14],[34,14],[31,9],[7,9]],'#e8b070');p.rect(12,11,14,2,'#241818');p.poly([[14,2],[23,1],[24,12],[15,12]],'#ffffff');p.line(16,5,21,5,'#8890a8');p.rect(11,19,16,9,'#f8f0dc');p.rect(13,21,12,1,'#6c5c60');p.rect(13,24,8,1,'#6c5c60');p.outline();}),note:'You put a note in the dusty suggestion box at the Leafcutter Office. It really happened. Somebody should have tried that years ago.'});

// ═════════════ SOMEBODY HEARD SOMETHING ═════════════
CAST.fi_feet={name:'TIRED MILLIPEDE',sprite:'bug:millipede',v:.6};
extendMap('aphidbar',{npcs:[{id:'fi_feet',sprite:'c10:millipede:bonnet',name:'TIRED MILLIPEDE',x:14,y:4,dir:'down',noturn:true,if:peace,talk:s=>s.say('fi_feet',foundIt('fi_musicbox')?['You found it! The floor that *sings!*','I have two hundred feet. You should hear *me* cross it.']:['I took a nap out in the grass. I heard *music*. One note at a time, very slow.','Like somebody was *walking* on a piano. Nobody believes me.'])}]});

// ═════════════ THINGS THAT HAPPEN DOWN HERE ═════════════
// ── one potato chip, eight ants ──
const chipPic=bit=>pic('chip'+(bit?1:0),68,44,p=>{const C=['#a86418','#d89830','#f4c450','#fce080','#fff4b8'];for(let i=2;i<66;i++){const u=(i-34)/32,arc=Math.round(9-u*u*9+Math.sin(u*3)*2),h=Math.round(Math.sqrt(1-u*u)*13);for(let j=-h;j<=h;j++){const e=j/(h||1),yy=22+j-arc+4;if(bit&&Math.hypot(i-58,yy-12)<10+Math.sin(Math.atan2(yy-12,i-58)*7)*1.4)continue;const l=.62-u*.25-e*.3+vnoise(i/6,j/5,7)*.25;p.set(i,yy,Math.abs(e)>.86?C[1]:C[clamp(Math.floor(l*5),1,4)]);}}for(let i=0;i<16;i++){const x=10+hash2(i,1)*46,y=12+hash2(i,5)*14;p.set(x,y,i%3?'#c07820':'#ffffff');}p.outline();});
{const D=Chars.draw;Chars.draw=function(g,id,x,y,dir,fr,o){if(typeof id!=='string'||!id.startsWith('fi:chip'))return D.apply(this,arguments);const t=(o&&o.t)||World.t,mv=o&&o.ent&&o.ent.moving,b=Math.round(Math.sin(t*.16)*(mv?1.5:.6)),bit=id.endsWith('1');x=Math.round(x);y=Math.round(y);g.fillStyle='rgba(20,20,10,.3)';g.beginPath();g.ellipse(x,y-1,27,5,0,0,7);g.fill();
  const row=(dy,n,ph)=>{for(let i=0;i<n;i++)g.drawImage(BugArt.mini(i%3===1?'weaver':'leafcutter',dir==='left'?'left':'right',Math.floor(t*.14+i+ph)%2),Math.round(x-26+i*(38/(n-1))),y-16+dy);};row(-6,4,1);
  g.drawImage(chipPic(bit),x-34,y-42+b);row(0,4,0);};
}
defHappening('fi_chip',{maps:['undergrass','formica','fungusfarm'],if:peace,weight:12,name:'EIGHT ANTS AND A CHIP',pic:()=>icon('chpic','#7cb458',chipPic(false),-2,6,.62),note:'Eight ants went by with a potato chip as big as a bed. All of them were in charge.',
  run(h){const a=h.spot({min:4,max:8,open:true});if(!a)return false;h.guest({id:'fi_chip',sprite:'fi:chip',name:'EIGHT ANTS',x:a[0],y:a[1],go:'cross',speed:34,life:2600,talk:async(s,e)=>{
    await s.read(['Eight ants are carrying *one potato chip*. It\'s as big as a bed.','*"Left! No, MY left! Who is STEERING?"*']);const i=await s.choose(null,'There is salt on it.',['(Help them push.)','(Take a tiny bite.)','(Let them pass.)'],{cancel:2});
    if(i===0){s.sfx('dash');World.burst(e.px+8,e.py+8,'dust',8);e.speed=9;await s.read('You give it a push. *"WE ARE SO STRONG!"* say all eight of them.');}
    if(i===1){s.sfx('crunch');e.sprite='fi:chip1';World.burst(e.px+26,e.py-24,'dust',8,{c:'#f4c450'});await s.wait(24);await s.read(['*Crunch.* Salt and vinegar.','*"IT GOT LIGHTER!"* they yell. *"WE\'RE GETTING BETTER AT THIS!"*']);}
    await h.seen(s,'fi_chip');}});}});

// ── somebody very big is eating a cookie ──
const crumb=(v,s)=>pic('crumb'+v+s,s+8,s+6,p=>{const C=['#7c4a20','#a86c30','#d09848','#e8bc70','#f8dca0'],c=(s+8)/2;for(let j=0;j<s+2;j++)for(let i=0;i<s+4;i++){const u=(i+2-c)/(s*.5),w=(j-(s+2)/2)/(s*.44),a=Math.atan2(w,u),r=Math.hypot(u,w)+Math.sin(a*3+v)*.07+Math.sin(a*5+v*2)*.05;if(r<.92){const l=.7-u*.22-w*.34+(vnoise(i/3,j/3,v)-.5)*.5;p.set(i+2,j+2,C[clamp(Math.floor(l*5),0,4)]);}}for(let i=0;i<Math.ceil(s/8);i++){const x=c+(hash2(i,v+3)-.5)*s*.5,y=c-2+(hash2(i,v+8)-.5)*s*.4;p.ball(x,y,s*.11+1,s*.09+1,['#28140c','#40200f','#5c3018','#7c4828','#a87048']);}p.outline();});
defHappening('fi_crumbs',{maps:['undergrass','armycamp'],weight:10,name:'CRUMBS',pic:()=>icon('crpic','#6cac50',crumb(2,26),2,3,1),note:'It rained cookie. You looked up and saw nobody. It was chocolate chip.',
  run(h){let a=null;for(let i=0;i<24&&!a;i++){const q=h.spot({min:3,max:6,open:true});if(q&&!World.targetAt(q[0],q[1]))a=q;}if(!a)return false;const L=[[a[0]*16+8,a[1]*16+13,2,26,70]];for(let i=0;i<9;i++)L.push([a[0]*16+8+rnd(-100,100),a[1]*16+13+rnd(-70,70),1+i%4,pick([5,7,9,12]),rint(10,190)]);const hit=new Set();let left=null;
    h.show({life:2700,end(){if(left)h.unthing(left);},draw(g,t){const c=World.cam;L.forEach(([x,y,v,s,w],i)=>{const e=t-w,sx=x-c.x,sy=y-c.y;if(e<0)return;const u=Math.min(1,e/44),big=i===0;if(big&&hit.has(0))return;g.globalAlpha=.4*u*(e>150?Math.max(0,1-(e-150)/30):1);g.fillStyle='#142010';g.beginPath();g.ellipse(Math.round(sx),Math.round(sy),s*.55*(1.5-u*.5),s*.2*(1.5-u*.5),0,0,7);g.fill();const f=e-44,z=u<1?(1-u*u)*210:f<16?Math.sin(f/16*Math.PI)*s*.5:0,im=crumb(v,s);g.globalAlpha=e>150?Math.max(0,1-(e-150)/30):1;g.drawImage(im,Math.round(sx-im.width/2),Math.round(sy-im.height+2-z));g.globalAlpha=1;
        if(u>=1&&!hit.has(i)){hit.add(i);Sfx(big?'thud':'drop',{v:big?1:.35,r:big?.7:1.2+i*.06});World.burst(x,y,'dust',big?12:3,{c:'#e8bc70'});if(big){Fx.shake&&Fx.shake(3,12);const th=left=h.thing('fi_crumb',a[0],a[1],{talk:async s=>{
          await s.read(['A *cookie crumb*, as big as a chair. You look up. Nobody.','Somebody up there is having a *very good afternoon*.']);const i=await s.choose(null,'It\'s still warm.',['(Eat it.)','(Leave it for the ants.)']);h.unthing(th);left=null;if(i===0){s.sfx('eat');World.burst(a[0]*16+8,a[1]*16+8,'dust',10,{c:'#d09848'});await s.wait(20);await s.read('*Chocolate chip.* It takes a while. You share it with your bugs. Everybody feels better.');await s.heal();}else{s.sfx('squeak');World.burst(a[0]*16+8,a[1]*16+8,'puff',4);await s.read('You turn around for *one second*. It\'s gone. Something small says *"THANK YOU!"*');}await h.seen(s,'fi_crumbs');}});}}});}});}});
defObj('fi_crumb',{w:1,h:1,solid:false,label:'Look',size:[30,28],art(){},draw(X,x,y){X.fillStyle='rgba(20,30,16,.35)';X.beginPath();X.ellipse(x+8,y-3,15,4,0,0,7);X.fill();const im=crumb(2,26);X.drawImage(im,Math.round(x+8-im.width/2),y-im.height);}});
}
