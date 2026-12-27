'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 10 · SMALL
// The ship won't start without the parcel's permission, the parcel is under
// Mosswick, and the only way down is four millimeters wide.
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
  tenpenny:{name:'MR. TENPENNY',sprite:'bug:jumper',v:1.2},verger:{name:'THE CARETAKER',sprite:'bug:pillbug',v:.75},chorister:{name:'CHOIR SINGER',sprite:'bug:pillbug',v:1.6},organist:{name:'ORGANIST',sprite:'bug:millipede',v:.6},
  snout:{name:'PROFESSOR SNOUT',sprite:'bug:weevil',v:.9},tuesday:{name:'MRS. TUESDAY',sprite:'bug:ladybug',v:1},deckchair:{name:'BASKING BUG',sprite:'bug:stinkbug',v:.8},
  census:{name:'CENSUS CLERK',sprite:'bug:leafcutter',v:1.35},sergeant:{name:'GATE SERGEANT',sprite:'bug:weaver',v:.7},clerk10:{name:'CLERK 27',sprite:'bug:leafcutter',v:1.1},clerkb:{name:'CLERK 28',sprite:'bug:leafcutter',v:1.3},
  noname:{name:()=>'',sprite:'bug:leafcutter',v:1.5},farmer10:{name:'FARMER MULCH',sprite:'bug:leafcutter',v:.75},farmhand:{name:'FARMHAND',sprite:'bug:leafcutter',v:1.2},
  palaceguard:{name:'PALACE GUARD',sprite:'bug:weaver',v:.65},guard2:{name:'THE OTHER GUARD',sprite:'bug:weaver',v:.6},boule:{name:'THE EXAMINER',sprite:'bug:leafcutter',v:.7},barrel:{name:'BARREL',sprite:'bug:scarab',v:.55},
  scout10:{name:'ARMY SCOUT',sprite:'bug:armyant',v:1.2},major10:{name:'THE FLANK',sprite:'bug:bullet',v:.7},general:{name:'GENERAL ONWARD',sprite:'bug:armyant',v:.55},plaster:{name:'PRIVATE PATCH',sprite:'bug:armyant',v:1.3},
  honeydew:{name:'INNKEEPER',sprite:'bug:weaver',v:.9},trader:{name:'CRUMB TRADER',sprite:'bug:leafcutter',v:1.2},nanny:{name:'NURSE ANT',sprite:'bug:leafcutter',v:1.15},guide10:{name:'TOUR GUIDE',sprite:'bug:leafcutter',v:1.5},
  tourist10:{name:'TERMITE TOURIST',sprite:'bug:termite',v:1},tourist11:{name:'HER HUSBAND',sprite:'bug:termite',v:.8},poet:{name:'TRAFFIC COP',sprite:'bug:weaver',v:.9},sweeper:{name:'STREET SWEEPER',sprite:'bug:leafcutter',v:.8},
  queue1:{name:'ANT IN LINE',sprite:'bug:leafcutter',v:1.2},queue2:{name:'ANOTHER ANT IN LINE',sprite:'bug:leafcutter',v:1},stair10:{name:'STAIR KEEPER',sprite:'bug:leafcutter',v:.6},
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
/** The Leafcutter Office: a filing cabinet eleven stories high, and somebody works in every drawer. */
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
 defObj('ch10_antwall',{w:3,h:1,draw(X,x,y,t,o){const f=Math.floor((t+o.seed)/24)%2;const c=memo['w'+f]||(memo['w'+f]=pxCanvas(56,28,p=>{for(let r=0;r<3;r++)for(let i=0;i<6;i++)one(p,6+i*9+(r&1)*4,7+r*7,1,(i+r+f)%3===0?1:0);p.outline();}));X.drawImage(c,x-4,Math.round(y-27));}});
  defObj('ch10_anttable',{w:4,h:1,label:'Look',draw(X,x,y,t,o){const f=Math.floor((t+o.seed*7)/28)%2;const c=memo['b'+f]||(memo['b'+f]=pxCanvas(76,40,p=>{for(const a of[8,68])for(let r=0;r<2;r++)one(p,a,34-r*6,.9,(r+f)%2);for(let i=0;i<9;i++)one(p,6+i*8,22,1,(i+f)%3===0?1:0);for(const[a,c]of[[12,'#c84848'],[28,'#4878c0'],[46,'#58a058'],[62,'#d8a838']]){p.ell(a,16,6,3.4,ramp(c)[1]);p.ell(a,14.6,6,2.6,ramp(c)[3]);p.ell(a,14.6,4.4,1.7,'#a8642c');p.set(a-1,14,'#f0c078');}p.outline();}));X.drawImage(c,x-6,Math.round(y-39));}});}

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
'^^^^^.......ggggg...g---------------------------------...^^^',
'^^^^^^.......ggg..-ggg--------------------------------..^^^^',
'^^^^^^^^.........---g--------------------------ggg---...^^^^',
'^^^^^^^^^^........-------------------------...ggggg.....^^^^',
'^^^^^^^^^^..........---------------------.......gg......^^^^',
'------------------------------------------------^^^^^^^^^^^^',
'rrrrrrrrrrrrrrrrrrrrrrrrrrrr-----rrrrrrrrrrrrrrr^^^^^^^^^^^^',
'rrrrrrrrrrrrrrrrrrrrrrrrrrrr-----rrrrrrrrrrrrrrr^^^^^^^^^^^^',
'rrrrrrrrrrrrrrrrrrrrrrrrrrrr-----rrrrrrrrrrrrrrr^^^^^^^^^^^^',
'rrrrrrrrrrrrrrrrrrrrrrrrrrrr-----rrrrrrrrrrrrrrr^^^^^^^^^^^^',
'------------------------------------------------^^^^^^^^^^^^',
'^^^^^.gg....................-----........===gg...........^^^',
'^^^^^ggggg..............*...-----...*....===gggg.........^^^',
'^^^^^.ggg........**....***---------***...===ggg..........^^^',
'^^^^............***...--**----------**g..===.............^^^',
'^^^..............*..-----------------gg--===.............^^^',
'^^^................----------------------===.............^^^',
'^^^...............-----------------------===.............^^^',
'^^^..............------------------------==============..^^^',
'^^^....---------.------------------------==============..^^^',
'^^^^...---------.------------------------==============..^^^',
'^^^^^..---------..-----------------------===........ggg..^^^',
'^^^^^.gg.....--....-----------------------.........ggggg.^^^',
'^^^^^.gggg...--.....-----*-----------------------..^gg^^^^^^',
'^^^^^.ggg....--.......--***--------*-------------..^^^^^^^^^',
'^^^^^^^^^^^^^-----------**--------***------------^^^^^^^^^^^',
'^^^^^^^^^^^^^-------------..-----..*....^^^^^^^^^^^^^^^^^^^^',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'                             bbb                            ',
'^^^^^^^^^^^^^^^^^^^^^.......-----.......^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^...-------------...^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^...-------------...^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^.......-----.......^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^-----^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^^-----^^^^^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^.-----....^^^^^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^...........-----........^^^^^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^............---------......ggg.^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^..........-----------------.gggg..^^^^^^^^^^^^^^',
'^^^^^^^^^^^^.........-------------------..gg..^^^^^^^^^^^^^^',
'^^^^^^^^^^^^.....ggg..-----------------.......^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^...ggggg.....---------..........^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^gggg.........................^^^^^^^^^^^^^^^',
'^^^^^^^^^^^^^^^^^^^^^^^^^^^-------....^^^^^^^^^^^^^^^^^^^^^^',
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
'GGGG......====.gggg............:::...====..GGG',
'GGGG.......====..gg..........::::::.====...GGG',
'GGGG........====.........*..:::::::====...GGGG',
'GGG.........=====.......***...::::=====...GGGG',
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

// ═════════════ the main road ═════════════
const has=k=>!!flag(k),R=id=>questReached(id),Q=id=>G.quest===id,DONE=()=>has('c10_done'),OVER=()=>has('gameDone');
/** Four moods: at first / after the bridge is held / after the crest / after the whole game */
const L=(a,b,c,d)=>OVER()&&d?d:has('c10_crest')&&c?c:R('c10_army')&&b?b:a;
const small=()=>has('c10_small')&&!R('c12');
/** A little tune on one instrument. Used by the choir, and once by something in your bag. */
const tune=async(s,ns,snd='chime',gap=14)=>{for(const n of ns){if(n)s.sfx(snd,{r:Math.pow(2,n/12)});await s.wait(gap);}};
/** King, or whoever is in the bag that night. Never says his name out loud: that is chapter 11's job. */
const pill=()=>(G.party||[]).concat(G.box||[]).find(b=>b&&b.key==='king')||(G.party||[]).find(b=>b&&b.id==='pillbug');
defQuest('c10',{text:'See the ship, in the village pond',map:'mosswick',at:'cmd10'});
defQuest('c10_hole',{text:'Meet Iris at the ant hole on the green',map:'mosswick',at:'iris10'});
defQuest('c10_grass',{text:'Go east, between the two tall trees',map:'undergrass',at:[24,31]});
defQuest('c10_cap',{text:'Find the Number 9 bus, past the plaza',map:'undergrass',at:'bus10'});
defQuest('c10_shoe',{text:'Ask Mr. Tenpenny, in the big red shoe',map:'shoehouse',at:'tenpenny'});
defQuest('c10_gnome',{text:'Find the boot inside the gnome',map:'gnomehall',at:'verger'});
defQuest('c10_boot',{text:'Take the boot back to Millicent',map:'undergrass',at:'bus10'});
defQuest('c10_gate',{text:'Talk to the Gate Sergeant in Formica',map:'formica',at:'sergeant'});
defQuest('c10_work',{text:'Report to the Leafcutter Office',map:'antoffice',at:'clerk10'});
defQuest('c10_carry',{text:'Carry the leaf west to the farm',map:'fungusfarm',at:'farmer10'});
defQuest('c10_farm',{text:'Walk to the gray end of the farm',map:'fungusfarm',at:[8,17]});
defQuest('c10_palace',{text:'Take your time card to the palace',map:'formica',at:'palaceguard'});
defQuest('c10_exam',{text:'Take the rolling exam on Dung Street',map:'formica',at:'boule'});
defQuest('c10_bridge',{text:()=>`Hold the bridge! (${['c10_b1','c10_b2','c10_b3'].filter(has).length} of 3)`,map:'formica',at:'sergeant'});
defQuest('c10_army',{text:'Find the lost army, east of the hill',map:'armycamp',at:'plaster'});
defQuest('c10_ring',{text:'Step into the marching ring',map:'armycamp',at:[10,20]});
defQuest('c10_lead',{text:'Lead the army to the Ant Queen',map:'antcourt',at:'antqueen'});
defQuest('c10_deep',{text:'Take the Deep Stair, by the palace',map:'formica',at:[51,13]});

// ═════════════ MOSSWICK GREEN ═════════════
const inGreen=()=>Q('c10')||Q('c10_hole');
/** The way back from small to large and back again, once the story allows it */
async function mushroomChoice(s){
  if(!DONE()||small())return;
  if(!await s.yes('iris11','Iris put me in charge of the *nibbling*. Want another bite? It\'s a great time of year to be smaller than a *pea*.','Nibble','Not today'))return;
  await shrinkScene(s);setFlag('noTravel');await s.warp('undergrass','start','down','white');
}
async function shrinkScene(s){s.music(null);s.bars(true);await Scenes.push('ch10_shrink',{});s.bars(false);}
extendMap('mosswick',{
  gates:{hole:[34,28]},
  objects:[['ship_exterior',43,31,{if:()=>R('c10')&&!R('c12'),text:()=>has('c10_small')?'It\'s parked in the pond. It is *legally* a boat now.':['The ship. They said it would be ready by *breakfast*. It smells like toast.','It\'s sitting in the *pond*. There\'s a swan on the wing, and the swan isn\'t moving.']}]],
  npcs:[
    {id:'cmd10',sprite:'alien_cmd',name:'CMD',x:40,y:34,dir:'left',noturn:true,if:inGreen,talk:s=>shipTalk(s)},
    {id:'eng10',sprite:'alien_eng',name:'ENG',x:40,y:35,dir:'left',noturn:true,if:inGreen,talk:s=>s.say('eng',Q('c10_hole')?['I made it a door. I made it a *kettle*. And now it\'s waiting for a *mushroom* to say yes.','Iris is by the *ant hole* on the green, northwest of here. If you see anything blue down there, don\'t touch it.']:'Everything works. Lights. Doors. *Kettle*. Everything but the *going*.')},
    {id:'nav10',sprite:'alien_nav',name:'NAV',x:37,y:34,dir:'right',noturn:true,if:inGreen,talk:s=>s.say('nav',['I landed it. I want that written down. I *landed* it.','In a pond.','The pond was where the *ground* was going to be.'])},
    {id:'iris10',sprite:'iris',name:'MYCOLOGIST IRIS',x:34,y:27,dir:'left',noturn:true,if:inGreen,talk:s=>irisTalk(s)},
    {id:'pip10',sprite:'pip',name:'BUG KID PIP',x:32,y:27,dir:'right',noturn:true,if:()=>inGreen()&&has('c10_in'),talk:s=>s.say('pip',Q('c10')?['GO LOOK AT THE SHIP! It\'s in the *POND*, southeast of here! I\'ve seen it FOUR times!','I\'m taking a break. This is an ANT HOLE. It\'s the best one in town.']:['I PUT MY FINGER IN THE ANT HOLE!','Something *shook hands with me!*'])},
    {id:'fern10',sprite:'nurse',name:'NURSE FERN',x:31,y:29,dir:'up',if:inGreen,talk:s=>s.say('fern',['Dr. Marshall says hello. He\'s under his desk. He\'s wearing a *bucket*.','He says he has a cold. The kind of cold you need a *bucket* for.','He went pale when the ship landed in the pond, over there to the *southeast*. Even paler than usual.'])},
    {id:'iris11',sprite:'scientist',name:'TRAINEE MYCOLOGIST',x:34,y:27,dir:'left',if:OVER,talk:s=>mushroomChoice(s)},
  ],
  enter:[{if:()=>Q('c10')&&!has('c10_in'),run:s=>greenArrive(s)}],
});
// Pip can only be in one place. (It takes some doing.)
for(const n of MAPS.mosswick.npcs)if(n.id==='pip'){const was=n.if;n.if=()=>!inGreen()&&(was===undefined||cond(was));}
async function greenArrive(s){
  s.flag('c10_in',true);
  await s.chapter(10,'SMALL','ACT FOUR - THE SMALL');s.mapMusic();
  const p=World.player;await s.wait(30);
  s.spawn({id:'pipx',sprite:'pip',x:p.x+5,y:p.y+3,dir:'left'});
  await s.walk('pipx',[p.x+1,p.y],{speed:9});s.face('pipx','player');s.face('player','pipx');
  await s.say('pip',['IT WORKS! THE SHIP! They fixed it! It\'s got a *KETTLE!*','It came down in the *POND!* Come SEE!']);
  await s.pan(46,33,60);s.shake(2,20);s.sfx('drip');await s.wait(60);
  await s.say('pip',['Oh! And *JESSE* called! They\'re on a BUS!','They said don\'t wait for them. They said it like when Mom says it.','Now come ON! The *pond!* That way, southeast!']);
  await s.camBack();s.walk('pipx','r3 d2',{speed:9});await s.wait(40);s.despawn('pipx');World.refresh();s.save();
}
async function shipTalk(s){
  if(!Q('c10')){await s.say('cmd',['Your mushroom scientist is on the green, by the *ant hole*. It is northwest of here. Go see her.','We will wait. We are *extremely* good at waiting. We had a doctor who used to say that. ...We had a doctor.']);return;}
  const p=World.player;s.bars(true);
  await s.say('cmd','You\'re in time. Four hundred and nineteen million years, and you are *in time*.');
  await s.say('eng','Okay. Hold on to something. Not *that*.');
  s.music(null);await s.pan(46,33,40);await s.wait(20);s.sfx('click');await s.wait(50);
  s.sfx('powerup');s.burst([46,33],'spark',16);await s.say('eng','Lights.');s.sfx('bell');await s.say('eng','Doors.');s.sfx('drip');await s.say('eng','*Kettle.*');
  s.sfx('engine');s.shake(3,40);await s.wait(70);s.sfx('powerdown');await s.wait(70);
  await s.say('eng','...Everything but the *going*.');await s.camBack();
  await s.say('nav','Did you press the blue...');await s.say('eng','I did *not* press the blue thing.');
  await s.say('cmd',['It is not broken. It is *polite*. Section forty.','A courier may not leave a planet while the parcel is *awake*. Not unless the parcel says so.']);
  await s.say('nav','Has a parcel ever *been* awake?');await s.say('cmd','They are usually lamps.');
  s.mapMusic();
  const c=await s.choose('cmd','So somebody has to ask it.',['Where IS the parcel?','You lost it, didn\'t you?']);
  if(c)await s.say('nav',['We know *exactly* where it is.','It\'s the rest of the planet that keeps moving.']);
  await s.wait(20);await s.pan(34,28,50);await s.emote('iris10','bulb',40);
  await s.say('iris','You\'re *standing* on her.');
  await s.camBack(40);s.face('player','down');s.face('cmd10','down');s.face('eng10','down');s.face('nav10','down');await s.wait(90);
  await s.say('eng','...Sorry.');await s.say('iris','I\'m up here on the green, by the *ant hole!* Northwest of your ship! Come over, and I\'ll show you!');s.bars(false);s.quest('c10_hole');await s.wait(10);
}
async function irisTalk(s){
  if(Q('c10')){await s.say('iris',['I\'m doing something tricky with a mushroom. Go see your *spacemen* first. They\'re at the pond, southeast of here.','The one in charge keeps *thanking the grass*. I like him.']);return;}
  s.bars(true);s.face('player',34>World.player.x?'right':'left');
  await s.say('iris',['*Mother*. She\'s one giant mushroom, under the whole world. Every little one you ever stepped over is a *fingertip*.','So you have to go down there and ask her nicely. And the only door is...']);
  await s.pan(33,27,24);await s.say('pip','I PUT MY FINGER IN IT!');s.sfx('squeak');await s.emote('pip10','!',30);await s.say('pip','Something *shook hands* with me!');
  await s.read('It\'s an ant hole. You could plug it with a *pea*.');await s.camBack();
  await s.say('iris','And you, I\'m afraid, are *enormous*.');
  s.sfx('chime');await s.read('She holds out a mushroom. It\'s red on one side. On the other side it is *also* red.');
  for(;;){const c=await s.choose('iris','One side makes you smaller.',['And the other side?','Is it safe?','What about my bugs?','(eat it)']);
    if(c===0)await s.say('iris','The other side makes you as big as a *church*. Please try to pay attention.');
    else if(c===1)await s.say('iris',['I tried it on a sheep.','He\'s very happy. He lives in my *hat*.']);
    else if(c===2)await s.say('iris',['Whatever you\'re holding shrinks, too. So hold on to them.','Next to you, they\'ll be the size of *ponies*. I\'d be jealous if I weren\'t so busy.']);
    else break;}
  await s.give('shrinkcap',1);
  await s.say('pip','I\'ll look for you EVERY DAY! With my MAGNIFYING GLASS!');
  await s.say('iris','Which side did you bite?');await s.wait(30);await s.say('iris','...Yes, that\'s the one. *Watch out for the gnome.*');
  s.bars(false);
  await shrinkScene(s);
  s.flag('c10_small',true);setFlag('noTravel');s.rest('undergrass',11,31,'down');s.heal();G.quest='c10_grass';await s.warp('undergrass','start','down','white');
}
// ── the shrinking ── you stay put. Everything else leaves.
Scenes.register('ch10_shrink',{
  enter(){this.f=0;this.im=['pip','iris','nurse'].map(k=>k);Sfx('crunch');},
  update(){this.f++;const f=this.f;if(f===50)Sfx('shrink');if(f===130)Sfx('whoosh');if(f===210)Sfx('shrink');if(f===300){Sfx('rumble');Fx.shake(2,90);}if(f>430||(Test.fast&&f>4)||(f>90&&Input.pressed('a')&&this.skip++>2)){Fx.tw=null;Fx.cover=1;Fx.coverC='#fff';Fx.mode='fade';Scenes.pop();}},skip:0,
  draw(){const f=this.f,u=clamp((f-50)/340,0,1),z=Math.pow(46,smooth(u)),t=f;
    const sky=['#8cd0f8','#a4dcfa','#bce8fc','#d4f2fe'];X.fillStyle='#e6f8ff';X.fillRect(0,0,GW,GH);sky.forEach((c,i)=>{X.fillStyle=c;X.fillRect(0,i*66,GW,67);});
    [['#a8dca0',300,34,.4,0],['#84c878',312,24,.7,90]].forEach(([c,y,h,k,o])=>{X.fillStyle=c;X.beginPath();X.moveTo(0,GH);for(let x=0;x<=GW;x+=8)X.lineTo(x,y-Math.abs(Math.sin((x+o)*.011))*h*(1+(z-1)*k*.2));X.lineTo(GW,GH);X.fill();});
    X.fillStyle='#fff';for(let i=0;i<5;i++){const x=((i*140+t*.2)%(GW+160))-80,y=40+i*24;X.beginPath();X.ellipse(x,y,46,12,0,0,7);X.ellipse(x+20,y-10,24,14,0,0,7);X.fill();}
    const gy=322;X.save();X.translate(240,gy);X.scale(Math.min(z,60),Math.min(z,60));
    // the village, then only its shoes
    X.fillStyle='#5a9c48';X.fillRect(-260,-6,520,8);
    X.restore();
    const who=[['pip',-70,1],['iris',62,1],['nurse',118,-1],['cmd10',-128,1]],sp=['pip','iris','nurse','alien_cmd'];
    who.forEach(([,x],i)=>{const px=240+x*z,w=48*z;if(px<-w*2||px>GW+w*2||z>34)return;X.save();X.translate(px,gy+6);X.scale(2*z,2*z);X.imageSmoothingEnabled=false;Chars.draw(X,sp[i],0,0,x<0?'right':'left',0,{t});X.restore();});
    X.fillStyle='#4c9c40';X.fillRect(0,gy,GW,GH-gy);X.fillStyle='#6cb84c';X.fillRect(0,gy,GW,6);
    // grass comes up like a curtain
    const g=clamp((z-1.4)/44,0,1);if(z>1.2)for(let i=0;i<26;i++){const x=(i*61+17)%GW+((i%2)?1:-1)*(z-1)*2.2*((i*7)%5-2),h=8+z*(6+(i*13)%7),w=2+z*.55;if(Math.abs(x-240)<14+w&&z>10)continue;X.fillStyle=['#2f7a34','#3f9440','#58b048','#74c454'][i%4];X.beginPath();X.moveTo(x-w,gy+10+(i%3)*8);X.quadraticCurveTo(x-w*.4,gy-h*.6,x+((i%2)?1:-1)*w*1.4,gy+4-h);X.quadraticCurveTo(x+w*.9,gy-h*.5,x+w,gy+10+(i%3)*8);X.fill();}
    // and nearer blades, which are in more of a hurry
    if(z>5)for(let i=0;i<9;i++){const d=i%2?1:-1,x=240+d*(70+i*19+(z-5)*(5+i*1.3)),h=70+z*(5+(i*5)%6),w=9+z*.7;if(x<-w*3||x>GW+w*3)continue;X.fillStyle=['#1f5c2c','#266c30','#2f7a34'][i%3];X.beginPath();X.moveTo(x-w,GH+6);X.quadraticCurveTo(x-w*.5,GH-h*.6,x-d*w*1.8,GH-h);X.quadraticCurveTo(x+w,GH-h*.5,x+w,GH+6);X.fill();}
    // you: exactly the same as ever
    X.fillStyle='rgba(20,40,20,.3)';X.beginPath();X.ellipse(240,gy+30,16,4,0,0,7);X.fill();X.save();X.translate(240,gy+32);X.scale(2,2);X.imageSmoothingEnabled=false;Chars.draw(X,'player',0,-(u>0&&u<1?Math.abs(Math.sin(t*.2))*1.5:0),['down','right','up','left'][u>0&&u<.9?Math.floor(t/9)%4:0],0,{t});X.restore();
    const mm=1580*Math.pow(4/1580,smooth(u));if(f>50){const s=mm>999?(mm/1000).toFixed(2)+' m':mm>30?Math.round(mm/10)+' cm':Math.round(mm)+' mm';H(s,GW/2,70,24,'#24402c','center');}
    if(f>400){X.globalAlpha=clamp((f-400)/28,0,1);X.fillStyle='#fff';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}
  },
});

