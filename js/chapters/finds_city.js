'use strict';
// ─────────────────────────────────────────────────────────────
// finds_city.js — odd things to come across in Mushi City and on Neon Row.
// None of it has anything to do with the story. Nobody sends you to any of it.
//   finds:      a yard with a swing, a very mini bar, drain pipes, a photo booth, the Hat Club, a red thread,
//               a long game of hide and seek, something under the pier, a very small elevator, a golden statue, a clock that knocks
//   happenings: a basket on a string, a neon moth
// ─────────────────────────────────────────────────────────────
{
const lateNight=()=>(!!flag('c8_robbed')&&!questReached('c10'))||G.quest==='c8_lab'||G.quest==='c8_chase';
const fast=()=>typeof Test!=='undefined'&&Test.fast;
const shadeAt=(p,x,y,rx,ry)=>p.ell(x,y,rx,ry,'#1e143040');
/** tools/finds.js: stand at a tile, look that way, and use what is there with these answers */
const useAt=async(x,y,dir,picks=[])=>{const p=World.player;World.place(p,x,y);p.dir=dir;Test.picks=[...picks];World.interact();await Test.settle();};
/** A screen of its own, drawn at the size of the world (240×216). People can talk over it.  const st=stage({draw(g,t){},update(){},over(){}}) … st.close() */
Scenes.register('fi_citystage',{enter(a){this.a=a;},update(){if(this.a.update)this.a.update(this);},
  draw(){X.fillStyle='#14121c';X.fillRect(0,0,GW,GH);X.save();X.scale(2,2);this.a.draw(X,Main.frame,this);X.restore();if(this.a.over)this.a.over(this);}});
const stage=a=>{const done=Scenes.push('fi_citystage',a);return{done,close(){if(Scenes.top&&Scenes.top.a===a)Scenes.pop();}};};
const R=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
/** A line of square pixels */
const pxLine=(g,x0,y0,x1,y1,c,w=1)=>{g.fillStyle=c;const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),w,1);};
const pxDisc=(g,x,y,r,c)=>{g.fillStyle=c;for(let j=-r;j<=r;j++){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j)));g.fillRect(Math.round(x-w),Math.round(y+j),w*2+1,1);}};

// ═════════════ 1. THE YARD ═════════════
// Between two towers on the main street the pavement has grass in it. Somebody's garden is still back there.
defObj('fi_daisies',{w:1,h:1,flat:true,solid:false,variants:3,frames:2,fps:1,size:[16,16],art(p,o,v,f){
  const g=ramp('#58b050'),n=v+1;for(let i=0;i<n*4+2;i++){const x=1+hash2(i,v)*14,y=3+hash2(v+7,i)*12,s=f&&i%2?1:0;p.line(x,y+2,x+s-1,y-1,g[1]);p.line(x+1,y+2,x+1+s,y,g[3]);}
  for(let i=0;i<n*2;i++){const x=Math.round(2+hash2(i+20,v)*11),y=Math.round(3+hash2(v+31,i)*10),c=i%3===2?'#f8d048':'#ffffff';p.set(x,y+3,g[1]);p.set(x,y+2,g[2]);for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])p.set(x+a,y+b,c);p.set(x,y,i%3===2?'#e08830':'#f8c838');}}});
/** A little white butterfly that comes and goes in the gap */
const FLY=[[['.oo...oo.','owwo.owwo','owwwkwwwo','.owwkwwo.','.owwkwwo.','..oo.oo..'],{o:'#7c78a8',w:'#ffffff',k:'#4a3c50'}],[['...oo....','..owwo...','.owwwo...','.kwwo....','.kwo.....','..o......'],{o:'#7c78a8',w:'#f0eefc',k:'#4a3c50'}]].map(([r,p])=>pxCanvas(9,6,q=>q.sprite(0,0,r,p)));
defObj('fi_flutter',{w:1,h:1,solid:false,size:[8,8],draw(g,x,y,t){const k=t*.02+x;g.drawImage(FLY[t%16<9?0:1],Math.round(x+4+Math.sin(k)*8+Math.sin(k*3.1)*3),Math.round(y-20+Math.sin(k*1.7)*12));}});
const SEAT=pxCanvas(20,8,p=>{const w=ramp('#c88848');p.rect(2,2,16,3,w[3]);p.rect(2,2,16,1,w[4]);p.rect(2,4,16,1,w[1]);p.rect(4,1,2,4,'#e8d8a8');p.rect(14,1,2,4,'#e8d8a8');p.outline();});
const ROPE=(g,x0,y0,x1,y1)=>{pxLine(g,x0,y0,x1,y1,'#8a6838',2);g.fillStyle='#e8d090';const n=Math.abs(y1-y0);for(let i=0;i<=n;i+=3)g.fillRect(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),1,2);};
defObj('fi_swing',{w:1,h:1,size:[20,30],draw(g,x,y,t){const s=Math.sin(t*.025)*3;R(g,x-2,y-3,20,3,'#1e143038');ROPE(g,x+3,-20,x+3+s,y-10);ROPE(g,x+12,-20,x+12+s,y-10);g.drawImage(SEAT,Math.round(x-2+s),Math.round(y-12));}});
defObj('fi_keepon',{w:1,h:1,size:[26,26],art(p){const w=ramp('#a87040'),b=ramp('#f0e4c4');shadeAt(p,13,23,7,2);p.rect(11,12,4,12,w[2]);p.rect(11,12,1,12,w[4]);p.rect(14,12,1,12,w[1]);p.rect(1,2,24,12,b[3]);p.rect(1,2,24,1,b[4]);p.rect(1,13,24,1,b[1]);
  for(const[y,a,l]of[[5,4,17],[8,6,13]])for(let i=0;i<l;i+=1+(i%5===4?1:0))p.set(a+i,y+(i%3===1?1:0),'#5a4838');p.rect(10,11,6,1,'#58b050');p.set(11,10,'#58b050');p.set(14,10,'#58b050');p.outline();}});
defMap('fi_yard',{
  name:'BETWEEN THE TOWERS',theme:'meadow',music:'mosswick',light:()=>G.quest==='c8_dome'?'dusk':'day',weather:'petals',bg:'meadow',start:[9,14],startDir:'up',gates:{gap:[9,14]},
  rows:[
    '------------------',
    '------------------',
    '------------------',
    '------------------',
    '------------------',
    '------------------',
    'h......*.......*.h',
    'h...............,h',
    'h..............,,h',
    'h.............*..h',
    'h...==...........h',
    'h*..==...........h',
    'h....====.......*h',
    'h,......==.....*.h',
    'h,,.*...==......,h',
    'hhhhhhhh==hhhhhhhh',
    'hhhhhhhh--hhhhhhhh',
  ],
  objects:[['apartment',0,2,{seed:2}],['tower_b',6,2,{seed:3}],['apartment',11,2,{seed:1}],['tower_b',17,2,{seed:0}],
    ['cottage_thatch',2,7,{seed:1,text:['The door is open. It smells like toast.','The clock inside says four ten. It is not four ten.']}],
    ['fi_swing',12,10,{label:'Swing',talk:s=>swing(s)}],['fi_keepon',10,13,{text:['*PLEASE KEEP ON THE GRASS.*','It is the only grass we have.']}],
    ['clothesline',13,7,{text:'A bed sheet, blue jeans, and a pair of *striped underpants*. They wave at you in the wind.'}],['flowerbed',7,9,{}],['fi_flutter',7,12,{}],['fi_flutter',14,13,{}]],
  exits:[{x:8,y:16,w:2,h:1,to:'mushicity',at:[84,19],dir:'down'}],
  npcs:[{id:'fi_edna',sprite:'fi_edna',name:'EDNA',x:7,y:11,dir:'down',move:'look',talk:async s=>{
    if(!foundIt('fi_yard')){await s.say('fi_edna',['Oh! Somebody came through the gap. Careful with the daisies.','A man offered me *nine million coins* for this garden. I said no. Where would I put the *swing?*']);await s.say('fi_edna','Go ahead, try it. Everybody wants to. Even the man did.');return;}
    const n=flag('fi_edna')||0;setFlag('fi_edna',n+1);await s.say('fi_edna',[['Did you see the *ocean?* You can see it for one second. Then you come down.'],['The ropes? They were here before me. I never found out what they are tied to.','I try not to think about it.'],['I go up every evening after dinner. The man on the fifth floor waves. We have never met.']][n%3]);}}],
});
defChar('fi_edna',{skin:'#f0bc94',hair:'#e8e6f0',hairStyle:'bun',hat:'straw',hatC:'#f0d880',hatC2:'#78a8d8',top:'dress',topC:'#7898d8',topC2:'#f8f0e0',bottomC:'#7898d8',build:'old',old:true});
extendMap('mushicity',{objects:[['fi_daisies',84,20,{seed:0}],['fi_daisies',84,19,{seed:1}],['fi_daisies',84,18,{seed:2}],['fi_daisies',84,17,{seed:2}],['fi_flutter',84,20,{if:()=>!lateNight()}]],
  exits:[{x:84,y:16,w:1,h:1,to:'fi_yard',at:'gap',dir:'up',if:()=>!lateNight()}]});

// ── the swing: push with A as you go, and see what is over the roofs ──
/** Everything from the daisies to the clouds, 240×470. The seat hangs at y=412. */
const yardView=findArt('fi_yardview',240,470,p=>{
  // sky, clouds, the sea, the far side of the city
  const sky=['#58a0e8','#68b0f0','#80c0f4','#98d0f8','#b4e0f8','#d0ecf8','#f0f0e0'];for(let y=0;y<200;y++){const u=y/200*6,i=Math.min(5,Math.floor(u));for(let x=0;x<240;x++)p.set(x,y,u-i>BAYER[((y&3)<<2)|(x&3)]?sky[i+1]:sky[i]);}
  for(const[x,y,w]of[[34,26,26],[170,44,34],[96,74,22],[214,92,20],[20,104,18]]){for(const[a,b,r]of[[-.6,2,.34],[0,-2,.46],[.5,1,.38]]){p.ell(x+a*w,y+b,w*r,w*r*.5,'#ffffff');}p.rect(x-w*.8,y+4,w*1.6,3,'#e4f0fc');p.rect(x-w*.6,y+7,w*1.2,1,'#c8dcf4');}
  p.rect(0,150,240,30,'#3c8cd0');p.rect(0,150,240,1,'#d8f4ff');for(let i=0;i<60;i++)p.rect(hash2(i,3)*236,152+hash2(3,i)*26,2+hash2(i,9)*6,1,i%3?'#58a8e4':'#a0dcf8');
  p.poly([[60,150],[64,143],[68,150]],'#fff');p.rect(60,150,9,1,'#a04838');
  const far=['#8ca8d8','#98a4d8','#a4b4e0','#8898cc'];for(let i=0;i<20;i++){const x=i*13-6,h=14+hash2(i,5)*34,w=11+hash2(i,6)*6,c=far[i%4];if(x>50&&x<86)continue;p.rect(x,186-h,w,h+20,c);p.rect(x,186-h,1,h,mixHex(c,'#ffffff',.4));for(let v=188-h;v<196;v+=5)for(let u=x+3;u<x+w-3;u+=4)p.rect(u,v,2,2,mixHex(c,'#fff8c8',.55));if(i%5===2){p.rect(x+w/2,180-h,1,7,c);}}
  p.rect(48,176,44,24,'#6aa0a8');
  // the back wall, eleven rows of windows of it
  const br=ramp('#c87858');p.rect(0,206,240,220,br[2]);for(let y=206;y<426;y+=4){p.rect(0,y,240,1,br[1]);for(let x=(y>>2)%2?0:5;x<240;x+=10)p.set(x,y+2,br[1]);if(y%12===0)for(let x=3+hash2(y,1)*30;x<240;x+=34)p.rect(x,y+1,8,2,br[3]);}
  p.rect(0,198,240,3,'#f4e0c0');p.rect(0,201,240,4,'#d8b898');p.rect(0,205,240,2,'#8a5048');
  for(const x of[70,150]){p.rect(x,184,12,14,'#a06048');p.rect(x,184,12,2,'#e8b898');p.rect(x+10,184,2,14,'#784438');}
  p.rect(196,170,2,28,'#606880');for(const y of[172,177,182])p.rect(190,y,14,1,'#606880');
  const win=(x,y,c)=>{p.rect(x-2,y-2,22,26,'#f0e0c8');p.rect(x-2,y+22,22,2,'#b09080');p.rect(x,y,18,22,c||'#70b8e8');p.rect(x,y,18,1,'#4078a8');if(!c){p.line(x+3,y+14,x+13,y+4,'#b8e4fc',2);}p.rect(x+8,y,2,22,'#f0e0c8');};
  const lit=[[1,0],[2,1],[0,2],[2,3],[1,4]];for(let r=0;r<5;r++)for(let c=0;c<3;c++){const x=52+c*58,y=214+r*39;win(x,y,lit.some(q=>q[0]===c&&q[1]===r)?'#f8dc98':0);if((r+c)%2){p.rect(x-1,y+20,20,4,'#a05838');for(let i=0;i<6;i++){p.rect(x+i*3,y+18,2,2,'#58a850');p.set(x+i*3+1,y+17,pick2(i+r+c));}}}
  // two darker walls to the left and right
  for(const s of[0,1]){const w=ramp(s?'#7088b8':'#9870a8'),x=s?204:0;p.rect(x,206,36,222,w[1]);p.rect(s?x:x+34,206,2,222,w[0]);for(let y=214;y<420;y+=39){p.rect(x+8,y,18,22,w[0]);p.rect(x+10,y+2,14,18,'#486898');p.line(x+12,y+14,x+21,y+5,'#6890c0',2);}p.rect(x,198,36,4,w[3]);p.rect(x,202,36,5,w[2]);}
  // washing
  for(const[y,d]of[[262,0],[338,3]]){const L=new Px(240,60),C=['#f06878','#f8f4e8','#58a8d8','#f8c848','#88c878','#b088d8'];for(let i=0;i<9;i++){const u=(i+.7)/9.4,x=Math.round(36+168*u),yy=Math.round(6+24*u*(1-u))+1,r=ramp(C[(i+d)%6]);
      if(i%3===0){L.rect(x,yy,9,11,r[3]);L.rect(x-3,yy,3,5,r[2]);L.rect(x+9,yy,3,5,r[1]);L.rect(x+7,yy+1,2,10,r[1]);L.rect(x+3,yy,3,1,r[0]);L.rect(x,yy+6,9,1,r[4]);}
      else if(i%3===1){L.rect(x,yy,8,4,r[3]);L.rect(x,yy+3,3,10,r[3]);L.rect(x+5,yy+3,3,10,r[2]);L.rect(x+2,yy+4,1,9,r[1]);L.rect(x+7,yy+1,1,12,r[1]);L.rect(x,yy,8,1,r[4]);}
      else{L.rect(x,yy,11,9,r[3]);L.rect(x,yy+6,11,1,r[4]);L.rect(x,yy+8,11,1,r[1]);L.rect(x+9,yy,2,9,r[2]);}L.set(x+1,yy-1,'#d89850');L.set(x+7,yy-1,'#d89850');}
    L.outline();p.curve(36,y,120,y+12,204,y,'#f4f0e4');p.stamp(L,0,y-6);}
  // the garden
  const g=ramp('#74c458');p.rect(0,418,240,52,g[2]);p.rect(0,416,240,3,g[1]);for(let x=0;x<240;x+=3)p.rect(x,414+hash2(x,2)*3,1,4,g[1]);for(let i=0;i<150;i++){const x=hash2(i,11)*240,y=422+hash2(11,i)*46;p.line(x,y,x+1,y-2,i%2?g[3]:g[1]);}
  for(let i=0;i<34;i++){const x=Math.round(4+hash2(i,21)*230),y=Math.round(424+hash2(21,i)*40),c=['#fff','#f8d048','#f07888','#fff'][i%4];p.set(x-1,y,c);p.set(x+1,y,c);p.set(x,y-1,c);p.set(x,y+1,c);p.set(x,y,'#e8a030');p.set(x,y+2,g[1]);}
});
function pick2(i){return['#f06878','#f8d048','#ffffff','#e080d0'][i%4];}
Scenes.register('fi_swing',{
  enter(){Object.assign(this,{amp:.12,ph:0,top:0,held:0,puff:0,n:0,out:0});},
  update(){if(this.out){if(++this.out>18)Scenes.pop({top:this.top>0});return;}
    const sp=.052*(.42+.58*Math.abs(Math.cos(this.ph)));const was=Math.sin(this.ph);this.ph+=sp;const now=Math.sin(this.ph);if(was*now<0)Sfx('whoosh',{v:.25+.5*this.amp,r:.7+this.amp*.5});
    this.amp=Math.max(.1,this.amp*.9994);this.puff=Math.max(0,this.puff-1);
    if(Input.pressed('a')||Input.tap&&Input.tap.y<GH-34||fast()){Input.tap=null;if(this.puff<8){this.amp=Math.min(1,this.amp+(Math.abs(now)<.75?.085:.03));this.puff=22;this.n++;Sfx('hop',{v:.5,r:.8+this.amp*.5});}}
    if(this.amp>.96&&Math.abs(now)>.93&&!this.top){this.top=1;Sfx('star');}else if(this.top)this.top++;
    if(Input.pressed('b')||fast()&&this.top){Sfx('land');this.out=1;}},
  draw(){const th=this.amp*Math.sin(this.ph),sx=120+88*th,sy=412-262*th*th,cy=Math.round(clamp(sy-120,0,470-216)),t=Main.frame,k=this.amp;X.save();X.scale(2,2);
    X.drawImage(yardView(),0,-cy);X.translate(0,-cy);
    // birds, and the people at the windows
    for(let i=0;i<4;i++){const bx=(t*.35+i*67)%280-20,by=96+i*13+Math.sin(t*.05+i)*4,f=(t+i*9)%24<12;R(X,bx,by,2,1,'#38405c');R(X,bx-2,by+(f?-1:1),2,1,'#38405c');R(X,bx+2,by+(f?-1:1),2,1,'#38405c');}
    const at=(who,x,y,dir,up)=>{X.save();X.beginPath();X.rect(x,y,18,21);X.clip();Chars.draw(X,who,x+9,y+(who==='cat'?22:29)-(up&&(t>>3)%5<2?2:0),dir,0,{});X.restore();};
    at('cat',110,292,(t>>7)%2?'left':'right');at('man4',168,253,'down');at('woman1',52,292,'down',1);at('kid4',168,331,'down',1);at('old1',110,214,'down',1);
    X.drawImage(objArt(OBJ.cottage_thatch,this.hut||(this.hut={o:{},seed:1}),t),-34,322);
    const px=Math.round(sx),py=Math.round(sy),ry=py-250;ROPE(X,px-7+(120-px)*.8,ry,px-7,py);ROPE(X,px+7+(120-px)*.8,ry,px+7,py);
    X.drawImage(SEAT,px-10,py-3);Chars.draw(X,'player',px,py+3,Math.cos(this.ph)*Math.cos(0)>=0?'right':'left',(t>>3)%2&&this.puff?1:0,{});
    if(this.top){const a=clamp(this.top/20,0,1)*clamp((260-this.top)/40,0,1);X.globalAlpha=Math.max(0,a);for(let i=0;i<8;i++){const q=i/8*6.28+t*.03;R(X,px+Math.cos(q)*30,py-14+Math.sin(q)*24,2,2,i%2?'#fff8c0':'#ffffff');}X.globalAlpha=1;}
    X.restore();
    if(this.top&&this.top<300)TO('You can see the *whole city*!'.replace(/\*/g,''),GW/2,48,28,'#ffffff','center','bold','#28405c',4);
    // how high you are
    X.fillStyle='#1c2838';X.fillRect(GW-26,60,14,204);X.fillStyle='#3c5470';X.fillRect(GW-24,62,10,200);X.fillStyle=k>.94?'#f8d048':'#78d078';X.fillRect(GW-24,62+Math.round(200*(1-k)),10,Math.round(200*k));
    if(this.n<4&&!this.top)TO(Input.mode==='touch'?'Tap to push. Keep tapping!':'Press '+Input.label('a')+' to push. Keep going!',GW/2,48,24,'#ffffff','center','bold','#28405c',4);UI.footer([['a','Push'],['b','Get off']]);if(this.out){X.fillStyle='rgba(0,0,0,'+this.out/18+')';X.fillRect(0,0,GW,GH);}},
});
async function swing(s){if(!flag('fi_swung'))await s.read(['A swing. The ropes go up, and up, and up.','You cannot see what they are tied to.']);
  if(await s.choose(null,'The seat is just your size.',['Sit down','Not now'],{cancel:1}))return;
  const r=await s.scene('fi_swing')||{};setFlag('fi_swung');if(r.top)setFlag('fi_swungtop');
  if(!foundIt('fi_yard')){await s.read(r.top?'Your knees are shaking. You want to go again *right now*.':'You did not get very high. The ropes still go up a long way.');await s.found('fi_yard');}}
