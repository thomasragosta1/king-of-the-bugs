'use strict';
// ─── finds_far.js — odd things to discover on the Moon, in the Depot and the Dead Letters, and what waits after the end.
// None of it has to do with the story. See world/finds.js for how they work.
{
// ── small tools for this file ──
const TAU=Math.PI*2,KEPT={},art=(k,w,h,paint)=>()=>KEPT[k]||(KEPT[k]=pxCanvas(w,h,paint)),ink=p=>p.outline('auto',{k:.42});
/** A soft shadow under what is already painted */
const shade=(p,x,y,rx,ry=2)=>{p.behind=true;p.ell(x,y,rx,ry,'#1410324a');p.behind=false;};
const put=(g,im,x,y)=>g.drawImage(im,Math.round(x),Math.round(y));
/** Run something as well as whatever a map already does in update, drawOver, drawUnder, lights or onStep */
const also=(id,hook,fn)=>{const m=MAPS[id],old=m[hook];m[hook]=function(...a){const r=old&&old.apply(this,a);fn.apply(this,a);return r;};};
const quick=()=>typeof Test!=='undefined'&&Test.fast,num=k=>G.flags[k]||0,done=()=>!!flag('gameDone');
/** The player is free to walk: nobody is talking and no menu is open */
const idle=()=>!Script.running&&!Dialog.active&&Scenes.top&&Scenes.top.name==='world';
/** Keep something in step with the map: when the player has been away, start(fresh) runs again */
const fresh=o=>{const W=World,away=o.map!==W.map.id||W.t-o.last>4||W.t<o.last;o.map=W.map.id;o.last=W.t;return away;};
const note=(n,v=.8,k='bell')=>Sfx(k,{r:Math.pow(2,n/12),v});
const seenOn=(x,y,m=8)=>{const c=World.cam;return x>c.x-m&&y>c.y-m&&x<c.x+VW+m&&y<c.y+VH+m;};

// ═════════ THE MOON ═════════
// ── golf: the ball goes all the way around ──
const GOLF={st:'tee',t:0,balls:[]},TEE=[42*16+30.5,26*16+7];
const golfBall=art('ball',7,7,p=>{p.ball(3,3,2,2,ramp('#e8e8f4'),{spec:true});p.set(2,3,'#b8b8d0');p.set(4,2,'#b8b8d0');p.outline('#3a3858');});
defObj('fi_far_golf',{w:2,h:1,size:[40,38],solid:true,label:'Look',art(p){const R=ramp('#d8483c'),B=ramp('#3c4668'),S=ramp('#c8d4e4'),W=ramp('#a8683c');
  p.line(9,20,5,7,S[3]);p.line(12,20,11,5,S[2]);p.line(15,20,18,8,S[3]);p.ball(4,6,3,2.4,W,{spec:true});p.rect(9,2,3,4,S[3]);p.rect(9,2,3,1,S[4]);p.rect(8,5,2,1,S[1]);p.poly([[17,8],[19,8],[22,11],[18,11]],S[2]);p.line(17,8,19,8,S[4]);
  p.gpoly([[7,18],[18,18],[17,35],[9,35]],R);p.rect(7,16,12,3,B[2]);p.rect(7,16,12,1,B[4]);p.rect(9,24,8,7,R[1]);p.rect(9,24,8,1,R[3]);p.rect(10,26,6,1,R[0]);p.rect(9,33,8,2,B[1]);p.line(19,19,21,24,B[1],1);p.line(21,24,18,31,B[1],1);p.rect(12,28,2,2,'#f8d048');
  ink(p);p.rect(33,31,3,1,'#fbf6e8');p.rect(34,32,1,5,'#e0d8c0');p.set(33,32,'#c8bca0');p.set(35,32,'#c8bca0');shade(p,13,35,8,2.4);shade(p,34,36,3,1.4);},
  over(g,x,y){if(GOLF.st==='tee'&&World.map.id==='moon')put(g,golfBall(),TEE[0]-3,TEE[1]-3);}});
const golfTalk=async s=>{
  if(GOLF.st!=='tee')return s.read("Just the tee. The ball isn't *back* yet.");
  const n=num('fi_far_golf'),i=await s.choose(null,n?'':'A golf ball on a tee, and a bag of clubs. No *golfer.*',['Tap it','Whack it','Leave it'],{cancel:2});if(i===2)return;
  s.bars(true);const b={x:TEE[0],y:TEE[1],h:0};GOLF.balls=[b];
  if(i===0){GOLF.st='up';s.sfx('tick');for(let t=0;t<=(quick()?8:230);t++){const k=t/(quick()?8:230);b.h=Math.sin(k*Math.PI)*170;if(t===70&&!quick())s.sfx('chime',{v:.25});await s.wait(1);}
    GOLF.st='tee';GOLF.balls=[];s.sfx('tick');s.burst([43,26],'dust',5,{c:'#d8d8e8'});await s.read('A *small* tap. It went as high as a house, and landed right back on the tee.');s.bars(false);return;}
  GOLF.st='out';s.sfx('swing');await s.wait(8);s.sfx('hit');s.burst([43,26],'dust',12,{c:'#d8d8e8'});for(let t=0;t<(quick()?4:46);t++){b.x+=5.4;b.h=Math.min(120,b.h+3.2-t*.03);await s.wait(1);}
  GOLF.balls=[];s.bars(false);if(!n)await s.read('Well. That ball is *gone.*');setFlag('fi_far_golf',n+1);GOLF.st='away';GOLF.t=quick()?20:400;};
/** Here it comes again, from the other side */
const golfBack=async s=>{const p=World.player,n=num('fi_far_golf'),two=n>2;s.bars(true);s.sfx('fall');p.dir='right';
  const mk=d=>({x:World.cam.x-14-d,y:p.py+12,h:44,d});GOLF.balls=two?[mk(0),mk(90)]:[mk(0)];
  for(let i=0;i<GOLF.balls.length;i++){const b=GOLF.balls[i],x0=b.x,x1=p.px+3,T=quick()?4:Math.max(18,(x1-x0)/4.2);for(let t=1;t<=T;t++){for(const o of GOLF.balls)if(o===b){b.x=lerp(x0,x1,t/T);b.h=lerp(44,17,t/T);}await s.wait(1);}
    s.sfx('knock',{r:1.5});s.shake(1,8);s.burst([p.x,p.y-1],'star',8,{c:'#f8e060'});p.vz=1.6;for(let t=0;t<(quick()?2:22);t++){b.x-=.9;b.h=Math.max(0,17+t*1.4-t*t*.11);await s.wait(1);}b.h=0;await s.wait(14);}
  if(n===1){await s.emote('player','!',40);await s.read('A golf ball just hit you on the head. It\'s *yours.* It went all the way around the *Moon.*');}
  else if(n===2){await s.read('Ow. It came around again. This time there is a note on it. It says: *"OW."*');}
  else if(!flag('fi_far_golf2')){setFlag('fi_far_golf2');await s.emote('player','?',40);await s.read('*Two* golf balls. You only hit one. Somebody out there is playing *too.*');}
  else await s.read(pick(['Ow. Both of them.','You knew that was coming. You still didn\'t duck.','Ow. Whoever it is, they\'re getting *better.*']));
  GOLF.balls=[];GOLF.st='tee';s.bars(false);await s.found('fi_far_golf');};
also('moon','update',()=>{if(fresh(GOLF)){GOLF.st='tee';GOLF.balls=[];}if(GOLF.st==='away'&&idle()&&!World.player.moving&&--GOLF.t<=0){GOLF.st='in';Script.run(golfBack);}});
also('moon','drawOver',g=>{for(const b of GOLF.balls){if(b.h<60){g.fillStyle='rgba(20,16,50,.25)';g.beginPath();g.ellipse(b.x,b.y+1,3,1.2,0,0,7);g.fill();}put(g,golfBall(),b.x-3,b.y-3-b.h);}});
defFind('fi_far_golf',{map:'moon',at:[42,26],name:'ONCE AROUND THE MOON',note:'You hit a golf ball on the Moon as hard as you could. It went all the way around and hit you in the back of the head.',
  pic:art('golfpic',38,38,p=>{p.rect(0,0,38,38,'#141838');for(const[x,y]of[[4,6],[31,4],[34,20],[6,31],[27,33],[13,3]])p.set(x,y,'#c8d0f8');p.ball(19,20,9,9,ramp('#b4b6cc'),{spec:false});p.ell(16,17,2,1.6,'#8c8eac');p.ell(23,23,2.4,2,'#8c8eac');p.ell(18,25,1.4,1,'#8c8eac');for(let i=0;i<26;i++){const a=i/26*TAU*.86-.3;if(i%2)p.set(19+Math.cos(a)*15,20+Math.sin(a)*12,i>20?'#fff':'#8890c8');}p.stamp((q=>{q.ball(3,3,2,2,ramp('#f0f0f8'));q.outline('#3a3858');return q;})(new Px(7,7)),26,29);}),
  tryIt:async go=>{for(let i=0;i<3;i++){const pa=await reach(42,27);await walk(pa||[]);World.player.dir='up';Test.picks=[1];World.interact();await Test.settle();await Test.run(60);await Test.settle();}}});

// ── slow chess: Opal is on the Moon, Harold is in the Depot, and his card is under a cabinet in the sorting room ──
defChar('fi_far_dot',{skin:'#f2cdb0',hair:'#ece8f0',hairStyle:'bun',glasses:'round',glassesC:'#5a78c8',top:'sweater',topC:'#7a5ab8',topC2:'#f0c8e0',bottom:'skirt',bottomC:'#4a4878',shoes:'#5a4a68',build:'old',age:2,lash:true,eyeC:'#4a5a88',backdrop:['#5868b8','stars'],pose:'clasp'});
defChar('fi_far_walt',{skin:'#a8704a',hair:'#e8e4e0',hairStyle:'balding',beard:'stache',glasses:'small',glassesC:'#c89838',top:'vest',topC:'#5a8a58',innerC:'#f4ecd8',sleeveC:'#f4ecd8',bottomC:'#6a5848',shoes:'#4a3428',build:'old',age:2,eyes:'old',eyeC:'#4a2c1c',backdrop:['#c8a068','letters'],pose:'clasp'});
const chessman=(p,x,y,c,k)=>{p.rect(x-1,y,4,1,c[1]);p.rect(x,y-3,2,3,c[2]);p.set(x,y-3,c[3]);p.set(x,y-2,c[3]);if(k==='n'){p.rect(x-1,y-5,3,2,c[3]);p.set(x+1,y-6,c[3]);p.set(x+1,y-4,c[1]);}else if(k==='k'){p.rect(x-1,y-5,4,2,c[3]);p.rect(x,y-7,2,1,'#f0c040');p.set(x+2,y-5,c[1]);}else{p.rect(x,y-5,2,2,c[4]);p.set(x+1,y-4,c[2]);}};
defObj('fi_far_chess',{w:1,h:1,ox:-5,size:[34,34],solid:true,label:'Look',art(p,o){const L='#f4e2b4',D='#a86c44',F=ramp('#7a4a30'),B=o.crate?ramp('#b0804c'):ramp('#9496b0');
  p.rect(5,22,24,9,B[2]);p.rect(5,22,24,1,B[1]);p.rect(5,30,24,1,B[1]);p.rect(24,22,5,9,B[1]);if(o.crate){p.rect(5,26,24,1,B[1]);p.rect(7,22,2,9,B[3]);}else{p.rect(8,25,4,1,B[3]);p.rect(15,27,5,1,B[1]);p.set(20,24,B[3]);}
  p.rect(3,8,28,14,F[2]);p.rect(3,8,28,1,F[4]);p.rect(3,20,28,3,F[1]);p.rect(3,20,28,1,F[3]);for(let r=0;r<4;r++)for(let c=0;c<6;c++)p.rect(5+c*4,9+r*3-(r>2?0:0),4,3,(r+c)%2?D:L);p.rect(5,9,24,1,'#fff4d4');
  const W=ramp('#f0ead8'),K=ramp('#5c4478');chessman(p,6,12,W,'p');chessman(p,14,12,W,'k');if(o.end){p.rect(22,9,6,2,K[3]);p.rect(22,11,6,1,K[1]);p.rect(27,9,2,3,'#f0c040');}else chessman(p,23,12,K,'k');chessman(p,18,18,W,'n');chessman(p,10,18,W,'p');chessman(p,26,18,K,'p');ink(p);shade(p,17,31,14,2);}});
// eleven years of knitting, on the ground
const SCARF=[[376,250],[374,262],[364,272],[350,278],[336,272],[326,262],[312,262],[304,272],[308,284],[322,290],[342,290],[360,294],[376,302],[392,302],[404,292],[404,278],[414,268],[430,268],[440,278],[436,292],[424,302]];
const scarfArt=art('scarf',170,66,p=>{const C=['#e0607c','#f0dcc0','#58a8a8','#f0c860'].map(c=>ramp(c)),pts=[];for(let i=0;i<SCARF.length-1;i++){const a=SCARF[Math.max(0,i-1)],b=SCARF[i],c=SCARF[i+1],d=SCARF[Math.min(SCARF.length-1,i+2)];for(let k=0;k<24;k++){const t=k/24,f=q=>.5*((2*b[q])+(-a[q]+c[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(-a[q]+3*b[q]-3*c[q]+d[q])*t*t*t);pts.push([f(0)-292,f(1)-246]);}}
  // flat and knitted: across the way in rows, with a darker edge
  const N=pts.map((q,i)=>{const a=pts[Math.max(0,i-5)],b=pts[Math.min(pts.length-1,i+5)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l];});
  for(const pass of[0,1])pts.forEach(([x,y],i)=>{const r=C[Math.floor(i/34)%4],[nx,ny]=N[i];for(let w=-4;w<=4;w+=.25){const e=Math.abs(w)>3.4;if(pass?e:!e)continue;p.set(x+nx*w,y+ny*w*.8,e?r[1]:(Math.floor(i/2.4+Math.abs(w)*.9)%3?r[3]:r[2]));}});
  const e=pts[pts.length-1],r=C[Math.floor((pts.length-1)/34)%4];for(let i=-3;i<4;i+=1.5)p.line(e[0]+i,e[1]+1,e[0]+i*1.3-2,e[1]+6,r[i%3?2:3]);p.outline('#4a3c60');p.behind=true;for(const[x,y]of pts)p.ell(x+1,y+3,4,3,'#1410323a');p.behind=false;});
const mated=()=>!!flag('fi_far_mate');
extendMap('moon',{objects:[
  ['fi_far_golf',42,26,{talk:golfTalk}],
  ['fi_far_chess',22,15,{if:()=>!mated(),text:'A chess game, halfway through. The horses have *dust* on them.'}],['fi_far_chess',22,15,{end:1,if:()=>mated()&&!flag('fi_far_waltgo'),text:'The black king is lying down. That means it\'s over.'}],['fi_far_chess',22,15,{if:'fi_far_waltgo',text:'A new game. Nobody has moved *anything* yet.'}],
],npcs:[
  {id:'fi_far_dot',name:'OPAL',sprite:'fi_far_dot',x:23,y:15,dir:'left',noturn:true,talk:async s=>{
    if(flag('fi_far_waltgo'))return s.say('fi_far_dot','Shh. It\'s *his* turn.');
    if(mated())return s.say('fi_far_dot','I won, in *one move.* I\'d tell Harold, but the mail is so slow.');
    if(flag('fi_far_card')){s.sfx('paper');await s.say('fi_far_dot','A card from *Harold!* "Opal. Knight takes pawn. Ha!"');await s.wait(quick()?2:50);s.sfx('tick');await s.wait(quick()?2:40);s.sfx('click');setFlag('fi_far_mate');World.refresh();s.burst([22,15],'spark',8,{c:'#fff4c0'});await s.wait(quick()?2:30);
      await s.say('fi_far_dot','...Ha. *Checkmate.*');await s.gear('hat','fi_far_knit',false,{text:'You get the end of her scarf. That part is a *hat.*'});await s.found('fi_far_chess');return;}
    await s.say('fi_far_dot',num('fi_far_dotmet')?'Shh. It\'s still *Harold\'s* turn.':'It\'s *Harold\'s* turn. We play by mail. He has been thinking for *eleven years.*');setFlag('fi_far_dotmet');}},
  {id:'fi_far_walt2',name:'HAROLD',sprite:'fi_far_walt',x:21,y:15,dir:'right',noturn:true,if:'fi_far_waltgo',talk:s=>s.say('fi_far_walt2','Shh. It\'s *her* turn.')},
]});
also('moon','drawUnder',g=>{if(seenOn(370,280,90))g.drawImage(scarfArt(),292,246);});
Object.assign(GEAR.hat,{fi_far_knit:{name:'SCARF HAT'}});Object.assign(Chars.looks.hat,{fi_far_knit:{hat:'beanie',hatC:'#e85a88',hatC2:'#f8d058'}});
defFind('fi_far_chess',{map:'moon',at:[23,16],flags:{fi_far_card:1},name:'THE SLOWEST CHESS GAME',note:'Opal waited eleven years for Harold\'s next move. It was under a filing cabinet. Then she won in one second.',pic:()=>Chars.portrait('fi_far_dot',{})});

// ── a small crater with light in it. There is a ladder ──
const HUES=['#f05878','#f08848','#f0c848','#78d058','#48d0b8','#58a8f0','#8878f0','#e078d8'],SCALE=[0,2,4,7,9,12,14,16],CAVE={lit:[0,0,0,0,0,0,0,0],say:[]};
defObj('fi_far_glowhole',{w:3,h:2,flat:true,solid:['...','.#.'],size:[56,42],label:'Look in',light:{x:24,y:-12,r:56,c:'#a8fff0',a:.9},art(p){const M=ramp('#b4b6c8');
  p.ell(28,24,26,15,M[3]);p.ell(28,25,25,14,M[2]);p.ell(27,22,22,12,M[4]);p.ell(28,24,20,11,'#2c3468');p.ell(28,26,18,9,'#3c5c98');p.ell(28,28,14,6.4,'#58a8c8');p.ell(28,30,9,3.6,'#a8f0e8');for(let i=0;i<20;i++){const a=i/20*TAU;p.set(28+Math.cos(a)*24,24+Math.sin(a)*13,i%3?M[1]:M[4]);}
  const W=ramp('#c8a060');p.line(22,12,23,31,W[3],1);p.line(30,12,30,31,W[2],1);for(const y of[14,18,22,26,30])p.line(22,y,30,y,W[y%4?2:3]);p.rect(21,9,2,6,W[4]);p.rect(30,9,2,6,W[3]);for(const[x,y,h]of[[42,19,6],[46,22,4],[11,20,5]]){const c=ramp(h>5?'#58d8c8':'#c088f0');p.poly([[x,y],[x+2,y-h],[x+4,y]],c[2]);p.line(x+1,y,x+2,y-h,c[4]);}ink(p);}});
defMap('fi_far_moonsong',{name:'INSIDE THE MOON',theme:'moon',music:null,light:'#5c629c',lantern:40,bounce:14,nohatch:true,voidColor:'#090c24',start:[4,8],startDir:'down',gates:{ladder:[4,8]},
  rows:[
    '                    ',
    '                    ',
    '      ^^^^^^^^      ',
    '   ^^^^^^^^^^^^^^   ',
    '  ^^^^^^^^^^^^^^^^  ',
    '  ^^............^^  ',
    '  ^..............^  ',
    '  ................  ',
    '  ................  ',
    '  ................  ',
    '  ................  ',
    '   ..............   ',
    '    ............    ',
    '      ........      ',
    '                    ',
    '                    '],
  backdrop(g,cx,cy,t){for(let i=0;i<46;i++){const x=hash2(i,5)*300-cx*.35,y=hash2(i,6)*240-cy*.35,h=HUES[i%8];g.globalAlpha=.16+.16*Math.sin(t*.02+i*1.9);g.fillStyle=h;g.beginPath();const w=2+hash2(i,7)*4,l=5+hash2(i,8)*12;g.moveTo(x,y-l);g.lineTo(x+w,y);g.lineTo(x,y+l*.5);g.lineTo(x-w,y);g.fill();}g.globalAlpha=1;},
  exits:[{x:4,y:6,w:1,h:1,to:'moon',at:'fi_far_hole',dir:'down'}],
  objects:[['fi_far_organ',6,6,{}],['fi_far_ladder',4,6,{}],['fi_far_shards',2,11,{v:0}],['fi_far_shards',16,11,{v:1}],['fi_far_shards',15,7,{v:2}]],
  npcs:[[14,10],[15,8],[13,11]].map(([x,y],i)=>({id:'fi_far_ear'+i,name:'SPRINGTAIL',bugSprite:'springtail',sprite:'bug:springtail',x,y,dir:'left',noturn:true,talk:s=>s.read(['It\'s sitting very still. It\'s *listening*.','It looks at the crystals. Then it looks at you. It\'s *waiting* for something.','It came down here for some peace. Then *you* came.'][i])})),
});
extendMap('moon',{objects:[['fi_far_glowhole',41,37,{talk:async s=>{if(await s.choose(null,flag('fi_far_down')?'Light, and a ladder.':'There\'s a ladder in this hole, and light. It\'s in *eight* colors.',['Climb down','Not now'],{cancel:1}))return;setFlag('fi_far_down');s.sfx('step');await s.wait(8);await s.warp('fi_far_moonsong','ladder','down','fade');}}]],gates:{fi_far_hole:[42,39]}});
also('moon','update',()=>{const W=World;if(W.t%110===0&&idle()&&seenOn(42*16,38*16))W.parts.push({k:'spark',x:42.5*16+rnd(-9,9),y:38*16,t:0,life:80,vx:rnd(-.1,.1),vy:-.35,c:pick(HUES),g:0});});
// eight crystals along the back wall, tall to short, like the pipes of an organ
const crystalW=[46,42,38,34,30,27,24,21],crystal=(p,x,h,hue,on)=>{const R=ramp(on?mixHex(hue,'#ffffff',.35):mixHex(hue,'#3a4070',.3)),b=78;const one=(x,w,h,dx)=>{p.poly([[x-w,b],[x-w+dx*.6,b-h+7],[x+dx,b-h],[x+w+dx*.6,b-h+8],[x+w,b]],R[2]);p.poly([[x-w,b],[x-w+dx*.6,b-h+7],[x+dx,b-h],[x-w*.2+dx*.6,b-h+9],[x-w*.2,b]],R[3]);p.poly([[x+w*.45,b],[x+w*.45+dx*.6,b-h+9],[x+w+dx*.6,b-h+8],[x+w,b]],R[1]);p.line(x-w*.55,b-2,x-w*.55+dx*.6,b-h+10,R[4]);p.line(x-w*.2,b,x-w*.2+dx*.6,b-h+9,R[2]);};
  one(x-4,2.6,h*.45,-2);one(x+4.6,2.4,h*.36,2);one(x,4.4,h,0);};
const organArt=on=>art('organ'+on,132,82,p=>{if(on)crystal(p,8.5+(on-1)*16.4,crystalW[on-1]+18,HUES[on-1],1);else HUES.forEach((h,i)=>crystal(p,8.5+i*16.4,crystalW[i]+18,h,0));p.outline(on?mixHex(HUES[on-1],'#ffffff',.2):'#1c2050');});
const organs=[0,1,2,3,4,5,6,7,8].map(organArt);
defObj('fi_far_organ',{w:8,h:1,solid:true,label:'Look',talk:s=>shout(s),draw(g,x,y,t){put(g,organs[0](),x-2,y-80);CAVE.lit.forEach((v,i)=>{if(v>0){g.globalAlpha=Math.min(1,v/26);put(g,organs[i+1](),x-2,y-80);g.globalAlpha=1;}});}});
defObj('fi_far_ladder',{w:1,h:1,solid:false,z:-1,draw(g,x,y,t){const im=art('ladder',26,120,p=>{const W=ramp('#c8a060');p.rect(5,0,3,116,W[2]);p.rect(5,0,1,116,W[4]);p.rect(18,0,3,116,W[1]);p.rect(18,0,1,116,W[3]);for(let i=4;i<114;i+=9){p.rect(5,i,16,2,W[3]);p.rect(5,i+2,16,1,W[0]);}p.outline('#241c40');})();g.save();const q=g.createLinearGradient(0,y-120,0,y+6);q.addColorStop(0,'rgba(220,232,255,.5)');q.addColorStop(1,'rgba(220,232,255,0)');g.fillStyle=q;g.beginPath();g.moveTo(x-2,y-120);g.lineTo(x+18,y-120);g.lineTo(x+30,y+8);g.lineTo(x-14,y+8);g.fill();g.restore();put(g,im,x-5,y-118);},light:{y:-30,r:54,c:'#c8d8ff',a:.8}});
defObj('fi_far_shards',{w:2,h:1,size:[34,30],solid:true,label:'Look',text:'Baby crystals. They\'re still *growing*.',art(p,o){[[9,16,1],[17,24,4],[25,12,6]].forEach(([x,h,c],i)=>{const R=ramp(mixHex(HUES[(c+o.v*3)%8],'#3a4070',.2)),l=i-1;p.poly([[x-3.6,27],[x-3+l*2,27-h+4],[x+l*3,27-h],[x+3+l*2,27-h+5],[x+3.6,27]],R[2]);p.poly([[x-3.6,27],[x-3+l*2,27-h+4],[x+l*3,27-h],[x-.6+l,27-h+6],[x-.6,27]],R[3]);p.line(x-2,25,x-2+l*2,27-h+6,R[4]);});p.outline('#1c2050');shade(p,17,28,14,2);}});
// you shout, it comes back three times, and the fourth time it answers
const SHOUTS=[['HELLO!',['...hi.','...still hi.','...it\'s late, you know.']],['SNACKS!',['...what kind?','...I only eat *crunchy*.','...now I\'m hungry.']],['WHO\'S THERE?',['...you first.','...just an echo.','...who\'s *asking*?']]];
const sayIt=(t,x,y,size,c,life,vx=0,vy=-.12)=>CAVE.say.push({t,x,y,size,c,life,n:0,vx,vy});
const wave=async(s,v,d=4)=>{for(let i=0;i<8;i++){CAVE.lit[i]=Math.max(CAVE.lit[i],60*v);note(SCALE[i]-12,.28*v);await s.wait(d);}};
const ears=v=>{for(const e of World.ents)if(e.id&&/ear\d$/.test(e.id)&&!e.z)e.vz=v;};
const shout=async s=>{const old=foundIt('fi_far_cave'),i=await s.choose(null,old?'The crystals glow a little brighter. They know you.':'Big crystals. It\'s a very good place to *shout.*',['Shout HELLO!','Shout SNACKS!','Shout WHO\'S THERE?','Don\'t shout'],{cancel:3});if(i===3)return;
  const p=World.player,[w,A]=SHOUTS[i],low=w.toLowerCase().replace('!',''),q=quick(),n=num('fi_far_shout'+i);Happen.show({life:1e9,draw:CAVE.words});s.bars(true);s.face('player','up');s.sfx('emote');p.vz=1.4;sayIt(w,p.px+8,p.py-10,18,'#ffffff',60,0,-.5);s.shake(1,8);ears(2.2);await s.wait(q?1:34);
  await wave(s,1,q?1:4);sayIt(w,216,62,15,HUES[4],70);await s.wait(q?1:46);await wave(s,.7,q?1:5);sayIt(low,130,66,12,HUES[5],70);await s.wait(q?1:52);await wave(s,.45,q?1:6);sayIt(low+'...',186,70,10,HUES[6],80);await s.wait(q?1:130);
  const a=A[Math.min(n,2)].replace(/\*/g,'');for(let k=0;k<4;k++){CAVE.lit[7-k]=60;CAVE.lit[k]=60;note([0,3,7,10][k]-14,.5);await s.wait(q?1:7);}sayIt(a,160,66,13,'#fff4c0',150,0,-.05);ears(1.8);await s.wait(q?1:60);await s.emote('player',n?'...':'!',q?2:50);await s.wait(q?1:60);s.bars(false);Happen.sky=null;setFlag('fi_far_shout'+i,Math.min(n+1,2));
  if(!old){await s.read('Echoes don\'t *do* that.');await s.found('fi_far_cave');}};
{const M=MAPS.fi_far_moonsong;
M.update=()=>{if(fresh(CAVE)){CAVE.lit=[0,0,0,0,0,0,0,0];CAVE.say=[];}CAVE.lit=CAVE.lit.map(v=>Math.max(0,v-1));for(const q of CAVE.say){q.n++;q.x+=q.vx;q.y+=q.vy;}CAVE.say=CAVE.say.filter(q=>q.n<q.life);};
CAVE.words=g=>{const c=World.cam;g.save();g.translate(-c.x,-c.y);for(const q of CAVE.say){const k=q.n/q.life;g.globalAlpha=Math.min(1,q.n/6)*Math.min(1,(1-k)*2.4);TO(q.t,q.x,q.y,q.size,q.c,'center','body','#141a40',1.6);}g.restore();g.globalAlpha=1;};
M.lights=(glow,t)=>{CAVE.lit.forEach((v,i)=>{const a=v/60;glow((6+i)*16+8,7*16+6,16+a*36,HUES[i],.45+a*.5);glow((6+i)*16+8,6*16-14,22+a*40,HUES[i],.5+a*.5);});};
const rim=art('caverim',320,256,p=>{const R=M.rows,W=320,H=256,D=new Float32Array(W*H).fill(99),fl=(x,y)=>{const r=R[y>>4];return r&&(r[x>>4]||' ')!==' ';};for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(fl(x,y))D[y*W+x]=0;
  const relax=(x,y,dx,dy,c)=>{const u=x+dx,v=y+dy;if(u<0||v<0||u>=W||v>=H)return;const q=D[v*W+u]+c;if(q<D[y*W+x])D[y*W+x]=q;};for(let y=0;y<H;y++)for(let x=0;x<W;x++){relax(x,y,-1,0,1);relax(x,y,0,-1,.62);relax(x,y,-1,-1,1.2);relax(x,y,1,-1,1.2);}for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){relax(x,y,1,0,1);relax(x,y,0,1,1.3);relax(x,y,1,1,1.6);relax(x,y,-1,1,1.6);}
  const C=['#b4b6cc','#9698b8','#6c70a0','#4a4e84','#30346a','#20244e'];for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=D[y*W+x];if(!d)continue;const e=5+vnoise(x/7,y/7,3)*11+hash2(x>>1,4)*3;if(d<e)p.set(x,y,C[Math.min(5,Math.floor(d/e*6))]);}});
M.drawUnder=(g,cx,cy,t)=>{g.drawImage(rim(),0,0);g.save();g.beginPath();g.rect(32,7*16,256,7*16);g.clip();g.translate(94,7*16+82);g.scale(1,-1);g.globalAlpha=.17;g.drawImage(organs[0](),0,2);CAVE.lit.forEach((v,i)=>{if(v>0){g.globalAlpha=.4*Math.min(1,v/40);g.drawImage(organs[i+1](),0,2);}});g.restore();g.globalAlpha=1;
};}
defFind('fi_far_cave',{map:'fi_far_moonsong',at:[9,6],name:'THE ECHO THAT ANSWERED',note:'You shouted into a cave inside the Moon. The echo came back three times. The fourth time, it answered.',
  pic:art('cavepic',38,38,p=>{p.rect(0,0,38,38,'#141840');p.rect(0,28,38,10,'#5c6298');[0,2,3,4,6,7].forEach((c,i)=>{const h=26-i*3,x=5+i*5.6,R=ramp(HUES[c]);p.poly([[x-2.4,30],[x-2.4,34-h],[x,30-h],[x+2.4,34-h],[x+2.4,30]],R[2]);p.line(x-1,29,x-1,34-h,R[4]);});p.poly([[22,4],[35,4],[35,12],[29,12],[26,16],[26,12],[22,12]],'#fff');p.rect(25,7,2,2,'#3a4070');p.rect(28,7,2,2,'#3a4070');p.rect(31,7,2,2,'#3a4070');})});

// ═════════ THE DEPOT ═════════
extendMap('depot',{objects:[['fi_far_chess',8,11,{crate:1,if:'!fi_far_waltgo',text:'A travel chess set on a crate. It\'s the same game, to the last piece.'}]],npcs:[
  {id:'fi_far_walt',name:'HAROLD',sprite:'fi_far_walt',x:9,y:11,dir:'left',noturn:true,if:'!fi_far_waltgo',talk:async s=>{
    if(mated()){await s.say('fi_far_walt','She *won?* Best game I ever played. I\'ll ask her for another one. Not by *mail.*');s.bars(true);await s.walk('fi_far_walt','d6',{ghost:true,speed:20}).catch(()=>{});setFlag('fi_far_waltgo');s.bars(false);return;}
    if(flag('fi_far_card')){await s.say('fi_far_walt','My *card!* She never got it? Take it to her. *Run.* No, walk. You\'ll fall off the Moon.');return;}
    await s.say('fi_far_walt',num('fi_far_waltmet')?'Shh. It\'s still *Opal\'s* turn.':'It\'s *Opal\'s* turn. She lives on the Moon. I mailed her my move *eleven years* ago.');if(num('fi_far_waltmet'))return;setFlag('fi_far_waltmet');
    await s.read('He looks at the heaps of lost mail all around him. He stops *smiling.*');}},
  {id:'fi_far_packer',name:'BACKPACKER',sprite:'fi_far_packer',x:44,y:32,dir:'left',move:'look',talk:s=>s.say('fi_far_packer',num('fi_far_rumor')?'I\'m not saying it\'s true. I\'m saying I *heard* it.':(setFlag('fi_far_rumor'),['They say you can shout at the *Moon,* and it answers. But only in one spot.','I shouted for three days. Then I ran out of *sandwiches.*']))},
]});
defChar('fi_far_packer',{skin:'#9a6444',hair:'#2c2230',hairStyle:'braids',hat:'bucket',hatC:'#e8a040',hatC2:'#a8602c',top:'vest',topC:'#48886c',innerC:'#f4e8d0',sleeveC:'#f4e8d0',bottom:'shorts',bottomC:'#7a6a58',shoes:'#8a4a2c',boots:true,lash:true,grin:true,eyeC:'#4a2c1c',extra:[['pack','#c85048','#f0c860']],backdrop:['#58a088','leaves'],pose:'hip'});

// the lost card: only its corner sticks out from under the cabinet
extendMap('sorting',{objects:[['fi_far_card',20,12,{if:'!fi_far_card',talk:async s=>{s.sfx('paper');await s.wait(8);await s.read('A very old card. *"Opal. Knight takes pawn. Ha! From Harold."* There is a picture of the *Moon* on the stamp.');setFlag('fi_far_card');}}]]});
defObj('fi_far_card',{w:1,h:1,flat:true,solid:false,label:'Look',size:[20,18],art(p){p.poly([[4,0],[15,0],[17,5],[6,8]],'#fbf4e0');p.poly([[4,0],[15,0],[15,2],[4,2]],'#d8ccb0');for(let i=0;i<4;i++){p.line(7+i*3,7-i*.8,8+i*3,6.4-i*.8,i%2?'#4878c8':'#d84848',1);}p.line(8,4,13,3,'#8890b0');p.outline('#4a4058');shade(p,12,7,6,2);}});

// ── the glass pipe: send something up, see what comes back ──
const TUBE={u:-1,shake:0},PIPE=[[921,286],[921,216],[923,207],[931,202],[966,202]],pipeAt=u=>{const L=[];let sum=0;for(let i=1;i<PIPE.length;i++){const l=Math.hypot(PIPE[i][0]-PIPE[i-1][0],PIPE[i][1]-PIPE[i-1][1]);L.push(l);sum+=l;}let d=u*sum;for(let i=0;i<L.length;i++){if(d<=L[i])return[lerp(PIPE[i][0],PIPE[i+1][0],d/L[i]),lerp(PIPE[i][1],PIPE[i+1][1],d/L[i]),i];d-=L[i];}return[966,202,3];};
const pipePts=PIPE.map(([x,y])=>[x-904,y-190]);
const pipeBack=art('pipeb',60,118,p=>{p.limb(pipePts.map(q=>[q[0],q[1]]),7,7,['#24406c','#2c5080','#34608f','#3c6c9c','#4478a8']);p.outline('#182848');}),
  pipeFront=art('pipef',60,118,p=>{for(const[a,b,c,d]of[[-5,-1,1,'#c8f0ff'],[-3,-1,1,'#90c8e8'],[4,1,1,'#5c98c0']]){p.path(pipePts.map(([x,y],i)=>i<2?[x+a,y]:i===2?[x+a*.8,y+a*.6]:[x,y+a]),d,1);}
    const B=ramp('#d8a040'),band=(x,y,v)=>{if(v){p.rect(x-1,y-9,4,18,B[2]);p.rect(x-1,y-9,4,3,B[4]);p.rect(x-1,y+6,4,3,B[1]);p.rect(x+2,y-9,1,18,B[1]);}else{p.rect(x-9,y,18,4,B[2]);p.rect(x-9,y,4,4,B[4]);p.rect(x+5,y,4,4,B[1]);p.rect(x-9,y+3,18,1,B[1]);}};band(17,66,0);band(17,36,0);band(40,12,1);
    const M=ramp('#4c8474');p.rect(6,82,23,32,M[2]);p.rect(6,82,23,2,M[4]);p.rect(6,82,2,32,M[3]);p.rect(26,82,3,32,M[1]);p.rect(6,111,23,3,M[0]);p.rect(5,79,25,4,B[2]);p.rect(5,79,25,1,B[4]);p.rect(5,82,25,1,B[1]);
    p.rect(10,87,15,19,B[1]);p.rect(11,88,13,17,'#2c4c74');p.rect(12,89,4,15,'#7cb8dc');p.rect(12,89,1,15,'#d8f4ff');p.rect(17,89,1,15,'#4478a8');p.ball(22,97,1.6,1.6,B,{spec:true});p.rect(9,107,17,4,'#fbf4e0');for(let i=0;i<5;i++)p.rect(11+i*3,108,2,1,i===2?'#d84848':'#7880a0');p.outline('#1c2438');shade(p,18,114,14,2);});
const capsule=art('capsule',14,18,p=>{const B=ramp('#d85848'),S=ramp('#e8e4d4');p.rect(3,4,8,10,S[3]);p.rect(3,4,2,10,S[4]);p.rect(9,4,2,10,S[1]);p.rect(2,2,10,3,B[3]);p.rect(2,4,10,1,B[1]);p.rect(2,13,10,3,B[2]);p.rect(2,15,10,1,B[1]);p.outline('#4a2430');});
defObj('fi_far_tube',{w:1,h:1,solid:true,label:'Look',size:[16,38],draw(g,x,y,t){const j=TUBE.shake?Math.sin(t*1.7)*1:0;put(g,pipeBack(),904+j,190);if(TUBE.u>=0){const[a,b,i]=pipeAt(TUBE.u);g.save();g.translate(a,b);if(i>1)g.rotate(i===4||i===3?Math.PI/2:Math.PI/4);g.drawImage(capsule(),-7,-9);g.restore();}g.globalAlpha=.75;put(g,pipeFront(),904+j,190);g.globalAlpha=1;g.drawImage(pipeFront(),0,78,60,40,904,268,60,40);g.drawImage(pipeFront(),6,34,24,8,910,224,24,8);g.drawImage(pipeFront(),6,64,24,8,910,254,24,8);g.drawImage(pipeFront(),36,0,10,26,940,190,10,26);}});
const ride=async(s,a,b,n)=>{if(quick())n=3;for(let i=0;i<=n;i++){TUBE.u=lerp(a,b,a<b?ease.in(i/n):ease.out(i/n));await s.wait(1);}if(b>.9)TUBE.u=-1;};
extendMap('depot',{objects:[['fi_far_tube',57,18,{talk:async s=>{const n=num('fi_far_tube');
  if(flag('fi_far_tubebug'))return s.read('The sticker on the little door says *THANK YOU* now.');
  if(n<4){const has=hasItem('berry');const i=await s.choose(null,n?'':'A glass pipe with a little door. The sticker says: *PUT SOMETHING IN.*',has?['Put in a berry','Knock on it','Leave it']:['Knock on it','Leave it'],{cancel:has?2:1});
    if(!has||i===1){if(!has&&i===1||has&&i===2)return;s.sfx('knock');await s.wait(quick()?2:70);s.sfx('knock',{v:.4,r:1.4});await s.wait(quick()?2:30);return s.read('Something up there knocks *back.*');}
    if(i===2)return;s.take('berry',1);s.sfx('jar');await s.wait(quick()?2:20);s.sfx('whoosh');await ride(s,0,1,56);await s.wait(quick()?2:60);setFlag('fi_far_tube',n+1);
    if(n<3){s.sfx('whoosh',{r:.8});await ride(s,1,0,70);s.sfx('thud');TUBE.shake=1;await s.wait(quick()?2:14);TUBE.shake=0;TUBE.u=-1;if(n)s.sfx('paper');
      return s.read(['It\'s the same berry, with *one bite* out of it. A very *small* bite.','No berry this time. Just a note. It says: *"MORE."*','Another note: *"MORE PLEASE."* Somebody up there is learning *manners.*'][n]);}}
  s.sfx('snore');await s.wait(quick()?2:30);s.sfx('whoosh',{r:.55});await ride(s,1,0,130);s.sfx('slam',{v:.6});s.shake(2,10);TUBE.shake=1;await s.wait(quick()?2:24);TUBE.shake=0;
  const c=await s.choose(null,n<4?'This time it\'s an *aphid.* It\'s as round as the pipe, and it has berry on its face.':'The aphid comes down again. It\'s still very *round.*',['Come with me','Go home, you']);TUBE.u=-1;
  if(c){s.sfx('whoosh',{r:.6});await ride(s,0,1,110);return s.read('Up it goes. You can hear it snoring all the way around the bend.');}
  setFlag('fi_far_tubebug');s.sfx('pop');await s.bug('aphid',46,{nick:'BURP'});await s.found('fi_far_tube');}}]]});
defFind('fi_far_tube',{map:'depot',at:[57,18],times:7,flags:{fi_far_tube:3},name:'WHO IS UP THE PIPE?',note:'You kept sending berries up a glass pipe. First you got a bite back, then a note, and then you got whoever was eating them.',pic:'bug:aphid'});

// ── the snow globe with this room in it ──
const GLOBE={snow:0,flakes:[],shot:null};
/** A small copy of the picture as it is right now */
const shoot=()=>{const c=GLOBE.shot||(GLOBE.shot=makeCanvas(VW,VH)),g=c.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(X.canvas,0,0,X.canvas.width,X.canvas.height,0,0,VW,VH);};
const globeBase=art('globebase',30,40,p=>{const W=ramp('#8a5638'),B=ramp('#d8a040'),K=[ramp('#4a78a8'),ramp('#b84c58'),ramp('#5a8a58')];K.forEach((r,i)=>{const y=36-i*4,x=3+i*1.6;p.rect(x,y,24-i*3,3,r[2]);p.rect(x,y,24-i*3,1,r[3]);p.rect(x+20-i*3,y+1,3,2,'#f4ead0');p.rect(x,y+3,24-i*3,1,r[0]);});
  p.gpoly([[8,22],[22,22],[24,28],[6,28]],W);p.rect(6,25,18,1,B[3]);p.rect(8,22,14,1,W[4]);p.rect(12,26,6,1,B[4]);p.outline('#2a1830');shade(p,15,39,14,2);});
const globeGlass=(g,x,y,r)=>{g.save();g.strokeStyle='rgba(28,24,60,.95)';g.lineWidth=Math.max(1,r*.05);g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.beginPath();g.arc(x,y,r,0,7);g.clip();const q=g.createRadialGradient(x-r*.3,y-r*.35,r*.2,x,y,r);q.addColorStop(0,'rgba(255,255,255,.06)');q.addColorStop(.75,'rgba(160,210,255,.12)');q.addColorStop(1,'rgba(200,235,255,.6)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore();g.save();g.strokeStyle='rgba(255,255,255,.85)';g.lineCap='round';g.lineWidth=r*.09;g.beginPath();g.arc(x,y,r*.78,Math.PI*1.08,Math.PI*1.36);g.stroke();g.lineWidth=r*.07;g.beginPath();g.arc(x,y,r*.78,Math.PI*1.43,Math.PI*1.47);g.stroke();g.restore();};
defObj('fi_far_globe',{w:1,h:1,solid:true,label:'Look',size:[16,42],light:{y:-28,r:46,c:'#d0ecff',a:.95},draw(g,x,y,t){put(g,globeBase(),x-7,y-38);const cx=x+8,cy=y-27,r=11;g.save();g.beginPath();g.arc(cx,cy,r,0,7);g.clip();g.fillStyle='#5c5494';g.fillRect(cx-r,cy-r,r*2,r*2);if(GLOBE.shot){g.imageSmoothingEnabled=true;g.drawImage(GLOBE.shot,VW/2-54,VH/2-54,108,108,cx-r,cy-r,r*2,r*2);g.imageSmoothingEnabled=false;}
  g.fillStyle='#fff';for(let i=0;i<9;i++){const a=t*(.01+i*.0013)+i*2.1;g.fillRect(Math.round(cx+Math.sin(a)*(3+i)),Math.round(cy-r+((t*.12+i*7)%(r*2))),1,1);}g.restore();globeGlass(g,cx,cy,r);}});
Scenes.register('fi_far_globe',{modal:true,enter(){this.sh=0;this.n=0;this.fl=[];const r=seeded(41);for(let i=0;i<90;i++){const a=r()*TAU,d=Math.sqrt(r())*124;this.fl.push({x:Math.cos(a)*d,y:92+r()*26,vx:0,vy:0,s:r()<.3?6:4});}},
  update(){if(quick()){if(this.t>3)Scenes.pop(1);return;}if(this.sh>0)this.sh--;
    if(Input.pressed('a')||Input.tap&&Input.tap.y<GH-40){Input.tap=null;this.sh=34;this.n++;Sfx('jar',{r:.8});Sfx('rumble',{v:.5});Fx.shake(5,34);for(const f of this.fl){f.vx=rnd(-5,5);f.vy=rnd(-7,-1);}}
    if(Input.pressed('b')){Sfx('back');Scenes.pop(this.n);return;}
    for(const f of this.fl){f.vx=f.vx*.96+Math.sin(this.t*.05+f.s*9+f.y*.03)*.03;f.vy=Math.min(.7,f.vy*.97+.035);f.x+=f.vx;f.y+=f.vy;const d=Math.hypot(f.x,f.y);if(d>128){f.x*=128/d;f.y*=128/d;f.vx*=-.4;if(f.y<0)f.vy=Math.abs(f.vy)*.3;}if(f.y>60&&f.y>Math.sqrt(Math.max(0,128*128-f.x*f.x))-(f.s>5?6:12)){f.vx*=.6;f.vy=0;}}},
  draw(){X.fillStyle='rgba(12,8,30,.72)';X.fillRect(0,0,GW,GH);const k=ease.back(Math.min(1,this.t/16)),w=this.sh?Math.sin(this.sh*1.3)*this.sh*.35:0,cx=GW/2+w,cy=196,r=136*k;if(k<=0)return;X.save();X.beginPath();X.arc(cx,cy,r,0,7);X.clip();X.fillStyle='#5c5494';X.fillRect(cx-r,cy-r,r*2,r*2);if(GLOBE.shot){const p=World.player,c=World.cam,a=clamp(p.px+8-c.x,60,VW-60),b=clamp(p.py-c.y,60,VH-60);X.imageSmoothingEnabled=false;X.drawImage(GLOBE.shot,a-60,b-60,120,120,cx-r-w*.6,cy-r,r*2,r*2);}
    X.fillStyle='rgba(120,170,230,.14)';X.fillRect(cx-r,cy-r,r*2,r*2);X.fillStyle='#ffffff';for(const f of this.fl)X.fillRect(Math.round(cx+f.x*k),Math.round(cy+f.y*k),f.s,f.s);X.restore();globeGlass(X,cx,cy,r);
    const im=art('globefoot',112,34,p=>{const W=ramp('#8a5638'),B=ramp('#d8a040');p.gpoly([[18,0],[94,0],[108,22],[108,31],[4,31],[4,22]],W);p.rect(16,0,80,2,W[4]);p.rect(8,16,96,3,B[3]);p.rect(8,18,96,1,B[1]);p.rect(4,28,104,3,W[0]);p.rect(38,20,36,8,B[2]);p.rect(38,20,36,1,B[4]);p.rect(42,23,28,1,B[0]);p.rect(46,25,20,1,B[0]);p.outline('#2a1830');})();X.imageSmoothingEnabled=false;X.drawImage(im,cx-112*k,cy+118*k,224*k,68*k);
    if(!this.n&&this.t>20)TO(Input.mode==='touch'?'Tap the globe to shake it.':'Press '+Input.label('a')+' to shake it.',GW/2,36,22,'#f8f4dc','center');UI.footer([['a','Shake it'],['b','Put it back']]);}});
extendMap('deadletters',{objects:[['fi_far_globe',38,26,{talk:async s=>{const first=!foundIt('fi_far_globe');const n=await s.scene('fi_far_globe');
  if(!n)return first?s.read('The small person has the same bag as you.'):undefined;GLOBE.snow=2400;await s.wait(quick()?2:20);if(!first)return s.read('It starts to snow again. You did that.');await s.read('It starts to *snow.* Indoors. On *you.* You put the globe down very, very gently.');await s.found('fi_far_globe');}}]]});
also('deadletters','drawOver',(g,cx,cy,t)=>{if(fresh(GLOBE)){GLOBE.snow=0;GLOBE.flakes=[];}
  if(GLOBE.snow>0||GLOBE.flakes.length){if(Scenes.top.name==='world'){GLOBE.snow--;if(GLOBE.snow>0&&GLOBE.flakes.length<110&&t%2===0)GLOBE.flakes.push({x:cx+rnd(-20,VW+20),y:cy-6,z:rnd(.45,1),q:rnd(TAU),e:cy+rnd(30,VH)});for(const f of GLOBE.flakes){f.y+=f.z*.8;f.x+=Math.sin(t*.03+f.q)*.3;}GLOBE.flakes=GLOBE.flakes.filter(f=>f.y<cy+VH+8);}
    g.fillStyle='#ffffff';for(const f of GLOBE.flakes){g.globalAlpha=.5+f.z*.5;const s=f.z>.8?2:f.z>.6?1.5:1;g.fillRect(Math.round(f.x*2)/2,Math.round(f.y*2)/2,s,s);}g.globalAlpha=1;}
  if(seenOn(38*16,26*16,30))shoot();});
defFind('fi_far_globe',{map:'deadletters',at:[38,26],name:'THE SNOW GLOBE',note:'There was a tiny room in it, and a tiny you, holding a tiny snow globe. You shook it, and then it snowed on the real you.',
  pic:art('globepic',38,38,p=>{p.rect(0,0,38,38,'#3a3468');p.ball(19,16,13,13,ramp('#6c8cc8'),{spec:false});p.ell(19,24,10,4,'#eef6ff');p.rect(17,15,5,6,'#d84838');p.rect(17,12,5,4,'#f6c8a0');p.rect(16,10,7,3,'#d84838');for(const[x,y]of[[10,12],[13,7],[24,8],[27,14],[12,18],[26,20],[20,5]])p.set(x,y,'#fff');p.curve(9,14,10,7,16,5,'#e8f8ff',1);p.gpoly([[10,28],[28,28],[31,35],[7,35]],ramp('#8a5638'));p.rect(8,32,22,1,'#d8a040');p.outline('#1c1838');})});

// ═════════ THE QUIET VILLAGE: one snail, in chalk ═════════
const CHALK=[null,'#f8d048','#f490b8'];
defObj('fi_far_snail',{w:2,h:1,flat:true,solid:false,label:'Look',size:[36,24],art(p,o){const W='#f4f2ee',G='#e4e2dc';
  const snail=(x,y,c,d,f=1)=>{const L=(...a)=>p.line(x+a[0]*f,y+a[1],x+a[2]*f,y+a[3],c);const dot=(i)=>!d||hash2(i,x)>d;for(let i=0;i<30;i++){const a=i/30*TAU*1.9,r=5.4-i*.16;if(dot(i))p.set(x+Math.cos(a)*r*f,y-5+Math.sin(a)*r,c);}if(dot(40))L(-7,2,6,2);L(6,2,9,-2);L(9,-2,10,-5);if(dot(41))L(9,-2,12,-4);p.set(x+10*f,y-6,c);if(dot(42))p.set(x+12*f,y-5,c);L(-7,2,-9,1);};
  snail(11,18,o.k?W:G,.12);if(o.hat){const H='#f8f6f0';p.line(17,10,25,10,H);p.rect(19,4,5,6,o.k===1?'#f490b8':'#f8d048');p.line(19,4,23,4,H);p.line(18,4,18,9,H);p.line(24,4,24,9,H);}if(o.k===2)snail(26,19,CHALK[2],0,-1);if(o.k===1){p.ring(28,8,4,4,CHALK[1],1);for(let i=0;i<8;i++){const a=i/8*TAU;p.line(28+Math.cos(a)*6,8+Math.sin(a)*6,28+Math.cos(a)*8,8+Math.sin(a)*8,CHALK[1]);}p.set(27,7,CHALK[1]);p.set(29,7,CHALK[1]);p.line(27,10,29,10,CHALK[1]);}else if(!o.k){p.rect(29,20,4,2,'#ffffff');p.rect(29,21,4,1,'#c8c4bc');p.outline('#9c988e');}}});
const chalkTalk=async s=>{const k=num('fi_far_chalk');if(k)return s.read(num('fi_far_chalkhat')?'Your drawing. Nobody has washed it off.':'You check that nobody is looking. Then you give the snail a *hat.*').then(()=>{if(num('fi_far_chalkhat'))return;setFlag('fi_far_chalkhat');s.sfx('rustle',{v:.6,r:1.4});World.refresh();});
  const i=await s.choose(null,'Somebody drew a *snail* here, in chalk. Then somebody tried to wash it off.',['Draw it a sun','Draw it a friend','Leave it'],{cancel:2});if(i===2)return;
  for(let n=0;n<4;n++){s.sfx('rustle',{v:.7,r:1.3});await s.wait(quick()?1:14);}setFlag('fi_far_chalk',i+1);World.refresh();s.sfx('chime',{v:.5});s.burst([37,13],'spark',6,{c:CHALK[i+1]});await s.wait(quick()?1:40);await s.read(i?'It isn\'t your best snail. But it\'s *pink.* Nothing else here is.':'It isn\'t your best sun. But it\'s *yellow.* Nothing else here is.');await s.found('fi_far_chalk');};
extendMap('quietvillage',{objects:[['fi_far_snail',36,13,{if:'!fi_far_chalk',talk:chalkTalk}],...[1,2].flatMap(k=>[0,1].map(hat=>['fi_far_snail',36,13,{k,hat,warm:19,if:()=>num('fi_far_chalk')===k&&!!num('fi_far_chalkhat')===!!hat,talk:chalkTalk}]))]});
defFind('fi_far_chalk',{map:'quietvillage',at:[37,13],quest:'c13_look',flags:{chapter:13,c13_team:1,c13_out:1},name:'A SNAIL IN CHALK',note:'Somebody drew a snail and somebody tried to wash it off. You drew something next to it, so it would not be alone.',
  pic:art('chalkpic',38,38,p=>{p.rect(0,0,38,38,'#c8c4bc');p.rect(0,18,38,1,'#a8a49c');p.rect(20,0,1,18,'#a8a49c');p.rect(12,19,1,19,'#a8a49c');for(let i=0;i<44;i++){const a=i/44*TAU*1.9,r=9-i*.17;p.set(16+Math.cos(a)*r,20+Math.sin(a)*r,'#fff');}p.line(5,30,26,30,'#fff');p.line(26,30,31,22,'#fff');p.line(31,22,32,17,'#fff');p.line(31,22,35,18,'#fff');p.ring(29,8,3.4,3.4,'#f8c828',1);for(let i=0;i<8;i++){const a=i/8*TAU;p.line(29+Math.cos(a)*5,8+Math.sin(a)*5,29+Math.cos(a)*7,8+Math.sin(a)*7,'#f8c828');}})});

// ═════════ AFTER THE END ═════════
// ── the Hall of Naps: a picture where it rains, and somebody who would like to get out of it ──
const WET={f:0,away:0,n:0,t:0};
/** k 0 to 3: nearer and nearer. 4: nobody. 5: on the way home, with an umbrella. f: which foot */
const hills=(k,f)=>art('hills'+k+f,48,44,p=>{const F=ramp('#c89430'),R='#d8483c',Y=ramp('#f4c430'),I='#2a2030',SK=ramp('#eac09c');
  p.rect(4,0,40,43,F[2]);p.rect(4,0,40,2,F[4]);p.rect(4,0,2,43,F[3]);p.rect(42,0,2,43,F[1]);p.rect(4,41,40,2,F[0]);for(const[x,y]of[[6,3],[41,3],[6,39],[41,39]])p.ball(x,y,2.2,2.2,F,{spec:true});for(let i=11;i<38;i+=4){p.set(i,2,F[1]);p.set(i,40,F[4]);}p.rect(9,4,30,35,F[0]);
  p.gpoly([[10,5],[38,5],[38,19],[10,19]],['#8494b4','#8c9cba','#96a6c2','#a2b2ca','#b0bed2'],{from:[10,19],to:[10,5]});for(const[x,y,r]of[[14,7,4],[20,6,5],[28,7,5],[33,6,4]]){p.ell(x,y,r,2.6,'#6c7a9c');p.ell(x-1,y-1,r-1,1.6,'#8292b2');}
  p.poly([[10,17],[16,11],[21,16],[27,10],[34,16],[38,13],[38,20],[10,20]],'#7088a8');p.line(16,11,13,14,'#8ea4c0');p.line(27,10,23,14,'#8ea4c0');
  p.poly([[10,20],[18,16],[29,17],[38,15],[38,26],[10,26]],'#6a9c68');p.poly([[10,25],[20,20],[30,22],[38,20],[38,32],[10,32]],'#5a9050');p.poly([[10,31],[22,26],[38,28],[38,38],[10,38]],'#4c8044');p.line(10,20,18,16,'#88b880');p.line(12,24,20,20,'#78ac68');p.line(12,30,22,26,'#68a058');
  p.poly([[31,16],[32,16],[27,20],[24,22],[26,25],[31,28],[30,32],[27,38],[17,38],[22,32],[25,29],[21,25],[20,22],[24,19]],'#c8a878');p.line(20,22,21,25,'#e0c494');p.line(22,32,17,38,'#e0c494');p.line(24,19,31,16,'#e0c494');
  p.rect(33,12,4,4,'#f0e4cc');p.rect(35,12,2,4,'#d0c0a4');p.poly([[32,12],[35,9],[38,12]],R);p.set(34,13,'#f8d860');p.set(34,14,'#f8d860');p.ell(14,34,3.6,2,'#6c9cc4');p.ell(13.6,33.6,2.6,1,'#98c0dc');p.ball(12,23,2,2.4,ramp('#3c7848'));p.ball(35,25,2.4,3,ramp('#3c7848'));
  if(k===0){p.rect(28,17,1,2,Y[3]);p.set(28,16,Y[4]);p.set(28,19,R);}
  if(k===1){p.rect(22,19,2,4,Y[3]);p.set(23,20,Y[1]);p.rect(22,18,2,1,Y[4]);p.set(22,20,SK[3]);p.set(f?22:23,23,R);p.set(f?23:22,22,R);}
  if(k===5){p.rect(22,20,2,3,Y[3]);p.set(23,21,Y[1]);p.set(f?22:23,23,R);p.rect(20,18,6,1,'#5c78d8');p.rect(21,17,4,1,'#88a0f0');p.set(23,16,I);p.set(23,19,I);}
  if(k===2){p.gpoly([[25,24],[29,24],[31,32],[23,32]],Y);p.ball(27,22.5,3,3,Y);p.rect(25,21,3,3,SK[3]);p.set(25,22,I);p.set(27,22,I);p.rect(24,32+(f?0:1),2,2,R);p.rect(28,32+(f?1:0),2,2,R);p.line(27,25,27,31,Y[1]);p.set(28,27,I);p.set(28,29,I);}
  if(k===3){p.gpoly([[17,29],[21,25],[29,25],[33,30],[34,38],[15,38]],Y);p.ball(25,17,8,8.6,Y);p.poly([[17,17],[16,21],[20,25],[30,25],[34,20],[33,16]],Y[2]);p.ball(24.5,18.5,5.4,5.6,SK);p.rect(21,17,2,3,'#fff');p.rect(26,17,2,3,'#fff');p.rect(22,18,1,2,I);p.rect(26,18,1,2,I);p.rect(23,20,2,1,SK[1]);p.curve(22,22,24,24,27,22,'#a84858',1);p.set(20,21,'#f0a090');p.set(29,21,'#f0a090');p.line(25,27,25,37,Y[1]);p.rect(26,30,2,2,I);p.rect(26,35,2,2,I);
    p.limb(f?[[32,31],[36,27],[36,22]]:[[32,31],[35,27],[33,22]],2.2,2,Y);p.ball(f?36:33,20,2,2.2,SK);}
  p.outline('#2a1c18');})();
/** Where the wet feet went: out of the picture, along the wall, and down past the shelves to the door */
const FEET=[];for(const[x0,y0,x1,y1]of[[184,55,156,55],[150,64,150,214],[156,228,184,236]]){const d=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.floor(d/9));for(let i=0;i<n;i++){const k=i/n,v=Math.abs(y1-y0)>Math.abs(x1-x0),o=FEET.length%2?3:-3;FEET.push([lerp(x0,x1,k)+(v?o:0),lerp(y0,y1,k)+(v?0:o),v]);}}
defObj('fi_far_wet',{w:3,h:1,solid:true,label:'Look',size:[48,38],draw(g,x,y,t){const k=num('fi_far_walk'),q=!Script.running&&World.player.dir==='up';put(g,hills(k,k===3?(t>>4)%2:q||k===4?0:(t>>3)%2),x,y-47);
  for(let i=0;i<16;i++){const u=(i*37+t*1.5)%33,v=(i*11.3+7-u*.18+28)%28;g.fillStyle=i%3?'#dce8f890':'#ffffffb0';g.fillRect(Math.round(x+10+v),Math.round(y-42+u),1,Math.min(3,33-u));}
  if(t%7===0||WET.d!==undefined){if(t%7===0)WET.d=[hash2(t,1)*24,hash2(t,2)*8];g.fillStyle='#ffffffa0';g.fillRect(Math.round(x+12+WET.d[0]),y-18+Math.round(WET.d[1]),2,1);}}});
/** After a while they come back, and they don't come back with nothing */
const wetHome=()=>num('fi_far_walk')===4&&G.stats.steps-num('fi_far_wetat')>=90&&setFlag('fi_far_walk',5);
extendMap('po_hall',{objects:[['fi_far_wet',10,2,{light:{y:-24,r:30,c:'#fff0c0'},talk:async s=>{let k=num('fi_far_walk');
  if(k===4)return s.read('The picture is *empty.* It is still raining in there.');
  if(k===5){const f=!num('fi_far_brolly');setFlag('fi_far_brolly');return s.read(f?'The person is back in the picture, walking home. They have an *umbrella* now.':'It is still raining. They are almost *home.*');}
  let see='It is *raining* in this picture. '+['Far away, somebody is out for a walk.','Somebody in a yellow coat is out for a walk.','Somebody in a yellow coat is looking at you.','Somebody in a yellow coat is waving at you.'][k];
  for(;;){const i=await s.choose(null,see,['Look away for a second','Keep looking'],{cancel:1});if(i)return s.read(k===3?'They wave. You wave back. It would be *rude* not to.':'You look. Nobody moves. It is a *picture.*');
    s.face('player','down');await s.wait(quick()?2:30);
    if(k<3){for(let n=0;n<3;n++){s.sfx('step',{v:.5});await s.wait(quick()?1:12);}setFlag('fi_far_walk',++k);await s.wait(quick()?1:16);s.face('player','up');await s.wait(quick()?2:20);see=['','They are *closer.* You are pretty sure.','They are a *lot* closer. You can see the buttons on the coat.',''][k];continue;}
    s.sfx('splash',{v:.5});setFlag('fi_far_walk',4);setFlag('fi_far_wetat',G.stats.steps);WET.n=0;for(let n=0;n<FEET.length;n++){WET.n=n+1;if(n%2===0)s.sfx('step',{v:.5*(1-n/FEET.length)});if(n===3)World.player.dir='left';await s.wait(quick()?1:n<8?9:5);}
    s.sfx('door',{v:.4});await s.wait(quick()?2:30);s.face('player','up');await s.wait(quick()?2:24);await s.read('The picture is *empty.* The floor is *wet.*');return s.found('fi_far_wet');}}}]]});
also('po_hall','update',W=>{if(fresh(WET)){WET.n=FEET.length;WET.away=0;wetHome();}if(Script.running)return;if(W.player.dir==='down'){if(++WET.away===110&&num('fi_far_walk')<2)setFlag('fi_far_walk',num('fi_far_walk')+1);}else WET.away=0;});
also('po_hall','drawUnder',(g,cx,cy)=>{if(num('fi_far_walk')!==4)return;for(let i=0;i<Math.min(WET.n,FEET.length);i++){const[x,y,v]=FEET[i],a=Math.round(x),b=Math.round(y);g.fillStyle='#24447c98';if(v){g.fillRect(a-1,b-2,3,4);g.fillRect(a-1,b-4,3,1);g.fillStyle='#e8f4ffc0';g.fillRect(a-1,b,1,2);}else{g.fillRect(a-2,b-1,4,3);g.fillRect(a+3,b-1,1,3);g.fillStyle='#e8f4ffc0';g.fillRect(a-2,b-1,2,1);}}});
defFind('fi_far_wet',{map:'po_hall',at:[11,2],flags:{gameDone:1,chapter:14},name:'IT IS RAINING IN THERE',note:'It was raining in a picture, and somebody was walking in it. They got closer when you looked away. Then the picture was empty and the floor was wet.',pic:()=>hills(2,0)});

// ── a gap in the trees, a hill, and stars nobody has joined up yet ──
const STARS=(()=>{const r=seeded(23),L=[];for(let j=0;j<4;j++)for(let i=0;i<7;i++){if(r()<.16&&j)continue;L.push([44+i*65+(r()-.5)*40+(j%2)*10-8,58+j*76+(r()-.5)*44,r()<.3?3:r()<.6?2:1]);}return L;})();
const NAMES=['THE BIG SNACK','A DOG, SORT OF','THE LEFT SHOE','THE ITCH','THE BENT SPOON'],mySky=()=>{try{return JSON.parse(G.flags.fi_far_sky||'[]');}catch(e){return[];}};
const starPts=(g,x,y,m,t,i)=>{const b=.75+.25*Math.sin(t*.05+i*2.3),s=m;g.fillStyle='#fff';g.globalAlpha=b;g.fillRect(x-s/2,y-s/2,s,s);if(m>1){g.globalAlpha=b*.7;g.fillRect(x-s*1.4,y-.5*(s>2?1:.8),s*2.8,s>2?1.4:1);g.fillRect(x-.5*(s>2?1:.8),y-s*1.4,s>2?1.4:1,s*2.8);}g.globalAlpha=1;};
Scenes.register('fi_far_stars',{enter(){this.path=[];this.cur=STARS.findIndex(q=>q[0]>210&&q[1]>150);this.end=0;},
  go(dx,dy){const[x,y]=STARS[this.cur];let best=-1,bd=1e9;STARS.forEach(([a,b],i)=>{if(i===this.cur)return;const u=(a-x)*dx+(b-y)*dy,v=Math.abs((a-x)*dy)+Math.abs((b-y)*dx);if(u<8||v>u*1.5)return;const d=u+v*1.8;if(d<bd){bd=d;best=i;}});if(best>=0){this.cur=best;Sfx('tick',{v:.6});}},
  add(){const P=this.path,c=this.cur;if(P.length&&P[P.length-1]===c){if(P.length>2){this.end=1;Sfx('light');}else Sfx('deny',{v:.5});return;}if(P.length>8){Sfx('deny');return;}P.push(c);note([0,2,4,7,9,12,14,16,19][P.length-1]-5,.6);},
  update(){if(quick()){if(this.t>3)Scenes.pop([0,1,2,8]);return;}if(this.end){if(++this.end>80)Scenes.pop(this.path);return;}
    for(const[d,x,y]of[['left',-1,0],['right',1,0],['up',0,-1],['down',0,1]])if(Input.repeat(d))this.go(x,y);
    if(Input.tap&&Input.tap.y<GH-34){const t=Input.tap;let b=-1,bd=40;STARS.forEach(([x,y],i)=>{const d=Math.hypot(x-t.x,y-t.y);if(d<bd){bd=d;b=i;}});if(b>=0){Input.tap=null;this.cur=b;this.add();return;}}
    if(Input.pressed('a')){this.add();return;}if(Input.pressed('b')){if(this.path.length){this.path.pop();Sfx('back');}else{Sfx('back');Scenes.pop(null);}}},
  draw(){const t=this.t;X.imageSmoothingEnabled=false;X.drawImage(art('nightsky',240,216,p=>{const C=['#0c1034','#121848','#1a2058','#262c6c','#363a80'];for(let y=0;y<216;y++)for(let x=0;x<240;x++){const v=y/216*4+vnoise(x/40,y/26,4)*.9-.3,i=clamp(Math.floor(v),0,3),f=v-i,b=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5][(y&3)*4+(x&3)]/16;p.set(x,y,f>b?C[i+1]:C[i]);}for(let i=0;i<150;i++)p.set(hash2(i,1)*240,hash2(i,2)*200,i%5?'#5860a0':'#8c94d0');for(let i=0;i<240;i++){const h=8+Math.abs(Math.sin(i*1.7)*5)+hash2(i,9)*6;p.rect(i,216-h,1,h,i%3?'#14243c':'#1c3048');}})(),0,0,GW,GH);
    const P=this.path.map(i=>STARS[i]),k=this.end?clamp(this.end/40,0,1):0;X.lineCap='round';const line=(w,c,a)=>{X.globalAlpha=a;X.strokeStyle=c;X.lineWidth=w;X.beginPath();P.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));X.stroke();X.globalAlpha=1;};if(P.length>1){line(8+k*6,'#88b0ff',.18+k*.2);line(2,'#dce8ff',.9);}
    if(!this.end&&P.length){const a=P[P.length-1],b=STARS[this.cur];X.globalAlpha=.4;X.setLineDash([4,6]);X.strokeStyle='#dce8ff';X.lineWidth=2;X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.stroke();X.setLineDash([]);X.globalAlpha=1;}
    STARS.forEach(([x,y,m],i)=>{const on=this.path.includes(i);if(on){X.globalAlpha=.3;X.fillStyle='#a8c8ff';X.beginPath();X.arc(x,y,13+Math.sin(t*.1+i)*2,0,7);X.fill();X.globalAlpha=1;}starPts(X,x,y,m*2+(on?3:1),t,i);});
    if(!this.end){const PICK=Input.mode==='touch'?'Tap':'Pick',[x,y]=STARS[this.cur];X.strokeStyle='#f8d048';X.lineWidth=3;X.beginPath();X.arc(x,y,17+Math.sin(t*.12)*1.5,0,7);X.stroke();const last=this.path.length>2&&this.path[this.path.length-1]===this.cur;TO(last?PICK+' this star again to finish.':this.path.length?'Where does it go next?':PICK+' a star to start.',GW/2,GH-46,22,'#f8f4dc','center');UI.footer([['a',last?'Done':'Connect'],['b',this.path.length?'Undo':'Stop']]);}}});
