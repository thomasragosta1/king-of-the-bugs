'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 10 · SMALL
// The ship won't start without the parcel's permission, the parcel is under
// Mosswick, and the only way down is four millimetres wide.
// Undergrass (the village green, from ankle height), FORMICA (a city of eleven
// million), its grey farm, an army that has been following itself for eleven
// days, and the last of the eight Courts.
// Planted here: resident number three, the other shoe, the descant.
// ─────────────────────────────────────────────────────────────
{
const C10={blink:0};
Object.assign(CAST,{
  jesse10:{name:'JESSE',sprite:'jesse',v:1.05},
  verdigris:{name:'MISS VERDIGRIS',sprite:'bug:mantis',v:.85},millicent:{name:'MILLICENT',sprite:'bug:millipede',v:.6},conductor:{name:'CONDUCTOR',sprite:'bug:weevil',v:1.4},
  tenpenny:{name:'MR. TENPENNY',sprite:'bug:jumper',v:1.2},verger:{name:'THE VERGER',sprite:'bug:pillbug',v:.75},chorister:{name:'CHORISTER',sprite:'bug:pillbug',v:1.6},organist:{name:'ORGANIST',sprite:'bug:millipede',v:.6},
  snout:{name:'PROFESSOR SNOUT',sprite:'bug:weevil',v:.9},tuesday:{name:'MRS. TUESDAY',sprite:'bug:ladybug',v:1},deckchair:{name:'BASKING BUG',sprite:'bug:stinkbug',v:.8},
  census:{name:'CENSUS CLERK',sprite:'bug:leafcutter',v:1.35},sergeant:{name:'GATE SERGEANT',sprite:'bug:weaver',v:.7},clerk10:{name:'CLERK 27',sprite:'bug:leafcutter',v:1.1},clerkb:{name:'CLERK 28',sprite:'bug:leafcutter',v:1.3},
  noname:{name:()=>'',sprite:'bug:leafcutter',v:1.5},farmer10:{name:'FARMER MULCH',sprite:'bug:leafcutter',v:.75},farmhand:{name:'FARMHAND',sprite:'bug:leafcutter',v:1.2},
  palaceguard:{name:'PALACE GUARD',sprite:'bug:weaver',v:.65},boule:{name:'THE EXAMINER',sprite:'bug:leafcutter',v:.7},barrel:{name:'BARREL',sprite:'bug:scarab',v:.55},
  scout10:{name:'ARMY SCOUT',sprite:'bug:armyant',v:1.2},major10:{name:'THE FLANK',sprite:'bug:bullet',v:.7},general:{name:'GENERAL ONWARD',sprite:'bug:armyant',v:.55},plaster:{name:'PRIVATE PLASTER',sprite:'bug:armyant',v:1.3},
  honeydew:{name:'LANDLADY',sprite:'bug:weaver',v:.9},trader:{name:'CRUMB TRADER',sprite:'bug:leafcutter',v:1.2},nanny:{name:'NURSERY NURSE',sprite:'bug:leafcutter',v:1.15},guide10:{name:'TOUR GUIDE',sprite:'bug:leafcutter',v:1.5},
  tourist10:{name:'TERMITE TOURIST',sprite:'bug:termite',v:1},tourist11:{name:'HER HUSBAND',sprite:'bug:termite',v:.8},poet:{name:'TRAFFIC WARDEN',sprite:'bug:weaver',v:.9},sweeper:{name:'STREET SWEEPER',sprite:'bug:leafcutter',v:.8},
  queue1:{name:'ANT IN QUEUE',sprite:'bug:leafcutter',v:1.2},queue2:{name:'ANOTHER ANT IN QUEUE',sprite:'bug:leafcutter',v:1},stair10:{name:'STAIR KEEPER',sprite:'bug:leafcutter',v:.6},
});

// ═════════════ colours ═════════════
THEMES.ch10_lawn=Object.assign({},THEMES.micro,{ground:['blade','#6cb84c'],path:'#b88a5c',tall:'#2f8a3c',cliff:['#7a5a3c','#4c3424'],water:'#68c0ec',moss:'#54a048',flower:['#ffffff','#f8e060','#f0a0c8'],scatter:1.1});
THEMES.ch10_city=Object.assign({},THEMES.ant,{ground:['dirt','#b07c54'],path:'#d8ae7c',road:'#8c6448',pave:'#ccA880'.toLowerCase(),cliff:['#7c4e34','#50301f'],planks:'#c8a868',rug:'#c04858',flower:['#f8f0d0','#f0a0a0'],scatter:.5});
THEMES.ch10_camp=Object.assign({},THEMES.ant,{ground:['dirt','#9c7452'],path:'#c49468',sand:'#c49468',cliff:['#5c7c3c','#3c4c24'],tall:'#5c8c3c',water:'#70b0d0',scatter:.7});
THEMES.ch10_stone=Object.assign({},THEMES.home,{floor:'#a8a0a8',floor2:'#8c848e',rug:'#b03840',wall:['#c4bcc0','#847a88'],wallstyle:'paper',ground:['tile','#a8a0a8']});
THEMES.ch10_shoe=Object.assign({},THEMES.home,{floor:'#e4d4b4',floor2:'#d4bc94',rug:'#3c68b8',wall:['#d84c40','#8c2430'],wallstyle:'paper'});
THEMES.ch10_office=Object.assign({},THEMES.ant,{floor:'#c89c70',floor2:'#b48858',rug:'#4c8c4c',wall:['#a06c48','#5c3822']});
THEMES.ch10_court=Object.assign({},THEMES.ant,{floor:'#a86c50',floor2:'#c08c60',rug:'#c03c54',wall:['#7c4034','#482028'],path:'#d8a878'});

// ═════════════ ants in hats, and other small citizens ═════════════
// sprite:'c10:leafcutter:bowler'  = the little walking bug plus a hat drawn on its head.
const C10HAT={
  bowler:['..aaa..','.aabaa.','.aaaaa.','.ccccc.','aaaaaaa'],hard:['..bbb..','.abbba.','aabbbaa','aaaaaaa','ccccccc'],cap:['..aaaa.','.aabbaa','.aaaaaa','cccaaaa','cc.....'],top:['.aaaaa.','.aabaa.','.aaaaa.','.ccccc.','aaaaaaa'],
  bonnet:['..aaaa.','.abbaaa','.aaaaaa','cccccaa','.c...c.'],flower:['..a.a..','.aabaa.','..aaa..','...c...','...c...'],police:['..aaa..','.aabaa.','.aaaaa.','aaccaaa','.......'],visor:['.......','.......','.aaaaa.','aabbbaa','aaa....'],
  wig:['.aaaaa.','abaabaa','aaaaaaa','ab...ba','aa...aa'],crumb:['..aaa..','.abaaa.','.aaaba.','..aaa..','.......'],helmet:['...c...','..aca..','.aacaa.','aabbaaa','aa...aa'],leaf:['..aaaa.','.abaaba','abbbbba','.aaaaa.','...c...'],
  plaster:['.......','.......','.......','..aba..','..bab..'],
};
const C10HATC={bowler:['#38384c','#6a6a84','#c84848'],hard:['#f0b428','#fce07c','#b87818'],cap:['#3c68b0','#f8f0e0','#28406c'],top:['#2c2c40','#5c5c78','#d8a838'],bonnet:['#f0a0b8','#ffe0e8','#c05878'],flower:['#f8f0f0','#f8d040','#58a040'],police:['#34487c','#f8d048','#1c2848'],visor:['#48a058','#a8e0a0','#286038'],
  wig:['#f4f0e8','#c8c0c8','#c8c0c8'],crumb:['#e8b868','#b87838','#b87838'],helmet:['#8c94a4','#c8d0dc','#d84040'],leaf:['#58a848','#a0e070','#386828'],plaster:['#f8d8b8','#e0a880','#e0a880']};
/** Where the top of the head is on each little sprite: x (facing left), y from the top of the 16×16 picture. */
const C10HEAD={leafcutter:[3,8],armyant:[4,1],weaver:[4,0],bullet:[3,3],termite:[3,3],weevil:[2,0],jumper:[4,3],pillbug:[3,6],ladybug:[2,4],scarab:[4,1],millipede:[4,2],aphid:[4,5],bedbug:[4,3]};
{
  const memo=new Map(),hat=k=>{let c=memo.get(k);if(!c){const[a,b,d]=C10HATC[k];c=pxCanvas(9,7,p=>{p.sprite(1,1,C10HAT[k],{a,b,c:d});p.outline();});memo.set(k,c);}return c;};
  /** A leafcutter without its leaf, for wearing hats on: the ant is there already, only the top is wiped. */
  const bare=(id,flip,f)=>{const k=id+flip+f;let c=memo.get(k);if(!c){const im=BugArt.mini(id,flip?'right':'left',f);c=makeCanvas(16,16);const g=c.getContext('2d');g.drawImage(im,0,0);if(id==='leafcutter')g.clearRect(0,0,16,7+(f?0:0));memo.set(k,c);}return c;};
  const base=Chars.draw;
  Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){
    const m=typeof id==='string'&&/^c10:(\w+)(?::(\w+))?$/.exec(id);if(!m)return base.call(Chars,g,id,x,y,dir,fr,o);
    const e=o.ent||{},t=(o.t||0)+(e.bob||0),b=m[1],h=m[2];if(dir==='right')e.flip=true;else if(dir==='left')e.flip=false;const flip=!!e.flip,f=e.moving?Math.floor(e.anim*2)%2:Math.floor(t/26)%2;
    const im=h&&b==='leafcutter'?bare(b,flip,f):BugArt.mini(b,flip?'right':'left',f);x=Math.round(x);y=Math.round(y);g.drawImage(im,x-8,y-16);
    if(h){const[hx,hy]=C10HEAD[b]||[3,4],c=hat(h);g.save();if(flip){g.translate(x*2,0);g.scale(-1,1);}g.drawImage(c,x-8+hx-4,y-16+hy-5+(f&&b!=='leafcutter'?0:0));g.restore();}
  };
}
/** A big bug standing about: the 64×64 battle picture, four tiles across. Everyone else is one tile. */
function c10Big(X,x,y,id,o={}){const im=BugArt.get(id,{frame:o.f||0,flip:o.flip});X.fillStyle='rgba(20,30,16,.28)';X.beginPath();X.ellipse(x,y-2,25,5,0,0,7);X.fill();X.drawImage(im,Math.round(x-32),Math.round(y-61+(o.dy||0)));}
defObj('ch10_bigbug',{w:4,h:2,label:'Look',draw(X,x,y,t,o){const q=o.o;c10Big(X,x+32,y-4,q.bug,{f:Math.floor((t+o.seed)/(q.rate||30))%2,flip:q.flip,dy:q.breathe?Math.round(Math.sin(t*.04)):0});}});

// ═════════════ enormous everyday things ═════════════
const C10G=['#1f5c2c','#358a36','#58b048','#8cd45c','#c8f088'],C10M=['#3c6a2c','#5a9238','#84b84c','#b0d868','#dcf0a0'];
/** Moss: a soft lip of green along an edge. */
function c10Moss(p,x,y,w,r=C10M){for(let i=0;i<w;i++){const h=2+Math.round(vnoise((x+i)/4,y/5,3)*4*Math.sin((i+.5)/w*Math.PI));for(let j=0;j<h;j++)p.set(x+i,y+j,j===0?r[3]:j<h-1?r[2]:r[1]);if(i%5===2)p.set(x+i,y-1,r[4]);}}
/** One broad blade of grass from (x,y) curving to (tx,ty). */
function c10Blade(p,x,y,tx,ty,w,r=C10G,bow=0){let last=1e9;for(let i=0;i<=400;i++){const u=i/400,q=1-u,bx=(x+tx)/2+bow,by=(y+ty)/2,cx=q*q*x+2*q*u*bx+u*u*tx,cy=Math.round(q*q*y+2*q*u*by+u*u*ty);if(cy===last)continue;last=cy;const k=w*(u<.1?.8+u*2:Math.pow(1-(u-.1)/.9,.55));
  for(let j=Math.round(cx-k);j<=Math.round(cx+k);j++){const e=(j-cx)/(k||1);p.set(j,cy,e<-.82?r[1]:e<-.2?r[3]:e<-.02?r[4]:e<.1?r[1]:e<.7?r[2]:r[1]);}}}
const c10Shade=(p,cx,cy,rx,ry)=>{p.behind=true;p.ell(cx,cy,rx,ry,'#16281a50');p.behind=false;};
/** A tube: rows of shaded pixels between two polylines, for hats, beards and towers. */
function c10Tube(p,L,R,r,cut=[.1,.42,.74,.92]){const at=(P,y)=>{for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i];if(y>=b&&y<=d)return a+(c-a)*((y-b)/(d-b||1));}return null;};
  for(let y=Math.ceil(Math.max(L[0][1],R[0][1]));y<=Math.min(L[L.length-1][1],R[R.length-1][1]);y++){const a=at(L,y),b=at(R,y);if(a===null||b===null)continue;for(let x=Math.round(a);x<=Math.round(b);x++){const u=(x-a)/((b-a)||1);p.set(x,y,u<cut[0]?r[3]:u<cut[1]?r[r.length>4&&u<cut[1]*.72&&u>cut[0]*1.6?4:3]:u<cut[2]?r[2]:u<cut[3]?r[1]:r[0]);}}}