// ═════════════ THE UNDERGRASS ═════════════
const bussed=()=>has('c10_bus'),armyOut=()=>!has('c10_led');
const lawnStock=()=>['berry','leafwrap','picnic','honeynet','silknet','sugarwater','citronella','growjelly'].filter(i=>ITEMS[i]);
defMap('undergrass',{
  name:'THE UNDERGRASS',theme:'ch10_lawn',music:'small',bg:'grass',weather:'rays pollen',start:[11,31],startDir:'down',
  gates:{start:[11,31],plaza:[36,31],shoe:[27,48],gnome:[12,22],hill:[54,14],army:[75,16]},
  legend:{'G':{t:'grass',obj:'grassblade_giant'}},
  rows:C10ROWS.undergrass,
  objects:[
    ['ch10_slip',4,27,{text:['It\'s a delivery card the size of a *tennis court*.','*SORRY WE MISSED YOU.* Reason: *YOU WERE BENEATH US.*','Someone very small has drawn a hopscotch in the corner.']}],
    ['ch10_gnome',7,17,{door:{to:'gnomehall',at:'door',dir:'up'}}],['ch10_plaza',29,21,{}],
    ['ch10_bus',47,20,{id:'bus10',bare:true,if:()=>!bussed(),talk:s=>busTalk(s)}],['ch10_bus',60,10,{id:'bus11',if:bussed,talk:s=>busAfter(s)}],
    ['ch10_stop',46,25,{text:['BUS STOP. *NUMBER 9: PLAZA - THE WALL - FORMICA - FUNGUS FARM.*','Every four minutes. Unless it rains. Or there\'s a *leaf* on the road.']}],
    ['ch10_shoe',24,44,{door:{to:'shoehouse',at:'door',dir:'up'}}],['ch10_anthill',49,9,{door:{to:'formica',at:'gate',dir:'up'}}],
    ['ch10_mantis',20,29,{id:'mantis10',talk:s=>mantisTalk(s)}],['ch10_mantislegs',20,33,{}],
    ['ch10_coin',46,39,{id:'x_coin',talk:s=>exhibit(s,'coin')}],['ch10_marble',68,47,{id:'x_marble',talk:s=>exhibit(s,'marble')}],['ch10_toffee',56,43,{id:'x_toffee',talk:s=>exhibit(s,'toffee')}],['ch10_button',44,43,{id:'x_button',talk:s=>exhibit(s,'button')}],['ch10_key',49,42,{id:'x_key',talk:s=>exhibit(s,'key')}],
    ['ch10_pencil',47,49,{}],
    ['ch10_dome',61,24,{inside:'ladybug',text:['There\'s a ladybug in the dewdrop. She\'s taking a bath.','She pulls a *very* small curtain.']}],['ch10_dome',12,38,{id:'dew10',talk:s=>dewTalk(s)}],['ch10_dome',33,36,{id:'dew11',talk:s=>dewTalk(s,'plaza')}],
    ['ch10_daisy',44,31,{}],['ch10_daisy',17,40,{}],['ch10_clover',39,37,{}],['ch10_clover',63,33,{}],['ch10_clover',4,25,{}],['ch10_clover',15,43,{}],['ch10_clover',67,29,{}],['ch10_daisy',61,37,{}],
    ['market_stall',31,24,{}],['market_stall',37,24,{}],['bench',8,24,{label:'Sit',talk:benchGnome}],['ch10_reel',41,32,{text:'A spool of thread with a tablecloth on it. *RESERVED: MR. & MRS. TERMITE.*'}],
    ['mushroom_giant',14,34,{label:'Look',talk:s=>growBack(s)}],
    ['ch10_army',70,3,{if:armyOut}],
    ...[[4,4],[20,4],[24,3],[28,4],[32,3],[36,4],[39,3],[64,3],[68,2],[73,3],[3,10],[19,9],[25,9],[38,18],[41,18],[31,19],[27,17],[3,16],[74,26],[73,35],[4,46],[8,51],[3,53],[71,40]].map(([x,y])=>['ch10_blades',x,y,{}]),
    ['pickup',70,31,{item:{id:'honey',n:2,flag:'it_ug1'},if:'!it_ug1'}],['pickup',6,46,{item:{id:'jelly',n:1,flag:'it_ug2'},if:'!it_ug2'}],['pickup',35,12,{item:{id:'silknet',n:2,flag:'it_ug3'},if:'!it_ug3'}],['pickup',72,50,{item:{id:'nectar',n:1,flag:'it_ug4'},if:'!it_ug4'}],['pickup',74,13,{item:{id:'shinyrock',n:1,flag:'it_ug5'},if:'!it_ug5'}],['pickup',40,46,{item:{money:350,flag:'it_ug6'},if:'!it_ug6'}],
  ],
  npcs:[
    {id:'tuesday',sprite:'c10:ladybug:bonnet',x:33,y:28,dir:'right',move:'look',talk:s=>s.say('tuesday',L(['Everyone\'s talking about the *new giant*. It came down in the pond, dear. With a kettle.',Q('c10_shoe')?'Mr. Tenpenny? He lives in the big *red shoe*, south of here. Take the road *south*, all the way down, then go *west*.':Q('c10_gnome')?'The gnome? He\'s far away to the *west*. Take the road past the lady with the long legs, then go north.':bussed()?'Off to Formica? It\'s inside the big *hill*, to the northeast.':'If you want the ants, take the *Number 9 bus*. She\'s stopped just *east* of the plaza. She\'s very nice. She\'s *all* legs.'],armyOut()?['That army\'s been going past for eleven days, off to the *east*. I always wave.','They never wave back. They\'re too busy following *each other*.']:'They went past in a *straight line* today, dear! Behind *you!* And one of them waved *back!*',['I heard you had dinner with the *Queen!* Was it crumbs?','It\'s always crumbs, isn\'t it? Even at the top.'],['I saw your face go by in the sky last week. Big as a barn.','I told everybody, "That\'s *my friend* up there! That\'s the left nostril!"']))},
    {id:'lawnshop',sprite:'c10:weevil:cap',name:'SHOPKEEPER',x:32,y:26,dir:'down',noturn:true,talk:async s=>{await s.say('lawnshop',L('Everything at this stand *fell from the sky!* Every crumb of it! It comes in fresh every day!','Get your *army snacks!* Half price if the army goes home.','Same stand. Same sky. New prices.','Something enormous dropped a *whole french fry* on Sunday. We had to call a meeting.'));await s.shop(lawnStock(),{title:'FELL FROM THE SKY',keeper:'weevil'});}},
    {id:'tourist10',sprite:'c10:termite:visor',x:43,y:34,dir:'up',noturn:true,talk:s=>termites(s)},{id:'tourist11',sprite:'c10:termite:cap',x:43,y:32,dir:'left',noturn:true,talk:s=>termites(s)},
    {id:'conductor',sprite:'c10:weevil:police',x:47,y:25,dir:'up',noturn:true,if:()=>!bussed(),talk:s=>conductorTalk(s)},{id:'conductor2',sprite:'c10:weevil:police',name:'CONDUCTOR',x:59,y:13,dir:'down',if:bussed,talk:s=>s.say('conductor',L('*Next bus in four minutes!* It\'s this one. She\'s taking a rest. It takes her four minutes to *sit down*.',armyOut()?'No buses *east!* There\'s an *army* on the road!':'That\'s *some* line you\'ve got behind you! Do they all have *shoes?*','New bus times! The army\'s gone! We go *east* again!','She\'s got a new boot. It\'s *blue*. We don\'t talk about it.'))},
    {id:'deckchair',sprite:'c10:stinkbug',x:68,y:31,dir:'down',noturn:true,talk:s=>sunnyTalk(s)},
    {id:'snout',sprite:'c10:weevil:top',x:51,y:40,dir:'down',talk:s=>snoutTalk(s)},
    {id:'smallkid',sprite:'c10:ladybug',name:'LADYBUG GRUB',x:7,y:30,dir:'right',move:'wander',range:2,talk:s=>s.say('smallkid',L([...Q('c10_grass')?['The ants live in the big *hill*, way over that way! Take the road *east*, between the two tall trees!']:[],'I\'m playing hopscotch on the *letters!* You can\'t step on the *O*. It\'s a *hole*.'],'My mom says giants can\'t see us. So I make *faces* at them.','I stuck my tongue out at a giant, and it had a *magnifying glass!*','I\'ve got spots now! Two! I had *none* when you met me!'))},
    {id:'columnfan',sprite:'c10:ladybug:flower',name:'MRS. DOT',x:67,y:17,dir:'right',noturn:true,if:armyOut,talk:s=>s.say('columnfan',L(['I just love a *parade*. Eleven days without a break!','But that one with the *bandage on his knee* has gone past four times since breakfast.'],['You\'re going *in* there? The army camp is just past me, at the *east* end of the road. Duck under them, dear.','Say hello to the one with the bandage. I knitted him something.']))},
    {id:'hillqueue1',sprite:'c10:leafcutter:leaf',name:'LEAFCUTTER',x:51,y:14,dir:'right',move:'look',talk:s=>s.say('hillqueue1',L(['Can\'t stop. Got a leaf. *Can\'t stop!* (She has stopped.)',...Q('c10_gate')?['You\'re new? The door\'s right here, in the hill. Ask for the Gate *Sergeant*. Bye! (She has not left.)']:[]],'I\'m going *around the back* until the army leaves.','You carried one! I heard! *All the way!* Show me your arms!'))},
    {id:'hillqueue2',sprite:'c10:leafcutter:leaf',name:'ANOTHER LEAFCUTTER',x:50,y:15,dir:'right',noturn:true,talk:s=>s.say('hillqueue2','Is she stopping? She *can\'t* stop. If she stops, *I* have to stop. (She has stopped, too.)')},
  ],
  exits:[{x:77,y:15,w:1,h:3,to:'armycamp',at:'gate',dir:'right',fixed:true,need:()=>R('c10_army'),no:armyNo}],
  triggers:[
    {x:24,y:30,w:1,h:3,if:()=>Q('c10_grass')&&!has('c10_mantis'),run:s=>mantisScene(s)},
    {x:9,y:20,w:8,h:4,once:'c10_sawgnome',if:()=>R('c10_cap'),run:async s=>{await s.pan(12,6,70);await s.wait(50);await s.read(['You have walked past this gnome *every day of your life*.','He\'s got people living in his hat.']);await s.camBack(40);}},
    {x:23,y:47,w:9,h:3,once:'c10_sawshoe',run:async s=>{await s.pan(30,42,50);await s.wait(30);await s.read(['It\'s a shoe. It\'s a *red* shoe, with a star.','You had shoes like that, once. You had *one* shoe like that, for most of a night.']);await s.camBack(30);}},
    {x:66,y:15,w:2,h:3,once:'c10_sawarmy',if:()=>armyOut()&&!R('c10_army'),run:async s=>{await s.pan(71,14,40);await s.wait(40);await s.read(['An army of ants is crossing the road. It has been crossing the road for *days*.','You look for the front of the line. There isn\'t one.']);await s.camBack(30);}},
  ],
  wild:{n:7,terrain:'tall',list:[['aphid',39,41,9],['springtail',39,41,6],['lacewing',40,42,8],['stickbug',40,42,6],['weaver',40,42,6],['weevil',40,42,5],['bombardier',41,43,5],['bullet',42,43,2,()=>R('c10_gate')],['mantis',42,43,1,()=>has('c10_mantis')]]},
  drawOver:lawnOver,
  onEnter:async s=>{
    C10.boot=null;if(!has('c10_small')&&!OVER()&&!R('c11')){G.quest=R('c10')&&!questPast('c10_hole')?G.quest:'c10';await s.warp('mosswick','green','down','fade');return;}
    if(!has('c10_lawn'))await lawnArrive(s);
  },
});
{const o=MAPS.undergrass.open=MAPS.undergrass.open||new Set();for(let x=47;x<=62;x++)for(const y of[49,50])o.add(x+','+y);}
/** The army, crossing the road. It has been crossing it for eleven days. */
defObj('ch10_army',{w:3,h:15,solid:Array.from({length:15},(_,j)=>j>9?'###':'###'),draw(X,x,y,t){const top=y-240;for(let r=0;r<3;r++)for(let i=0;i<15;i++){const k=(i*17+t*.55+r*6)%255,py=top+k-6,px=x+1+r*15+Math.sin((k+r*40)*.05)*3;if(py<top-2)continue;const f=Math.floor((t*.25+i+r))%2,im=BugArt.mini('armyant','left',f);X.fillStyle='rgba(20,16,30,.25)';X.fillRect(px+3,py+13,10,2);X.drawImage(im,Math.round(px),Math.round(py));if(r===1&&i===4){X.fillStyle='#f8d8b8';X.fillRect(px+7,py+11,3,2);}}}});
/** While you're carrying the leaf, it's bigger than you are. */
const c10Leaf=pxCanvas(46,30,p=>{const r=['#2f6a2c','#48923a','#6cb850','#9cd870','#d0f4a4'];p.gpoly([[2,18],[8,8],[20,3],[34,4],[43,12],[44,16],[34,24],[20,26],[8,24]],r,{from:[4,4],to:[42,28]});p.line(2,18,42,14,r[0]);for(let i=0;i<5;i++){p.line(9+i*7,17-i*.7,14+i*6.6,7+i*.6,r[1]);p.line(9+i*7,17-i*.7,15+i*6,24-i*.6,r[1]);}for(const[x,y]of[[13,20],[33,8]]){p.ell(x,y,2.4,1.8,null);}p.outline();});
function leafOver(X){const p=World.player;if(p&&C10.stamp&&!p.hidden&&p.dir!=='up'){const x=Math.round(p.px)+(p.dir==='left'?3:p.dir==='right'?8:5),y=Math.round(p.py-p.z)-5;X.fillStyle='#3c2030';X.fillRect(x-1,y-1,7,7);X.fillStyle='#fffaf0';X.fillRect(x,y,5,5);X.fillStyle='#d83c48';X.fillRect(x+1,y+1,3,3);X.fillStyle='#ffd8a0';X.fillRect(x+2,y+1,1,1);}
  if(!p||!has('c10_leaf')||p.hidden)return;const b=p.moving?Math.abs(Math.sin(World.t*.3))*1.5:0;X.drawImage(c10Leaf,Math.round(p.px-15),Math.round(p.py-31-b));}
/** Pip's left rain boot, life size. It is about eight tiles long and it goes off the top of the screen. */
const c10Welly=()=>C10.welly||(C10.welly=pxCanvas(132,214,p=>{const Y=['#a8641c','#d89820','#f4c430','#fce064','#fff6b4'],K=['#241c2c','#3c3040','#5c4c5c','#84707c'],G=C10G;
  c10Tube(p,[[56,0],[56,70],[52,118],[48,140]],[[112,0],[112,70],[116,130],[118,186]],Y,[.06,.44,.76,.92]);
  c10Tube(p,[[50,122],[30,132],[14,146],[7,162],[8,186]],[[90,122],[100,140],[118,160],[118,186]],Y,[.08,.5,.86,.95]);
  p.curve(50,122,70,142,104,144,Y[1]);p.curve(54,128,74,147,106,149,Y[1]);p.curve(56,112,80,128,112,122,Y[1]);
  for(const[x,y,a,b]of[[24,154,9,4],[20,164,4,8],[64,40,3,26],[64,92,2,12]]){p.ell(x,y,a,b,Y[4]);p.ell(x-1,y-1,a*.5,b*.6,'#ffffff');}
  p.rect(54,0,60,9,'#c83c38');p.rect(54,0,60,2,'#f07860');p.rect(54,9,60,1,'#8c2430');p.rect(54,96,64,5,'#c83c38');p.rect(53,95,64,1,'#f07860');p.rect(53,101,64,1,'#8c2430');
  // a sticker: somebody likes ladybugs
  p.ell(88,66,15,15,'#fffdf0');p.ell(88,67,11,11,'#d83c38');p.ell(88,57,6,4,'#28202c');p.line(88,57,88,78,'#28202c');for(const[x,y]of[[82,64],[94,64],[81,71],[95,71]])p.ell(x,y,2.2,2.2,'#28202c');p.ell(84,62,2,1.4,'#f8a090');
  // the bottom of the world
  p.rect(5,183,116,13,K[1]);p.rect(5,183,116,2,K[3]);p.rect(6,185,114,2,K[2]);for(let i=0;i<13;i++){p.rect(8+i*9,195,6,6,K[0]);p.rect(8+i*9,195,6,1,K[2]);}p.rect(66,196,14,5,null);
  for(let i=0;i<26;i++){const x=8+hash2(i,3)*108,y=172+hash2(i,5)*16;p.ell(x,y,1+hash2(i,7)*2.4,1+hash2(i,8)*1.4,i%3?'#7c5434':'#9c7048');}
  c10Moss(p,10,180,40);c10Moss(p,84,181,30);for(const[x,y,a,b]of[[34,196,20,212],[60,190,70,176],[100,194,112,206]])c10Blade(p,x,y,a,b,2.4,G,3);p.outline();}));
/** Things that come down out of the sky on the lawn, over everybody's head */
function lawnOver(X,cx,cy,t){leafOver(X);const b=C10.boot;if(!b)return;const im=c10Welly(),gx=b.x,gy=b.y;
  X.fillStyle='rgba(12,20,30,'+(.42*b.k)+')';X.beginPath();X.ellipse(gx,gy-3,40+44*b.k,8+9*b.k,0,0,7);X.fill();if(b.up<260)X.drawImage(im,Math.round(gx-66),Math.round(gy-206-b.up));}
/** Up and down in frames of the game, so it looks the same on every machine */
async function bootMove(s,to,n){const b=C10.boot,a=b.up;for(let i=1;i<=(Test.fast?1:n);i++){const k=i/(Test.fast?1:n);b.up=lerp(a,to,to<a?k*k:smooth(k));b.k=clamp(1-b.up/300,.12,1);await s.wait(1);}}
async function lawnArrive(s){
  s.flag('c10_lawn',true);s.music(null);s.bars(true);await s.wait(50);await s.emote('player','!',40);
  await s.pan(11,8,170);s.mapMusic();await s.wait(40);await s.title(['MOSSWICK','as seen by an ant'],{hold:140,bg:'rgba(10,26,18,.5)'});
  await s.camBack(70);await s.wait(30);
  // the neighbors
  C10.boot={x:17*16+4,y:35*16+2,up:300,k:0};s.sfx('rumble');s.shake(2,60);for(let i=1;i<=30;i++){C10.boot.k=i/30*.5;await s.wait(1);}await s.emote('player','?',24);
  await bootMove(s,0,16);s.sfx('explode');s.sfx('thud');s.shake(10,34);s.burst([14,33],'dust',22,{c:'#b88a5c',v:1.8});s.burst([20,33],'dust',18,{c:'#d8b080',v:1.8});s.burst([17,33],'leaf',16,{c:'#8cd45c',v:2});
  for(const id of['player','smallkid']){const e=World.ent(id);if(e){e.vz=3.4;e.z=.01;}}s.face('player','right');await s.wait(70);
  await s.say('pip','^I\'M BEING REALLY CAREFUL!^');await s.wait(30);await bootMove(s,6,14);await bootMove(s,0,8);s.sfx('squeak');s.shake(3,10);await s.wait(20);
  await s.say('pip','^I\'M ON *TIPTOE!*^');await s.wait(16);s.sfx('whoosh');await bootMove(s,300,46);C10.boot=null;s.shake(2,20);await s.wait(50);s.sfx('thud',{v:.5});s.shake(3,14);await s.wait(50);s.sfx('thud',{v:.25});await s.wait(40);
  s.face('player','left');s.face('smallkid','right');await s.say('smallkid',['I give that stomp a *seven*.','Tuesday\'s stomp was a *nine*. We lost a hedge.'],{pic:'bug:ladybug',name:'LADYBUG GRUB'});
  await s.read(['It\'s the *same lawn*. There\'s just a lot more of it.','The ant hole is northeast of here. Five minutes ago, that was *six steps*.']);
  await s.say('smallkid',['You want the *ants?* They live in the big hill. It\'s *so* far!','Take the road *east*, between the two tall trees, and ask at the plaza!'],{pic:'bug:ladybug',name:'LADYBUG GRUB'});s.bars(false);s.save();
}
async function growBack(s){
  if(small()||!DONE()&&!OVER()){await s.read(['A giant mushroom. This is the side that makes you *bigger*.']);await s.read(has('c10_grass_no')?'You try another nibble. Nothing. You\'re not finished down here.':'You take a little nibble. It tastes like *ladders*. Nothing happens. It knows you\'re not finished down here.');s.flag('c10_grass_no',true);return;}
  if(!await s.yes(null,'The other side of the mushroom. Grow back?','Grow','Stay small'))return;s.sfx('grow');setFlag('noTravel',0);await s.warp('mosswick','hole','down','white');
}
async function dewTalk(s,where){await s.read('A dewdrop as big as a house. You put your whole face in.');s.heal();s.burst('player','spark',14);await s.read('Everybody has a drink. Your bugs feel *great*.');s.rest('undergrass',where?36:11,where?38:41,'down');s.save();}
async function benchGnome(s){await s.pan(12,8,80);await s.wait(40);await s.read(OVER()?'From here you can see his whole face. He\'s seen yours, too.':['The bench is an *ice-pop stick*. You can see the whole gnome from here.','He looks like he\'s waiting for somebody. You sit with him for a while.']);await s.camBack(50);}
async function armyNo(s){
  await s.say('columnfan',armyOut()?['Oh, I wouldn\'t, dear. It\'s an *army*. You\'d be swept away.','Go into the city first. The door\'s in the big *hill*, back that way, to the west.']:'It\'s very quiet that way.');
}
// ── Miss Verdigris ──
async function mantisScene(s){
  s.music(null);s.face('player','right');await s.wait(40);await s.read('Two trees, one on each side of the road. You don\'t remember any trees here.');s.sfx('rustle');await s.wait(40);await s.read('One of them *moves its foot*.');
  s.bars(true);await s.pan(24,20,130);await s.wait(70);
  await s.say('verdigris','Don\'t run, dear. I only eat things that *run*.');await s.wait(30);await s.say('verdigris','And things that stand still. That\'s most things, when you add it up.');
  const c=await s.choose('verdigris','What are you, exactly?',['I\'m usually taller','I\'m a courier','Please don\'t']);
  await s.say('verdigris',[['They *all* say that. The last one was an aphid.'],['Oh, *good*. My lunch just delivered itself.'],['So polite. I love a polite one. They sit so *nicely* on the fork.']][c]);
  await s.say('verdigris','Time to say *grace*. Thank you for this lunch...');
  await s.camBack(20);s.bars(false);
  await s.battle({name:'MISS VERDIGRIS',sprite:'bug:mantis',who:'verdigris',team:[['stickbug',42],['lacewing',42],['orchid',42],['mantis',44]],bg:'grass',music:'boss',money:900,intro:'Elbows off the table.',lose:'Well! *That\'s* not on the menu.'});
  s.flag('c10_mantis',true);s.quest('c10_cap');s.bars(true);await s.pan(24,20,40);
  await s.say('verdigris',['I said thank you too *soon*. My lunch hit me in the *face*.','Go ahead. Walk between my legs. Everybody does.']);
  await s.say('verdigris',['The ants live inside the big hill, past the wall. You\'ll want the *Number 9 bus*.','She\'s stopped just past the plaza. Follow this road *east*. You can\'t miss her. She\'s *very* long.']);
  await s.camBack(30);s.bars(false);s.mapMusic();s.save();
}
async function mantisTalk(s){if(!has('c10_mantis')){await mantisScene(s);return;}
  await s.pan(24,20,40);await s.say('verdigris',L([Q('c10_cap')?'The *Number 9 bus* is just past the plaza, dear. Follow the road *east*.':'I\'m being two trees. Don\'t spoil it.','That Ant Queen has never been beaten by anything that *walks*. Bring something that *flies*, dear. I would.'],['Armies are far too crunchy. I ate one once. I was up all night.'],['Eight of those shiny things! Do they come in a *box?*'],['I\'ve given up eating visitors. Now I just eat the visitors\' *sandwiches*.']));await s.camBack(24);}
// ── the Number 9 ──
async function conductorTalk(s){if(!R('c10_cap')||Q('c10_cap')||Q('c10_boot')){await busTalk(s);return;}await s.say('conductor',Q('c10_shoe')?['Mr. Tenpenny! He lives in the big *red shoe!* Back *west* to the plaza, *south* to the end of the road, then *west!*','Rule one: *every foot needs a boot!* Rule two: *there is no rule two!*']:'The boot\'s in the *gnome?* Way out *west!* Take the road past the lady with the *legs*, then go north!');}
async function busTalk(s){
  if(Q('c10_boot')){await bootBack(s);return;}
  if(!R('c10_cap')){await s.say('conductor','Ticket holders only! There aren\'t any tickets!');return;}
  if(!Q('c10_cap')){await s.say('millicent',['No rush, dear. I\'m only lying across the *only road*. It\'s a small red boot, for left foot *eighty-one*.',Q('c10_shoe')?'Mr. Tenpenny lives in the big *red shoe*. Go *west* to the plaza, *south* to the end of the road, then *west* again.':'He gave it to the *gnome?* That\'s far away, dear. West along the road, and then north.']);return;}
  s.bars(true);await s.pan(48,21,40);
  await s.say('conductor','*NUMBER 9!* Plaza, the wall, *Formica*, Fungus Farm! NOT GOING!');
  await s.say('millicent',['Sorry, dear. I\'d wave, but then I\'d have to wave *all* of them.','I\'ve lost a boot.']);
  await s.choose('millicent','I have a hundred and sixty-two feet, and a hundred and sixty-one boots.',['Which one is it?','Can\'t you hop?']);
  await s.say('millicent',['Left. *Eighty-one.*','I took it off to scratch Eighty. I put it down for *one second*.']);
  await s.say('conductor','Rule one! *EVERY FOOT NEEDS A BOOT!* Rule two!');await s.wait(40);await s.say('conductor','*There is no rule two!*');
  await s.say('conductor','We are sorry for the delay! *One hard candy per passenger!*');s.heal();s.sfx('heal');s.burst('player','heart',10);await s.read('It\'s bigger than your *head*. Your bugs take turns. Everybody feels better, and a little *sticky*.');
  await s.say('millicent',['There\'s a fellow who collects shoes. *Mr. Tenpenny*. He even lives in one. Maybe he\'s seen my boot.','It\'s the big *red shoe*. Go back *west* to the plaza, take the road *south* all the way down, then go *west*.','And tell him I\'m not *mad*.']);
  await s.camBack(24);s.bars(false);s.quest('c10_shoe');
}
async function bootBack(s){
  s.bars(true);await s.pan(48,21,30);await s.say('millicent','Is that... *Eighty-one?*');await s.wait(20);
  s.flag('c10_shod',true);for(const o of World.objs)if(o.o&&o.o.id==='bus10'){o.o.bare=false;o._ok=null;}s.sfx('squeak');s.shake(2,14);await s.wait(30);
  await s.say('millicent',['Oh, that\'s it. Oh, that\'s *all of me*.','Okay! Who wants to go to *Formica?*']);
  await s.say('conductor',['ALL ABOARD! *WATCH THE LEGS!*','Watch the legs. Watch the legs. Watch the legs. Watch the legs.']);
  s.flag('c10_bus',true);G.quest='c10_gate';
  await s.fadeOut(20);await rideBus(s);s.bars(false);
  s.rest('undergrass',54,15,'down');await s.warp('undergrass','hill','down','fade');s.mapMusic();
  await s.say('millicent',['Formica! *Formica!* This is Formica. Wipe your feet. They\'re *very* fussy.','The door\'s in the hill, right in front of you. Go in, and ask for the Gate *Sergeant*.']);s.save();
}
async function busAfter(s){await s.say('millicent',L(['So *comfy*. I could walk all the way to the *shed*.',Q('c10_gate')?'You want the ants, dear? The door\'s in the big hill, right over there. Ask for the Gate *Sergeant*.':'What would I do with a shed?'],armyOut()?['There\'s an army on my road. I asked them to get in line.','They *are* a line. That\'s what\'s wrong with them.']:'Are they *all* with you, dear? I\'m a bus, and even *I* don\'t have that many feet.',['They\'re adding a *second* bus! It\'s my sister. She has *two hundred and six* feet.'],['You got *big* again! I drove around your left foot on Thursday. It took all morning.']));
  if(await s.yes('conductor','Round trip? It\'s free if you have *shoes* on.','Hop on','Not now')){await s.fadeOut(16);await rideBus(s,true);await s.warp('undergrass',R('c10_gate')?'plaza':'hill','down','fade');s.mapMusic();}}