defFind('fi_yard',{map:'fi_yard',at:[12,10],name:'THE LAST GARDEN',note:'You went through a gap between two towers and found a garden with a swing. If you swing high enough, you can see the ocean for one second.',pic:findArt('fi_yardpic',38,38,p=>{p.rect(0,0,38,38,'#88c8f0');p.rect(0,24,38,14,'#74c458');p.rect(0,4,9,22,'#c87858');p.rect(29,0,9,26,'#7088b8');for(const y of[7,13,19]){p.rect(2,y,4,3,'#f8dc98');p.rect(32,y-3,4,3,'#a8d8f8');}p.line(15,0,15,26,'#8a6838');p.line(23,0,23,26,'#8a6838');p.rect(12,26,14,3,'#c88848');p.rect(12,26,14,1,'#f0c080');for(const[x,y]of[[4,31],[11,34],[20,32],[29,35],[34,30]]){p.rect(x-1,y,3,1,'#fff');p.rect(x,y-1,1,3,'#fff');p.set(x,y,'#f8c838');}})});

// ═════════════ 2. A VERY MINI BAR ═════════════
// Hotel Cocoon. The label is not kidding. It is a bar, and it is mini.
defObj('fi_fridge',{w:1,h:1,size:[20,30],art(p){const r=ramp('#e8ecf4');shadeAt(p,10,27,9,2);p.rect(2,3,16,24,r[2]);p.rect(2,3,16,1,r[4]);p.rect(2,3,1,24,r[3]);p.rect(16,4,2,23,r[1]);p.rect(3,27,3,1,'#383848');p.rect(14,27,3,1,'#383848');p.rect(3,15,14,1,r[1]);p.rect(13,7,2,5,'#70788c');p.rect(13,18,2,5,'#70788c');p.rect(4,5,8,4,'#d84848');p.rect(5,6,2,1,'#fff');p.rect(8,6,3,1,'#fff');p.rect(5,7,1,1,'#fff');p.rect(4,18,4,4,'#f8d868');p.set(5,19,'#a87820');p.outline();}});
const FR={
  body:findArt('fi_frbody',60,84,p=>{const r=ramp('#e8ecf4');p.rect(1,1,58,80,r[2]);p.rect(1,1,58,2,r[4]);p.rect(1,1,2,80,r[3]);p.rect(56,3,3,78,r[1]);p.rect(6,81,8,2,'#383848');p.rect(46,81,8,2,'#383848');
    p.rect(5,6,50,71,'#b8e4f4');p.rect(5,6,50,3,'#88c0dc');p.rect(5,6,2,71,'#98d0e8');p.rect(52,6,3,71,'#d8f4fc');p.rect(24,9,12,2,'#fffbe0');for(let i=0;i<14;i++)p.set(8+hash2(i,3)*42,12+hash2(3,i)*60,'#e8fbff');
    for(const y of[34,72]){p.rect(6,y,48,1,'#f8ffff');p.rect(6,y+1,48,2,'#78b0cc');}p.outline();}),
  door:findArt('fi_frdoor',60,84,p=>{const r=ramp('#e8ecf4');p.rect(1,1,58,80,r[3]);p.rect(1,1,58,2,r[4]);p.rect(1,79,58,2,r[1]);p.rect(56,2,3,78,r[1]);p.rect(3,3,2,74,r[4]);for(let i=0;i<10;i++)p.line(10+i*4,60,14+i*4,56,i%3?r[3]:r[4]);p.rect(48,26,4,26,'#70788c');p.rect(48,26,1,26,'#b8c0d0');p.rect(46,26,2,2,'#70788c');p.rect(46,50,2,2,'#70788c');p.rect(6,10,40,13,'#d84848');p.rect(6,10,40,1,'#f08878');p.rect(6,22,40,1,'#983040');p.outline();}),
  nut:findArt('fi_frnut',14,10,p=>{const r=ramp('#d8a058');p.rect(1,7,12,2,'#f8f8ff');p.ell(4,4.6,2,1.7,r[3]);p.ell(9,4.2,2.3,2,r[3]);p.rect(5,4,3,2,r[2]);p.rect(3,6,8,1,r[1]);p.set(3,4,r[4]);p.set(8,3,r[4]);for(const[x,y]of[[4,5],[9,5],[10,3],[6,4]])p.set(x,y,r[1]);p.outline();}),

};
/** The little fridge: x,y on the 480 screen, u = screen units per pixel of it, open 0..1. inside() paints what the door was hiding. */
function fridge(x,y,u,open,inside){X.drawImage(FR.body(),x,y,60*u,84*u);inside(x+6*u,y+9*u,48*u);X.fillStyle='#f8ffff';X.fillRect(x+6*u,y+52*u,48*u,u);X.fillStyle='#78b0cc';X.fillRect(x+6*u,y+53*u,48*u,2*u);X.drawImage(FR.nut(),x+12*u,y+62*u,14*u,10*u);X.drawImage(FR.nut(),x+34*u,y+62*u,14*u,10*u);
  const w=1-open*.88;X.drawImage(FR.door(),x,y,60*u*w,84*u);if(w>.5){X.save();X.translate(x,y);X.scale(w,1);T('MINI BAR',26*u,19.6*u,MenuKit.fit('MINI BAR',36*u,11*u,'bold',3),'#fff','center','bold');X.restore();}}
/** The bar itself, 240×216 */
const barArt=findArt('fi_bar',240,216,p=>{const w=ramp('#8a4c34'),d=ramp('#5c3040');p.rect(0,0,240,216,w[1]);for(let x=0;x<240;x+=20){p.rect(x,0,1,110,w[0]);p.rect(x+1,0,1,110,w[2]);}p.rect(0,0,240,6,w[0]);
  for(const y of[28,54]){p.rect(24,y,192,4,w[3]);p.rect(24,y,192,1,w[4]);p.rect(24,y+4,192,3,w[0]);}
  const C=['#58c890','#e86878','#f8c848','#70b8f0','#c088e0','#f09050'];for(let i=0;i<22;i++){const y=i<11?28:54,x=30+(i%11)*17,r=ramp(C[(i*5)%6]),h=9+(i*7)%7;if(i>13&&i<19)continue;p.rect(x,y-h,9,h,r[2]);p.rect(x,y-h,2,h,r[4]);p.rect(x+7,y-h,2,h,r[1]);p.rect(x+3,y-h-5,3,5,r[3]);p.rect(x+3,y-h-6,3,2,'#e8d0a0');p.rect(x+2,y-h+5,6,4,'#fff4d8');}
  // a drop of dew as a light, and a crumb of cheese on a plate
  p.rect(120,0,1,4,'#403038');p.poly([[108,12],[120,3],[132,12]],'#d89038');p.rect(106,12,28,2,'#f8d078');p.ell(120,16,4,3,'#fffbe0');
  for(let y=16;y<104;y++)for(let x=0;x<240;x++){const a=Math.abs(x-120)/(16+(y-16)*.75);if(a<1)p.set(x,y,a<.6?'#ffe8a026':'#ffe8a014');}
  p.rect(0,98,240,8,'#d89858');p.rect(0,98,240,2,'#f8d098');p.rect(0,106,240,3,d[0]);p.rect(0,109,240,107,d[1]);for(let x=6;x<240;x+=38){p.rect(x,114,32,70,d[2]);p.rect(x,114,32,1,d[3]);p.rect(x,114,1,70,d[3]);p.rect(x+31,114,1,70,d[0]);}
  p.rect(0,206,240,10,'#3a2430');});