// ── THE GNOME: a cathedral with a face. 13 tiles wide, taller than the screen. ──
defObj('ch10_gnome',{w:11,h:4,doorX:5,size:[212,316],light:[{x:88,y:-24,r:46,c:'#ffb860'},{x:88,y:-92,r:44,c:'#f0c0ff',flicker:true},{x:30,y:-30,r:20,c:'#ffd890'},{x:146,y:-30,r:20,c:'#ffd890'}],art(p){
  const R=ramp('#d43c34'),B=ramp('#3a6cc0'),S=['#8a4644','#c87860','#eeaf88','#f8d0ac','#ffe8d4'],W=['#8a84a8','#b8b2d0','#dcd8ea','#f2f0f8','#ffffff'],K=ramp('#6c4630'),T=ramp('#aaa29c'),Y=ramp('#ecb838');
  const cx=106,G=310;
  // the steps he stands on
  for(let i=0;i<4;i++){const w=100-i*7,y=G-6*i;p.rect(cx-w,y-6,w*2,6,T[i%2?2:3]);p.rect(cx-w,y-6,w*2,1,T[4]);p.rect(cx+w-26,y-5,26,5,T[1]);for(let k=0;k<7;k++)if(14+k*28+(i&1)*13<w*2-4)p.rect(cx-w+14+k*28+(i&1)*13,y-5,1,5,T[1]);}
  // legs: two buttresses
  for(const s of[-1,1]){c10Tube(p,[[cx+s*37-29,214],[cx+s*37-31,262]],[[cx+s*37+29,214],[cx+s*37+31,262]],B);
    p.ball(cx+s*42,258,34,17,K,{dither:.2});p.ball(cx+s*48,273,42,20,K,{dither:.2});p.rect(cx+s*48-43,281,86,6,K[0]);p.rect(cx+s*48-43,281,86,1,K[1]);p.rect(cx+s*42-32,244,64,8,K[3]);p.rect(cx+s*42-32,244,64,1,K[4]);p.rect(cx+s*42-32,251,64,1,K[1]);p.ell(cx+s*48-16,265,10,4,K[4]);p.ell(cx+s*48-18,264,5,2,'#fff0dc');
    // laces, and a small lit window in each boot
    for(let i=0;i<3;i++){p.line(cx+s*52-12,255+i*5,cx+s*52+10,257+i*5,'#e8d8a8',1);p.line(cx+s*52+10,255+i*5,cx+s*52-12,257+i*5,'#d0b880',1);}
    p.ell(cx+s*66,272,6,7,K[0]);p.ell(cx+s*66,272,4.6,5.6,'#ffd878');p.rect(cx+s*66-.5,266,1,12,K[0]);p.rect(cx+s*66-5,272,11,1,K[0]);}
  // the door between them
  p.poly([[cx-22,288],[cx-22,252],[cx-16,238],[cx,226],[cx+16,238],[cx+22,252],[cx+22,288]],T[1]);p.poly([[cx-19,288],[cx-19,253],[cx-13,240],[cx,230],[cx+13,240],[cx+19,253],[cx+19,288]],T[3]);p.poly([[cx-15,288],[cx-15,254],[cx-10,243],[cx,235],[cx+10,243],[cx+15,254],[cx+15,288]],'#3c2018');
  p.poly([[cx-11,288],[cx-11,256],[cx-7,247],[cx,241],[cx+7,247],[cx+11,256],[cx+11,288]],'#a04c20');p.poly([[cx-8,288],[cx-8,260],[cx,250],[cx+8,260],[cx+8,288]],'#f0a040');p.poly([[cx-4,288],[cx-4,268],[cx,262],[cx+4,268],[cx+4,288]],'#fff0b0');
  p.ball(cx,229,4,4,Y,{spec:true});
  // coat
  p.ball(cx,196,72,50,B,{dither:.25});p.clip();for(let y=200;y<244;y++)p.set(cx-1,y,B[0]);p.curve(cx-60,186,cx-52,214,cx-58,238,B[0]);p.curve(cx+58,186,cx+50,214,cx+58,238,B[0]);
  p.rect(cx-76,212,152,13,'#4a3024');p.rect(cx-76,212,152,1,'#8a6040');p.rect(cx-76,224,152,1,'#2c1810');for(let i=0;i<9;i++)if(Math.abs(i-4)>1)p.ell(cx-64+i*16,218,1.4,1.4,'#c8a060');p.unclip();
  // sleeves and hands folded, as if he is waiting for a bus
  for(const s of[-1,1]){const r=s<0?B:[B[0],B[0],B[1],B[2],B[3]];p.limb([[cx+s*52,172],[cx+s*74,200],[cx+s*50,218]],17,14,r);p.ball(cx+s*42,221,13,11,S,{dither:.2});for(let i=0;i<3;i++)p.curve(cx+s*(36+i*5),216,cx+s*(34+i*5),223,cx+s*(37+i*5),229,S[1]);p.limb([[cx+s*56,212],[cx+s*62,222]],8,8,['#c8c4d8','#dcd8ea','#f2f0f8','#fff','#fff']);}
  // belt buckle: the rose window
  p.ell(cx,218,18,18,Y[0]);p.ell(cx,218,17,17,Y[3]);p.ell(cx-1,217,15.5,15.5,Y[2]);p.ell(cx,218,14,14,'#3a2434');
  const GL=['#f06878','#f8c850','#70d090','#60b0f0','#c088f0','#f8a058'];for(let y=-13;y<=13;y++)for(let x=-13;x<=13;x++){const d=Math.hypot(x,y),a=(Math.atan2(y,x)/Math.PI/2+1)%1;if(d>13)continue;const seg=Math.floor(a*12),e=Math.abs(a*12-Math.round(a*12))*d*.5;if(d<3.4)p.set(cx+x,218+y,'#fff4c0');else if(d>4.4&&d<8&&e>.55)p.set(cx+x,218+y,mixHex(GL[seg%6],'#ffffff',.35));else if(d>9&&e>.6)p.set(cx+x,218+y,mixHex(GL[(seg+3)%6],'#ffffff',y<0?.25:0));}
  // face
  p.ball(cx,142,52,34,S,{dither:.2});p.ell(cx-34,152,9,6,'#f0907c');p.ell(cx+34,152,9,6,'#dc7c68');
  // beard: a frozen waterfall
  c10Tube(p,[[cx-52,146],[cx-50,168],[cx-40,180],[cx-26,190],[cx-10,195]],[[cx+52,146],[cx+50,168],[cx+40,180],[cx+26,190],[cx+10,195]],W,[.1,.5,.8,.94]);
  for(const[x,y,q]of[[cx-42,178,8],[cx-29,187,9],[cx-12,192,9],[cx+9,193,9],[cx+28,187,9],[cx+42,178,8]])p.ball(x,y,q,q,W,{dither:.3});
  for(const[a,b,d,e]of[[-42,160,-38,180],[-30,164,-26,190],[-17,170,-14,196],[-3,174,-3,198],[12,170,10,196],[25,164,23,190],[38,160,35,181]])p.curve(cx+a,b,cx+(a+d)/2-3,(b+e)/2,cx+d,e,W[1]);
  for(const[a,b,d,e]of[[-36,164,-32,184],[-23,168,-20,190],[-9,176,-8,192],[6,174,5,192],[19,170,17,188],[32,164,30,182]])p.line(cx+a,b,cx+d,e,W[4]);
  p.ball(cx-24,164,25,10,W,{rot:.3,dither:.2});p.ball(cx+24,164,25,10,W,{rot:-.3,dither:.2});for(const s of[-1,1])for(let i=0;i<3;i++)p.curve(cx+s*(12+i*8),158+i*2,cx+s*(18+i*8),164+i*3,cx+s*(24+i*8),165+i*4,W[1]);
  p.ball(cx,149,15,13,['#94403c','#c86054','#ec8c6c','#f8b090','#ffd8c0'],{spec:true});p.ell(cx-6,143,4,3,'#ffe4d4');
  // eyes in the shade of the brim: they do not follow you. Probably.
  for(const s of[-1,1]){p.ell(cx+s*24,137,7,7,'#ffffff');p.ell(cx+s*24+1,139,4.6,5,'#2c3c68');p.ell(cx+s*24+1,140,2.4,2.8,'#101828');p.rect(cx+s*24-1,136,2,2,'#ffffff');p.path([[cx+s*24-9,128],[cx+s*24-2,125],[cx+s*24+9,128]],W[3],4);p.curve(cx+s*36,142,cx+s*40,145,cx+s*39,149,S[1]);}
  // the hat: nave, spire, and a bend at the top where the weather won
  c10Tube(p,[[cx-6,14],[cx-22,44],[cx-44,84],[cx-60,122],[cx-50,128]],[[cx+22,14],[cx+20,34],[cx+34,76],[cx+60,122],[cx+50,128]],R,[.08,.44,.76,.93]);
  p.poly([[cx-6,16],[cx+2,6],[cx+16,1],[cx+34,8],[cx+42,24],[cx+32,20],[cx+24,34],[cx+8,36]],R[2]);p.poly([[cx-6,16],[cx+2,6],[cx+16,1],[cx+28,5],[cx+14,10],[cx+4,22]],R[3]);p.poly([[cx+34,8],[cx+42,24],[cx+33,20]],R[1]);p.line(cx+2,10,cx+14,4,R[4]);
  for(let i=-64;i<=64;i++){const y=120+Math.round(7*(1-(i/64)**2));for(let k=0;k<7;k++)p.set(cx+i,y+k,k===0?R[4]:k<3?R[3]:k<5?R[2]:R[0]);}
  p.curve(cx-34,72,cx-4,86,cx+30,66,R[1]);p.curve(cx-34,73,cx-4,87,cx+30,67,R[1]);p.curve(cx-46,96,cx,112,cx+42,92,R[1]);p.curve(cx-14,30,cx+4,42,cx+20,34,R[0]);p.line(cx-34,86,cx-14,40,R[4]);p.line(cx-33,86,cx-13,40,R[4]);
  // forty years of weather
  p.poly([[cx+24,86],[cx+38,92],[cx+36,106],[cx+22,102],[cx+18,93]],'#f4ece4');p.poly([[cx+24,86],[cx+38,92],[cx+36,95],[cx+22,90]],'#ffffff');p.path([[cx+18,93],[cx+8,98],[cx+2,94]],R[0]);p.path([[cx+22,102],[cx+20,112],[cx+24,120]],R[0]);
  p.path([[cx+44,180],[cx+50,190],[cx+46,200],[cx+54,208]],B[0]);p.path([[cx-28,52],[cx-32,60],[cx-28,68],[cx-34,76]],R[0]);
  // people live here: windows in the brim, a scaffold, a rope of bunting
  for(const[x,y]of[[-30,106],[-16,109],[-2,110],[-22,76],[-8,78],[-12,54]]){p.rect(cx+x-3,y-4,7,9,R[0]);p.rect(cx+x-2,y-3,5,7,'#ffd070');p.rect(cx+x,y-3,1,7,R[0]);p.set(cx+x-2,y-3,'#fff4c0');}
  p.rect(cx+42,70,1,54,'#8a6038');p.rect(cx+58,84,1,38,'#8a6038');for(const y of[84,98,112]){p.rect(cx+38,y,24,2,'#c89858');p.rect(cx+38,y+2,24,1,'#7a5030');}p.line(cx+42,98,cx+58,112,'#8a6038');p.line(cx+42,84,cx+58,98,'#8a6038');for(const[x,y]of[[46,82],[53,96],[49,110]]){p.rect(cx+x,y-3,2,2,'#c0502c');p.rect(cx+x+2,y-3,2,3,'#a04024');}
  for(const[x,y,w]of[[-70,184,20],[-74,247,26],[34,247,24],[-96,281,30],[58,280,34],[48,176,18],[-58,120,24],[20,121,20],[-4,14,12]])c10Moss(p,cx+x,y,w);
  // ivy up the left side
  for(let i=0;i<40;i++){const y=290-i*4,x=cx-88+Math.sin(i*.55)*7+i*.45,d=i&1?1:-1;p.rect(x,y,2,4,C10G[0]);p.poly([[x+(d>0?1:0),y+1],[x+d*3,y-4],[x+d*8,y-4],[x+d*11,y+1],[x+d*7,y+5],[x+d*3,y+5]],i%3?C10G[2]:C10G[3]);p.line(x+d*2,y+1,x+d*8,y,C10G[1]);if(i%3===0)p.set(x+d*5,y-3,C10G[4]);}
  p.outline();c10Shade(p,cx,G,104,5);}});

// ── YOUR LOST SHOE ── the other one is somewhere else
defObj('ch10_shoe',{w:13,h:4,doorX:3,size:[232,170],light:[{x:52,y:-12,r:26,c:'#ffc878'},{x:136,y:-98,r:20,c:'#ffd890'},{x:160,y:-98,r:20,c:'#ffd890'}],art(p){
  const R=ramp('#dc4438'),W=['#8c847c','#c4b8a8','#e8e0d0','#f8f4ea','#ffffff'],B=ramp('#3c68c0'),N=['#241018','#3a1c24','#5a2c34'];
  // canvas: one long low toe, one tall ankle
  p.gpoly([[18,122],[24,98],[52,84],[92,66],[124,42],[132,14],[214,10],[218,60],[214,128],[18,128]],R,{from:[60,20],to:[190,150],dither:.35});
  // collar
  p.ell(174,14,42,9,R[1]);p.ell(174,14,38,6.6,N[1]);p.ell(172,16,32,4.4,N[0]);p.curve(134,14,174,28,214,12,R[4]);
  // tongue and laces
  p.gpoly([[116,34],[122,4],[146,2],[146,30],[112,62],[92,68]],[R[1],R[2],R[3],R[4],R[4]],{from:[118,4],to:[128,64]});
  const eye=[[134,30],[126,42],[114,54],[100,64],[84,73]];eye.forEach(([x,y],i)=>{const a=x-20-i*3,b=y-6+i;p.line(a,b,x+8,y+7,W[3],3);p.line(a,b+2,x+8,y+9,W[1],1);if(i<4){const[c,d]=eye[i+1];p.line(x+6,y+4,c-18,d-6+i,W[2],3);}p.ell(x+9,y+7,3,3,'#a8b0bc');p.ell(x+9,y+7,1.4,1.4,N[0]);});
  p.curve(142,36,166,54,150,78,W[3],3);p.curve(142,37,167,55,151,79,W[1],1);p.curve(136,34,118,20,112,34,W[3],3);p.rect(146,76,6,11,'#d0a860');p.rect(146,76,6,2,'#fff0c0');
  // the star
  p.ell(180,64,23,23,W[1]);p.ell(179,63,22,22,W[3]);p.ell(180,64,18,18,B[2]);p.ell(178,62,14,14,B[3]);const st=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i&1?6:15;st.push([180+Math.cos(a)*q,64+Math.sin(a)*q]);}p.poly(st,W[4]);
  // heel stay
  p.gpoly([[204,18],[218,16],[220,124],[202,124]],W,{from:[202,20],to:[222,20]});p.rect(206,60,10,16,R[2]);p.rect(206,60,10,2,R[4]);
  // toe cap: a white dome
  p.ball(40,112,36,30,W,{dither:.25});p.rect(0,126,80,20,null);for(let y=126;y<146;y++)for(let x=0;x<80;x++)p.set(x,y,null);
  for(let i=0;i<5;i++)p.curve(22+i*9,90+i*1.5,20+i*9,100,22+i*9,110,W[1]);p.curve(74,84,84,104,78,126,W[1],2);
  // stitching
  p.clip();for(let x=86;x<206;x+=7)p.rect(x,120,4,1,'#f8d0b8');for(let y=26;y<116;y+=7)p.rect(199,y,1,4,'#f8d0b8');p.unclip();
  // the sole: rubber, a red stripe, a front door
  p.rect(4,126,220,28,W[2]);p.rect(4,126,220,3,W[4]);p.rect(4,137,220,5,R[2]);p.rect(4,137,220,1,R[3]);p.rect(4,150,220,4,W[0]);for(let x=8;x<224;x+=6)p.rect(x,151,3,3,'#6a625c');for(let y=126;y<154;y++){p.set(4,y,null);p.set(223,y,null);}p.rect(192,129,31,21,'#c4b8a840');
  p.poly([[42,154],[42,134],[46,127],[53,124],[60,127],[64,134],[64,154]],W[0]);p.poly([[44,154],[44,135],[48,129],[53,126],[58,129],[62,135],[62,154]],'#7a3c24');p.rect(46,136,7,18,'#a85c34');p.rect(54,136,7,18,'#94502c');p.rect(53,130,1,24,'#4a2014');p.ell(51,145,1,1,'#f8d860');p.rect(47,129,12,5,'#ffd070');p.rect(53,129,1,5,'#7a3c24');
  p.rect(40,154,26,3,'#a0988c');
  // lit eyelets, a stovepipe, a flower box: somebody has moved in
  for(const[x,y]of[[148,92],[170,102],[122,96]]){p.ell(x,y,6,6,'#8c94a0');p.ell(x,y,4.6,4.6,'#ffd878');p.rect(x-.5,y-5,1,10,'#6a4830');p.rect(x-5,y,10,1,'#6a4830');p.set(x-2,y-3,'#fffbe0');}
  p.rect(114,104,17,4,'#8a5a30');for(const[x,c]of[[116,'#f8f0f0'],[121,'#f8d048'],[126,'#f090b0']]){p.rect(x+1,101,1,3,C10G[1]);p.ell(x+1,100,1.6,1.6,c);}
  p.rect(196,-2,9,16,'#8890a0');p.rect(194,0,13,3,'#b0b8c8');p.rect(197,3,2,10,'#c8d0dc');
  for(const[x,y,w]of[[20,122,22],[86,123,28],[150,123,20],[184,8,14],[62,79,14]])c10Moss(p,x,y,w);
  p.path([[104,82],[108,90],[104,97],[110,104]],R[0]);
  c10Blade(p,226,156,216,96,3.4,C10G,6);c10Blade(p,221,156,229,118,2.6,C10G,-3);c10Blade(p,8,156,2,112,3,C10G,-4);
  p.outline();c10Shade(p,114,155,112,5);}});