/** The scenic route. You sit by the window. */
async function rideBus(s,again){
  s.music('small');const done=Scenes.push('ch10_ride',{});const D=Scenes.top;await s.fadeIn(20);await s.wait(70);
  if(!again){
    await s.say('conductor','On your left, the *lawn*. On your right, also the lawn.');await s.wait(60);
    await s.say('millicent',['Forty-one, forty-two... I have to count them, or I trip.','I lost count once. We all ended up in a *hedge*.']);await s.wait(50);
    D.pip=1;await s.wait(110);s.sfx('rumble');await s.say('conductor','Ladies and gentlemen, it has gotten a little *dark*.');await s.wait(70);s.shake(3,30);
    await s.say('pip','^HELLOOO!^ ^ARE YOU IN THERE?^');await s.wait(30);await s.say('millicent','It\'s only weather, dear. We get a lot of it here.');await s.wait(20);
    const c=await s.choose(null,'',['Wave','Hide']);D.wave=c?0:1;await s.wait(50);await s.say('pip',c?'^AWW.^':'^PIP TO BASE! PIP TO BASE! I SEE A *BUS!*^');D.pip=2;await s.wait(80);
  }else{D.pip=1;await s.wait(150);await s.say('millicent','There\'s that weather again. It\'s got *jelly* on it today.');D.pip=2;await s.wait(80);}
  await s.fadeOut(24);while(Scenes.top!==D&&Scenes.has('ch10_ride'))Scenes.pop();if(Scenes.top===D)Scenes.pop({win:true});await done;
}
{let bus=null;const strip={};
 const bg=(k,w,h,fn)=>strip[k]||(strip[k]=pxCanvas(w,h,fn));
 Scenes.register('ch10_ride',{
  enter(){this.f=0;this.ut=UI.t;this.pip=0;this.p=0;this.wave=0;this.wv=0;},update(){},
  draw(){const dt=clamp(UI.t-this.ut,0,60);this.f+=dt;this.ut=UI.t;const t=this.f;this.p+=clamp((this.pip===1?1:0)-this.p,-.02*dt,.012*dt);const d=this.p;
    if(!bus)bus=[0,1,2,3,4,5,6,7].map(i=>pxCanvas(284,70,p=>{c10Bus(p,i/8,-1);p.outline();}));
    X.save();X.imageSmoothingEnabled=false;['#78c4f0','#90d0f4','#a8dcf8','#c4e8fa'].forEach((c,i)=>{X.fillStyle=mixHex(c,'#4c6c7c',d*.7);X.fillRect(0,i*66,GW,67);});
    // the gnome, a long way off, like a hill with opinions
    const gn=objArt(OBJ.ch10_gnome,{o:{},seed:0},0),gx=GW+60-(t*.35)%(GW+420);X.globalAlpha=.85;X.drawImage(gn,gx,6,212,316);X.globalAlpha=1;X.fillStyle='rgba(140,200,230,.35)';X.fillRect(gx-10,0,240,330);
    const blades=v=>bg('b'+v,70,190,p=>OBJ.ch10_blades.art(p,{},v,0));
    const row=(sp,y,sc,al,n,off)=>{const W=n*58*sc;for(let i=0;i<n;i++){const x=((i*58*sc-t*sp+off)%W+W)%W-70*sc;X.drawImage(blades(i%4),Math.round(x),Math.round(y-190*sc),70*sc,190*sc);}X.fillStyle=al;X.fillRect(0,y-190*sc-20,GW,190*sc+20);};
    row(.9,306,1,'rgba(150,210,235,.42)',12,0);X.fillStyle='#4c9440';X.fillRect(0,300,GW,30);row(1.8,322,1.4,'rgba(120,190,170,.16)',8,30);
    const dn=bg('d',78,176,p=>OBJ.ch10_daisy.art(p));for(let i=0;i<2;i++)X.drawImage(dn,Math.round(((i*420-t*2.2)%840+840)%840-160),-20,156,352);
    X.fillStyle='#58a044';X.fillRect(0,316,GW,20);X.fillStyle='#b88a5c';X.fillRect(0,334,GW,98);X.fillStyle='#cca070';X.fillRect(0,334,GW,5);for(let i=0;i<16;i++){X.fillStyle=i%3?'#9c7048':'#d8b080';X.fillRect(GW-((t*3+i*61)%(GW+40)),346+(i*23)%70,16,5);}
    // here comes the weather: one eye, the size of the sky
    if(d>.01){const cy=-150+smooth(d)*262,cx=250+Math.sin(t*.012)*20;X.save();X.beginPath();X.arc(cx,cy,128,0,7);X.fillStyle='#8a5a30';X.fill();X.beginPath();X.arc(cx,cy,118,0,7);X.fillStyle='#e8c878';X.fill();X.beginPath();X.arc(cx,cy,112,0,7);X.clip();X.fillStyle='#f4c8a0';X.fillRect(cx-120,cy-120,240,240);X.fillStyle='#e8a884';X.fillRect(cx-120,cy+66,240,60);X.fillStyle='#7a4a28';X.beginPath();X.ellipse(cx-6,cy-92,96,26,-.06,0,7);X.fill();
      const bl=(t%170<8)?.12:1;X.fillStyle='#fff';X.beginPath();X.ellipse(cx,cy+4,82,54*bl,0,0,7);X.fill();const ex=cx+Math.sin(t*.02)*14;if(bl===1){X.fillStyle='#6a4428';X.beginPath();X.arc(ex,cy+8,38,0,7);X.fill();X.fillStyle='#8c5c34';X.beginPath();X.arc(ex,cy+8,31,0,7);X.fill();X.fillStyle='#140c10';X.beginPath();X.arc(ex,cy+8,18,0,7);X.fill();X.fillStyle='#fff';X.fillRect(ex-14,cy-10,14,14);}
      for(let i=0;i<9;i++){X.fillStyle='#d88c60';X.fillRect(cx-76+i*17+(i%3)*4,cy+76+(i%2)*9,6,6);}X.fillStyle='rgba(255,255,255,.35)';X.beginPath();X.ellipse(cx-54,cy-56,40,14,-.7,0,7);X.fill();X.restore();X.strokeStyle='#3a2414';X.lineWidth=4;X.beginPath();X.arc(cx,cy,128,0,7);X.stroke();X.fillStyle='#8a5a30';X.save();X.translate(cx,cy);X.rotate(-.8);X.fillRect(124,-16,150,32);X.restore();X.fillStyle='rgba(20,30,50,'+(.18*d)+')';X.fillRect(0,0,GW,GH);}
    // the Number 9, at a steady two inches a minute
    X.save();X.translate(GW,0);X.scale(-1,1);X.restore();const by=236+Math.round(Math.sin(t*.12)*2);X.fillStyle='rgba(20,16,10,.3)';X.fillRect(8,by+132,540,8);X.drawImage(bus[Math.floor(t/3)%8],-4,by,568,140);
    // you, at the window, third from the front
    X.save();X.beginPath();X.rect(230,by+58,16,18);X.clip();X.fillStyle='#ffe08c';X.fillRect(230,by+58,16,18);Chars.draw(X,'player',238,by+84,'left',0,{t});X.restore();if(this.wave){this.wv++;X.fillStyle='#f8d0a8';X.fillRect(224+Math.sin(this.wv*.3)*5,by+48,6,10);X.fillStyle='#e04848';X.fillRect(226+Math.sin(this.wv*.3)*4,by+56,4,6);}
    for(let i=0;i<4;i++){const x=((i*330-t*5)%1320+1320)%1320-240;X.drawImage(blades(i),Math.round(x),250,210,570);}
    X.restore();},
 });}
// ── small talk ──
async function termites(s){
  if(has('beat_termites')){await s.say('tourist10',L('We\'ve been to *seven* houses this year. We ate four of them. None of them had a gnome.','He wants to see the battle. I said we\'d watch it from the *café*.','We\'re moving here! He\'s already eaten the *spare room*.','We went all the way through your *shed*. Delicious.'));return;}
  await s.say('tourist10','EXCUSE me. Are you a *local?* My husband would like to fight a local.');await s.say('tourist11','It\'s in the *brochure*, dear.');
  if(!await s.yes('tourist10','It would really make his vacation.','Okay, then','Not right now'))return;
  await s.battle({name:'MRS. TERMITE',sprite:'bug:termite',name2:'MR. TERMITE',sprite2:'bug:termite',who:'tourist10',team:[['termite',41],['termite',42],['weevil',42]],bg:'grass',money:700,intro:'Hold the camera, Leonard.',lose:'Leonard! They *did* it! We *lost!*'});
  s.flag('beat_termites',true);await s.say('tourist11','I\'m having that *framed*. Then I\'m eating the frame.');await s.give('picnic',1);
}
async function sunnyTalk(s){
  if(has('beat_sunny')){await s.say('deckchair',L('You\'re in my sun again. It\'s fine. I\'ve got *another* side.','Is that an army? Tell it to keep its *shadow* down.','Did you get your crest? Good. I got a *tan*.'));return;}
  await s.say('deckchair',['I\'ve been on this towel since *spring*. You are standing in my sun.','Now, I *could* move. Or I could make you.']);
  if(!await s.yes('deckchair','I\'ll be honest, I\'ve been hoping for a reason.','Battle','Sorry! Bye!'))return;
  await s.battle({name:'BASKING BUG',sprite:'bug:stinkbug',who:'deckchair',team:[['stinkbug',42],['bombardier',42]],bg:'grass',money:650,intro:'Warning: I do *smell*.',lose:'Good. My *front\'s* all tan. Now for my *back*.'});
  s.flag('beat_sunny',true);await s.say('deckchair','There\'s a *pencil* you can walk across, over the big puddle to the south. I shouldn\'t have told you that.');
}
// ── the Museum of Things That Fell ──
const X10=[['coin','A *WINTER SUN*. It fell out of the sky last *fall*, and they had to put up a new one.','It\'s a coin. It would buy about *half a cookie*.'],['button','A *GIANT\'S EYE*. Note the four pupils. It could see in *four directions*.','It\'s a button. You had a coat like that.'],['key','A *VERY BAD SWORD*. The owner lost.','It\'s the key to somebody\'s shed.'],['toffee','A *METEOR*. It took nine hundred ants a week to dig to the middle. *Nobody would say why it took nine hundred.*','It\'s a piece of toffee. There\'s a ladder up the side and *tooth marks* at the top.'],['marble','*THE FIRST DEWDROP*. It has never dried up, out of stubbornness.','It\'s a marble. It\'s *your best marble*.']];
const seen10=()=>X10.filter(([k])=>has('x10_'+k)).length;
async function exhibit(s,k){const e=X10.find(a=>a[0]===k);await s.read(['*MUSEUM OF THINGS THAT FELL.* The card says:',e[1]]);await s.read(e[2]);if(!has('x10_'+k)){s.flag('x10_'+k,true);if(seen10()===5)await s.read('That\'s *all five*. The Professor will want to know what you thought.');}}
async function snoutTalk(s){
  if(has('c10_snout')){await s.say('snout',L('I have added what you told me to the cards. In *very small writing*.','If the army comes, I will fight them with the *sword*.','The Queen came to look at the meteor. She stayed *all afternoon*. There is less of it now.','You\'re a GIANT? *Turn around.* Which one of these is your *EYE?*'));return;}
  if(seen10()<5){await s.say('snout',['Welcome to the *Museum of Things That Fell!* Five exhibits. Do not lick the meteor.',seen10()?`You have seen *${seen10()}* of them.`+(has('x10_marble')?'':' The best one is over the water. We *rolled* it there. It was not on purpose.'):'Come find me when you have looked at *all* of them. Nobody ever stays to *talk*.']);return;}
  await s.say('snout','All five! Now. You\'ve come from *up there*. You might as well tell me. Did I get them right?');
  const c=await s.choose('snout','*...Did I?*',['Every single one','One\'s a button, sorry']);
  if(c)await s.say('snout',['A... *but-ton*.','And what does it DO?']),await s.choose('snout','',['It keeps your coat shut','Nothing much']),await s.say('snout','It keeps the *whole coat* shut? One *little* thing? ...That is *better* than an eye.');
  else await s.say('snout',['*HA!* I KNEW it! For thirty years they told me, "Snout, that is NOT a sword!"','I am going to be *unbearable*.']);
  s.flag('c10_snout',true);await s.say('snout','Take something from the gift shop. The gift shop is *this rock*.');await s.give('shinyrock',2);await s.money(800);
}

// ═════════════ FORMICA, POP. 11,000,003 ═════════════
const siege=()=>Q('c10_bridge'),passed=()=>has('c10_pass');
/** Little lit windows all over the rock, and the other nine million people across the gap. */
function cityLights(X,cx,cy,t){
  X.fillStyle='#1a1022';X.fillRect(0,0,VW,VH);
  for(let k=0;k<3;k++){const f=[.25,.45,.7][k],c=['#2a1a30','#3a2234','#4e2c36'][k],W=[34,46,62][k];const ox=cx*f,oy=(cy-560)*f*.5;
    for(let i=Math.floor(ox/W)-1;i<=Math.floor((ox+VW)/W)+1;i++){const h=60+hash2(i,k+1)*[60,80,90][k],x=Math.round(i*W-ox+hash2(i,k+5)*8),w=W*(.55+hash2(i,k+9)*.3),y=Math.round(VH-20-h-oy+[10,30,64][k]);X.fillStyle=c;X.fillRect(x,y,w,300);X.fillRect(x+2,y-3,w-4,3);X.fillRect(x+5,y-6,w-10,3);
      for(let b=0;b<14;b++)for(let a=0;a<Math.floor(w/6);a++){const q=hash2(i*31+a,b*7+k);if(q>.55)continue;const on=((t>>6)+Math.floor(q*900))%23!==0;if(on){X.fillStyle=q<.08?'#ff9c5c':q<.3?'#ffd070':'#c88848';X.globalAlpha=.35+k*.3;X.fillRect(x+3+a*6,y+5+b*8,2,k===2?4:3);X.globalAlpha=1;}}}}
  // somebody's washing, somebody's rope bridge
  X.fillStyle='rgba(255,170,90,.06)';X.fillRect(0,VH*.5,VW,VH*.5);
}
function rockLights(X,cx,cy,t){const m=World.map,x0=Math.floor(cx/16),y0=Math.floor(cy/16);
  for(let y=y0;y<=y0+14;y++)for(let x=x0;x<=x0+15;x++){if(!m.rows[y]||m.rows[y][x]!=='^'||!m.rows[y+1]||m.rows[y+1][x]!=='^'||!m.rows[y+2]||m.rows[y+2][x]!=='^')continue;const q=hash2(x,y*3);if(q>.34)continue;const px=x*16+3+Math.floor(q*20),py=y*16+4,on=((t>>7)+Math.floor(q*400))%17!==0;X.fillStyle='#3a1e14';X.fillRect(px,py,7,8);X.fillStyle=on?'#ffcc68':'#5c3424';X.fillRect(px+1,py+1,5,6);if(on){X.fillStyle='#fff0b0';X.fillRect(px+1,py+1,5,1);if(q<.1){X.fillStyle='#8c3020';X.fillRect(px+2+((t>>5)&1),py+4,3,3);}X.fillStyle='rgba(255,190,90,.12)';X.fillRect(px-3,py-3,13,14);}}}
/** Highway One: four lanes, no brakes, and everybody goes round you. */
const HATS=['leaf','leaf','leaf','bowler','hard','cap','visor','crumb'];
/** Where the paving stops at the gap: a hand's depth of earth, and roots with nothing to hold on to. */
let edge10=null;
function gapEdge(X){if(!edge10){edge10=makeCanvas(27*16,30);const p=edge10.getContext('2d'),R=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h);};
    for(let x=0;x<432;x+=2){const h=10+Math.round(Math.sin(x*.05)*1.5+hash2(x>>3,3)*4);R(x,0,2,h,'#381b14');R(x,h,2,2,'#200b0b');}
    for(let i=0;i<44;i++){const x=i*10+Math.floor(hash2(i,7)*5),w=4+Math.floor(hash2(i,8)*7),h=3+Math.floor(hash2(i,9)*5);R(x,3,w,h,'#50301f');R(x,3,w,1,'#915a35');}
    R(0,0,432,1,'#c68b59');R(0,1,432,2,'#915a35');
    for(let i=0;i<30;i++){const n=5+Math.floor(hash2(i,12)*12);let x=i*14.6+hash2(i,11)*8;for(let k=0;k<n;k++){R(Math.round(x),10+k,1,1,k<n*.5?'#a87c50':'#6c4a34');x+=(hash2(i,k+20)-.5)*1.3;}}}
  X.drawImage(edge10,0,0,16*16,30,13*16,43*16,16*16,30);X.drawImage(edge10,19*16,0,8*16,30,32*16,43*16,8*16,30);}
function traffic(X,cx,cy,t){rockLights(X,cx,cy,t);gapEdge(X);if(siege()){besiegers(X,cx,cy,t);return;}const p=World.player;
  for(let r=0;r<4;r++){const y=(22+r)*16;if(y<cy-24||y>cy+VH+8)continue;const d=r<2?-1:1,sp=[1.25,.95,1.05,1.35][r],gap=26,span=48*16;for(let i=0;i<30;i++){let x=((i*gap+hash2(i,r)*12+d*t*sp)%span+span)%span;if(x<cx-20||x>cx+VW+20)continue;let py=y+(hash2(i,r+9)*4|0);if(p&&Math.abs(x+8-p.px-8)<20&&Math.abs(py-p.py)<13)py+=py<p.py?-9:9;
      const flip=d>0;X.fillStyle='rgba(20,10,10,.25)';X.fillRect(x+3,py+14,10,2);if(i%9===4){X.drawImage(BugArt.mini('weaver',flip?'right':'left',Math.floor(t*.2+i)%2),Math.round(x),py);continue;}Chars.draw(X,'c10:leafcutter:'+HATS[(i*5+r)%8],Math.round(x)+8,py+16,flip?'right':'left',0,{t:t+i*13,ent:{moving:true,anim:t*.12+i,bob:0}});}}}
/** Everybody who is not on the bridge yet. */
function besiegers(X,cx,cy,t){const n=FOES.filter(f=>has(f.flag)).length,front=(51+n*2)*16;
  for(let y=front;y<66*16;y+=13){if(y<cy-20||y>cy+VH+10)continue;const j=(y-front)/13|0,wide=y>59*16?9:y>52*16+4&&y<57*16?6:5;for(let i=0;i<wide;i++){const q=hash2(i,j),x=30.5*16+(i-(wide-1)/2)*15+(q-.5)*6-8,st=Math.sin(t*.16+q*9+j)*1.2;X.fillStyle='rgba(16,8,16,.3)';X.fillRect(x+3,y+13,10,2);X.drawImage(BugArt.mini(q>.93?'bullet':'armyant',q>.5?'right':'left',Math.floor(t*.15+q*8)%2),Math.round(x),Math.round(y+st));if(q<.06){X.fillStyle='#6c4424';X.fillRect(x+13,y-14+st,1,20);X.fillStyle='#d84848';X.fillRect(x+14,y-14+st,8+((t>>4)+i)%2,5);}}}}