const lieDown=async s=>{if(await s.choose(null,foundIt('fi_far_stars')?'The flat patch of grass. It still fits you.':'The grass is flat here, in the shape of a person. It\'s exactly your *size.*',['Lie down','Not now'],{cancel:1}))return;
  s.bars(true);s.sfx('grass');s.face('player','up');await s.pan(13,7,quick()?2:50);await s.wait(quick()?1:20);await s.fadeOut(quick()?1:24);s.bars(false);const p=Scenes.push('fi_far_stars');Fx.cover=0;const path=await p;await s.camBack(1);if(!path)return s.read('You look at them for a while. They look back.');
  const i=await s.choose(null,foundIt('fi_far_stars')?'':'That\'s something. But what *is* it?',NAMES),L=mySky();L.push([i,path]);while(L.length>3)L.shift();setFlag('fi_far_sky',JSON.stringify(L));s.bars(true);await s.pan([12,15.5,7][L.length-1]||12,8,quick()?2:50);s.sfx('chime',{v:.6});await s.wait(quick()?2:50);await s.read(`From now on it's called *${NAMES[i]}.* You can just *do* that. Nobody checks.`);await s.camBack(quick()?2:30);s.bars(false);await s.found('fi_far_stars');};
defObj('fi_far_flat',{w:2,h:2,flat:true,solid:false,label:'Look',size:[34,42],art(p){const D='#4c8c44',M='#5c9c4c',L='#90c868';
  p.ell(17,6,4.6,4.8,D);p.gpoly([[11,11],[23,11],[22,26],[12,26]],[D,D,D,D,D]);p.limb([[12,13],[6,17],[3,23]],2.4,1.8,[D,D,D,D,D]);p.limb([[22,13],[28,17],[31,23]],2.4,1.8,[D,D,D,D,D]);p.limb([[14,25],[12,33],[10,39]],2.8,2.2,[D,D,D,D,D]);p.limb([[20,25],[22,33],[24,39]],2.8,2.2,[D,D,D,D,D]);
  const q=p.d.slice(),has=(x,y)=>x>=0&&y>=0&&x<p.w&&y<p.h&&q[y*p.w+x]>>>24;for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){if(!has(x,y))continue;if(!has(x-1,y)||!has(x,y-1))p.set(x,y,'#3a7438');else if(hash2(x,y>>1)>.72)p.set(x,y,M);if(!has(x,y+1)||!has(x+1,y)){p.set(x+(has(x+1,y)?0:1),y+(has(x,y+1)?0:1),L);if(hash2(x,y)>.5)p.set(x+1,y-1,L);}}}});