// ── grass the height of a church ──
defObj('ch10_blades',{w:2,h:1,variants:4,size:[70,190],art(p,o,v){const D=['#17482a','#28702f','#3f9440','#66b850','#98d870'],q=v&1?x=>69-x:x=>x,b=(x,tx,ty,w,r,bow)=>c10Blade(p,q(x),184,q(tx),ty,w,r,(v&1?-1:1)*bow);
  if(v<2){b(52,62,54,6,D,-6);b(18,4,70,5,D,4);b(40,50,14,8,C10G,-8);b(26,20,36,7.4,C10G,-7);b(12,2,120,4,C10G,-3);b(58,68,116,4.4,C10G,3);}
  else{b(14,22,40,6,D,8);b(56,44,58,5.4,D,-3);b(34,30,8,8.6,C10G,9);b(50,64,48,6.6,C10G,-6);b(20,6,92,5,C10G,3);b(62,69,132,3.6,C10G,2);}
  if(v===0){const r=['#3c8cc8','#5cb4e8','#8cd8f8','#b8ecff','#e4faff'];p.ball(46,60,6,6.6,r,{light:[.35,.6]});p.ell(44,57,1.8,1.6,'#fff');}
  p.outline();c10Shade(p,35,185,30,4);}});
defObj('ch10_clover',{w:2,h:1,variants:3,size:[84,120],art(p,o,v){p.at(10,4);const r=['#24642e','#3c8c3a','#5cb04c','#88d068','#b8ec98'],leaf=(x,y,q)=>{for(let k=0;k<3;k++){const a=-Math.PI/2+k*2.1+.15*v,lx=x+Math.cos(a)*q*.86,ly=y+Math.sin(a)*q*.62;p.ball(lx,ly,q*.86,q*.66,r,{dither:.3});p.curve(lx-q*.4,ly+q*.1,lx,ly-q*.32,lx+q*.4,ly+q*.1,r[4]);}p.ell(x,y,1.6,1.4,r[1]);};
  const st=(x,y)=>p.limb([[32,112],[32+(x-32)*.4,(112+y)/2+8],[x,y]],2,1.6,r);
  if(v===0){st(18,54);st(46,28);leaf(18,52,15);leaf(46,26,17);}else if(v===1){st(34,24);st(52,66);st(14,74);leaf(52,64,11);leaf(14,72,12);leaf(34,24,19);}else{st(28,34);leaf(28,40,18);p.limb([[36,112],[44,80],[46,44]],1.6,1.4,r);p.ball(46,34,10,11,['#c890a8','#e8b0c4','#f8d8e4','#fff0f4','#ffffff'],{dither:.5});for(let i=0;i<14;i++)p.line(46+Math.cos(i*.9)*9,34+Math.sin(i*.9)*9,46+Math.cos(i*.9)*12,34+Math.sin(i*.9)*12,'#f4c8d8');}
  p.at();p.outline();c10Shade(p,42,116,16,3);}});
defObj('ch10_daisy',{w:2,h:1,size:[78,176],art(p){const r=C10G;p.limb([[40,172],[34,110],[39,40]],3.4,2.6,r);c10Blade(p,36,172,10,120,5,r,-6);c10Blade(p,44,172,66,130,5,r,6);for(const s of[0,1])for(let i=0;i<13;i++){const a=i/13*6.283+s*.24,q=s?27:33;p.limb([[39+Math.cos(a)*9,36+Math.sin(a)*6],[39+Math.cos(a)*q,36+Math.sin(a)*q*.72]],3.4,4,s?['#d8d0e4','#f0ecf8','#ffffff','#ffffff','#ffffff']:['#a8a0c0','#c8c0dc','#e4e0f0','#f4f0fa','#ffffff']);}
  p.ball(39,34,12,9,['#a86410','#d89020','#f4bc30','#fcdc58','#fff4a0'],{dither:.7});p.outline();c10Shade(p,40,172,14,3);}});

// ── dewdrops like glass domes ── o.inside: a bug seen through the water
defObj('ch10_dome',{w:4,h:2,frames:4,fps:3,size:[76,66],light:{x:28,y:-26,r:44,c:'#a0e0ff',a:.5},art(p,o,s,f){const cx=38,cy=34,R=30,r=['#3a88c4','#58b0e4','#88d4f6','#b4eaff','#dcf8ff'];
  p.ball(cx,cy,R,R*.93,r,{light:[.3,.62],dither:.35});p.clip();
  if(o.inside){const im=BugArt.get(o.inside,{frame:f>1?1:0}),g=im.getContext('2d').getImageData(0,0,64,64).data;for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4;if(g[i+3]<200)continue;const h='#'+[g[i],g[i+1],g[i+2]].map(v=>v.toString(16).padStart(2,'0')).join('');p.set(cx-25+x*.78,cy-20+y*.74,mixHex(h,'#a0dcf4',.42));}}
  else{for(let i=0;i<5;i++)c10Blade(p,cx-20+i*10,cy+26,cx-22+i*11,cy-2+((i*7)%9),2.4,r.map(c=>mixHex(c,'#48a050',.4)),4);}
  p.unclip();p.ell(cx-13,cy-14,8,5.6,'#ffffff');p.ell(cx-14,cy-13,5,3,'#eafcff');p.ell(cx-2,cy-20,3,2,'#ffffff');p.curve(cx-14,cy+22,cx+16,cy+26,cx+25,cy-4,'#f0ffff',2);p.curve(cx-26,cy+4,cx-24,cy+16,cx-14,cy+23,'#c8f2ff');
  const[u,v]=[[cx-13,cy-14],[cx+17,cy+14],[cx-4,cy-22],[cx+20,cy-8]][f];p.rect(u-4,v,9,1,'#fff');p.rect(u,v-4,1,9,'#fff');
  if(o.door){p.poly([[cx-8,cy+29],[cx-8,cy+14],[cx,cy+7],[cx+8,cy+14],[cx+8,cy+29]],'#2c6090');p.poly([[cx-6,cy+29],[cx-6,cy+15],[cx,cy+10],[cx+6,cy+15],[cx+6,cy+29]],'#f8d888');}
  p.outline('#2a6090');c10Shade(p,cx,cy+28,31,4);}});

// ── a bottlecap, upside down, is a town square ──
defObj('ch10_plaza',{w:15,h:11,flat:true,solid:false,size:[256,196],art(p){const cx=128,cy=98,Z=ramp('#b8bcc8'),R=ramp('#d83c34'),C=['#a8844c','#c8a468','#dcbc80','#ecd098','#f8e4b8'];
  p.ell(cx+2,cy+6,125,91,'#1c301c60');
  for(let i=0;i<42;i++){const a=i/42*6.2832,x=cx+Math.cos(a)*119,y=cy+Math.sin(a)*86;p.ball(x,y,9,7,R);}
  p.ell(cx,cy,117,84,R[1]);p.ell(cx,cy-1,114,81,Z[1]);p.ell(cx,cy+1,111,78,Z[3]);p.ell(cx,cy+2,107,74,Z[2]);p.ell(cx,cy+2,104,71,C[1]);p.ell(cx,cy+3,102,69,C[2]);
  for(let i=0;i<240;i++){const a=hash2(i,3)*6.28,q=Math.sqrt(hash2(i,5));p.rect(cx+Math.cos(a)*q*99,cy+3+Math.sin(a)*q*66,2,1,i%3?C[1]:C[3]);}
  p.ring(cx,cy+3,96,63,C[1],2);p.ring(cx,cy+2,96,63,C[3],1);p.ring(cx,cy+3,52,35,C[1],1);
  // the crown printed in the middle, worn by feet
  const Y=['#b84c34','#c85c40'],q=(pts,c)=>p.poly(pts.map(([a,b])=>[cx+a,cy+3+b]),c);q([[-36,16],[-42,-16],[-22,0],[-14,-24],[0,-2],[14,-24],[22,0],[42,-16],[36,16]],Y[0]);q([[-33,13],[-38,-10],[-21,4],[-14,-17],[0,3],[14,-17],[21,4],[38,-10],[33,13]],Y[1]);q([[-36,19],[36,19],[34,25],[-34,25]],Y[0]);for(const[a,b]of[[-42,-19],[-14,-27],[14,-27],[42,-19]])p.ell(cx+a,cy+3+b,3,3,Y[0]);
  for(let i=0;i<90;i++){const a=hash2(i,9)*88-44,b=hash2(i,11)*56-30;p.rect(cx+a,cy+3+b,3,1,C[2]);}
  p.outline('#4a1418');}});

// ── MISS VERDIGRIS ── for most of a minute you will think she is two trees.
{
  const V=['#1c4a26','#2f7434','#4ea044','#82c858','#bce884'],W=150,H=236;let body,legs,head;
  const prep=()=>{
    body=pxCanvas(W,H,p=>{const cx=75;
      // hind legs, on the far side of the path
      for(const s of[-1,1]){p.limb([[cx+s*16,112],[cx+s*50,70],[cx+s*54,150],[cx+s*50,188]],4,2.6,V);p.ball(cx+s*50,70,4.4,4.4,V);p.rect(cx+s*50-5,186,11,4,V[0]);p.limb([[cx+s*52,150],[cx+s*56,144]],1.2,.6,V);p.limb([[cx+s*52,164],[cx+s*57,159]],1.2,.6,V);}
      // folded wings and abdomen, foreshortened
      p.ball(cx,130,18,34,V,{dither:.4});p.clip();for(let i=0;i<6;i++)p.curve(cx-18,112+i*9,cx,118+i*9,cx+18,112+i*9,V[1]);p.unclip();
      p.gpoly([[cx-20,96],[cx-4,92],[cx-3,150],[cx-14,158],[cx-24,140]],V,{from:[cx-24,96],to:[cx,150]});p.gpoly([[cx+20,96],[cx+4,92],[cx+3,150],[cx+14,158],[cx+24,140]],V.slice(0,4).concat(V[3]),{from:[cx,96],to:[cx+24,150]});for(const s of[-1,1])for(let i=0;i<4;i++)p.line(cx+s*(5+i*4),98,cx+s*(5+i*4.4),148,V[1]);
      // the long neck
      p.limb([[cx,112],[cx,84],[cx,52]],9,7,V);p.line(cx-3,56,cx-3,104,V[4]);p.line(cx,60,cx,106,V[1]);
      // arms folded: she is praying, in a manner of speaking
      for(const s of[-1,1]){p.limb([[cx+s*5,60],[cx+s*24,74],[cx+s*30,88]],5,5,V);p.limb([[cx+s*30,90],[cx+s*22,66],[cx+s*8,48]],7,3.6,V);p.limb([[cx+s*8,46],[cx+s*15,64],[cx+s*17,82]],3,1.6,V);for(let i=0;i<5;i++)p.line(cx+s*(26-i*3.6),84-i*7,cx+s*(20-i*3),83-i*7,V[4]);p.ell(cx+s*25,78,2.4,2.4,'#f0a0b0');}
      // a lace collar. She made it.
      for(let i=0;i<9;i++)p.ball(cx-16+i*4,56+Math.sin(i/8*3.14)*5,3,3,['#c8c0d8','#e0dcec','#f4f0fa','#ffffff','#ffffff']);p.ball(cx,63,3,3,ramp('#c83848'),{spec:true});
      p.outline();c10Shade(p,cx,190,56,4);});
    legs=pxCanvas(W,H,p=>{const cx=75;for(const s of[-1,1]){p.limb([[cx+s*14,102],[cx+s*62,58],[cx+s*66,150],[cx+s*62,232]],5,3,V);p.ball(cx+s*62,58,5.4,5.4,V);p.rect(cx+s*62-6,229,13,4,V[0]);p.limb([[cx+s*65,150],[cx+s*70,143]],1.4,.7,V);p.limb([[cx+s*65,180],[cx+s*70,174]],1.4,.7,V);p.line(cx+s*66-2,120,cx+s*64-2,216,V[4]);}p.outline();});
    head=[0,1].map(b=>pxCanvas(76,72,p=>{const cx=38;for(const s of[-1,1])p.curve(cx+s*5,20,cx+s*14,2,cx+s*30,3,V[1],1.5);
      p.gpoly([[cx-26,18],[cx-12,14],[cx+12,14],[cx+26,18],[cx+13,40],[cx+4,54],[cx-4,54],[cx-13,40]],V,{from:[cx-20,12],to:[cx+20,56],dither:.4});
      for(const s of[-1,1]){p.ball(cx+s*24,20,10,12,['#4c7c38','#80b048','#b8dc70','#e0f4a8','#fbffe0'],{rot:s*.4,dither:.3});if(b)p.path([[cx+s*24-7,21],[cx+s*24,24],[cx+s*24+7,21]],V[0],2);else{p.ell(cx+s*23,22,2.4,3.4,'#182410');p.rect(cx+s*23-1,20,1,2,'#fff');}}
      p.rect(cx-1,18,2,3,V[4]);p.curve(cx-5,45,cx,49,cx+6,44,V[0],1.5);p.ell(cx-10,36,3,2,'#e8a088');p.ell(cx+10,36,3,2,'#e8a088');
      // spectacles, for reading labels
      for(const s of[-1,1])p.ring(cx+s*9,30,6,5,'#d8b048',1);p.rect(cx-3,29,6,1,'#d8b048');p.outline();}));
  };
  defObj('ch10_mantis',{w:9,h:1,solid:['.#.....#.'],draw(X,x,y,t,o){if(!body)prep();const q=World.player,cx=x+72,gone=flag('c10_mantis'),b=Math.sin(t*.03)*1.2,near=q?clamp((q.px+8-cx)/60,-1,1):0;o._n=lerp(o._n||0,near,.05);X.drawImage(body,Math.round(cx-75),Math.round(y-191));
    X.save();X.translate(Math.round(cx+o._n*7),Math.round(y-191+34+b));X.rotate(o._n*.28);X.drawImage(head[(t+31)%190<9?1:0],-38,-30);X.restore();}});
  defObj('ch10_mantislegs',{w:9,h:1,solid:['#.......#'],draw(X,x,y,t,o){if(!body)prep();X.drawImage(legs,Math.round(x+72-75),Math.round(y-235));}});
}

