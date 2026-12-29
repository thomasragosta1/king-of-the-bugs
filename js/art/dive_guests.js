'use strict';
// ─────────────────────────────────────────────────────────────
// dive_guests.js — the neighbors under water, who aren't bugs and don't want you there. What they do: GUARDS in js/world/divelife.js.
// All of them look left. Poses: 0 and 1 on the move, 2 it has seen you, 3 here it comes.
// ─────────────────────────────────────────────────────────────
Object.assign(DiveArt,{
  // ── a pond in spring ──
  /** A stickleback father in spring: blue eye, red belly, and a nest to guard. 60×40, facing left. pose 0, 1: swimming · 2: he has seen you · 3: here he comes */
  stickle(f){return this.im('stickle'+f,64,44,p=>{const up=f>1,b=ramp('#5c9cb4'),r=ramp('#e84c38'),y=23,w=f===1||f===3?1:-1,fin=ramp('#88c8c8');
      p.poly([[52,y],[62,y-8+w*2],[59,y+w],[62,y+9+w*2]],fin[2]);p.line(53,y,61,y-6+w*2,fin[1]);p.line(53,y,61,y+7+w*2,fin[1]);p.line(53,y,59,y+w,fin[3]);   // tail
      p.poly([[34,y-9],[46,y-14],[48,y-4]],fin[2]);p.poly([[36,y+8],[46,y+13],[48,y+4]],fin[2]);p.line(37,y-10,45,y-13,fin[4]);
      p.gpoly([[46,y-4],[55,y-1.6],[55,y+1.6],[46,y+5]],b);
      p.ball(27,y,21,up?12.5:10.5,b,{dither:.4});p.ball(17,y+.5,13.5,up?11.5:10,b,{dither:.4});
      p.clip();p.ell(16,y+10,19,up?9:7,r[2]);p.ell(12,y+8,11,5,r[3]);p.ell(30,y+12,14,4,'#f4c8a8');for(let i=0;i<7;i++)p.line(28+i*4,y-9,27+i*4,y+5,i&1?'#4888a4':'#8cc4d0');p.ell(26,y-9,20,2.6,'#3c7088');p.unclip();
      p.curve(24,y-6,28,y,24,y+7,'#3c6c84');   // gill
      p.poly(w>0?[[27,y+1],[37,y+7],[30,y+8]]:[[27,y+1],[38,y+2],[32,y+7]],fin[3]);p.line(27,y+1,w>0?35:36,w>0?y+6:y+3,fin[1]);
      for(const[x,k]of[[19,1],[26,1.15],[33,.9]]){const h=(up?10:4)*k,q=up?0:4;p.line(x+1,y-(up?11.5:9.5),x+q+1,y-(up?11.5:9.5)-h,'#28485c',2);p.line(x,y-(up?11.5:9.5),x+q,y-(up?11.5:9.5)-h,'#d8f0f0');}   // three spikes
      p.ell(11.5,y-3,4.6,4.8,'#ffffff');p.ell(10.6,y-2.6,3.4,3.6,'#30a0f0');p.ell(10,y-2.4,1.9,2.2,'#101828');p.set(9,y-4,'#ffffff');p.set(10,y-4,'#ffffff');
      if(up){p.line(6,y-9.4,16,y-6.4,'#101828',2);}else p.line(7,y-8.4,15,y-8.2,'#28485c');   // eyebrow
      if(f===3){p.ell(4.6,y+4.6,3,3.4,'#7c1c28');p.ell(4.2,y+5,1.6,2,'#f08080');}else if(up){p.line(3,y+4,10,y+6,'#7c1c28',2);}else{p.curve(3,y+3,6,y+5.4,10,y+3.4,'#7c1c28');}
      p.outline();});},
  /** His nest: a tunnel of bits of plants, and he is very proud of it */
  nest(){return this.im('nest',44,26,p=>{const g=ramp('#7c8c40');p.ell(22,18,20,8,g[1]);p.ball(22,15,18,10,g,{dither:.6});for(let i=0;i<34;i++){const x=5+hash2(i,1)*34,y=7+hash2(i,2)*16;p.line(x,y,x+hash2(i,3)*9-4,y+hash2(i,4)*5-3,[g[0],g[3],g[4],'#a08c48'][i%4]);}p.ell(13,17,5.4,5,'#20281c');for(const[x,y]of[[12,18],[15,19],[13,16]])p.ell(x,y,1.3,1.3,'#f8c878');p.outline();});},
  /** A shelf of earth and stone that sticks out of the left side: his nest stands on it */
  ledge(L){return this.of(L,'ledge',76,34,p=>{const k=(c,q=.38)=>mixHex(c,L.tones[6],q),dry=L.dry,e=dry?this.earth(L):null,m=dry?[e[0],e[0],e[1],e[2],e[3]]:ramp(L.bank),s=dry?[e[0],e[1],e[2],e[2],e[3]]:ramp('#7c7868'),g=dry?[e[3],e[4]]:L.id==='hollow'?['#6a4c9c','#a080d8']:L.id==='neon'?['#2c6c90','#58b0d0']:L.side==='cloud'?['#d8d4f8','#ffffff']:['#5c9848','#8cc860'];p.gpoly([[0,8],[52,8],[70,12],[60,22],[34,30],[0,33]],m.map(c=>k(c)),{dither:.5});for(const[x,y,r]of[[14,20,7],[34,18,6],[50,15,5],[24,27,4]])p.ball(x,y,r*1.3,r,s.map(c=>k(c)));for(let x=0;x<70;x++){const y=x>52?8+(x-52)*.22:8;p.rect(x,y-1,1,3+(x*7%4),k(g[0],.2));p.set(x,y-2,k(g[1],.15));}p.outline();});},
  /** A duck, seen from where the bugs are. The hull, 96×44, its belly at the bottom */
  duck(L=this.now){const w=!!L&&L.id==='safari';return this.im('duck'+w,104,46,p=>{const b=ramp(w?'#e8e8e4':'#c8c0b4'),c=ramp(w?'#e8e8e4':'#8c5434');p.poly([[82,8],[103,0],[99,14],[84,20]],ramp('#5c5048')[2]);p.line(86,12,101,3,'#f8f4e8',2);p.ball(52,8,42,28,b,{dither:.4});p.ball(24,8,21,24,c,{dither:.4});p.clip();for(let i=0;i<16;i++){const x=34+i%6*9+(i/6|0)*4,y=12+(i/6|0)*7;p.curve(x,y,x+3,y+3,x+6,y,'#a49c90');}p.rect(0,0,104,3,'#ffffff60');p.unclip();p.outline();});},
  /** The same duck above the water: a back, a wing, and the head when it isn't down below */
  back_(h,L=this.now){const w=!!L&&L.id==='safari';return this.im('dback'+h+w,112,60,p=>{const b=ramp(w?'#e8e8e4':'#c8c0b4'),c=ramp(w?'#e8e8e4':'#8c5434'),g=ramp(w?'#ecece8':'#208860'),y=ramp('#f0b428');p.poly([[84,50],[110,36],[106,58],[84,60]],ramp('#5c5048')[2]);p.ball(56,60,44,20,b,{dither:.4});p.ball(28,60,20,17,c,{dither:.4});p.ell(64,52,24,9,b[3]);p.ell(66,50,20,6,b[4]);p.line(50,57,84,54,'#5870b8',3);p.line(50,59,84,56,'#ffffff',1);
      if(h){p.limb([[26,54],[22,40],[24,26]],7,6,g);p.rect(17,40,13,3,'#f8f8f0');p.ball(24,20,11,10.6,g,{dither:.4});p.poly([[15,18],[2,21],[2,25],[15,26]],y[3]);p.line(3,23,15,22,y[1]);p.ell(20,16,3,3,'#ffffff');p.ell(19.4,16.2,1.7,1.9,'#101828');p.set(19,15,'#ffffff');}p.outline();p.poly([[0,58],[112,58],[112,60],[0,60]],null);});},
  foot(f){return this.im('foot'+f,24,24,p=>{const o=ramp('#f08c28');if(f){p.limb([[4,2],[8,8],[13,11]],1.6,1.3,o);p.poly([[11,8],[23,8],[22,14],[19,19],[13,14]],o[2]);p.line(12,10,22,9,o[4]);p.line(12,11,21,14,o[3]);p.line(12,12,19,18,o[3]);}else{p.limb([[4,2],[5,8],[4,13]],1.6,1.3,o);p.poly([[3,11],[6,11],[9,21],[4,22],[0,19]],o[2]);p.line(4,12,1,19,o[4]);p.line(5,12,4,21,o[3]);p.line(5,12,8,20,o[3]);}p.outline();});},
  /** Its head, upside down, bill to the lower left. 0 shut, 1 open, 2 full and surprised */
  head(f,L=this.now){const w=!!L&&L.id==='safari';return this.im('head'+f+w,46,44,p=>{const g=ramp(w?'#ecece8':'#208860'),y=ramp('#f0b428');p.ball(28,14,12.6,12.6,g,{dither:.4});p.rect(20,0,18,4,'#f8f8f0');p.rect(20,0,18,1,'#c8c8bc');
      if(f===1){p.poly([[20,16],[7,22],[1,27],[4,30],[13,29],[25,24]],y[3]);p.poly([[25,24],[17,31],[13,39],[18,42],[25,36],[31,25]],y[2]);p.poly([[20,24],[13,29],[16,32],[22,28]],'#a83c40');p.line(20,17,6,24,y[4]);}
      else{p.poly([[19,18],[7,27],[2,34],[6,38],[14,36],[29,26]],y[2]);p.line(19,19,5,33,y[4],2);p.line(24,26,8,36,y[0]);}
      p.ell(9,f===1?25:31,1,1,'#7c5010');const e=f===2?4.4:3.4;p.ell(24,15,e,e,'#ffffff');p.ell(23.4,15.6,e-1.6,e-1.4,'#101828');p.set(22,14,'#ffffff');if(f===2)p.ell(15,25,3,2.6,'#e8b070');p.outline();});},

  // ── a newt, or an axolotl: the same animal, except that one of them never grew up ──
  newt(f,ax){return this.im('newt'+f+(ax?'a':''),76,44,p=>{const b=ramp(ax?'#f0b8c8':'#5c6448'),u=ramp(ax?'#fce0e0':'#f08c30'),w=f===1||f===3?1:-1,y=24,k=f===2?-3:0,fin=ax?'#f8d0dcc0':'#88905cd0';
      const X_=t=>16+t*52,Y=t=>y+(f===3?Math.sin(t*5+1)*2:Math.sin(t*6.4+(w>0?0:2.4))*(2+t*4))*(t>.12?1:.2)+(t<.2?k:0);
      for(let i=0;i<=30;i++){const t=.42+i/30*.58,h=(ax?5:7)*Math.sin((t-.42)/.58*Math.PI)+2;p.line(X_(t),Y(t)-h,X_(t),Y(t)+h*.8,fin);}   // the tail is a fin
      const leg=(x,s)=>{const a=Y((x-16)/52);p.limb([[x,a+3],[x-4*s*w+1,a+9],[x-7*s*w,a+12+(f===3?-4:0)]],2.2,1.4,b);for(const q of[-2,0,2])p.line(x-7*s*w,a+12+(f===3?-4:0),x-7*s*w-2,a+14+q*.6+(f===3?-4:0),b[3]);};leg(26,-1);leg(44,1);
      const P=[];for(let i=1;i<=6;i++)P.push([X_(i/6.2),Y(i/6.2)]);p.limb([[X_(.09),Y(.09)],...P],7.4,1.4,b);leg(23,1);leg(41,-1);
      p.ball(14,y+k-.6,10.4,7.6,b,{dither:.4});p.clip();for(let i=0;i<=26;i++){const t=.06+i/30;p.ell(X_(t),Y(t)+5.4-t*2.6,3,2.4,u[2]);}p.ell(12,y+k+5.4,9,3,u[3]);if(!ax)for(const[a,o]of[[.2,1],[.3,-2],[.38,1.4],[.5,-1],[.6,1],[.28,4.6],[.42,4.4],[.72,0]])p.ell(X_(a),Y(a)+o,1.6,1.3,b[0]);p.unclip();
      if(ax){const g=ramp('#e85880');for(const[a,o,l]of[[21,-5,9],[24,-2,10],[23,3,8]]){const e=f>1?-3:0,x1=a+l,y1=y+k+o*2.1-5+e;p.line(a,y+k+o,x1,y1,g[2],2);for(let i=2;i<l;i+=2){const q=i/l;p.line(lerp(a,x1,q),lerp(y+k+o,y1,q),lerp(a,x1,q)+1,lerp(y+k+o,y1,q)-3.4,g[3]);p.line(lerp(a,x1,q),lerp(y+k+o,y1,q),lerp(a,x1,q)+3,lerp(y+k+o,y1,q)+2,g[1]);}}}
      else for(let i=0;i<9;i++){const t=.16+i*.045,h=(f>1?7:5)-Math.abs(i-4)*.6;p.poly([[X_(t)-1.6,Y(t)-6],[X_(t)+.8,Y(t)-6-h],[X_(t)+2.6,Y(t)-6]],b[i&1?2:1]);}   // a crest, for best
      const ey=y+k-3.4,ex=ax?9:10;if(ax){p.ell(ex,ey+.6,1.8,2,'#281820');p.set(ex-1,ey,'#ffffff');}else{p.ell(ex,ey,3,3,'#f8d048');p.ell(ex-.5,ey+.2,1.3,2.2,'#181420');p.set(ex-1.6,ey-1.4,'#ffffff');}
      if(f===3){p.poly([[2,y-1],[9,y+1],[3,y+8]],'#8c2838');p.line(4,y+6,9,y+3,'#f08090');}else if(f===2)p.ell(5,y+k+2.6,1.6,1.8,'#8c2838');else{p.curve(3.6,y+1.4,7,y+4.6,14,y+1.4,ax?'#a84868':'#28301c');}
      if(ax&&f!==3){p.ell(13,y+k+1.6,1.6,1,'#f088a0');}if(f===2&&!ax)p.line(6,ey-4.4,13,ey-3,'#20241c',1.4);p.outline();});},

  // ── a crayfish. In a hurry it goes backward ──
  crayfish(f,red){return this.im('cray'+f+(red?'r':''),84,48,p=>{const b=ramp(red?'#d84030':'#7c7048'),q=ramp(red?'#f08050':'#a88c58'),y=26,w=f===1?1:-1;
      if(f===3){for(let i=0;i<4;i++)p.line(24+i*7,y+4,14+i*6,y+13,b[1],2);p.limb([[24,y],[12,y-3],[6,y-2]],2.4,2.6,b);p.limb([[24,y+4],[12,y+7],[6,y+8]],2.4,2.6,b);p.ball(4,y-3,5,3,q);p.ball(4,y+9,5,3,q);}
      else for(let i=0;i<4;i++){const x=27+i*7,s=(i&1?w:-w)*2;p.limb([[x,y+4],[x-3+s,y+11],[x-5+s,y+17]],1.6,1,b);}
      // the tail: rings, and a fan
      const T=f===3?[[42,y],[52,y+2],[60,y+7],[62,y+13]]:[[42,y],[54,y-1],[64,y+2],[70,y+6]];for(let i=3;i>=0;i--)p.ball(T[i][0],T[i][1],7.4-i*1.1,7-i*1.1,b,{dither:.3});for(let i=0;i<4;i++)p.curve(T[i][0]+2,T[i][1]-6+i,T[i][0]+5-i*.4,T[i][1],T[i][0]+2,T[i][1]+6-i,b[0]);
      if(f===3){for(const a of[-5,-1,3])p.poly([[60,y+15],[54+a,y+22],[60+a,y+23]],q[2]);}else for(const a of[-6,0,6])p.poly([[73,y+6],[82,y+4+a],[82,y+9+a]],q[2]);
      p.ball(30,y-1,16,9,b,{dither:.4,spec:'#ffffff80'});p.poly([[18,y-6],[7,y-5],[18,y-1]],b[2]);p.curve(32,y-9,37,y,32,y+8,b[0]);p.clip();p.ell(28,y-7,10,2,b[4]);p.unclip();
      p.curve(12,y-4,-2,y-10,4,2,b[1]);p.curve(12,y-3,2,y-16,14,3,b[1]);
      if(f!==3){const o=f===2?1:0;for(const s of[1,-1]){const cx=12-(o?1:0),cy=y+(s>0?6:-4)-(o?10+s*3:0);p.limb([[24,y+2],[17,y+(s>0?8:0)-(o?5:0)],[cx+3,cy+3]],2.4,2.6,b);p.ball(cx,cy,7.6,5,q,{rot:o?.9:.2,dither:.3});p.poly(o?[[cx-3,cy-3],[cx-4,cy-13],[cx+1,cy-6]]:[[cx-4,cy-2],[cx-12,cy-1+w],[cx-5,cy+1]],q[3]);p.poly(o?[[cx+2,cy-4],[cx+5,cy-12],[cx+6,cy-3]]:[[cx-4,cy+2],[cx-11,cy+5],[cx-3,cy+5]],q[2]);p.line(cx-2,cy-1,o?cx+1:cx-7,o?cy-7:cy+1,'#381810');}}
      p.line(17,y-7,15,y-11,b[1],2);p.ell(14.4,y-12,3,3,'#ffffff');p.ell(13.8,y-12,1.5,1.9,'#181018');p.set(13,y-13,'#ffffff');if(f===2)p.line(10,y-16.4,18,y-15,'#281410',1.4);p.outline();});},
  /** Where he lives: a pipe, or a hole between stones */
  den(L){return this.of(L,'den',70,40,p=>{const k=(c,q=.35)=>mixHex(c,L.tones[6],q);if(L.id==='neon'){const b=ramp(k('#a86848'));for(let j=0;j<26;j++)p.rect(0,8+j,56,1,b[clamp(3.8-Math.abs(j/26-.28)*4.6,0,4)|0]);p.rect(50,5,9,32,b[2]);p.rect(50,5,2,32,b[4]);p.rect(57,5,2,32,b[0]);p.ell(58,21,5,14,b[0]);p.ell(59,21,3.4,11,'#0c0818');}
      else{const s=ramp(k('#8c8474'));for(const[x,y,r]of[[8,28,13],[26,31,11],[44,30,10],[10,12,11],[30,8,10],[50,12,8]])p.ball(x,y,r*1.25,r,s,{dither:.3});p.ell(44,20,12,9,k('#100c14',.12));}p.outline();});},

  // ── tadpoles ──
  tad(f){return this.im('tad'+f,24,14,p=>{const b=ramp('#584a44');for(let i=0;i<13;i++){const x=10+i,y=7+Math.sin(i*.55+(f?0:2.6))*(.6+i*.16);p.line(x,y-2.4+i*.12,x,y+2.4-i*.12,i<9?'#6c5c50':'#6c5c5090');}p.ball(7,7,6,4.8,b,{dither:.3});p.ell(7,10,4,1.6,'#a89880');p.ell(4,5.6,1.6,1.6,'#ffffff');p.set(3.4,5.6,'#101018');p.set(2,8.4,'#201818');p.outline();});},
  /** From the size of an ant. It has no teeth to speak of, but it doesn't look where it's going */
  bigtad(f){return this.im('bigtad'+f,92,52,p=>{const b=ramp('#6c6448'),w=f&1?1:-1,y=26;for(let i=0;i<46;i++){const x=44+i,o=y+Math.sin(i*.12+(w>0?0:2.6))*(1+i*.16),h=11*Math.sin(Math.min(1,(i+9)/44)*Math.PI)+1.4;p.line(x,o-h,x,o+h,'#a89c70c0');p.line(x,o-2.6+i*.04,x,o+2.6-i*.04,b[2]);}
      p.ball(28,y,24,18,b,{dither:.4});p.clip();p.ell(26,y+15,22,7,'#d8cca0');p.ell(30,y+11,9,5,'#c0b080');for(let i=0;i<4;i++)p.ring(29,y+11,8-i*2,4.4-i,'#94845c');for(const[a,o]of[[34,-11],[44,-3],[24,-14],[40,5],[18,-10]])p.ell(a,y+o,2.4,1.8,b[1]);p.unclip();
      p.limb([[48,y+8],[56,y+13],[53,y+18]],2.4,1.4,b);   // its first leg
      p.ell(12,y-6,6,6.4,'#f8e8a0');p.ell(10.6,y-5.4,3.4,4,'#181820');p.set(9,y-8,'#ffffff');p.set(10,y-8,'#ffffff');if(f>1)p.line(4,y-14,16,y-11,'#28241c',2);if(f>1){p.ell(6,y+5,4.4,5,'#702838');p.ell(5.6,y+6.4,2.4,2.4,'#f09098');}else{p.curve(3.4,y+4,8,y+8,14,y+4.6,'#28241c');}p.outline();});},

  // ── a swift, at work ──
  swift(f){return this.im('swift'+f,80,56,p=>{const b=ramp('#5c4c58'),y=28,up=f===0||f===2;p.poly([[54,y-2],[76,y-9],[64,y],[76,y+7],[54,y+3]],b[1]);   // a forked tail
      p.poly(f===3?[[24,y-4],[40,y-7],[72,y-20],[46,y+1]]:up?[[26,y-4],[38,y-9],[66,2],[44,y+1]]:[[26,y-2],[40,y-2],[68,y+24],[42,y+6]],b[1]);p.ball(34,y,24,7.4,b,{dither:.3});p.ball(14,y-1.4,10,7,b,{dither:.3});p.clip();p.ell(12,y+4,6,3,'#e8dcd4');p.unclip();
      p.poly(f===3?[[24,y+2],[42,y-1],[74,y+13],[42,y+7]]:up?[[22,y],[40,y-3],[58,y-26],[36,y+5]]:[[22,y+1],[40,y+1],[58,y+27],[34,y+7]],b[2]);p.line(24,y+1,f===3?70:56,f===3?y+12:up?y-23:y+24,b[4]);
      p.ell(10,y-3,2.6,2.8,'#ffffff');p.ell(9.6,y-2.8,1.6,1.9,'#181018');p.set(9,y-4,'#ffffff');if(f>1){p.poly([[7,y-3],[-1,y-1],[1,y+5],[9,y+4]],'#c84858');p.poly([[7,y-4],[0,y-2],[7,y-1]],'#383038');p.line(5,y-7.4,13,y-6,'#181018',1.4);}else p.poly([[6,y-2],[1,y],[6,y+1]],'#383038');p.outline();});},

  // ── somebody who throws sand ──
  flinger(f){return this.im('flinger'+f,60,46,p=>{const b=ramp('#a08c70'),j=ramp('#b05c30'),s=ramp((this.now&&this.now.bank)||'#d8a060'),y=f===2?20:f===3?13:26;
      if(f>1||f<2){const o=f===2?5:f===3?-3:f===1?1:0;p.limb([[20,y+4],[8,y-2-o*.6],[4,y-10+o],[9,y-15+o]],3,1.4,j);p.limb([[24,y+9],[11,y+9+o*.5],[4,y+3+o*.4],[6,y-3+o*.4]],3,1.4,j);}
      p.ball(38,y+16,17,15,b,{dither:.4});p.ball(25,y+5,9.6,8.4,b,{dither:.4});for(let i=0;i<7;i++)p.line(28+i*4,y+4-Math.sin(i*.5)*4,29+i*4,y-1-Math.sin(i*.5)*4,b[0]);p.ell(20,y+2,2.6,2.8,'#ffffff');p.ell(19.6,y+2.4,1.5,1.8,'#181018');p.set(19,y+1,'#ffffff');if(f===2)p.line(16,y-2.4,24,y-1,'#281c14',1.4);
      p.outline();p.ell(33,44,28,f===3?7:9,s[2]);p.ell(30,42,22,5,s[3]);p.ell(14,40,8,3.4,s[4]);if(f===2){p.ball(19,y-9,10,5.4,s,{dither:.4});p.ell(17,y-11,6,2.4,s[4]);}for(const[a,o]of[[8,43],[44,40],[52,44],[26,45]])p.set(a,o,s[0]);});},
  clod(){const L=this.now||{};return this.of(L.id?L:LOOKS.pit,'clod',26,24,p=>{const s=ramp(L.bank||'#d8a060');p.ball(12,12,9,8,s,{dither:.5});for(const[x,y,r]of[[5,6,3],[20,8,2.6],[18,18,3],[4,17,2]])p.ball(x,y,r,r,s);p.ell(9,8,4,2.4,s[4]);p.outline();});},

  // ── the robot that cleans the glass ──
  robot(f){return this.im('robot'+f,56,52,p=>{const b=ramp('#d8e4ec'),d=ramp('#5c6c84'),y=26;p.rect(44,y-14,8,28,d[2]);p.rect(44,y-14,2,28,d[3]);for(const o of[-14,-4,6])p.rect(50,y+o,5,8,d[1]);p.rect(50,y-14+(f&1)*3,5,2,d[4]);p.rect(50,y-2+(f&1)*3,5,2,d[4]);   // treads, on the glass
      p.ball(27,y,20,18,b,{dither:.4,spec:'#ffffff'});p.clip();p.rect(4,y+9,46,3,d[2]);p.rect(4,y+12,46,10,b[1]);p.unclip();p.rect(24,y-21,2,5,d[1]);p.ell(25,y-23,2.4,2.4,f>1?'#ff5850':'#78e8a0');
      p.ell(18,y-2,11,8.4,'#20283c');if(f>1){p.line(11,y-6,16,y-3,'#ff6858',2);p.line(25,y-6,20,y-3,'#ff6858',2);p.rect(14,y-1,3,3,'#ff6858');p.rect(20,y-1,3,3,'#ff6858');p.line(14,y+4,22,y+4,'#ff6858');}else{p.rect(13,y-4,3,5,'#78f0e0');p.rect(20,y-4,3,5,'#78f0e0');p.curve(14,y+3,18,y+5.6,22,y+3,'#78f0e0');}
      p.rect(27,y+11,9,3,'#f8d048');p.outline();});},
  /** Its brush */
  brush(f){return this.im('brush'+f,26,46,p=>{const g=ramp('#48a8d8');p.rect(17,4,6,38,'#8898a8');p.rect(17,4,2,38,'#c8d4dc');for(let i=0;i<19;i++){const y=5+i*2,l=11+((i+f)%3)*2;p.rect(17-l,y,l,2,g[(i+f)%3+1]);}p.outline();});},

  // ── what falls down ──
  /** f: 0 from the front … 3 from the side … 7 */
  penny(f){return this.im('penny'+f,30,30,p=>{const c=ramp('#d08c40'),q=Math.abs(Math.cos(f*Math.PI/8)),r=Math.max(1.6,13*q);p.ell(16,15.6,r,13,c[1]);p.ell(15,15,r,13,c[3]);if(q>.3){p.ring(15,15,r-1.4*q,11.4,c[2],1.4);p.ell(15,12,3.4*q,3.8,c[1]);p.poly([[15-6*q,22],[15-4*q,16],[15+4*q,16],[15+6*q,22]],c[1]);p.line(15-8*q,8,15-3*q,4,c[4],1.4);}else p.rect(15,3,1,24,c[4]);p.outline();});},
  /** A piece of leaf, cut by somebody with very small scissors */
  bit(f){return this.im('bit'+f,44,30,p=>{const c=ramp('#6cb048'),q=.3+.7*Math.abs(Math.cos(f*Math.PI/8));p.poly([[2,15],[10,15-10*q],[26,15-12*q],[40,15-4*q],[42,15+3*q],[30,15+11*q],[14,15+10*q]],c[2]);p.poly([[2,15],[10,15-10*q],[26,15-12*q],[40,15-4*q]],c[3]);p.ell(37,15+8*q,8,5*q,null);p.ell(12,15+11*q,6,4*q,null);p.line(2,15,42,15,c[4],1.4);for(let i=0;i<4;i++){p.line(10+i*7,15,15+i*7,15-8*q,c[1]);p.line(10+i*7,15,15+i*7,15+7*q,c[1]);}p.outline();});},

  // ── a pigeon at the edge of the water ──
  /** 0 and 1 it walks about · 2 it has a piece of bun · 3 it shakes it */
  pigeon(f){return this.im('pigeon'+f,72,64,p=>{const b=ramp('#8c98b0'),n=ramp('#509878'),k=f===1?4:f===2?2:f===3?-2:0,hx=22-(f===1?4:0),hy=20+k;p.limb([[40,48],[39,60]],1.6,1.4,ramp('#e07868'));p.limb([[48,48],[49,60]],1.6,1.4,ramp('#e07868'));for(const x of[38,48])for(const q of[-4,0,3])p.line(x,60,x+q-1,62,'#c85c50');
      p.poly([[54,36],[71,44],[68,50],[52,48]],b[1]);p.ball(42,38,18,13,b,{dither:.4});p.limb([[30,36],[25,28],[hx+2,hy+2]],9,6,n);p.clip();p.ell(29,34,6,4,'#a878b8');p.unclip();p.ball(48,36,14,9,ramp('#a8b4c8'),{dither:.3});for(const x of[46,53])p.line(x,30,x+6,42,'#404860',2);p.ball(hx,hy,7.6,7,b,{dither:.3});p.poly([[hx-6,hy-1],[hx-13,hy+3],[hx-6,hy+4]],'#584c50');p.ell(hx-5,hy-1,2,1.4,'#f8f4f0');
      p.ell(hx-1,hy-1.6,2.6,2.6,'#f89848');p.ell(hx-1.4,hy-1.4,1.2,1.4,'#181018');p.set(hx-2,hy-2,'#ffffff');if(f>1){p.ball(hx-14,hy+4+(f===3?2:0),6,4.6,ramp('#e0a860'),{dither:.3});p.ell(hx-15,hy+3,3,1.6,'#f8dca0');}p.outline();});},
  crumbs(k){return this.im('bun'+k,18,16,p=>{const b=ramp('#e0a860');p.ball(9,8,k?5:7,k?4:5.6,b,{dither:.4});p.ell(7,6,3,1.6,'#f8dca0');p.set(12,9,b[1]);p.set(6,10,b[1]);p.outline();});},
  /** The stone it stands on. It sticks out over the water */
  sill(L){return this.of(L,'sill',74,22,p=>{const b=ramp(L.bank);p.rect(0,2,74,14,b[2]);p.rect(0,2,74,2,b[4]);p.rect(0,4,74,1,b[3]);p.rect(0,14,74,2,b[1]);p.rect(6,16,68,5,b[1]);p.rect(6,20,68,1,b[0]);for(let x=22;x<74;x+=26)p.rect(x,4,1,11,b[1]);p.outline();});},

  /** What somebody lives on, or in, in a dry hole: from the wall to under its feet, which are 23 pixels from the right end. flat, a funnel, a hole with a door, a tunnel */
  ledgeOf(L,kind){const T=kind==='tunnel',W=120,H=T?46:kind==='flat'?16:34;return this.of(L,'ledge_'+kind,W,H,p=>{const b=this.earth(L),k=(c,q=.2)=>mixHex(c,L.tones[4],q),dk=mixHex(L.tones[8],'#000000',.2),F=this.F;
      if(T){for(let x=0;x<W;x++){const e=x>W-14?Math.sqrt(1-Math.pow((x-W+14)/14,2)):1,h=(17+vnoise(x*.09,3,5)*3)*e;F.rect(p,x,22-h,1,h*2,dk);if(e>.4){F.rect(p,x,22+h-2,1,4,k(b[2]));F.rect(p,x,22+h-2,1,1,k(b[3]));F.rect(p,x,22-h-1,1,2,k(b[0],.3));}}for(let i=0;i<6;i++)F.ell(p,8+i*17,40+hash2(i,2)*2,3,2,k(b[3]));return;}
      const top=x=>{const e=W-23;if(kind==='funnel'){const q=Math.abs(x-e)/21;return q<1?Math.round((1-q)*13):0;}return Math.round(vnoise(x*.12,1,9)*1.6);};
      for(let x=0;x<W;x++){const y=top(x),e=x>W-7?Math.sqrt(1-Math.pow((x-W+7)/7,2)):1,h=(kind==='flat'?11:kind==='funnel'?24-y*.5:26)*e+Math.sin(x*.3)*1.2-(1-x/W)*-3;F.rect(p,x,y+1,1,Math.max(2,Math.min(H-y-2,h)),k(b[1]));F.rect(p,x,y+1,1,3,k(b[2]));F.rect(p,x,y+1,1,1,k(b[4]));if(kind==='funnel'&&y>0)F.rect(p,x,y+2,1,2,k(b[x<W-23?3:1]));}
      if(kind==='hole'){const x=W-23;F.ell(p,x,3,20,4,k(b[3]));F.ell(p,x,4,16,3,dk);for(let y=4;y<27;y++)F.rect(p,x-13+(y>20?y-20:0),y,26-(y>20?(y-20)*2:0),1,dk);F.rect(p,x-14,5,1,20,'#e8e4d8a0');F.rect(p,x+13,5,1,20,'#e8e4d8a0');}   // lined with silk
      for(let i=0;i<9;i++)p.set(6+i*12,6+hash2(i,4)*4,k(b[i&1?0:3]));});},
});