defObj('fi_far_gap',{w:1,h:1,solid:true,z:2,label:'Look',size:[34,40],art(p){const G=ramp('#4a9a48'),D='#16301f';p.ell(17,22,11,15,D);p.rect(7,22,21,17,D);p.gpoly([[12,40],[14,24],[20,24],[24,40]],ramp('#c8a468'));p.poly([[14,24],[16,16],[19,16],[20,24]],'#6c6a48');p.ell(17,14,3,3,'#9cc4d8');p.ell(17,13,1.6,1.6,'#e8f4e0');
  for(const[x,y,r]of[[5,14,5],[4,24,5],[6,33,5],[29,13,5],[31,24,5],[28,33,5],[10,6,5],[24,6,5],[17,4,5]]){p.ball(x,y,r,r*.9,G,{});}for(let i=0;i<26;i++){const x=hash2(i,3)*34,y=hash2(i,4)*38;if(p.get(x,y)&&Math.hypot(x-17,(y-22)*.7)>10)p.set(x,y,G[4]);}p.outline('#142818');},
  over(g,x,y,t){for(let i=0;i<3;i++){const a=t*.02+i*2.1;g.globalAlpha=.5+.5*Math.sin(t*.07+i*2);g.fillStyle='#f8f4a0';g.fillRect(Math.round(x+8+Math.cos(a)*(5+i*2)),Math.round(y-18+Math.sin(a*1.3)*8),1,1);}g.globalAlpha=1;}});