const STOOL=findArt('fi_boothstool',24,26,p=>{const r=ramp('#c03848'),m=ramp('#a8b0c0');for(let i=0;i<8;i++)p.rect(1+i*3,2,2,5,i%2?r[3]:r[2]);p.rect(1,1,22,2,r[4]);p.rect(1,6,22,2,r[1]);p.rect(10,8,4,14,m[2]);p.rect(10,8,1,14,m[4]);p.rect(5,22,14,3,m[2]);p.rect(5,22,14,1,m[4]);p.outline();});
const TIE=findArt('fi_tie',12,8,p=>{p.poly([[0,1],[5,4],[0,7]],'#e03848');p.poly([[12,1],[6,4],[12,7]],'#e03848');p.rect(5,3,2,3,'#f87078');p.outline();});
const CUP=findArt('fi_cup',14,12,p=>{const r=ramp('#f0ece0');p.rect(2,2,8,8,r[3]);p.rect(2,2,1,8,r[4]);p.rect(8,3,2,7,r[1]);p.rect(2,2,8,1,'#70c8f0');p.set(4,2,'#d8f8ff');p.rect(10,4,2,1,r[2]);p.rect(11,4,1,4,r[2]);p.rect(10,7,2,1,r[2]);p.outline();});
extendMap('cocoonhotel',{objects:[['fi_fridge',16,5,{label:'Look',talk:s=>minibar(s)}]]});
const MENU=[['One drop of lemonade',['"Big glass or small glass?"','They look *exactly* the same to you. You say big. Everybody is impressed.']],['A very small sandwich',['It is one crumb between two smaller crumbs.','You eat it. You think you ate it. You are *almost* sure.']],['What the silverfish is having',['Everybody looks at the silverfish. The silverfish looks at the wall.','"He had the *wallpaper.*"']]];
async function minibar(s){
  const v={open:0,k:0,hop:0,cup:0},B={pic:'bug:pillbug',name:'THE BARTENDER'};
  if(await s.choose(null,['A little fridge. The label says *MINI BAR*. You can hear music inside.'],['Open it','Leave it alone'],{cancel:1}))return;
  await s.fadeOut(8);
  const bar=(g,t)=>{g.drawImage(barArt(),0,0);const b=(id,x,y,i,flip)=>{const f=(t+i*11)%70<35?0:1;g.save();if(flip){g.translate(x+32,0);g.scale(-1,1);g.translate(-x-32,0);}g.drawImage(BugArt.get(id,{frame:f}),x,y-(v.hop>0?Math.round(Math.abs(Math.sin(v.hop*.3+i))*5):0));g.restore();};
    b('pillbug',90,44,0);g.drawImage(TIE(),107,90-(v.hop>0?Math.round(Math.abs(Math.sin(v.hop*.3))*5):0));g.drawImage(barArt(),0,98,240,118,0,98,240,118);
    for(const[id,x,i,fl]of[['cricket',4,1,1],['ladybug',62,2,1],['stinkbug',118,3,0],['silverfish',176,4,0]]){g.drawImage(STOOL(),x+20,150);b(id,x,95,i,fl);}
    if(v.cup){const x=Math.round(126+Math.min(1,v.cup/30)*14);g.drawImage(CUP(),x,88);if(v.cup<60)v.cup++;}if(v.hop>0)v.hop--;};
  // one picture all the way: the room, the fridge, and the shelf that is a bar. k zooms until the shelf is the whole screen.
  const st=stage({draw(){},over(){const t=Main.frame,u=4,fx=120,fy=16,ix=fx+6*u,iy=fy+9*u,iw=48*u,z=lerp(1,GW/iw,v.k),cx=lerp(GW/2,ix+iw/2,v.k),cy=lerp(GH/2,iy+iw*.45,v.k);X.save();X.translate(GW/2-cx*z,GH/2-cy*z);X.scale(z,z);if(v.k<1){X.fillStyle='#4c3a58';X.fillRect(-40,0,GW+80,GH);X.fillStyle='#584468';for(let i=0;i<12;i++)X.fillRect(i*48,0,24,330);X.fillStyle='#a87048';X.fillRect(-40,336,GW+80,122);X.fillStyle='#c88c5c';X.fillRect(-40,336,GW+80,6);X.fillStyle='rgba(30,14,40,.35)';X.fillRect(fx+4,fy+84*u-4,60*u-8,14);
      fridge(fx,fy,u,v.open,(x,y,w)=>{X.save();X.beginPath();X.rect(x,y,w,43*u);X.clip();X.translate(x,y);X.scale(w/240,w/240);X.imageSmoothingEnabled=v.k===0||v.k===1?false:X.imageSmoothingEnabled;bar(X,t);X.restore();});}
      X.restore();if(v.k>=1){X.save();X.scale(2,2);bar(X,t);X.restore();}}});
  await s.fadeIn(8);const slide=async(k,n)=>{if(fast()){v[k]=1;return;}for(let i=1;i<=n;i++){v[k]=ease.inOut(i/n);await s.wait(1);}};
  s.sfx('door',{r:1.2});await slide('open',22);await s.wait(16);if(!flag('fi_barmet'))await s.read('It really is a bar. A very, *very* mini one.');
  s.sfx('whoosh',{v:.4});await slide('k',46);v.k=1;const again=foundIt('fi_minibar');await s.wait(16);v.hop=40;s.sfx('pop');await s.wait(24);
  if(!flag('fi_barmet')){await s.read('Everybody turns around and looks up at your enormous *eye*.');setFlag('fi_barmet');}
  let i=await s.choose('fi_barman',again?'The usual?':'Sit anywhere. ...Never mind. What can I get you?',MENU.map(m=>m[0]),Object.assign({cancel:2},B));v.cup=1;s.sfx('jar');await s.wait(40);await s.read(MENU[Math.max(0,i)][1]);
  if(!again){await s.say('fi_barman','First one is *free*. Tell your friends. Tell your *small* friends.',B);}
  await s.fadeOut(10);st.close();await s.fadeIn(10);
  if(!again){await s.give('sugarwater',1,{text:'You got one *SUGAR WATER*. It fills a cup the size of a freckle.'});await s.found('fi_minibar');}}
defFind('fi_minibar',{map:'cocoonhotel',at:[16,5],name:'A VERY MINI BAR',note:'The mini bar at Hotel Cocoon is a real bar. It is on the top shelf of the fridge. A pillbug in a bow tie took your order.',pic:findArt('fi_barpic',38,38,p=>{p.rect(0,0,38,38,'#8a4c34');for(const y of[10,20]){p.rect(2,y,34,2,'#d89858');for(let i=0;i<6;i++){p.rect(4+i*6,y-6,3,6,['#58c890','#e86878','#f8c848','#70b8f0'][(i+y)%4]);p.set(5+i*6,y-7,'#fff4d8');}}p.ball(19,24,8,6,'#70788c');for(const x of[14,18,22])p.line(x,19,x-1,29,'#3c4458');p.poly([[13,28],[18,30],[13,33]],'#e03848');p.poly([[24,28],[19,30],[24,33]],'#e03848');p.rect(0,33,38,5,'#d89858');p.rect(0,33,38,1,'#f8d098');})});

// ═════════════ 3. EIGHT DRAIN PIPES ═════════════
// Neon Row, the dark side. They drip in tune. Hit them and they are a xylophone.
const NOTES=[0,2,4,7,9,12,14,16],PC=['#d86048','#e88840','#e8b840','#88c050','#48b098','#4890d0','#7870d0','#b868b8'];
defObj('fi_pipes',{w:3,h:1,frames:8,fps:3,size:[52,46],art(p,o,s,f){shadeAt(p,26,43,25,2);const m=ramp('#687090');p.rect(2,34,48,9,m[2]);p.rect(2,34,48,1,m[4]);p.rect(2,41,48,2,m[1]);for(let i=0;i<8;i++){const r=ramp(PC[i]),x=3+i*6,h=30-i*2.6;p.rect(x,36-h,5,h,r[2]);p.rect(x,36-h,1,h,r[4]);p.rect(x+4,36-h,1,h,r[1]);p.rect(x-.5,35-h,6,2,r[3]);p.rect(x+1,35-h,3,1,'#282038');p.rect(x,30,5,1,r[0]);p.set(x+2,38,m[4]);}p.outline();
    const x=5+f*6,y=35-(30-f*2.6);p.rect(x,y-8,1,3,'#a0e8ff');p.set(x,y-5,'#ffffff');p.set(x-2,y-2,'#a0e8ff');p.set(x+2,y-3,'#a0e8ff');}});
const drainArt=findArt('fi_drain',240,216,p=>{const b=ramp('#4a4468');p.rect(0,0,240,216,b[1]);for(let y=0;y<150;y+=10){p.rect(0,y,240,1,b[0]);for(let x=(y/10)%2?0:14;x<240;x+=28)p.rect(x,y,1,10,b[0]);for(let i=0;i<3;i++)p.rect(hash2(y,i)*220,y+2+hash2(i,y)*5,8,1,b[2]);}
  p.rect(0,150,240,66,'#2a2840');p.rect(0,150,240,2,'#6a6490');for(let i=0;i<9;i++)p.ell(20+hash2(i,2)*200,162+hash2(2,i)*44,16+hash2(i,8)*16,2,i%2?'#e858b030':'#40d0e030');
  const m=ramp('#687090');p.rect(10,134,220,24,m[2]);p.rect(10,134,220,2,m[4]);p.rect(10,154,220,4,m[1]);p.rect(10,158,220,3,'#1c1830');for(let x=16;x<228;x+=14)p.set(x,140,m[4]);
  p.ell(120,150,17,10,m[0]);p.ell(120,150,15,8,'#0c0a16');});
const PIPE=i=>findArt('fi_drainpipe'+i,24,116,p=>{const r=ramp(PC[i]),h=108-i*8;p.rect(3,114-h,18,h,r[2]);p.rect(3,114-h,3,h,r[3]);p.rect(5,114-h,2,h,r[4]);p.rect(16,114-h,5,h,r[1]);for(const y of[96,52+i*4]){p.rect(1,y,22,5,r[2]);p.rect(1,y,22,1,r[4]);p.rect(1,y+4,22,1,r[0]);}p.rect(1,112-h,22,4,r[3]);p.rect(1,112-h,22,1,r[4]);p.rect(4,112-h,16,1,'#1c1628');p.outline();})();
const pipeX=i=>9+i*28;
Scenes.register('fi_drain',{
  enter(){Object.assign(this,{sel:0,hit:Array(8).fill(0),bits:[],tune:[],echo:null,eye:0,say:'',sayT:0,times:0,done:0});},
  strike(i,soft){this.hit[i]=16;Sfx('bell',{r:.5*2**(NOTES[i]/12),v:soft?.55:.9});for(let k=0;k<5;k++)this.bits.push({x:pipeX(i)+12,y:24+i*8,vx:rnd(-1,1),vy:rnd(-1.6,-.5),t:0,c:k%2?PC[i]:'#c8f4ff'});this.bits.push({x:pipeX(i)+12,y:18+i*8,vx:.2,vy:-.7,t:0,n:1,c:'#fff8d0'});},
  play(i){this.sel=i;this.strike(i);if(this.echo)return;this.tune.push(i);if(this.tune.length>=8){this.echo={at:0,l:this.tune.slice(-8),bad:this.times?-1:5};this.tune=[];}},
  update(){for(let i=0;i<8;i++)if(this.hit[i])this.hit[i]--;for(const q of this.bits){q.t++;q.x+=q.vx;q.y+=q.vy;if(!q.n)q.vy+=.09;}this.bits=this.bits.filter(q=>q.t<34);if(this.sayT)this.sayT--;
    if(this.echo){const e=this.echo;e.at++;this.eye=Math.min(1,this.eye+.05);const g=fast()?2:20,k=Math.floor((e.at-50)/g);if(e.at>=50&&(e.at-50)%g===0){if(k<8)this.strike(k===e.bad?(e.l[k]+3)%8:e.l[k],true);else if(k===9){this.say=e.bad<0?'(It got every note right. You clap.)':'...Sorry. That was wrong.';this.sayT=170;if(e.bad<0)Sfx('applause',{v:.5});else Sfx('drip');this.times++;this.done=1;}else if(k>=17){this.echo=null;if(fast())Scenes.pop({done:1});}}}
    else this.eye=Math.max(0,this.eye-.03);
    if(fast()&&!this.echo&&this.t%3===0)this.play(rint(0,7));
    for(const[b,d]of[['left',-1],['right',1]])if(Input.repeat(b)){this.sel=(this.sel+d+8)%8;Sfx('tick');}
    if(Input.pressed('a')||Input.pressed('up'))this.play(this.sel);if(Input.tap){const x=Input.tap.x/2,y=Input.tap.y/2;if(y<160){this.play(clamp(Math.floor((x-7)/28),0,7));Input.tap=null;}}
    if(Input.pressed('b'))Scenes.pop({done:this.done});},
  draw(){const t=Main.frame;X.save();X.scale(2,2);X.drawImage(drainArt(),0,0);
    for(let i=0;i<8;i++){const h=this.hit[i],dx=h?Math.round(Math.sin(h*1.6)*h/8):0;if(h){X.globalAlpha=h/16*.5;pxDisc(X,pipeX(i)+12,24+i*8,16,PC[i]);X.globalAlpha=1;}X.drawImage(PIPE(i),pipeX(i)+dx,18);}
    // whoever lives in the drain
    if(this.eye>0){const o=Math.round(5*this.eye),bl=t%120<6;for(const x of[113,123]){R(X,x,150-(bl?0:o>>1),5,bl?1:Math.max(1,o),'#f8f0a0');if(!bl)R(X,x+2,150-(o>>1)+1,1,Math.max(1,o-2),'#201828');}}
    for(const q of this.bits){X.globalAlpha=1-q.t/34;if(q.n){R(X,q.x+2,q.y-6,1,7,q.c);R(X,q.x-1,q.y,3,3,q.c);R(X,q.x+3,q.y-6,2,2,q.c);}else R(X,q.x,q.y,2,2,q.c);}X.globalAlpha=1;
    if(!this.echo){const x=pipeX(this.sel)+12,y=8+this.sel*8+Math.round(Math.sin(t*.12)*1.5);R(X,x-6,y-4,12,6,'#1c1628');R(X,x-5,y-3,10,4,'#f8d048');R(X,x-5,y-3,10,1,'#fff4b0');R(X,x-1,y+2,2,6,'#a87848');}
    X.restore();if(this.sayT){const w=textW(this.say,22)+36;cutRect(GW/2-w/2,330,w,38,'#1c1628',4);cutRect(GW/2-w/2+2,332,w-4,34,'#fff8e4',3);T(this.say,GW/2,356,22,INK,'center');X.fillStyle='#fff8e4';X.fillRect(GW/2-4,324,8,8);}
    else{for(let i=0;i<8;i++){X.fillStyle=i<this.tune.length?PC[this.tune[i]]:'#4a4468';X.fillRect(GW/2-92+i*24,346,14,14);}if(!this.tune.length&&!this.echo&&!this.done)TO(Input.mode==='touch'?'Tap the pipes. Eight notes make a tune.':'Pick a pipe, hit it. Eight notes make a tune.',GW/2,334,20,'#fff8e4','center');}
    UI.footer(Input.mode==='touch'?[['a','Hit'],['b','Stop']]:[['a','Hit it'],['b','Stop']]);},
});
extendMap('neonrow',{objects:[['fi_pipes',34,24,{label:'Listen',talk:async s=>{
  if(!flag('fi_piped')){await s.read(['Eight drain pipes. Every drip makes a note.','Somebody left a spoon here.']);}
  if(await s.choose(null,flag('fi_piped')?'The spoon is still here.':'Pick up the spoon?',['Play the pipes','Leave them'],{cancel:1}))return;
  const r=await s.scene('fi_drain')||{};setFlag('fi_piped');if(r.done&&!foundIt('fi_pipes')){await s.read(['You put the spoon back where it was.','Far down in the drain, somebody is practicing.']);await s.found('fi_pipes');}}}]]});
defFind('fi_pipes',{map:'neonrow',at:[35,24],name:'SOMEBODY IN THE DRAIN',note:'You played a tune on eight drain pipes with a spoon. Something in the drain played it back. It got one note wrong and said sorry.',pic:findArt('fi_pipepic',38,38,p=>{p.rect(0,0,38,38,'#4a4468');for(let i=0;i<6;i++){const r=ramp(PC[i]),h=26-i*3;p.rect(2+i*6,28-h,5,h,r[2]);p.rect(2+i*6,28-h,1,h,r[4]);p.rect(6+i*6,28-h,1,h,r[1]);p.rect(2+i*6,28-h,5,1,'#1c1628');}p.rect(0,27,38,11,'#687090');p.rect(0,27,38,1,'#a8b0d0');p.ell(19,33,9,4,'#0c0a16');p.rect(14,31,3,3,'#f8f0a0');p.rect(21,31,3,3,'#f8f0a0');p.rect(15,32,1,2,'#201828');p.rect(22,32,1,2,'#201828');})});

// ═════════════ 4. THE PHOTO BOOTH ═════════════
defChar('fi_boothman',{skin:'#e8b890',hair:'#6a4a30',hairStyle:'balding',top:'sweater',topC:'#5c9a78',bottomC:'#6a5a4a',glasses:true});
defObj('fi_booth',{w:2,h:1,size:[38,48],frames:2,fps:1,light:{y:-34,r:26,c:'#ffe8a0',a:.5},art(p,o,s,f){const r=ramp('#5878c8'),c=ramp('#d84858');shadeAt(p,19,45,18,2);p.rect(2,8,34,37,r[2]);p.rect(2,8,34,1,r[4]);p.rect(2,8,2,37,r[3]);p.rect(33,9,3,36,r[1]);p.rect(1,3,36,8,'#fff4d0');p.rect(1,3,36,1,'#ffffff');p.rect(1,10,36,1,'#c8a868');for(let i=0;i<9;i++)p.rect(3+i*4,(i+f)%2?1:2,2,2,(i+f)%2?'#ffffff':'#f8b838');
    for(let i=0,x=5;i<5;i++,x+=6)p.rect(x+1,5,4,1+(i%3),'#c83848');p.rect(6,5,26,1,'#c83848');
    p.rect(5,14,18,22,'#1c1828');for(let i=0;i<6;i++){p.rect(5+i*3,14,3,21-(i%2),c[i%3===0?3:i%3===1?2:1]);}p.rect(5,13,18,2,'#d8d8e8');p.rect(8,38,3,5,'#383848');p.rect(18,38,3,5,'#383848');p.rect(6,36,17,3,ramp('#a87848')[3]);
    p.rect(25,14,7,22,'#f4f0e4');for(let i=0;i<4;i++){p.rect(26,15+i*5,5,4,['#88c8e8','#f0b8a0','#a8d890','#e8d078'][i]);p.rect(28,16+i*5,2,3,'#5a3824');}p.rect(26,39,6,3,'#282838');p.outline();}});