defMap('formica',{
  name:'FORMICA',theme:'ch10_city',music:()=>siege()?'armyants':'formica',bg:'ant',light:()=>siege()?'#8c6c88':'#b8a4a0',lights(glow,t){if(siege()){glow(30.5*16,45*16,96,'#ffc890',.75);glow(30.5*16,55*16,130+Math.sin(t*.09)*6,'#ff9468',.9);}},start:[30,65],startDir:'up',
  gates:{gate:[30,65],farm:[2,24],palace:[29,15],deep:[51,13],office:[9,35],bar:[18,41]},rows:C10ROWS.formica,
  legend:{},
  backdrop:cityLights,drawUnder:traffic,drawOver:leafOver,
  objects:[
    ['ch10_palace',23,11,{door:{to:'antcourt',at:'door',dir:'up',need:()=>has('c10_led')||has('c10_crest'),who:'palaceguard',no:s=>palaceNo(s)}}],
    ['ch10_deep',48,10,{id:'deep10',lit:7,if:()=>!has('c10_crest'),talk:s=>stairTalk(s)}],['ch10_deep',48,10,{id:'deep10',lit:8,if:()=>has('c10_crest')&&!has('c10_stair'),talk:s=>deepScene(s)}],['ch10_deep',48,10,{id:'deep10',open:true,if:()=>has('c10_stair'),door:{to:'underroot',at:'top',dir:'down',if:()=>DONE()&&/^c11/.test(G.quest||'')},talk:s=>deepScene(s)}],
    ['ch10_office',6,32,{door:{to:'antoffice',at:'door',dir:'up'}}],['ch10_bar',15,38,{door:{to:'aphidbar',at:'door',dir:'up'}}],
    ['ch10_crumb',27,33,{talk:s=>crumbTalk(s)}],['ch10_arena',44,29,{text:['*THE ROLLING SCHOOL.* Passed the exam today: *one*.','Passed yesterday: one. It was the *same* one. He just likes it.']}],['ch10_bridge',27,43,{}],['ant_arch',27,57,{sub:'POP 11000003',if:()=>!has('c10_joined')}],['ant_arch',27,57,{sub:'POP 11020003',if:()=>has('c10_joined')}],
    ['ant_tower',0,16,{}],['ant_tower',4,10,{}],['ant_tower',12,8,{}],['ant_tower',38,8,{}],['ant_tower',43,7,{}],['ant_tower',56,14,{}],['ant_tower',1,34,{}],['ant_tower',56,31,{}],['ant_tower',50,22,{}],['ant_tower',55,24,{}],['ant_tower',18,55,{}],['ant_tower',34,56,{}],['ant_tower',12,59,{}],['ant_tower',45,59,{}],
    ['ch10_straw',19,12,{id:'post11',talk:s=>strawTalk(s,'palace')}],['ant_house',11,17,{text:'*NURSERY.* There\'s a height chart on the door. It stops at *six millimeters*.'}],...[[15,17],[17,17],[19,17],[15,19],[17,19],[19,19]].map(([x,y],i)=>['larva_cradle',x,y,{id:'cot'+i,text:i===3&&!has('c10_larva2')?'*An empty crib.* Somebody kicked the blanket off, with *both ends*.':'A larva. It\'s fast asleep. It looks like a *very* serious jelly bean.'}]),
    ['ant_sign',26,21,{text:['*HIGHWAY ONE.* Keep right. Keep *going*.','WEST: The Fungus Farm. EAST: Dung Street.','No stopping. No *wondering*.']}],['ant_sign',12,37,{text:'*LEAFCUTTER OFFICE.* Forms in. Forms out. *Forms about forms:* back door.'}],['ant_sign',44,36,{text:'*DUNG STREET.* Watch out for rolling *spheres*.'}],['ant_sign',47,17,{text:['*THE DEEP STAIR.* Not an elevator.','Under that, somebody wrote *hello*. Nobody has ever found out who.']}],
    ['ant_traffic_post',27,21,{}],['ant_traffic_post',33,26,{}],
    ...[[28,58],[29,58],[31,58],[32,58]].map(([x,y])=>['queue_rope',x,y,{if:()=>!passed()}]),
    ...[[25,18],[35,18],[25,31],[35,31],[23,36],[38,35],[13,38],[21,63],[36,60],[26,53],[34,53],[48,16],[54,17],[40,38],[46,34]].map(([x,y])=>['ant_lamp',x,y,{}]),
    ['market_stall',35,38,{}],['market_stall',40,33,{}],['leaf_pile',4,35,{}],['leaf_pile',5,37,{}],['bench',38,41,{label:'Sit',talk:gapView}],['ant_house',38,62,{text:'*LOST AND FOUND.* Inside: one sesame seed, and a *whole lot* of hope.'}],['ch10_domino',23,61,{text:'The census desk is a *domino*. It says *five*. The clerk has crossed that out and put *eleven million*.'}],['filing_cabinet',22,60,{text:'It\'s labeled *A*, for ant. There are eleven million files in it. They\'re *all* under A.'}],
    ['larva_cradle',42,39,{if:()=>false}],
    ['pickup',55,36,{item:{id:'honeynet',n:2,flag:'it_fo1'},if:'!it_fo1'}],['pickup',10,20,{item:{id:'jelly',n:1,flag:'it_fo2'},if:'!it_fo2'}],['pickup',6,41,{item:{id:'honey',n:2,flag:'it_fo3'},if:'!it_fo3'}],['pickup',18,63,{item:{money:400,flag:'it_fo4'},if:'!it_fo4'}],['pickup',55,19,{item:{id:'growjelly',n:1,flag:'it_fo5'},if:'!it_fo5'}],
  ],
  npcs:[
    {id:'sergeant',sprite:'c10:weaver:police',x:30,y:58,dir:'down',noturn:true,if:()=>!passed(),talk:s=>gateScene(s)},
    {id:'sergeant',sprite:'c10:weaver:helmet',x:30,y:41,dir:'down',noturn:true,if:siege,talk:s=>bridgeScene(s)},
    {id:'sergeant',sprite:'c10:weaver:police',x:33,y:54,dir:'left',noturn:true,if:()=>passed()&&!siege(),talk:s=>s.say('sergeant',[way10()||'Papers. *Good.* Move along.'].concat(L('I failed my rolling test *nine* times. I don\'t want to talk about it.','Twenty thousand soldiers eat like *forty* thousand soldiers. Hurry up.','Twenty thousand new residents. I stamped every one. I\'ve got *ink* in places I didn\'t know I had.','You\'re a *resident*, you know. You still owe us a day of work.')))},
    {id:'census',sprite:'c10:leafcutter:visor',x:24,y:60,dir:'down',noturn:true,talk:s=>censusTalk(s)},
    ...[[30,60],[30,61]].map(([x,y],i)=>({id:'queue'+(i+1),sprite:'c10:leafcutter:'+['leaf','bowler'][i],x:x+2+i,y:y+1,dir:'left',noturn:true,if:()=>!siege(),talk:s=>s.say('queue'+(i+1),[L(['I\'ve been in this line since I was an *egg*.','They\'re very nice about it. They bring you a birthday card.'],'This is a *new* line. It\'s the line to tell you *thank you*. You\'re at the wrong end.','They let twenty thousand in at once. I would have been *next*.','I got to the front! They said "Next!" and I *panicked* and went to the back.'),L('Is this the line for leaves? It\'s the line for *something*.','She told me to hold her place. I don\'t know who she *is*.','I\'m still in line. I met my *wife* in this line.','It\'s a good line. You could raise a family in it. *We did.*')][i])})),
    {id:'bridgeant',sprite:'c10:leafcutter',name:'PART OF THE BRIDGE',x:28,y:42,dir:'right',noturn:true,if:()=>!siege(),talk:s=>s.say('bridgeant',L(['I\'m not standing here. I\'m *being the bridge*. This is the end part.','Would you mind stepping a little *lighter?* You\'re on Malcolm.'],['We all took a vote. We\'re going to keep being a bridge.','It was *close*, though.'],['*Twenty thousand* ants walked over us before dinner. Malcolm\'s lying down.','He\'s always lying down. That\'s the *job*.'],'They gave us a vacation. We went to the *beach*, and we were a bridge there.'))},
    {id:'guide10',sprite:'c10:leafcutter:cap',x:32,y:39,dir:'left',noturn:true,if:()=>!siege(),talk:s=>s.say('guide10',L(['And *this* is the Great Crumb! It fell ten years ago, on the *shortest* night, from the pocket of a *running giant*.','It fed the city for a year. Then somebody put a *rope* around it.'],['The Great Crumb has survived rain, moles and Gary. It will survive *this*.'],['And here, on my left, is a *person*. Please don\'t lick the person.'],['And there\'s the *actual giant*. Wave! Hold on to the *rope*, children.']))},
    {id:'noname',sprite:'c10:leafcutter:crumb',name:'SMALL ANT',x:24,y:37,dir:'right',talk:s=>nameTalk(s)},
    {id:'trader',sprite:'c10:leafcutter:top',x:36,y:39,dir:'up',noturn:true,if:()=>!siege(),talk:async s=>{await s.say('trader',L('Crumbs! Get your crumbs! *Sourdough!* Aged six months! On *purpose!*','','Twenty thousand new customers. I bought a *hat*.','I\'ve got your potato chips. The ones with *ridges*. We use them as roofs.'));await s.shop(['honey','jelly','berry','silknet','honeynet','thornoil','waxcoat','coffee'].filter(i=>ITEMS[i]),{title:'CRUMBS & CO.',keeper:'leafcutter'});}},
    {id:'poet',sprite:'c10:weaver:cap',x:33,y:21,dir:'down',noturn:true,if:()=>!siege(),talk:s=>wardenTalk(s)},
    {id:'sweeper',sprite:'c10:leafcutter:bonnet',x:22,y:20,dir:'right',move:'wander',range:3,if:()=>!siege(),talk:s=>s.say('sweeper',L(['I sweep the road. It\'s made of *dirt*. So that\'s going well.'],'Twenty thousand ants came to our gate. Do you know how much *dust* that is?',['There\'s a hum coming up the Deep Stair now. It makes the dust *dance*. Look.','It dances into *lines*. I just follow it with the dustpan.'],'I found the *end* of the dirt. There\'s more dirt.'))},
    {id:'nanny',sprite:'c10:leafcutter:bonnet',x:17,y:18,dir:'down',noturn:true,talk:s=>nannyTalk(s)},
    {id:'palaceguard',sprite:'c10:weaver:helmet',x:27,y:15,dir:'down',noturn:true,talk:s=>palaceTalk(s)},{id:'guard2',sprite:'c10:weaver:helmet',name:'THE OTHER GUARD',x:31,y:15,dir:'down',noturn:true,talk:s=>s.say('guard2',L('I just agree with *him*.','What he said. But *louder*.','I voted for you. So did he. So did *everybody*. It\'s how it works.','We\'ve been told to salute you. I don\'t know *which arm*.'))},
    ...[[28,42],[32,42],[27,40],[33,40]].map(([x,y],i)=>({id:'def'+i,sprite:['c10:weaver:helmet','c10:scarab:cap','c10:weaver:helmet','c10:leafcutter:visor'][i],name:['DEFENDER','BARREL','DEFENDER','CLERK 28'][i],x,y,dir:'down',noturn:true,if:siege,talk:s=>s.say('def'+i,['I\'m right *behind* you. That\'s the plan. Behind you.','I brought my *spare ball*. If things go wrong, I\'ll just *let go* of it.','I voted for this. I can\'t remember *why*.','Could the losing side sign *here*, please? And the winning side. Actually, both.'][i])})),
    {id:'boule',sprite:'c10:leafcutter:bowler',x:49,y:35,dir:'down',noturn:true,if:()=>!siege(),talk:s=>examTalk(s)},
    {id:'barrel',sprite:'c10:scarab:cap',x:52,y:36,dir:'left',noturn:true,if:()=>!siege(),talk:s=>barrelTalk(s)},
    {id:'stair10',sprite:'c10:leafcutter:wig',name:'STAIR KEEPER',x:54,y:14,dir:'left',noturn:true,talk:s=>s.say('stair10',has('c10_stair')?['It goes to the *bottom*. I\'ve swept the top step for thirty years.','Nobody ever told me what the stairs were *for*. I should have asked.']:Q('c10_deep')?['Is that an *eighth* crest you\'ve got there?','Go on! Walk right up to the door, just *west* of me!']:['There are eight lights on that door. Seven are on. They came on *one at a time*.','I wrote down the days. Whoever is doing it has been *busy*.'])},
    {id:'lostlarva',sprite:'c10:aphid',name:'',x:42,y:40,dir:'left',noturn:true,if:()=>has('c10_larva')&&!has('c10_larva1'),talk:s=>larvaTalk(s)},
  ],
  exits:[{x:27,y:67,w:7,h:1,to:'undergrass',at:'hill',fixed:true,dir:'down',need:()=>!siege(),no:'You can\'t get out. The army\'s out there. *All* of it.'},
    {x:0,y:22,w:1,h:4,to:'fungusfarm',at:'door',fixed:true,dir:'left',need:()=>R('c10_carry')&&!siege(),who:'poet',no:s=>s.say('poet',siege()?'*ROAD CLOSED!* We\'re under attack!':'*No empty arms on this road!* Get a *leaf* first! At the *Leafcutter Office*, southeast of here!')}],
  triggers:[
    {x:28,y:41,w:5,h:2,once:'c10_sawcity',if:()=>passed()&&!siege(),run:async s=>{await s.pan(29,34,60);await s.wait(20);await s.pan(29,16,110);await s.wait(60);await s.title(['FORMICA','pop. eleven million'],{hold:130,bg:'rgba(20,8,24,.5)'});await s.camBack(60);s.rest('formica',30,41,'up');}},
    {x:27,y:49,w:7,h:2,once:'c10_onbridge',if:()=>passed(),run:async s=>{await s.read('The bridge says, *"Good evening."*');await s.wait(20);await s.read('All of it.');}},
  ],
  onStep(x,y){if(Script.running||siege())return;const p=World.player,go=(d,to)=>{const n=Math.abs(to-x);if(n<3)return;World.path=null;Script.run(async s=>{if(!has('c10_lane')){s.flag('c10_lane',true);s.sfx('whistle');}s.sfx('swarm');await s.walk('player',d+n,{speed:3,run:true});});};if((y===22||y===23)&&p.dir==='left'&&x>6&&x<27)go('l',2);else if((y===24||y===25)&&p.dir==='right'&&x>1&&x<24)go('r',27);},
  onEnter:async s=>{if(!passed()&&!has('c10_queue')){s.flag('c10_queue',true);await s.pan(30,55,50);await s.wait(40);await s.read('The sign says *FORMICA. POP. 11,000,003.*');await s.camBack(30);}else if(Q('c10_lead')&&!has('c10_marched'))await marchIn(s);},
});
/** Where next, said by anybody at the gate end of town who sees everybody go by. */
const way10=()=>Q('c10_work')?'The *Leafcutter Office?* North over the bridge, then *west*. It looks like a filing cabinet.':Q('c10_carry')||Q('c10_farm')?'Leaves go to the *Fungus Farm*. Take Highway One *west*, all the way to the end.':Q('c10_palace')?'Time cards go to the *palace*. Straight north, past Highway One.':Q('c10_exam')?'The *Rolling School?* It\'s on Dung Street. North over the bridge, then *east*.':Q('c10_army')||Q('c10_ring')?'The *General* is out past the hill. South through this gate, then follow the road *east*.':Q('c10_lead')?'Take them to the *Queen*. North over the bridge, and straight up to the palace.':Q('c10_deep')?'The *Deep Stair?* Go north to the palace. It\'s right next door, on the *east* side.':'';
// ── the gate ──
async function gateScene(s){
  if(!R('c10_gate')){await s.say('sergeant','*Move along.*');return;}
  s.bars(true);await s.say('sergeant','HALT. *Name.*');await s.say('you','{name}.');await s.say('sergeant','*Number.*');
  await s.say('census',['They don\'t have one, Sarge. They\'re *new*. I\'ll count them.','Eleven million and *one*. Courier. Large. Temporarily small.']);
  s.sfx('stamp');await s.wait(30);await s.emote('census','?',40);
  await s.say('census',['And somebody in the *bag*. Round. Gray. Fourteen legs.','Eleven million and *two*.']);s.sfx('stamp');await s.wait(20);
  await s.pan(30,56,30);await s.say('census','The sign says *three*.');await s.wait(50);await s.camBack(20);
  await s.say('sergeant','The sign is *never wrong*.');await s.say('census','Then somebody is *missing*. We\'ll look into it.');
  const c=await s.choose('sergeant','Anything to *declare?*',['Honey','A mushroom','Six enormous bugs']);
  await s.say('sergeant',[['*Honey.* On a *Wednesday*.'],['A mushroom. From *outside*. Do you know what we DO here?'],['Regulation *one*. Everything that bites must be *tested*.']][c]);
  await s.say('sergeant','I will have to test your bugs. *On me.*');s.bars(false);
  await s.battle({name:'GATE SERGEANT',sprite:'bug:weaver',who:'sergeant',team:[['leafcutter',42],['weaver',41],['weaver',43]],bg:'ant',money:800,intro:'Please hold *still*.',lose:'...Passed.'});
  s.flag('c10_pass',true);s.quest('c10_work');World.refresh();s.sfx('stamp');
  await s.say('sergeant',['Everything is in order.','Everybody in Formica *works*. Report to the *Leafcutter Office*. It looks like a filing cabinet.','Go *north* over the bridge, then turn *west*.']);
  await s.say('census','Be nice to the bridge. It\'s made of *ants*. That\'s four hundred bad *backs*.');s.save();
}
async function censusTalk(s){
  if(!passed()){await s.say('census',['Next. *Next.* It\'s just you, hon. Go see the *Sergeant*. Straight north, by the ropes.']);return;}
  await s.say('census',L(['I\'ve counted again. It\'s eleven million and *two*. The sign says three.','I\'ve been doing this for nineteen weeks. The sign has never been wrong. *I\'ve* been wrong. It was awful.'],['Eleven million and two. I did it with the *lights* on this time.'],has('c10_stair')?['*Three.* I knew it. I *knew* that sign.']:['Eleven million, twenty thousand and *two*.','I looked at the sign just now. It says *twenty thousand and three*. It didn\'t even *ask* me.'],['Somebody left a small red shoe at the desk, and a note saying *"KEEP IT SAFE"*. So I gave it a number.']));
}
async function crumbTalk(s){
  await s.read(['*THE GREAT CRUMB.* Fell from the pocket of a *running giant*, ten years ago, on the shortest night.','It\'s a cookie crumb. *Oatmeal raisin*.']);
  if(has('c10_crumb')){await s.read('It still smells like your coat.');return;}
  const c=await s.choose(null,'Hundreds of ants are looking at it with their hats off.',['"That\'s mine."','"It\'s beautiful."','(say nothing)']);s.flag('c10_crumb',true);
  if(c===0){await s.wait(40);await s.emote('guide10','...',50);await s.say('guide10',['Everybody says that, on the tour.','What *kind* of cookie was it?']);await s.read('You tell her. You even remember who *made* it.');await s.wait(40);await s.say('guide10','...I\'m going to need a bigger *plaque*.');}
  else if(c===1)await s.say('guide10','It *is*, isn\'t it? I cry on Thursdays.');else await s.read('You had two of these in your pocket. You were saving one for the way *home*.');
}
async function gapView(s){s.face('player','down');await s.pan(38,47,60);await s.wait(60);await s.read(L(['The bench looks out over the gap. There are lights all the way *down*.','You try to count the windows. One of them *waves*.'],'Half the lights are out. Everybody\'s in the kitchen, being *brave*.',['A few of the lights at the very bottom are a different color. They\'re *green*.','They weren\'t on this morning.'],'It\'s your bench. They\'ve put your *number* on it.'));await s.camBack(40);}
async function wardenTalk(s){
  if(has('beat_warden')){await s.say('poet',L('*Left feet first!* All SIX of them!','All traffic is *canceled*. I don\'t know what to do with my *arms*.','You *look* like somebody who\'s going somewhere. Good! Keep moving!','I retired. I direct *raindrops* now. Nobody listens.'));return;}
  await s.say('poet',['*You!* You were *WALKING!* On HIGHWAY ONE!','That\'s a fine. Or a *fight*. The fight\'s quicker.']);
  if(!await s.yes('poet','Fight or fine?','Fight','Neither!'))return;
  await s.battle({name:'TRAFFIC COP',sprite:'bug:weaver',who:'poet',team:[['weaver',43],['bombardier',43],['lacewing',43]],bg:'ant',money:850,intro:'*PULL OVER!*',lose:'I\'ll let you off with a *trophy*.'});
  s.flag('beat_warden',true);await s.give('coffee',2);await s.say('poet','I drink *nine* of those a day. It\'s why I\'m good at this.');
}
async function barrelTalk(s){
  if(!has('c10_licence')){await s.say('barrel',['This is my fourteenth try today. *I* know where to go. The *ball* knows where to go. It\'s the *cones*.','Here\'s a tip: watch the *ball*, not your feet. You\'re going *backwards*. Your feet can\'t help you.']);return;}
  if(has('beat_barrel')){await s.say('barrel',L('I passed! On the *fifteenth!* I cried on the *ball!*','','I\'m driving the Queen on Sunday. She said, "We would like to go *around the block*."','I\'ve got my own *school* now. First lesson: it\'s *dung*. Get over it.'));return;}
  await s.say('barrel','One try? You did it in *ONE TRY?*');if(!await s.yes('barrel','I have a lot of *feelings* right now, and you\'re the closest.','Okay, let\'s battle','Sorry, Barrel'))return;
  await s.battle({name:'BARREL',sprite:'bug:scarab',who:'barrel',team:[['scarab',43],['scarab',44]],bg:'ant',money:900,intro:'FOURTEEN TIMES!',lose:'...That\'s *much* better, actually.'});
  s.flag('beat_barrel',true);await s.give('nectar',1);
}
async function nameTalk(s){
  const N=['GARY','MOONLIGHT','NUMBER NINE'],i=G.flags.c10_antname;
  if(i===undefined||i===false){
    await s.say('noname',['Four million, three hundred thousand, two hundred and *six*. That\'s me.','Do you have a number?'],{name:'SMALL ANT'});await s.say('you','I\'ve got a name.');await s.emote('noname','!',40);
    await s.say('noname',['Just for *you?* The whole thing?','Could I have one? I\'d keep it *clean*.'],{name:'SMALL ANT'});
    const c=await s.choose('noname','What have you got?',['Gary','Moonlight','Number Nine'],{name:'SMALL ANT'});s.flag('c10_antname',c+1);
    await s.wait(30);await s.say('noname',[['*Gary.*','Gary, Gary, Gary. It\'s got a *front* and a *back*.'],['*Moonlight.*','I\'ve never seen it. Is it big? ...I\'ll be *very careful* with it.'],['That\'s a *number*.','...No, I see. I see what you did. That\'s *very* good.']][c],{name:N[c]});await s.jump('noname');await s.give('honey',2);return;}
  await s.say('noname',L(['I told my shift. They all want one. There\'s a *line*.'],['I\'m on the bridge tonight. If anyone says "who goes there", I\'ve got an *answer*.'],['It was me. I\'m the one who said *"nay"*. Just once. I wanted to see what it was *like*.','They were really nice about it. They\'re having it *framed*.'],['There are *four thousand* of us called that now. We have a dinner.']),{name:N[i-1]});
}
async function nannyTalk(s){
  if(!has('c10_larva')){await s.say('nanny',['Shh. Thirty-one babies asleep, and one *gone*.','They can\'t walk. They *roll*. And the whole city\'s on a *slope*.','If you see a small, grumpy jelly bean, bring him back. He\'ll be somewhere *noisy*. He likes noise.']);s.flag('c10_larva',true);World.refresh();return;}
  if(has('c10_larva1')&&!has('c10_larva2')){s.flag('c10_larva2',true);await s.say('nanny','*There* you are! Oh, you\'re *filthy*. You had a great time, didn\'t you?');await s.read('You put him in the crib. He holds your finger with *all* of his face.');await s.give('growjelly',1);await s.give('jelly',2);return;}
  await s.say('nanny',has('c10_larva2')?L('He\'s asleep. He *rolls* in his sleep. I put a pebble on each side of him.','They slept right through the attack. I *didn\'t*.','He\'s humming. They\'ve *all* started. In their sleep. It\'s the same tune.','He\'s a *bus conductor* now! They grow up in two weeks!'):'Still thirty-one. He rolled downhill, to the *southeast*. Try near the market stands. Somewhere loud.');
}
async function larvaTalk(s){await s.read('A small, grumpy jelly bean. He rolled all the way here, and he wants to go *again*.');s.flag('c10_larva1',true);s.sfx('squeak');World.refresh();await s.read('You tuck him under your arm. He\'s *warm*. The nursery is to the northwest, by the palace.');}
// ── the palace steps ──
async function palaceNo(s){if(Q('c10_palace')){await palaceTalk(s);return;}await s.say('palaceguard',R('c10_exam')?(siege()?'Nobody goes in! *Nobody goes out!* Everybody to the *bridge!* Straight south of here!':R('c10_army')?['The Queen can\'t see you. She has twenty thousand *army ants* outside.','Go find their *General*. South, out of the gate, then follow the road *east*.']:'You need a rolling license first. The *Rolling School* is on Dung Street, *southeast* of here.'):Q('c10_carry')||Q('c10_farm')?'You can\'t come in yet. You have a *leaf* to deliver. The Fungus Farm is at the *west* end of the highway.':['You can\'t just walk in and see the *Queen*. You need a *job* first.','Go to the *Leafcutter Office*. It\'s southwest of here, across the highway.']);}
async function palaceTalk(s){
  if(!Q('c10_palace')){if(has('c10_led')||has('c10_crest'))await s.say('palaceguard',L('In you go. *Wipe your feet.*','In you go. All of you. *Wipe your feet.*',Q('c10_deep')?'The *Deep Stair?* It\'s right next to the palace, just *east* of here.':'She\'s still talking about it. She\'s *all* still talking about it.','You\'re on the *guest list*. You\'re the only one on it. It\'s a *long* list with one name.'));else await palaceNo(s);return;}
  s.bars(true);await s.say('palaceguard','*Time card.* Hat. One leaf, ten minutes late, not nibbled. That\'s *very good*.');s.sfx('stamp');await s.wait(30);
  await s.say('palaceguard','Here\'s your *pay*. It\'s jelly. Everybody gets paid in jelly.');await s.give('growjelly',2);
  await s.say('palaceguard','Now show me your *rolling license*.');await s.wait(40);await s.emote('player','...',40);
  await s.say('guard2','There isn\'t one. I looked in the *hat*.');await s.say('palaceguard',['That\'s a problem. The Queen has *rules*. Everybody she meets must know how to roll a *sphere*.','A big one. *Backwards*. You\'ll have to pass the test.']);
  await s.pan(49,32,70);await s.wait(30);await s.say('palaceguard','That\'s the *Rolling School*, on Dung Street. It\'s *southeast* of here, across the highway.');await s.camBack(40);s.bars(false);s.quest('c10_exam');
}
async function examTalk(s){
  if(!Q('c10_exam')){await s.say('boule',has('c10_licence')?L('We remember you. We *all* remember you. Eleven million of us were watching.','','We have changed the number on the sign to *two*.','We\'d like you to come give a *talk*. Bring your own sphere.'):'This is a *school*, not a shortcut. Come back when somebody has *sent* you.');return;}
  s.bars(true);await s.say('boule',['Candidate. We are the Examiner.','You will push one *sphere*. You will push it *backwards*, on your hands, like a *professional*.']);
  const c=await s.choose('boule','Any questions?',['What\'s it made of?','Why backwards?']);
  await s.say('boule',c?'So that you cannot see *who is laughing*.':'*Effort.*');
  await s.say('barrel','It\'s dung. It\'s *all* dung. Good luck!');s.bars(false);
  await s.mini('dungball',{must:true,level:1});
  s.flag('c10_licence',true);G.quest='c10_bridge';s.mapMusic();
  await s.say('boule','On the *first try*. We have never... We need a moment.');await s.give('exampass',1);await s.wait(20);
  s.music(null);s.sfx('siren');s.shake(4,40);await s.wait(70);s.sfx('siren');await s.emote('boule','!',30);await s.emote('barrel','!',30);
  await s.say('boule',['*That is not the lunch bell.*','It is coming from the *bridge!* West of here!']);World.refresh();s.mapMusic();
  await s.pan(30,46,90);s.shake(3,30);await s.wait(40);await s.say('sergeant','^ARMY ANTS! AT THE GATE!^ Everybody to the *BRIDGE!* That means YOU, *courier!*');await s.camBack(40);
  s.quest('c10_bridge');s.save();
}
// ── hold the bridge ──
const FOES=[
  {id:'scout10',sp:'armyant',flag:'c10_b1',b:{name:'ARMY SCOUT',sprite:'bug:armyant',team:[['armyant',43],['armyant',43],['armyant',44]],money:600,intro:'FORWARD!',lose:'...Backward.'}},
  {id:'major10',sp:'bullet',flag:'c10_b2',b:{name:'THE FLANK',sprite:'bug:bullet',team:[['bombardier',44],['armyant',44],['bullet',45]],money:700,intro:'I attack from the LEFT! I ALSO attack from the RIGHT!',lose:'You *surrounded* me. By yourself. That\'s OUR move!'}},
  {id:'van10',sp:'armyant',flag:'c10_b3',b:{name:'THE VANGUARD',sprite:'bug:armyant',team:[['armyant',44],['bullet',45],['armyant',45],['armyant',46]],money:1000,boss:true,intro:'We go FORWARD! It\'s the ONLY WAY WE KNOW!',lose:'...Is there *another* way?'}},
];
CAST.van10={name:'THE VANGUARD',sprite:'bug:armyant',v:.6};
async function bridgeScene(s){
  if(!has('c10_siege1')){
    await s.say('sergeant',['Twenty thousand. They eat *everything*. They ate a *shed* once.','There\'s only one way in, and you\'re standing at the end of it.']);
    await s.say('sergeant','If we lose, the bridge *lets go*, and falls. That\'s the plan. That\'s four hundred of us.');await s.wait(20);
    await s.read('The bridge clears its throat.');await s.say('bridgeant','We\'d *rather not*, Sarge.',{name:'THE BRIDGE',pic:'bug:leafcutter'});
    s.flag('c10_siege1',true);
  }
  if(!await s.yes('sergeant','The bridge is narrow. They\'ll come *one at a time*. Can you hold them off?','I\'ll hold it','Give me a minute')){await s.say('sergeant','You\'ve got *one* minute. I have a *watch*. Come talk to me when you\'re ready.');return;}
  s.bars(true);s.heal();s.sfx('heal');await s.read('Somebody passes a *thimble* along the line. It\'s full of honeydew. Everybody feels a little *taller*.');s.rest('formica',30,40,'down');await s.walk('player',[30,43],{speed:12});s.face('player','down');s.music('armyants');
  await s.pan(30,49,50);s.shake(3,40);s.sfx('swarm');await s.wait(30);await s.pan(30,60,110);await s.wait(30);await s.camBack(40);
  for(let i=0;i<3;i++){const f=FOES[i];if(has(f.flag))continue;
    s.spawn({id:f.id,sprite:f.sp==='bullet'?'c10:bullet:helmet':i===2?'c10:armyant:helmet':'mini:armyant',x:30,y:51+i*2,dir:'up'});await s.walk(f.id,[30,45],{speed:7});
    await s.battle(Object.assign({who:f.id,bg:'ant',music:i===2?'boss':'trainer'},f.b));s.flag(f.flag,true);World.refresh();s.music('armyants');
    if(i<2){await s.say(f.id,['Can I go home? ...Where\'s *home?*','So we\'re surrounded. By *one person*.'][i]);await s.walk(f.id,'d5',{speed:5});s.despawn(f.id);
      if(i===0){await s.say('sergeant','*One!* That\'s ONE! Two more to go! I\'m writing it DOWN!');}else{s.sfx('applause');await s.read('A barrel flies over your head from behind. It\'s full of honeydew.');await s.say('honeydew','*DRINK UP!* It\'s on the house! *The house is under ATTACK!*');await s.say('sergeant','That\'s *TWO!* One more! It\'s a big one!');}
      s.heal();s.burst('player','heart',10);await s.wait(20);}
  }
  s.music(null);await s.wait(40);
  await s.say('van10','You can stop. We\'ll stop. I didn\'t know we *could*.');await s.wait(20);
  await s.say('sergeant','Who\'s in *charge* of you?');await s.say('van10',['The General. He\'s... with the others. Out past the hill.','They\'ve been *marching*. For eleven days.','We just came to ask for a *cookie*. Then everybody started shouting.']);
  await s.wait(50);await s.emote('sergeant','...',50);
  await s.say('van10','Could somebody go get him? We only know how to follow the ant *in front*.');
  await s.walk('van10','d5',{speed:10});s.despawn('van10');
  s.bars(false);s.flag('c10_held',true);s.quest('c10_army');World.refresh();s.sfx('applause');await s.jump('sergeant');
  await s.say('sergeant',['YOU HELD THE *BRIDGE!* It wants to shake your hand. That\'ll take about a *week*.','Now go find that *General!* South, out of the gate. Then follow the road *east*, past the hill.']);
  s.heal();s.rest('formica',30,41,'down');s.mapMusic();s.save();
}
// ── twenty thousand for dinner ──
async function marchIn(s){
  s.flag('c10_marched',true);s.bars(true);await s.walk('player','u5',{speed:12});await s.wait(20);await s.walk('sergeant','d3 l2',{speed:8});await s.emote('sergeant','!',40);
  await s.say('sergeant',['How many of those are *with* you?']);await s.say('you','All of them.');await s.wait(60);
  await s.say('sergeant','I\'m going to need more *forms*.');s.sfx('stamp');await s.wait(16);s.sfx('stamp');await s.wait(16);s.sfx('stamp');
  await s.say('census','Next! ...Next. ...*Next*. ...I\'m going to be here until I\'m *TWENTY weeks old*.');
  await s.say('sergeant','Take them to the *Queen*. North, up to the palace. And somebody warn the *bridge*.');
  s.bars(false);
}
// ── the Deep Stair ──
async function stairTalk(s){await s.read(['Roots are wrapped around a door. In the middle, there\'s a lock with *eight lights* in it.',`*${Math.min(7,G.crests.length)||7} of them* are on.`]);if(!has('c10_stairhum')){s.flag('c10_stairhum',true);await s.hum(60);await s.read('Something in your bag is holding very *still*. It\'s listening.');}}
async function deepScene(s){
  if(DONE()){if(small()&&R('c11')&&!R('c12')){if(MAPS.underroot)await s.warp('underroot','top','down','fade');return;}await s.read('The stairs go down, and down, and *down*. Warm air comes up. It smells like *rain*.');if(MAPS.underroot&&await s.yes(null,'Go down?','Go down','Stay'))await s.warp('underroot','top','down','fade');return;}
  s.bars(true);s.music(null);await s.walk('player',[51,14],{speed:14});s.face('player','up');await s.wait(40);
  await s.read('The eighth light comes on.');s.flag('c10_stair',true);s.sfx('chime');World.refresh();s.shake(3,60);s.sfx('rumble');await s.hum(100);await s.wait(20);
  await s.say('stair10',['I\'ve been sweeping this step for *thirty years*.','...It opens *inward*. I always wondered.']);
  if(pill())await s.read(['Your pillbug climbs out of your bag. He has never done that on his own.','He looks down the stairs. Then he looks at *you*, to see if you\'re coming.']);else await s.read('Something at the bottom is humming. It knows the *tune*.');
  s.companion(null);s.swarm(null);
  await s.walk('player','u1',{speed:20});await s.fadeOut(30);s.hide('player');for(const f of World.tail||[])f.hidden=true;
  // meanwhile, an hour behind you
  await s.wait(30);await s.pan(30,60,1);s.spawn({id:'three',sprite:'jesse',x:30,y:65,dir:'up'});await s.fadeIn(40);await s.wait(40);await s.walk('three','u3 l6',{speed:16});s.face('three','up');await s.wait(20);
  await s.say('census','*Next.*');await s.wait(30);await s.say('census','Name?');await s.wait(60);s.sfx('stamp');
  await s.say('census','I counted eleven million, twenty thousand and *two*. So that makes you...');await s.wait(40);await s.emote('census','!',40);await s.say('census','...*THREE!* SARGE! The sign was *RIGHT!*');
  await s.say('jesse10','Somebody came through here. About my height. *Usually.*');await s.say('census','An hour ago. They went *down*.');await s.wait(50);
  await s.say('jesse10','...Of course they did.');await s.wait(20);await s.say('census','Anything to declare?');await s.wait(40);
  await s.read('A shoe. One small red shoe, the *left* one.');await s.wait(50);
  await s.fadeOut(40);s.despawn('three');s.hide('player',false);s.bars(false);World.cam.follow=true;
  s.flag('c10_done',true);s.heal();if(QUESTS.c11)s.quest('c11');else G.quest='c11';
  if(MAPS.underroot){await s.warp('underroot','top','down','fade');}else{await s.fadeIn(20);s.mapMusic();await s.read('Down you go. (*Chapter 11 starts here.*)');}
  s.save();
}