extendMap('mosswick',{objects:[['fi_far_gap',51,6,{if:'gameDone',talk:async s=>{if(await s.choose(null,flag('fi_far_up')?'The gap in the trees.':'There\'s a gap between these trees. A little path goes *up*.',['Squeeze through','Not now'],{cancel:1}))return;setFlag('fi_far_up');s.sfx('rustle');await s.warp('kinghill',13,19,'up','fade');}}]],gates:{fi_far_gap:[51,7]}});
extendMap('kinghill',{objects:[['fi_far_flat',17,13,{if:'gameDone',talk:lieDown}]],exits:[{x:12,y:20,w:3,h:1,to:'mosswick',at:'fi_far_gap',dir:'down',fixed:true,if:'gameDone'}]});
/** What you drew stays up there */
also('kinghill','drawUnder',(g,cx,cy)=>{const c=World.cam,L=mySky(),t=World.t;if(!done()||!L.length)return;cx=c.x;cy=c.y;const top=x=>186+Math.pow((x-208)/208,2)*64;g.save();g.beginPath();g.moveTo(-20,-40);for(let x=-20;x<=440;x+=4)g.lineTo(x,top(x)-3);g.lineTo(440,-40);g.closePath();g.clip();
  L.forEach(([n,path],i)=>{const S=path.map(j=>STARS[j]),x0=Math.min(...S.map(q=>q[0])),x1=Math.max(...S.map(q=>q[0])),y0=Math.min(...S.map(q=>q[1])),y1=Math.max(...S.map(q=>q[1])),k=Math.min(.3,70/Math.max(1,x1-x0),44/Math.max(1,y1-y0)),X0=cx*.45+[98,182,16][i]-(x0+x1)/2*k,Y0=cy*.3+[96,88,92][i]-(y0+y1)/2*k,Q=S.map(([x,y])=>[X0+x*k,Y0+y*k]);
    g.lineCap='round';for(const[w,co,a]of[[3,'#a8c8ff',.2],[1,'#e8f0ff',.85]]){g.globalAlpha=a;g.strokeStyle=co;g.lineWidth=w;g.beginPath();Q.forEach(([x,y],j)=>j?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}g.globalAlpha=1;Q.forEach(([x,y],j)=>starPts(g,x,y,2,t,j+i*3));T(NAMES[n],cx*.45+[98,182,16][i],Math.max(...Q.map(q=>q[1]))+13,9,'#e8d8ff','center');});g.restore();g.globalAlpha=1;});
defFind('fi_far_stars',{map:'kinghill',at:[17,13],flags:{gameDone:1,c14_hilldone:1,chapter:14},name:'YOUR OWN STARS',note:'You connected some stars and gave them a name. Now that is what they are called. Nobody checks.',
  pic:art('starpic',38,38,p=>{for(let y=0;y<38;y++)p.rect(0,y,38,1,y<14?'#121848':y<27?'#1a2058':'#262c6c');for(let i=0;i<24;i++)p.set(hash2(i,1)*38,hash2(i,2)*38,'#5860a0');const L=[[6,26],[14,15],[23,19],[31,8],[33,24],[23,19]];p.path(L,'#a8c0f8');for(const[x,y]of L){p.rect(x-1,y,3,1,'#fff');p.rect(x,y-1,1,3,'#fff');}})});

const {txt:TXT,BOLD:FAT}=window.WEIRD_KIT;
// ── Lilyport: somebody lives down there, and her show is on ──
defChar('fi_far_diver',{skin:'#f0c4a0',hair:'#d8d4dc',hairStyle:'bun',hat:'mushroom',hatC:'#f4f0f8',hatC2:'#f0588c',hatC3:'#58b8d8',glasses:'round',glassesC:'#e85a70',top:'robe',topC:'#c86a9a',topC2:'#f8d8e4',beltC:'#f8d8e4',shoes:'#f890b0',build:'old',age:2,lash:true,brow:'angry',eyeC:'#4a6a8a',backdrop:['#4898b8','bubbles'],pose:'hip'});
Object.assign(GEAR.hat,{fi_far_swimcap:{name:'FLOWERY SWIM CAP'}});Object.assign(Chars.looks.hat,{fi_far_swimcap:{hat:'mushroom',hatC:'#f4f0f8',hatC2:'#f0588c',hatC3:'#58b8d8'}});
const TUB={up:0,on:false,ring:0,pull:0},TX=226,TY=733;
const tubArt=f=>art('chair'+f,62,52,p=>{const S=ramp('#f0c4a0'),C=ramp('#58b8d8'),A=ramp('#c8506c'),R=ramp('#b87aa8'),W=ramp('#8a5a38'),G=['#c8f0ff','#a8d8ff','#e8fbff'][f];
  p.ball(20,24,14,17,A,{});p.rect(7,24,27,12,A[2]);for(const[x,y]of[[10,16],[30,16],[9,24],[31,25],[20,9]]){p.ell(x,y,1.3,1.3,A[4]);p.set(x,y,'#f8e070');}
  p.gpoly([[11,30],[13,25],[27,25],[29,30],[31,44],[9,44]],R);p.line(20,26,20,40,R[4],1);p.poly([[16,25],[20,30],[24,25]],'#f8d8e4');p.ball(20,19,7.4,7.2,S,{});p.ball(20,11.5,8.6,6.4,ramp('#f4f0f8'),{});p.rect(12,14,17,2,'#58b8d8');p.rect(12,15,17,1,'#3888b0');for(const[x,y,c]of[[14.5,10,'#f0588c'],[20,7.5,'#f8c830'],[26,10,'#f0588c'],[20,12,'#58b8d8']]){p.ell(x,y,2.1,1.9,c);p.set(x,y,'#ffffff');}
  for(const x of[16.5,23.5]){p.ell(x,19,2.8,2.6,'#2c3a68');p.ell(x,19,1.9,1.7,'#e8fbff');}p.rect(17,19,1,2,'#1a1430');p.rect(24,19,1,2,'#1a1430');p.line(14,15,18,16.6,'#a8a0b8');p.line(26,15,22,16.6,'#a8a0b8');p.rect(18,24,5,1,'#a03848');p.set(17,25,'#a03848');p.set(23,25,'#a03848');
  p.ball(7,34,4.6,4.4,A,{});p.ball(33,34,4.6,4.4,A,{});p.rect(3,35,8,12,A[2]);p.rect(3,35,2,12,A[3]);p.rect(29,35,8,12,A[1]);p.rect(9,42,22,6,A[2]);p.rect(9,42,22,1,A[4]);p.ball(31,31,2,1.8,S,{});p.rect(31,27,2,4,'#2c3048');p.set(31,27,'#f05050');
  p.rect(43,41,16,3,W[3]);p.rect(43,43,16,1,W[1]);p.rect(45,44,2,6,W[2]);p.rect(55,44,2,6,W[1]);const T_=ramp('#c89a58');p.rect(42,25,18,16,T_[2]);p.rect(42,25,18,1,T_[4]);p.rect(42,25,1,16,T_[3]);p.rect(59,25,1,16,T_[1]);p.rect(44,27,11,11,'#1c2848');p.rect(45,28,9,9,G);if(f===0){p.ball(49,33,2,2,ramp('#f0a060'));p.rect(47,35,5,2,'#5870c8');}else if(f===1){p.rect(46,33,7,3,'#f8b0c8');p.rect(46,32,7,1,'#ffffff');p.set(49,30,'#e84848');}else{p.rect(47,30,2,3,'#2c4888');p.rect(51,30,2,3,'#2c4888');p.rect(47,35,5,1,'#2c4888');}p.rect(57,28,1,1,'#5a3a20');p.rect(57,31,1,1,'#5a3a20');p.line(50,25,45,18,'#c8d0dc');p.line(51,25,56,17,'#c8d0dc');p.outline('#2c2444');});
defObj('fi_far_rod',{w:1,h:1,solid:false,label:'Look',size:[16,30],draw(g,x,y,t,o){const im=art('rodpost',16,30,p=>{const W=ramp('#8a5a38');p.rect(4,10,3,19,W[2]);p.rect(4,10,1,19,W[3]);p.line(4,11,1,6,W[2],2);p.line(6,11,10,6,W[1],2);p.outline('#33201c');shade(p,6,28,5,1.6);})();put(g,im,x,y-30);
  const j=TUB.pull?Math.sin(t*1.9)*2:TUB.ring>0?Math.sin(t*1.2)*1.6:Math.sin(t*.05)*.5,bx=x+22,by=y-28+j+TUB.pull*7,P=(c,w,o=0)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-4,y-10+o);g.quadraticCurveTo(x+10,y-34+o,bx,by+o);g.stroke();};P('#33201c',3.4);P('#c88848',1.8);P('#f0c078',.7,-.5);
  g.fillStyle='#33201c';g.fillRect(x-7,y-12,7,4);g.fillStyle='#d8483c';g.fillRect(x-6,y-11,5,2);g.strokeStyle='rgba(240,250,255,.8)';g.lineWidth=.6;g.beginPath();g.moveTo(bx,by);g.lineTo(TX,TUB.up>.3?TY-40*TUB.up+6:TY+2);g.stroke();
  g.save();g.translate(bx-6,by+1);g.rotate(TUB.ring>0||TUB.pull?Math.sin(t*1.2+1)*.6:0);g.drawImage(art('bell',9,10,p=>{const B=ramp('#e8b838');p.gpoly([[3,1],[6,1],[7,5],[8,7],[1,7],[2,5]],B);p.rect(3,2,1,4,B[4]);p.set(4,8,B[1]);p.set(4,0,B[2]);p.outline('#5a3818');})(),-4,-1);g.restore();
  if(o.o.shut){const s=art('tvison',46,14,p=>{const W=ramp('#f0e4c4');p.rect(1,3,44,10,W[3]);p.rect(1,3,44,1,W[4]);p.rect(1,12,44,1,W[1]);TXT(p,'TV IS ON',23,6,'#b83838',FAT,.5);p.outline('#4a3020');p.set(6,1,'#4a3020');p.set(39,1,'#4a3020');})();put(g,s,x-19,y-14);}}});