// ── Formica: the city ──
/** The Leafcutter Office: a filing cabinet eleven storeys high, and somebody works in every drawer. */
defObj('ch10_office',{w:8,h:3,doorX:3,frames:2,fps:.8,size:[136,150],light:[{x:56,y:-20,r:36,c:'#ffc870'},{x:30,y:-80,r:26,c:'#ffd890'},{x:96,y:-80,r:26,c:'#ffd890'}],art(p,o,s,f){const G=['#2c4438','#406450','#5c8c6c','#84b48c','#b8dcb4'],K=['#6a4028','#946038','#bc8450','#dcaa70','#f4d0a0'],x0=8,w=118;
  p.gpoly([[x0,22],[x0+w,22],[x0+w,144],[x0,144]],G,{from:[x0,20],to:[x0+w,144],dither:.3});p.rect(x0,22,w,3,G[4]);p.rect(x0+w-4,22,4,122,G[0]);
  for(let r=0;r<7;r++)for(let c=0;c<4;c++){const x=x0+5+c*28,y=29+r*15,open=(r*4+c*7+f*3)%6===0&&r<6;if(r>4&&c>0&&c<3)continue;p.rect(x,y,25,12,G[1]);p.rect(x+1,y+1,23,10,G[2]);p.rect(x+1,y+1,23,1,G[4]);p.rect(x+4,y+3,10,5,'#f8f0d8');p.rect(x+5,y+4,7,1,'#8890a0');p.rect(x+5,y+6,5,1,'#8890a0');p.rect(x+16,y+5,6,2,'#d8b048');
    if(open){p.rect(x-1,y+3,27,12,G[0]);p.rect(x,y+4,25,10,G[3]);p.rect(x,y+4,25,1,G[4]);p.rect(x+4,y+7,10,5,'#f8f0d8');p.rect(x+3,y-1,19,5,'#f8f4e8');for(let i=0;i<6;i++)p.rect(x+4+i*3,y-2+(i&1),1,5,'#c8b898');p.ball(x+19,y-1,3.4,3,['#5c1c14','#8c3020','#b84c30','#dc7448','#f8b080']);p.rect(x+17,y-2,1,1,'#180c10');}}
  // the roof: a leaf, a clock, and more forms than roof
  p.gpoly([[x0-6,22],[x0+20,6],[x0+w*.55,2],[x0+w+6,18],[x0+w-10,24]],['#2f6a2c','#48923a','#6cb850','#9cd870','#ccf0a0'],{from:[x0,2],to:[x0+w,26]});p.line(x0,21,x0+w*.8,8,'#2f6a2c');for(let i=0;i<5;i++)p.line(x0+20+i*18,17-i*2,x0+26+i*20,22-i,'#48923a');
  p.ball(x0+w/2,17,11,11,K);p.ell(x0+w/2,17,8.4,8.4,'#fffbf0');p.rect(x0+w/2-.5,11,1,6,'#38384c');p.line(x0+w/2,17,x0+w/2+4,19,'#38384c');for(let i=0;i<12;i++)p.set(x0+w/2+Math.cos(i*.5236)*7,17+Math.sin(i*.5236)*7,'#a04030');
  for(const[x,h]of[[18,9],[27,14],[98,12],[107,7]]){for(let i=0;i<h;i+=2){p.rect(x+(i%4?0:1),18-i,9,2,i%4?'#f8f4e8':'#e0d4b8');}}
  // the door
  p.poly([[40,144],[40,118],[46,108],[58,104],[70,108],[76,118],[76,144]],K[0]);p.poly([[43,144],[43,119],[48,111],[58,107],[68,111],[73,119],[73,144]],K[3]);p.poly([[47,144],[47,120],[58,111],[69,120],[69,144]],'#5c2c1c');p.poly([[50,144],[50,122],[58,115],[66,122],[66,144]],'#f0a850');p.rect(57,116,2,28,'#5c2c1c');p.rect(53,130,2,3,'#fff0c0');
  p.rect(84,112,32,20,K[0]);p.rect(85,113,30,18,'#f8f0d8');p.sprite(88,116,['xxx.xx..x..xxx','.x..x.x.x.x.x.','.x..xx..x.x.x.','.x..x.x.x..x..'].map(()=>''),{});for(let i=0;i<4;i++)p.rect(88,116+i*3.6,[22,18,24,12][i],1,'#8a7a90');p.ell(110,126,3,3,'#c84040');
  p.outline();c10Shade(p,68,145,62,4);}});
/** The Honeypot: a public house in half an acorn. Living barrels hang from the ceiling and complain. */
defObj('ch10_bar',{w:7,h:3,doorX:3,frames:2,fps:1,size:[126,122],light:[{x:56,y:-18,r:44,c:'#ffb040'},{x:20,y:-40,r:22,c:'#ffd070'},{x:94,y:-40,r:22,c:'#ffd070'}],art(p,o,s,f){const K=['#5c3420','#8a5430','#b87c44','#dca860','#f8d898'],C=['#4a3020','#6c4a2c','#94703c','#bc9850','#e0c478'],cx=63;
  p.ball(cx,78,52,44,K,{dither:.4});for(let y=112;y<124;y++)for(let x=0;x<126;x++)if(y>116)p.set(x,y,null);p.clip();for(let i=-4;i<5;i++)p.curve(cx+i*11,40,cx+i*14,80,cx+i*11,120,K[1]);p.unclip();
  // acorn cup for a hat
  p.ball(cx,42,56,24,C,{dither:.3});p.clip();for(let r=0;r<6;r++)for(let i=0;i<13;i++){const x=8+i*9+(r&1)*4.5,y=22+r*8;p.curve(x-4,y,x,y+6,x+4,y,C[0]);p.rect(x-1,y+1,2,1,C[4]);}p.unclip();p.limb([[cx,20],[cx+3,8],[cx+12,2]],5,4,C);
  // windows, door, glowing honey sign
  for(const x of[24,102]){p.ell(x,82,11,12,K[0]);p.ell(x,82,9,10,'#ffd070');p.ell(x-1,80,6,6,'#fff0b0');p.rect(x-.5,72,1,20,K[0]);p.rect(x-9,82,18,1,K[0]);p.ball(x+(f?2:-2),86,3,4,['#5c1c14','#8c3020','#b84c30']);}
  p.poly([[cx-15,116],[cx-15,86],[cx-9,76],[cx,72],[cx+9,76],[cx+15,86],[cx+15,116]],K[0]);p.poly([[cx-12,116],[cx-12,87],[cx-7,79],[cx,75],[cx+7,79],[cx+12,87],[cx+12,116]],'#c84830');p.rect(cx-1,76,2,40,K[0]);p.ell(cx-5,90,3.4,4,'#ffd890');p.ell(cx+5,90,3.4,4,'#ffd890');p.rect(cx-5,102,2,3,'#f8d860');p.rect(cx+4,102,2,3,'#f8d860');
  p.rect(cx-22,56,44,14,K[0]);p.rect(cx-21,57,42,12,'#3c2430');p.ball(cx-13,63,4.6,4.8,['#a85c10','#d88c20','#f8b838','#fcdc70','#fff4c0'],{spec:true});p.ball(cx,63,4.6,4.8,['#a85c10','#d88c20','#f8b838','#fcdc70','#fff4c0'],{spec:true});p.ball(cx+13,63,4.6,4.8,f?['#a85c10','#d88c20','#f8b838','#fcdc70','#fff4c0']:['#4c3420','#6c4a28','#8c6434'],{spec:!!f});
  p.outline();c10Shade(p,cx,117,50,4);}});
/** The Crossing: nobody built it. Four hundred ants are it. */
{const memo={};
 defObj('ch10_bridge',{w:7,h:9,flat:true,solid:['##...##','##...##','##...##','##...##','##...##','##...##','##...##','##...##','##...##'],draw(X,x,y,t,o){const f=Math.floor(t/20)%4;let c=memo[f];if(!c)c=memo[f]=pxCanvas(112,150,p=>{
    const A=['#5c1c14','#8c3020','#b84c30','#dc7448','#f8b080'],D=['#3c1410','#5c2018','#7c3020'];p.rect(16,0,82,148,'#3c1814');
    for(let j=0;j<16;j++)for(let i=0;i<9;i++){const k=j*9+i,x=21+i*8.6+(j&1)*4,y=3+j*9.4,w=(k*7+f)%9===0?1:0,r=(i===0||i===8)?D.concat(A[2],A[3]):(k*5)%3?A:[A[0],A[0],A[1],A[2],A[3]];
      for(const e of[-1,1]){p.line(x-3,y+1,x-6+e,y+e*4+w,D[0]);p.line(x+1,y+1,x+e,y+e*5,D[0]);p.line(x+4,y+1,x+7+e,y+e*4-w,D[0]);}
      p.ball(x-4,y+w,3.4,2.6,r);p.ball(x,y,2,1.8,r);p.ball(x+4,y-w*.5,2.8,2.6,r);p.set(x+5,y-1,(f===2&&k%5===0)?r[1]:'#ffffff');}
    // two rails: the taller ones, holding hands over their heads
    for(const s of[0,1])for(let j=0;j<11;j++){const x=s?98:13,y=6+j*13.6;p.ball(x,y+4,3.6,4.4,A);p.ball(x,y-2,3,3,A,{spec:true});p.rect(x-2,y-3,1,1,'#fff');p.rect(x+1,y-3,1,1,'#fff');p.limb([[x-3,y-2],[x-5,y-8],[x,y-11]],1,1,D);p.limb([[x+3,y-2],[x+5,y-8],[x,y-11]],1,1,D);}
    p.outline('#30100c');});X.drawImage(c,x,Math.round(y-147));}});}
/** Where new dung beetles learn which end to push. */
defObj('ch10_arena',{w:11,h:5,doorX:5,size:[190,130],frames:2,fps:2,art(p,o,s,f){const K=['#5c3a26','#84583a','#ac7c50','#d0a470','#f0cc98'],cx=95;
  p.ell(cx,84,90,42,K[0]);p.ell(cx,80,90,42,K[2]);p.ell(cx,78,86,39,K[3]);p.ell(cx,82,72,31,K[0]);p.ell(cx,84,70,30,'#c8a070');p.ell(cx,86,66,27,'#d8b080');for(let i=0;i<120;i++){const a=hash2(i,1)*6.28,q=Math.sqrt(hash2(i,2))*.95;p.rect(cx+Math.cos(a)*q*64,86+Math.sin(a)*q*25,2,1,i%3?'#c09868':'#ecc898');}
  // tiers full of people who have come to see somebody fail
  for(let r=0;r<2;r++)for(let i=0;i<26;i++){const a=Math.PI+(i+.5)/26*Math.PI,x=cx+Math.cos(a)*(76+r*8),y=78+Math.sin(a)*(33+r*4)-r*5,c=[['#5c1c14','#8c3020','#b84c30','#dc7448'],['#2c2c40','#48486a','#6c6c98','#a0a0c8'],['#6a4028','#946038','#bc8450','#dcaa70'],['#2c4c2c','#4c7c44','#74ac5c','#a8d888']][(i*3+r)%4],j=((i*5+r*3)%4===0&&f)?1:0;p.ball(x,y-j,3.2,3,c);p.set(x-1,y-1-j,'#fff');p.set(x+1,y-1-j,'#fff');}
  // course flags and one enormous ball
  p.ball(cx-30,82,13,13,['#3c2818','#5c4028','#7c5c3c','#a08058','#c8a878'],{dither:.6});p.ball(cx-46,90,5,4,['#1c1c30','#34344c','#54546c','#8888a8']);for(const[x,y,c]of[[cx+8,88,'#e04840'],[cx+30,78,'#4080e0'],[cx+44,94,'#f0c030']]){p.rect(x,y-14,1,16,'#6a4028');p.poly([[x+1,y-14],[x+10,y-11+f],[x+1,y-8]],c);}
  p.rect(cx-16,108,32,18,null);for(let y=106;y<128;y++)for(let x=cx-15;x<cx+15;x++)p.set(x,y,y<112?'#c09060':'#d0a470');for(const s of[-1,1]){p.rect(cx+s*18-4,92,8,32,K[2]);p.rect(cx+s*18-4,92,3,32,K[4]);p.ball(cx+s*18,90,6,6,['#3c2818','#5c4028','#7c5c3c','#a08058','#c8a878']);}
  p.outline();c10Shade(p,cx,122,88,5);}});

