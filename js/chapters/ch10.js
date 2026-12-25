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
  for(let i=0;i<4;i++){const w=100-i*7,y=G-6*i;p.rect(cx-w,y-6,w*2,6,T[i%2?2:3]);p.rect(cx-w,y-6,w*2,1,T[4]);p.rect(cx+w-26,y-5,26,5,T[1]);for(let k=0;k<7;k++)p.rect(cx-w+14+k*28+(i&1)*13,y-5,1,5,T[1]);}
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
  c10Tube(p,[[cx-52,146],[cx-50,172],[cx-40,190],[cx-26,203],[cx-10,210]],[[cx+52,146],[cx+50,172],[cx+40,190],[cx+26,203],[cx+10,210]],W,[.1,.5,.8,.94]);
  for(const[x,y,q]of[[cx-41,188,8],[cx-27,201,9],[cx-11,208,10],[cx+9,209,10],[cx+27,201,9],[cx+41,188,8]])p.ball(x,y,q,q,W,{dither:.3});
  for(const[a,b,d,e]of[[-42,160,-36,192],[-30,164,-25,206],[-17,170,-14,212],[-3,174,-3,214],[12,170,10,212],[25,164,23,206],[38,160,35,192]])p.curve(cx+a,b,cx+(a+d)/2-3,(b+e)/2,cx+d,e,W[1]);
  for(const[a,b,d,e]of[[-36,164,-31,196],[-23,168,-20,204],[-9,176,-8,206],[6,174,5,204],[19,170,17,200],[32,164,30,192]])p.line(cx+a,b,cx+d,e,W[4]);
  p.ball(cx-24,164,25,10,W,{rot:.3,dither:.2});p.ball(cx+24,164,25,10,W,{rot:-.3,dither:.2});for(const s of[-1,1])for(let i=0;i<3;i++)p.curve(cx+s*(12+i*8),158+i*2,cx+s*(18+i*8),164+i*3,cx+s*(24+i*8),165+i*4,W[1]);
  p.ball(cx,149,15,13,['#94403c','#c86054','#ec8c6c','#f8b090','#ffd8c0'],{spec:true});p.ell(cx-6,143,4,3,'#ffe4d4');
  // eyes in the shade of the brim: they do not follow you. Probably.
  for(const s of[-1,1]){p.ell(cx+s*24,137,7,7,'#ffffff');p.ell(cx+s*24+1,139,4.6,5,'#2c3c68');p.ell(cx+s*24+1,140,2.4,2.8,'#101828');p.rect(cx+s*24-1,136,2,2,'#ffffff');p.path([[cx+s*24-9,128],[cx+s*24-2,125],[cx+s*24+9,128]],W[3],4);p.curve(cx+s*36,142,cx+s*40,145,cx+s*39,149,S[1]);}
  // the hat: nave, spire, and a bend at the top where the weather won
  c10Tube(p,[[cx-6,14],[cx-22,44],[cx-44,84],[cx-60,122]],[[cx+22,14],[cx+20,34],[cx+34,76],[cx+60,122]],R,[.08,.44,.76,.93]);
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
defObj('ch10_clover',{w:2,h:1,variants:3,size:[64,116],art(p,o,v){const r=['#24642e','#3c8c3a','#5cb04c','#88d068','#b8ec98'],leaf=(x,y,q)=>{for(let k=0;k<3;k++){const a=-Math.PI/2+k*2.1+.15*v,lx=x+Math.cos(a)*q*.86,ly=y+Math.sin(a)*q*.62;p.ball(lx,ly,q*.86,q*.66,r,{dither:.3});p.curve(lx-q*.4,ly+q*.1,lx,ly-q*.32,lx+q*.4,ly+q*.1,r[4]);}p.ell(x,y,1.6,1.4,r[1]);};
  const st=(x,y)=>p.limb([[32,112],[32+(x-32)*.4,(112+y)/2+8],[x,y]],2,1.6,r);
  if(v===0){st(18,54);st(46,28);leaf(18,52,15);leaf(46,26,17);}else if(v===1){st(34,24);st(52,66);st(14,74);leaf(52,64,11);leaf(14,72,12);leaf(34,24,19);}else{st(28,34);leaf(28,40,18);p.limb([[36,112],[44,80],[46,44]],1.6,1.4,r);p.ball(46,34,10,11,['#c890a8','#e8b0c4','#f8d8e4','#fff0f4','#ffffff'],{dither:.5});for(let i=0;i<14;i++)p.line(46+Math.cos(i*.9)*9,34+Math.sin(i*.9)*9,46+Math.cos(i*.9)*12,34+Math.sin(i*.9)*12,'#f4c8d8');}
  p.outline();c10Shade(p,32,112,16,3);}});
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