/** The portrait of the talk box without its background: the colours of the backdrop are let go, from the edges inwards */
const CUTS=new Map();
function cutout(id,o){const im=Chars.portrait(id,o);let c=CUTS.get(im);if(c)return c;c=makeCanvas(76,76);const g=c.getContext('2d');g.drawImage(im,0,0);const d=g.getImageData(0,0,76,76),a=new Uint32Array(d.data.buffer),q=[],seen=new Uint8Array(5776);
  const r=ramp((CHARS[id].backdrop||['#90b8d8'])[0],{contrast:.55}),bg=new Set([r[1],r[2],r[3],mixHex(r[2],r[3],.55),mixHex(r[3],'#ffffff',.3)].map(c32));
  for(let i=0;i<76;i++)q.push(i,5700+i,i*76,i*76+75);for(const i of q)seen[i]=1;
  while(q.length){const i=q.pop();if(a[i]>>>24&&!bg.has(a[i]))continue;a[i]=0;const x=i%76;for(const j of[x?i-1:-1,x<75?i+1:-1,i-76,i+76])if(j>=0&&j<5776&&!seen[j]){seen[j]=1;q.push(j);}}
  g.putImageData(d,0,0);CUTS.set(im,c);return c;}
/** One picture of the strip, 76×60 */
function photo(g,x,y,q){g.save();g.beginPath();g.rect(x,y,76,60);g.clip();g.fillStyle=['#d84858','#3c78b8','#58a868','#c890d8'][q.n];g.fillRect(x,y,76,60);g.fillStyle='rgba(0,0,0,.12)';for(let i=0;i<7;i++)g.fillRect(x+i*12,y,5,60);
  if(q.man){const o=q.man===2?22:30;g.drawImage(cutout('fi_boothman',{mood:q.man===2?'happy':undefined}),x+(q.man===2&&q.n===3?6:q.n%2?-o:o),y-8);}
  const me=q.man===2&&q.n===3?-40:q.man&&q.n%2===0?-12:q.man?12:0;g.drawImage(cutout('player',{mood:q.mood,blink:q.blink}),x+me,y-6);
  if(q.bug)g.drawImage(BugArt.get(q.bug,{frame:q.n%2}),x+(q.n===1?42:-26),y+(q.n===1?20:22));g.restore();}
extendMap('arcade',{objects:[['fi_booth',22,8,{label:'Photo',talk:s=>booth(s)}]]});
async function booth(s){
  const v=flag('fi_photos')||0,q=[],bug=G.party[0]&&G.party[0].id,view={n:-1,mood:undefined,cd:0,strip:0};
  if(await s.choose(null,v?'*PHOTO BOOTH.* The little stool is still warm.':['*PHOTO BOOTH.* Four pictures, 5 coins.','There is just enough room for one person.'],['Sit down (5 coins)','Not today'],{cancel:1}))return;
  if(G.money<5){await s.read('You don\'t have 5 coins. Maybe next time.');return;}
  G.money-=5;s.sfx('coin');await s.fadeOut(8);
  const st=stage({draw(g,t){if(view.strip){g.fillStyle='#2c3458';g.fillRect(0,0,240,216);for(let i=0;i<9;i++){g.fillStyle=i%2?'#343e68':'#2c3458';g.fillRect(i*28,0,28,216);}}
      else{g.fillStyle='#8c2c40';g.fillRect(0,0,240,216);for(let i=0;i<16;i++){R(g,i*16,0,5,216,'#a83848');R(g,i*16+11,0,5,216,'#701f34');}R(g,42,14,156,122,'#1c1828');R(g,44,16,152,118,'#a8c8d8');R(g,44,16,152,2,'#d8f0f8');}},
    over(){if(view.strip){const y=Math.round(lerp(GH,14,ease.out(Math.min(1,view.strip/40))));cutRect(68,y,344,296,'#1c2440',3);cutRect(64,y-4,344,296,'#fff',3);q.forEach((f,i)=>X.drawImage(photoArt(f),72+(i%2)*168,y+4+(i>>1)*144,160,136));return;}
      const mx=92,my=36;X.save();X.beginPath();X.rect(88,32,304,236);X.clip();X.fillStyle=['#d84858','#3c78b8','#58a868','#c890d8'][Math.max(0,view.n)];X.fillRect(88,32,304,236);X.fillStyle='rgba(0,0,0,.1)';for(let i=0;i<8;i++)X.fillRect(88+i*40,32,18,236);X.drawImage(cutout('player',{mood:view.mood,blink:Main.frame%150>144}),mx+36,my+4,228,228);X.fillStyle='rgba(255,255,255,.12)';X.beginPath();X.moveTo(120,32);X.lineTo(180,32);X.lineTo(110,268);X.lineTo(50,268);X.fill();X.restore();
      for(let i=0;i<4;i++){X.fillStyle=i<=view.n?'#f8d048':'#58384a';X.fillRect(206+i*18,276,12,8);}if(view.cd)TO(String(view.cd),GW/2,170,96,'#fff','center','bold','#28203c',5);}});
  await s.fadeIn(8);const M=['happy','angry','shock','sad',undefined],N=['Big smile','Tough face','Shocked face','Sad face','No face at all'];
  for(let n=0;n<4;n++){view.n=n;view.mood=undefined;const i=await s.choose(null,['Picture *one* of four. What face?','Picture *two*. What face?','Picture *three*. It feels a little crowded. What face?','*Last* one! What face?'][n],N);view.mood=M[i];
    for(view.cd=3;view.cd>0;view.cd--){s.sfx('tick');await s.wait(26);}view.cd=0;s.sfx('stamp');s.flash('#fff',16);q.push({n,mood:M[i],blink:i===4,bug:(n===1||v&&n===0)&&bug||null,man:v>=2?2:v===1?(n>=1?1:0):n===2?1:0});await s.wait(30);}
  await s.fadeOut(8);view.strip=1;await s.fadeIn(8);for(let i=0;i<44&&!fast();i++){view.strip++;await s.wait(1);}view.strip=60;
  await s.read(v===0?['Not bad! ...Wait. Look at picture *three*.','Who is *that?*']:v===1?['He is in *three* of them now.','He seems to be having a good time.']:['He is in *all four*. In the last one you barely fit.','It is a really nice picture of him.']);
  await s.fadeOut(8);st.close();await s.fadeIn(8);setFlag('fi_photos',v+1);
  if(!v){await s.read('You look behind the curtain. There is nobody there. The stool is warm.');await s.found('fi_booth');}else if(v===2)await s.read('You leave him one of the pictures. When you look back, it is gone.');}
const photoArt=q=>{if(q.c)return q.c;const c=q.c=makeCanvas(80,68),g=c.getContext('2d');g.fillStyle='#1c1828';g.fillRect(0,0,80,68);photo(g,2,4,q);return c;};
defFind('fi_booth',{map:'arcade',at:[22,8],name:'THE MAN IN PICTURE THREE',note:'You took four pictures in the photo booth at the arcade. There was a man in the third one. There was no man in the booth.',pic:()=>findArt.fi_boothpic||(findArt.fi_boothpic=(()=>{const c=makeCanvas(76,76),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,76,76);photo(g,0,8,{n:2,mood:'happy',man:1});g.fillStyle='#fff';g.fillRect(0,0,4,76);g.fillRect(72,0,4,76);return c;})())});

// ═════════════ 5. THE HAT CLUB ═════════════
// Neon Row, the alley next to the toaster shop. A cap does not count.
GEAR.hat.fi_napkin={name:'NAPKIN HAT'};Chars.looks.hat.fi_napkin={hat:'paper',hatC:'#f8f8f8',hatC2:'#e86878',hatC3:'#ffffff'};
defChar('fi_prez',{skin:'#f4c49c',hair:'#d8d8e4',hairStyle:'bob',hat:'feather',hatC:'#7a3cb0',hatC2:'#f8d048',hatC3:'#58d0b0',top:'robe',topC:'#8a3858',topC2:'#f8e8c8',beltC:'#f0c040',glasses:true});
defChar('fi_hat1',{skin:'#8a5a3c',hair:'#1c1824',hat:'captain',hatC:'#f8f8f8',hatC2:'#28406c',top:'coat',topC:'#28406c',topC2:'#f0c040',innerC:'#f8f8f8',bottomC:'#28304c',beard:true,beardC:'#f0f0f0'});
defChar('fi_hat2',{skin:'#f8d0a8',hair:'#c85838',hairStyle:'pigtails',build:'kid',hat:'mushroom',hatC:'#e04838',hatC2:'#f8f0e0',hatC3:'#ffffff',top:'dress',topC:'#f0c040',bottomC:'#f0c040'});
defChar('fi_hat3',{skin:'#e0a878',hair:'#4a3424',hat:'toque',hatC:'#ffffff',hatC2:'#e8e8f0',top:'suit',topC:'#383848',innerC:'#f8f8f8',bottomC:'#383848',mustache:true});
THEMES.fi_club=Object.assign({},THEMES.home,{wall:['#6a3c78','#4a2858'],ground:['wood','#a86848'],rug:'#c89838'});
const TOPHAT=(p,x,y,c='#302840',b='#e04858')=>{const r=ramp(c);p.rect(x-4,y,9,1,r[3]);p.rect(x-3,y-5,7,5,r[2]);p.rect(x-3,y-5,1,5,r[4]);p.rect(x-3,y-2,7,1,b);};
defObj('fi_hatdoor',{w:1,h:1,size:[20,32],light:{y:-24,r:34,c:'#ffd890',a:1},art(p,o){const r=ramp('#b84c60'),m=ramp('#8890a8');p.rect(1,4,18,27,'#3a3448');p.rect(1,4,18,1,'#6a6480');p.rect(3,6,14,25,r[2]);p.rect(3,6,1,25,r[4]);p.rect(16,6,1,25,r[1]);for(const x of[7,11])p.rect(x,7,1,24,r[1]);p.rect(3,20,14,1,r[1]);p.rect(5,11,10,4,o.open?'#100c18':m[1]);p.rect(5,11,10,1,m[3]);if(o.open){p.rect(7,12,2,2,'#fff');p.rect(11,12,2,2,'#fff');p.set(8,13,'#100c18');p.set(12,13,'#100c18');}p.set(14,23,'#f8d048');p.set(14,24,'#f8d048');p.rect(3,30,14,1,m[1]);
    p.rect(9,0,2,3,'#584860');p.rect(8,2,4,2,'#ffe8a0');p.outline();}});
defObj('fi_hatlamp',{w:1,h:1,size:[20,40],light:{y:-28,r:46,c:'#ffd888',a:.9},art(p){shadeAt(p,10,38,6,2);p.rect(9,18,2,18,'#a87848');p.rect(9,18,1,18,'#d8a868');p.rect(5,36,10,2,'#805030');p.poly([[4,20],[7,11],[14,11],[17,20]],'#f8e0a0');p.rect(4,19,13,1,'#d8a850');p.line(6,18,8,12,'#fff8d8');TOPHAT(p,10,10);p.outline();}});
defObj('fi_hatfish',{w:1,h:1,frames:4,fps:3,size:[20,36],art(p,o,s,f){const w=ramp('#8a5838');shadeAt(p,10,34,8,2);p.rect(3,22,14,3,w[3]);p.rect(3,22,14,1,w[4]);p.rect(4,25,2,9,w[2]);p.rect(14,25,2,9,w[1]);p.ell(10,15,7,6.5,'#a8dcf0');p.ell(10,16,6,5,'#68b8e0');p.rect(4,12,12,1,'#e8fbff');const x=[7,8,9,8][f];p.ell(x+1,16,2.4,1.6,'#f87830');p.poly([[x+3,16],[x+6,14],[x+6,18]],'#f8a048');p.set(x,16,'#201820');p.rect(x-1,13,4,1,'#302840');p.rect(x,11,2,2,'#302840');p.set(6,11,'#ffffff');p.set(5,13,'#ffffff');p.rect(6,8,8,1,'#d8f4ff');p.outline();}});
defObj('fi_hatplant',{w:1,h:1,size:[20,36],art(p){const g=ramp('#4ca058'),t=ramp('#c86848');shadeAt(p,10,34,7,2);p.rect(5,26,10,8,t[2]);p.rect(4,25,12,2,t[3]);p.rect(5,26,1,8,t[4]);p.rect(13,27,2,7,t[1]);p.rect(7,12,6,14,g[2]);p.rect(7,12,1,14,g[4]);p.rect(12,12,1,14,g[1]);p.rect(3,16,3,5,g[2]);p.rect(3,16,1,5,g[3]);p.rect(5,19,3,2,g[2]);p.rect(14,14,3,6,g[2]);p.rect(12,18,3,2,g[1]);for(const[x,y]of[[9,15],[10,19],[9,23],[4,18],[15,17]])p.set(x,y,'#f8f8d0');p.rect(5,11,10,1,'#d8b060');p.rect(7,8,6,3,'#f0d080');p.rect(7,10,6,1,'#d84848');p.outline();}});
defObj('fi_hatsign',{w:2,h:1,size:[34,26],art(p){const w=ramp('#a87040');p.rect(1,1,32,20,w[2]);p.rect(1,1,32,1,w[4]);p.rect(3,3,28,16,'#fbf0d0');for(let i=0;i<4;i++)p.rect(13,6+i*3,15-(i*5)%7,1,'#7a6048');TOPHAT(p,8,12,'#302840');p.rect(5,15,7,1,'#d84848');p.outline();}});
const isHat=()=>{const h=G.gear&&G.gear.hat;return !!h&&h!=='none'&&h!=='cap';};
extendMap('neonrow',{objects:[['fi_hatdoor',20,12,{label:'Knock',talk:s=>hatdoor(s)}]]});
async function hatdoor(s){
  const who='VOICE BEHIND THE DOOR',V={name:'A VOICE',pic:null},n=flag('fi_hatknock')||0;s.sfx('knock');await s.wait(30);const ob=World.objs.find(o=>o.type==='fi_hatdoor'),set=v=>{if(ob){ob.o.open=v;ob._ok=null;}};
  set(1);s.sfx('click');await s.read(n?'The little window slides open again. The same two eyes.':'A little window slides open. Two eyes look at the top of your head.');
  if(isHat()){await s.say(who,foundIt('fi_hats')?'Good to see you. *All* of you.':'...Very nice. Come in, come in. Watch your, uh. Watch your *head*.',V);set(0);s.sfx('door');await s.warp('fi_hatclub',6,8,'up','door');return;}
  const bare=!G.gear.hat||G.gear.hat==='none';setFlag('fi_hatknock',n+1);
  if(n<2){await s.say(who,bare?['There is *nothing* on it.','Good night.']:n?['Still a *cap*.','Good night.']:['That is a *cap*. A cap is half a hat.','Good night.'],V);set(0);s.sfx('click');await s.read('The window shuts.');return;}
  await s.say(who,['*Three* times! In this rain!','...Oh, all right. Wait there.'],V);s.sfx('rustle');await s.wait(40);await s.read('Two hands come out. They fold a napkin. They put it on your head.');await s.gear('hat','fi_napkin',true);await s.say(who,'*Now* we are talking. Come in.',V);set(0);s.sfx('door');await s.warp('fi_hatclub',6,8,'up','door');}