const bubbles=async(s,n)=>{for(let i=0;i<n;i++){if(i%9===0)s.sfx('bubble',{r:rnd(.8,1.3),v:.6});for(let k=0;k<2;k++)World.parts.push({k:'dot',x:TX+rnd(-16,16),y:TY+rnd(-4,5),t:0,life:16,vx:0,vy:-.3,c:pick(['#e8fbff','#a8e0f4','#ffffff']),g:0,s:pick([1,2,3])});await s.wait(1);}};
const rodTalk=async s=>{if(flag('fi_far_diver'))return s.read('The sign says: *TV IS ON.* The bell is ringing again. Still no *soup.*');
  if(await s.choose(null,'A fishing rod, and nobody holding it. The little *bell* on the line is ringing.',['Pull it in','Leave it'],{cancel:1}))return s.read('The bell rings again. It sounds *annoyed.*');TUB.pull=1;s.sfx('squeak');await s.wait(quick()?2:50);
  s.bars(true);s.sfx('squeak',{r:.6});await bubbles(s,quick()?2:60);TUB.on=true;s.sfx('splash',{r:.6});for(let i=0;i<=(quick()?2:70);i++){TUB.up=ease.back(i/(quick()?2:70));if(i%14===0&&!quick())World.burst(TX+rnd(-24,24),TY,'drop',8,{c:'#d8f4ff',g:.12});await s.wait(1);}TUB.up=1;TUB.pull=0;await s.wait(quick()?2:60);s.bars(false);
  const N={name:'LADY IN A CHAIR'};const i=await s.choose('fi_far_diver','Do you *mind?* That bell is for my *soup.* Are you the soup?',['No.','Yes.'],N);await s.say('fi_far_diver',i?'You\'re very *tall* for soup.':'Then I don\'t see why you came.',N);
  await s.gear('hat','fi_far_swimcap',false,{text:'She gives you a *FLOWERY SWIM CAP.* You can\'t visit people in a *lake* looking like that.'});s.bars(true);s.sfx('bubble',{r:.6});for(let i=0;i<=(quick()?2:90);i++){TUB.up=1-ease.in(i/(quick()?2:90));if(i%12===0)World.burst(TX+rnd(-20,20),TY,'drop',4,{c:'#d8f4ff',g:.1});await s.wait(1);}
  TUB.on=false;TUB.up=0;await bubbles(s,quick()?2:40);setFlag('fi_far_diver');World.refresh();s.sfx('knock');await s.wait(quick()?2:20);s.bars(false);await s.found('fi_far_diver');};