// ── things made of ants ── every seat in the camp has an opinion
{const memo={},A=['#2c1c30','#48304a','#6c4a64','#94708c','#c8a8bc'];
 const one=(p,x,y,s=1,w=0)=>{for(const e of[-1,1]){p.line(x-2*s,y+1,x-5*s,y+4*e+w,A[0]);p.line(x+2*s,y+1,x+5*s,y+4*e-w,A[0]);}p.ball(x-3*s,y,2.8*s,2.2*s,A);p.ball(x,y,1.8*s,1.6*s,A);p.ball(x+3.4*s,y,2.4*s,2.4*s,A);p.set(x+4*s,y-1,'#ffe070');};
 defObj('ch10_anttent',{w:4,h:2,label:'Knock',draw(X,x,y,t,o){const f=Math.floor((t+o.seed*7)/22)%3;const c=memo['t'+f]||(memo['t'+f]=pxCanvas(76,66,p=>{for(let r=0;r<10;r++){const w=4+r*3.3,n=Math.max(1,Math.round(w*2/7));for(let i=0;i<n;i++)one(p,38-w+(i+.5)*w*2/n,8+r*5.6,1,(i+r+f)%3===0?1:0);}p.poly([[38,28],[48,63],[28,63]],'#1c1020');p.poly([[38,34],[44,63],[32,63]],'#4c2c3c');p.outline();c10Shade(p,38,63,34,3);}));X.drawImage(c,x-6,Math.round(y-65));}});
 defObj('ch10_antchair',{w:1,h:1,label:'Sit',draw(X,x,y,t,o){const f=Math.floor((t+o.seed*7)/26)%2;const c=memo['c'+f]||(memo['c'+f]=pxCanvas(24,30,p=>{for(const[a,b]of[[8,8],[16,8],[8,13],[16,13],[7,19],[13,19],[18,19],[6,25],[18,25]])one(p,a,b,.9,f);p.outline();}));X.drawImage(c,x-4,Math.round(y-29));}});
 defObj('ch10_antflag',{w:1,h:1,draw(X,x,y,t,o){const f=Math.floor(t/14)%2;const c=memo['f'+f]||(memo['f'+f]=pxCanvas(40,72,p=>{for(let i=0;i<9;i++)one(p,10,66-i*7,.8,(i+f)%2);p.poly([[13,6],[34,8+f*2],[29,14],[34,21-f],[13,20]],'#d84848');p.poly([[13,6],[34,8+f*2],[13,10]],'#f08070');p.poly([[18,10],[24,13],[18,16]],'#fff4e0');p.outline();}));X.drawImage(c,x-4,Math.round(y-71));}});
 defObj('ch10_antwall',{w:3,h:1,draw(X,x,y,t,o){const f=Math.floor((t+o.seed)/24)%2;const c=memo['w'+f]||(memo['w'+f]=pxCanvas(56,28,p=>{for(let r=0;r<3;r++)for(let i=0;i<6;i++)one(p,6+i*9+(r&1)*4,7+r*7,1,(i+r+f)%3===0?1:0);p.outline();}));X.drawImage(c,x-4,Math.round(y-27));}});}

// ── inside the gnome, and inside the shoe ──
defObj('ch10_organ',{w:5,h:2,label:'Listen',frames:2,fps:2,size:[90,96],light:{x:40,y:-30,r:40,c:'#ffe0a0'},art(p,o,s,f){const K=ramp('#8a5438'),Sx=[['#8c2434','#d84858','#ffffff'],['#2c4c94','#5080d8','#ffffff'],['#8a7420','#e0c040','#ffffff'],['#2c7c4c','#50b878','#ffffff']];
  // drinking straws, sorted by note
  for(let i=0;i<9;i++){const h=[44,56,64,70,76,70,64,56,44][i],x=8+i*8.4,q=Sx[i%4];p.rect(x,80-h,7,h,q[2]);for(let y=80-h;y<80;y++)for(let k=0;k<7;k++)if(((y+k)>>2)%3===0)p.set(x+k,y,q[1]);p.rect(x+5,80-h,2,h,q[0]);p.rect(x,80-h,7,2,'#fffbe8');p.rect(x+1,80-h+1,5,1,'#30202c');p.poly([[x+1,72],[x+6,72],[x+3.5,66]],'#30202c');}
  p.rect(4,68,82,24,K[1]);p.rect(5,69,80,22,K[2]);p.rect(5,69,80,2,K[4]);p.rect(20,74,50,9,'#f8f4e8');for(let i=0;i<16;i++)if(i%7!==2&&i%7!==6)p.rect(22+i*3,74,2,5,'#30283c');p.rect(20,83,50,1,K[0]);for(let i=0;i<6;i++)p.rect(24+i*8,86,5,3,K[0]);
  if(f)for(const[x,y]of[[20,20],[62,14]]){p.rect(x,y,1,6,'#fff0a0');p.ell(x-1,y+6,1.6,1.2,'#fff0a0');}p.outline();c10Shade(p,45,92,42,3);}});
defObj('ch10_match',{w:1,h:1,frames:3,fps:5,size:[14,44],light:{x:8,y:-34,r:34,c:'#ffb050',flicker:true},art(p,o,s,f){p.rect(5,16,4,24,'#e8c888');p.rect(5,16,1,24,'#fff0c8');p.rect(8,16,1,24,'#a87c48');p.ball(7,14,3.4,4,ramp('#c83c30'));const w=[0,1,-1][f];p.poly([[4,13],[3,8],[6+w,1],[10,7],[10,13]],'#f07828');p.poly([[5,13],[5,9],[7+w,4],[9,9],[9,13]],'#fcd048');p.rect(6,10,2,3,'#fffbe0');p.ell(7,40,6,2.6,'#8c5438');p.ell(7,39,5,2,'#c08050');p.outline();}});
defObj('ch10_pew',{w:3,h:1,size:[52,22],art(p){const K=ramp('#c89458');p.rect(3,2,46,5,K[3]);p.rect(3,2,46,1,K[4]);p.rect(3,7,46,6,K[1]);p.rect(3,12,46,4,K[2]);p.rect(3,12,46,1,K[4]);for(const x of[4,24,45]){p.rect(x,3,3,17,K[2]);p.rect(x,3,1,17,K[4]);}p.ball(3,4,2.6,2.6,ramp('#c83c30'));p.ball(49,4,2.6,2.6,ramp('#c83c30'));p.outline();}});
defObj('ch10_rose',{w:5,h:1,flat:true,solid:false,size:[84,72],oy:0,light:{x:40,y:-30,r:60,c:'#f0c8ff'},art(p){const cx=42,cy=36,Y=ramp('#d8a838');p.ell(cx,cy,34,34,Y[1]);p.ell(cx-1,cy-1,33,33,Y[3]);p.ell(cx,cy,30,30,'#2c1c34');const G=['#f06878','#f8c850','#70d090','#60b0f0','#c088f0','#f8a058'];
  for(let y=-29;y<=29;y++)for(let x=-29;x<=29;x++){const d=Math.hypot(x,y),a=(Math.atan2(y,x)/Math.PI/2+1)%1;if(d>28.5)continue;const n=d<9?6:d<19?12:24,e=Math.abs(a*n-Math.round(a*n))/n*6.28*d,i=Math.floor(a*n);if(d<4)p.set(cx+x,cy+y,'#fff8d0');else if(d>5&&d<9&&e>.8)p.set(cx+x,cy+y,G[i%6]);else if(d>10.5&&d<18.5&&e>.9)p.set(cx+x,cy+y,mixHex(G[(i+2)%6],'#fff',(x-y)>8?.35:.1));else if(d>20&&e>.9)p.set(cx+x,cy+y,mixHex(G[(i+4)%6],'#fff',y<0?.3:.05));}p.outline();}});
defObj('ch10_reel',{w:2,h:1,size:[34,30],art(p){const T=ramp('#58a8c8'),K=ramp('#d8a868');p.ball(17,23,15,5,K);p.rect(6,8,22,15,T[2]);for(let i=0;i<7;i++){p.rect(6,8+i*2,22,1,T[i&1?1:3]);}p.rect(6,8,3,15,T[4]);p.rect(24,8,4,15,T[1]);p.ell(17,7,15,5,K[1]);p.ell(17,6,15,5,K[3]);p.ell(17,6,4,1.6,K[0]);p.outline();}});
defObj('ch10_thimble',{w:1,h:1,label:'Look',size:[20,24],art(p){const m=ramp('#a8b4c8');c10Tube(p,[[5,3],[3,19]],[[15,3],[17,19]],m);p.ell(10,4,5,2,m[4]);p.rect(2,18,16,3,m[3]);p.rect(2,20,16,1,m[1]);for(let y=6;y<16;y+=3)for(let x=6;x<15;x+=3)p.set(x+(y&1),y,m[0]);p.outline();}});
defObj('ch10_stamp',{w:2,h:1,flat:true,solid:false,label:'Look',size:[34,30],art(p){for(let i=0;i<9;i++){p.ell(3+i*3.5,2,1.8,1.8,'#f8f4e8');p.ell(3+i*3.5,27,1.8,1.8,'#f8f4e8');}p.rect(2,2,30,25,'#f8f4e8');p.rect(5,5,24,19,'#88b8d8');p.rect(5,17,24,7,'#68a858');p.ball(17,14,6,7,ramp('#e8b888'));p.ball(17,8,7,4,ramp('#7a4a2c'));p.rect(14,13,1,2,'#282030');p.rect(19,13,1,2,'#282030');p.rect(11,20,13,4,'#d84840');p.outline();}});
defObj('ch10_scrumpled',{w:2,h:1,label:'Look',size:[34,28],art(p){const r=['#a8b0c0','#c8ccd8','#e4e8f0','#f6f8fc','#ffffff'];p.ball(17,16,15,10,r,{dither:.6});for(const[a,b,c,d]of[[6,14,14,10],[14,10,22,16],[22,16,29,12],[10,20,18,22],[18,22,24,19],[12,8,16,16]])p.line(a,b,c,d,r[0]);p.outline();}});

// ── THE NUMBER 9 ── a millipede with a timetable. Every foot is in a red boot.
{
  const SH=['#2c1830','#502a48','#7c4258','#a8604c','#d08858'],BT=['#8c1c24','#c83038','#e85048','#f88070'];
  /** The bus, w wide: p = canvas, ph = walking phase 0..1, bare = index of the boot that is missing (or -1) */
  globalThis.c10Bus=(p,ph,bare)=>{const n=13,x0=46,st=17,y=34;
    for(let i=0;i<n;i++)for(const far of[1,0]){const x=x0+i*st+(far?9:0),a=Math.sin((ph+i*.13+(far?.5:0))*6.2832),fx=x+a*4,fy=62-Math.max(0,Math.cos((ph+i*.13+(far?.5:0))*6.2832))*4-(far?2:0);p.limb([[x,y+8],[x+a*2,y+18],[fx,fy-4]],1.7,1.3,far?SH.slice(0,3):SH);
      if(bare===i&&!far){p.rect(fx-2,fy-4,5,4,'#f8d8b8');for(let k=0;k<3;k++)p.set(fx-3+k*2,fy-1,'#c89070');}
      else{p.rect(fx-2,fy-6,4,6,BT[far?0:2]);p.rect(fx-5,fy-3,7,3,BT[far?0:2]);if(!far){p.rect(fx-2,fy-6,4,1,'#fff0e0');p.set(fx-4,fy-3,BT[3]);}p.rect(fx-5,fy-1,7,1,BT[0]);}}
    for(let i=n;i>=0;i--){const x=x0+i*st,b=Math.round(Math.sin((ph+i*.1)*6.2832)*.8);p.ball(x,y+b,11.5,12,SH,{dither:.3});p.clip();p.rect(x-1,y-13+b,2,26,SH[0]);p.rect(x+1,y-13+b,1,26,SH[3]);p.unclip();
      if(i>0&&i<n){p.rect(x+3,y-4+b,8,8,SH[0]);p.rect(x+4,y-3+b,6,6,'#ffe08c');p.rect(x+4,y-3+b,6,1,'#fff8d0');if(i%3===1){p.rect(x+6,y-1+b,3,4,'#b85030');p.set(x+5,y+b,'#b85030');}else if(i%4===2){p.rect(x+6,y+b,3,3,'#48a050');p.rect(x+6,y-1+b,2,1,'#48a050');}}}
    p.rect(x0+4,y-12,n*st-14,2,'#f8d048');p.rect(x0+4,y-10,n*st-14,1,'#a87420');
    // her face: kind, tired, on time
    const b=Math.round(Math.sin(ph*6.2832)*.8);p.ball(27,y+b,17,16,SH,{dither:.3,spec:true});for(const s of[0,1]){p.ell(15+s*13,y-3+b,4.6,5.2,'#fff');p.ell(14.4+s*13,y-2+b,2.4,3,'#201428');p.set(13+s*13,y-4+b,'#fff');p.path([[10+s*13,y-9+b],[15+s*13,y-10+b],[20+s*13,y-8+b]],SH[0]);p.curve(18+s*12,y-14+b,14+s*13,y-26+b,4+s*15,y-27+b,SH[1],2);p.ell(4+s*15,y-27+b,2,2,'#f8d048');}
    p.curve(13,y+7+b,20,y+11+b,28,y+6+b,SH[0]);p.ell(32,y+6+b,3,2,'#e07868');
    // the board
    p.rect(60,y-24,38,13,'#20242c');p.rect(61,y-23,36,11,'#2c3440');p.sprite(64,y-21,['.xxx....xxx.x..x.x...x.','x...x...x...x..x.xx..x.','x...x...xx..x..x.x.x.x.','.xxxx...x...x..x.x..xx.','....x...x...x..x.x...x.','....x...x...x..x.x...x.','.xxx....x....xx..x...x.'],{x:'#ffc840'});};
}
defObj('ch10_bus',{w:16,h:3,label:'Look',frames:4,fps:2,size:[284,70],art(p,o,s,f){c10Bus(p,o.run?f/4:.08,o.bare?4:-1);if(!o.run&&f===1)p.sprite(12,29,['aaaaaaa','bbbbbbb'],{a:'#7c4258',b:'#502a48'});p.outline();c10Shade(p,140,65,130,4);}});
defObj('ch10_stop',{w:1,h:1,label:'Read',size:[26,54],art(p){p.rect(12,12,3,38,'#c8ccd8');p.rect(14,12,1,38,'#7c8498');p.ball(13,11,10,10,ramp('#d84038'));p.ell(13,11,7,7,'#fff8ec');p.sprite(10,7,['.xxx.','x...x','x...x','.xxxx','....x','....x','.xxx.'],{x:'#a02028'});p.rect(5,24,17,11,'#f8f0d8');for(let i=0;i<4;i++)p.rect(7,26+i*2,i===3?6:13,1,'#8890a0');p.outline();c10Shade(p,13,50,8,2);}});