const hatty=(id,L)=>async s=>{const k='fi_h_'+id,n=flag(k)||0;setFlag(k,n+1);await s.say(id,L[n%L.length]);};
defMap('fi_hatclub',{
  name:'A ROOM WITH NO NAME',theme:'fi_club',music:'sneaking',light:'#ffdcb0',indoor:true,bg:'night',start:[6,8],startDir:'up',gates:{door:[6,8]},
  rows:['#############','#############','#___________#','#___________#','#___________#','#___ccccc___#','#___ccccc___#','#___________#','#___________#','######=######'],
  objects:[['fi_hatsign',5,1,{label:'Read',text:['*THE CLUB. RULES.*','1. Wear one.','2. *Never* talk about them.']}],['fi_hatlamp',1,2,{label:'Look',text:'Nice lamp. You say nothing about it.'}],['fi_hatfish',11,3,{label:'Look',text:'A goldfish. It has the best one in the room.'}],['fi_hatplant',11,7,{label:'Look',text:'A cactus. You look at the ceiling instead.'}],['fi_hatlamp',11,2,{}]],
  exits:[{x:6,y:9,to:'neonrow',at:[20,13],dir:'down'}],
  npcs:[
    {id:'fi_prez',sprite:'fi_prez',name:'THE PRESIDENT',x:6,y:3,dir:'down',talk:s=>prez(s)},
    {id:'fi_hat1',sprite:'fi_hat1',name:'MEMBER',x:3,y:4,dir:'right',talk:hatty('fi_hat1',[['Nice weather tonight. Good for the *head*.','The *heart!* I said good for the heart.'],'I have been coming here for *seventeen years*. My wife thinks I play cards.'])},
    {id:'fi_hat2',sprite:'fi_hat2',name:'YOUNGEST MEMBER',x:9,y:5,dir:'left',talk:hatty('fi_hat2',[['Do you want to know a secret?','...No. I *promised*.'],'I am going to be president when I am ten. I have the... I have the *talent* for it.'])},
    {id:'fi_hat3',sprite:'fi_hat3',name:'MEMBER',x:3,y:7,dir:'up',talk:hatty('fi_hat3',['A man came in last week and said, "Nice h-". We don\'t know what happened to him.',['I don\'t cook, by the way.','People ask me that a lot. I can\'t *think* why.']])},
  ],
});
async function prez(s){
  if(foundIt('fi_hats')){await s.say('fi_prez',['Good evening. Everybody looks *great* tonight.','That is all I am going to say.']);return;}
  await s.say('fi_prez','A new face. Welcome. Tell me, do you notice anything *special* about this room?');
  const i=await s.choose('fi_prez','Think carefully.',['Everybody is wearing a hat','The goldfish is wearing a hat','No. Nothing at all']);
  if(i<2){for(const e of['fi_hat1','fi_hat2','fi_hat3','fi_prez'])s.emote(e,'!',30);s.shake(3,14);await s.wait(34);await s.say('fi_prez',i?'You said the *WORD!* About the *FISH!*':'You said the *WORD!*');await s.say('fi_hat2','*GASP!*');s.sfx('door');await s.warp('neonrow',20,13,'down','door');s.sfx('thud');s.shake(2,8);await s.read(['You are outside. That was quick.','Maybe they will let you try again.']);return;}
  for(const e of['fi_hat1','fi_hat2','fi_hat3'])s.burst(e,'note',4);s.sfx('applause',{v:.6});await s.wait(30);await s.say('fi_prez',['*Excellent.* Neither do we.','You are one of us now. It costs nothing. We don\'t really *do* anything.']);s.heal();if(World.follower){s.burst('player','heart',6);}
  await s.read('Somebody brings your bugs a snack. They feel great.');await s.found('fi_hats');}
defFind('fi_hats',{map:'fi_hatclub',at:[6,3],name:'THE SECRET CLUB',note:'You joined a secret club on Neon Row. You promised not to tell anybody what it is about. (It is about hats.)',pic:findArt('fi_hatpic',38,38,p=>{p.rect(0,0,38,38,'#6a3c78');p.rect(0,28,38,10,'#a86848');p.ell(19,23,12,10,'#a8dcf0');p.ell(19,25,10,8,'#68b8e0');p.rect(9,18,20,1,'#e8fbff');p.ell(18,25,5,3.4,'#f87830');p.poly([[22,25],[28,21],[28,29]],'#f8a048');p.set(15,24,'#201820');p.rect(12,20,10,2,'#302840');p.rect(14,14,6,6,'#302840');p.rect(14,18,6,1,'#e04858');p.set(12,20,'#fff');p.rect(11,13,2,2,'#fff');}),
  tryIt:async go=>{G.gear.hat=go%2?'cap':'straw';for(let i=0;i<(go%2?3:1);i++)await useAt(20,13,'up');if(World.map.id==='fi_hatclub')await useAt(6,4,'up',[2]);}});

// ═════════════ 6. THE RED THREAD ═════════════
// It starts at a nail in a bench by the sea, goes down into the metro, and comes out on the other side.
GEAR.jacket.fi_sweater={name:'GRANDMA SWEATER'};Chars.looks.jacket.fi_sweater={top:'stripes',topC:'#c83848',topC2:'#f4e4c8'};
defChar('fi_ralph',{skin:'#f0bc94',hair:'#a86838',hairStyle:'side',top:'tank',topC:'#f0ece4',sleeveC:'#c83848',bottomC:'#6a5a78',glasses:true});
const threadOn=()=>!foundIt('fi_thread');
/** One stretch of it, wiggling from corner to corner. pts in pixels from the left bottom corner of the tile. */
defObj('fi_thread',{w:1,h:1,flat:true,solid:false,size:[16,16],draw(g,x,y,t,o){const P=o.o.pts;if(!o._px){o._px=[];let d=0;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,e]=P[i],n=Math.max(Math.abs(c-a),Math.abs(e-b)),h=Math.abs(c-a)>Math.abs(e-b);for(let k=0;k<n;k++){const u=k/n,w=Math.round(Math.sin(d*.09)*2.4+Math.sin(d*.031)*2);o._px.push([Math.round(a+(c-a)*u)+(h?0:w),Math.round(b+(e-b)*u)+(h?w:0)]);d++;}}}
    g.fillStyle='#5a182850';for(const[a,b]of o._px)g.fillRect(x+a,y+b+1,1,1);g.fillStyle='#e03048';for(const[a,b]of o._px)g.fillRect(x+a,y+b,1,1);g.fillStyle='#ff98a0';const k=Math.floor(t*.6)%260;for(let i=k;i<o._px.length;i+=260)for(let j=0;j<4&&i+j<o._px.length;j++)g.fillRect(x+o._px[i+j][0],y+o._px[i+j][1],1,1);}});
/** Cut a path of tiles into pieces no longer than nine tiles, so it is never dropped at the edge of the picture */
const thread=pts=>{const out=[];for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[c,d]=pts[i],n=Math.max(1,Math.ceil(Math.max(Math.abs(c-a),Math.abs(d-b))/8));for(let k=0;k<n;k++){const x0=a+(c-a)*k/n,y0=b+(d-b)*k/n,x1=a+(c-a)*(k+1)/n,y1=b+(d-b)*(k+1)/n,tx=Math.floor(Math.min(x0,x1)),ty=Math.floor(Math.min(y0,y1)),h=Math.max(1,Math.ceil(Math.max(y0,y1))-ty),q=(x,y)=>[(x-tx)*16,(y-ty-h)*16];out.push(['fi_thread',tx,ty,{w:Math.max(1,Math.ceil(Math.max(x0,x1))-tx),h,pts:[q(x0,y0),q(x1,y1)],if:threadOn}]);}}return out;};
defObj('fi_nail',{w:1,h:1,solid:false,size:[16,22],art(p){p.rect(11,3,4,2,'#d8dce8');p.rect(11,4,4,1,'#8890a8');p.rect(10,2,1,4,'#f8f8ff');p.curve(11,4,3,5,5,11,'#e03048');p.curve(5,11,9,16,12,10,'#e03048');p.curve(12,10,10,4,2,2,'#e03048');p.set(6,12,'#ff98a0');p.set(4,7,'#ff98a0');}});
extendMap('mushicity',{objects:[...thread([[17.7,61.9],[17.4,61.3],[22,61.2],[33.5,61.5],[42,61.4],[46.5,60.4],[46.6,55.2],[52,55.4],[55.4,52.4],[56.6,50.4],[56.6,49.2]]),
  ['fi_nail',17,62,{if:threadOn,label:'Look',text:['A nail sticks out of this bench. A *red thread* is caught on it.','The thread goes on down the street.']}]]});
extendMap('neonrow',{objects:thread([[3.6,14.2],[3.7,18.7],[14,18.5],[24,18.8],[33,18.4],[41.8,18.7],[42.4,20],[42.5,24.6],[44.6,26.6],[45.4,28.6],[45.5,30.3]]),
  npcs:[{id:'fi_ralph',sprite:'fi_ralph',name:'RALPH',x:45,y:30,dir:'left',move:'look',if:()=>!flag('fi_ralphgone'),talk:s=>ralph(s)}]});
async function ralph(s){
  if(foundIt('fi_thread')){await s.say('fi_ralph',['I called my grandmother. She is making me a new sweater.','She says to stay away from *benches*.']);return;}
  await s.say('fi_ralph',['Oof. Is it cold tonight, or is it me?','I have been walking since this morning. It was *warm* when I left the bench.']);
  const i=await s.choose('fi_ralph','And I keep feeling like somebody is pulling on me.',['Look down','Did you sit on a nail?','Nice sleeves']);
  await s.say('fi_ralph',i===2?'Thank you! They go with the rest of my...':i?'A nail? No. Well, there was a little *twang*.':'Down? Why would I...');
  s.emote('fi_ralph','!',36);await s.wait(40);s.sfx('fall',{v:.5});await s.say('fi_ralph',['...','Two sleeves. I have been walking around in *two sleeves*.']);
  await s.say('fi_ralph',['My grandmother made this sweater. It\'s fine. She always makes *two*.','One for me, and one for the person who has to tell me.'],{mood:'happy'});
  await s.gear('jacket','fi_sweater');await s.found('fi_thread');s.refresh();await s.read('He winds up the thread as fast as he can. It is gone before you can blink.');}
defFind('fi_thread',{map:'neonrow',at:[45,30],name:'THE END OF THE THREAD',note:'You followed a red thread from a bench by the ocean to the far end of Neon Row. At the end was Ralph. The thread was his sweater, and most of it was out on the street.',pic:findArt('fi_threadpic',38,38,p=>{const r=ramp('#d83848');p.rect(0,0,38,38,'#e8dcc0');for(let i=0;i<38;i+=6)p.rect(0,i,38,1,'#d8c8a4');p.ball(23,17,11,11,r);for(const[a,b,c,d,e,f]of[[13,14,22,6,33,13],[12,18,22,10,34,18],[13,22,22,15,33,22],[16,8,12,18,18,27],[22,6,17,18,24,28],[28,8,24,18,29,26]])p.curve(a,b,c,d,e,f,r[(a+b)%2?1:4]);p.curve(16,26,8,36,2,30,r[2]);p.curve(2,30,-2,24,6,22,r[2]);}),
  tryIt:async()=>{await useAt(44,30,'right');}});

// ═════════════ 7. READY OR NOT ═════════════
// Two old men and a game of hide and seek. One counts under the cherry tree, one stands in the coats at Mushi Store.
defChar('fi_walt',{skin:'#f0bc94',hair:'#e8e8f0',hairStyle:'balding',top:'sweater',topC:'#4878b8',bottomC:'#6a5a4a',build:'old',mustache:true,beardC:'#e8e8f0'});
defChar('fi_ed',{skin:'#8a5a3c',hair:'#e0e0e8',hairStyle:'short',top:'vest',topC:'#b85838',innerC:'#f0ece0',sleeveC:'#f0ece0',bottomC:'#4a5068',build:'old',glasses:true});
const GOAL=300,walked=()=>flag('fi_count0')===undefined||flag('fi_count0')===false||flag('fi_count0')===null?-1:G.stats.steps-flag('fi_count0');
const hs=()=>flag('fi_count2')?2:flag('fi_count1')?1:0;   // 0 Walt counts · 1 Walt looks for Ed in the store · 2 Ed counts, Walt hides
const DIG=[[7,5,5,5,7],[2,6,2,2,7],[7,1,7,4,7],[7,1,7,1,7],[5,5,7,1,1],[7,4,7,1,7],[7,4,7,5,7],[7,1,1,1,1],[7,5,7,5,7],[7,5,7,1,7]];
/** A small speech bubble with a number in it, over the head of whoever is counting */
const bubble=(g,cx,y,str)=>{const w=[...str].reduce((a,c)=>a+(c===','?2:4),-1)+6,x=Math.round(cx-w/2);R(g,x,y,w,11,'#2c3048');R(g,x-1,y+1,w+2,9,'#2c3048');R(g,x,y+1,w,9,'#fffdf4');R(g,cx-1,y+10,3,1,'#fffdf4');R(g,cx-1,y+11,3,1,'#2c3048');R(g,cx,y+11,1,1,'#fffdf4');g.fillStyle='#2c3048';let u=x+3;for(const c of str){if(c===','){g.fillRect(u,y+7,1,2);u+=2;continue;}const d=DIG[+c];for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(d[j]>>(2-i)&1)g.fillRect(u+i,y+3+j,1,1);u+=4;}};
defObj('fi_counting',{w:1,h:1,solid:false,size:[8,8],z:40,draw(g,x,y,t){const p=World.player;if(Math.abs(p.x*16-x)>150||Math.abs(p.y*16-y)>130||Script.running)return;const n=hs()===2?1+Math.floor(t/60)%600:Math.min(999998,999694+Math.max(0,walked()));bubble(g,x+8,y-38-(Math.floor(t/30)%2),n.toLocaleString('en-US'));}});
defObj('fi_shoes',{w:1,h:1,flat:true,solid:false,size:[16,16],art(p,o){const s=ramp(o.c||'#8a5030');for(const x of[0,6]){p.rect(x+1,2,3,6,o.leg||'#6a5a4a');p.rect(x,7,5,5,s[2]);p.rect(x,7,5,1,s[3]);p.rect(x,11,5,2,s[1]);p.set(x+1,8,s[4]);}p.outline();}});
defObj('fi_coats',{w:2,h:1,size:[38,46],frames:2,fps:1,art(p,o,s,f){const g=ramp('#d8b060');shadeAt(p,19,43,17,2);p.rect(2,6,2,37,g[2]);p.rect(2,6,1,37,g[4]);p.rect(34,6,2,37,g[2]);p.rect(1,5,36,2,g[3]);p.rect(1,5,36,1,g[4]);p.rect(0,42,6,2,g[1]);p.rect(32,42,6,2,g[1]);
    if(o.shoes){for(const x of[14,20]){p.rect(x+1,30,3,8,'#e8e8f4');p.rect(x+1,33,3,1,'#e05848');p.rect(x,38,6,4,'#8a4c2c');p.rect(x,38,6,1,'#d09860');p.rect(x,41,6,1,'#3c2018');}}
    ['#b89060','#5878a8','#98485c','#587858','#c8a878','#685880'].forEach((c,i)=>{const r=ramp(c),x=4+i*5,h=23+(i*5)%4,w=f&&o.shoes&&(i===2||i===3)?1:0;p.rect(x+2,5,1,3,'#808898');p.poly([[x-1+w,11],[x+2,7],[x+4,7],[x+7+w,11],[x+7+w,7+h],[x-1+w,7+h]],r[2]);p.rect(x-1+w,11,1,h-4,r[3]);p.rect(x+6+w,11,1,h-4,r[1]);p.rect(x+3,9,1,h-3,r[1]);p.set(x+4,15,'#f0e0b0');p.set(x+4,20,'#f0e0b0');p.rect(x-1+w,6+h,8,1,r[0]);});p.outline();}});