extendMap('lilyport',{objects:[['fi_far_rod',14,43,{if:()=>done()&&!flag('fi_far_diver'),talk:rodTalk}],['fi_far_rod',14,43,{shut:1,if:()=>done()&&!!flag('fi_far_diver'),talk:rodTalk}]]});
also('lilyport','update',W=>{if(!done())return;if(TUB.ring>0)TUB.ring--;else if(W.t%230===0){TUB.ring=46;const p=W.player;if(idle()&&Math.abs(p.x-14)+Math.abs(p.y-43)<9){Sfx('bell',{v:.35,r:1.5});}}if(TUB.ring===30&&idle()&&Math.abs(W.player.x-14)+Math.abs(W.player.y-43)<9)Sfx('bell',{v:.25,r:1.5});});
also('lilyport','drawUnder',(g,cx,cy,t)=>{if(!done()||cx>TX+60||cy>TY+20)return;if(TUB.on){const h=46*TUB.up,im=tubArt([0,0,1,2][Math.floor(t/45)%4])(),b=Math.sin(t*.06);g.save();g.beginPath();g.rect(TX-40,TY-70,80,74);g.clip();g.drawImage(im,TX-31,Math.round((TY+4-h+b)*2)/2);g.restore();g.strokeStyle='rgba(230,250,255,.85)';g.lineWidth=1;g.beginPath();g.ellipse(TX,TY+3,32+Math.sin(t*.1)*1.5,3.6,0,0,7);g.stroke();}
  else if(t%26<13){g.fillStyle='rgba(235,252,255,.8)';for(let i=0;i<4;i++){const q=(t*.5+i*13)%30;g.fillRect(Math.round(TX-8+i*5+Math.sin(i*4)*3),Math.round(TY+4-q*.25),1+(i&1),1+(i&1));}}
  if(!TUB.on){const f=[.16,.26,.12,.3,.2,.24][Math.floor(t/11)%6],q=g.createRadialGradient(TX+4,TY+1,1,TX+4,TY+1,26);q.addColorStop(0,`rgba(190,240,255,${f*2})`);q.addColorStop(1,'rgba(150,220,255,0)');g.save();g.scale(1,.5);g.translate(0,TY+1);g.fillStyle=q;g.fillRect(TX-24,TY-28,56,56);g.restore();g.strokeStyle='rgba(235,252,255,.5)';g.lineWidth=.8;const r=(t%90)/90;g.globalAlpha=1-r;g.beginPath();g.ellipse(TX,TY+3,3+r*14,1+r*4,0,0,7);g.stroke();g.globalAlpha=1;}});
defFind('fi_far_diver',{map:'lilyport',at:[14,43],flags:{gameDone:1,chapter:14},name:'HER SHOW IS ON',note:'You pulled an armchair out of the lake. There was a lady in it, watching TV. She was waiting for soup. You were not the soup.',pic:()=>tubArt(0)()});