// ── the way in: a hill, if you are four millimetres tall ──
defObj('ch10_anthill',{w:12,h:4,doorX:5,size:[220,150],light:[{x:88,y:-22,r:44,c:'#ffb050'}],art(p){const r=['#6a4028','#946038','#bc8450','#dcaa70','#f4d0a0'],cx=104;
  for(let i=0;i<900;i++){const u=hash2(i,2),a=hash2(i,3)*2-1,y=142-u*112,w=(1-u*.72)*100,x=cx+a*w*(1-.12*Math.abs(a)),l=clamp(.5-a*.42+(u-.4)*.25,0,.99);const c=r[clamp(Math.floor(l*5+hash2(i,7)*1.4-.7),0,4)];p.ball(x,y,3+hash2(i,5)*3,2.6+hash2(i,6)*2,[r[0],mixHex(c,r[0],.45),c,mixHex(c,'#fff4d8',.25),mixHex(c,'#fff4d8',.5)]);}
  p.ell(cx,32,30,8,r[1]);p.ell(cx,33,25,6,'#3a2018');for(let i=0;i<16;i++)p.ball(cx-28+i*3.7,37+Math.sin(i/15*3.14)*3,3,2.6,r);
  // steps and a proper doorway, matchstick-framed
  p.poly([[cx-24,144],[cx-24,104],[cx-16,86],[cx,78],[cx+16,86],[cx+24,104],[cx+24,144]],'#4a2a1c');p.poly([[cx-19,144],[cx-19,106],[cx-12,92],[cx,85],[cx+12,92],[cx+19,106],[cx+19,144]],'#241018');p.poly([[cx-13,144],[cx-13,112],[cx,96],[cx+13,112],[cx+13,144]],'#8c4418');p.poly([[cx-8,144],[cx-8,118],[cx,106],[cx+8,118],[cx+8,144]],'#f09838');p.poly([[cx-4,144],[cx-4,126],[cx,118],[cx+4,126],[cx+4,144]],'#fff0a8');
  for(const s of[-1,1]){p.rect(cx+s*25-3,92,6,52,'#e8c888');p.rect(cx+s*25-3,92,2,52,'#fff0c8');p.rect(cx+s*25+2,92,1,52,'#a87c48');p.ball(cx+s*25,90,5.4,6,ramp('#d8443c'),{spec:true});}
  p.rect(cx-34,72,68,13,'#7a4a28');p.rect(cx-33,73,66,11,'#e8c888');p.rect(cx-33,73,66,2,'#fff0c8');p.sprite(cx-28,76,['x..x.x.x..x..xxx..x.x.xxx.x..x..x..x.xxx.x.x','x..x.x..xx.....x..xxx.x...xx.x..xx.x.x...xx.','xxxx.x..xx.....x..x.x.xx..x.xx..x.xx.xx..xx.','x..x.x.x..x....x..x.x.xxx.x..x..x..x.xxx.x.x'].map(()=>''),{});
  // MIND YOUR HEAD, in ant
  for(let i=0;i<3;i++){const x=cx-22+i*19;p.ball(x,79,3,2.4,ramp('#b04a30'));p.ball(x+5,79,2,1.8,ramp('#b04a30'));p.ball(x+9,79,3,2.4,ramp('#b04a30'));for(const k of[1,5,9])p.line(x+k,81,x+k+(i-1),83,'#5a2018');}
  c10Moss(p,cx-94,126,30);c10Moss(p,cx+56,120,34);c10Moss(p,cx-60,70,18);c10Blade(p,8,146,2,84,5,C10G,-6);c10Blade(p,16,147,22,102,4,C10G,4);c10Blade(p,206,147,214,92,5,C10G,6);
  p.outline();c10Shade(p,cx,145,102,4);}});

// ── litter, seen from below ──
defObj('ch10_slip',{w:15,h:8,flat:true,solid:false,label:'Read',size:[244,136],art(p){const P='#f8f0d8',I='#38406c';p.poly([[6,14],[232,4],[240,122],[12,132]],'#1c301c50');p.poly([[2,10],[228,0],[236,117],[8,127]],'#b8a888');p.poly([[4,11],[226,1],[234,115],[9,125]],P);p.poly([[4,11],[226,1],[227,20],[5,30]],'#d84840');
  const F={S:['.xxx','x...','.xx.','...x','xxx.'],O:['.xx.','x..x','x..x','x..x','.xx.'],R:['xxx.','x..x','xxx.','x.x.','x..x'],Y:['x..x','x..x','.xx.','.x..','.x..'],W:['x...x','x...x','x.x.x','xx.xx','x...x'],E:['xxxx','x...','xxx.','x...','xxxx'],M:['x...x','xx.xx','x.x.x','x...x','x...x'],I:['x','x','x','x','x'],D:['xxx.','x..x','x..x','x..x','xxx.'],U:['x..x','x..x','x..x','x..x','.xx.'],' ':['..','..','..','..','..']};
  const w=(t,x,y,k,c,sl)=>{for(const ch of t){const g=F[ch];g.forEach((r,j)=>[...r].forEach((q,i)=>{if(q==='x')p.rect(x+i*k,y+j*k-Math.round((x+i*k)*sl),k,k,c);}));x+=(g[0].length+1)*k;}};
  w('SORRY WE',14,13,3,'#fff4e0',.045);w('MISSED YOU',18,44,4,I,.045);
  for(let i=0;i<3;i++){const y=78+i*13;p.poly([[20,y],[30,y-.5],[30.5,y+9],[20.5,y+9.5]],I);p.rect(22,y+2,7,6,P);p.line(40,y+4,40+[120,96,138][i],y+4-[5,4,6][i],'#8c90ac',3);}
  p.line(22,95,25,99,'#d84840',2);p.line(25,99,31,89,'#d84840',2);p.line(150,112,214,108,I,1);p.curve(156,108,170,92,178,106,'#3858c0',2);p.curve(178,106,190,96,204,104,'#3858c0',2);
  p.poly([[206,40],[222,39],[223,60],[207,61]],'#d8d0b0');p.ring(214,50,7,7,'#a04848',1);
  // years of small feet
  for(let i=0;i<60;i++){const u=i/60;p.set(20+u*200,70+Math.sin(u*7)*20+(i&1)*2,'#c8b890');}c10Moss(p,8,118,40);c10Moss(p,196,106,34);p.outline('#5a4c3c');}});
defObj('ch10_pencil',{w:14,h:3,flat:true,solid:['..............','..............','..............'],size:[232,46],art(p){const Y=['#8c5c10','#c88c1c','#f0b830','#fcd860','#fff0a0'],y=4;p.rect(8,y+32,206,6,'#1c301c50');
  p.rect(6,y,24,34,'#c85c6c');p.rect(6,y,24,9,'#f0a0a8');p.rect(6,y+9,24,14,'#e07c88');for(let j=0;j<34;j++){const c=Math.abs(j-17);if(c>13)p.set(6,y+j,null);if(c>15)p.set(7,y+j,null);}
  p.rect(30,y,16,34,'#b8c0cc');p.rect(30,y,16,9,'#e8eef4');p.rect(30,y+24,16,10,'#78849c');for(const x of[33,37,41])p.rect(x,y,1,34,'#8890a4');
  p.rect(46,y,142,11,Y[3]);p.rect(46,y+11,142,12,Y[2]);p.rect(46,y+23,142,11,Y[1]);p.rect(46,y,142,1,Y[4]);p.rect(46,y+10,142,1,Y[4]);p.rect(46,y+22,142,1,Y[1]);
  for(let j=0;j<34;j++){const k=Math.abs(j-17),e=188+Math.round(Math.sin(j*.9)*2);for(let x=e;x<224-k*1.9;x++)p.set(x,y+j,x>214?'#3a3a48':j<11?'#fce4b8':j<23?'#f0cc98':'#d0a470');}
  // somebody's teeth. Yours.
  for(const[x,j]of[[58,3],[66,4],[74,2],[62,13],[71,14],[60,26],[69,27]]){p.rect(x,y+j,5,3,Y[0]);p.rect(x,y+j+2,5,1,Y[4]);}
  p.sprite(104,y+14,['x..x.xx.','x..x.x.x','xxxx.xx.','x..x.x.x','x..x.xx.'],{x:Y[0]});p.outline();}});
defObj('ch10_marble',{w:4,h:2,frames:2,fps:1,label:'Look',size:[70,66],light:{x:32,y:-24,r:36,c:'#80c0ff',a:.5},art(p,o,s,f){const r=['#1c4470','#2c6ca0','#4c98cc','#88c8ec','#c8ecff'];p.ball(35,32,29,29,r,{light:[.4,.6],dither:.4});p.clip();for(let i=0;i<3;i++){const c=['#f0b038','#e85040','#fff0d0'][i];p.curve(12+i*5,50,30+i*4,4+i*8,58-i*2,18+i*6,c,5-i);p.curve(12+i*5,50,28+i*4,42,56-i*2,20+i*6,c,3);}p.unclip();p.ell(23,18,8,5.6,'#ffffff');p.ell(33,11,3,2,'#e8f8ff');p.curve(20,56,44,60,58,38,'#c8f0ff',2);if(f)p.rect(19,18,9,1,'#fff');p.outline('#0c2848');c10Shade(p,35,61,28,4);}});
defObj('ch10_coin',{w:4,h:2,label:'Look',size:[66,60],art(p){const Y=['#8a5c14','#c48c24','#ecc044','#fce078','#fff8c8'];p.ell(36,30,27,27,Y[0]);p.ell(32,30,27,27,Y[1]);p.ell(32,29,26,26,Y[2]);p.ring(32,29,24,24,Y[3],2);p.ring(32,30,20,20,Y[1],1);for(let i=0;i<30;i++){const a=i/30*6.283;p.rect(32+Math.cos(a)*25.4,29+Math.sin(a)*25.4,1,1,Y[4]);}
  p.ell(30,26,8,9,Y[1]);p.ell(29,25,7,8,Y[3]);p.poly([[20,46],[24,36],[36,36],[42,46]],Y[1]);p.poly([[20,44],[24,35],[34,35],[39,44]],Y[3]);p.rect(26,24,2,2,Y[0]);p.poly([[20,21],[30,14],[38,20]],Y[1]);p.line(14,16,22,10,'#fffbe0',2);c10Moss(p,12,51,30);p.outline();c10Shade(p,34,56,26,3);}});
defObj('ch10_toffee',{w:6,h:2,label:'Look',size:[102,56],art(p){const R=ramp('#e05078'),K=ramp('#b8702c');for(const s of[-1,1]){const x=50+s*30;p.poly([[x,28],[x+s*18,8],[x+s*21,16],[x+s*17,22],[x+s*22,30],[x+s*16,36],[x+s*19,46]],R[2]);p.poly([[x,28],[x+s*18,8],[x+s*20,14],[x+s*4,28]],R[3]);p.line(x+s*2,28,x+s*15,20,R[1]);p.line(x+s*2,29,x+s*15,36,R[0]);}
  p.gpoly([[20,14],[80,10],[82,46],[18,48]],R,{from:[30,4],to:[70,56],dither:.4});p.poly([[52,12],[72,11],[78,28],[68,34],[70,47],[46,48],[54,34],[46,24]],K[2]);p.poly([[52,12],[72,11],[75,20],[56,22]],K[4]);p.poly([[70,47],[46,48],[54,36],[68,36]],K[1]);for(let i=0;i<4;i++)p.rect(24+i*6,13,3,34,i&1?R[4]:'#fff4f0');p.ell(63,17,4,1.6,'#fff0c8');
  p.rect(86,26,1,24,'#8a6038');for(const y of[30,37,44]){p.rect(83,y,7,1,'#8a6038');}p.outline();c10Shade(p,50,49,40,4);}});
defObj('ch10_button',{w:2,h:1,label:'Look',size:[36,26],art(p){const B=ramp('#4888c8');p.ell(18,14,16,9,B[0]);p.ell(18,12,16,9,B[2]);p.ell(17,11,13,7,B[3]);p.ell(18,12,11,5.6,B[2]);for(const[x,y]of[[14,10],[21,10],[14,14],[21,14]])p.ell(x,y,1.4,1,B[0]);p.line(8,8,14,5,'#fff');p.outline();c10Shade(p,18,22,14,2);}});
defObj('ch10_key',{w:5,h:2,flat:true,solid:false,label:'Look',size:[90,36],art(p){const Y=ramp('#b89858');p.ell(16,18,14,14,Y[1]);p.ell(15,17,13,13,Y[3]);p.ell(15,17,7,7,null);for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++)if(x*x+y*y<50)p.set(15+x,17+y,null);p.rect(28,14,54,7,Y[2]);p.rect(28,14,54,2,Y[4]);p.rect(28,20,54,1,Y[0]);p.poly([[64,20],[64,30],[68,30],[68,25],[72,25],[72,32],[77,32],[77,20]],Y[2]);c10Moss(p,34,18,20);p.outline();}});