extendMap('mushicity',{
  npcs:[{id:'fi_walt',sprite:'fi_walt',name:'WALT',x:13,y:44,dir:'up',noturn:true,if:()=>hs()===0,talk:s=>walt(s)},{id:'fi_ed2',sprite:'fi_ed',name:'ED',x:13,y:44,dir:'up',noturn:true,if:()=>hs()===2,talk:async s=>{await s.say('fi_ed2',[['It\'s my turn to count now. Walt said a million. I said, let\'s do *six hundred*, Walt.'],['Don\'t tell me where Walt is.','...Is it a good spot?'],['Forty-two. No. Forty-one. You made me lose my place.']][rint(0,2)]);}}],
  objects:[['fi_counting',13,44,{if:()=>hs()!==1}],['fi_shoes',14,43,{if:()=>hs()===2,c:'#8a5030',talk:async s=>{await s.read('Two shoes stick out from behind the tree. Walt is hiding on the *other side* of it.');await s.say('WALT','Shhh!',{pic:'fi_walt'});}}]]});
async function walt(s){
  const w=walked();
  if(w<0){await s.say('fi_walt','999,694... 999,695... 999,696...');const i=await s.choose('fi_walt','999,697... Yes? What? I am *busy*.',['What are you counting?','8! 41! 7! 300!'],{});
    if(i){await s.say('fi_walt',['8... 41... *NO!* Stop that!','...999,698.']);}
    await s.say('fi_walt',['We are playing hide and seek. Ed said count to a *million*, no peeking.','I was nine years old. 999,699...']);setFlag('fi_count0',G.stats.steps);return;}
  if(w<GOAL){await s.say('fi_walt',[`${(999694+w).toLocaleString('en-US')}... Not yet! Go for a walk!`,'I am so close. My *feet* hurt.']);return;}
  await s.say('fi_walt','999,998... 999,999...');s.jump('fi_walt',3);await s.say('fi_walt',['*ONE MILLION!*','*READY OR NOT, HERE I COME!*'],{mood:'happy'});setFlag('fi_count1');s.sfx('whistle');const e=World.ent('fi_walt');e.noturn=false;await s.say('fi_walt','Ed said he was going to look at coats. That was a *clue!*',{mood:'happy'});await s.walk('fi_walt','d1 r4',{speed:9,ghost:true});s.despawn('fi_walt');s.refresh();}
extendMap('mushistore2',{
  objects:[['fi_coats',1,2,{seed:0,shoes:1,if:()=>hs()<2,label:'Look',talk:s=>coats(s)}],['fi_coats',1,2,{seed:0,if:()=>hs()===2,text:'Winter coats. There is a sandwich in one of the pockets. It is very old.'}]],
  npcs:[{id:'fi_walt2',sprite:'fi_walt',name:'WALT',x:3,y:6,dir:'down',move:'look',if:()=>hs()===1,talk:async s=>{await s.say('fi_walt2',['Ed is not behind the hats. He is not in the elevator.','He is *very* good at this.']);if(await s.choose('fi_walt2','You haven\'t seen him, have you?',['Point at the shoes','Say nothing'],{cancel:1})){await s.say('fi_walt2','No, you are right. No hints.');return;}await reunion(s);}}]});
async function coats(s){
  if(hs()===1){if(await s.choose('THE COATS','Walt is *right there*, isn\'t he? Don\'t look at me. Look at the hats.',['Keep quiet','Cough loudly'],{pic:null})===0)return;s.sfx('chatter');await s.wait(20);await reunion(s);return;}
  await s.read('Winter coats. There are shoes under them. There are *feet* in the shoes.');
  if(await s.choose(null,'What do you do?',['Say hello','Leave the feet alone'],{cancel:1}))return;
  await s.say('THE COATS',flag('fi_coated')?'Walt is still counting? Good. Good. ...Do you have any *cheese?*':['Shhh! Is he coming? Is he still *counting?*','I was going to pick a better place. But it was so warm in the coats.'],{pic:null});setFlag('fi_coated');}
async function reunion(s){
  await s.walk('fi_walt2',[3,4]);await s.walk('fi_walt2',[2,3],{face:'up'});await s.wait(20);s.emote('fi_walt2','!',30);await s.wait(34);await s.say('fi_walt2',['...Those are *Ed\'s* shoes.','*FOUND YOU!*'],{mood:'happy'});s.sfx('rustle');s.shake(2,12);
  const rack=World.objs.find(o=>o.type==='fi_coats');if(rack){rack.o.shoes=0;rack._ok=null;}s.spawn({id:'fi_ed3',sprite:'fi_ed',name:'ED',x:1,y:3,dir:'right',talk:null});s.jump('fi_ed3',3);await s.wait(24);await s.say('fi_ed3',['*AAH!* Oh, you are good. You are *good*, Walt.','What took you so long?'],{name:'ED'});await s.say('fi_walt2','You said a *million*, Ed.');s.burst('fi_ed3','heart',5);s.burst('fi_walt2','heart',5);s.sfx('heart');await s.wait(40);
  await s.say('fi_ed3',['I had a very nice time. The night guard brings me soup.','...My turn to count!'],{mood:'happy',name:'ED'});await s.found('fi_count');setFlag('fi_count2');await s.all(s.walk('fi_walt2',[3,4]),s.walk('fi_ed3',[3,3]));await s.fadeOut(12);s.despawn('fi_ed3');s.despawn('fi_walt2');s.refresh();await s.fadeIn(12);await s.read('They go out together, both talking at the same time.');}
defFind('fi_count',{map:'mushistore2',at:[2,2],name:'READY OR NOT',note:'You helped Walt find Ed. Ed was in the winter coats at Mushi Store. They started that game of hide and seek when they were nine.',pic:findArt('fi_countpic',38,38,p=>{p.rect(0,0,38,38,'#e8d8c0');p.rect(0,30,38,8,'#c8a880');p.rect(0,3,38,2,'#d8b060');['#b89060','#5878a8','#98485c','#587858','#685880'].forEach((c,i)=>{const r=ramp(c),x=1+i*7;p.poly([[x,9],[x+3,4],[x+5,4],[x+8,9],[x+8,27],[x,27]],r[2]);p.rect(x,9,1,18,r[3]);p.rect(x+7,9,1,18,r[1]);p.set(x+4,13,'#f0e0b0');p.set(x+4,18,'#f0e0b0');});for(const x of[12,20]){p.rect(x+1,27,4,4,'#4a5068');p.rect(x,31,7,4,'#7a4428');p.rect(x,31,7,1,'#b87848');}}),
  tryIt:async go=>{World.load('mushicity',13,45,'up');await useAt(13,45,'up',[go%2]);G.stats.steps+=GOAL+1;await useAt(13,45,'up');World.load('mushistore2',2,3,'up');if(go%2)await useAt(2,3,'up',[1]);else{const e=World.ent('fi_walt2');await useAt(e.x,e.y+1,'up',[0]);}}});

/** Watches for A, B or a tap while something long plays: h.yes turns true. The first half second doesn't count, so tapping through talk skips nothing. Stop it with h.stop=true */
const hurry=()=>{const h={yes:false,stop:false,n:0,again(){h.yes=false;h.n=0;}},look=()=>{if(h.stop)return;if(++h.n>30&&!Dialog.active&&(Input.pressed('a')||Input.pressed('b')||Input.tap))h.yes=true;Script.waits.push({n:1,res:look});};look();return h;};
// ═════════════ 8. UNDER THE PIER ═════════════
// Bubbles come up next to the big pier. Look down for a while and something goes by. It takes a long time to go by.
defObj('fi_bubbles',{w:1,h:1,flat:true,solid:false,size:[16,16],draw(g,x,y,t){for(let i=0;i<6;i++){const k=((t+i*37)%150)/150,r=1+(i%3),bx=x+3+hash2(i,4)*11+Math.sin(k*9+i)*1.5,by=y-2-k*13;if(k>.94){g.fillStyle='#e8fbffc0';g.fillRect(Math.round(bx-r-1),Math.round(by),1,1);g.fillRect(Math.round(bx+r+1),Math.round(by),1,1);g.fillRect(Math.round(bx),Math.round(by-r-1),1,1);continue;}pxDisc(g,bx,by,r,'#a8e4ff90');g.fillStyle='#ffffff';g.fillRect(Math.round(bx-r+1),Math.round(by-r+1),1,1);}
    const k=(t%110)/110;g.fillStyle='#d8f4ff';g.globalAlpha=(1-k)*.7;for(let a=0;a<16;a++)g.fillRect(Math.round(x+8+Math.cos(a/16*6.283)*(3+k*8)),Math.round(y-7+Math.sin(a/16*6.283)*(1.5+k*4)),1,1);g.globalAlpha=1;}});
const WH={on:0,x:0,eye:0,look:0};
/** 236×84, swimming to the left, seen from above: only what the water lets through. With barnacles, and one lit window. */
const whaleArt=findArt('fi_whale',236,84,p=>{const B=['#123a6c','#184a80','#205c94','#2c70a8','#3c86bc'];
  p.gpoly([[150,40],[196,30],[214,12],[232,4],[228,26],[218,40],[230,56],[234,76],[214,68],[196,50],[150,46]],B,{from:[150,0],to:[200,84],dither:.6});
  p.ball(84,42,82,32,B,{dither:.7,amb:.1});p.ball(140,42,56,20,B,{dither:.7,amb:.05});
  p.gpoly([[70,66],[96,68],[128,82],[96,80]],B,{from:[70,60],to:[120,84]});p.gpoly([[70,18],[96,16],[128,2],[96,4]],B,{from:[70,0],to:[120,20]});
  p.clip();for(let i=0;i<7;i++)p.curve(6+i*5,58+i*1.6,44+i*4,66+i,84+i*5,60+i*2,B[1]);p.curve(4,46,28,58,58,50,B[0]);p.curve(5,47,28,59,58,51,B[4]);
  for(let i=0;i<46;i++){const x=20+hash2(i,2)*150,y=18+hash2(2,i)*44;p.set(x,y,i%3?'#6ca8d0':'#a8d4e8');if(i%5===0){p.set(x+1,y,'#6ca8d0');p.set(x,y+1,B[1]);}}
  for(const[x,y]of[[112,26],[118,24],[116,30],[124,28],[60,24],[66,22]]){p.ell(x,y,2,1.6,'#9cc4d0');p.set(x,y,B[0]);}p.unclip();
  // a small hut on its back, the size of a shoebox from up here
  p.rect(92,34,18,14,'#7a5848');p.rect(92,34,18,1,'#b08868');p.rect(92,47,18,1,'#4a3430');p.poly([[89,35],[101,25],[113,35]],'#a04850');p.line(89,35,101,25,'#d87870');p.rect(106,24,3,6,'#6a5048');p.rect(96,38,6,6,'#ffe080');p.rect(96,38,6,1,'#fff8d0');p.rect(99,38,1,6,'#a07040');p.rect(104,39,4,9,'#4a3430');p.set(107,43,'#f8d048');});
defObj('fi_whale',{w:46,h:6,flat:true,solid:false,size:[16,16],draw(g,x,y,t){if(!WH.on)return;const wx=WH.x,wy=1024+8+Math.sin(t*.03)*2;g.save();g.beginPath();g.rect(400,1026,760,96);g.rect(48*16,1026,5*16,40);g.rect(46*16,1066,9*16,42);g.clip('evenodd');
    g.globalAlpha=.55;g.fillStyle='#0c2c58';g.beginPath();g.ellipse(wx+100,wy+52,104,32,0,0,7);g.fill();g.globalAlpha=.9;g.drawImage(whaleArt(),Math.round(wx),Math.round(wy));g.globalAlpha=1;
    // the eye
    const ex=Math.round(wx+34),ey=Math.round(wy+36),o=WH.eye;if(o<=.05){g.fillStyle='#0e2c54';for(let i=-7;i<=7;i++)g.fillRect(ex+i,ey+Math.round(2.6-i*i*.05),1,2);}else{pxDisc(g,ex,ey,8,'#123a6c');const h=Math.max(1,Math.round(7*o));g.fillStyle='#f8d868';for(let j=-h;j<=h;j++){const w=Math.round(Math.sqrt(Math.max(0,49-(j/o)*(j/o))));g.fillRect(ex-w,ey+j,w*2+1,1);}const q=Math.round(WH.look*2);g.fillStyle='#142038';g.fillRect(ex-1+q,ey-Math.min(h,5),3,Math.min(h,5)*2+1);g.fillStyle='#ffffff';g.fillRect(ex-3+q,ey-Math.min(h,4),2,2);}
    // light on the water over it
    g.fillStyle='#a8e4ff50';for(let i=0;i<26;i++){const lx=wx+10+hash2(i,7)*200,ly=wy+4+hash2(7,i)*72,w=6+Math.sin(t*.05+i)*5;g.fillRect(Math.round(lx),Math.round(ly),Math.max(1,Math.round(w)),1);}
    if((t>>3)%2)for(let i=0;i<3;i++)pxDisc(g,wx+107+Math.sin(t*.06+i)*3,wy+20-((t*.3+i*9)%26),1+(i%2),'#e8fbff80');
    g.restore();}});
extendMap('mushicity',{objects:[['fi_bubbles',53,64,{label:'Look',talk:s=>under(s)}],['fi_whale',30,64,{}]]});
async function under(s){
  const again=foundIt('fi_whale');await s.read(again?'Bubbles. Slow ones.':'Bubbles. Slow ones. They come from a long way down.');
  if(await s.choose(null,again?'Keep looking anyway?':'Keep looking?',['Keep looking','Go on with your day'],{cancel:1}))return;
  s.bars(true);s.music(null);const hu=hurry();await s.pan(57,65,60);Object.assign(WH,{on:1,x:1060,eye:0,look:0});s.sfx('rumble',{v:.5});if(fast()){WH.x=880;WH.eye=1;}
  else{for(let i=0;i<300&&!hu.yes;i++){WH.x-=.62;if(i===120)s.shake(1,60);if(i%80===40)s.sfx('bubble',{v:.5,r:.6});await s.wait(1);}WH.x=874;hu.again();
    for(let i=0;i<24;i++){WH.eye=i/24;await s.wait(1);}WH.eye=1;for(let i=0;i<40&&!hu.yes;i++)await s.wait(1);for(const v of[1,-1,0])for(let i=0;i<38&&!hu.yes;i++){if(i<14)WH.look+=(v-WH.look)*.3;await s.wait(1);}WH.look=0;}
  if(!again)await s.read('It opens one eye. The eye is as big as a *door*. It looks at you.');
  hu.again();if(!fast()){for(const v of[.05,1,.05,1]){const a=WH.eye;for(let i=1;i<=7;i++){WH.eye=a+(v-a)*i/7;await s.wait(1);}await s.wait(8);}}
  if(!again)await s.read('It blinks two times. You blink two times.');
  hu.again();if(!fast()){for(let i=0;i<24;i++){WH.eye=1-i/24;await s.wait(1);}s.pan(43,65,330);for(let i=0;i<520&&!hu.yes;i++){WH.x-=.62+Math.min(.7,i*.008);if(i===200)s.sfx('hum',{v:.4});await s.wait(1);if(WH.x<420)break;}}
  hu.stop=true;WH.on=0;s.bars(false);await s.camBack(40);s.mapMusic();
  if(!again){await s.read(['There was a little house on its back. The light was *on*.','You decide not to go swimming today.']);await s.found('fi_whale');}}
