'use strict';
// ─────────────────────────────────────────────────────────────
// strider.js — THE WATER STRIDER REGATTA (chapter 2). One long lake, four racers, one cheat.
//   Scenes.push('strider',{must:true}) → {win,score,max}
//
// Every 44 frames a ripple leaves your strider. Row when it touches the ring and you shoot forward.
// Up and down steer round the lake; lily pads and ramps throw you in the air, where A is a trick.
// Pond King Sal has made a decree about what counts as a bug.
// Needs MiniFrame (cicada.js) for menus, pause, results and particles.
// ─────────────────────────────────────────────────────────────
(()=>{
  const {view:V,W,H:HH,ring,disc}=MiniFrame;
  const CYCLE=44;                              // frames between ripples = half a bar of the tune (164 BPM)
  const COL=24,BLOCK=12*COL,SHORE=80,TOP=102,BOTTOM=196,LANE=(BOTTOM-TOP)/4;

  // ── the course ── Built from blocks of 12 columns × 5 lanes (far bank to near bank):
  // d dewdrop · D dewdrop in the air · p lily pad · r ramp · l log · w whirligig beetles · b backswimmer · f fish
  const BLOCKS={
    rest:['','','','',''],
    line:['','','..d.d.d.d','',''],
    rise:['.........d','.......d','.....d','...d','.d'],
    fall:['.d','...d','.....d','.......d','.........d'],
    pads:['','...p..D','','.........p..D',''],
    hops:['','','p..DD.p..DD','','..........d'],
    hopsLow:['','d.........d','','p..DD.p..DD',''],
    ramp:['','','.r..DDD','','.........d'],
    logs:['..l','..l','....d.d','........l','........l.'],
    logs2:['..d.d....l','','..l......d','..l','......d.'],
    jump:['','.....l','.r..DlDD','.....l',''],
    whirl:['','...w','......d.d','.........w',''],
    whirl2:['.d....w','','..w....d.d','','........w'],
    whirl3:['','','.w..d..d..w','','.....p..D'],
    back:['','','...b..d','.........b','.d'],
    back2:['...b','','.d..d...b','','..d..b'],
    fish:['','...f....d','','.d.......f',''],
    fish2:['........f','.d..d','...f','.......d..d','.....f'],
    ramps:['..r...DDD','','','.....r...DDD',''],
    finale:['..d.d.d','','.r..DDDD','','..d.d.d'],
  };
  const STRETCHES=[
    ['rest','line','pads','rise','logs','line','hops','ramp','fall','logs2'],
    ['line','whirl','hopsLow','whirl2','ramp','pads','whirl3','hops','whirl','rise'],
    ['fish','back','logs','fall','fish2','jump','back2','hopsLow','fish','logs2'],
    ['ramps','whirl2','hops','jump','fish','ramps','back2','whirl','finale','rest']];
  const START=52,LENGTH=STRETCHES.flat().length*BLOCK;    // 11 520 pixels, a bit over a minute
  const SIZE={p:[21,8],r:[17,10],l:[22,6],w:[15,9],b:[13,7],f:[17,8]}; // half width, half depth of whatever you can touch
  function buildCourse(easy){const out=[];let bad=0;
    STRETCHES.flat().forEach((name,b)=>BLOCKS[name].forEach((row,lane)=>[...row].forEach((k,c)=>{if(k==='.')return;
      if('lwbf'.includes(k)&&easy&&bad++%2)return;                                            // easy: every other hazard stays at home
      out.push({k,x:b*BLOCK+c*COL+12,y:TOP+lane*LANE,z:k==='D'?26:0,n:0,t:Math.floor(hash2(b,c,lane)*200)});})));
    return out.sort((a,b)=>a.x-b.x);}

  // ── the tune ── A surf rock blues, one jingle per ripple: the beat you row to is the beat you hear.
  const CHORDS='C C C C F F C C G F C G'.split(' ');
  const LEAD=['E5 G5 . E5','C5 . D5 E5','G5 G5 . E5','D5 . C5 .','A5 . G5 F5','A4 C5 F5 .','E5 G5 C6 .','G5 . E5 .','D5 . B4 D5','C5 . A4 C5','E5 D5 C5 .','. G4 A4 B4'];
  function band(cycle,last){const i=((cycle%12)+12)%12,ch=CHORDS[i],lap=Math.floor(cycle/12)%2;
    if(cycle<0)return Sfx(MiniFrame.tune('race count',{bpm:163.6,beats:2,tracks:{d:{kit:1,vol:.7}},A:{bars:1,d:{i:'x...x...'}}}));
    Sfx(MiniFrame.tune(['race',i,lap,last].join(' '),{bpm:163.6,key:'C',beats:2,vol:.8,tracks:{d:{kit:1,vol:.5},b:{inst:'bass',at:'E1',vol:.5},g:{inst:'guitar',at:'E3',vol:.3,verb:.3},l:{inst:last?'brass':'guitar',vol:.55,verb:.4,chorus:.4}},
      A:{bars:1,ch,d:Object.assign({k:'x.......',s:'....x.x.',h:'x.x.x.x.'},i===11?{t:'xx..',m:'..xx',l:'....xx',s:'......xx'}:{},i%4===0?{C:'x.......'}:{},last?{j:'xxxxxxxx'}:{}),b:'1 5 8 5',g:'. x . x',l:lap&&!last&&i%4>1?'':LEAD[i]}}));}

  // ── sprites ── cached; everything that races faces right
  const cache={};const once=(k,fn)=>cache[k]||(cache[k]=fn());
  /** Little rings where feet dent the water, painted behind the finished sprite */
  const dents=(p,pts)=>{p.behind=true;for(const[x,y]of pts){p.ring(x,y+1,4.5,1.8,'#d8fff4');p.ell(x,y+1,2.5,.8,'#1c6a80');}p.behind=false;};

  /** Water strider: a needle on six long legs. fr 0 reaching forward · 1 pulling · 2 gliding */
  const strider=(c,fr)=>once('st'+c+fr,()=>pxCanvas(80,50,p=>{const r=ramp(c),leg=ramp(mixHex(c,'#30242c',.55)),fx=[62,42,22][fr],mx=(44+fx)/2;
    p.limb([[42,26],[mx,13],[fx,17]],1.5,.8,leg);p.limb([[32,26],[22,15],[9,19]],1.5,.8,leg);p.limb([[55,24],[62,20],[67,22]],1.2,.8,leg);
    p.ball(37,27,19,4.6,r);p.ball(48,25.5,8,4.8,r);p.clip();p.line(20,25,52,23,r[4]);for(const x of[26,31,36])p.rect(x,22,1,10,r[1]);p.unclip();
    p.ball(58,24,5,4.4,r);p.ball(60,22.5,2.6,2.8,ramp('#3a2430'));p.set(60,21,'#fff');p.set(61,21,'#fff');p.curve(61,20,65,12,72,13,leg[1]);p.curve(60,20,61,11,67,8,leg[1]);
    p.limb([[44,28],[mx,25],[fx+2,42]],1.8,.9,leg);p.limb([[33,29],[21,27],[7,41]],1.8,.9,leg);p.limb([[56,27],[64,29],[68,33]],1.4,.9,leg);
    p.outline();dents(p,[[fx,17],[9,19],[67,22],[fx+2,42],[7,41],[68,33]]);}));
  /** Barb's giant water bug: a flat brown dinner plate with arms like nutcrackers */
  const waterbug=fr=>once('wb'+fr,()=>pxCanvas(80,50,p=>{const r=ramp('#9a6a38'),leg=ramp('#6a4424'),fx=[50,36,20][fr];
    p.limb([[36,22],[(36+fx)/2,12],[fx,14]],2,1.4,leg);p.limb([[24,24],[14,15],[6,18]],2,1.6,leg);
    p.ball(36,28,27,10,r);p.clip();p.line(34,18,52,30,r[1]);p.line(35,38,52,29,r[1]);p.line(10,28,34,28,r[1]);p.poly([[8,24],[20,27],[8,32]],r[3]);p.unclip();
    p.ball(61,27,6,6.5,r);p.ball(64,24,2.6,2.8,ramp('#2a2028'));p.set(64,23,'#fff');p.ball(63,31,2.2,2.2,ramp('#2a2028'));
    p.limb([[56,33],[66,38],[72,34],[68,28]],2.8,1.6,leg);p.limb([[58,22],[67,17],[72,21]],2.2,1.2,leg);
    p.limb([[36,35],[(36+fx)/2,37],[fx+2,44]],2.4,1.8,leg);p.limb([[24,34],[14,37],[5,42]],2.4,2,leg);p.outline();dents(p,[[fx+2,44],[5,42]]);}));
  /** Tomi's water boatman: regulation size, regulation stripes */
  const boatman=fr=>once('bm'+fr,()=>pxCanvas(80,50,p=>{const r=ramp('#c8a850'),leg=ramp('#8a6a30'),fx=[58,40,20][fr];
    p.limb([[40,24],[(40+fx)/2,13],[fx,16]],1.6,1.8,leg);p.ball(38,27,21,7.5,r);p.clip();for(let x=16;x<56;x+=5)p.line(x,18,x+4,36,ramp('#6a5428')[1]);p.rect(14,31,50,6,r[1]);p.unclip();
    p.ball(58,26,5.5,6,ramp('#e0c878'));p.ball(60,25,3,4.2,ramp('#b83828'));p.set(60,23,'#fff');p.limb([[54,31],[62,35],[66,33]],1.4,1,leg);p.limb([[42,31],[(42+fx)/2,33],[fx+2,43]],2,2.2,leg);p.outline();dents(p,[[fx+2,43],[66,34]]);}));
  /** Decree no. 1 */
  const rowboat=fr=>once('rb'+fr,()=>pxCanvas(80,50,p=>{const w=ramp('#b87838'),fx=[60,42,22][fr];p.limb([[40,22],[fx,13]],1.2,1.2,ramp('#d8b070'));p.ball(fx,13,4,2,ramp('#d8b070'));
    p.gpoly([[8,20],[70,17],[63,36],[18,36]],w,{from:[8,16],to:[20,38]});p.clip();p.rect(8,25,66,1,w[1]);p.rect(8,30,66,1,w[1]);p.unclip();p.gpoly([[8,20],[70,17],[66,22],[13,24]],ramp('#5a3418'),{from:[8,16],to:[70,26]});p.line(8,20,14,24,w[4]);p.line(14,24,66,22,w[4]);p.line(66,22,70,17,w[4]);
    p.sprite(56,25,['g.g.g','ggggg','ggggg'],{g:'#f8d048'});p.limb([[42,26],[fx+2,40]],1.4,1.4,ramp('#d8b070'));p.ball(fx+2,41,5,2.4,ramp('#d8b070'));p.outline();}));
  /** Decree no. 2. fr flickers the propeller spray. */
  const motorboat=fr=>once('mb'+fr,()=>pxCanvas(92,50,p=>{const r=ramp('#e83c34'),gr=ramp('#8a92a8');p.gpoly([[2,10],[14,9],[15,25],[3,26]],gr,{from:[2,8],to:[14,28]});p.rect(4,13,9,2,'#f8d048');p.limb([[8,24],[7,36]],1.8,1.4,gr);
    p.gpoly([[12,18],[60,17],[88,14],[72,36],[18,36]],r,{from:[14,14],to:[24,40]});p.clip();p.gpoly([[12,27],[88,23],[80,31],[12,33]],ramp('#f8d048'),{from:[12,22],to:[12,34]});p.unclip();p.gpoly([[18,18],[58,17],[54,21],[21,22]],ramp('#4a2028'));
    p.gpoly([[54,17],[62,8],[66,8],[64,17]],ramp('#b8ecf8'));p.sprite(30,26,['w..w..w','ww.w.ww','wwwwwww','wwwwwww'],{w:'#fff8e0'});p.outline();
    p.behind=true;for(let i=0;i<14;i++)p.ball(2+hash2(i,fr)*10,30+hash2(i,fr,2)*14,2+hash2(i,fr,3)*3,2,['#a8dce8','#d8f8f8','#e8ffff','#ffffff','#ffffff']);p.behind=false;}));

  const pad=k=>once('pad'+k,()=>pxCanvas(50,30,p=>{const r=ramp(['#4caa48','#5cb850','#3c9a58'][k]);p.ell(25,19,22,8.5,r[0]);p.ell(25,17,22,8.5,r[2]);p.clip();p.ell(24,15.5,18,6,r[3]);p.ell(23,15,12,3.6,r[2]);
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2+.3;p.line(25,17,25+Math.cos(a)*21,17+Math.sin(a)*8,r[1]);}p.unclip();for(let y=17;y<30;y++)for(let x=25;x<50;x++)if(p.get(x,y)&&Math.abs((x-25)-(y-17)*1.6)<(y-17)*.5+1)p.d[y*50+x]=0;
    if(k===1){const f=ramp('#f890b8');for(const[x,y,q]of[[10,9,-.5],[18,9,.5],[14,7,0]])p.ball(x,y,2.6,5,f,{rot:q});p.ball(14,11,5,3,f);p.ball(14,9,1.6,1.6,ramp('#f8d048'));}p.outline();}));
  const rampArt=()=>once('ramp',()=>pxCanvas(50,40,p=>{const w=ramp('#d89850');p.gpoly([[37,19],[45,6],[45,24],[37,37]],ramp('#8a5428'));p.gpoly([[2,34],[37,19],[37,37]],ramp('#a86c34'));p.gpoly([[2,34],[37,19],[45,6],[10,21]],['#a86428','#d08c40','#e8b060','#f4c878','#fce0a0'],{from:[30,2],to:[2,60]});
    p.clip();for(let i=0;i<4;i++){const x=9+i*8,y=28-i*3.4;p.line(x-4,y+6,x+4,y-7,w[1]);}for(const[x,y]of[[15,25],[27,20]])for(let q=0;q<3;q++){p.line(x+q,y+5-q*.4,x+6+q,y-2,'#fff4b0');p.line(x+6+q,y-2,x+3+q,y-6,'#fff4b0');}p.unclip();p.line(37,37,37,20,w[4]);p.outline();}));
  const logArt=()=>once('log',()=>pxCanvas(54,24,p=>{const r=ramp('#8a5a34');p.limb([[6,14],[46,13]],6.5,6.5,r);p.clip();for(const y of[10,14,17])for(let x=4+y%5;x<44;x+=11)p.line(x,y,x+6,y,r[1]);p.unclip();p.ball(47,13,3.6,6.4,ramp('#e0b880'));p.ring(47,13,1.6,3.4,'#a87848');p.ball(17,8,8,2.6,ramp('#5cb048'));p.limb([[29,8],[29,4]],1.2,1.2,ramp('#f4ecd8'));p.ball(29,3,3.4,2,ramp('#e85848'));p.outline();
    p.behind=true;p.ell(27,20,26,3,'#bff0ec');p.behind=false;}));
  const whirligig=fr=>once('wg'+fr,()=>pxCanvas(18,16,p=>{for(const x of[4,8,12])for(const y of[1,14])p.line(8.5,8,x+(fr?1:-1)*(y>8?1:-1),y,'#e8a838');p.ball(8.5,8,6,4.4,ramp('#39466e'),{spec:'#e8f8ff'});p.set(6,6,'#fff');p.set(5,7,'#b8d8ff');p.outline('#141830');}));
  /** Backswimmer: a beetle-boat that does everything on its back */
  const backswimmer=fr=>once('bs'+fr,()=>pxCanvas(40,30,p=>{const r=ramp('#d8c8a0'),l=ramp('#b85040');const x=[12,26][fr];p.limb([[20,12],[(20+x)/2+2,5],[x,3]],1.3,1.6,l);p.ball(20,15,13,5.4,r);p.clip();p.line(8,15,32,15,r[1]);for(const q of[14,18,22,26])p.rect(q,11,1,9,r[1]);p.unclip();
    p.ball(8,14.5,3.6,4,ramp('#8a5040'));p.ball(7,13,2,2.2,ramp('#e83828'));p.set(6,12,'#fff');p.limb([[20,18],[(20+x)/2+2,23],[x,27]],1.3,1.6,l);p.outline();p.behind=true;p.ring(20,16,17,8,'#c8f4f0');p.behind=false;}));
  /** A carp as long as your boat, leaping to the left. a = angle in radians */
  const fishArt=a=>once('fish'+a,()=>pxCanvas(60,56,p=>{const r=ramp('#f4ead8'),o='#f07830',q=(x,y)=>[30+x*Math.cos(a)-y*Math.sin(a),28+x*Math.sin(a)+y*Math.cos(a)];
    p.gpoly([q(14,-1),q(27,-10),q(23,0),q(27,9),q(14,3)],ramp(o));p.gpoly([q(-4,-7),q(6,-14),q(11,-5)],ramp(o));p.ball(30,28,19,8.5,r,{rot:a});p.clip();for(const[x,y,s]of[[-9,-5,6],[4,-4,7],[13,2,4]]){const[u,v]=q(x,y);p.ball(u,v,s,s*.75,ramp(o),{rot:a});}for(let i=0;i<4;i++){const[u,v]=q(-4+i*5,3);p.ring(u,v,2.2,2.2,r[1]);}p.unclip();
    p.gpoly([q(-4,5),q(4,13),q(6,5)],ramp(o));{const[u,v]=q(-13,-1);p.ball(u,v,2.4,2.4,ramp('#fffbe8'));p.rect(Math.round(u)-1,Math.round(v)-1,2,2,'#181420');}const m=q(-19,2);p.set(m[0],m[1],'#a04030');p.outline();}));
  const dew=fr=>once('dew'+fr,()=>pxCanvas(12,14,p=>{const y=fr===1?6:7;p.gpoly([[5.5,y-6],[8,y-2],[3,y-2]],ramp('#70d8f8'));p.ball(5.5,y+.5,3.8,3.6,ramp('#58c8f8'));p.rect(4,y-1,2,2,'#fff');if(fr===2)p.sprite(6,0,['.w.','www','.w.'],{w:'#fff'});p.outline('#1a5a90');}));
  /** Frogs: fans on the shore, and the referee with his flag. up = arm in the air */
  const frog=(k,up)=>once('fr'+k+up,()=>pxCanvas(22,24,p=>{const r=ramp(['#5cb848','#e0a838','#48a8a0','#9a70c8'][k]);p.ball(11,17,7,5.4,r);p.ball(11,12,7.4,5,r);p.ball(6.5,8,2.8,2.8,r);p.ball(15.5,8,2.8,2.8,r);for(const x of[6,15]){p.rect(x,7,2,2,'#1a1c2c');p.set(x,7,'#fff');}p.ball(11,18.5,4.5,3.4,ramp('#f0f4c0'));
    if(up){p.rect(8,13,7,3,'#8a2838');p.rect(9,15,5,1,'#f08088');p.limb([[17,16],[20,6]],1.2,1,r);}else p.rect(7,14,9,1,r[0]);p.limb([[5,20],[2,22]],1.4,1,r);p.limb([[17,20],[20,22]],1.4,1,r);p.outline();}));

  // ── the lake ── four moods along the way: harbour at noon, lily garden, misty reeds, sunset at the palace
  const MOODS=[
    {sky:['#4aa8f0','#8ad4fa','#d8f4fc'],hill:'#7cc4a8',deep:'#1c7cae',mid:'#30a4c4',light:'#7ce0dc'},
    {sky:['#58b8ec','#a0e0ec','#f0fae0'],hill:'#68b868',deep:'#187a80',mid:'#2ca48c',light:'#88e4a8'},
    {sky:['#6a98a8','#a8c4b8','#e0e4c8'],hill:'#4a8068',deep:'#1c5a60',mid:'#2e7e72',light:'#78bc98'},
    {sky:['#6a4a98','#f08078','#ffd888'],hill:'#8a5080',deep:'#3c3a80',mid:'#a05888',light:'#ffc070'}];
  const bands=(cols,t,x,y)=>{const v=clamp(t,0,.999)*(cols.length-1)*3,i=Math.floor(v+BAYER[(y&3)*4+(x&3)]*.9),a=Math.min(cols.length-2,Math.floor(i/3));return mixHex(cols[a],cols[a+1],clamp(i/3-a,0,1));};
  const skyArt=m=>once('sky'+m,()=>pxCanvas(W,SHORE,p=>{const c=MOODS[m];for(let y=0;y<SHORE;y++)for(let x=0;x<W;x++)p.set(x,y,bands(c.sky,y/SHORE,x,y));
    if(m===3){p.ball(176,58,15,15,['#ffb060','#ffd070','#ffe898','#fff8d0','#fffbe8']);for(const[x,y,w]of[[150,50,44],[168,58,60],[120,66,50]])p.rect(x,y,w,1,'#ffb878');}
    const cl=ramp(['#e8f8ff','#eefafc','#d0dcd8','#f8a890'][m]);for(const[x,y,s]of[[40,34,1],[118,24,.8],[206,38,1.1]])for(const[a,b,q]of[[-12,2,6],[-3,-2,8],[8,0,7],[16,3,4]])p.ball(x+a*s,y+b*s,q*s*1.3,q*s*.7,cl);
    const h=ramp(c.hill);for(let x=0;x<W;x++){const t=Math.round(64-6*Math.sin(x*.026+m)-4*Math.sin(x*.06+m*2));for(let y=t;y<SHORE;y++)p.set(x,y,y<t+1?h[4]:mixHex(h[3],c.sky[2],.35));}}));
  const waterArt=m=>once('water'+m,()=>pxCanvas(W,HH-SHORE,p=>{const c=MOODS[m];for(let y=0;y<p.h;y++)for(let x=0;x<W;x++)p.set(x,y,bands([c.light,c.mid,c.deep],Math.pow(y/p.h,.6),x,y));}));
  /** Tileable layer of glints. The bigger dashes are nearer. */
  const glints=(m,k)=>once('gl'+m+k,()=>{const c=makeCanvas(320,HH-SHORE),g=c.getContext('2d'),r=seeded(11+k);g.fillStyle=mixHex(MOODS[m].light,'#ffffff',k?.55:.1);for(let i=0;i<(k?26:120);i++){const y=Math.floor(Math.pow(r(),.8)*(HH-SHORE)),w=Math.round((k?3:6)+y/16*(1+r()*2)),x=Math.floor(r()*320);for(const q of[x,x-320]){g.fillRect(q,y,w,1);if(y>40)g.fillRect(q+2,y+1,Math.max(1,w-5),1);}}return c;});

  // things on the far shore: name → [w,h,painter]; they stand on the waterline
  const PROPS={
    hut:[44,50,(p,k)=>{const w=ramp(['#e8c890','#98c8d8','#f0a898'][k%3]),r=ramp(['#d85848','#4a78b8','#58a060'][k%3]),s=ramp('#8a6040');for(const x of[9,20,33])p.limb([[x,34],[x,49]],1.3,1.3,s);p.grect(6,20,31,15,w);p.clip();for(let y=24;y<35;y+=4)p.rect(6,y,32,1,w[1]);p.unclip();p.rect(4,34,36,2,s[2]);
      p.gpoly([[2,21],[10,7],[33,7],[41,21]],r,{from:[4,5],to:[30,26]});p.clip();for(let y=10;y<21;y+=4)for(let x=(y%8?0:3);x<44;x+=6)p.rect(x,y,1,3,r[1]);p.unclip();p.rect(11,24,7,7,'#ffe890');p.rect(14,24,1,7,s[1]);p.rect(11,27,7,1,s[1]);p.grect(25,23,8,12,ramp('#7a4a2c'));p.set(31,29,'#f8d048');p.outline();}],
    pier:[70,24,p=>{const s=ramp('#a87848');for(let x=6;x<68;x+=14)p.limb([[x,10],[x,23]],1.2,1.2,s);p.grect(1,8,68,4,s);p.clip();for(let x=4;x<70;x+=6)p.rect(x,8,1,4,s[1]);p.unclip();p.outline();}],
    bunting:[80,34,p=>{const s=ramp('#8a6040');p.limb([[3,2],[3,33]],1,1.4,s);p.limb([[76,2],[76,33]],1,1.4,s);for(let i=0;i<9;i++){const x=6+i*8,y=4+Math.sin(i/8*Math.PI)*8;p.rect(x-2,y-1,8,1,'#f8f4e0');p.gpoly([[x,y],[x+5,y],[x+2.5,y+6]],ramp(['#e84848','#f8c838','#48a0e0','#58b858'][i%4]));}p.outline();}],
    willow:[60,60,(p,k)=>{const t=ramp('#7a5638'),l=ramp(['#5cb050','#78b848','#4a9a68'][k%3]);p.limb([[30,59],[29,38],[32,24]],4,2.5,t);for(const[x,y,s]of[[30,16,15],[16,22,11],[45,21,12]])p.ball(x,y,s,s*.75,l);for(let i=0;i<13;i++){const x=6+i*4,h=20+hash2(i,k)*18;p.limb([[x,20+Math.abs(i-6)],[x+(i-6)*.35,24+h*.75]],2.4,1,l);}p.outline();}],
    lotus:[34,40,(p,k)=>{const f=ramp(['#f890b8','#fbe4f0','#f8c860'][k%3]),s=ramp('#4a9a50');p.limb([[17,39],[16,20]],1.6,1.6,s);p.ell(20,37,14,2.6,s[2]);for(const[x,q]of[[9,-.6],[25,.6],[13,-.3],[21,.3],[17,0]])p.ball(x,14-Math.abs(q)*-4,3.6,9,f,{rot:q});p.ball(17,18,7,4,f);p.outline();}],
    reeds:[46,56,(p,k)=>{const l=ramp(['#6a9a48','#4a8a58','#8a9a48'][k%3]);for(let i=0;i<14;i++){const x=4+i*3,h=22+hash2(i,k,4)*24;p.limb([[x,55],[x+(hash2(i,k)-.5)*8,55-h]],1.3,.6,l);if(i%4===1){p.limb([[x+1,50],[x+1,54-h]],.8,.8,l);p.limb([[x+1,60-h],[x+1,50-h]],2,2,ramp('#8a5030'));}}p.outline();}],
    bush:[40,24,(p,k)=>{const l=ramp(['#58b058','#7ab850','#4a9468'][k%3]);p.ball(12,16,11,8,l);p.ball(28,15,12,9,l);p.ball(20,11,10,8,l);if(k%2)for(const[x,y]of[[9,12],[19,7],[29,10],[24,16]])p.rect(x,y,2,2,'#fff0a0');p.outline();}],
    arch:[60,56,p=>{const s=ramp('#e8d8c0');p.grect(4,16,9,40,s,{horiz:true});p.grect(47,16,9,40,s,{horiz:true});for(let i=0;i<=40;i++){const a=Math.PI+i/40*Math.PI;p.ball(30+Math.cos(a)*21.5,18+Math.sin(a)*13,4,4,s);}p.sprite(26,0,['g..g..g','gg.g.gg','ggggggg','ggggggg','rgrgrgr'],{g:'#f8d048',r:'#e84848'});p.outline();}],
    palace:[150,78,p=>{const s=ramp('#f0dcb8'),r=ramp('#58a868'),g=ramp('#f8c838');for(const[x,w,h]of[[8,20,44],[122,20,44],[34,22,56],[94,22,56]]){p.grect(x,78-h,w,h,s,{horiz:true});p.clip();for(let y=78-h+5;y<78;y+=8)p.rect(x+(y%16?3:10),y,6,1,s[1]);p.unclip();p.ball(x+w/2,78-h,w*.72,7,r);p.ball(x+w/2,74-h,w*.4,4,r);p.limb([[x+w/2,72-h],[x+w/2,64-h]],.8,.8,s);p.gpoly([[x+w/2+1,63-h],[x+w/2+9,66-h],[x+w/2+1,69-h]],ramp('#e84848'));p.rect(x+w/2-2,88-h,5,8,'#ffe890');p.rect(x+w/2-2,88-h,5,1,'#8a6040');}
      p.grect(50,34,50,44,s);p.clip();for(let y=39;y<78;y+=8)for(let x=52+(y%16?0:5);x<100;x+=11)p.rect(x,y,6,1,s[1]);p.unclip();p.ball(75,33,32,9,r);p.ball(75,27,20,8,r);p.gpoly([[62,20],[60,8],[68,14],[75,5],[82,14],[90,8],[88,20]],g);p.rect(74,14,3,3,'#e84848');p.ball(75,68,9,14,ramp('#6a3a2c'));p.rect(66,68,19,10,'#4a2820');p.rect(75,56,1,22,'#8a5838');for(const x of[55,90]){p.rect(x,46,6,9,'#ffe890');p.rect(x,50,6,1,'#8a6040');}p.outline();}],
  };
  const prop=(name,k)=>once('prop'+name+k,()=>{const[w,h,fn]=PROPS[name];return pxCanvas(w,h,p=>fn(p,k));});
  const SHOREK=.35;                              // the shore slides by at about a third of the speed
  /** [x on the shore, name, variant], one per thing, ready to draw left to right */
  const SHORELINE=(()=>{const out=[],r=seeded(31),sets=[['hut','hut','pier','bunting','willow','bush','hut'],['lotus','willow','bush','lotus','bush','willow'],['reeds','reeds','bush','reeds','willow','reeds'],['bush','lotus','arch','bunting','bush','lotus']];
    for(let x=-10;x<LENGTH*SHOREK+260;){const m=clamp(Math.floor(x/(LENGTH*SHOREK)*4),0,3),n=sets[m][Math.floor(r()*sets[m].length)],k=Math.floor(r()*3);out.push([x,n,k]);x+=PROPS[n][0]*(.62+r()*.5);}
    const px=LENGTH*SHOREK+20;return[...out.filter(q=>q[0]+PROPS[q[1]][0]<px+20||q[0]>px+130),[px,'palace',0]];})();

  // ── the racers ──
  // seat: where the rider stands, from the middle of the sprite's waterline
  const MOUNT={mine:{art:f=>strider('#c04838',f),seat:-8},royal:{art:f=>strider('#8a58c0',f),seat:-8},bug:{art:waterbug,seat:-10},boatman:{art:boatman,seat:-9},row:{art:rowboat,seat:-5},motor:{art:(f,c)=>motorboat(c>>2&1),seat:-9},wade:{art:null,seat:9}};
  const dotCol={player:'#f04838',sal:'#f8d048',barb:'#f078a8',tomi:'#68b858'};
  const NTH=['','1st','2nd','3rd','4th'];
  const LINES={barb:['Watch your elbows, dear!','Coming through, sweetheart!','I brought sandwiches!'],tomi:['I am obeying ALL the buoys!','Rule 12: no cheating!','This counts for a badge!']};

  // the how-to pictures: 100×64 pixels, half the size of the others so that a whole racer fits in
  const scene=(g,m)=>{g.scale(.5,.5);g.drawImage(waterArt(m),0,0,100,70,0,0,100,70);};
  const racer=(g,x,y,fr,dir,ripple)=>{if(ripple){ring(g,x,y+4,38,14.5,'#ffd048');ring(g,x,y+4,38*ripple,14.5*ripple,'#fff');}g.save();g.translate(x,y);if(dir==='left'||dir==='up')g.scale(-1,1);g.drawImage(strider('#c04838',fr),-40,-28);g.restore();Chars.draw(g,'player',x-2,y-8,dir,0,{});};

  MiniFrame.define('strider',{
    title:'THE REGATTA',sub:'Any bug may enter. Any bug at all.',easyNote:'Easy mode: slower rivals, fewer things in the way.',
    how:[
      {name:'Row on the ripple',note:'Press when it touches the ring.',keys:['a'],touch:'tap the lake',pic(g,t){scene(g,0);const n=t%CYCLE;racer(g,48,42,n<4?1:n<20?2:0,'right',n<6?1:n/CYCLE);}},
      {name:'Steer',note:'Around logs, fish and beetles.',keys:['up','down'],touch:'tap where to go',pic(g,t){scene(g,1);for(let i=0;i<3;i++)g.drawImage(whirligig(t>>2&1),Math.round(76+Math.cos(t*.12+i*2.1)*11)-9,Math.round(46+Math.sin(t*.12+i*2.1)*5)-8);racer(g,40,Math.round(38+Math.sin(t*.05)*10),2,'right');}},
      {name:'Fly',note:'Pads and ramps. Press for a trick!',keys:['a'],touch:'tap in the air',pic(g,t){scene(g,3);g.drawImage(pad(1),4,38);const n=t%64,z=Math.sin(Math.min(1,n/46)*Math.PI)*22;disc(g,30+n*.6,56,18-z*.3,4,'rgba(16,40,72,.4)');racer(g,30+n*.6,Math.round(54-z),2,['right','down','left','up'][n>10&&n<38?(n>>2)&3:0]);}},
    ],
    reset(){
      this.f=-3*CYCLE-20;this.clock=this.clock||0;this.obs=buildCourse(this.easy);this.first=0;this.parts=new MiniFrame.Parts(500);this.pops=[];this.say=null;this.over=null;this.cam=-70;this.shown=0;
      const mk=(id,mount,y,v,x)=>({id,mount,x,y,z:0,vz:0,v:0,vy:0,ty:y,base:v,st:0,hurt:0,safe:0,trick:0,off:Math.floor(hash2(y)*CYCLE),talk:0});
      this.p=mk('player','mine',154,2.1,-4);this.sal=mk('sal','royal',130,3,18);this.riders=[mk('tomi','boatman',106,2.9,40),this.sal,this.p,mk('barb','bug',180,3,-26)];   // staggered, like a proper starting grid
      this.done=[];this.score=0;this.combo=0;this.best=0;this.perfects=0;this.strokes=0;this.dew=0;this.bumps=0;this.used=-9;this.waste=0;this.wasteAt=-99;this.knots=0;this.tricks=0;this.count=0;this.act=0;this.lead=0;this.steerTo=null;
      this.dewAll=this.obs.filter(o=>o.k==='d'||o.k==='D').length;this.max=this.dewAll*50+78*50+3000;
    },
    rest(){this.clock++;this.parts.tick();},

    // ── one frame ──
    /** Back from a pause: the lake holds its breath for two ripples, so you can find the beat again. */
    resume(){if(!this.over&&this.f>0)this.count=CYCLE*2;},
    tick(){if(this.count>0){this.clock++;if((this.f-this.count)%CYCLE===0)band((this.f-this.count)/CYCLE,false);this.count--;if(!Input.hold)this.finger=false;return;}
      const f=++this.f,p=this.p;this.clock++;this.parts.tick();for(const q of this.pops)q.t++;this.pops=this.pops.filter(q=>q.t<36);if(this.say&&--this.say.n<=0)this.say=null;
      if(f%CYCLE===0&&!this.over)band(f/CYCLE,p.x>LENGTH*.75);
      if(f===0){Sfx('go');Sfx('crowd');this.pop('RIBBIT!',GW/2,170,'#ffe070',1);if(this.rocket){p.v=4.2;this.pop('ROCKET START!',GW/2,205,'#90f0ff',1);}for(const r of this.riders)this.spray(r,10);}
      if(!this.over)this.input(f);
      if(f>=0){for(const r of this.riders){if(r!==p)(r===this.sal?this.salTick:this.rival).call(this,r,f);this.move(r);}this.touching();this.story();}
      const want=Math.min(p.x-74+(p.v-2)*7,LENGTH-120);this.cam+=(want-this.cam)*(f<0?.2:.12);
      for(const r of this.riders)if(!r.end&&r.x>=LENGTH){r.end=this.done.push(r);if(r===p)this.arrive();}
      if(this.over)this.ending();},
    place(){return this.p.end||1+this.riders.filter(r=>r!==this.p&&(r.end||r.x>this.p.x)).length;},
    pop(w,x,y,c,big){this.pops.push({w,x,y,c,big,t:0});},
    /** A word over somebody's head; older words make room */
    word(r,w,c){for(const q of this.pops)if(!q.big)q.y-=20;this.pop(w,(r.x-this.cam)*2,(r.y-r.z)*2-76,c);},
    talk(r,t,n=130){this.say={r,t,n};},

    input(f){const p=this.p,h=Input.hold;let go=Input.pressed('a')||Input.pressed('left')||Input.pressed('right');
      const d=(Input.held('down')?1:0)-(Input.held('up')?1:0);
      if(h&&h.y>150){if(!this.finger)go=true;this.finger=true;this.steerTo=clamp(h.y/2-4,TOP-4,BOTTOM+4);}else{if(Input.tap&&!this.finger&&Input.tap.y>150){go=true;this.steerTo=clamp(Input.tap.y/2-4,TOP-4,BOTTOM+4);}this.finger=false;}
      if(d)this.steerTo=null;
      const want=d||(this.steerTo!==null&&Math.abs(this.steerTo-p.y)>2?clamp((this.steerTo-p.y)/14,-1,1):0);
      p.vy+=((p.hurt?0:want*1.9)-p.vy)*.2;if(go)this.row(f);},
    /** A: row, or a trick in the air. The ripple touches the ring whenever f is a multiple of CYCLE. */
    row(f){const p=this.p,m=((f%CYCLE)+CYCLE)%CYCLE,late=m<CYCLE/2,d=late?m:CYCLE-m,beat=late?(f-m)/CYCLE:(f+d)/CYCLE;
      if(p.hurt)return;
      if(p.z>3){if(!p.trick){p.trick=28;this.tricks++;this.score+=100;this.flip=1;Sfx('swing',{r:1.4});this.word(p,'TRICK!','#ffb0f0');}return;}
      p.st=20;Sfx('splash',{v:.4,r:1.3});
      const off=d>(this.easy?14:10);if(f>=0&&(off||beat===this.used)){this.waste=(f-this.wasteAt>80?0:this.waste)+1;this.wasteAt=f;if(this.waste>(this.easy?3:2)){this.knot();return;}}
      if(beat===this.used)return;
      if(off){if(f<0)return;this.combo=0;if(!late&&!this.easy)this.used=beat;this.word(p,late?'LATE':'EARLY','#b8c0d8');return;}   // too early also costs you the next one
      const perfect=d<=(this.easy?7:4);this.used=beat;
      if(f<-CYCLE/2)return;if(f<14&&beat===0){if(f<=0)this.rocket=true;else p.v=4;}
      p.v=Math.min(4.6,p.v+(perfect?.9:.55));this.strokes++;this.combo++;this.best=Math.max(this.best,this.combo);if(perfect)this.perfects++;this.score+=perfect?50:20;
      if(f>0)this.word(p,perfect?'PERFECT':'GOOD',perfect?'#ffe070':'#a0f8c0');if(perfect)Sfx('timing_perfect',{v:.55,r:1+Math.min(.5,this.combo*.02)});Input.buzz(perfect?10:5);
      this.parts.add(p.x,p.y+4,{k:'ring',s:perfect?44:32,flat:.38,c:'#ffffff',life:18});this.spray(p,perfect?14:7);},
    /** Hammering A: six long legs, one short knot. */
    knot(){const p=this.p;this.waste=0;this.combo=0;this.knots++;p.hurt=54;p.v*=.45;Sfx('orbit');Input.buzz(40);this.word(p,'LEGS IN A KNOT!','#ff9090');if(this.knots<4)this.pop('One press for each ripple!',GW/2,404,'#fff4c0',2);},
    spray(r,n){this.parts.burst(r.x-22,r.y+3,n,1.7,{c:['#ffffff','#d8fff8','#a0e8f0'],vx:-.6,vy:-1.3,g:.11,life:26,k:'drop',flat:.6});},

    /** Physics shared by all four */
    move(r){if(r.st)r.st--;if(r.safe)r.safe--;if(r.trick&&--r.trick===0&&r===this.p)r.trick=-1;
      if(r.hurt)r.hurt--;const base=r.end?0:r===this.p?r.base:r.v;r.v+=(base-r.v)*(r.end?.045:r.v>r.base?.016:.05);r.x+=r.v*(r.hurt>10?.75:1);
      r.y=clamp(r.y+r.vy,TOP-4,BOTTOM+4);
      if(r.z>0||r.vz>0){r.z+=r.vz;r.vz-=.11;if(r.z<=0){r.z=0;r.vz=0;this.parts.add(r.x,r.y+4,{k:'ring',s:30,flat:.38,c:'#e8ffff',life:20});this.spray(r,12);if(r===this.p){Sfx('splash',{v:.6});if(this.flip){r.v=Math.min(4.8,r.v+.8);this.word(r,'LANDED IT!','#ffb0f0');}this.flip=0;}r.trick=0;}}
      else if(this.clock%5===0&&r.v>1)this.parts.add(r.x-26,r.y+rnd(-3,9),{vx:-.1,life:26,k:'ring',s:7,flat:.35,c:'#c8f4f0'});},
    /** Rivals stay close: a little faster when behind you, a little slower when ahead. On the home straight they put their backs into it. */
    rival(r,f){if(r.end)return;const home=this.p.x>LENGTH*.82,gap=clamp((this.p.x+(home?6:14)-r.x)/240,-1,1.7);
      const v=(this.easy?r.base-.6:r.base)+gap*(home?this.easy?.5:1.05:.65)+Math.sin(f*.011+r.off)*.18;if(!r.hurt)r.v+=(v-r.v)*.05;if((f+r.off)%CYCLE===0&&!r.z){r.st=20;this.spray(r,4);}
      if((f+r.off*3)%90===0)r.ty=rnd(TOP+4,BOTTOM-4);
      for(let i=this.first;i<this.obs.length;i++){const o=this.obs[i],dx=o.x-r.x;if(dx>90)break;if(dx<0||!'lwbf'.includes(o.k))continue;const s=SIZE[o.k][1]+9;if(Math.abs(o.y-r.ty)<s)r.ty=o.y+(r.ty<o.y&&o.y-s>TOP||o.y+s>BOTTOM?-s:s);}
      r.vy+=(clamp((r.ty-r.y)/10,-1.3,1.3)-r.vy)*.1;
      const near=Math.abs(r.x-this.p.x)<50&&Math.abs(r.y-this.p.y)<26;if(near&&!this.say&&r.talk<3&&f>200&&f-(r.said||-999)>900){r.said=f;this.talk(r,LINES[r.id][r.talk++]);}},
    /** Pond King Sal, a tragedy in four acts */
    salTick(r,f){if(r.end)return;const p=this.p,at=p.x/LENGTH;
      const act=(n,mount,line,t)=>{this.act=n;r.mount=mount;this.talk(r,line,t);this.poof(r);};
      if(this.act===0&&at>.2)act(1,'row','ROYAL DECREE! Boats are bugs!',170);
      if(this.act===1&&at>.5&&r.x<p.x+10){act(2,'motor','SO ARE MOTORBOATS!',160);Sfx('engine');Fx.shake(5,20);r.v=5.2;}
      if(this.act===2&&at>.8){this.act=3;this.fuel=0;this.talk(r,'...Who drank the gas?',120);Sfx('powerdown');}
      if(this.act===3&&++this.fuel===130){act(4,'wade','Fine! THE KING SHALL WALK!',150);}
      let v=r.base;if(this.act<2)v+=clamp((p.x+(this.act?-10:40)-r.x)/200,-1,1)*.8;if(this.act===2){v=clamp(p.v+(p.x+118-r.x)*.03,2,5.6);if(f%50===0)Sfx('engine',{v:.35});for(let i=0;i<2;i++)this.parts.add(r.x-44,r.y+rnd(-4,8),{vx:-rnd(.5,2),vy:-rnd(.6,2.4),g:.1,life:30,k:'drop',c:pick(['#ffffff','#d8fff8'])});}
      if(this.act===3){v=1.9;if(f%9===0)this.parts.add(r.x-44,r.y-14,{vy:-.6,vx:rnd(-.3,.1),life:50,s:3,c:pick(['#6a6878','#8a88a0'])});}if(this.act===4){v=1.55;r.st=0;}
      r.v+=(v-r.v)*.06;if((f+9)%CYCLE===0&&this.act<2)r.st=20;
      if(f%100===0)r.ty=rnd(TOP+8,BOTTOM-8);if(this.act===2)r.ty=TOP+30+Math.sin(f*.02)*24;r.vy+=(clamp((r.ty-r.y)/10,-1.3,1.3)-r.vy)*.1;
      if(this.act===4&&!this.knee&&p.x>r.x-6){this.knee=true;this.talk(r,"It's KNEE DEEP? All this time?!",150);}},
    poof(r){Sfx('pop');for(let i=0;i<18;i++)this.parts.add(r.x+rnd(-26,26),r.y+rnd(-18,8),{vx:rnd(-.8,.8),vy:rnd(-1.2,.1),life:rint(18,34),s:rint(2,4),c:pick(['#ffffff','#f0e8d8','#d8d0c8'])});},
    story(){const p=this.p;if(!this.sprint&&p.x>LENGTH*.83){this.sprint=true;const b=this.riders[3];if(b.x>this.cam-60&&this.act!==4)this.talk(b,'Last one home does the dishes!',120);Sfx('crowd');}
      const m=clamp(Math.floor(p.x/LENGTH*4),0,3);if(m!==this.mood&&m>0)this.pop(['','THE LILY GARDEN','THE MISTY REEDS','THE HOME STRAIGHT'][m],GW/2,404,'#fff4c0',1);this.mood=m;
      const n=this.place();if(n===1&&this.lead!==1&&this.f>200){this.pop('YOU TAKE THE LEAD!',GW/2,374,'#ffe070',1);Sfx('buff');}this.lead=n;},

    /** Everything on the water that does something when you meet it */
    touching(){while(this.first<this.obs.length&&this.obs[this.first].x<Math.min(...this.riders.map(r=>r.x))-120)this.first++;
      for(let i=this.first;i<this.obs.length;i++){const o=this.obs[i];if(o.x>this.p.x+330)break;o.t++;if(o.n)o.n--;
        if(o.k==='b')o.y=clamp(o.y0||(o.y0=o.y),TOP+14,BOTTOM-14)+Math.sin(o.t*.035)*16;
        if(o.k==='f'){if(!o.leap&&this.p.x>o.x-150){o.leap=1;}else if(o.leap&&o.leap<130){o.leap++;if(o.leap===56||o.leap===98){Sfx('splash',{r:.8});for(let q=0;q<22;q++)this.parts.add(o.x+(o.leap<60?22:-22)+rnd(-8,8),o.y,{vx:rnd(-1,1),vy:-rnd(1,3),g:.12,life:36,k:'drop',c:pick(['#ffffff','#b8f0f0'])});}}}
        for(const r of this.riders)this.meet(r,o);}
      const p=this.p;for(const r of this.riders)if(r!==p&&!r.end&&!p.z&&!r.z&&Math.abs(r.x-p.x)<34&&Math.abs(r.y-p.y)<10){const s=p.y<r.y?-1:1;p.y+=s*.7;r.y-=s*.7;if(this.clock%24===0)Sfx('bump',{v:.4});}},
    fishAt(o){const u=(o.leap-56)/42;return u<0||u>1||!o.leap?null:{x:o.x+22-44*u,z:Math.sin(u*Math.PI)*48,a:lerp(.75,-.75,u)};},
    meet(r,o){const me=r===this.p;if(o.gone)return;let dx=Math.abs(o.x-r.x),dy=Math.abs(o.y-r.y);
      if(o.k==='d'||o.k==='D'){if(me&&dx<24&&dy<13&&Math.abs(r.z-o.z)<26){o.gone=true;this.dew++;this.score+=50;Sfx('coin',{v:.6,r:1+(this.dew%8)*.08});this.parts.burst(o.x,o.y-o.z-4,8,1.5,{c:['#fff','#90e8ff'],life:20,k:'spark'});}return;}
      const[w,h]=SIZE[o.k];if(o.k==='f'){const q=this.fishAt(o);if(!q||q.z>16)return;dx=Math.abs(q.x-r.x);}
      if(dx>w+8||dy>h+2||r.z>(o.k==='l'?9:5)||r.end)return;
      if(o.k==='p'||o.k==='r'){const ramp_=o.k==='r';if(r.vz>0||(ramp_&&o.x-r.x>8))return;o.n=16;r.vz=ramp_?3.1:2.2;r.z=.5;r.v=Math.min(4.8,r.v+(ramp_?.9:.35));if(me){Sfx(ramp_?'hop':'bounce');if(ramp_)Sfx('whoosh');Input.buzz(12);}return;}
      if(r.safe||r.hurt||r.mount==='wade')return;
      const s=r.y<o.y?-1:1;r.vy=s*1.8;r.safe=me?100:160;r.hurt=o.k==='w'?44:26;r.v*=o.k==='l'?.35:.5;o.n=14;this.spray(r,14);
      if(me){this.bumps++;this.combo=0;Sfx(o.k==='w'?'orbit':'bump');Fx.shake(5,12);Input.buzz(40);this.word(r,{w:'WHEEE!',l:'BONK!',b:'EXCUSE ME!',f:'FISH!'}[o.k],'#ff9090');}},

    arrive(){const n=this.p.end;this.over={win:n===1,n:0,place:n};this.score+=[0,2000,1000,500,0][n]+(n===1?Math.max(0,Math.round((4300-this.f)/2)):0);Fx.flash('#fff8d0',20);Fx.shake(4,14);Sfx('crowd');if(n===1){Sfx('applause');this.pop('FIRST!',GW/2,170,'#ffe070',1);}else this.pop(NTH[n]+'...',GW/2,170,'#d8e0f0',1);},
    ending(){const o=this.over;o.n++;if(o.win&&o.n>70&&o.n%34===0&&!this.p.z){this.p.vz=1.7;this.p.trick=28;}if(o.win&&o.n%3===0)this.parts.add(this.cam+rnd(W),-4,{vx:rnd(-.5,.5),vy:rnd(.8,1.8),life:120,k:'bit',c:pick(['#f05878','#4aa8f4','#58d070','#f8d048','#ffffff'])});
      if(o.win&&o.n%26===1){const c=pick([['#ffe070','#fff8d0'],['#ff80b0','#ffd0e8'],['#80e0ff','#e0f8ff']]);this.parts.burst(this.cam+rnd(30,W-30),rnd(24,66),30,2,{c,g:.025,drag:.96,life:46,k:'spark'});}
      if(o.n===20)this.talk(this.p.end===1?this.sal:this.done[0],o.win?'I demand a recount!':this.done[0].id==='barb'?'Sandwiches for everyone!':this.done[0].id==='tomi'?'By the book. Every page.':'KING!',170);
      if(o.n<170)return;const row=this.perfects>=38,dewy=this.dew>=this.dewAll*.55,neat=this.bumps<=2,stars=o.win?Math.min(this.easy?2:3,1+(row?1:0)+(dewy&&neat?1:0)):0,sec=this.f/60; // rowing earns the second star, steering the third
      this.finish({win:o.win,score:this.score,max:this.max,stars,title:o.win?'YOU WIN THE REGATTA!':'SO CLOSE',
        quote:o.win?['','"By royal decree, that was very annoying."','"I had a motorboat. A MOTORBOAT."','"Perhaps... you should be king. No! Forget I said that."'][stars]:'"Second is just first with more friends," says Barb.',
        lines:[['Finished',NTH[o.place]+' in '+sec.toFixed(1)+' s'],['Perfect strokes',this.perfects],['Dewdrops',this.dew+' / '+this.dewAll],...(o.win&&stars<3?[['One more star',!row?'more perfect strokes':!dewy?'more dewdrops':!neat?'fewer bumps':'win at full speed']]:[])]});},

    // ── painting ──
    paint(hud){const g=V,c=this.clock,cam=Math.round(this.cam),u=clamp((this.cam+80)/LENGTH,0,.999)*4,m=Math.floor(u),mix=clamp((u-m-.8)/.2,0,1),two=(fn,y,x=0)=>{g.drawImage(fn(m),x,y);if(mix>0&&m<3){g.globalAlpha=mix;g.drawImage(fn(m+1),x,y);g.globalAlpha=1;}};
      g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.imageSmoothingEnabled=false;
      two(skyArt,0);two(waterArt,SHORE);
      // shore, and its reflection
      const sx=cam*SHOREK;for(const[x,name,k]of SHORELINE){const x0=Math.round(x-sx),im=(x0<W&&x0+PROPS[name][0]>0)&&prop(name,k);if(!im)continue;g.drawImage(im,x0,SHORE+3-im.height);
        g.save();g.globalAlpha=.2;g.translate(0,SHORE+3);g.scale(1,-.5);g.drawImage(im,x0,-im.height);g.restore();}
      for(let i=Math.floor(sx/58);i<=(sx+W)/58+1;i++){if(hash2(i,7)<.45)continue;const x=Math.round(i*58+hash2(i,8)*30-sx),up=(c+i*13)%40<16;g.drawImage(frog(Math.floor(hash2(i,9)*4),up?1:0),x,SHORE-14-(up?2:0));g.fillStyle='#2e7a48';g.fillRect(x+1,SHORE+7,20,2);g.fillStyle='#5cb850';g.fillRect(x+3,SHORE+6,16,2);}
      const slide=(k,off)=>{const o=((off%320)+320)%320;g.globalAlpha=k?.8:.45;for(const x of[-o,320-o])if(x<W)g.drawImage(glints(m,k),Math.round(x),SHORE);g.globalAlpha=1;};
      slide(0,cam+c*.15);if(c%40<30)slide(1,cam-c*.1);
      this.line(g,START-cam,false);this.line(g,LENGTH-cam,true);
      // everything with a place on the water, far to near
      const list=[];for(let i=this.first;i<this.obs.length;i++){const o=this.obs[i];if(o.x-cam>W+40)break;if(!o.gone&&o.x-cam>-40)list.push([o.k==='p'||o.k==='r'?o.y-12:o.y,()=>this.paintThing(g,o,o.x-cam)]);}
      for(const r of this.riders)if(r.x-cam>-60&&r.x-cam<W+60)list.push([r.y+(r.z>0?6:0),()=>this.paintRider(g,r,Math.round(r.x-cam))]);
      if(this.f<30+CYCLE)list.push([98,()=>{const up=this.f>=-4;g.drawImage(pad(0),100-cam,86);g.drawImage(frog(0,up?1:0),114-cam,78-(up?Math.round(Math.abs(Math.sin(this.f*.3))*5):0));}]);
      list.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
      this.parts.draw(g,cam,0);
      // speed lines
      if(this.p.v>3.7&&!this.over){g.fillStyle='#ffffff';for(let i=0;i<7;i++){const x=W-((c*9+i*97)%(W+80)),y=SHORE+16+hash2(i,Math.floor((c*9+i*97)/(W+80)))*118;g.globalAlpha=.4;g.fillRect(Math.round(x),Math.round(y),34,1);}g.globalAlpha=1;}
      // a few reeds slide past right in front of you
      for(let i=Math.floor(cam*1.5/330);i<=(cam*1.5+W)/330+1;i++){const x=Math.round(i*330+hash2(i,3)*120-cam*1.5);if(i>0&&x>-50&&x<W)g.drawImage(prop('reeds',i%3),x,HH-34);}
      MiniFrame.show();if(hud)this.hud();},
    /** Start and finish: a string of floats between two flag poles */
    line(g,x,chequer){if(x<-30||x>W+30)return;for(let y=SHORE+12,i=0;y<HH-8;y+=5,i++)for(let k=0;k<(chequer?3:1);k++){g.fillStyle=chequer?((i+k)&1?'#20242e':'#ffffff'):(i&1?'#e84848':'#ffffff');g.fillRect(Math.round(x+k*5-(y-SHORE)*.12),y,5,4);}
      for(const[y,h]of[[SHORE+12,40],[HH-10,46]]){const px=Math.round(x-(y-SHORE)*.12)+4;g.fillStyle='#5a3a28';g.fillRect(px-1,y-h,4,h+2);g.fillStyle='#f0e0c0';g.fillRect(px,y-h,2,h);for(let i=0;i<14;i++){const w=Math.round(Math.sin(this.clock*.15+i*.5)*1.5);for(let j=0;j<10;j++){g.fillStyle=chequer?(((i>>1)+(j>>1))&1?'#20242e':'#ffffff'):(j<5?'#e84848':'#f8d048');g.fillRect(px+3+i,y-h+1+j+w,1,1);}}}},
    paintThing(g,o,x0){const x=Math.round(x0),y=Math.round(o.y),c=o.t,bob=Math.round(Math.sin(c*.06));
      if(o.k==='p'){const sq=o.n>8?3:o.n>0?-1:0;g.drawImage(pad(Math.floor(hash2(o.x,1)*3)),0,0,50,30,x-25,y-15+sq,50,30-sq);}
      else if(o.k==='r')g.drawImage(rampArt(),x-22,y-22+bob);
      else if(o.k==='l')g.drawImage(logArt(),x-27,y-14+bob+(o.n>7?3:0));
      else if(o.k==='w'){ring(g,x,y+2,17,8,'#c8f4f0',.7);ring(g,x,y+2,11,5,'#c8f4f0',.5);for(let i=0;i<3;i++){const a=c*.13+i*2.1;g.drawImage(whirligig(c>>2&1),Math.round(x+Math.cos(a)*11)-9,Math.round(y+Math.sin(a)*5)-8);}}
      else if(o.k==='b')g.drawImage(backswimmer(c>>4&1),x-20,y-16);
      else if(o.k==='f'){const q=this.fishAt(o);if(!q){if(o.leap>98)return;const k=o.leap?clamp(o.leap/56,.3,1):.3+.05*Math.sin(c*.1);disc(g,x+Math.sin(c*.05)*(o.leap?2:7),y,20*k,8*k,'rgba(16,40,60,.45)');if(o.leap>10){ring(g,x,y,22,9,'#ffb0a0',(c>>2&1)?1:.3);if(c>>2&1){g.fillStyle='#fff';g.fillRect(x-1,y-12,3,7);g.fillRect(x-1,y-3,3,2);}}}
        else{const fx=Math.round(q.x-o.x+x);disc(g,fx,y+2,14,5,'rgba(16,40,60,.35)');const a=[.75,.4,0,-.4,-.75].reduce((b,v)=>Math.abs(v-q.a)<Math.abs(b-q.a)?v:b,9);g.drawImage(fishArt(a),fx-30,Math.round(y-q.z)-34);}}
      else{const z=o.z?o.z+Math.round(Math.sin(c*.08)*2):0;if(o.z){g.globalAlpha=.35;disc(g,x,y+2,4,1.6,'#103048');g.globalAlpha=1;}g.drawImage(dew((c>>3)%5===0?2:(c>>4)&1),x-6,y-10-z);}},
    paintRider(g,r,x){const y=Math.round(r.y),z=Math.round(r.z),M=MOUNT[r.mount],me=r===this.p,fr=r.st>16?1:r.st>0?2:0,seat=M.seat+Math.round(Math.sin(this.clock*.09+r.off)*.7);
      if(r.safe&&me&&!r.hurt&&(this.clock>>2&1))return;
      const spin=r.hurt>8&&!z?(this.clock>>2)&3:r.trick>4?(r.trick>>2)&3:0,dir=['right','down','left','up'][spin],flip=spin===2||spin===3;
      if(z){g.globalAlpha=.35;disc(g,x,y+4,Math.max(12,26-z*.3),Math.max(3,8-z*.1),'#103048');g.globalAlpha=1;}
      else{g.save();g.globalAlpha=.22;g.translate(0,2*(y+3));g.scale(1,-1);Chars.draw(g,r.id,x,y+seat,dir,0,{});g.restore();}
      if(me&&!z&&!r.hurt&&!this.over)this.paintRipple(g,x,y+4);
      if(M.art){const im=M.art(fr,this.clock);g.save();g.translate(x,y-z);if(flip)g.scale(-1,1);g.drawImage(im,-Math.round(im.width/2),-28);g.restore();Chars.draw(g,r.id,x-(me?2:0),y-z+seat,dir,r.st>12?1:0,{});}
      else{const step=(this.clock>>3)%4;g.save();g.beginPath();g.rect(x-20,y-60,40,62);g.clip();Chars.draw(g,r.id,x,y+seat,'right',step,{});g.restore();ring(g,x,y+2,9+step%2*2,3,'#e8ffff');}},
    /** The beat: a ripple grows from the strider and touches the bright ring exactly when it is time to row. */
    paintRipple(g,x,y){const n=(((this.f-this.count)%CYCLE)+CYCLE)%CYCLE,u=n/CYCLE,hot=n<5||n>CYCLE-6;for(const q of[0,1])ring(g,x,y+q,38+q*.5,14.5,hot?'#fff080':'#ffd048',hot?1:.8);if(hot)ring(g,x,y,40,15.5,'#ffffff');
      ring(g,x,y,38*u,14.5*u,'#ffffff');if(u>.12)ring(g,x,y,38*u-1,14.5*u-.6,'#e0fffa');},

    hud(){const f=this.f,p=this.p,n=this.place();
      UI.panel(8,6,86,36,'glass');T(NTH[n],51,33,28,n===1?'#ffe070':'#f8f6e8','center','bold');
      // the course, with everybody on it
      const x0=112,w=236,at=r=>x0+w*clamp(r.x/LENGTH,0,1);cutRect(x0-10,14,w+24,16,'#12141f',4);for(let i=0;i<4;i++){X.fillStyle=MOODS[i].mid;X.fillRect(x0+i*w/4,18,w/4,8);}for(let i=0;i<4;i++){X.fillStyle=i&1?'#fff':'#20242e';X.fillRect(x0+w,14+i*4,4,4);}
      for(const r of[...this.riders].sort((a,b)=>(a===p)-(b===p))){const q=r===p?8:6,x=at(r);cutRect(x-q,22-q,q*2,q*2,'#12141f',3);cutRect(x-q+2,22-q+2,q*2-4,q*2-4,dotCol[r.id],2);}
      TO(this.score,428,32,24,'#fff','right','bold');
      if(this.combo>2)TO(this.combo+' in a row',14,64,20,'#fff0a0','left','bold');
      if(this.count>0){const k=Math.ceil(this.count/CYCLE),u=1-(this.count%CYCLE||CYCLE)/CYCLE;TO(k,GW/2,150,Math.round(40+20*(1-ease.out(u*2))),'#fff','center','head');}
      if(f<0){const k=Math.ceil(-f/CYCLE);if(k<=3){const u=1-((-f)%CYCLE||CYCLE)/CYCLE;TO(k,GW/2,150,Math.round(40+20*(1-ease.out(u*2))),'#fff','center','head');}if(f>-CYCLE*2.2&&f<-20)TO('Row when the frog says so!',GW/2,404,20,'#fff4c0','center');}
      // the first few strokes, and the first jump, are spelled out next to the ring
      if(!this.over&&!p.hurt&&f>-CYCLE*.6){const x=Math.round((p.x-this.cam)*2),n=((f%CYCLE)+CYCLE)%CYCLE,hot=n<7||n>CYCLE-7,touch=Input.mode==='touch';
        if(Opts.help&&(p.z>4?this.tricks<1:this.strokes<4&&f<CYCLE*14)){const y=p.z>4?Math.round((p.y-p.z)*2)-92:Math.round(p.y*2)+58,up=hot||p.z>4?4:0;if(touch)TO('TAP',x,y+6-up,up?26:22,up?'#ffe070':'#fff','center','bold');else MiniFrame.cap(x-10,y-up,'a');if(up&&!touch)TO(p.z>4?'Trick!':'Row!',x+18,y+6-up,22,'#ffe070','left','bold');}}
      for(const q of this.pops){const a=q.t<5?ease.back(q.t/5):1;X.globalAlpha=clamp((36-q.t)/10,0,1);TO(q.w,clamp(q.x,70,GW-70),q.y-ease.out(q.t/36)*(q.big?10:24),Math.max(1,Math.round((q.big===1?18:q.big?26:20)*a)),q.c,'center',q.big===1?'head':'bold');X.globalAlpha=1;}
      if(this.say){const r=this.say.r,ls=wrap(this.say.t,220,20),bw=Math.max(...ls.map(l=>textW(l,20)))+24,bh=12+ls.length*22,rx=clamp((r.x-this.cam)*2,24,GW-24),bx=clamp(rx-bw/2,8,GW-8-bw),py=(p.y-p.z)*2,busy=r!==p&&Math.abs(bx+bw/2-(p.x-this.cam)*2)<bw/2+70;let by=clamp((r.y-r.z)*2-86-bh,48,300);if(busy&&by+bh>py-122&&by<py-40)by=Math.max(48,py-122-bh); // leave room for the word over your own head
        UI.panel(bx,by,bw,bh,'card');X.fillStyle=INK;X.fillRect(rx-7,by+bh-2,14,4);X.fillRect(rx-4,by+bh+2,8,3);X.fillStyle=PAPER;X.fillRect(rx-5,by+bh-4,10,5);X.fillRect(rx-2,by+bh+1,4,2);TW_(ls,bx+bw/2,by+22,22,20,INK,'center');}},
  });
})();