// ═════════════ THE MAIL ═════════════
// A very long curly drinking straw, from the farm to the palace. It is for packages.
/** One end of it: straw, brass hopper, a flag for when there's something in. */
defObj('ch10_straw',{w:2,h:1,label:'Look',frames:2,fps:1.5,size:[58,96],light:{x:16,y:-10,r:30,c:'#ffd890'},art(p,o,s,f){const C=['#8c2434','#c83c48','#e86068'],W=['#b8a8b0','#ece4e4','#ffffff'],B=ramp('#d8a438');
  p.ell(29,13,18,11,'#4c2c1c');p.ell(29,13,16,9,'#241018');for(let i=0;i<13;i++){const a=i/13*6.283;p.ball(29+Math.cos(a)*18,13+Math.sin(a)*10,3.6,3,ramp('#a8744c'));}
  for(let y=12;y<82;y++)for(let x=18;x<41;x++){const u=(x-18)/22,k=((x*.9+y+Math.sin(u*3.1)*5)/9|0)%2?C:W;p.set(x,y,u<.08?k[0]:u<.3?k[2]:u<.72?k[1]:k[0]);if(y<15)p.set(x,y,'#241018');}p.rect(23,18,2,62,'#ffffff90');
  c10Tube(p,[[16,76],[8,92]],[[42,76],[50,92]],B);p.rect(14,73,31,5,B[3]);p.rect(14,73,31,1,B[4]);p.rect(14,77,31,1,B[1]);p.rect(6,90,47,4,B[2]);p.rect(6,90,47,1,B[4]);
  p.ell(29,84,7,7,'#2c1420');p.rect(22,84,15,8,'#2c1420');p.ell(29,87,4,3,'#7c4028');p.rect(23,60,13,9,'#fff8e4');p.line(23,60,29,65,'#c8b898');p.line(35,60,29,65,'#c8b898');p.ell(29,65,2,2,'#d83c48');
  p.rect(43,58-(f?3:0),2,18+(f?3:0),B[1]);p.poly([[45,58-(f?3:0)],[54,61-(f?3:0)],[45,65-(f?3:0)]],'#e04858');p.outline();}});
{
  const P=[];let x=0,y=0;const add=(nx,ny)=>{const d=Math.hypot(nx-x,ny-y),n=Math.max(1,Math.round(d/3));for(let i=1;i<=n;i++)P.push([x+(nx-x)*i/n,y+(ny-y)*i/n]);x=nx;y=ny;};
  const arc=(cx,cy,q,a0,a1)=>{const n=Math.ceil(Math.abs(a1-a0)*q/3);for(let i=1;i<=n;i++){const a=a0+(a1-a0)*i/n;add(cx+Math.cos(a)*q,cy+Math.sin(a)*q);}},wig=(len,amp)=>{const a=x,b=y,n=Math.round(len/3);for(let i=1;i<=n;i++)add(a+i*3,b+Math.sin(i/n*6.2832)*amp);},loop=q=>{const a=x,b=y,n=Math.round(q*2.1);for(let i=1;i<=n;i++){const v=i/n*6.2832;add(a+Math.sin(v)*q+i/n*18,b-q+Math.cos(v)*q);}};
  add(0,-150);arc(40,-150,40,Math.PI,Math.PI*1.5);wig(420,15);const L1=[x+9,y-46];loop(46);wig(420,-16);loop(42);loop(42);wig(500,15);const xe=x,ye=y;arc(x,y+40,40,-Math.PI/2,0);add(xe+40,ye+230);
  // what is behind the wallpaper of an anthill: [x, above(-1)/below(1)/middle of the loop(0), w, h, furniture, ants, what they say]
  const A=(sp,x,y,dir,how)=>({sp:'c10:'+sp,x,y,dir:dir||'left',how});
  const ROOMS=[
    [128,-1,104,58,[['filing_cabinet',6],['desk',26],['desk',62]],[A('leafcutter:visor',36,46,'right','zzz'),A('leafcutter:visor',84,46,'left','zzz')],'NIGHT SHIFT'],
    [238,1,100,58,[['ch10_match',4],['ch10_match',82]],[A('leafcutter:top',32,50,'right','band'),A('weaver:cap',50,50,'left','band'),A('scarab:bowler',70,50,'left','band')],''],
    [350,-1,96,60,[],[A('leafcutter:cap',48,52,'right','lift')],'...FORTY-NINE...'],
    [L1[0],0,64,64,[],[A('leafcutter:bonnet',33,40,'left','bath')],'DO YOU MIND!'],
    [598,1,104,62,[],[A('leafcutter',20,24,'right','zzz'),A('leafcutter',52,24,'right','zzz'),A('leafcutter',84,24,'right','zzz'),A('leafcutter',20,54,'right','zzz'),A('leafcutter',84,54,'right','zzz')],'',1],
    [716,-1,104,60,[['stove_wood',6],['shelf_jars',62]],[A('leafcutter:hard',46,52,'left','hop')],'SOUP IS CRUMB'],
    [830,1,72,58,[['ch10_thimble',26]],[A('leafcutter:bowler',36,34,'left','read')],'OCCUPIED!'],
    [1118,1,184,66,[],[A('weaver:helmet',130,58,'left','push'),A('weaver:helmet',148,58,'left','push')],'NOT TODAY, BRIAN',2],
    [1262,-1,100,58,[],[A('leafcutter:bonnet',82,50,'left','hop')],'ONE AT A TIME!',3],
    [1392,1,100,58,[['chair',42]],[],'',4],
  ].map(q=>({x:q[0],y:q[1]?-190+q[1]*(15+q[3]/2+15):L1[1],w:q[2],h:q[3],round:!q[1],put:q[4],ants:q[5],say:q[6],sp:q[7]||0}));
  const art=r=>{if(r.im)return r.im;const g=r.sp===4,c=pxCanvas(r.w,r.h,p=>{const W=g?['#48484e','#5c5c64','#74747c','#8a8a92']:['#6a3e28','#8a5638','#a86e48','#c48c5c'],e=r.round?2:3.6;for(let j=0;j<r.h;j++)for(let i=0;i<r.w;i++){const o=r.sp===2?34:0,k=Math.pow(Math.abs((i+.5-o)/(r.w-o)*2-1),e)+Math.pow(Math.abs((j+.5)/r.h*2-1),e);if(k>1)continue;const fl=j>r.h-11;p.set(i,j,k>.9?'#2c1610':fl?(j===r.h-10?W[3]:W[2]):j<14?W[0]:W[1]);if(!fl&&hash2(i,j,r.w)>.985)p.set(i,j,W[2]);}
      if(r.sp===1)for(const y of[28,58])for(const x of[8,40,72]){p.rect(x,y-6,26,7,'#7c4c2c');p.rect(x,y-6,26,1,'#c08850');p.rect(x+1,y-10,24,4,['#4878c0','#c85068','#58a058'][(x+y)%3]);p.rect(x+1,y-10,5,4,'#f4ece0');}
      if(r.sp===2){const M=['#5c3438','#7c4c48','#a06c60','#c49080'],N=['#c85870','#e88090','#f8b0b8','#ffdce0'];p.ell(44,34,44,33,'#2c1610');p.ball(44,35,42,31,M,{dither:.4});for(let i=0;i<70;i++){const a=(hash2(i,3)*2-1)*36,b=(hash2(i,4)*2-1)*25;if(a*a/1300+b*b/620<1)p.line(44+a,35+b,47+a,37+b,M[i%2]);}p.ball(92,40,15,12,N,{spec:true});p.ell(98,38,2.4,3,'#8c3048');p.ell(97,46,2,2.4,'#8c3048');for(const y of[30,36,48,54])p.line(88,y,109,y+(y<42?-5:5),'#e8d8d0');p.ball(64,22,3,3,['#201018','#201018','#383040','#ffffff']);for(const v of[0,6])p.ball(78+v,58,5,4,N);p.rect(108,30,5,28,'#c89058');p.rect(108,30,1,28,'#ecc088');p.rect(112,30,1,28,'#8c5c34');}
      if(r.sp===3){p.poly([[10,14],[16,12],[62,46],[58,50]],'#c8a064');p.line(12,13,62,46,'#f0d090');p.rect(12,14,3,36,'#8c6438');p.rect(8,40,12,2,'#8c6438');}});
    const q=c.getContext('2d');for(const[id,x]of r.put){const o=OBJ[id];if(!o||!(o.art))continue;const im=objArt(o,{o:{},seed:1},0);q.drawImage(im,x,r.h-7-im.height);}
    if(g){const u=q.getImageData(0,0,r.w,r.h);for(let i=0;i<u.data.length;i+=4){const v=(u.data[i]+u.data[i+1]+u.data[i+2])/3;u.data[i]=u.data[i+1]=v;u.data[i+2]=v+8;}q.putImageData(u,0,0);}return r.im=c;};
  const BURIED=[['ch10_button',300,-252,.5],['ch10_key',640,-262,-.4],['bones',960,-130,.3],['ch10_coin',1010,-262,.2],['acorn',500,-128,-.5],['ch10_marble',1300,-268,0]],ROOTS=[[40,-404,30,5],[60,-30,-26,3],[430,0,34,4],[660,0,-30,5],[800,0,26,3],[1000,0,-40,6],[1220,0,30,4],[1440,0,-22,5]].map(q=>[q[0],q[1],q[2],q[3]]);
  let lo=null,tc=null,soil=null;
  Scenes.register('ch10_post',{
    enter(a){this.f=0;this.d=0;this.cx=-100;this.cy=-174;this.a=a||{};Sfx('whoosh');this.next=0;},
    update(){this.f++;const i=clamp(this.d/3|0,0,P.length-2),dx=P[i+1][0]-P[i][0],dy=P[i+1][1]-P[i][1],lp=i>18&&dx<1.2&&this.d<P.length*3-620;this.sp=lerp(this.sp||2,this.d>P.length*3-240?8:lp||dy<-1?5.8:3.7,.12);this.d+=this.sp;const q=P[clamp(this.d/3|0,0,P.length-1)];this.cx=lerp(this.cx,q[0]-VW*.42,.2);this.cy=lerp(this.cy,q[1]-(190+q[1])*.35-VH/2,.16);
      if(this.f>this.next&&lp){Sfx('swing');this.next=this.f+40;}if(this.f===150)Sfx('snore');if(this.f===92)Sfx('song');
      if(this.d>=P.length*3-6||(Test.fast&&this.f>4)||(this.f>70&&this.a.again&&Input.pressed('a'))){Fx.cover=1;Fx.coverC='#fff8e8';Fx.mode='fade';Scenes.pop();}},
    draw(){if(!lo){lo=makeCanvas(VW,VH);tc=makeCanvas(VW,VH);soil=pxCanvas(128,128,p=>{p.rect(0,0,128,128,'#744630');for(let j=0;j<128;j++)for(let i=0;i<128;i++){const v=vnoise(i/16,j/11,8)*Math.min(1,Math.min(i,127-i,j,127-j)/10)+.5*(1-Math.min(1,Math.min(i,127-i,j,127-j)/10));if(v>.62)p.set(i,j,'#82523a');else if(v<.36)p.set(i,j,'#663a28');}for(let i=0;i<170;i++)p.rect(hash2(i,1)*124,hash2(i,2)*124,1+(i%3),1+(i%2),i%3?'#5a3222':'#946246');for(let i=0;i<7;i++)p.ball(12+hash2(i,5)*104,12+hash2(i,6)*104,2+hash2(i,7)*4,2+hash2(i,8)*3,ramp('#94786a'));});}
      const t=this.f,g=lo.getContext('2d'),b=tc.getContext('2d'),i=clamp(this.d/3|0,0,P.length-2),[x,y]=P[i],hx=P[i+1][0]-x,hy=P[i+1][1]-y;g.imageSmoothingEnabled=false;
      const cx=Math.round(this.cx),cy=Math.round(this.cy);
      for(let a=0;a<3;a++)for(let q=0;q<3;q++)g.drawImage(soil,Math.floor(cx/128)*128+a*128-cx,Math.floor(cy/128)*128+q*128-cy);
      // everybody else's windows, and things nobody has dug up yet
      for(let u=Math.floor(cx/30)-1;u<cx/30+9;u++)for(let v=Math.floor(cy/26)-1;v<cy/26+9;v++){const h=hash2(u,v,77);if(h>.3)continue;const wx=Math.round(u*30+h*50-cx),wy=Math.round(v*26+hash2(v,u)*12-cy),on=((t>>6)+Math.floor(h*300))%13;g.fillStyle='#3a1e14';g.fillRect(wx,wy,8,9);g.fillStyle=on?'#ffcc68':'#6c4028';g.fillRect(wx+1,wy+1,6,7);if(on){g.fillStyle='#fff0b8';g.fillRect(wx+1,wy+1,6,1);if(h<.12){g.fillStyle='#7c2c1c';g.fillRect(wx+2+((t>>4)+u&1),wy+4,3,4);}}}
      for(const[id,a,q,z]of BURIED){const o=OBJ[id];if(!o||!o.art)continue;const im=objArt(o,{o:{},seed:1},0),ax=a-cx,ay=q-cy;if(ax<-90||ax>VW+90)continue;g.save();g.translate(Math.round(ax),Math.round(ay));g.rotate(z);g.globalAlpha=.75;g.drawImage(im,-im.width/2,-im.height/2);g.restore();}
      for(const[a,q,z,w]of ROOTS){g.strokeStyle='#4c2a1c';g.lineWidth=w+2;g.beginPath();g.moveTo(a-cx,-420-cy);g.quadraticCurveTo(a-cx+z,-330-cy,a-cx+z*.4,-262-cy+w*3);g.stroke();g.strokeStyle='#a87c5c';g.lineWidth=w;g.stroke();}
      const say=[];for(const r of ROOMS){const rx=Math.round(r.x-r.w/2-cx),ry=Math.round(r.y-r.h/2-cy);if(rx>VW||rx+r.w<0)continue;g.drawImage(art(r),rx,ry);
        for(const[k,e]of r.ants.entries()){let ex=rx+e.x,ey=ry+e.y,ent={moving:false,anim:t*.12,bob:k*20};const q=t+k*17;
          if(e.how==='band'){ey-=Math.abs(Math.sin(q*.16))*3;}if(e.how==='hop')ey-=Math.abs(Math.sin(q*.14))*5;if(e.how==='push'){ex+=Math.sin(t*.4+k)*1;ent.moving=true;}
          if(e.how==='bath'){g.fillStyle='#c83c48';g.fillRect(ex-15,ey-3,30,13);g.fillStyle='#f4e8e8';g.fillRect(ex-15,ey-5,30,3);g.fillStyle='#b8e4f4';g.fillRect(ex-13,ey-6,26,3);}
          Chars.draw(g,e.sp,ex,ey-(e.how==='bath'?3:0),e.how==='bath'?(x-cx<ex?'left':'right'):e.dir,0,{t:q,ent});
          if(e.how==='bath'){g.fillStyle='#e8f8ff';for(let n=0;n<6;n++){g.beginPath();g.arc(ex-12+n*5,ey-6+Math.sin(q*.1+n)*1.2,2.6,0,7);g.fill();}g.fillStyle='#c83c48';g.fillRect(ex-15,ey-1,30,9);g.fillStyle='#e86068';g.fillRect(ex-15,ey-1,30,2);}
          if(e.how==='read'){g.fillStyle='#8c8478';g.fillRect(ex-15,ey-11,11,12);g.fillStyle='#fffaf0';g.fillRect(ex-14,ey-10,9,10);g.fillStyle='#6c6c80';for(const u of[0,2,5,7])g.fillRect(ex-13,ey-9+u,7,1);}
          if(e.how==='lift'){const up=Math.abs(Math.sin(t*.07))*9;g.fillStyle='#e0b878';g.fillRect(ex-22,ey-12-up,44,2);for(const u of[-22,22]){g.fillStyle='#4c8c38';g.beginPath();g.arc(ex+u,ey-11-up,8,0,7);g.fill();g.fillStyle='#8ccc60';g.beginPath();g.arc(ex+u-2,ey-13-up,5,0,7);g.fill();}}
          if(e.how==='zzz'&&(q>>4)%5>1){g.fillStyle='#fff';const u=(q*.4)%16;T('z',ex+3+u*.4,ey-14-u,16,'#ffffff','left','body',g);}
          if(e.how==='band'&&(q>>3)%4===0){g.fillStyle=['#ffe080','#a0f0d0','#f8a0c0'][k];const u=q%8;g.fillRect(ex-1,ey-26-u,1,5);g.fillRect(ex-3,ey-22-u,3,2);}}
        if(r.sp===3)for(let k=0;k<4;k++){const u=((t*.9+k*24)%96)/96,a=u*u;g.save();g.translate(rx+15+a*58,ry+8+Math.min(1,a*1.15)*36-(a>.87?Math.sin((a-.87)*24)*5:0));g.rotate(a*12);g.fillStyle='#c8b8a8';g.beginPath();g.ellipse(0,0,6,4,0,0,7);g.fill();g.fillStyle='#fff8ec';g.beginPath();g.ellipse(-.6,-.8,5,3.2,0,0,7);g.fill();g.fillStyle='#3c2820';g.fillRect(2,-1,1,1);g.restore();}
        if(r.say){const mid=rx+r.w/2;if(mid>34&&mid<VW-10)say.push([r.say,mid,r.y>-190?ry+r.h+3:ry-13,r]);}}
      // the straw itself, stripes and all
      b.clearRect(0,0,VW,VH);const j0=Math.max(0,i-215),j1=Math.min(P.length-1,i+190);b.lineJoin='round';const run=(a,z,w,c)=>{b.strokeStyle=c;b.lineWidth=w;b.beginPath();for(let k=a;k<=z;k++){const q=P[k];k===a?b.moveTo(q[0]-cx,q[1]-cy):b.lineTo(q[0]-cx,q[1]-cy);}b.stroke();};
      for(let k=j0-(j0%5);k<j1;k+=5){const e=Math.min(j1,k+5),o=(k/5)%2;run(k,Math.min(j1,k+6),30,'#3c1420');run(k,e,26,o?'#d84450':'#e8d4d0');run(k,e,19,o?'#f07c80':'#fff6f0');}
      g.globalAlpha=.88;g.drawImage(tc,0,0);g.globalAlpha=1;
      // what else is in the post today
      const at=(n)=>P[clamp(n|0,0,P.length-1)],thing=(n,fn)=>{if(n<1||n>P.length-2)return;const q=at(n);g.save();g.translate(Math.round(q[0]-cx),Math.round(q[1]-cy));fn(g);g.restore();};
      for(let k=0;k<4;k++)thing(i-16-k*9-Math.sin(t*.1+k)*2,g=>{g.rotate(t*.13+k*2);g.fillStyle='#6c5c50';g.fillRect(-6,-4,12,8);g.fillStyle=k===1?'#f8d0d8':'#fffaf0';g.fillRect(-5,-3,10,6);g.fillStyle='#d84858';g.fillRect(-1,-1,2,2);});
      const lead=(G.party||[]).find(q=>q.hp>0);if(lead)thing(i-8,g=>{g.rotate(-t*.17);g.drawImage(BugArt.mini(lead.id,'left',0,{gold:lead.gold}),-8,-8);});
      // somebody coming the other way
      const n=P.length*.36-(t-150)*1.1;if(t>90)thing(n,g=>{g.save();g.scale(1,1);Chars.draw(g,'c10:leafcutter:cap',0,8,'left',0,{t,ent:{moving:true,anim:t*.2}});g.restore();g.fillStyle='#c89058';g.fillRect(-4,-13,10,8);g.fillStyle='#8c5c34';g.fillRect(0,-13,2,8);});
      thing(i,g=>{g.rotate(Math.atan2(hy,hx)+Math.PI/2+Math.sin(t*.09)*.5+(this.sp>4.6?t*.16:0));Chars.draw(g,'player',0,10,['down','right','up','left'][(t>>4)%4],1,{t});});
      g.globalAlpha=.16;g.drawImage(tc,0,0);g.globalAlpha=.6;g.strokeStyle='#ffffff';g.lineWidth=2;g.beginPath();for(let k=j0;k<j1;k++){const q=P[k],u=P[k+1],l=Math.hypot(u[0]-q[0],u[1]-q[1])||1,ax=q[0]-cx+(u[1]-q[1])/l*7,ay=q[1]-cy-(u[0]-q[0])/l*7;k===j0?g.moveTo(ax,ay):g.lineTo(ax,ay);}g.stroke();g.globalAlpha=1;
      X.save();X.imageSmoothingEnabled=false;X.drawImage(lo,0,0,GW,GH);X.restore();
      const cry=(s,px,py)=>{const w=textW(s,18)+16,q=clamp(px*2-w/2,6,GW-w-6);cutRect(q-2,py*2-2,w+4,26,'#1c1420',3);cutRect(q,py*2,w,22,'#fffdf0',3);T(s,q+w/2,py*2+17,18,'#2c2030','center');};
      for(const[s,px,py]of say)cry(s,px,clamp(py,4,VH-16));if(t>90){const q=at(n);if(q&&n>1&&Math.abs(n-i)<26)cry('MORNING.',q[0]-cx,clamp(q[1]-cy-32,4,VH-16));}},
  });
}
/** Being mailed. You come out by the palace, or by the farm, slightly dizzy. */
async function goPost(s,to,again){
  const p=World.player,m=to==='formica'?[20,13]:[28,8];s.bars(true);s.sfx('open');s.face('player','up');await s.wait(16);s.sfx('jar');s.emote('player','!',20);
  for(let i=0;i<14&&!Test.fast;i++){p.z=i*i*.32;p.vz=0;p.dir=['down','right','up','left'][i>>1&3];await s.wait(1);}s.hide('player');for(const f of World.tail||[])f.hidden=true;p.z=0;p.vz=0;s.sfx('whoosh');await s.wait(24);
  await s.fadeOut(8);const ride=Scenes.push('ch10_post',{again});await s.fadeIn(8);await ride;
  await s.warp(to,m[0],m[1],'down','none');World.banner=null;s.hide('player');for(const f of World.tail||[])f.hidden=true;s.bars(true);await s.fadeIn(14);await s.wait(16);
}
/** Out of the straw, over everybody's heads, and down. */
async function popOut(s,x,y){
  const p=World.player,x0=p.x*16,y0=p.y*16-14,n=Test.fast?1:44;s.hide('player',false);s.sfx('pop');s.burst('player','star',12);for(const f of World.tail||[])f.hidden=true;
  for(let i=1;i<=n;i++){const k=i/n;p.px=lerp(x0,x*16,k);p.py=lerp(y0,y*16,k);p.z=Math.sin(k*Math.PI)*46;p.vz=0;p.dir=['down','right','up','left'][(i>>2)&3];await s.wait(1);}
  p.z=0;p.vz=0;s.place('player',x,y,'down');World.spawnFollower();s.sfx('thud');s.shake(5,18);s.burst('player','dust',14,{c:'#d8b080'});await s.wait(40);
}
async function strawTalk(s,here){
  const text='It\'s a *drinking straw*, and it goes into the wall. The sign says *ANT MAIL. PACKAGES ONLY. ELBOWS IN.*';
  if(siege()){await s.read('*NO MAIL TODAY.* Somebody\'s still stuck in the straw. He says he\'s *fine*.');return;}
  if(!has('c10_posted')){await s.read(text);return;}
  if(G.swarm){await s.read('You look at the straw. You look at the *twenty thousand ants* behind you. No.');return;}
  if(!await s.yes(null,here==='farm'?'*ANT MAIL.* To the palace?':'*ANT MAIL.* To the farm?','Mail yourself','Not today'))return;
  const f=here==='farm';await goPost(s,f?'formica':'fungusfarm',true);await popOut(s,f?22:28,f?15:11);s.bars(false);
}
/** The first time, somebody else puts the stamp on. */
async function postScene(s){
  await s.say('farmer10','Take that to the *palace*. If anybody knows the way down to Mother, it\'s the *Ant Queen*.');
  await s.say('farmer10','It\'s a long walk back, though. East, and then north. *Or...*');await s.wait(40);
  const c=await s.choose('farmer10','Have you ever been *mailed?*',['I do the mailing','Is it safe?']);
  await s.say('farmer10',c?'It\'s *quick*.':'Then this will be very *educational*.');
  await s.fadeOut(16);s.place('player',28,8,'down');s.place('farmer10',27,8,'right');s.place('farmhand',29,8,'left');World.spawnFollower();World.cam.follow=true;World.snapCam();await s.fadeIn(16);await s.wait(30);
  await s.say('farmer10','Hold *still*.');s.sfx('stamp');C10.stamp=true;s.shake(2,8);await s.emote('player','...',30);await s.read('She sticks a *stamp* on your forehead.');
  await s.say('farmhand',['*FRAGILE?*']);await s.wait(50);await s.say('farmer10','...*Ish.*');s.sfx('stamp');
  await s.say('farmhand','I wrote *THIS SIDE UP*. Which side is up?');await s.say('farmer10','They\'ll find *out*. *Elbows in!*');
  await goPost(s,'formica');s.flag('c10_posted',true);s.save();await popOut(s,29,16);
  s.rest('formica',30,41,'up');s.face('palaceguard','down');await s.emote('guard2','!',30);await s.say('guard2','*Package.*');await s.say('palaceguard','What does it say on it?');
  await s.say('guard2','It says *THIS SIDE UP*.');await s.wait(30);await s.say('palaceguard','Is it?');await s.wait(60);await s.say('guard2','...*No.*');
  for(const d of['left','up','right','down','left','up']){s.face('player',d);s.sfx('step');await s.wait(9);}C10.stamp=false;await s.read('They turn you *right side up*. That\'s nice of them.');s.face('player','up');
  await palaceTalk(s);s.save();
}