// ── inside the hill ──
/** What fell out of a running giant's pocket, the night before everything. */
defObj('ch10_crumb',{w:7,h:3,label:'Look',size:[124,118],light:[{x:20,y:-10,r:26,c:'#ffd890'},{x:92,y:-10,r:26,c:'#ffd890'}],art(p){const r=['#8c5424','#b87830','#dca04c','#f4c878','#fce8b0'],T=ramp('#c09468');
  for(let i=0;i<3;i++){p.rect(8+i*6,104-i*6,108-i*12,8,T[i===1?3:2]);p.rect(8+i*6,104-i*6,108-i*12,1,T[4]);p.rect(84-i*2,105-i*6,32-i*4,7,T[1]);}
  p.ball(60,58,40,34,r,{dither:.5});p.ball(36,66,22,22,r,{dither:.5});p.ball(84,64,22,24,r,{dither:.5});p.ball(56,36,24,20,r,{dither:.5});p.ball(76,42,16,14,r,{dither:.5});p.ball(60,78,38,16,r,{dither:.5});
  p.clip();for(let i=0;i<46;i++){const x=18+hash2(i,2)*86,y=22+hash2(i,4)*70;p.ell(x,y,1+hash2(i,5)*2.4,1+hash2(i,6)*1.6,r[1]);p.rect(x-1,y+2,3,1,r[4]);}for(const[x,y]of[[44,48],[74,60],[56,74],[88,74],[30,70],[62,30]]){p.ball(x,y,5,4,['#2c1418','#4a2028','#6c3038','#94505a','#c08088']);}p.unclip();
  // brass plate, rope
  p.rect(46,93,30,11,'#7a5418');p.rect(47,94,28,9,'#f0c850');p.rect(50,96,22,1,'#8a6420');p.rect(53,99,16,1,'#8a6420');
  for(const x of[10,34,86,110]){p.rect(x,92,3,18,'#e8c888');p.rect(x+2,92,1,18,'#a87c48');p.ball(x+1,90,3,3.4,ramp('#d8443c'));}for(const[a,b]of[[12,35],[88,111]])p.curve(a,95,(a+b)/2,106,b,95,'#c03848',2);
  p.outline();c10Shade(p,62,112,54,3);}});
/** The palace of the Ant Queen: a tower of roots, balconies and forms. */
defObj('ch10_palace',{w:13,h:4,doorX:6,frames:2,fps:1,size:[232,206],light:[{x:104,y:-24,r:52,c:'#ff9870'},{x:40,y:-60,r:26,c:'#ffd070'},{x:168,y:-60,r:26,c:'#ffd070'},{x:104,y:-120,r:34,c:'#ffd070'}],art(p,o,s,f){const C=['#5c2c24','#8c4c38','#bc7850','#e0a874','#f8d8a8'],D=['#3c1c24','#5c2c34','#844048','#b06058','#d89078'],L=ramp('#4ca048'),cx=112;
  const tower=(x,w,y0,y1,r,cap)=>{c10Tube(p,[[x-w*.72,y0],[x-w,y1]],[[x+w*.72,y0],[x+w,y1]],r);p.ell(x,y0,w*.72,w*.22,r[1]);p.ell(x,y0,w*.5,w*.14,'#2c1418');for(let y=y0+12;y<y1-10;y+=13){const ww=w*(.72+.28*(y-y0)/(y1-y0));p.curve(x-ww,y+4,x,y+10,x+ww,y+4,r[0]);p.curve(x-ww,y+3,x,y+9,x+ww,y+3,r[4]);for(let k=-2;k<=2;k++){const q=x+k*ww*.36;if(Math.abs(k)===2&&w<20)continue;const on=((y*3+k*7+x)|0)%5>1;p.rect(q-2,y-6,4,6,r[0]);p.rect(q-1,y-5,3,5,on?'#ffd068':'#4a2028');if(on)p.rect(q-1,y-5,3,1,'#fff4c0');}}
    if(cap){p.rect(x,y0-24,1,24,'#6a4028');const w2=f?1:0;p.poly([[x+1,y0-24],[x+16,y0-21+w2],[x+13,y0-18],[x+16,y0-14-w2],[x+1,y0-15]],cap);}};
  tower(26,20,88,196,D,'#58b050');tower(198,20,88,196,D,'#58b050');tower(56,22,58,196,C);tower(168,22,58,196,C);tower(cx,38,30,196,C,'#d8445c');
  // leaves like a collar of green round the top
  for(const[x,y,a,q]of[[80,46,-2.6,26],[144,46,-.5,26],[90,34,-2.2,24],[134,34,-.9,24],[42,66,-2.7,18],[182,66,-.4,18]]){const ex=x+Math.cos(a)*q,ey=y+Math.sin(a)*q;p.poly([[x,y],[x+Math.cos(a-.6)*q*.6,y+Math.sin(a-.6)*q*.6],[ex,ey],[x+Math.cos(a+.6)*q*.6,y+Math.sin(a+.6)*q*.6]],L[2]);p.poly([[x,y],[x+Math.cos(a-.6)*q*.6,y+Math.sin(a-.6)*q*.6],[ex,ey]],L[3]);p.line(x,y,ex,ey,L[0]);}
  // the great door, held up by carved ants
  p.poly([[cx-42,198],[cx-42,140],[cx-28,118],[cx,106],[cx+28,118],[cx+42,140],[cx+42,198]],D[1]);p.poly([[cx-38,198],[cx-38,142],[cx-26,122],[cx,111],[cx+26,122],[cx+38,142],[cx+38,198]],D[3]);p.poly([[cx-26,198],[cx-26,148],[cx-17,132],[cx,123],[cx+17,132],[cx+26,148],[cx+26,198]],'#30141c');p.poly([[cx-18,198],[cx-18,154],[cx,136],[cx+18,154],[cx+18,198]],'#8c2c38');p.poly([[cx-11,198],[cx-11,164],[cx,150],[cx+11,164],[cx+11,198]],'#f08850');p.poly([[cx-5,198],[cx-5,176],[cx,168],[cx+5,176],[cx+5,198]],'#fff0b0');
  for(const e of[-1,1]){const x=cx+e*32,A=['#6a2018','#94342a','#c05038','#e07850','#f8b080'];p.ball(x,186,7,9,A);p.ball(x,172,4.6,6,A);p.ball(x,160,7,6.6,A,{spec:true});p.limb([[x-3,155],[x-6,147],[x-2,142]],1.2,1,A);p.limb([[x+3,155],[x+6,147],[x+2,142]],1.2,1,A);p.limb([[x-4,170],[x-9,160],[x-8,148]],1.4,1.2,A);p.limb([[x+4,170],[x+9,160],[x+8,148]],1.4,1.2,A);p.rect(x-3,158,2,2,'#1c1018');p.rect(x+2,158,2,2,'#1c1018');}
  p.ball(cx,111,8,8,ramp('#f0b838'),{spec:true});p.sprite(cx-4,107,['y.yy.y.y','yyyyyyyy','.yyyyyy.'],{y:'#8c5410'});
  p.rect(cx-28,198,56,6,C[3]);p.rect(cx-28,198,56,1,C[4]);p.rect(cx-9,198,18,6,'#c03850');
  p.outline();c10Shade(p,cx,201,108,4);}});
/** The Deep Stair: where the city stops and something older starts. open:true once she has said yes */
defObj('ch10_deep',{w:7,h:3,frames:4,fps:3,doorX:3,label:'Look',size:[128,112],light:[{x:56,y:-30,r:56,c:'#60ffe0',flicker:true}],art(p,o,s,f){const r=ramp('#6a5478'),K=ramp('#8a6248'),cx=64,g=['#8ff8e0','#70e8d8','#a8fff0','#70e8d8'][f];
  for(const e of[-1,1]){p.limb([[cx+e*52,106],[cx+e*56,70],[cx+e*44,34],[cx+e*10,12]],9,6,K);p.limb([[cx+e*40,106],[cx+e*42,70],[cx+e*32,42],[cx,26]],7,5,K);p.limb([[cx+e*56,84],[cx+e*60,102]],4,3,K);for(let i=0;i<4;i++)p.ell(cx+e*(54-i*3),88-i*17,1.6,1.6,g);}
  p.poly([[cx-34,107],[cx-35,70],[cx-26,44],[cx,30],[cx+26,44],[cx+35,70],[cx+34,107]],'#14102c');
  if(o.open){p.poly([[cx-28,107],[cx-28,76],[cx-16,54],[cx,44],[cx+16,54],[cx+28,76],[cx+28,107]],'#1c3c60');p.poly([[cx-18,107],[cx-18,84],[cx,60],[cx+18,84],[cx+18,107]],'#2c8c90');p.poly([[cx-9,107],[cx-9,92],[cx,78],[cx+9,92],[cx+9,107]],g);for(let i=0;i<5;i++)p.rect(cx-28+i*3,104-i*8,56-i*6,2,i%2?'#4cc0b8':'#2c6c88');}
  else{for(let i=0;i<9;i++){const a=-24+i*6;p.limb([[cx+a,107],[cx+a+Math.sin(i*2)*5,76],[cx+a*.7,46+Math.abs(a)*.4]],2.4,1.6,K);}p.ball(cx,74,15,15,r);p.ball(cx,74,11,11,ramp('#b89868'));p.ell(cx,74,3,3,'#2c1830');p.rect(cx-1,75,2,6,'#2c1830');for(let i=0;i<8;i++){const q=i/8*6.283;p.ell(cx+Math.cos(q)*13,74+Math.sin(q)*13,1.6,1.6,i<(o.lit===undefined?7:o.lit)?g:'#443858');}}
  for(const[x,y]of[[18,104],[108,104],[26,98]]){p.limb([[x,y],[x,y-7]],1,1,['#4c8c88','#70c0b8','#a0f0e0']);p.ball(x,y-8,4,3,['#1c8088','#30b0b0','#60e0d0','#a0fff0','#e0fffa']);}
  p.outline();c10Shade(p,cx,106,56,4);}});
/** A stone in the office wall: amber, an ant, a pen, a slip. */
defObj('ch10_amber',{w:3,h:2,label:'Look',size:[56,62],light:{x:24,y:-24,r:40,c:'#ffb040'},art(p){const r=['#8c4410','#c06c18','#e89c2c','#f8c458','#fff0a8'],A=['#38140c','#5c2414','#843820'];p.rect(8,52,40,8,'#7a4a2c');p.rect(8,52,40,2,'#b87c4c');p.ball(28,28,23,25,r,{light:[-.3,-.5],dither:.5});p.poly([[30,28],[44,25],[46,42],[32,45]],'#f8e8c0');p.poly([[30,28],[44,25],[44.6,29],[30.6,32]],'#d06040');for(let i=0;i<3;i++)p.line(34,35+i*3,42,33.5+i*3,'#a08860');
  p.ball(12,34,5,4,A);p.ball(18,32,3,2.6,A);p.ball(24,29,4.4,3.8,A);for(const[a,b,c,d]of[[17,34,13,42],[19,34,20,42],[21,32,31,38],[15,31,11,24]])p.line(a,b,c,d,A[0]);p.line(26,26,30,20,A[0]);p.line(24,25,24,19,A[0]);p.line(31,38,36,32,'#2c4a88');p.line(31,38,33,41,'#2c4a88');p.set(25,28,'#fff');p.ell(18,14,7,4,'#fff8d8');p.ell(29,9,3,1.6,'#fffbe8');for(const[x,y]of[[40,16],[36,20],[14,22],[42,48]])p.ring(x,y,2,2,'#fff0a8');p.outline();c10Shade(p,28,59,22,2);}});