// ── Joad's Rest: a plate, some bread, and a ladder ──
const FILL={bread:['#e8b870','#f8dca8'],top:['#d89048','#f0b868'],cheese:['#f4c838','#fce080'],lettuce:['#68b848','#a0e070'],tomato:['#e04838','#f88868'],pickle:['#78a038','#b0d060'],ham:['#f090a0','#fcc0c8'],egg:['#fbf4e4','#ffffff'],sock:['#5878d0','#a0b8f8'],donut:['#e878b0','#f8b8d8'],leaf:['#58a070','#90d0a0']},FILLS=Object.keys(FILL).slice(2),THICK={bread:17,top:17,cheese:9,lettuce:9,tomato:11,pickle:11,ham:8,egg:9,sock:13,donut:15,leaf:9},high=(S,n=S.length)=>S.slice(0,n).reduce((a,q)=>a+THICK[q.k],0);
const slab=k=>art('slab'+k,58,15,p=>{const[a,b]=FILL[k],R=ramp(a),y=3;
  if(k==='lettuce'||k==='leaf'){for(let i=0;i<52;i++){const h=Math.sin(i*.7+(k==='leaf'?1:0))*1.6;p.rect(3+i,y+4+h,1,4,R[i%5?2:1]);p.set(3+i,y+4+h,R[4]);}}
  else if(k==='cheese'){p.rect(3,y+3,52,4,R[2]);p.rect(3,y+3,52,1,b);p.rect(3,y+6,52,1,R[1]);p.poly([[36,y+6],[48,y+6],[42,y+11]],R[2]);p.poly([[10,y+6],[18,y+6],[14,y+9]],R[2]);for(const x of[9,22,31,50])p.ell(x,y+5,1.2,.9,R[1]);}
  else if(k==='tomato'||k==='pickle'){for(let i=0;i<3;i++){const x=4+i*17;p.rect(x,y+3,16,5,R[2]);p.rect(x,y+3,16,1,b);p.rect(x,y+7,16,1,R[1]);p.rect(x+2,y+5,12,1,b);p.set(x,y+3,0);p.set(x+15,y+3,0);}}
  else if(k==='egg'){p.ell(29,y+7,26,2.6,R[3]);p.rect(4,y+8,50,1,'#d0c8b8');p.ball(29,y+4,9,4,ramp('#f4b830'),{spec:true});}
  else if(k==='ham'){for(let i=0;i<52;i++){const h=Math.round(Math.sin(i*.35)*1);p.rect(3+i,y+4+h,1,3,R[2]);p.set(3+i,y+4+h,b);p.set(3+i,y+6+h,'#fbf0f0');}}
  else if(k==='sock'){p.rect(5,y+3,40,6,R[2]);p.rect(5,y+3,40,1,b);p.ball(46,y+6,6,3.4,R,{});for(let i=8;i<40;i+=8)p.rect(i,y+3,3,6,'#f8f4e8');p.rect(3,y+2,4,8,R[1]);p.ball(50,y+7,3,2,ramp('#e85a48'));}
  else if(k==='donut'){p.ball(29,y+6,26,4.6,ramp('#d89850'),{});p.ell(29,y+4,24,2.8,R[2]);p.ell(29,y+3.4,20,1.6,R[3]);for(let i=0;i<14;i++)p.rect(10+i*2.8,y+2+(i*7)%4,2,1,['#fff','#58c8f0','#f8e050','#78d058'][i%4]);}
  else{p.rect(3,y+(k==='top'?2:3),52,8-(k==='top'?0:1),R[3]);p.rect(2,y+4,54,4,R[2]);p.rect(4,y+(k==='top'?1:3),50,1,b);if(k==='top'){p.rect(8,y,42,2,R[3]);p.rect(12,y,34,1,R[4]);for(let i=0;i<9;i++)p.set(12+i*4,y+1+(i%2),'#fff4d8');}p.rect(2,y+8,54,1,R[1]);p.rect(3,y+9,52,1,R[1]);for(let i=0;i<8;i++)p.set(6+i*6.4,y+6+(i%2),R[1]);}
  p.outline('#4a2a24');});
defObj('fi_far_lunch',{w:3,h:1,solid:true,label:'Look',size:[62,72],draw(g,x,y,t){const im=art('lunch',62,74,p=>{const W=ramp('#a8703c'),L=ramp('#d8a860'),K=ramp('#f4f0e8');
  p.rect(43,2,3,64,L[2]);p.rect(43,2,1,64,L[4]);p.rect(55,2,3,64,L[1]);p.rect(55,2,1,64,L[3]);for(let y=6;y<60;y+=8){p.rect(43,y,15,2,L[3]);p.rect(43,y+2,15,1,L[0]);}
  p.rect(5,55,4,14,W[2]);p.rect(5,55,1,14,W[3]);p.rect(43,55,4,14,W[1]);p.rect(9,62,34,2,W[1]);for(let y=0;y<11;y++)for(let x=0;x<50;x++){const e=y>7?((x>>2)&1):0;if(y===10&&e)continue;const c=((x>>2)+(y>>2))&1;p.set(1+x,48+y,y<1?(c?'#ffffff':'#90b8f0'):y>5?(c?'#d0d8e8':'#4070b8'):(c?'#f8fafc':'#5890e0'));}
  p.ell(20,46,15,3.4,'#a8b0c4');p.ell(20,45,15,3.2,K[3]);p.ell(20,44.6,12,2.2,'#ffffff');p.poly([[11,36],[29,36],[30,44],[10,44]],'#f0b868');p.ball(13,36,3.4,2.8,ramp('#f0b868'),{});p.ball(27,36,3.4,2.8,ramp('#f0b868'),{});p.rect(12,36,16,7,'#fce4b4');p.rect(12,36,16,1,'#fff4d8');for(const[x,y]of[[15,38],[20,40],[24,38],[17,41]])p.set(x,y,'#e0b070');p.rect(37,38,5,9,'#e8483c');p.rect(37,38,1,9,'#f89080');p.rect(38,35,3,3,'#fbf4e4');p.outline('#3a2220');shade(p,26,69,24,2);shade(p,51,67,9,1.8);})();put(g,im,x-6,y-70);
  const b=num('fi_far_tall');if(b){const f=art('flagpost',26,24,p=>{p.rect(3,2,2,21,'#a8703c');p.rect(3,2,1,21,'#d8a860');p.gpoly([[5,2],[24,4],[24,12],[5,13]],ramp('#4878d0'));p.outline('#28223c');})();g.drawImage(f,x+34,y-88);T(String(b),x+48.5,y-78,9,'#fff','center');}}});
Scenes.register('fi_far_stack',{enter(){this.S=[{k:'bread',x:0}];this.cam=0;this.fall=[];this.over=0;this.lean=0;this.next();this.r=rint(0,99);},
  next(){const n=this.S.length;this.p={k:n%4===0?'bread':FILLS[(n*5+rint(0,8))%FILLS.length],a:rnd(TAU),y:-60,drop:false};},
  topY(){return 368-high(this.S)-THICK[this.p?this.p.k:'bread'];},
  finish(){this.over=1;const t=this.S[this.S.length-1];this.S.push({k:'top',x:t.x});Sfx('land');},
  update(){if(quick()){if(this.t>3)Scenes.pop(12);return;}const n=this.S.length,ty=this.topY();this.cam=lerp(this.cam,Math.max(0,190-ty),.08);this.lean*=.96;for(const f of this.fall){f.vy+=.35;f.y+=f.vy;f.x+=f.vx;f.r+=f.vr;}this.fall=this.fall.filter(f=>f.y+this.cam<GH+80);
    if(this.over){if(++this.over>110)Scenes.pop(this.S.length-2);return;}const p=this.p,sp=.026+Math.min(.03,n*.0011);if(!p.drop){p.a+=sp;p.x=Math.sin(p.a)*150;if(Input.pressed('b')){Sfx('back');this.finish();return;}if(Input.pressed('a')||Input.tap&&Input.tap.y<GH-34){Input.tap=null;p.drop=true;p.v=0;p.y=ty-120;Sfx('drop',{v:.6});}}
    else{p.v+=.9;p.y+=p.v;if(p.y>=ty){const top=this.S[n-1],d=p.x-top.x;if(Math.abs(d)<46){this.S.push({k:p.k,x:Math.abs(d)<7?top.x:p.x,sq:8});this.lean=d*.05;if(Math.abs(d)<7){note([0,2,4,5,7,9,11,12][n%8]-2,.6);}else Sfx('land',{r:rnd(1.1,1.4)});this.next();}
      else{this.fall.push({k:p.k,x:p.x,y:ty,vx:Math.sign(d)*2.4,vy:-3,vr:Math.sign(d)*.08,r:0});Sfx('fall',{v:.5});this.finish();}}}
    for(const q of this.S)if(q.sq>0)q.sq--;},
  draw(){const t=this.t,c=this.cam,cx=GW/2,h=clamp(c/420,0,1);const q=X.createLinearGradient(0,0,0,GH);q.addColorStop(0,mixHex('#68b8e8','#141440',h));q.addColorStop(1,mixHex(h<.4?'#fbe0a8':'#a8d8f8',h<.4?'#a8d8f8':'#4868b8',h<.4?h/.4:(h-.4)/.6));X.fillStyle=q;X.fillRect(0,0,GW,GH);X.imageSmoothingEnabled=false;
    if(h>.35){X.fillStyle='#fff';for(let i=0;i<50;i++){X.globalAlpha=(h-.35)*1.5*(.4+.6*Math.abs(Math.sin(t*.02+i)));X.fillRect(hash2(i,1)*GW,(hash2(i,2)*GH*1.4+c*.12)%GH,2,2);}X.globalAlpha=1;}
    const cl=art('puffcloud',70,26,p=>{const W=ramp('#f0f6fc');p.ball(20,16,14,8,W,{});p.ball(36,12,14,11,W,{});p.ball(52,16,13,8,W,{});p.rect(10,20,50,3,W[3]);})();for(let i=0;i<9;i++){const y=150-i*110+c*.8;if(y>-60&&y<GH)X.drawImage(cl,((hash2(i,7)*600+t*.25*(1+i%3))%620)-140,y,140,52);}
    if(c>40){const gy=c*.8,b=art('goose'+(Math.floor(t/14)%2),40,22,p=>{const u=Math.floor(t/14)%2;p.ball(18,13,9,4.4,ramp('#c8b8a0'));p.line(26,12,33,8,'#5a4a40',2);p.ball(34,7,2.4,2,ramp('#4a3c38'));p.rect(36,7,3,1,'#f0a030');p.poly(u?[[13,11],[22,11],[15,1]]:[[13,13],[22,13],[14,21]],'#a89478');p.set(35,6,'#fff');p.outline('#2a2430');})();X.drawImage(b,GW-((t*1.4)%(GW+200))+40,gy,80,44);}
    if(c>330){const m=art('bigmoon',60,60,p=>{const M=ramp('#e8e4d0');p.ball(30,30,27,27,M,{});for(const[x,y,r]of[[20,22,5],[38,36,6],[34,18,3],[20,40,4]])p.ell(x,y,r,r*.8,M[2]);})();X.drawImage(m,330,c*.6-260,120,120);}
    X.fillStyle='#e8b070';X.fillRect(0,376+c,GW,400);X.fillStyle='#d89858';X.fillRect(0,376+c,GW,4);X.fillStyle='#a8703c';X.fillRect(60,378+c,360,16);X.fillStyle='#d09858';X.fillRect(60,378+c,360,4);X.fillStyle='#fbf8f0';X.beginPath();X.ellipse(cx,374+c,96,9,0,0,7);X.fill();X.strokeStyle='#8890a8';X.lineWidth=2;X.stroke();
    const N=this.S.length;let hh=0;this.S.forEach((s,i)=>{hh+=THICK[s.k];const y=368-hh+c;if(y<-40||y>GH+20)return;const sw=Math.sin(t*.04)*(i/N)*Math.min(12,N*.35)+this.lean*i*.6,k=s.sq>0?1+s.sq*.02:1;X.drawImage(slab(s.k)(),Math.round(cx+s.x+sw-58*k),Math.round(y+(k-1)*20),116*k,30/k);});
    if(!this.over){const p=this.p,y=p.drop?p.y+c:this.topY()-120+c;X.drawImage(slab(p.k)(),Math.round(cx+p.x-58),Math.round(y),116,30);}
    for(const f of this.fall){X.save();X.translate(cx+f.x,f.y+c+15);X.rotate(f.r);X.drawImage(slab(f.k)(),-58,-15,116,30);X.restore();}
    const m=this.S.length-(this.over?2:1);if(m>0)TO(String(m),20,60,34,'#fff8e0','left','head');if(!this.over&&!m)TO(Input.mode==='touch'?'Tap to drop it on top. Try not to miss.':'Press '+Input.label('a')+' to drop it on top.',GW/2,34,22,'#fff8e0','center');if(!this.over)UI.footer([['a','Drop'],['b',m?'That\'s enough':'Never mind']]);}});
const lunchTalk=async s=>{const best=num('fi_far_tall');if(await s.choose(null,best?`The plate is empty again. The flag says *${best}*.`:'A plate, one slice of bread, and a *ladder.*',['Make a sandwich','Not hungry'],{cancel:1}))return;
  const n=await s.scene('fi_far_stack')||0;if(n<1)return s.read('You eat one slice of bread, with bread on top.');
  await s.read(n<5?`*${n}* ${n===1?'thing':'things'} and two slices of bread. That's just lunch.`:n<8?`*${n}* things! You didn't even need the *ladder.*`:n<20?`*${n}* things! You climb up the ladder and start at the *top.*`:`*${n}* things! A *goose* flies around it. You climb up and start eating.`);
  s.sfx('crunch');await s.wait(quick()?1:16);s.sfx('crunch',{r:1.1});await s.wait(quick()?1:16);s.sfx('crunch',{r:.9});s.heal();if(n>=8&&!foundIt('fi_far_lunch'))await s.read('It takes the rest of the day. Your bugs help. One of them finds a *sock.*');
  if(n>best){setFlag('fi_far_tall',n);World.refresh();s.sfx('stamp');}if(n>=8)await s.found('fi_far_lunch');};
extendMap('joadsrest',{objects:[['fi_far_lunch',12,40,{if:'gameDone',talk:lunchTalk}]]});
defFind('fi_far_lunch',{map:'joadsrest',at:[13,40],flags:{gameDone:1,chapter:14},name:'THE SANDWICH WITH A LADDER',note:'You made a sandwich so tall that you needed a ladder to eat it. You wrote the number on a flag. It can always be taller.',
  pic:art('lunchpic',38,38,p=>{for(let y=0;y<38;y++)p.rect(0,y,38,1,y<20?'#8cc8ec':'#c8e4f0');p.rect(0,33,38,5,'#e8b070');const L=['bread','lettuce','tomato','cheese','ham','bread','donut','pickle','egg','sock','top'];L.forEach((k,i)=>{const[a,b]=FILL[k],x=11+Math.round(Math.sin(i*1.3)*1.6),y=31-i*2.6;p.rect(x,y,16,2.6,a);p.rect(x,y,16,1,b);});p.line(31,4,28,34,'#a8703c');p.line(35,4,34,34,'#a8703c');for(let y=7;y<34;y+=4)p.line(30.6,y,34.8,y,'#d8a860');})});