// ═════════════ THE FUNGUS FARM ═════════════
const alive=()=>has('c10_farmed');
defObj('ch10_bed',{w:4,h:3,frames:2,fps:1,size:[72,60],art(p,o,s,f){const W=o.grey?['#7c7c88','#9a9aa4','#b4b4bc','#ccccd2','#e0e0e4']:['#b8a4b8','#d8c8d4','#efe4e8','#fbf6f4','#ffffff'],K=['#5c3c28','#7c5638','#a0744c','#c89a68'];
  p.poly([[2,34],[14,22],[58,22],[70,34],[66,56],[6,56]],K[1]);p.poly([[2,34],[14,22],[58,22],[70,34]],K[2]);p.rect(6,46,60,10,K[0]);for(let i=0;i<8;i++)p.rect(8+i*8,47,1,8,K[1]);
  for(let i=0;i<34;i++){const x=9+hash2(i,2)*54,y=24+hash2(i,3)*18,q=3+hash2(i,4)*4;p.ball(x,y,q,q*.8,W,{dither:.3});}
  if(!o.grey)for(let i=0;i<9;i++){const x=12+hash2(i,8)*48,y=20+hash2(i,9)*14-(f&&i%3===0?1:0);p.limb([[x,y+5],[x,y]],1,1,W);p.ball(x,y-1,3,2.4,[['#c84868','#e87890','#f8a8b8'],['#d89030','#f0b850','#fce090'],['#4c9c8c','#74c8b4','#b0ecd8']][i%3]);}
  else for(let i=0;i<5;i++){const x=14+hash2(i,8)*44,y=24+hash2(i,9)*10;p.limb([[x,y+4],[x+2,y],[x+5,y+2]],1,1,W);}
  p.outline();c10Shade(p,36,56,32,3);}});
/** Army dinner: a thimble over a match. It has been simmering for eleven days. */
defObj('ch10_stew',{w:2,h:1,label:'Sniff',frames:3,fps:4,size:[44,48],light:{x:16,y:-10,r:46,c:'#ffb050',flicker:true},art(p,o,s,f){const m=ramp('#a8b4c8'),b=['#6c4024','#a06838','#d09858'];
  for(const[a,q]of[[-9,1],[9,-1],[-3,1],[4,-1]])p.limb([[22+a,44],[22+a*.2,37]],1.6,1.4,b);const w=[0,2,-2][f];p.poly([[14,42],[17+w*.4,30],[22+w,25-f],[27+w*.4,31],[30,42]],'#f07028');p.poly([[17,42],[20,34],[22+w*.6,30],[25,35],[27,42]],'#fcd050');
  c10Tube(p,[[11,14],[13,33]],[[33,14],[31,33]],m);for(let y=18;y<31;y+=3)for(let x=14;x<31;x+=3)p.set(x+(y&1),y,m[1]);p.rect(12,31,20,2,m[1]);p.ell(22,14,12,4.4,m[4]);p.ell(22,14,10,3.2,'#8c5428');p.ell(20+w*.5,13.4,3,1.2,'#d8a058');p.ell(27,14.6,2,1,'#e8c078');
  for(const x of[4,40]){p.rect(x-1,16,2,27,b[1]);p.rect(x-1,16,1,27,b[2]);}p.rect(3,17,38,2,b[2]);p.rect(3,18,38,1,b[0]);p.line(27,14,35,3,b[2],1.4);
  for(let i=0;i<3;i++)p.ell(17+i*5+[0,1,-1][(f+i)%3],8-i*2-((f*2+i*3)%5),2.6-i*.4,1.8,'#fff8ec70');p.outline();c10Shade(p,22,45,17,2.4);}});
/** Somebody up there has got one cold hand. */
defObj('ch10_mitten',{w:7,h:3,label:'Look',size:[124,74],art(p){const R=['#7c2030','#b83444','#dc5458','#f08478'],B=['#8c7c6c','#c8b8a4','#ece0cc','#fffaf0'];
  p.gpoly([[34,20],[70,8],[98,12],[114,28],[116,46],[102,62],[70,68],[34,62]],R,{from:[50,6],to:[84,72],dither:.5});p.ball(98,38,22,24,R,{dither:.4});p.limb([[58,22],[70,8],[84,3]],10,8,R);
  for(let y=6;y<68;y+=4)for(let x=36+(y%8?0:3);x<114;x+=6)if(p.get(x,y)>>>24){p.line(x,y,x+2,y+2,R[1]);p.line(x+2,y+2,x+4,y,R[1]);}
  for(const[x,y]of[[62,38],[84,38]]){for(let i=-6;i<=6;i++){p.set(x+i,y,B[3]);p.set(x,y+i,B[3]);if(Math.abs(i)<5){p.set(x+i,y+i,B[2]);p.set(x+i,y-i,B[2]);}}}
  p.gpoly([[8,16],[36,18],[38,64],[8,66]],B,{from:[12,14],to:[34,70],dither:.4});for(let y=20;y<64;y+=5)p.line(9,y,36,y+1,B[1]);for(let y=18;y<62;y+=7){p.ell(6,y,3.4,3.2,B[2]);}p.ell(16,42,9,22,'#3c1c2c');p.ell(18,42,7,18,'#241020');
  p.rect(21,24,13,8,'#fffdf4');p.rect(23,26,2,4,'#3c4c8c');p.rect(27,26,1,4,'#3c4c8c');p.rect(30,26,2,4,'#3c4c8c');c10Moss(p,62,64,34);c10Moss(p,10,64,20);p.outline();c10Shade(p,64,69,54,4);}});
/** The oldest garden in the city. It is as big as a house and it is slightly warm. */
defObj('ch10_oldone',{w:9,h:4,label:'Lean on it',frames:2,fps:1,size:[168,152],light:[{x:72,y:-34,r:60,c:'#ffd0a0'},{x:36,y:-78,r:30,c:'#ffd890'},{x:106,y:-84,r:32,c:'#ffb8c8'},{x:72,y:-118,r:34,c:'#fff0d8'}],art(p,o,s,f){const W=['#8c7494','#bca6be','#dccede','#f4ecf2','#ffffff'],D=ramp('#8a5c3c'),C=[['#a83c58','#e07088','#fcb0bc'],['#b87420','#f0b048','#fce4a0'],['#3c8478','#6cc4ac','#c0f0dc']];
  p.gpoly([[6,128],[162,128],[156,148],[12,148]],D,{from:[84,120],to:[84,152]});p.rect(6,127,156,3,D[3]);for(let i=0;i<13;i++)p.rect(14+i*11,132,1,14,D[1]);
  const L=[];for(let i=0;i<150;i++){const v=hash2(i,11),y=16+v*112,k=Math.sqrt(1-Math.pow(1-v,2))*70+4,x=84+(hash2(i,12)*2-1)*k;L.push([x,y,7+hash2(i,13)*8]);}L.sort((a,b)=>a[1]-b[1]);
  p.ell(84,84,68,52,W[1]);for(const[x,y,q]of L)p.ball(x,y,q,q*.84,W,{dither:.35});
  // caves, with somebody in
  for(const[x,y,a,b]of[[84,112,17,15],[46,70,9,8],[118,64,10,9],[84,36,8,7],[138,104,7,6],[30,106,7,6]]){p.ell(x,y+1,a+2,b+2,W[1]);p.ell(x,y,a,b,'#5c2c30');p.ell(x,y+2,a-2,b-2,'#a8583c');p.ell(x,y+b*.45,a*.62,b*.5,'#f0a858');p.ell(x,y+b*.6,a*.4,b*.3,'#ffe0a0');}
  // ladders made of splinters
  for(const[x,y,b]of[[60,78,112],[106,72,102],[70,42,66]]){p.rect(x,y,2,b-y,D[3]);p.rect(x+8,y,2,b-y,D[2]);for(let q=y+3;q<b;q+=5)p.rect(x+1,q,8,1,D[4]||D[3]);}
  // what it grows for them, in bunches
  for(let i=0;i<22;i++){const a=hash2(i,21)*Math.PI,x=84-Math.cos(a)*(60+hash2(i,22)*9),y=122-Math.sin(a)*(98+hash2(i,23)*8),c=C[i%3],u=f&&i%3===0?1:0;for(const[e,g]of[[-4,1],[3,2],[0,-3]]){p.line(x+e*.5,y+6,x+e,y+g-u,W[1]);p.ball(x+e,y+g-u,3.1,2.8,c);}}
  for(const[x,y]of[[20,92],[148,88],[66,22],[104,28]])for(let i=0;i<5;i++)p.ball(x+(i%3)*5-5,y+(i>>1)*4-(f?1:0),3,2.7,C[(x+i)%3|0]);
  // a counter, because it's an anthill
  p.rect(62,128,44,11,'#fff6e0');p.rect(62,128,44,1,'#ffffff');p.rect(62,138,44,1,'#b89c78');for(let i=0;i<8;i++)p.rect(66+i*5,132,3,4,i?'#8c3040':'#8c3040');p.outline();c10Shade(p,84,148,74,4);}});
/** It's to keep the flies off. It has not kept the flies off. */
defObj('ch10_scarefly',{w:2,h:1,label:'Look',frames:2,fps:1.6,size:[52,66],art(p,o,s,f){const b=['#7c5030','#b88450','#e8c088'],R=ramp('#4c78b8');p.rect(24,22,4,42,b[1]);p.rect(24,22,1,42,b[2]);p.rect(6,29,40,4,b[1]);p.rect(6,29,40,1,b[2]);p.ball(4,31,3.4,3.4,ramp('#c83c30'));
  p.gpoly([[13,28],[39,28],[36,52],[32,49],[28,54],[23,49],[19,53],[15,50]],R,{from:[14,26],to:[38,56]});for(const[x,y]of[[20,36],[31,42],[24,45]])p.rect(x,y,3,3,R[4]||R[3]);p.ball(26,18,9,8.4,['#c89468','#e8c090','#fce0b8']);p.rect(21,16,3,3,'#2c2030');p.rect(29,16,3,3,'#2c2030');p.curve(21,22,26,25,31,21,'#8c3c3c');
  p.ell(26,11,12,3,'#7c5430');p.ball(26,7,8,5,ramp('#8a5c34'));p.rect(25,0,2,4,'#6c4424');
  for(const[x,y,d]of[[42,24-f,1],[9,22+f,-1],[36,3+f*2,1]]){p.ell(x,y,3,2.4,'#30303c');p.set(x+d*2,y-1,'#d84848');p.ell(x-d*1,y-3-(f?0:1),2.4,1.6,'#d8f0f8c0');}p.outline();c10Shade(p,26,63,9,2);}});
defMap('fungusfarm',{
  name:'FUNGUS FARM',theme:'ch10_city',music:'formica',bg:'ant',light:'#a094ac',start:[37,17],startDir:'left',gates:{door:[37,17]},rows:C10ROWS.fungusfarm,
  quietZone:(x,y)=>x<(alive()?7:16)?1:0,drawUnder:rockLights,drawOver:leafOver,
  objects:[
    ...[5,10,20,24].flatMap(y=>[5,10,18,22].filter(x=>x<17||y>16).map(x=>['ch10_bed',x,y,{grey:x<7||undefined,if:()=>x<7||x>16||alive()}])),
    ['ch10_oldone',17,9,{id:'oldone',talk:s=>oldOne(s)}],['ch10_scarefly',31,28,{text:['A *scare-fly*. It\'s a match in a doll\'s sweater.','The flies aren\'t scared of it. They bring it *lunch*.']}],
    ...[5,10,20,24].map(y=>['ch10_bed',10,y,{grey:true,if:()=>!alive()}]),
    ['ch10_bed',30,21,{}],['ant_house',30,8,{text:'*FARMER MULCH.* The door knocker is a mushroom. It says *"Ow"*.'}],['leaf_pile',29,13,{}],['leaf_pile',30,13,{}],['leaf_pile',31,14,{}],
    ['ant_lamp',25,15,{}],['ant_lamp',30,19,{}],['ant_lamp',17,15,{}],['ant_lamp',33,14,{}],['ant_lamp',25,28,{}],['ant_sign',34,14,{text:['*FUNGUS FARM.* Fifty million years old. Please don\'t *poke* it.','Days since last accident: *nine*. (It was four. Then somebody made it nine to be nice.)']}],
    ['ch10_straw',27,7,{id:'post10',talk:s=>strawTalk(s,'farm')}],['glowshroom',30,6,{}],['glowshroom',36,24,{}],['ch10_antchair',3,20,{if:()=>false}],
    ['pickup',28,29,{item:{id:'honey',n:2,flag:'it_ff1'},if:'!it_ff1'}],['pickup',4,14,{item:{id:'nectar',n:1,flag:'it_ff2'},if:()=>alive()&&!has('it_ff2')}],
  ],
  npcs:[
    {id:'farmer10',sprite:'c10:leafcutter:hard',x:27,y:17,dir:'right',noturn:true,talk:s=>farmerTalk(s)},
    {id:'farmhand',sprite:'c10:leafcutter:bonnet',x:26,y:14,dir:'left',talk:s=>handTalk(s)},
    {id:'pickerA',sprite:'c10:leafcutter:hard',name:'MUSHROOM PICKER',x:23,y:18,dir:'up',noturn:true,talk:s=>s.say('pickerA',L(['Everyone thinks we eat *leaves*. We don\'t. We feed the leaves to the *mushrooms*.','And then the mushrooms feed *us*. It\'s a very good deal.'],'I\'m supposed to defend the farm. With a *garden shovel*.','Try a mushroom! It tastes like *something* again!','We grew one in the shape of your *hat*. On purpose. It took forever.'))},
    {id:'pickerB',sprite:'c10:leafcutter',name:'ANT LYING DOWN',x:15,y:18,dir:'left',noturn:true,if:()=>!alive(),talk:s=>s.say('pickerB',['I went in there to get a *bucket*.','I forgot what buckets are *for*.'])},
    {id:'pickerC',sprite:'c10:leafcutter:hard',name:'ANT WITH A BUCKET',x:15,y:18,dir:'left',if:alive,talk:s=>s.say('pickerC','*Buckets!* You put things IN them! I could *kiss* you!')},
  ],
  exits:[{x:39,y:15,w:1,h:5,to:'formica',at:'farm',fixed:true,dir:'right'}],
  triggers:[{x:6,y:16,w:3,h:3,if:()=>Q('c10_farm'),run:s=>greyScene(s)},{x:13,y:16,w:2,h:3,if:()=>!R('c10_farm')&&!alive(),run:async s=>{await s.say('farmer10','Don\'t go in there, hon! It isn\'t safe. Bring me that *leaf* first.');await s.walk('player','r2');}}],
  wild:{n:4,terrain:'any',list:[['springtail',41,43,9],['termite',41,43,6],['aphid',41,43,4]],if:()=>R('c10_palace')},
  onEnter:async s=>{if(!has('c10_sawfarm')){s.flag('c10_sawfarm',true);await s.pan(22,10,70);await s.wait(50);await s.pan(8,16,120);await s.wait(70);await s.camBack(70);}},
});
async function oldOne(s){
  await s.read(['*THE OLD ONE.* Every garden in Formica grew from a piece of this one.','It was planted fifty million years ago, by an ant who carried a piece of the last one in her *cheek*.']);
  if(Q('c10_farm')||Q('c10_carry')){await s.read('It\'s warm. If you put your ear on it, you can hear it *not saying anything*.');return;}
  await s.hum(60);await s.read('You lean on it. It leans *back*.');
}
async function farmerTalk(s){
  if(Q('c10_carry')){
    s.bars(true);await s.say('farmer10',['Is that the four o\'clock leaf? It\'s *4:10*.','...You carried it with your *arms?* You funny thing. Put it on the pile.']);
    s.flag('c10_leaf',false);s.sfx('rustle');s.burst([30,13],'leaf',18);await s.wait(30);
    await s.say('farmer10','We\'ve kept this garden going for fifty million years. My mom had it. *Her* mom had it. And that\'s only since *Christmas*.');
    await s.pan(8,17,100);await s.wait(60);await s.say('farmer10',['Then last week it started turning *gray*, from the *west* end. That end, over there.','We feed it, and it doesn\'t eat. We *sing* to it, and we forget the words halfway.']);await s.camBack(50);
    await s.say('farmhand',['I went in to look. When I came out, I couldn\'t remember my favorite *leaf*.','Here. Eat a piece from the *good* end, before you go.']);s.heal();s.sfx('heal');s.burst('player','heart',8);await s.wait(16);
    const c=await s.choose('farmer10','You\'re not from here. Maybe it won\'t *know* you.',['I\'ll go look','What is it?']);
    await s.say('farmer10',c?'It\'s a place where something *isn\'t*. That\'s the best I can explain it.':'Pick something you *like*. Think about it the whole way.');await s.say('farmer10','Walk straight *west* along this row, right to the end. If you notice you\'re sitting down, *get up*.');
    s.bars(false);s.rest('fungusfarm',26,17,'left');s.quest('c10_farm');s.save();return;}
  if(Q('c10_farm')){await s.say('farmer10','Straight *west* along this row, right to the gray end. If you notice you\'re sitting down, *get up*.');return;}
  await s.say('farmer10',!R('c10_carry')?'Watch your step. Those are the mushroom beds.':L([Q('c10_palace')?'Take your time card to the *palace*. Back east on the highway, then north.':'Look at that. *Pink*. I forgot it could be pink.','We only fixed the edge. The far end is still gray, and it goes *down*. Somebody has to talk to whoever is *at the bottom*.'],['I heard you held the bridge. They would have eaten *all* of this. Fifty million years, on *toast*.'],['Twenty thousand new mouths, and forty thousand new *hands*. No. Wait. A hundred and twenty thousand new *hands*.'],['It\'s come back *all the way down*. It\'s so happy it\'s got *flowers*. It\'s a *fungus*. It doesn\'t DO flowers.']));
}
async function handTalk(s){
  if(has('beat_hand')){await s.say('farmhand',L('It\'s *oak!* My favorite leaf is *oak!* I remembered it in the bathtub.','I wasn\'t scared of the army. I was scared of the *noise*.','*Oak!* I wrote it on my *arm*, so I can\'t forget again.','I had a *sycamore* yesterday. I felt like I was cheating.'));return;}
  if(!alive()){await s.say('farmhand','You can have my springtails if you like. They won\'t hop. They just *look* at you.');return;}
  await s.say('farmhand','My springtails are *hopping!* All of them! They want to show you!');if(!await s.yes('farmhand','They REALLY want to show you.','Show me','Later'))return;
  await s.battle({name:'FARMHAND',sprite:'bug:leafcutter',who:'farmhand',team:[['springtail',43],['springtail',43],['leafcutter',44]],bg:'ant',money:760,intro:'HOP! HOP! HOP!',lose:'They *hopped!* Did you see them hop?'});
  s.flag('beat_hand',true);await s.give('jelly',2);
}
async function greyScene(s){
  s.bars(true);s.quiet(true);await s.wait(40);await s.read('It\'s quiet here. It\'s *very* quiet.');await s.wait(40);
  await s.read(['You came in here to...','You came in here. You don\'t remember *why*.']);await s.wait(60);
  const c=await s.choose(null,'Sit down for a while?',['Sit down','Think of something you like']);
  if(c===0){s.sfx('thud');await s.wait(90);await s.read('It\'s comfortable. That\'s the *worst* thing about it.');await s.wait(40);s.sfx('squeak');await s.read('Something in your bag bites you on the *thumb*.');s.shake(3,12);await s.emote('player','!',30);}
  else{await s.read('You think of a jar, and a flashlight, and somebody *laughing*.');s.sfx('chime');await s.wait(30);}
  await s.read('Something at the end of the row lifts its head. It has no face. It looks at you *anyway*.');s.bars(false);
  await s.battle({name:'THE QUIET',sprite:'bug:quietmite',team:[['quietmite',43],['quietmite',43],['nullmoth',45]],bg:'quiet',music:'quiet',money:0,boss:true,intro:'...',lose:'....'});
  s.flag('c10_farmed',true);s.flag('c10_leafdone',true);World.refresh();await s.bloom();World.quietTo=0;s.mapMusic();s.quest('c10_palace');
  await s.wait(40);await s.pan(12,17,40);await s.wait(40);await s.camBack(20);
  await s.walk('farmer10',[11,17],{speed:7});s.face('farmer10','player');s.face('player','farmer10');await s.say('farmer10',['It\'s *eating!* Look at the mushrooms! They\'ve got *crumbs* on them!']);
  await s.wait(20);await s.pan(3,17,50);await s.wait(50);await s.camBack(30);await s.say('farmer10',['...But not the far end.','This isn\'t a lot of little mushrooms, you know. It\'s *one* big one. We call her *Mother*. She goes all the way down.','And she\'s *tired*. You can\'t fix her from up here. Somebody has to go *down*.']);
  await s.say('farmer10','Here. Your time card. I put you down for *overtime*.');s.sfx('stamp');await s.show('gift_timecard','You got a signed *time card*. Under "work done" it says: *all of it*.');
  await postScene(s);
}

// ═════════════ THE LEAFCUTTER OFFICE ═════════════
// Counters you can see an ant over: a ruler on two buttons, a domino, a lolly stick.
const c10Counter=(id,w,top,front)=>defObj(id,{w,h:1,label:'Look',size:[w*16+8,30],art(p,o){const W=w*16;p.rect(4,16,W,6,front[1]);p.rect(4,22,W,1,front[0]);p.rect(4,10,W,7,front[2]);p.rect(4,10,W,1,front[3]);top(p,4,10,W);p.outline();c10Shade(p,W/2+4,27,W/2,2);}});
c10Counter('ch10_ruler',8,(p,x,y,W)=>{for(let i=0;i<W;i+=4)p.rect(x+i+1,y,1,i%20===0?5:i%8===0?3:2,'#6c4418');for(let i=1;i<7;i++){p.rect(x+i*20-2,y+4,2,2,'#6c4418');}for(const e of[10,W-20]){p.ell(x+e+5,25,8,4,'#2c5c8c');p.ell(x+e+5,24,7,3,'#5c9cd0');p.set(x+e+3,24,'#1c3c60');p.set(x+e+7,24,'#1c3c60');}},['#7c5018','#c08830','#ecc060','#fce8a0']);
c10Counter('ch10_domino',3,(p,x,y,W)=>{const d=(a,b)=>p.ell(x+a,y+b,1.3,1,'#201c2c');p.rect(x+W/2-1,y,1,7,'#8c8c9c');d(5,2);d(12,4);d(19,5.5);d(5,5.5);d(19,2);d(29,2);d(42,5.5);},['#6c6c80','#a8a8b8','#f4f0e4','#ffffff']);
c10Counter('ch10_lolly',7,(p,x,y,W)=>{p.rect(x,y,3,7,'#e8c890');p.rect(x+W-3,y,3,7,'#e8c890');for(let i=0;i<22;i++)p.rect(x+8+i*4+(i%3),y+3,i%5?2:0,1,'#b08048');p.rect(x+22,y+5,40,1,'#dcb878');p.rect(x+W-30,y,24,3,'#e0507890');},['#8c6030','#c89858','#f0d4a0','#fff0d0']);
const inn=(id,name,theme,o)=>{const r=C10ROWS[id],w=r[0].length,h=r.length;defMap(id,Object.assign({name,theme,bg:'ant',start:[w>>1,h-2],startDir:'up',gates:{door:[w>>1,h-2]},rows:r,nofollow:false},o));};
inn('antoffice','LEAFCUTTER OFFICE','ch10_office',{music:()=>siege()?'armyants':'formica',light:'#b8a4a0',
  objects:[['ch10_amber',16,3,{id:'amber',talk:s=>amberTalk(s)}],
    ...[1,2,3,4,5,6].map(x=>['filing_cabinet',x,2,{text:x===3?'*FORMS FOR WHICH THERE IS NO FORM.* It\'s full.':'*L.* For *leaves*. The next one is also *L*. For *leaves, other*.'}]),['filing_cabinet',14,2,{}],['filing_cabinet',20,2,{}],['filing_cabinet',20,3,{}],
    ['ch10_ruler',7,7,{text:'The counter\'s a *ruler*. It goes up to twelve. That\'s as far as anybody here has *walked*.'}],['ch10_scrumpled',5,3,{text:'A *draft*.'}],['ch10_stamp',18,1,{z:3,text:'EMPLOYEE OF THE MONTH. It\'s *all* of them. It\'s a very wide photograph.'}],['desk',2,6,{}],['desk',2,10,{}],['desk',17,10,{}],['desk',17,7,{}],['ant_lamp',1,8,{}],['ant_lamp',20,8,{}],['ant_lamp',9,2,{}],['ant_lamp',12,2,{}],['queue_rope',8,10,{}],['queue_rope',13,10,{}],['queue_rope',8,12,{}],['queue_rope',13,12,{}],['clock_wall',10,1,{}],['leaf_pile',19,12,{}],['leaf_pile',20,11,{}],['pickup',1,13,{item:{id:'coffee',n:1,flag:'it_ao1'},if:'!it_ao1'}]],
  npcs:[{id:'clerk10',sprite:'c10:leafcutter:visor',x:11,y:6,dir:'down',noturn:true,talk:s=>workTalk(s)},{id:'clerkb',sprite:'c10:leafcutter:visor',x:8,y:6,dir:'down',noturn:true,talk:s=>s.say('clerkb',L('I\'m Twenty-*eight*. You want Twenty-seven, one desk over. We\'re *nothing* alike.','I filed the army under *V*. For *visitors*.',['Twenty thousand change-of-address forms. In *handwriting*.','I\'ve never been so happy.'],'Twenty-seven is on vacation. I\'m being *both* of us.'))},
    {id:'cl3',sprite:'c10:leafcutter',name:'JUNIOR CLERK',x:4,y:7,dir:'up',noturn:true,talk:s=>s.say('cl3',L('I sharpen the *pencil*. We only have one. It takes *nine days* to walk to the other end.','If the army gets in, I\'m supposed to *eat the files*. I already started. Just in case.','I did a *signature* today! It\'s a wiggly line, and then you look *confident*.','I got promoted! I sharpen *two* pencils!'))},
    {id:'cl4',sprite:'c10:leafcutter:bowler',name:'MAN FROM UPSTAIRS',x:18,y:9,dir:'left',noturn:true,talk:s=>s.say('cl4',L('We cut our paperwork in *half*. Now there are twice as many pieces.','Who gave that army *permission* to attack?','I hear you *didn\'t fill out a form* for winning.','They named a form after you. It\'s the one you fill out when you\'re *late*.'))}],
  exits:[{x:11,y:14,to:'formica',at:'office',dir:'down'}]});