const C10ROWS={
undergrass:[
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
'GGGG.GG..G......GG..G....G.......GG.GGG.G.^^^GG...G.GGG...G.GG.G..G.........GGGG',
'GGG.......................................^^^^..............................GGGG',
'GGG.......................................^^^^..............................GGGG',
'GGGG............................gg........^^^^^.....................,,,.....GGGG',
'GGG............................ggggg......^^^^^...................,,,,,,,....GGG',
'GGGG............................gggg.,,...^^^^^..................,,,,,,,,,,..GGG',
'GGGG...................,,,.....gggg.,,,,..^^^^^^................,,,,,,,,,,,..GGG',
'GGGG..................,,,,,,,,.,gg,,,,,,..^^^^^.............***.,,,,,,,,,,ggGGGG',
'GGG...................,,,,,,,,,,,,,,,,,,..^^^^^............****..,,,,,,,,gggGGGG',
'GGG....................,,,,,,,,,,,,,,,,,.^^^^^^^...=======...**...,,..,,ggggGGGG',
'GGG....................,,,,,,,,,,,,,,,,,.^^^^^^^=============...........gggggGGG',
'GGGG....................,,,,,,,,,,,,,,,..^^^^^^===============............gg.GGG',
'GGG....................,,,,,,,,,,,,,,,,..^^^^^==================================',
'GGG....................,,,,,,,gg.,,,,,....^^^^^***==============================',
'GGG....................,,,,,,ggg..,,,,....^^^^****==============================',
'GGGG...................,,,,,gggg..,,,,....^^^^..**.=======..................GGGG',
'GGGG....................,,,,ggggg..,,.....^^^^^^.....===......^^^^^^^^^^^^^^GGGG',
'GGG...........................gg..=====...^^^^^^.....===......^^^^^^^^^^^^^^GGGG',
'GGG..........=========.........===========^^^^^^.....===......^^^^^^^^^^^^^^^GGG',
'GGG.......===============.....=============..........===.......**...........GGGG',
'GGG..gg..================**..===============.........===.....*****..........GGGG',
'GGGGggg...=============*****=================..===============***............GGG',
'GGGGggg......=========..****=================..=================.............GGG',
'GGGGgggg........===.****...=============================================.....GGG',
'GGG..gg.........===.*****..=============================================.....GGG',
'GGGG............===..**....=============================================..gg.GGG',
'GGGG............===.........=================.........===................ggggGGG',
'GGG.......===================================***......===..***,,,..,,,..gggg.GGG',
'GGGG......==================================*****.....===.*****,,,,,,,,,ggggGGGG',
'GGGG......=================================..**.......===...**,,,,,,,,,,,,gg.GGG',
'GGGG......===..................===========.,,,........===....,,,,,,,,,,,,....GGG',
'GGG.......===.....................=====...,,,,,.......===.....,,,,,,,,,,.....GGG',
'GGG.......===...........,,,........===...,,,,,,,......===.....,,,,,,,.......GGGG',
'GGGG......===.........,,,,,........===..g,g,,,,,......===.....ggg,,,,........GGG',
'GGGG...***===........,,,,,,........===.ggggg.,,.=========.....ggg..,.........GGG',
'GGG....****==.......,,,,,,,,.......===.ggggg=================ggggg..........GGGG',
'GGG....**.===....,,,,,,,,,,,,......===..ggg==================ggggg...........GGG',
'GGG..,,,..===....,,,,,,,,,,,.......======gg====================g...~~~~~~....GGG',
'GGG..,,,..===..,,,,,,...,,,........=============================.~~~~~~~~~...GGG',
'GGGG.,,,,.===.,,,,,,,..........**..============================.~~~~~~~~~~~~.GGG',
'GGG..,,,..===..,,,,,,,.......*****.===....=====================~~~~~~~~~~~~~GGGG',
'GGGG,,,,,.===...,,,,,,........****.===.***..=================.~~~~~~~~~~~~~~~GGG',
'GGG.,,,,,.===.......,..............===.****.===.=====~~~~~~~~.~~~~~~~~~~~~~~~GGG',
'GGGG,,,,,.===......................===.**...===....~~~~~~~~~~~~~~~~.....~~~~~GGG',
'GGG..,,,..===.........============.===......===...~~~~~~~~~~~~~~~~........~~GGGG',
'GGG...,...============================......===.~~~~~~~~~~~~~~~=====.......~~GGG',
'GGGG......============================......======~~~~~~~~~~~~=======......~GGGG',
'GGG....gg.============================......======~~~~~~~~~~~=========......~GGG',
'GGG...ggggg.................................======~~~~~~~~~~~~=======......~~GGG',
'GGG....gggg........................~~~~~~.~.....~~~~~~~~~~~~~~~=====..~...~~~GGG',
'GGG...gggg......................~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~GGG',
'GGG....gG.G.....G.GG.G.GG..G....~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~GGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGG...~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~GGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~GGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGG....~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~GGG',
],
formica:[
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^...^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^.......^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^.............................^^^^^^^^^^^^^^^',
'^^^^^^^^^^^........................................^^^^^^^^^',
'^^^^^^^^..............................................^^^^^^',
'^^^^^^^.................................................^^^^',
'^^^^^^...........................................-----...^^^',
'^^^^^........gg..........-----------.............-----....^^',
'^^^^^.......ggggg...----------------------------------...^^^',
'^^^^^^.......ggg..------------------------------------..^^^^',
'^^^^^^^^.........------------------------------------...^^^^',
'^^^^^^^^^^........-------------------------.............^^^^',
'^^^^^^^^^^..........---------------------...............^^^^',
'------------------------------------------------^^^^^^^^^^^^',
'rrrrrrrrrrrrrrrrrrrrrrrrrrrr-----rrrrrrrrrrrrrrr^^^^^^^^^^^^',
'rrrrrrrrrrrrrrrrrrrrrrrrrrrr-----rrrrrrrrrrrrrrr^^^^^^^^^^^^',
'rrrrrrrrrrrrrrrrrrrrrrrrrrrr-----rrrrrrrrrrrrrrr^^^^^^^^^^^^',
'rrrrrrrrrrrrrrrrrrrrrrrrrrrr-----rrrrrrrrrrrrrrr^^^^^^^^^^^^',
'------------------------------------------------^^^^^^^^^^^^',
'^^^^^.gg....................-----........===.............^^^',
'^^^^^ggggg..............*...-----..*.....===gg...........^^^',
'^^^^^.ggg..............***--------***....==ggggg.........^^^',
'^^^^..................--**---------*---..===ggg..........^^^',
'^^^.................---------------------===.............^^^',
'^^^.....------.....----------------------===.............^^^',
'^^^.....---------------------------------===.............^^^',
'^^^.....---------------------------------==============..^^^',
'^^^......--------------------------------==============..^^^',
'^^^^.............------------------------==============..^^^',
'^^^^^.............-----------------------===.......ggg...^^^',
'^^^^^..............-----------------------.........gggg..^^^',
'^^^^^..gg...........-----------------------------..gg^^^^^^^',
'^^^^^..gggg.......------*-----------*------------..^^^^^^^^^',
'^^^^^^^ggg^^^^..-------***---------***-----------^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^......**..-----...*...^^^^^^^^^^^^^^^^^^^^',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^-----^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^...-----...^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^..........-------.....ggg..^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^........-------------.ggggg.^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^.........---------------.ggg...^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^.........-----------------.......^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^......gg..---------------........^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^.....gggg.-------------.......^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^...ggg.....-------........^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^.....^^-----....^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^-------^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^-------^^^^^^^^^^^^^^^^^^^^^^^^^^',
],
fungusfarm:[
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^.........^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^..............^^^^^^^^^^^^^^',
'^^^^...........==.........===..ggg.~~^^^',
'^^^^.iiii.iiii.==.iiiiiiii===.ggggg~~^^^',
'^^^^.iiii.iiii.==.iiiiiiii===.ggggg~~^^^',
'^^^^.iiii.iiii.==.iiiiiiii===gggggg~~^^^',
'^^^^...........==.........===.ggg.:~~^^^',
'^^^^...........==.........===.....:~~^^^',
'^^^^.iiii.iiii.==.iiiiiiii===.....:~~^^^',
'^^^^.iiii.iiii.==.iiiiiiii===.....:~~.^^',
'^^^..iiii.iiii.==.iiiiiiii===......~~.^^',
'^^^............==.........===..........^',
'^^^............==.........===....=======',
'^^^..===================================',
'^^...===================================',
'^^...===================================',
'^^^............==.........===....=======',
'^^^............==.........===..........^',
'^^^..iiii.iiii.==.iiiiiiii===.iiiii...^^',
'^^^^.iiii.iiii.==.iiiiiiii===.iiiii...^^',
'^^^^.iiii.iiii.==.iiiiiiii===.iiiii...^^',
'^^^^...........==.........===........^^^',
'^^^^...........==.........===.......^^^^',
'^^^^.iiii.iiii.==.iiiiiiii===.iiiii.^^^^',
'^^^^.iiii.iiii.==.iiiiiiii===.iiiii.^^^^',
'^^^^.iiii.iiii.==.iiiiiiii===.iiiii.^^^^',
'^^^^............============........^^^^',
'^^^^^^^^^^^.....============^^^^^^^^^^^^',
'^^^^^^^^^^^^^.......^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
],
armycamp:[
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
'GGGG.GG..G......GG..G....G.......GG.GGG.G..GGG',
'GGG....................................,,.,,GG',
'GGGG..................................,,,,,,,G',
'GGG..,,,..............................,,,,,,,G',
'GGG.,,,,,.............=======..........,,,,,GG',
'GGG,,,,,,,........===============.......,,,GGG',
'GGG,,,,,,,......===================.......GGGG',
'GGG.,..,,......=======.......=======.......GGG',
'GGG..........======.............======....GGGG',
'GGG.........=====...............ggg====...GGGG',
'GGGG........====................gggg===....GGG',
'GGGG.......====.*...............gg..====...GGG',
'GGG.......====.***...................====.GGGG',
'GGG.......===...*.....................===..GGG',
'GGG.......===..........sssss..........===..GGG',
'GGG......===.........sssssssss.........===.GGG',
'============........sssssssssss..**....===.GGG',
'============........sssssssssss..***...===GGGG',
'============........sssssssssss...*....===GGGG',
'GGG......===.........sssssssss.........===GGGG',
'GGGG......===..........sssss..........===.GGGG',
'GGG.......===...ggg...................===..GGG',
'GGGG......====.gggg..................====..GGG',
'GGGG.......====..gg.................====...GGG',
'GGGG........====.........*.........====...GGGG',
'GGG.........=====.......***.......=====...GGGG',
'GGG...,,,....======.....***.....======....GGGG',
'GGG..,,,,,.....=======.......=======.......GGG',
'GGGG,,,,,,,.....===================.......,,,G',
'GGG.,,,,,,,.......===============......,,,,,,G',
'GGG...,,..............=======..........,,,,,,,',
'GGG....................................,,,,,,G',
'GGGG......................................,,GG',
'GGGGG.G...G.GG.G.G...G.G...GGG.G....GG.G..GGGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
],
antoffice:[
'######################',
'######################',
'#____________________#',
'#____________________#',
'#____________________#',
'#____________________#',
'#____________________#',
'#____________________#',
'#""""""""""""""""""""#',
'#_________ccc________#',
'#_________ccc________#',
'#_________ccc________#',
'#_________ccc________#',
'#_________ccc________#',
'###########c##########',
],
antcourt:[
'###########################',
'###########################',
'#_________________________#',
'#_________________________#',
'#_________________________#',
'#_________________________#',
'#_________________________#',
'#_________________________#',
'#__________ccccc__________#',
'#__________ccccc__________#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#___"""____ccccc____"""___#',
'#__________ccccc__________#',
'#__________ccccc__________#',
'####_______ccccc_______####',
'#############c#############',
],
gnomehall:[
'#####################',
'#####################',
'#___________________#',
'#__"""""""""""""""__#',
'#__"""""""""""""""__#',
'#__"""""""""""""""__#',
'#__"""""""""""""""__#',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##_______ccc_______##',
'##########c##########',
],
shoehouse:[
'###################',
'###################',
'#___________""""""#',
'#___________""""""#',
'#___________""""""#',
'#___________""""""#',
'#_________________#',
'#_________________#',
'#_________________#',
'#_________________#',
'#_________________#',
'#_________________#',
'#########c#########',
],
aphidbar:[
'###################',
'###################',
'#_________________#',
'#_________________#',
'#_________________#',
'#_"""""""_________#',
'#_________________#',
'#_________________#',
'#_________________#',
'#_________________#',
'#_________________#',
'#_________________#',
'#########c#########',
],
};

// ═════════════ THE UNDERGRASS ═════════════
const has=k=>!!flag(k),R=id=>questReached(id),Q=id=>G.quest===id,DONE=()=>!!flag('c10_done'),OVER=()=>!!flag('gameDone');
defMap('undergrass',{
  name:'THE UNDERGRASS',theme:'ch10_lawn',music:'small',bg:'grass',weather:'rays pollen',start:[11,31],startDir:'down',
  gates:{start:[11,31],plaza:[36,31],shoe:[27,48],gnome:[17,22],hill:[54,14],army:[75,16]},
  legend:{'G':{t:'grass',obj:'grassblade_giant'}},
  rows:C10ROWS.undergrass,
  objects:[
    ['ch10_slip',4,27,{flat:true}],['ch10_gnome',12,17,{door:{to:'gnomehall',at:'door',dir:'up'}}],['ch10_plaza',29,21,{}],['ch10_bus',47,20,{bare:true}],['ch10_stop',46,25,{}],['ch10_shoe',24,44,{door:{to:'shoehouse',at:'door',dir:'up'}}],['ch10_anthill',49,9,{door:{to:'formica',at:'gate',dir:'up'}}],
    ['ch10_mantis',19,29,{}],['ch10_mantislegs',19,33,{}],
    ['ch10_coin',46,39,{}],['ch10_marble',68,47,{}],['ch10_toffee',56,43,{}],['ch10_button',44,43,{}],['ch10_key',49,42,{}],['ch10_pencil',47,49,{}],
    ['ch10_dome',61,24,{inside:'ladybug'}],['ch10_dome',12,38,{}],['ch10_daisy',44,31,{}],['ch10_daisy',31,37,{}],
    ['ch10_clover',21,26,{}],['ch10_clover',40,36,{}],['ch10_clover',61,33,{}],
    ...[[4,4],[7,3],[26,4],[29,3],[33,4],[37,3],[40,4],[64,4],[68,3],[72,4],[75,5],[3,10],[4,16],[24,9],[38,18],[41,18],[31,20],[26,19]].map(([x,y])=>['ch10_blades',x,y,{}]),
  ],
  npcs:[],exits:[{x:77,y:15,w:1,h:3,to:'armycamp',at:'gate',dir:'right'}],triggers:[],
});
defMap('formica',{name:'FORMICA',theme:'ch10_city',music:'formica',bg:'ant',light:'cave',start:[30,61],startDir:'up',gates:{gate:[30,61],farm:[2,24],palace:[29,15],deep:[51,13],office:[9,32],bar:[18,41]},rows:C10ROWS.formica,
  objects:[['ch10_palace',23,11,{door:{to:'antcourt',at:'door',dir:'up'}}],['ch10_deep',48,10,{}],['ch10_office',6,29,{door:{to:'antoffice',at:'door',dir:'up'}}],['ch10_bar',15,38,{door:{to:'aphidbar',at:'door',dir:'up'}}],['ch10_crumb',27,33,{}],['ch10_arena',44,29,{}],['ch10_bridge',27,43,{}],['ant_arch',27,54,{}]],
  exits:[{x:27,y:63,w:7,h:1,to:'undergrass',at:'hill',fixed:true,dir:'down'},{x:0,y:22,w:1,h:4,to:'fungusfarm',at:'door',fixed:true,dir:'left'}]});
defMap('fungusfarm',{name:'FUNGUS FARM',theme:'ch10_city',music:'formica',bg:'ant',light:'cave',start:[37,17],startDir:'left',gates:{door:[37,17]},rows:C10ROWS.fungusfarm,objects:[...[6,11,21,26].flatMap(y=>[5,10,18,22].map(x=>['fungus_garden',x,y,{}]))],exits:[{x:39,y:15,w:1,h:5,to:'formica',at:'farm',fixed:true,dir:'right'}]});
defMap('armycamp',{name:'ARMY CAMP',theme:'ch10_camp',music:'armyants',bg:'grass',start:[2,20],startDir:'right',gates:{gate:[2,20]},legend:{'G':{t:'grass',obj:'grassblade_giant'}},rows:C10ROWS.armycamp,objects:[['ch10_anttent',19,16,{}],['ch10_anttent',28,16,{}],['ch10_antchair',23,22,{}],['ch10_antchair',26,22,{}],['ch10_antflag',25,17,{}],['ch10_antwall',5,17,{}]],exits:[{x:0,y:19,w:1,h:3,to:'undergrass',at:'army',fixed:true,dir:'left'}]});
const inn=(id,name,theme,w,h,o)=>defMap(id,Object.assign({name,theme,bg:'ant',start:[w>>1,h-2],startDir:'up',gates:{door:[w>>1,h-2]},rows:C10ROWS[id]},o));
inn('antoffice','LEAFCUTTER OFFICE','ch10_office',22,15,{music:'formica',objects:[['ch10_amber',17,3,{}]],exits:[{x:11,y:14,to:'formica',at:'office',dir:'down'}]});
inn('antcourt','THE COURT OF WE','ch10_court',27,26,{music:'formica',objects:[['queen_dais',10,3,{}]],exits:[{x:13,y:25,to:'formica',at:'palace',dir:'down'}]});
inn('gnomehall','THE GNOME','ch10_stone',21,24,{music:'dream',objects:[['ch10_organ',8,4,{}],['ch10_rose',8,1,{}]],exits:[{x:10,y:23,to:'undergrass',at:'gnome',dir:'down'}]});
inn('shoehouse','THE BIG SHOE','ch10_shoe',19,13,{music:'small',objects:[],exits:[{x:9,y:12,to:'undergrass',at:'shoe',dir:'down'}]});
inn('aphidbar','THE HONEYPOT','ch10_office',19,13,{music:'formica',objects:[],exits:[{x:9,y:12,to:'formica',at:'bar',dir:'down'}]});

}