// ── Mushi City: eight butterflies who are learning a song ──
const FLY={pos:[0,5,1,4,0,3,5,2],to:null,play:-1,hop:[0,0,0,0,0,0,0,0]},SONGS=[[0,5,1,4,0,3,5,2],[2,2,2,2,2,2,2,2],[0,0,4,4,5,5,4,3],[2,2,3,4,4,3,2,1],[0,1,2,0,0,1,2,0]],SEMI=[0,2,4,5,7,9],WX0=64*16+17,WY0=38*16-19,wireY=n=>WY0-n*5,flyX=i=>WX0+i*9;
const wings=(c,f)=>art('fly'+c+f,15,13,p=>{const R=ramp(c),K='#2a2038';if(f===1){p.poly([[7,9],[3,1],[6,0],[8,6]],R[3]);p.poly([[7,9],[11,1],[9,0],[7,6]],R[1]);p.rect(4,1,2,1,R[4]);p.poly([[7,10],[3,8],[6,7]],R[2]);p.poly([[7,10],[11,8],[8,7]],R[1]);}
  else{p.poly([[7,6],[2,1],[1,3],[2,6]],R[3]);p.poly([[7,6],[12,1],[13,3],[12,6]],R[2]);p.rect(1,1,3,3,R[3]);p.rect(11,1,3,3,R[2]);p.ell(4,8.4,2,1.8,R[2]);p.ell(10,8.4,2,1.8,R[1]);p.rect(2,2,2,1,R[4]);p.set(3,4,'#fff8e0');p.set(11,4,'#fff8e0');p.set(4,8,'#fff8e0');p.set(10,8,'#fff8e0');}
  p.rect(7,3,1,7,K);p.set(6,2,K);p.set(8,2,K);p.set(5,1,K);p.set(9,1,K);p.outline(K);})();
defObj('fi_far_wires',{w:6,h:1,solid:'#....#',label:'Look',size:[96,46],draw(g,x,y,t){const post=art('wirepost',9,50,p=>{const W=ramp('#7a8ca8'),B=ramp('#e0b040');p.rect(3,5,3,42,W[2]);p.rect(3,5,1,42,W[4]);p.rect(5,5,1,42,W[1]);for(let i=0;i<6;i++)p.rect(2,wireY(i)-38*16+46,5,2,W[1]);p.rect(1,45,7,3,W[1]);p.rect(1,45,7,1,W[3]);p.ball(4,3,2.4,2.4,B,{spec:true});p.outline('#28304a');shade(p,5,48,4,1.4);})();put(g,post,x+3,y-48);put(g,post,x+84,y-48);
  for(let n=0;n<6;n++){const q=wireY(n),b=FLY.play>=0&&FLY.pos[FLY.play]===n?Math.sin(t*1.5)*.7:0;g.strokeStyle='rgba(40,44,72,.9)';g.lineWidth=1;g.beginPath();g.moveTo(x+8,q);g.quadraticCurveTo(x+48,q+2+b*2,x+88,q);g.stroke();}
  FLY.pos.forEach((n,i)=>{let fx=flyX(i),fy=wireY(n)+1,f=(t+i*37)%120<20?1:0;if(FLY.to){const k=clamp((FLY.k-i*3)/60,0,1),e=ease.io?ease.io(k):k*k*(3-2*k);fy=lerp(fy,wireY(FLY.to[i])+1,e)-Math.sin(k*Math.PI)*(26+i%3*9);fx+=Math.sin(k*9+i)*Math.sin(k*Math.PI)*12;f=k>0&&k<1?Math.floor(t/3)%2:0;}if(FLY.play===i){fy-=Math.abs(Math.sin(t*.3))*3;f=Math.floor(t/3)%2;}g.drawImage(wings(['#f08830','#5c98f0','#f4d040','#f07ab0'][i%4],f),Math.round((fx-7)*2)/2,Math.round((fy-10)*2)/2);});}});
const clapTalk=async s=>{const n=num('fi_far_wires');if(await s.choose(null,n?n<3?'':'The butterflies sit up straight. They\'re *ready.*':'Butterflies on some wires. They look a little like *music notes.*',['Clap your hands','Leave them'],{cancel:1}))return;
  s.sfx('knock',{r:2.2});await s.wait(quick()?1:8);s.sfx('knock',{r:2.4});const k=n<3?n:2+(n-2)%3;FLY.to=SONGS[k];s.sfx('rustle',{v:.5});for(FLY.k=0;FLY.k<(quick()?1:84);FLY.k++)await s.wait(1);FLY.pos=SONGS[k].slice();FLY.to=null;await s.wait(quick()?1:24);
  const w=k===3||k===4?[20,20,20,20,20,20,20,34]:k===2?[22,22,22,22,22,22,40,40]:[20,20,20,20,20,20,20,30];for(let i=0;i<8;i++){FLY.play=i;note(SEMI[FLY.pos[i]]+3,.8);World.parts.push({k:'note',x:flyX(i),y:wireY(FLY.pos[i])-10,t:0,life:40,vx:.1,vy:-.35,c:['#f08830','#3c70d0','#d8a010','#e05090'][i%4],g:0});await s.wait(quick()?1:w[i]);}FLY.play=-1;await s.wait(quick()?1:30);
  setFlag('fi_far_wires',n<900?n+1:n);if(n===0)return s.read('They *play* something. It is *terrible.* The orange one looks sorry.');if(n===1)return s.read('That was one note. *Eight times.* But they all did it together.');if(n===2){s.sfx('applause',{v:.5});await s.read('Wait. You *know* that one! The butterflies look *very* pleased.');await s.found('fi_far_wires');}};
extendMap('mushicity',{objects:[['fi_far_wires',64,37,{if:'gameDone',talk:clapTalk}]]});also('mushicity','update',()=>{if(fresh(FLY)){const n=num('fi_far_wires');FLY.pos=SONGS[n<3?Math.max(0,n-1):2].slice();if(!n)FLY.pos=[3,1,4,2,5,0,2,4];FLY.to=null;FLY.play=-1;}});
defFind('fi_far_wires',{map:'mushicity',at:[66,37],times:5,flags:{gameDone:1,chapter:14},name:'THE BUTTERFLY BAND',note:'Eight butterflies sat on some wires, like music. You clapped until they got the song right.',
  pic:art('wirepic',38,38,p=>{p.rect(0,0,38,38,'#a8d8f0');p.rect(0,30,38,8,'#6cb860');for(let i=0;i<6;i++)p.rect(2,8+i*4,34,1,'#3a4060');})});

// ═════════ BY CHANCE ═════════
const COW=f=>art('cow'+f,40,28,p=>{const W=ramp('#f4f0ea'),K='#3c3448',P='#f0a0a8';const legs=f?[[10,17,5,23],[13,18,11,25],[25,18,28,25],[28,17,34,22]]:[[10,17,4,20],[13,18,7,24],[25,18,32,24],[28,17,36,19]];for(const[a,b,c,d]of legs){p.line(a,b,c,d,W[2],3);p.rect(c-1,d,3,2,K);}
  p.ball(19,14,12,6.5,W,{});p.ell(15,12,4,3,K);p.ell(24,15,3.4,2.6,K);p.ell(20,9,2,1.2,K);p.ball(19,20,3,2,ramp(P));p.line(8,12,3,f?5:9,W[2],1);p.rect(2,f?4:8,2,2,K);p.ball(33,9,4.4,4,W,{});p.ball(36,11,2.8,2.4,ramp(P));p.set(37,11,'#a85868');p.set(35,11,'#a85868');p.rect(33,7,1,2,'#201828');p.ell(30,8,1.6,1.2,K);p.line(31,5,30,3,'#e8d8a0');p.line(35,5,36,3,'#e8d8a0');p.rect(29,13,4,1,'#c83838');p.ball(30,16,1.8,1.8,ramp('#e8b838'),{spec:true});p.outline('#241c34');})();
const DISH=f=>art('dish'+f,34,22,p=>{const D=ramp('#8cc0f0'),S=ramp('#c8d0e0');p.ball(8,9,7,7,D,{});p.ring(8,9,4.6,4.6,D[4],1);p.rect(6,7,1,2,'#201830');p.rect(10,7,1,2,'#201830');p.rect(7,11,3,1,'#201830');if(f){p.line(6,16,4,20,'#3a4060',1);p.line(10,16,13,19,'#3a4060',1);}else{p.line(6,16,8,20,'#3a4060',1);p.line(10,16,8,19,'#3a4060',1);}p.line(14,10,20,11,'#3a4060',1);p.ball(24,5,3.4,4.4,S,{spec:true});p.rect(23,9,2,7,S[2]);p.rect(23,9,1,7,S[4]);p.rect(23,4,1,2,'#201830');p.rect(26,4,1,2,'#201830');if(f){p.line(23,16,21,20,'#3a4060',1);p.line(24,16,28,19,'#3a4060',1);}else{p.line(23,16,25,20,'#3a4060',1);p.line(24,16,23,19,'#3a4060',1);}p.outline('#241c34');})();
defHappening('fi_far_cow',{maps:['moon'],weight:16,name:'THE COW',note:'A cow jumped over the Moon while you were standing on it. A dish and a spoon ran after her. You have a lot of questions.',pic:()=>COW(0),tryIt:async()=>{Happen.press();await Test.settle();for(let i=0;i<60&&Happen.sky;i++){World.ents=World.ents.filter(e=>e.kind!=='bug');await Test.run(10,false);}await Test.settle();},
  run(h){Sfx('bell',{v:.35,r:.6});h.show({life:470,label:'Wave',draw(g,t){if(t<330){const k=t/330,x=-44+k*330,y=150-Math.sin(k*Math.PI)*128,a=(k-.5)*.9;if(t%60===20)Sfx('bell',{v:.3,r:.6});g.save();g.globalAlpha=.22;g.fillStyle='#141032';g.beginPath();g.ellipse(x+20,176,15-Math.sin(k*Math.PI)*6,3,0,0,7);g.fill();g.globalAlpha=1;g.translate(x+20,y+14);g.rotate(a);g.drawImage(COW(Math.floor(t/22)%2),-20,-14);g.restore();for(let i=1;i<5;i++){const q=k-i*.022;if(q<0)continue;g.globalAlpha=.7-i*.14;g.fillStyle='#fff4c0';g.fillRect(-44+q*330+6,150-Math.sin(q*Math.PI)*128+14+(i%2)*6,2,2);}g.globalAlpha=1;}
      if(t>300){const x=-40+(t-300)*1.9,y=170-Math.abs(Math.sin(t*.22))*5;if(t%16===0)Sfx('step',{v:.4,r:1.7});g.drawImage(DISH(Math.floor(t/7)%2),x,y);}},
    wish:async s=>{s.jump&&s.jump('player');Sfx('emote');await s.wait(30);await s.say(null,'The cow looks down at you. *"Moo,"* she says. She sounds like she does this every *Tuesday.*');setFlag('fi_far_cowhi');},end(){Script.run(async s=>{await s.emote('player','?',50);await h.seen(s,'fi_far_cow');});}});}});

// ── the loudspeaker has found something, and it can walk ──
const HORN=art('horn',44,30,p=>{const M=ramp('#8c98b0'),R=ramp('#d85848');p.rect(20,0,3,8,M[1]);p.ball(21,12,6,5,M,{});p.gpoly([[16,10],[16,15],[3,22],[1,5]],R);p.gpoly([[27,10],[27,15],[40,22],[42,5]],R);p.ell(2.4,13.4,2.2,8.6,R[0]);p.ell(41,13.4,2.2,8.6,R[0]);p.ell(2,13.4,1,6.4,R[4]);p.ell(41.6,13.4,1,6.4,R[4]);p.rect(20,10,3,3,'#f8e070');p.outline('#241c34');}),
SHOE=f=>art('shoe'+f,30,24,p=>{const S=ramp('#58a068'),W='#f8f4e8';const y=f?1:0;p.gpoly([[6,5+y],[14,5+y],[16,10+y],[25,13+y],[26,17+y],[5,17+y]],S);p.rect(5,16+y,22,3,W);p.rect(5,18+y,22,1,'#c8c0b0');p.rect(6,4+y,9,2,S[4]);p.line(15,8+y,18,7+y,W);p.line(17,10+y,20,9+y,W);p.line(19,11.6+y,22,10.6+y,W);p.rect(7,9+y,2,4,W);p.curve(16,7+y,f?21:23,f?1:4,24,f?3:7,W);p.line(6,6+y,2,9+y,'#c8a060');p.rect(0,9+y,5,6,'#f0dca8');p.rect(1,11+y,3,1,'#d84848');p.outline('#241c34');})(),
CALL=[['WILL THE OWNER OF','ONE LEFT SHOE'],['PLEASE COME AND','GET IT?'],['IT SAYS YOU ARE','LATE.']];
defHappening('fi_far_shoe',{maps:['depot','sorting','deadletters'],weight:16,name:'ONE LEFT SHOE',note:'The loudspeaker was looking for the owner of a left shoe. Then the shoe hopped by. It was looking, too.',pic:()=>SHOE(0),tryIt:async()=>{Happen.press();await Test.settle();for(let i=0;i<100&&Happen.sky;i++)await Test.run(10,false);await Test.settle();},
  run(h){h.show({life:720,label:'Answer',draw(g,t){const k=t<40?ease.back(t/40):t>500?1-ease.in(clamp((t-500)/40,0,1)):1,x=120+Math.sin(t*.04)*2,y=-62+k*80;if(t<545){g.fillStyle='#241c34';g.fillRect(x-1,-2,2,y+4);const say=t>50&&t<490,s=say?Math.sin(t*.9)*.6:0;g.drawImage(HORN(),Math.round(x-21),y+s);if(say)for(let i=0;i<3;i++){const r=(t*.6+i*8)%24;g.globalAlpha=1-r/24;g.strokeStyle='#fff4c0';g.lineWidth=1.4;for(const d of[-1,1]){g.beginPath();g.arc(x+d*(16+r*.5),y+13,6+r*.6,d<0?Math.PI*.75:-Math.PI*.25,d<0?Math.PI*1.25:Math.PI*.25);g.stroke();}}g.globalAlpha=1;
        g.fillStyle='#241c34';g.fillRect(x-66,y+31,132,32);g.fillStyle='#38405c';g.fillRect(x-65,y+32,130,30);g.fillStyle='#141828';g.fillRect(x-63,y+34,126,26);const i=Math.floor((t-56)/145),q=(t-56)%145,L=CALL[clamp(i,0,2)];if(t>=56&&t<492){const n=Math.floor(q/2);T(L[0].slice(0,n),x,y+45,10,'#ffc850','center');T(L[1].slice(0,Math.max(0,n-L[0].length)),x,y+57,10,'#ffc850','center');}}
      if(t===48||t===194||t===339)Sfx('ding',{v:.5,r:.8});if(t===52||t===198||t===343)Sfx('ding',{v:.5,r:1.05});if(t>520){const u=t-520,X0=-32+u*1.45,b=Math.abs(Math.sin(u*.13));if(u%24===1)Sfx('hop',{v:.45,r:1.3});g.globalAlpha=.22;g.fillStyle='#141032';g.beginPath();g.ellipse(X0+15,186,11-b*3,2.4,0,0,7);g.fill();g.globalAlpha=1;g.drawImage(SHOE(b<.25?1:0),X0,165-b*13);}},
    wish:async s=>{const i=await s.choose(null,'You look at your feet. You have *both* of yours.',['Shout "It\'s mine!"','Shout "Not mine!"']);s.sfx('ding');await s.wait(quick()?1:30);await s.read(i?'*"NOBODY ASKED YOU,"* says the loudspeaker.':'*"IT SAYS IT HAS NEVER SEEN YOU BEFORE,"* says the loudspeaker.');},end(){Script.run(async s=>{await s.emote('player','?',50);await h.seen(s,'fi_far_shoe');});}});}});

}