async function workTalk(s){
  if(!Q('c10_work')){
    if(!R('c10_work')){await s.say('clerk10','Have you talked to the *Gate Sergeant?* Go talk to the Gate Sergeant.');return;}
    await s.say('clerk10',Q('c10_carry')?['That leaf goes to the *Fungus Farm*. Go up to Highway One, and take it *west* to the very end.','Keep right. If the traffic carries you along, *let it*.']:L('Your forms are in the system. We don\'t know *where* in the system.','If an army attacks, please *stay in line*.',['You\'ve got the crest! *Great*. Could you sign for it?','And here. And here. And *here*.'],'Form *Two Hundred!* "Application to Come Back!" You\'re the first one to need it. We printed it *years* ago.'));return;}
  s.bars(true);await s.say('clerk10',['A new worker! Wonderful. Here\'s *Form One*.','It\'s the *application for Form Two*.']);
  let c=await s.choose('clerk10','Number of legs?',['Two','Six','It varies']);await s.say('clerk10',['Two. *Just* two. And you don\'t... fall over?','You *drew some on*. That\'s fine. I like the effort.','It *varies*. I\'ll put *"see bag"*.'][c]);
  c=await s.choose('clerk10','Do you agree to be asked this question?',['Yes','No']);await s.say('clerk10',c?'That\'s *not one of the answers*. I checked "yes" for you.':'Good, because I\'d *already asked*.');
  s.sfx('stamp');s.shake(2,6);await s.wait(16);
  await s.pan(17,4,50);await s.wait(20);await s.say('clerk10',['We\'re very proud of our forms. That one is the *first*. A stranger left a card, and one of us *filled it out*.','That was ninety-nine million years ago. We\'re the only ones who ever *answered*.']);await s.camBack(30);
  await s.say('clerk10','Okay! *Hat.*');await s.gear('hat','antcap',true);
  await s.say('clerk10','*Leaf.*');s.flag('c10_leaf',true);s.sfx('rustle');s.burst('player','leaf',14);await s.wait(30);await s.show('gift_leaf','You got a *leaf*. It\'s about the size of a *garage door*. You\'re holding it over your head, like everybody else.');
  await s.say('clerk10',['That leaf is due at the *Fungus Farm* at four o\'clock.','Go up to Highway One, and take it *west*, all the way to the end. Keep right!']);await s.say('clerkb','It\'s *4:05*.');
  s.bars(false);s.quest('c10_carry');s.save();
}
async function amberTalk(s){
  await s.read(['A lump of amber. Inside, there\'s an ant with a *pen*, and a card.','*SORRY WE MISSED YOU.* You were: *NOT INVENTED YET*. And the ant wrote, very neatly:']);
  await s.read('*"Dear Sir. You did not miss us. We were home. We are ALWAYS home. Yours, We."*');
  if(!has('c10_slip')){s.flag('c10_slip',true);await s.wait(30);await s.read('Nobody ever came to pick it up.');await s.say('clerk10','Take a *copy*. We have nine hundred.');await s.give('slip',1,{desc:false,text:'You got a "SORRY WE MISSED YOU" that somebody *answered*!'});}
}

// ═════════════ THE HONEYPOT ═════════════
defObj('ch10_pot',{w:1,h:1,label:'Look',frames:2,fps:.7,size:[26,44],oy:-8,light:{x:8,y:-22,r:22,c:'#ffb840'},art(p,o,s,f){const H9=['#a85c10','#d88c20','#f8b838','#fcdc70','#fff4c0'],A=['#5c1c14','#8c3020','#b84c30','#dc7448'];p.rect(12,0,1,5,'#5c3420');for(const e of[-1,1]){p.line(13,8,13+e*5,3,A[0]);p.line(13,10,13+e*6,6,A[0]);}p.ball(13,8,3.4,3,A);p.set(12,8,'#fff');p.set(15,8,'#fff');p.ball(13,13,2.4,2,A);p.ball(13,26,10.5,11.5+(f?.4:0),H9,{spec:true});p.curve(5,22,13,26,21,22,H9[1]);p.curve(4,29,13,33,22,29,H9[1]);p.outline();}});
inn('aphidbar','THE HONEYPOT','ch10_office',{music:()=>siege()?'armyants':'formica',light:'#a89098',
  objects:[...[2,4,6,8].map((x,i)=>['ch10_pot',x,3,{text:['She\'s a *honeypot ant*. She hangs from the ceiling, and she\'s *full of honey*. It\'s a real job.','"Don\'t tickle me," says the honeypot ant. "I\'m the *house special*."','This one is asleep. She\'s snoring *bubbles*.','"I used to be a *dancer*," says the honeypot ant.'][i]}]),
    ['ch10_lolly',1,5,{text:['The counter is a *popsicle stick*. There\'s a joke on it: *"What do you call a fly with no wings?"*','There\'s a glass on top of the answer. "A *walk*," says everybody, without looking up.']}],['shelf_jars',10,2,{}],['shelf_jars',12,2,{}],['fireplace',15,2,{}],['cafe_table',11,7,{}],['cafe_table',15,7,{}],['cafe_table',3,8,{}],['ch10_antchair',14,10,{if:()=>false}],['barrel',17,11,{}],['barrel',16,11,{}],['ant_lamp',9,3,{}],['ant_lamp',1,7,{}],['poster_bug',14,1,{text:'*DARTS NIGHT.* Please bring your own *thorn*.'}],['pickup',2,11,{item:{id:'nectar',n:1,flag:'it_ab1'},if:'!it_ab1'}]],
  npcs:[{id:'honeydew',sprite:'c10:weaver:bonnet',x:4,y:4,dir:'down',noturn:true,talk:s=>barTalk(s)},
    {id:'reg1',sprite:'c10:scarab',name:'REGULAR',x:13,y:9,dir:'up',noturn:true,talk:s=>s.say('reg1',L('I come here for the *atmosphere*. It\'s mostly *carbon dioxide*.','I\'m not leaving. If they want me they can buy me a *drink*.','They came in. They *all* came in. They only wanted a cookie.','So you\'re really a *giant*. Do you ever bump your head on the *sky?* No? Just asking.'))},
    {id:'reg2',sprite:'c10:millipede',name:'OLD MAN HUNDRED',x:17,y:9,dir:'left',noturn:true,talk:s=>s.say('reg2',L(['I went down the *Deep Stair* once, on a dare. Forty years ago.','I didn\'t see anything. But something down there *knew my name*. It said it very *kindly*.'],'My grandpa beat an army once. He just *walked past them*. It took so long, they gave up.','She said my name again last night. Through the *floor*. I said hello back.','I went down and *thanked* her. You can do that now. There\'s a *handrail*.'))},
    {id:'reg3',sprite:'c10:pillbug:cap',name:'PILLBUG IN A CAP',x:6,y:9,dir:'left',noturn:true,talk:s=>s.say('reg3',L(['They let me in here, and I\'m *technically* a shrimp. Nobody ever *mentions* it.','Well. *I* mention it.'],'They asked for volunteers. I rolled up. In a *supportive* way.','You\'ve got one of us in your bag. I heard about the choir. He has a beautiful *voice*.','King of the... no. *No.* A PILLBUG? One of US? I have to sit down. I have to sit down on *all fourteen legs*.'))}],
  exits:[{x:9,y:12,to:'formica',at:'bar',dir:'down'}]});
async function barTalk(s){
  await s.say('honeydew',siege()?'There are twenty thousand of them at the *BRIDGE!* What are you doing in *here?*':L('Come in, come in! You look like something the *bird* dragged in.','You held the *bridge!* Everything\'s on the house! Except the *bill*.','Here\'s our hero! The Queen said *yes!*','It\'s my favorite giant! Watch your head... *no*, you\'re small today. Never mind.'));
  const c=await s.choose('honeydew','What can I get you?',['A rest and a drink','Food to go','Just looking']);
  if(c===0){await s.fadeOut(16);s.heal();await s.wait(30);await s.fadeIn(16);s.rest('formica',18,42,'down');await s.read('You sit down and have a thimble of honeydew. Everybody feels *much* better.');await s.say('honeydew',has('c10_beer')?'See you tomorrow, hon.':'It comes out of an *aphid*. I tell people *after*.');s.flag('c10_beer',true);s.save();}
  else if(c===1)await s.shop(['picnic','honey','jelly','nectar','berry','coffee','sugarwater','leafwrap'].filter(i=>ITEMS[i]),{title:'THE HONEYPOT',keeper:'weaver'});
}

// ═════════════ THE BIG SHOE ═════════════
defObj('ch10_eyelet',{w:2,h:1,label:'Look',frames:1,size:[40,44],oy:2,light:{x:16,y:-14,r:44,c:'#fff0c0',a:.8},art(p,o){const M=['#545c70','#8890a4','#b8c0d0','#e4e8f0','#ffffff'],L=['#a8a094','#d0c8b8','#efe8da','#ffffff'];
  p.ball(20,22,15,15,M,{spec:true});p.ell(20,22,10.5,10.5,'#7cc4f0');p.ell(17,19,4,2,'#ffffff');p.ell(24,25,5,2,'#c8ecfc');for(let i=0;i<4;i++)p.line(12+i*4,32-(i%2),13+i*4,26+(i%3),'#4c9c40');
  if(o.lace){p.limb([[20,20],[23,8],[o.lace>0?39:1,0]],3,3,L);for(let i=0;i<4;i++)p.line(21+i*2*(o.lace>0?1:-1),15-i*4,24+i*2*(o.lace>0?1:-1),14-i*4,L[1]);}p.outline();}});
/** The insole: ten-year-old marker, right to the walls */
const insoleArt=()=>{const n=(G.name||'').toUpperCase().slice(0,9);if(C10.ins&&C10.insN===n)return C10.ins;const c='#4c68b0',d='#7890c8';
  const k=makeCanvas(210,84),g=k.getContext('2d');const put=(t,x,y,z,col,r)=>{g.save();g.translate(x,y);g.transform(1,r,0,1,0,0);let q=z;while(q>12){T(t,0,0,q,col,'left','bold',g);if(g.measureText(t).width<=196)break;g.clearRect(-4,-60,300,70);q-=2;}g.restore();};
  put(n+"'S SHOE",4,30,36,c,-.05);put('IF FOUND',26,48,24,d,-.03);put('RETURN TO '+n,8,70,24,c,.02);const im=g.getImageData(0,0,210,84);for(let i=3;i<im.data.length;i+=4)im.data[i]=im.data[i]>110?255:0;g.putImageData(im,0,0);C10.ins=k;C10.insN=n;return k;};
inn('shoehouse','THE BIG SHOE','ch10_shoe',{music:'small',
  drawUnder(g){g.globalAlpha=.75;g.drawImage(insoleArt(),88,112);g.globalAlpha=1;},
  objects:[['ch10_eyelet',2,1,{lace:1,text:'An *eyelet*. You can see the sky, and one enormous daisy.'}],['ch10_eyelet',13,1,{lace:-1}],['ch10_reel',3,5,{text:'A spool of thread, set for *one*. There\'s a second chair, *turned to face the window*.'}],['ch10_thimble',6,5,{text:'A thimble of cold tea.'}],['stool',4,6,{}],['stool',2,5,{dir:'right'}],['bed',16,3,{}],['shelf_books',11,2,{text:'Three books. *WALKING FOR FUN. MY LIFE IN LACES. FEET OF THE WORLD.*'}],['stove_wood',6,2,{}],['boots_pile',9,3,{text:'Eleven boots. *None of them match.* They\'ve all been polished.'}],['boots_pile',10,4,{text:'A doll\'s flip-flop. There\'s a *candle* in it.'}],['ch10_stamp',8,1,{z:3,text:'A postage stamp, in a frame. There\'s a *king* on it. Somebody drew glasses on him.'}],['ch10_match',1,3,{}],['ch10_match',17,6,{}],
    ['pickup',17,10,{item:{id:'silknet',n:2,flag:'it_sh1'},if:'!it_sh1'}]],
  npcs:[{id:'tenpenny',sprite:'c10:jumper:top',x:9,y:6,dir:'down',noturn:true,talk:s=>shoeTalk(s)}],
  exits:[{x:9,y:12,to:'undergrass',at:'shoe',dir:'down'}],
  triggers:[{x:6,y:7,w:12,h:4,if:()=>has('c10_tenpenny')&&!has('c10_insole'),run:s=>insoleTalk(s)}]});
async function insoleTalk(s){await s.read(['There\'s writing on the floor, in *marker*. The letters are as tall as you are. You have to walk along them to read it.','*"{name}\'s SHOE. IF FOUND, RETURN TO {name}."*']);if(!has('c10_insole')){s.flag('c10_insole',true);await s.wait(50);await s.read('Then, in somebody else\'s writing, squeezed in by the heel: *"or to JESSE, next door".*');}}
async function shoeTalk(s){
  if(!R('c10_shoe')){await s.say('tenpenny','It\'s not for *sale!* I don\'t care what you heard.');return;}
  if(has('c10_tenpenny')){await s.say('tenpenny',L([Q('c10_gnome')?'The *boot* went to the *gnome*. He\'s west of here. Follow the road, then go *north*.':'The *boot* went to the gnome. The *shoe* stays with me.','If that person comes again, I\'ll tell them I took good care of it.'],'An army? Tell them to *wipe their feet*. That\'s a hundred and twenty thousand feet. Tell them to start *now*.','You have a kind face. I\'ve seen it before. *Upside down*, on the grass.',['They *came*. Both of them. They sat on the lawn and laughed, and nobody took the shoe.','You left it, so I\'d have somewhere to *live*. I saw you do it. I\'ve got the eyes for it.']));return;}
  s.bars(true);s.music(null);await s.say('tenpenny','*Don\'t touch the walls.*');await s.wait(20);await s.jump('tenpenny');
  await s.say('tenpenny',['Everybody wants my *shoe*. "Ooh, Mr. Tenpenny, isn\'t it *big!*" "Ooh, is anybody *using* it?"','YES! I\'m *saving* it! For somebody!']);
  await s.choose('tenpenny','I have *eight eyes*, and I\'ve seen your *kind* with every one of them!',['I just want a boot','I like your shoe']);await s.say('tenpenny','THAT\'S WHAT THE *EARWIG* SAID!');s.bars(false);
  await s.battle({name:'MR. TENPENNY',sprite:'bug:jumper',who:'tenpenny',team:[['jumper',42],['trapdoor',42],['crabspider',42],['jumper',43]],bg:'grass',money:850,intro:'Don\'t touch the LACES!',lose:'...You wiped your feet. I *noticed* that.'});
  s.flag('c10_tenpenny',true);s.quest('c10_gnome');s.mapMusic();s.bars(true);
  await s.say('tenpenny',['Oh. A *boot*. Red? Small? Smells like millipede?','I gave that to the *gnome*, for his rummage sale.']);
  const c=await s.choose('tenpenny','Anything else?',['Who are you saving it for?','Why just one shoe?']);
  await s.say('tenpenny',c?'There *is* only one. That\'s how I know somebody\'s *missing* the other.':'I don\'t *know*. That\'s the thing.');
  await s.say('tenpenny',['Every year, on the shortest night, somebody comes and *sits* by it, out on the grass. Somebody *enormous*.','They never take it. They bring the *other shoe* along. For company.']);await s.wait(70);
  await s.say('tenpenny','They\'ve come ten times. So I keep it *nice*.');await s.wait(40);await s.say('tenpenny','Anyway. Your boot. The *gnome* is west of here. Follow the road, then go *north*. He\'s hard to miss.');s.bars(false);s.save();
}

// ═════════════ THE GNOME ═════════════
inn('gnomehall','THE GNOME','ch10_stone',{music:()=>has('c10_descant')&&!OVER()?'small':'memory',light:'#a49cd0',bg:'ant',drawOver(g,cx,cy,t){const k=C10.beam||0;if(!k)return;g.save();g.globalCompositeOperation='lighter';['#e83c60','#f0a830','#50c870','#3c90e8','#a860e0'].forEach((c,i)=>{const a=(i-2)*.23+Math.sin(t*.01)*.02,x=168,y=34,L=170;g.globalAlpha=.2*k;g.fillStyle=c;g.beginPath();g.moveTo(x+(i-2)*7-3,y);g.lineTo(x+(i-2)*7+4,y);g.lineTo(x+Math.sin(a+.12)*L,y+L*.86);g.lineTo(x+Math.sin(a-.12)*L,y+L*.86);g.fill();});g.restore();},lights(glow,t){for(const[x,y]of[[4,4],[12,4],[3,8],[17,8],[3,14],[17,14],[3,20],[17,20]])glow(x*16+8,y*16-22,58+Math.sin(t*.13+x+y)*3,'#ffc878',.95);glow(10.5*16,3*16,70,'#ffffff',.9);const k=C10.beam||0;if(k)for(let i=0;i<6;i++)glow(10.5*16-10,(3+i*1.4)*16,30+i*4,['#ff9cb0','#ffe08c','#a0ffc8','#90d8ff','#d0a8ff','#fff0c0'][i],k);},
  objects:[['ch10_rose',8,2,{}],['ch10_organ',14,4,{text:'An organ made of drinking straws, in order of *size*. The big one is only for funerals.'}],['ch10_match',4,4,{}],['ch10_match',12,4,{}],['ch10_match',3,8,{}],['ch10_match',17,8,{}],['ch10_match',3,14,{}],['ch10_match',17,14,{}],['ch10_match',3,20,{}],['ch10_match',17,20,{}],
    ...[10,12,14,16].flatMap(y=>[['ch10_pew',5,y,{}],['ch10_pew',13,y,{}]]),['table',14,19,{text:'*RUMMAGE SALE.* A tooth. A lens. Half a raffle ticket. *Another* tooth.'}],['ch10_scrumpled',14,21,{text:'A candy wrapper. *One crumb, or best offer.*'}],['donation_box',12,20,{text:'*FOR THE ROOF.* It\'s a hat. The roof is a *hat*.'}],['ch10_thimble',6,19,{text:'A thimble of holy water. Somebody\'s been *taking a bath* in it.'}],['pickup',5,21,{item:{id:'honey',n:2,flag:'it_gh1'},if:'!it_gh1'}]],
  npcs:[{id:'verger',sprite:'c10:pillbug:bowler',x:10,y:8,dir:'down',noturn:true,talk:s=>gnomeTalk(s)},{id:'organist',sprite:'c10:millipede:flower',x:16,y:6,dir:'up',noturn:true,talk:s=>s.say('organist',L('I do the *pedals*. All of the pedals.','I only know *one song*. It\'s okay. It\'s a good one.','I had to learn the *other half* of the song.','We do weddings now. And we *never* leave a gap in the song anymore.'))},
    ...[5,6,7,8,9].map((x,i)=>({id:'ch'+i,sprite:'c10:pillbug',name:'CHOIR SINGER',x,y:5,dir:i<3?'right':'down',noturn:true,talk:s=>choirTalk(s,i)})),...[5,6,7,8].map((x,i)=>({id:'ch'+(i+5),sprite:'c10:pillbug',name:'CHOIR SINGER',x:x,y:6,dir:'right',noturn:true,talk:s=>choirTalk(s,i+5)}))],
  exits:[{x:10,y:23,to:'undergrass',at:'gnome',dir:'down'}]});
async function choirTalk(s,i){await s.say('ch'+i,has('c10_descant')?['He *looked* at me!','I\'m not washing *any* of my legs.','Is he coming back on Sunday?'][i%3]:['I\'m a *tenor*. But there are only *nine* of us. It\'s confusing.','Shh. We\'re *resting* between verses. This song is *mostly* resting.','Technically, we\'re not *insects*. We\'re *shrimp*. Shrimp who sing.'][i%3]);}
async function gnomeTalk(s){
  if(!R('c10_gnome')){await s.say('verger',['Welcome to the *Gnome*. Watch the step. It\'s his *foot*.','We don\'t know who he\'s waiting for. But we thought he\'d like some *music*.']);return;}
  if(has('c10_boot')){await s.say('verger',L([Q('c10_boot')?'Take the boot to *Millicent*, the bus. She\'s straight *east* of here, just past the plaza.':'So Millicent got her boot back? I\'m so glad.','And if *he* ever wants to sing again, our door is always open. We don\'t *have* a door.'],'We sang to the army ants. The *whole* song. Some of them stopped to listen.','They asked us to sing at the *palace!* We said we\'d have to check with *him*.',['He came on Sunday. With his *hat* on. He stood at the back.','He said not to make a *fuss*. So we made a *small* one.']));return;}
  s.bars(true);await s.say('verger',['A boot? Yes! It\'s in our rummage sale. Twenty *crumbs*. The money\'s for the roof.','You\'re just in time for our song! Come stand here. It\'s a *short* one.']);
  await s.walk('player',[10,10],{speed:12});s.face('player','up');s.walk('verger',[11,7],{speed:12});s.music(null);await s.pan(10,6,40);s.face('verger','left');await s.wait(40);
  for(let i=0;i<9;i++)s.face('ch'+i,'down');
  const line=async(a,sn='bell')=>{for(let i=0;i<9;i++){const e=World.ent('ch'+i);if(e)e.emote=i%3===0?{k:'note',t:60}:e.emote;}await tune(s,a,sn,15);};
  await line([0,4,7,9,7]);await s.read('Nine pillbugs and a millipede. It\'s a *good* song. You know it from somewhere.');
  await line([5,9,12,11,9]);await s.wait(20);await s.read('And then they *stop*.');await s.wait(110);await s.read('Nobody moves. There\'s a gap in the song, about *one line* long. They wait politely until it\'s over.');
  await line([7,5,4,2,0]);await s.wait(30);await s.camBack(20);
  await s.choose('verger','That\'s it! Did you like it?',['Is part of it missing?','What was the gap for?']);
  await s.say('verger',['That\'s where the *descant* goes. The high part.','Nobody has sung it for ten years. His voice used to come *up through the floor*. Then one night, it stopped.','You don\'t sing somebody else\'s *part*. So we leave him *room*.']);await s.wait(30);
  await s.say('verger','Second verse!');await s.pan(10,6,30);await line([0,4,7,9,7]);await line([5,9,12,11,9]);await s.wait(70);
  s.sfx('squeak');await s.read('Your bag opens, all by *itself*.');s.spawn({id:'descant',sprite:'mini:pillbug',x:10,y:9,dir:'up',solid:false});await s.jump('descant',1);await s.wait(40);
  for(let i=1;i<=20;i++){C10.beam=i/20;await s.wait(1);}const g=World.ent('descant');for(const n of[12,16,19,21,19,16,12]){if(g)g.emote={k:'note',t:26};await tune(s,[n],'chime',22);}s.burst('descant','note',10);await s.hum(80);
  for(let i=0;i<9;i++)s.face('ch'+i,i%5>2?'right':'down');s.face('verger','left');await s.wait(110);
  await s.say('verger','...Who\'s *in* there?');
  const c=await s.choose('verger','That was *perfect*. That was *his part*.',['Just a pillbug','I don\'t really know']);
  await s.say('verger',c?'No. No, I don\'t think you *do*.':['"Just."','We\'re *all* just pillbugs, dear.']);
  await s.wait(30);for(let i=0;i<9;i++){s.jump('ch'+i,1);await s.wait(7);}await s.read('The caretaker takes his hat off. Behind him, *one at a time*, so do the singers. They don\'t have hats.');await s.wait(50);await s.walk('descant','d1',{speed:18});s.despawn('descant');s.sfx('rustle');for(let i=20;i>=0;i--){C10.beam=i/20;await s.wait(1);}
  s.flag('c10_descant',true);s.flag('c10_boot',true);await s.say('verger','No charge for the boot.');await s.show('gift_boot','You got *LEFT EIGHTY-ONE*! It\'s red. It would fit on the end of a pencil.');await s.camBack(30);await s.say('verger','That\'s Millicent\'s, isn\'t it? The bus is straight *east* of here, just past the plaza.');
  s.quest('c10_boot');s.bars(false);s.mapMusic();s.save();
}