defFind('fi_whale',{map:'mushicity',at:[52,64],name:'SOMETHING UNDER THE PIER',note:'A whale went by under the big pier. It took a whole minute. There was a house on its back, and somebody was home.',pic:findArt('fi_whalepic',38,38,p=>{p.rect(0,0,38,38,'#3c8cd0');const B=['#123a6c','#184a80','#205c94','#2c70a8','#3c86bc'];p.ball(17,21,19,13,B,{dither:.6});p.ell(9,21,5,5,'#123a6c');p.ell(9,21,4,4,'#f8d868');p.rect(8,18,2,7,'#142038');p.set(7,19,'#fff');p.rect(20,10,10,8,'#7a5848');p.poly([[18,11],[25,4],[32,11]],'#a04850');p.rect(22,12,3,4,'#ffe080');p.rect(27,12,2,6,'#4a3430');for(let i=0;i<9;i++)p.rect(hash2(i,1)*32,2+i*4,5,1,'#a8e4ff80');}),
  tryIt:async()=>{await useAt(52,64,'right',[0]);}});

// ═════════════ 9. A VERY SMALL ELEVATOR ═════════════
// Mushi Store, ground floor, in the back wall at the height of your ankle. It is rush hour.
defObj('fi_lift',{w:1,h:1,size:[16,20],draw(g,x,y,t,o){const k=o.o.st&&o.o.st.open||0,w=Math.round(4*(1-k)),fl=Math.floor(t/50)%4+1;g.drawImage(LIFT(),x,y-19);R(g,x+4,y-11,8,10,k>0?'#ffe8a8':'#38405c');if(k>0)R(g,x+4,y-2,8,1,'#c89858');R(g,x+4,y-11,w,10,'#a8b4c8');R(g,x+4,y-11,1,10,'#dce4f0');R(g,x+12-w,y-11,w,10,'#98a4bc');if(w>1){R(g,x+3+w,y-11,1,10,'#58647c');}R(g,x+5,y-16,6,3,'#201828');R(g,x+7+((fl>>1)&1),y-15,1,1,'#ff6858');R(g,x+6+(fl%4),y-15,1,1,'#ff6858');if(flag('fi_liftrides')>3&&!k){R(g,x+3,y-9,10,5,'#fff8e0');R(g,x+4,y-8,8,1,'#c04838');R(g,x+5,y-6,6,1,'#c04838');}}});
const LIFT=findArt('fi_liftart',16,20,p=>{const r=ramp('#c8d0e0');p.rect(1,1,14,18,r[2]);p.rect(1,1,14,1,r[4]);p.rect(1,1,1,18,r[3]);p.rect(14,2,1,17,r[1]);p.rect(13,9,1,2,'#f8d048');p.outline();});
const RIDERS=[[['silverfish'],'A *silverfish* gets out. It looks up at you for a long time. Then it goes to work.'],[['cricket','cricket','cricket'],'Three *crickets* get out. They wait for the slow one.'],[['cockroach'],'A *cockroach* holds the door for you. You don\'t fit. You both knew that. It was still nice of him.']];
extendMap('mushistore',{objects:[['fi_lift',12,1,{solid:false,label:'Press',talk:async(s,o)=>{
  const n=flag('fi_liftrides')||0,ob=World.objs.find(q=>q.type==='fi_lift'),st=ob.o.st={open:0},door=async v=>{const a=st.open;for(let i=1;i<=12&&!fast();i++){st.open=a+(v-a)*i/12;await s.wait(1);}st.open=v;};
  if(!n){await s.read('A tiny elevator, down by the floor. There is a tiny button.');if(await s.choose(null,'You have a very big finger.',['Press it gently','Better not'],{cancel:1}))return;}
  s.sfx('click');await s.wait(n>3?20:50);
  if(n>3){await s.read(['Nothing happens. A tiny sign says *OUT OF ORDER. USE THE STAIRS.*','You can hear a lot of tiny feet going up a lot of tiny stairs.']);return;}
  if(World.player.y<3)await s.walk('player','d1',{speed:14});World.player.dir='up';s.sfx('ding',{r:1.8,v:.7});await door(1);setFlag('fi_liftrides',n+1);
  if(n<3){const[ids,line]=RIDERS[n],who=ids.map((b,i)=>'fi_rider'+i);const go=async i=>{await s.wait(i*34+(i===2?40:0));s.spawn({id:who[i],bugSprite:ids[i],x:12,y:2,dir:'down',solid:false,speed:12});await s.wait(16);if(!i)await s.wait(n===2?50:40);await s.walk(who[i],'l2 d3 l1',{speed:13+(i===2?8:0),ghost:true});s.despawn(who[i]);};
    const all=Promise.all(ids.map((_,i)=>go(i)));await s.wait(60);if(n===2)s.emote('fi_rider0','...',50);await all;await s.wait(6);await door(0);await s.read(line);if(!n)await s.found('fi_lift');}
  else{await s.wait(40);await s.read(['Nobody is in it. Every single button is lit up. *All forty*.','Somebody is having a wonderful day.']);await door(0);s.sfx('powerdown',{v:.5,r:1.6});}}}]]});
defFind('fi_lift',{map:'mushistore',at:[12,1],name:'RUSH HOUR',note:'There is an elevator for bugs in the wall at Mushi Store. A silverfish got out and went to work.',pic:findArt('fi_liftpic',38,38,p=>{p.rect(0,0,38,38,'#c8d8e8');p.rect(0,32,38,6,'#b8d8c0');const r=ramp('#c8d0e0');p.rect(5,3,28,30,r[1]);p.rect(6,3,26,29,r[3]);p.rect(9,10,20,22,'#ffe8a8');p.rect(9,10,5,22,'#a8b4c8');p.rect(24,10,5,22,'#98a4bc');p.rect(13,10,1,22,'#58647c');p.rect(24,10,1,22,'#58647c');p.rect(13,4,12,5,'#201828');p.rect(18,5,1,3,'#ff6858');p.set(17,6,'#ff6858');const c=BugArt.mini('silverfish','left',0),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=(y*16+x)*4;if(d[i+3]>200)p.set(11+x,18+y,rgbHex(d[i],d[i+1],d[i+2]));}}),
  tryIt:async()=>{await useAt(12,2,'up',[0]);}});

// ═════════════ 10. THE GOLDEN STATUE ═════════════
// The square, left of the fountain. It never moves, except when you walk past. Can you make it laugh?
const GOLD={skin:'#e8b83c',hair:'#c89028',hairStyle:'short',top:'suit',topC:'#e0a82c',topC2:'#f8d868',innerC:'#f8e088',bottomC:'#d09828',shoes:'#a87018',mustache:true,beardC:'#c08820'};
defChar('fi_gold',Object.assign({hat:'brim',hatC:'#f0c848',hatC2:'#b07818'},GOLD));defChar('fi_gold2',GOLD);
GEAR.hat.fi_goldhat={name:'GOLDEN HAT'};Chars.looks.hat.fi_goldhat={hat:'brim',hatC:'#f0c030',hatC2:'#a86c18'};
const statueId=()=>flag('fi_laughed')?'fi_gold2':'fi_gold';
const BOX=findArt('fi_goldbox',22,18,p=>{const r=ramp('#8890a8');shadeAt(p,11,16,10,2);p.rect(2,4,18,12,r[2]);p.rect(1,2,20,3,r[3]);p.rect(1,2,20,1,r[4]);p.rect(2,5,18,1,r[0]);p.rect(18,5,2,11,r[1]);p.rect(1,14,20,2,r[1]);p.rect(6,8,10,4,'#d8b048');p.rect(6,8,10,1,'#f8e088');for(const x of[7,10,13])p.rect(x,10,2,1,'#6a4c10');p.outline();});
defObj('fi_statue',{w:1,h:1,size:[22,40],draw(g,x,y,t,o){const p=World.player,dx=p.x-o.x,dy=p.y-o.y,near=Math.abs(dx)+Math.abs(dy);
    // it only turns its head while you are on the move
    if(p.moving&&near>1)o._d=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):'down';if(near<=1)o._d='down';
    g.drawImage(BOX(),x-3,y-17);Chars.draw(g,statueId(),x+8,y-13,o._d||'down',0,{});
    const k=t%120;if(k<16){const sx=x+3+(Math.floor(t/120)*5)%11,sy=y-34+(Math.floor(t/120)*7)%16,l=k<8?k>>1:(15-k)>>1;R(g,sx-l,sy,l*2+1,1,'#fffbe0');R(g,sx,sy-l,1,l*2+1,'#fffbe0');}}});
extendMap('mushicity',{objects:[['fi_statue',45,50,{if:()=>!lateNight(),label:'Look',talk:s=>statue(s)}]]});
const FEATHER=findArt('fi_feather',40,14,p=>{const r=ramp('#e8ecf8');p.poly([[12,7],[20,2],[34,2],[39,6],[33,11],[20,12]],r[3]);p.poly([[12,7],[20,8],[38,6],[33,11],[20,12]],r[2]);for(let i=0;i<6;i++){p.line(18+i*3,7,21+i*3,3,r[1]);p.line(18+i*3,8,21+i*3,11,r[1]);}p.line(1,8,36,6,'#c8a878');p.outline();});
async function statue(s){
  if(flag('fi_laughed')){await s.read('The golden statue does not move. Then its *shoulders* start to shake.');await s.say('STATUE',pick([['Go away. *Hee.* I am working.'],['...*A pigeon.* On my *HEAD.*'],['Don\'t look at me. If you look at me, I\'ll think about your silly *walk.*']]),{pic:'fi_gold2',mood:'happy'});return;}
  if(!flag('fi_statue')){await s.read(['A golden statue. The sign says *REAL STATUE*.','You could swear it was looking the other way before.']);setFlag('fi_statue');}
  const i0=await s.choose(null,'It does not move at all.',['Try to make it laugh','Put a coin on the box','Leave it'],{cancel:2});if(i0===2)return;
  if(i0===1){if(G.money<1){await s.read('You have no coins. The statue looks sad. No, it doesn\'t. It\'s a statue.');return;}G.money--;s.sfx('coin');await s.wait(40);await s.read(['Nothing happens.','You look down to tie your shoe. When you look up, the coin is *gone*.']);return;}
  await s.fadeOut(8);const v={t:0,l:0,walk:0,fea:0,pig:0,ha:0,talk:0};
  const st=stage({update(){v.t++;for(const k of['walk','fea','pig','ha'])if(v[k])v[k]++;},
    draw(g,t){for(let y=0;y<216;y+=4){g.fillStyle=mixHex('#78b8f0','#d8f0ff',y/216);g.fillRect(0,y,240,4);}for(const[a,b,w,c]of[[0,60,40,'#a8a4c8'],[44,84,30,'#b8b4d4'],[176,70,34,'#a8a4c8'],[212,46,28,'#b8b4d4']]){R(g,a,b,w,170,c);for(let y=b+6;y<200;y+=12)for(let x=a+4;x<a+w-6;x+=9)R(g,x,y,5,6,'#d8e4f4');}},
    over(){const jit=v.ha?Math.round(Math.sin(v.ha*.9)*8):v.l&&v.t%70<8+v.l*9?Math.round(Math.sin(v.t*1.4)*v.l*1.6):0,hop=v.ha?Math.round(Math.abs(Math.sin(v.ha*.32))*14):0,x=88+(v.ha?0:jit),y=(v.ha?12:26)+(v.ha?hop:0),mood=v.ha?'happy':v.l>2?'shock':v.l>1?'worried':undefined,im=cutout('fi_gold',{mood,talk:v.ha?(v.ha>>2)&1:0});
      X.save();if(v.ha){X.translate(240,330);X.rotate(Math.sin(v.ha*.45)*.06);X.translate(-240,-330);}X.drawImage(im,x,y,304,304);X.restore();
      X.fillStyle='#70788c';X.fillRect(56,328,368,104);X.fillStyle='#c8d0e0';X.fillRect(48,322,384,8);X.fillStyle='#9aa2b8';X.fillRect(48,330,384,8);X.fillStyle='#4c5468';X.fillRect(56,338,368,4);X.fillStyle='#5c6478';X.fillRect(404,342,20,90);X.fillStyle='#d8b048';X.fillRect(168,352,144,30);X.fillStyle='#f8e088';X.fillRect(168,352,144,4);X.fillStyle='#8a6418';X.fillRect(168,378,144,4);T('REAL STATUE',240,374,16,'#5c3c0c','center','bold');
      const spark=(a,b,k)=>{const l=Math.max(0,8-Math.abs(k-8))*2;X.fillStyle='#fffbe0';X.fillRect(a-l,b,l*2+4,4);X.fillRect(a,b-l,4,l*2+4);};spark(170,96,v.t%90);spark(300,250,(v.t+45)%100);
      // a tear, from holding it in
      if(v.l>2&&!v.ha){const q=(v.t%80)/80;X.fillStyle='#58b8f0';X.fillRect(x+92,y+130+q*70,10,12);X.fillRect(x+95,y+123+q*70,4,8);X.fillStyle='#d8f4ff';X.fillRect(x+94,y+133+q*70,3,4);}
      if(v.ha)for(let i=0;i<8;i++){const q=((v.ha+i*9)%50)/50,a=i*Math.PI/4+.3;T('HA',240+Math.cos(a)*(110+q*110),170+Math.sin(a)*(80+q*90),18+q*14,['#e84858','#f8a030','#4898e0','#58b058'][i%4],'center','bold');}
      if(v.pig){const k=clamp(v.pig/40,0,1);X.drawImage(pigeonArt(),x+110+(v.ha?Math.round(Math.sin(v.ha*.5)*6):0),lerp(-80,y-34,ease.out(k))-(v.ha?hop*.6:v.pig>90&&v.pig<100?5:0),72,64);}
      if(v.fea){const k=clamp(v.fea/30,0,1),w=v.fea>30?Math.sin(v.fea*.45)*9:0;X.drawImage(FEATHER(),lerp(GW+20,x+158,ease.out(k))+w,y+150+Math.cos(v.fea*.45)*4,120,42);}
      // the walk
      if(v.walk){const q=v.walk*2.1,px=-30+q,m=Math.floor(q/60)%4,flip=m===1;X.save();X.translate(px,424);X.rotate(Math.sin(v.walk*.28)*.22);X.scale(4,4*(1+Math.sin(v.walk*.28)*.12));Chars.draw(X,World.player.sprite,0,m===2?-Math.abs(Math.sin(v.walk*.2))*12:0,['right','up','right','down'][m],1+((v.walk>>2)%3),{t:v.walk});X.restore();}}});
  await s.fadeIn(8);const L=[['Tell it a joke','joke'],['Do a silly walk','walk'],['Tickle its nose','fea']];
  while(L.length){const i=await s.choose(null,['Not one hair moves.','One corner of its mouth went up. You *saw* it.','It is not breathing. It is trying *so hard* not to laugh.'][3-L.length],L.map(q=>q[0])),[,k]=L.splice(Math.max(0,i),1)[0];
    if(k==='joke'){await s.read(['You tell it a knock-knock joke. The statue won\'t help, so you do both parts.','"Knock knock." "Who\'s there?" "*Statue.*" "Statue who?"','"*Statue, Dave?*" It only works if you say it out loud. "*Is that you, Dave?*"']);s.sfx('squeak',{v:.5});}
    else if(k==='walk'){v.walk=1;s.sfx('bounce');for(let q=0;q<6;q++){await s.wait(40);s.sfx(q%2?'hop':'bounce',{v:.5});}v.walk=0;}
    else{v.fea=1;s.sfx('whoosh',{v:.4});await s.wait(130);s.sfx('squeak',{v:.6,r:1.3});await s.wait(20);v.fea=0;}
    v.l++;await s.wait(40);}
  await s.read('It is shaking. There is a *tear* on its face. It is still not laughing.');v.pig=1;s.sfx('gust',{v:.5});await s.wait(80);s.sfx('chirp',{v:.6,r:.5});await s.wait(40);await s.read('The pigeon looks at you. *"Coo."*');
  v.ha=1;s.sfx('crowd');s.sfx('bounce',{in:.2});s.sfx('bounce',{in:.5});await s.wait(170);await s.say('STATUE','*HA! HAHA!* On my *HEAD!* It is on my *HEAD!*',{pic:'fi_gold',mood:'happy'});await s.fadeOut(8);st.close();await s.fadeIn(8);
  await s.say('STATUE',['Nine years! *Nobody* has ever made me laugh!','And how did you know my name is *Dave*?','Here. Take the hat. You earned it.'],{pic:'fi_gold'});setFlag('fi_laughed');await s.gear('hat','fi_goldhat');await s.say('STATUE','Now go away. I am a statue.',{pic:'fi_gold2'});await s.found('fi_statue');}