// ═════════════ THE ARMY THAT WAS FOLLOWING ITSELF ═════════════
// Real: army ants that lose the scent will follow the ant in front, in a circle, for days.
const MILL={cx:25.5,cy:20.5,rx:14.6,ry:11.6,n:62};
const millAt=a=>[(MILL.cx+Math.cos(a)*MILL.rx)*16,(MILL.cy+Math.sin(a)*MILL.ry)*16];
function drawMill(X,cx,cy,t){
  if(!armyOut())return;const M=C10.march,p=World.player;C10.mt=(C10.mt||0)+(C10.halt?0:clamp(t-(C10.lt===undefined?t:C10.lt),0,4));C10.lt=t;const w=C10.mt*.0022;
  for(let lane=0;lane<2;lane++)for(let i=0;i<MILL.n;i++){const a=i/MILL.n*6.2832+w+(lane?.05:0),k=lane?.93:1.04,x=(MILL.cx+Math.cos(a)*MILL.rx*k)*16-8,y=(MILL.cy+Math.sin(a)*MILL.ry*k)*16-8;if(x<cx-20||x>cx+VW+4||y<cy-20||y>cy+VH+4)continue;if(!M&&p&&Math.abs(x-p.px)<15&&Math.abs(y-p.py)<13)continue;if(M&&lane===0&&Math.abs(((a-M.a+9.42478)%6.2832)-3.14159)<.1)continue;
    const right=Math.sin(a)<0,f=C10.halt?0:Math.floor(t*.22+i)%2;X.fillStyle='rgba(20,16,10,.25)';X.fillRect(x+3,y+13,10,2);X.drawImage(BugArt.mini(i%17===5?'bullet':'armyant',right?'right':'left',f),Math.round(x),Math.round(y));if(i===9&&lane===0){X.fillStyle='#f8dcc0';X.fillRect(Math.round(x)+7,Math.round(y)+11,3,2);}}
  if(M){M.a=M.a0+(w-M.w0);const[x,y]=millAt(M.a);p.px=x-8;p.py=y-8;p.dir=Math.sin(M.a)<0?'right':'left';p.anim=C10.halt?0:t*.08;p.moving=false;const g=World.ent('general');if(g){const[u,v]=millAt(M.a-.075);g.px=u-8;g.py=v-8;g.dir=p.dir;g.moving=!C10.halt;g.anim=t*.12;}}
}
defMap('armycamp',{
  name:'ARMY CAMP',theme:'ch10_camp',music:()=>armyOut()?'armyants':'small',bg:'grass',start:[2,20],startDir:'right',gates:{gate:[2,20]},legend:{'G':{t:'grass',obj:'grassblade_giant'}},rows:C10ROWS.armycamp,
  drawUnder:drawMill,
  objects:[['ch10_anttent',18,15,{id:'t1',if:armyOut,talk:s=>s.read(['*Knock knock.*','"We\'re a *tent*," says the tent. "He told us to be a tent. That was *eleven days* ago."'])}],['ch10_anttent',29,15,{id:'t2',if:armyOut,talk:s=>s.read('The tent is asleep. Parts of the tent are *talking* in their sleep.')}],['ch10_antchair',23,22,{id:'c1',if:armyOut,talk:s=>s.read(['You sit down.','*"Ow,"* says the chair.'])}],['ch10_antchair',28,22,{id:'c2',if:armyOut,talk:s=>s.read('"This one\'s *taken*," says the chair. "By me. I\'m the chair."')}],['ch10_antflag',26,17,{if:armyOut}],['ch10_stew',24,19,{id:'stew10',if:armyOut,text:['*DAY ELEVEN STEW.* There\'s a crust on it, and somebody has carved their *name* in the crust.','It says *COOK*.']}],['ch10_anttable',24,24,{id:'tb1',if:armyOut,talk:s=>s.read(['Four bowls, for twenty thousand people.','"We\'re *full*," says the table.'])}],['ch10_mitten',33,4,{text:['A *mitten*. There are forty bunks in it, and a sign: *THUMB: OFFICERS ONLY*.','There\'s a name tag inside. It says *PIP*.']}],['ch10_match',21,18,{if:armyOut}],['ch10_match',31,18,{if:armyOut}],['ch10_antwall',5,16,{if:armyOut}],['ch10_antwall',8,16,{if:armyOut}],
    ['ch10_blades',41,30,{}],['ch10_blades',4,28,{}],['ch10_blades',38,5,{}],['ch10_clover',36,33,{}],['ch10_clover',5,11,{}],['ch10_daisy',33,24,{}],['pebble_giant',20,25,{label:'Look',text:()=>null,talk:s=>s.read(['A rock. The path beside it is worn flat. Somebody walks past here *a lot*.'])}],
    ['pickup',30,12,{item:{id:'honey',n:2,flag:'it_ac1'},if:'!it_ac1'}],['pickup',35,31,{item:{id:'nectar',n:1,flag:'it_ac2'},if:'!it_ac2'}],['pickup',18,29,{item:{money:500,flag:'it_ac3'},if:'!it_ac3'}]],
  npcs:[
    {id:'plaster',sprite:'c10:armyant:plaster',x:8,y:18,dir:'right',noturn:true,talk:s=>plasterTalk(s)},
    {id:'general',sprite:'c10:armyant:helmet',x:10,y:16,dir:'right',noturn:true,if:()=>false},
    {id:'cook10',sprite:'c10:armyant:bonnet',name:'ARMY COOK',x:26,y:20,dir:'down',noturn:true,if:armyOut,talk:s=>cookTalk(s)},
    {id:'cadet',sprite:'c10:armyant',name:'DIZZY SOLDIER',x:12,y:24,dir:'up',noturn:true,if:armyOut,talk:s=>s.say('cadet','I got out to tie my *shoe*. I don\'t have shoes. I just wanted to walk in a *straight line* for a minute.')},
  ],
  exits:[{x:0,y:19,w:1,h:3,to:'undergrass',at:'army',fixed:true,dir:'left'}],
  triggers:[{x:9,y:19,w:4,h:3,if:()=>Q('c10_ring'),run:s=>millScene(s)}],
  wild:{n:3,terrain:'tall',list:[['armyant',43,45,8],['bullet',44,45,2],['stickbug',42,44,5],['backswim',43,45,5]]},
  onEnter:async s=>{C10.march=null;C10.halt=false;if(!has('c10_camp')){s.flag('c10_camp',true);await s.pan(14,14,60);await s.pan(26,10,110);await s.pan(38,20,110);await s.wait(20);await s.pan(26,30,110);await s.camBack(80);await s.read('Twenty thousand ants, all marching. You look for the front.');await s.wait(40);await s.read('You look for the *back*.');}},
});
async function plasterTalk(s){
  if(!R('c10_army')){return;}
  if(Q('c10_army')){
    s.bars(true);await s.say('plaster',['Shh. I\'m not here. I\'m *in the parade*.','I got a pebble in my foot, so I sat down. Nobody has *noticed*.']);
    await s.choose('plaster','Sitting down is *wonderful*.',['Who\'s in charge?','Where are they all going?']);
    await s.say('plaster',['The General. He\'s at the *front*.','I\'ve been watching for him. I\'ve seen the front go past *nine times* today.']);await s.wait(40);await s.emote('plaster','...',50);
    await s.say('plaster','...That\'s not right, is it?');await s.say('plaster',['You could get in line and *ask* him. Getting in is easy. It\'s getting *out* that\'s hard.','They go by right here, just *southeast* of me. Walk into the line!']);s.bars(false);s.quest('c10_ring');return;}
  if(Q('c10_ring')){await s.say('plaster','Go on. They go by right here, just *southeast* of me. Walk into the line. It *takes* you.');return;}
  await s.say('plaster',L(['Take us to the *Ant Queen!* Back *west* to the hill, in at the gate, and up to the palace.','We\'re right behind you. I\'m *last*. I asked to be.'],'','Mrs. Dot knitted me a *second bandage*. I only hurt one knee. So I\'m *saving* it.','I run tours of the circle. It\'s a short tour. It\'s the *same* tour.'));
}
async function cookTalk(s){
  if(has('beat_cook')){await s.say('cook10','I always stirred the *same way* they walk. Now I stir *backwards*, to even it out.');return;}
  await s.say('cook10',['Dinner\'s at six! It\'s been at six for *eleven days!* Nobody\'s STOPPED for it!','I have twenty thousand dinners, and *nobody to yell at*.']);if(!await s.yes('cook10','Stand right there, so I can yell at you.','Okay','No, thanks'))return;
  await s.battle({name:'ARMY COOK',sprite:'bug:armyant',who:'cook10',team:[['armyant',44],['bombardier',44],['armyant',44]],bg:'grass',money:900,intro:'EAT YOUR *GREENS!*',lose:'You\'ve got a very healthy *appetite*.'});s.flag('beat_cook',true);await s.give('picnic',2);await s.give('honey',2);
}
async function millScene(s){
  const p=World.player;World.path=null;s.rest('undergrass',75,16,'left');s.bars(true);s.sfx('swarm');s.emote('player','!',30);await s.wait(20);
  s.spawn({id:'general',sprite:'c10:armyant:helmet',x:10,y:20,dir:'right'});const a0=3.05;World.tail=[];World.follower=null;C10.march={a:a0,a0,w0:(C10.mt||0)*.0022};World.cam.follow=true;
  await s.wait(50);await s.read('It *takes* you. Now you\'re marching.');await s.wait(50);
  await s.say('general','Keep up, keep up! *FORWARD!*');await s.wait(30);
  let c=await s.choose('general','You\'re new? Splendid. *Pick up your feet.*',['Where are we going?','Are you the General?']);
  await s.say('general',c?'I am General *Onward*. My father was General Onward. We have *never* had a General *Backward*.':'*Forward.* Didn\'t anybody tell you? That\'s the *whole plan*.');await s.wait(40);
  await s.choose('general','Eyes front!',['Who are you following?']);await s.say('general',['The fellow in front. Good man. *Steady.*','He\'s following the fellow in front of *him*. It\'s an army. It isn\'t *complicated*.']);await s.wait(30);
  const g=()=>World.ent('general');await s.read('You follow the line with your eyes.');
  for(const[x,y]of[[27,9],[39,19],[27,31]])await s.pan(x,y,Test.fast?1:120);await s.wait(20);await s.pan(Math.round(p.px/16),Math.round(p.py/16),90);World.cam.follow=true;await s.wait(20);
  await s.read('The line goes all the way *around*. It ends right behind the General. It *starts* right in front of him.');await s.wait(60);
  await s.say('general','Eleven days. We must be *nearly there*.');await s.wait(70);await s.say('general','That *rock*. I\'ve seen that rock before. I *saluted* it.');await s.wait(50);await s.say('general','I have saluted that rock *four hundred times*. We\'re going in a *circle*.');await s.wait(40);
  s.music(null);C10.halt=true;s.shake(3,12);for(let i=0;i<9;i++){s.sfx('bump',{r:1-i*.05,v:1-i*.1});await s.wait(Math.max(4,13-i));}
  await s.wait(70);await s.read('It takes a while for twenty thousand ants to stop. Then it\'s so quiet, you can hear twenty thousand *stomachs* growl.');await s.wait(40);
  await s.say('general',['The truth is, we were running *away*. It came up behind us in the night. Everything went *gray*, and very *quiet*.','I shouted "FOLLOW ME!" I turned around, to see if they were coming. And when I turned back...']);await s.wait(50);
  await s.say('general','...there was somebody *in front* of me.');await s.wait(40);await s.say('general','I can\'t tell you how *nice* it was.');await s.wait(80);
  c=await s.choose('general','Somebody has to go in front. I don\'t think I remember *how*.',['Follow me','I don\'t know the way either']);
  await s.say('general',c?'To tell you the truth, *I never did*. I just walked like I knew.':'*There.* Is it really that easy? I forgot.');
  await s.say('general','ARMY! There is a *PERSON*! We are going to go *BEHIND* the person!');s.sfx('swarm');s.shake(3,30);await s.fadeOut(24);
  C10.march=null;C10.halt=false;s.despawn('general');s.flag('c10_led',true);s.swarm(Array(14).fill('armyant'));s.place('player',7,20,'left');World.refresh();World.spawnFollower();(World.tail||[]).forEach((e,i)=>{e.x=e.fx=8+i;e.y=e.fy=20;e.px=e.x*16;e.py=320;e.dir='left';});World.trail=(World.tail||[]).map(e=>[e.x,e.y]);s.quest('c10_lead');await s.wait(20);await s.fadeIn(24);s.bars(false);s.mapMusic();
  await s.say('plaster','They\'re all in a *LINE!* A line with an *END!*');await s.read('Twenty thousand ants are standing behind you, looking at the back of your head.');await s.say('plaster','Take us to the *Ant Queen!* Back *west* to the hill, in at the gate, and up to the palace. We\'ll say *sorry!*');s.save();
}

// ═════════════ THE COURT OF WE ═════════════
{const base=Chars.draw;Chars.draw=function(g,id,x,y,dir,fr,o={}){if(id!=='c10queen')return base.call(Chars,g,id,x,y,dir,fr,o);const t=o.t||0,im=BugArt.get('antqueen',{frame:Math.floor(t/40)%2});g.fillStyle='rgba(60,10,24,.35)';g.beginPath();g.ellipse(x,y-47,24,5,0,0,7);g.fill();g.drawImage(im,Math.round(x-im.width/2),Math.round(y-47-im.height+4+Math.sin(t*.03)));};}
/** The rest of We. They shuffle up when you squeeze past. */
function courtCrowd(X,cx,cy,t){const p=World.player,joined=has('c10_joined');
  for(let j=0;j<24;j++)for(let i=0;i<16;i++){const L=i<8,a=L?i:i-8,q=hash2(i,j+40);if(q>.9)continue;const x=(L?1.2:17.8)*16+a*15+(j%2)*7+(q-.5)*5,y=(4.6+j*.8)*16+hash2(j,i)*4;if(L?x>7.9*16:x>24.6*16)continue;if(y<cy-22||y>cy+VH+8||x<cx-20||x>cx+VW+20)continue;let px=0;if(p&&Math.abs(x+8-p.px-8)<17&&Math.abs(y-p.py)<13)px=x+8<p.px+8?-11:11;
    const army=joined&&q>.55,bow=Math.max(0,Math.sin(t*.05-j*.35+(L?0:.6)))*1.6;X.fillStyle='rgba(50,10,20,.25)';X.fillRect(x+px+3,y+14,10,2);if(army)X.drawImage(BugArt.mini('armyant',L?'right':'left',0),Math.round(x+px),Math.round(y+bow));else Chars.draw(X,'c10:leafcutter:'+['leaf','bowler','cap','flower','leaf','visor','hard','bonnet','top','leaf','wig','crumb'][(i*5+j*7)%12],Math.round(x+px)+8,Math.round(y+16+bow),L?'right':'left',0,{t:t+i*9,ent:{moving:false,anim:0,bob:i*7+j}});}}
inn('antcourt','THE COURT OF WE','ch10_court',{music:'formica',light:'#d8a4a8',drawUnder:courtCrowd,lights(glow,t){glow(13.5*16,4*16,120+Math.sin(t*.04)*5,'#fff0c8',1);glow(13.5*16,10*16,90,'#ffd8c0',.7);},
  objects:[['queen_dais',10,3,{}],['ant_lamp',2,7,{}],['ant_lamp',24,7,{}],['ant_lamp',2,14,{}],['ant_lamp',24,14,{}],['ant_lamp',8,20,{}],['ant_lamp',18,20,{}],['banner_crest',4,1,{crest:'colony',text:'The *COLONY CREST*. Eleven million dots. If you stand back, it\'s one *ant*.'}],['banner_crest',21,1,{crest:'colony'}],['larva_cradle',3,3,{}],['larva_cradle',5,3,{}],['larva_cradle',21,3,{}],['larva_cradle',23,3,{}],['pickup',24,22,{item:{id:'jelly',n:2,flag:'it_co1'},if:'!it_co1'}]],
  npcs:[
    {id:'antqueen',sprite:'c10queen',x:13,y:7,dir:'down',noturn:true,talk:s=>queenTalk(s)},
    ...[[9,8],[9,11],[9,14],[17,8],[17,11],[17,14]].map(([x,y],i)=>({id:'cg'+i,sprite:'c10:weaver:helmet',name:'COURT GUARD',x,y,dir:x<13?'right':'left',noturn:true,talk:s=>s.say('cg'+i,has('c10_crest')?'We voted for you. My *arm* still hurts.':'Eyes forward. She can see you through *any* of us.')})),
    ...[[5,11],[6,13],[4,13],[5,15],[6,17],[4,17],[20,12],[21,14],[22,12],[20,16],[22,16],[21,18]].map(([x,y],i)=>({id:'cm'+i,sprite:'c10:leafcutter:'+['leaf','bowler','cap','flower','top','visor','hard','bonnet','crumb','leaf','wig','bowler'][i],name:'A PART OF WE',x,y,dir:x<13?'right':'left',noturn:true,talk:s=>s.say('cm'+i,[L('We are We. I\'m the part on the *left*.','We are We. I\'m the part on the *left*.','We\'re having a *cake*. All of us. It\'s a *small* cake.','We saw it on the *news*. We ARE the news.'),L('Nobody says "*I*" in here. We say "*we*".','Nobody says "*I*" in here. We say "*we*".','Somebody voted *NO!* I was standing *right there!*','I said "I" yesterday. Just to try it. It\'s *pointy*.')][i%2])})),
    ...[[11,17],[12,17],[14,17],[15,17],[11,18],[12,18],[14,18],[15,18],[11,19],[12,19],[14,19],[15,19]].map(([x,y],i)=>({id:'ar'+i,sprite:'c10:armyant'+(i===3?':plaster':i%5===0?':helmet':''),name:'SOLDIER',x,y,dir:'up',noturn:true,if:()=>has('c10_crest'),talk:s=>s.say('ar'+i,['I\'m *allowed to sit down* now. I\'m not going to. I just like *knowing*.','They gave me a *cookie*. It\'s a very small cookie. I\'m *saving* it.','I work in the *Office* now. I\'m the one who opens the *mail*.'][i%3])})),
  ],
  exits:[{x:13,y:25,to:'formica',at:'palace',dir:'down'}],
  onEnter:async s=>{if(Q('c10_lead')&&!has('c10_sawcourt')){s.flag('c10_sawcourt',true);s.rest('formica',29,16,'up');await s.pan(13,5,80);await s.wait(60);await s.camBack(50);}},
});
async function queenTalk(s){
  if(!Q('c10_lead')){await s.say('antqueen',!has('c10_crest')?'We are *busy*. All of us.':L('','',['Go down, little giant. The *Deep Stair* is just *east* of the palace. Mother is waiting, and she has been very *patient*.','We can feel your friend from here. He is *humming*. Does he know he hums?'],['The King of the Bugs. We made him wait in *line*. He had a *number*.','He was very nice about it.']));return;}
  await s.walk('player',[13,9],{speed:10});s.face('player','up');s.bars(true);s.music(null);await s.pan(13,6,40);
  await s.wait(40);await s.say('antqueen','We see you.');await s.wait(60);
  if(!has('c10_joined')){
    await s.say('antqueen',['We have seen you since the *bridge*. We *were* the bridge.','You held us up. It is usually the other way *around*.']);await s.say('antqueen','And you have brought... *guests*.');
    s.spawn({id:'gen2',sprite:'c10:armyant:helmet',x:14,y:22,dir:'up'});for(let i=0;i<8;i++)s.spawn({id:'aa'+i,sprite:'c10:armyant'+(i===5?':plaster':''),x:11+(i%4)+(i%4>1?1:0),y:17+(i>>2),dir:'up'});s.swarm(null);
    await s.walk('gen2',[14,9],{speed:9});await s.say('general',['Your Manyness. We were going to *attack* you. I\'d like to say sorry for that.','We\'d like to *stop*. If you have any room to stop in.']);
    await s.say('antqueen','How many?');await s.say('general','Twenty thousand.');await s.say('plaster','And *me*, sir.');await s.say('general','Twenty thousand *and him*.');
    await s.wait(80);for(let i=0;i<6;i++)s.face('cg'+i,i%2?'up':'down');
    await s.say('antqueen','We are eleven million.');await s.wait(50);await s.say('antqueen','We can be eleven million and *twenty thousand*.');await s.wait(30);await s.say('plaster','And *me*.');await s.say('antqueen','...And *you*, dear.');
    s.sfx('crowd');await s.say('antqueen','Somebody make *dinner*. By somebody, We mean *everybody*.');s.flag('c10_joined',true);s.save();await s.wait(30);
  }
  await s.say('antqueen',['And you want to go *down*. To *Mother*.','That door has eight locks on it. *Our* crest is the eighth. So we will take a *vote*.']);
  await s.say('antqueen',['The question is, can we *trust* the giant? Somebody has to be *against* you. It is only fair.','Nobody else wants to. So it will have to be *us*.']);
  s.bars(false);
  const nm=['','GARY','MOONLIGHT','NUMBER NINE'][G.flags.c10_antname||0]||'SOMEBODY SMALL';
  await s.battle({name:'HER MANYNESS',sprite:'bug:antqueen',who:'antqueen',team:[['leafcutter',45],['weaver',45],['bullet',45],['antqueen',47]],bg:'ant',music:'boss',boss:true,money:2600,intro:'We will be right with you. *All of us.*',lose:'We vote *yes*.',
    events:[{when:'hp',index:3,below:.55,once:true,do:async ui=>{ui.sfx('bell');await ui.say('antqueen','ORDER! All in *favor* of the giant?');ui.shake&&ui.shake(4,30);ui.sfx('crowd');await ui.say('cm0','^AYE!^',{name:'ELEVEN MILLION ANTS'});await ui.say('antqueen','And *against?*');await ui.say('noname','...nay.',{name:'A VERY SMALL VOICE'});await ui.say('antqueen','...*Who said that?*');}}]});
  s.flag('c10_crest',true);G.quest='c10_deep';World.refresh();s.bars(true);await s.pan(13,6,1);s.sfx('applause');await s.wait(30);
  await s.say('antqueen','The vote is *yes!* Eleven million to *one*.');await s.wait(40);await s.say('antqueen','We would like to meet the *one*.');
  s.spawn({id:'nay',sprite:'c10:leafcutter:crumb',x:7,y:12,dir:'right'});await s.walk('nay','r4 u1',{speed:16});s.face('nay','up');await s.wait(30);
  await s.say('noname',G.flags.c10_antname?[`It was me. I\'m *${nm[0]+nm.slice(1).toLowerCase()}*.`,'I\'m not against the giant. I like the giant. I just wanted to see if you *could*.']:['It was me. I don\'t have a name. I\'m *new* at this.','I like the giant. I just wanted to see if you *could*.'],{name:nm});
  await s.wait(90);await s.say('antqueen','In fifty million years, nobody has *ever* said that.');await s.wait(40);await s.say('antqueen','...We *like* it. Say it again.');await s.say('noname','Nay!',{name:nm});await s.wait(20);await s.say('antqueen','Oh, that\'s *very* good. Have it framed.');
  await s.crest('colony');await s.pan(13,6,1);
  await s.wait(30);await s.say('antqueen','One more thing. Your friend. The one in the *bag*.');await s.wait(50);
  await s.say('antqueen','Technically, he is a *crustacean*.');await s.wait(60);
  const c=await s.choose('antqueen','',['I know','Is that a problem?','He prefers "round"']);if(c===2)await s.say('antqueen','He *is* round.');
  await s.say('antqueen',['We noticed at the gate. We notice *everything*.','We let him in anyway.']);await s.wait(30);await s.say('antqueen','We let *everyone* in.');await s.wait(50);await s.say('antqueen','That is the secret of *We*.');await s.wait(60);
  s.music(null);await s.hum(90);await Scenes.push('ch10_eight',{});
  await s.say('antqueen',['Do you hear them? All eight. They have never been in the same *room* before.','You thought they were *prizes*. They are not prizes, little giant. Didn\'t anybody tell you? They are *v*...']);
  s.shake(7,80);s.sfx('rumble');await s.wait(90);for(let i=0;i<6;i++)await s.emote('cg'+i,'!',2);await s.wait(40);
  await s.read('Dust falls from the ceiling. Every light in Formica goes *out*. Then, one by one, they come back on.');
  await s.say('antqueen',['She is so *tired*. When you see Mother, tell her We said *thank you for the floor*.','Now go. The *Deep Stair* is right outside, just *east* of the palace. The door will know you.']);
  for(let i=0;i<8;i++)s.despawn('aa'+i);s.despawn('gen2');s.despawn('nay');World.refresh();await s.camBack(30);s.heal();s.rest('formica',29,16,'down');s.bars(false);s.mapMusic();Sfx('quest');if(Opts.help)UI.toast(QUESTS.c10_deep.text,{life:200,color:'#3a4a80'});s.save();
}
/** Eight crests, one tune. */
Scenes.register('ch10_eight',{modal:true,enter(){this.f=0;this.ids=Object.keys(CRESTS).slice(0,8);},
  update(){const f=++this.f;if(f%24===0&&f<200)Sfx('chime',{r:Math.pow(2,[0,4,7,9,7,5,4,0][Math.floor(f/24)-1]/12)});if(f>300||(Test.fast&&f>4)||(f>120&&Input.pressed('a')))Scenes.pop();},
  draw(){const f=this.f,k=clamp(f/40,0,1)*clamp((300-f)/40,0,1);X.save();X.globalAlpha=k*.8;X.fillStyle='#0c0a1c';X.fillRect(0,0,GW,GH);X.globalAlpha=k;X.imageSmoothingEnabled=false;
    this.ids.forEach((id,i)=>{const a=i/8*6.283+f*.006-1.57,R=96+Math.sin(f*.03)*5,x=240+Math.cos(a)*R,y=200+Math.sin(a)*R*.86,on=f>24*(i+1),s=on?2+Math.max(0,1-(f-24*(i+1))/20)*.9:1.6;if(on){const g=X.createRadialGradient(x,y,2,x,y,46);g.addColorStop(0,'rgba(255,240,170,.55)');g.addColorStop(1,'rgba(255,240,170,0)');X.fillStyle=g;X.fillRect(x-46,y-46,92,92);}X.globalAlpha=k*(on?1:.35);X.drawImage(CrestArt.get(id),x-16*s,y-16*s,32*s,32*s);X.globalAlpha=k;});
    if(f>210){const q=clamp((f-210)/50,0,1);X.strokeStyle='rgba(140,255,230,'+(.7*(1-q))+')';X.lineWidth=5;X.beginPath();X.arc(240,200,20+q*230,0,7);X.stroke();}
    const im=BugArt.mini('pillbug','left',Math.floor(f/20)%2);X.drawImage(im,240-24,200-24+Math.sin(f*.08)*2,48,48);X.restore();}});

}