const pigeonArt=findArt('fi_pigeon',18,16,p=>{const r=ramp('#8890a8');p.ball(9,10,6,4,r);p.poly([[13,9],[17,12],[13,13]],r[1]);p.ball(4,5,3,3,ramp('#687890'));p.rect(3,8,3,2,'#58a890');p.rect(5,8,2,2,'#a870b0');p.rect(0,5,2,1,'#f0b850');p.set(3,4,'#f86030');p.rect(8,10,5,1,r[0]);p.rect(7,14,1,2,'#e87858');p.rect(10,14,1,2,'#e87858');p.outline();});
defFind('fi_statue',{map:'mushicity',at:[45,50],name:'A REAL STATUE',note:'You made the golden statue on the square laugh. The joke helped. The pigeon helped more. The statue\'s name is Dave.',pic:()=>findArt.fi_statuepic||(findArt.fi_statuepic=(()=>{const c=makeCanvas(76,76),g=c.getContext('2d');g.fillStyle='#98ccf0';g.fillRect(0,0,76,76);g.drawImage(cutout('fi_gold',{}),0,8);g.drawImage(pigeonArt(),28,0,22,20);return c;})()),
  tryIt:async()=>{await useAt(45,51,'up',[0,0,0,0]);}});

// ═════════════ 11. THE CLOCK THAT KNOCKS ═════════════
// The cafe. A tall clock with no hands. It still goes tock, and not on time.
defObj('fi_clock',{w:1,h:1,frames:8,fps:5,size:[22,50],art(p,o,s,f){const w=ramp('#8a4c30');shadeAt(p,11,47,9,2);p.rect(3,12,16,35,w[2]);p.rect(3,12,1,35,w[4]);p.rect(17,12,2,35,w[1]);p.poly([[1,12],[11,2],[21,12]],w[3]);p.line(1,12,11,2,w[4]);p.rect(2,11,18,2,w[1]);p.rect(1,43,20,4,w[2]);p.rect(1,43,20,1,w[4]);p.rect(1,46,20,1,w[0]);
    p.ell(11,18,6,6,'#d8b048');p.ell(11,18,5,5,'#fff8e4');for(let i=0;i<12;i++){const a=i/12*6.283;p.set(11+Math.cos(a)*4.4,18+Math.sin(a)*4.4,'#6a5040');}p.set(11,18,'#a87818');
    p.rect(6,26,10,16,'#2c1820');p.rect(6,26,10,1,w[0]);if(o.gone||f<5){const q=o.gone?0:[-2,-1,0,1,2][f];p.line(11,26,11+q,36,'#d8b048');p.ell(11+q,37,2,2,'#f8d868');p.set(10+q,36,'#fff8d8');}else{const q=[2,1,-1][f-5];p.line(11,26,11+q,36,'#d8b048');p.ell(11+q,37,2,2,'#f8d868');}
    if(!o.gone&&(f===2||f===4)){p.rect(6,39,2,2,'#c8a068');}p.outline();}});
extendMap('cafe',{objects:[['fi_clock',6,2,{if:()=>!foundIt('fi_clock'),seed:0,label:'Listen',talk:s=>clock(s)}],['fi_clock',6,2,{if:()=>foundIt('fi_clock'),gone:1,seed:0,text:['A clock with no hands. It is quiet now.','The man at the counter says he misses it.']}]]});
async function clock(s){
  await s.read(['A tall clock. It has *no hands*.','But something inside it still goes *tock*.']);
  const knocks=async(n,r=1)=>{for(let i=0;i<n;i++){s.sfx('thud',{r:2.2*r,v:.8});s.shake(1,5);s.burst([6,1.6],'dust',3);await s.wait(24);}await s.wait(24);};
  let ok=0;for(const n of[2,3,5]){await knocks(n);const L=n===2?['1 time','2 times','3 times']:n===3?['2 times','3 times','4 times']:['4 times','5 times','6 times'],i=await s.choose(null,ok?'*'+['','Again','And again'][ok]+'!* How many times do you knock back?':'It is not ticking. It is *knocking*. You knock back.',[...L,'Walk away'],{cancel:3});if(i===3)return;
    const m=n===2?i+1:n===3?i+2:i+4;for(let k=0;k<m;k++){s.sfx('knock',{r:1.6,v:.35});await s.wait(18);}await s.wait(20);if(m!==n&&!fast()){await s.read(['The clock says nothing for a while.','That was not the right number. Count the knocks next time.']);return;}ok++;}
  s.sfx('squeak');await s.walk('player','d1',{face:'up',ghost:true});await s.wait(20);s.spawn({id:'fi_watch',bugSprite:'watchbeetle',x:6,y:3,dir:'down',solid:false});s.burst('fi_watch','note',6);await s.wait(30);
  await s.read(['The little door opens. A *DEATHWATCH BEETLE* walks out and knocks on your shoe.','They live in old wood, and knock to find a friend. This one has been knocking for *years*.']);
  const y=await s.choose(null,'It knocks one more time, on your knee.',['Take it with you','Tell it to stay']);
  if(y===0){s.despawn('fi_watch');await s.bug('watchbeetle',33);}else{await s.read('It thinks about that. Then it climbs into your backpack anyway.');s.despawn('fi_watch');await s.bug('watchbeetle',33);}
  await s.found('fi_clock');s.refresh();}
defFind('fi_clock',{map:'cafe',at:[6,2],name:'THE CLOCK THAT KNOCKED',note:'The old clock at the cafe had no hands. It had a beetle in it, knocking. You knocked back.',pic:'bug:watchbeetle',tryIt:async()=>{await useAt(6,3,'up',[1,1,1,0]);}});

// ═════════════ SOMEBODY WHO HEARD SOMETHING ═════════════
defChar('fi_rumor',{skin:'#c88858',hair:'#d8d8e0',hairStyle:'bun',top:'coat',topC:'#a85878',topC2:'#f0d8a0',innerC:'#f8f0e0',bottomC:'#5a4a6a',build:'old',glasses:true});
extendMap('mushicity',{npcs:[{id:'fi_rumor',sprite:'fi_rumor',name:'LADY ON A WALK',x:87,y:36,dir:'down',move:'look',if:()=>!lateNight(),talk:async s=>{await s.say('fi_rumor',foundIt('fi_yard')?['You have grass on your shoes. *Real* grass.','So I *didn\'t* dream it.']:['When I was small there was a swing in this city. It was so high that you could see the ocean.','My sister says I dreamed it. So I dream it again *every night*.']);}}]});

// ═════════════ HAPPENING: A BASKET ON A STRING ═════════════
// It comes down out of the sky and stops at the height of your nose. Somebody up there is stuck.
const BASKET=findArt('fi_basket',28,30,p=>{const w=ramp('#c89050');p.curve(4,17,14,-6,24,17,w[1],1);p.curve(5,17,14,-4,23,17,w[3],1);p.poly([[3,16],[25,16],[22,28],[6,28]],w[2]);p.poly([[3,16],[7,16],[9,28],[6,28]],w[4]);p.poly([[20,16],[25,16],[22,28],[19,28]],w[1]);for(let y=18;y<28;y+=3)for(let x=5;x<23;x+=4)p.rect(x+((y/3)&1)*2,y,2,1,w[0]);p.rect(2,15,24,3,w[3]);p.rect(2,15,24,1,w[4]);p.rect(11,17,9,8,'#fff8e8');p.rect(12,19,7,1,'#9088a8');p.rect(12,21,5,1,'#9088a8');p.rect(12,23,6,1,'#9088a8');p.rect(6,12,6,4,'#e85868');p.rect(6,12,6,1,'#ff9aa0');p.outline();});
const bask={y:0};
defObj('fi_basket',{w:1,h:1,solid:false,size:[24,26],art(){},draw(){},over(g,x,y,t,o){if(o.o.at===undefined){o.o.at=t;bask.y=-190;bask.to=0;}const d=bask.to-bask.y;bask.y+=Math.sign(d)*Math.min(Math.abs(d),2.2);const s=Math.sin(t*.045)*(3+Math.min(5,Math.abs(d)*.06)),by=Math.round(y-18+bask.y),bx=Math.round(x-6+s);R(g,x+1,y+13,14,3,'#1e143038');for(let i=by+2;i>-10;i-=1)R(g,Math.round(x+8+s*Math.max(0,1-(by-i)/200)),i,2,1,i%4<2?'#7a5230':'#c89858');g.drawImage(BASKET(),bx,by);}});
defHappening('fi_basket',{maps:['mushicity'],if:()=>!lateNight(),weight:14,name:'FLOOR FOURTEEN',note:'A basket came down on a string from floor 14. Somebody up there was hungry and stuck under a sleeping cat. You put something in it.',
  pic:findArt('fi_basketpic',38,38,p=>{p.rect(0,0,38,38,'#88c4f0');for(const[x,y]of[[6,9],[31,30]]){p.ell(x,y,6,2.4,'#fff');p.ell(x-2,y-2,3,2,'#fff');}p.rect(19,0,1,8,'#fff0c8');const c=BASKET(),d=c.getContext('2d').getImageData(0,0,28,30).data;for(let y=0;y<30;y++)for(let x=0;x<28;x++){const i=(y*28+x)*4;if(d[i+3]>200)p.set(x+5,y+6,rgbHex(d[i],d[i+1],d[i+2]));}}),
  run(h){const q=h.spot({min:2,max:5,open:true,ok:(x,y)=>!/road|cross|asphalt/.test(World.kind(x,y))});if(!q)return false;Sfx('squeak',{v:.4});const t=h.thing('fi_basket',q[0],q[1],{label:'Look',talk:async s=>{
    bask.y=bask.to=0;s.sfx('paper');await s.read(['A basket, on a very long string. It goes all the way up. There is a note.','"Hello down there! I am on floor *14*. The *cat* fell asleep on me and I can\'t get up. I am so *hungry*. Do you have anything?"']);
    const i=await s.choose(null,'What do you put in the basket?',['Half a cookie from your pocket','A nice leaf','A note: "Move the cat."'],{cancel:2});s.sfx('drop');await s.wait(16);s.sfx('squeak');bask.to=-190;await s.wait(110);await s.read('It is quiet for a while.');s.sfx('squeak');bask.to=0;await s.wait(100);s.sfx('paper');
    await s.read(['Here it is again. There is a new note.',['"*THANK YOU!* The cat smelled the cookie and woke up! The cat *ate* the cookie."','"That is a leaf. ...I ate the leaf. It was *fine*."','"I could *never*."'][Math.max(0,i)]]);await s.wait(10);s.sfx('squeak');bask.to=-190;await s.wait(100);h.unthing(t);await h.seen(s,'fi_basket');}});}});

// ═════════════ HAPPENING: THE NEON MOTH ═════════════
// It is the one from the sign. It gets off work now and then.
const NMOTH=[0,1].map(f=>findArt('fi_nmoth'+f,40,34,p=>{const L=(pts,c,w)=>{for(let i=1;i<pts.length;i++){p.line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],c,w);p.line(39-pts[i-1][0],pts[i-1][1],39-pts[i][0],pts[i][1],c,w);}},A=f?[[18,12],[13,3],[9,5],[10,14],[17,18]]:[[18,12],[10,3],[2,3],[3,13],[10,18],[18,17]],B=f?[[17,18],[12,22],[13,29],[18,22]]:[[17,18],[8,21],[7,28],[13,30],[18,22]];
  for(const[w,a]of[[5,'#30c0ff30'],[3,'#50d8ff80']]){L(A,a,w);L(B,'#ff70d8'+a.slice(7),w);}L(A,'#c8f8ff',1);L(B,'#ffd8f4',1);p.line(19,11,19,24,'#fff8d8',1);p.line(20,11,20,24,'#fff8d8',1);L([[19,10],[16,6],[14,6]],'#c8f8ff',1);}));
defHappening('fi_moth',{maps:['neonrow'],weight:14,name:'THE MOTH FROM THE SIGN',note:'One of the neon signs on Neon Row is really a moth. On its break it sat on your hand, and your whole hand turned blue.',pic:findArt('fi_mothpic',38,38,p=>{p.rect(0,0,38,38,'#1c1838');const q=NMOTH[0]();const d=q.getContext('2d').getImageData(0,0,40,34).data;for(let y=0;y<34;y++)for(let x=0;x<38;x++){const i=(y*40+x+1)*4;if(d[i+3])p.set(x,y+2,rgbHex(d[i],d[i+1],d[i+2])+d[i+3].toString(16).padStart(2,'0'));}}),
  run(h){const v={sit:0,x:-30,y:30,t0:Main.frame};Sfx('zap',{v:.25,r:1.6});h.show({life:1100,label:'Look',draw(g,_,k){const n=Main.frame-v.t0,p=World.player,x0=p.px+8-World.cam.x,y0=p.py-14-World.cam.y,out=Math.max(0,(k-.9)*10);let tx=x0+Math.sin(n*.021)*62+out*200,ty=y0-14+Math.sin(n*.034)*34-out*160;if(v.sit){tx=x0+(v.sit<0?0:9);ty=y0-10;}const q=v.sit?.12:.045;for(let i=Math.min(30,n-(v.n||0));i>0;i--){v.x+=(tx-v.x)*q;v.y+=(ty-v.y)*q;}v.n=n;
      const f=v.sit&&Math.abs(tx-v.x)<3?(n>>5)&1:(n>>2)&1,fl=n%97<3||n%61===0;g.save();g.globalCompositeOperation='lighter';const r=g.createRadialGradient(v.x,v.y,2,v.x,v.y,44);r.addColorStop(0,'#40a0ff60');r.addColorStop(.5,'#8040ff24');r.addColorStop(1,'#00000000');g.fillStyle=r;g.fillRect(v.x-44,v.y-44,88,88);g.globalAlpha=fl?.35:1;g.drawImage(NMOTH[f](),Math.round(v.x-20),Math.round(v.y-17));g.restore();
      for(let i=0;i<5;i++){const a=n-i*9;R(g,v.x-Math.sin(a*.021)*4*i-1,v.y+8+i*5+Math.sin(a*.2)*2,1,1,i%2?'#ff9ce4':'#90ecff');}},
    wish:async s=>{v.sit=1;s.sfx('zap',{v:.2,r:2});await s.wait(70);await s.read(['A moth made of light. It buzzes a little, like a lamp.','It looks just like the one on the *sign* over there.']);await s.read(['You hold out your hand. It sits down. Your whole hand turns *blue*.','Then it checks the time, and flies back to work.']);v.sit=0;await h.seen(s,'fi_moth');if(h.sky)h.sky.t=Math.max(h.sky.t,Math.floor(h.sky.life*.9));}});}});
}
