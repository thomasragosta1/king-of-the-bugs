'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 4 · HIGH, HIGH, HIGH
// You eat the truffle, climb the last tree in the world, and find a town that
// has known you for ten years. The band is in bits. Fix the band, play the show.
// Clues planted: you lived here while you slept · everyone up here is polite to
// your *bag* · the four chairs behind the door · the lady in the grey suit who
// stopped checking in ten years ago · Jesse in the chair by the window, at four
// o'clock · what your own bug is trying to tell you · the thing that hums back.
// ─────────────────────────────────────────────────────────────

// ══ ART ═══════════════════════════════════════════════════════
const CH4=(()=>{
  // Bugs up here are whatever size they feel. Sprite ids for people on the map:
  //   'big:cicada'   the full 64×64 battle sprite, four tiles across
  //   'mini:ladybug' the little one that walks about
  //   'ch04:roll'    a caterpillar in a leaf, at speed
  const roll=f=>once('roll'+f,()=>pxCanvas(40,40,p=>{const L=['#2c6c38','#489c40','#74c850','#a8ec78','#e0ffb0'],a=f*Math.PI/2;p.ball(20,20,17,17,L,{amb:.25});
    for(let r=15,t=0;r>3;r-=.16,t+=.16)p.set(20+Math.cos(t+a)*r,20+Math.sin(t+a)*r,L[0]);for(let r=14,t=.1;r>4;r-=.16,t+=.16)p.set(20+Math.cos(t+a)*r,20+Math.sin(t+a)*r,L[3]);
    const x=20+Math.cos(a)*9,y=20+Math.sin(a)*9;p.ball(x,y,6,6,['#1c3050','#2c4870','#3c70a0','#68a8d0','#a0d8f0']);for(const s of[-1,1]){p.ell(x+s*2.4-1,y-1,1.6,2,'#fff');p.set(x+s*2.4-1,y-1,'#101830');}p.ell(x-1,y+3,1.4,1,'#401020');p.outline('auto');}));
  const memo=new Map();function once(k,f){let v=memo.get(k);if(!v)memo.set(k,v=f());return v;}
  const base=Chars.draw;
  Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){
    const m=typeof id==='string'&&/^(big|mini|ch04):(\w+)$/.exec(id);if(!m)return base.call(Chars,g,id,x,y,dir,fr,o);
    const e=o.ent||{},t=(o.t||0)+(e.bob||0),flip=dir==='right'||(dir!=='left'&&e.flip);if(dir==='right')e.flip=true;else if(dir==='left')e.flip=false;
    if(m[1]==='mini'){const fly=BUGS[m[2]]&&BUGS[m[2]].type==='FLYING'?3+Math.sin(t*.12)*1.6:0,im=BugArt.mini(m[2],flip?'right':'left',e.moving?Math.floor(e.anim*2)%2:Math.floor(t/22)%2);g.drawImage(im,Math.round(x-8),Math.round((y-16-fly)*2)/2);return;}
    if(m[1]==='ch04'){const im=roll(Math.floor(e.moving?e.px/10:t/40)&3);g.drawImage(im,Math.round(x-20),Math.round(y-39));e.tall=22;return;}
    const im=BugArt.get(m[2],{frame:Math.floor(t/(e.jam?12:26))%2,flip}),hop=e.jam?Math.round(Math.abs(Math.sin(t*.13))*3):e.shiver?(t>>1)&1:0;e.tall=34;
    g.fillStyle='rgba(60,40,110,.2)';g.beginPath();g.ellipse(x,y-1,25,5,0,0,7);g.fill();g.drawImage(im,Math.round(x-32+(e.shiver?hop:0)),Math.round(y-60-(e.jam?hop:0)));};

  // ── colours of the place ──
  THEMES.ch04_sky=Object.assign({},THEMES.sky,{ground:['cloud','#f6f4ff'],path:'#ffc4d8',sand:'#ffe6a4',tall:'#58c89c',moss:'#94e4b4',water:'#6cb4f8',cliff:['#fbf9ff','#b0a2ec'],pave:'#e8d8fc',planks:'#f0b088',mud:'#c8b0ec',flower:['#ff80b8','#ffd048','#60d0ff','#b890ff'],scatter:.9});
  THEMES.ch04_under=Object.assign({},THEMES.home,{ground:['wood','#4c4478'],wood:1,path:'#6c5c94',tall:'#8c84b4',water:'#1c1844',cliff:['#5c5088','#342c5c'],moss:'#5a4c88',pave:'#584c84',floor:'#4c4478',flower:['#b0a8d8','#d0c8f0'],scatter:0,wallstyle:undefined,wall:['#5c5088','#342c5c'],sand:'#8078b0',mud:'#3c3464'});
  const CLOUD=['#8a86d0','#b4aef0','#d6d0fc','#efebff','#fcfbff'],LEAF=['#2c7c80','#48a890','#70cca0','#98e8b8','#c8fcd4'];

  // ── islands ── every place where the ground stops gets a rim of cloud (or leaves), and hangs a soft belly over the drop
  const disc=(r,c)=>once('d'+r+c,()=>{const s=Math.ceil(r)*2+3,k=makeCanvas(s,s),g=k.getContext('2d'),m=s>>1;g.fillStyle=c;for(let y=-m;y<=m;y++){const w=Math.floor(Math.sqrt(Math.max(-1,r*r-y*y+.6*r)));if(w>=0&&Math.abs(y)<=r+.3)g.fillRect(m-w,m+y,w*2+1,1);}return k;});
  const put=(g,x,y,r,c)=>{const k=disc(Math.round(r*2)/2,c);g.drawImage(k,Math.round(x)-(k.width>>1),Math.round(y)-(k.width>>1));};
  const RAIN=['#ff7898','#ffa860','#ffe070','#90e880','#70d0ff','#9098ff','#d090ff'];
  function rim(m){
    const T=16,W=m.w,H=m.h,c=makeCanvas(W*T,H*T+40),g=c.getContext('2d'),K=(x,y)=>x<0||y<0||x>=W||y>=H?'void':KN[m.kind[y*W+x]],air=(x,y)=>K(x,y)==='void',puffs=[];
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=K(x,y);if(k==='void'||k==='planks')continue;const R=k==='moss'||k==='tall'&&(K(x,y-1)==='moss'||K(x-1,y)==='moss'||K(x+1,y)==='moss')?LEAF:CLOUD,j=(a,b)=>hash2(x*3+a,y*3+b,41);
      if(air(x,y-1))for(const i of[0,1])puffs.push([x*T+4+i*8+j(i,1)*3,y*T+2,5+j(i,2)*2.5,R,3,0]);
      if(air(x-1,y))for(const i of[0,1])puffs.push([x*T+1,y*T+4+i*8+j(i,3)*3,5+j(i,4)*3,R,3,1]);
      if(air(x+1,y))for(const i of[0,1])puffs.push([x*T+15,y*T+4+i*8+j(i,5)*3,5+j(i,6)*3,R,2,1]);
      if(air(x,y+1)){for(const i of[0,1]){puffs.push([x*T+4+i*8+j(i,7)*3,y*T+27+j(i,8)*5,5.5+j(i,9)*3,R,1,2]);puffs.push([x*T+4+i*8+j(i,10)*3,y*T+20,7+j(i,11)*2,R,2,3]);puffs.push([x*T+4+i*8,y*T+14,5.5+j(i,12)*1.5,R,3,4]);}
        if(j(9,9)<.35)puffs.push([x*T+8,y*T+36,4+j(8,8)*2,R,0,2]);}}
    puffs.sort((a,b)=>a[5]-b[5]);
    for(const[x,y,r,R]of puffs)put(g,x,y,r+1.5,R===CLOUD?'#7068c0':'#1c5c70');
    for(let z=0;z<=4;z++){const L=puffs.filter(q=>q[5]===z);if(z>1)for(const[x,y,r,R,k]of L)put(g,x,y+1.5,r,R[Math.max(0,k-1)]);for(const[x,y,r,R,k]of L)put(g,x,y,r,R[k]);for(const[x,y,r,R,k]of L)put(g,x-1,y-1.5,r-2.5,R[Math.min(4,k+1)]);}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=K(x,y);if(k==='void')continue;if(k==='planks'){g.clearRect(x*T,y*T,T,T);continue;}const l=air(x-1,y)?4:0,r=air(x+1,y)?4:0,u=air(x,y-1)?4:0,d=air(x,y+1)?4:0;g.clearRect(x*T+l,y*T+u,T-l-r,T-u-d);}
    // rainbow bridges: whatever the map calls planks. Stripes run the way you walk.
    const seen=new Set();for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(K(x,y)!=='planks'||seen.has(x+','+y))continue;let w=1,h=1;while(K(x+w,y)==='planks')w++;while(K(x,y+h)==='planks')h++;for(let j=0;j<h;j++)for(let i=0;i<w;i++)seen.add((x+i)+','+(y+j));
      const side=w>=h,len=(side?w:h)*T,wide=(side?h:w)*T,n=RAIN.length;for(let a=-3;a<len+3;a++){const u=a/len,sag=side?Math.round(-Math.sin(clamp(u,0,1)*Math.PI)*3):0;for(let i=0;i<n;i++){const b0=Math.round(i*wide/n),b1=Math.round((i+1)*wide/n),spark=((a+i*5)%23===0);g.fillStyle=spark?'#ffffff':mixHex(RAIN[i],'#ffffff',i===0?.1:((a>>1)+i)%11<2?.35:.18);if(side)g.fillRect(x*T+a,y*T+b0+sag,1,b1-b0);else g.fillRect(x*T+b0,y*T+a,b1-b0,1);}
        if(side){g.fillStyle='#ffffff';g.fillRect(x*T+a,y*T+sag-1,1,1);g.fillStyle='#8868c8';g.fillRect(x*T+a,y*T+sag-2,1,1);g.fillStyle='#8868c8';g.fillRect(x*T+a,y*T+wide+sag,1,2);g.fillStyle='#b8a0f0';g.fillRect(x*T+a,y*T+wide+sag+2,1,2);}
        else{g.fillStyle='#8868c8';g.fillRect(x*T-2,y*T+a,1,1);g.fillRect(x*T+wide+1,y*T+a,1,1);g.fillStyle='#fff';g.fillRect(x*T-1,y*T+a,1,1);g.fillRect(x*T+wide,y*T+a,1,1);}}}
    return c;}
  const under=function(g){g.drawImage(this._rim||(this._rim=rim(this)),0,0);};

  // ── what's behind it all ──
  /** Painted sky, 400×330 world pixels, scrolls at a fifth of walking speed. night: after dark. */
  function sky(night){return once('sky'+(night?1:0),()=>pxCanvas(400,330,p=>{
    const S=night?['#120f3c','#1b1650','#2a1f6c','#432a84','#66389c','#9450ac']:['#4c8cf0','#64a8f8','#86c4fc','#b0dcfc','#e0dcfc','#ffd4e4'],r=seeded(night?5:3);
    for(let y=0;y<330;y++)for(let x=0;x<400;x++){const v=clamp(y/300,0,.999)*(S.length-1),i=Math.floor(v),f=v-i;p.d[y*400+x]=c32(S[f*1.8-.4>BAYER[((y&3)<<2)|(x&3)]?i+1:i]);}
    for(let i=0;i<(night?150:26);i++){const x=r()*400|0,y=r()*(night?260:120)|0,s=r();p.set(x,y,night?(s>.6?'#fff':'#a8a0e8'):'#d8f0ff');if(s>.9){p.set(x-1,y,'#8c84d8');p.set(x+1,y,'#8c84d8');p.set(x,y-1,'#8c84d8');p.set(x,y+1,'#8c84d8');}}
    if(!night){ // the sun has got its sunglasses on
      const x=318,y=66;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,q=i%2?34:40;p.gpoly([[x+Math.cos(a-.1)*26,y+Math.sin(a-.1)*26],[x+Math.cos(a)*q,y+Math.sin(a)*q],[x+Math.cos(a+.1)*26,y+Math.sin(a+.1)*26]],ramp('#ffd860'));}
      p.ball(x,y,24,24,['#e89020','#f8b030','#ffcc48','#ffe070','#fff4b0'],{amb:.4});p.rect(x-17,y-6,34,2,'#2a2050');for(const s of[-9,9]){p.ell(x+s,y,7,6,'#2a2050');p.line(x+s-4,y-1,x+s-1,y-4,'#8c88d0');p.set(x+s-3,y+1,'#8c88d0');}p.curve(x-8,y+11,x,y+17,x+9,y+10,'#a85818',2);p.ell(x-16,y+9,3,2,'#ff9870');p.ell(x+16,y+9,3,2,'#ff9870');}
    else{const x=70,y=70;p.ball(x,y,26,26,['#a8a0d8','#ccc4ec','#e8e2f8','#f8f4ff','#fff'],{amb:.4});for(const[a,b,q]of[[-9,-8,5],[8,3,6],[-4,12,4],[13,-12,3]])p.ell(x+a,y+b,q,q*.85,'#cfc6ee');p.curve(x-12,y-1,x-8,y+3,x-4,y-1,'#54488c',2);p.curve(x+4,y-1,x+8,y+3,x+12,y-1,'#54488c',2);p.ell(x+1,y+10,2,1.4,'#54488c');}
    // things that shouldn't be up here: your street, the wrong way up
    const ink=night?'#241a58':'#8cb0f0',lit=night?'#3a2a78':'#a4c4f8';
    const cl=(x,y,s,a,b)=>{for(const[i,j,q]of[[-14,3,8],[0,-3,12],[13,2,9],[24,5,6],[-24,6,5]]){p.ell(x+i*s,y+j*s+2,q*s,q*s*.75,b);}for(const[i,j,q]of[[-14,3,8],[0,-3,12],[13,2,9],[24,5,6],[-24,6,5]])p.ell(x+i*s,y+j*s,q*s-.5,q*s*.75-1,a);};
    const A=night?'#4a3890':'#d8ecff',B=night?'#38287a':'#b4d4fc';cl(60,150,1.1,A,B);cl(210,46,.8,A,B);cl(360,170,1.3,A,B);cl(160,210,1,A,B);
    p.rect(168,0,92,5,lit);for(const[x,w,h]of[[172,22,20],[206,18,26],[234,20,16]]){p.rect(x,5,w,h,ink);p.poly([[x-4,4+h],[x+w+4,4+h],[x+w/2,h+17]],lit);p.rect(x+4,5+h*.4,4,4,night?'#ffd870':'#f0f8ff');p.rect(x+w-8,5+h*.4,4,4,night?'#ffd870':'#f0f8ff');}
    // a staircase, and a door
    for(let i=0;i<9;i++){p.rect(20+i*6,268-i*6,7,2,night?'#7c64c8':'#fff');p.rect(20+i*6,270-i*6,2,i*0+5,night?'#4c3c98':'#c0b8f4');}p.rect(290,196,13,22,night?'#5c48a8':'#f8b8d0');p.rect(292,198,9,20,night?'#ffe890':'#ff88a8');p.set(299,208,'#fff');
    // treetops coming up through the cloud floor
    const tr=(x,y,s,a,b,c)=>{p.rect(x-2,y,4,60,c);for(const[i,j,q]of[[-9,4,8],[9,4,8],[0,-5,10],[0,5,10]])p.ell(x+i*s,y+j*s+1,q*s,q*s*.85,b);for(const[i,j,q]of[[-9,4,8],[9,4,8],[0,-5,10]])p.ell(x+i*s-1,y+j*s-1,q*s*.75,q*s*.6,a);};
    const G=night?[['#3c3c90','#2c2c74','#241c5c'],['#3a4c98','#2a3478','#241c5c']]:[['#a8ecc8','#7cd4b4','#b098d8'],['#c8f4d0','#98e0c0','#b098d8']];
    for(const[x,y,s,q]of[[30,286,.9,0],[95,274,1.3,1],[140,292,.8,0],[215,280,1.1,1],[262,290,.9,0],[330,276,1.4,1],[382,290,.9,0]])tr(x,y,s,...G[q]);
    const f1=night?'#54409c':'#f4ecff',f2=night?'#3c2c80':'#d4ccfc';for(let i=0;i<34;i++){const x=i*12.4,y=306+Math.sin(i*1.7)*5,q=11+hash2(i,2)*6;p.ell(x,y+2,q,q*.8,f2);}for(let i=0;i<34;i++){const x=i*12.4,y=306+Math.sin(i*1.7)*5,q=11+hash2(i,2)*6;p.ell(x,y,q-1,q*.8-1,f1);}p.rect(0,312,400,18,f1);}));}
  /** The world below, seen through the cloud, with every root and thread of it alight. */
  const threads=()=>once('threads',()=>pxCanvas(400,330,p=>{const r=seeded(11),C=['#1c7c70','#38c8a0','#90ffd8','#f0ffe0'];
    const grow=(x,y,a,n,w)=>{for(let i=0;i<n;i++){const u=i/n;p.ell(x,y,w*(1-u)+.4,w*(1-u)+.4,C[1]);if(w>1)p.set(x,y,C[3]);else p.set(x,y,C[2]);a+=(r()-.5)*.5;x+=Math.cos(a)*1.6;y+=Math.sin(a)*1.3;if(r()<.045&&w>.6)grow(x,y,a+(r()<.5?-1:1)*(.5+r()*.6),n*.6|0,w*.6);}};
    for(let i=0;i<9;i++)grow(i*50+r()*20,332,-Math.PI/2+(r()-.5)*1.2,120,2.4);
    for(let i=0;i<70;i++){const x=r()*400,y=130+r()*195,s=1+r()*2;p.ell(x,y,s,s,C[2]);p.set(x,y,'#ffffff');}}));
  const mood={night:0,glow:0,glowTo:0};
  const dark=()=>World.map&&World.map.id==='highstage'&&!!flag('c4_lights');
  function backdrop(g,cx,cy,t){const n=mood.dark!==undefined?mood.dark:dark();const im=sky(n),x=-((cx*.2+t*.04)%400+400)%400,y=-Math.round(clamp(cy*.14,0,110));for(let i=0;i<2;i++)g.drawImage(im,Math.round(x+i*400),y);
    mood.glow+=clamp(mood.glowTo-mood.glow,-.02,.02);if(mood.glow>.01){g.save();g.globalAlpha=mood.glow*(.85+Math.sin(t*.07)*.15);const h=threads();for(let i=0;i<2;i++)g.drawImage(h,Math.round(x+i*400),y);g.globalAlpha=mood.glow*.35;const q=g.createLinearGradient(0,VH,0,0);q.addColorStop(0,'#90ffd0');q.addColorStop(1,'rgba(60,200,170,0)');g.fillStyle=q;g.fillRect(0,0,VW,VH);g.restore();}
    for(let i=0;i<5;i++){const s=.35+i*.12,px=((i*131-cx*s-t*(.06+i*.03))%360+360)%360-60,py=((i*83-cy*s)%300+300)%300-40;g.globalAlpha=n?.35:.75;g.drawImage(wisp(i%3,n),Math.round(px),Math.round(py));}g.globalAlpha=1;}
  const wisp=(i,n)=>once('wisp'+i+n,()=>pxCanvas(60,24,p=>{const a=n?'#5c4cac':'#ffffff',b=n?'#40348c':'#d4e4ff',L=[[[12,14,8,6],[26,10,11,8],[42,13,10,7]],[[14,12,9,7],[30,14,12,6],[46,13,7,5]],[[18,12,7,6],[30,9,9,7],[40,14,9,5]]][i];for(const[x,y,q,w]of L)p.ell(x,y+2,q,w,b);for(const[x,y,q,w]of L)p.ell(x,y,q-.5,w-1,a);}));
  return{backdrop,under,mood,once,CLOUD,LEAF,RAIN,rim};
})();

{ // props that only exist up here
  const{CLOUD,LEAF,once}=CH4,PINK=['#a8508c','#e07cb0','#ffa8cc','#ffd0e4','#fff2f8'],LIL=['#5c4ca0','#8c78d0','#b8a4f0','#dcd0ff','#f8f4ff'],GOLD=['#8c4c14','#c88020','#f0c040','#fce078','#fffcd0'],MINT=['#20707c','#40a890','#78dcb0','#b0f8d0','#f0fff4'],BLUE=['#28489c','#4878d0','#78b0f8','#b0d8ff','#eef8ff'];
  const heap=(p,L,R)=>{for(const[x,y,a,b]of L)p.ell(x,y+2,a,b,R[1]);for(const[x,y,a,b]of L)p.ell(x,y,a,b,R[2]);for(const[x,y,a,b]of L)p.ell(x-1,y-1.4,a*.84,b*.8,R[3]);for(const[x,y,a,b]of L)p.ell(x-a*.22,y-b*.34,a*.5,b*.38,R[4]);};
  const shade=(p,x,y,a,b)=>{p.behind=true;p.ell(x,y,a,b,'#4a3c9c38');p.behind=false;};
  /** Stairs to nowhere. Ten steps, a landing, a drop. */
  defObj('ch04_stairs',{w:4,h:2,size:[84,104],solid:['####','####'],art(p,o){const n=11;
    for(let i=n;i>=0;i--){const x=8+i*5.4,y=84-i*6.4,top=o.c==='mint'?MINT:PINK;p.rect(x,y+3,7,12+(i>8?0:4),i%2?LIL[2]:LIL[3]);p.rect(x+5,y+3,2,12+(i>8?0:4),LIL[1]);p.rect(x-1,y,8,3,top[3]);p.rect(x-1,y,8,1,top[4]);p.rect(x-1,y+3,8,1,top[1]);}
    for(let i=0;i<=n;i+=2){const x=9+i*5.4,y=84-i*6.4;p.rect(x,y-13,1,14,'#fff');p.rect(x+1,y-13,1,14,LIL[1]);}p.limb([[8,70],[8+n*5.4,70-n*6.4]],1.3,1.3,GOLD);p.ball(8,68,2.6,2.6,GOLD);p.ball(70,-1+3,2.6,2.6,GOLD);
    p.outline('auto',{k:.5});const q=new Px(84,104);heap(q,[[10,95,9,6],[26,97,10,5],[42,96,9,6],[56,97,8,5]],CLOUD);q.outline('auto',{k:.6});p.stamp(q,0,0);shade(p,34,100,32,3);}});
  /** A door with no house. o.c paint, o.open: leads into the light, o.sign: something on it */
  defObj('ch04_door',{w:1,h:1,size:[34,50],light:{x:8,y:-16,r:30,c:'#ffe8c0',a:.5},art(p,o){const R={pink:PINK,mint:MINT,blue:BLUE,lilac:LIL,gold:GOLD}[o.c||'blue'];
    p.rect(6,5,22,40,LIL[1]);p.rect(6,5,22,2,LIL[3]);p.rect(6,5,2,40,LIL[2]);p.rect(9,8,16,37,o.open?'#fffbe0':R[2]);
    if(o.open){p.rect(9,8,5,37,R[2]);p.rect(13,8,1,37,R[0]);p.rect(15,20,8,25,'#ffffff');}else{p.rect(9,8,1,37,R[3]);p.rect(24,8,1,37,R[1]);for(const[a,b]of[[11,11],[18,11],[11,27],[18,27]]){p.rect(a,b,5,12,R[1]);p.rect(a+1,b+1,4,11,R[3]);}p.ell(22,26,1.4,1.4,GOLD[3]);}
    if(o.star){p.poly([[17,1],[18.6,4.6],[22,5],[19.4,7.4],[20.2,11],[17,9],[13.8,11],[14.6,7.4],[12,5],[15.4,4.6]],GOLD[3]);}
    p.outline('auto',{k:.5});const q=new Px(34,50);heap(q,[[8,45,6,4],[26,45,6,4],[17,46,6,3]],CLOUD);q.outline('auto',{k:.6});p.stamp(q,0,0);shade(p,17,47,14,2);}});
  /** The moon, in for repairs. Tied up like a boat. */
  defObj('ch04_moon',{w:2,h:1,size:[92,128],frames:8,fps:4,light:{x:20,y:-86,r:70,c:'#fff4c0',a:.9},art(p,o,s,f){const b=Math.round(Math.sin(f/8*Math.PI*2)*2),cx=48,cy=44+b;
    p.curve(50,cy+30,34,98,40,118,'#a87848',2);p.curve(50,cy+30,34,98,40,118,'#e8c890');
    p.ball(cx,cy,33,33,['#b09868','#e4cc80','#fbeeb0','#fffbe0','#ffffff'],{amb:.35,dither:.5});p.clip();for(const[x,y,r]of[[-16,-4,6],[14,14,8],[-6,20,5],[20,-8,4],[-22,14,3]]){p.ell(cx+x,cy+y,r,r*.85,'#e6d08c');p.ell(cx+x+1,cy+y+1,r-1.6,r*.85-1.4,'#f2e2a4');}p.unclip();
    p.curve(cx-19,cy+1,cx-13,cy+7,cx-7,cy+1,'#6c5040',2);p.curve(cx+3,cy+1,cx+9,cy+7,cx+15,cy+1,'#6c5040',2);p.ell(cx-2,cy+14,3+(f&4?1:0),2+(f&4?1:0),'#8c5c48');p.ell(cx-22,cy+9,4,2.4,'#ffc0a0');p.ell(cx+18,cy+9,4,2.4,'#ffc0a0');
    // nightcap
    p.gpoly([[cx-28,cy-19],[cx-8,cy-36],[cx+14,cy-38],[cx+38,cy-24],[cx+42,cy-10],[cx+33,cy-16],[cx+24,cy-20],[cx,cy-24]],BLUE,{from:[cx-20,cy-38],to:[cx+30,cy-10]});for(let i=0;i<9;i++){const u=i/8;p.ball(cx-29+u*56,cy-17-Math.sin(u*Math.PI)*9,4,3.4,CLOUD);}p.ball(cx+42,cy-7,4.4,4.4,CLOUD);
    if(f>3){p.path([[cx+34,cy-34],[cx+38,cy-34],[cx+34,cy-30],[cx+38,cy-30]],'#fff');}
    p.outline('auto',{k:.5});p.limb([[40,126],[40,112]],2.4,2.2,['#5c3860','#8c5c78','#b88890','#e0b8a8','#fce8d0']);p.rect(37,117,7,2,'#e8c890');p.outline('auto',{k:.5});shade(p,42,125,12,2);}});
  /** Somebody's house, the other way up. */
  defObj('ch04_upside',{w:5,h:2,draw(g,x,y,t,o){const im=objArt(OBJ.sky_house,o._in||(o._in={o:{},seed:o.o.v||1}),t);g.fillStyle='rgba(74,60,156,.22)';g.beginPath();g.ellipse(x+40,y-3,30,5,0,0,7);g.fill();g.save();g.translate(Math.round(x+40-im.width/2),Math.round(y+Math.sin(t*.03)*1.5-4));g.scale(1,-1);g.drawImage(im,0,0);g.restore();}});
  /** The rolled-up leaves on the terrace: how big you'd need, to hide a bass player. o.shut / o.open */
  defObj('ch04_leaf',{w:2,h:1,size:[52,40],frames:4,fps:2,art(p,o,s,f){const L=LEAF.map((c,i)=>mixHex(c,['#1c5c30','#3c9c40','#70c850','#a8ec78','#e8ffb8'][i],.7)),b=o.still?0:[0,0,1,1][f];
    if(o.open){p.gpoly([[2,30],[10,21],[28,18],[46,22],[50,27],[38,34],[16,36]],L,{from:[4,18],to:[48,36]});p.line(5,30,49,26,L[0]);for(let i=0;i<5;i++){p.line(11+i*7,29-i*.6,16+i*7,22,L[1]);p.line(11+i*7,29-i*.6,17+i*7,34-i*.6,L[1]);}p.outline('auto');shade(p,26,36,22,2.4);return;}
    p.limb([[9,24-b*.5],[42,23-b*.5]],11+b*.5,10+b*.5,L);p.ell(8,24,6,11+b*.5,L[1]);p.ell(8,24,4.6,8.6,L[3]);p.ell(8.4,24.4,3.2,6,L[1]);p.ell(8.6,24.6,2,3.8,L[0]);for(let i=0;i<5;i++){p.line(16+i*6,24,20+i*6,15,L[1]);p.line(16+i*6,25,20+i*6,32,L[1]);}p.line(13,24,47,23,L[4]);
    for(const x of[20,33])for(let y=-11;y<=11;y++)p.set(x+Math.round(Math.sqrt(1-(y/11.6)**2)*2),24+y,'#fffcf0');p.poly([[41,14],[51,6],[47,17]],L[2]);p.line(41,14,51,6,L[4]);p.outline('auto');shade(p,26,36,22,2.4);}});
  /** Invisible extra tiles for bugs that take up more than one. */
  defObj('ch04_body',{w:3,h:1,draw(){}});
  /** THE SEVENTEEN, TONIGHT */
  defObj('ch04_poster',{w:2,h:1,size:[40,44],art(p,o){for(const x of[6,32]){p.rect(x,8,3,34,LIL[1]);p.rect(x,8,1,34,LIL[3]);}p.rect(4,3,33,30,'#fff8e8');p.rect(6,5,29,26,o.c||'#e84880');p.ball(20,16,8,6,MINT);p.ball(13.5,13,2.6,2.6,'#ff5060');p.ball(26.5,13,2.6,2.6,'#ff5060');p.poly([[14,20],[6,27],[16,25]],'#ffd860');p.poly([[26,20],[34,27],[24,25]],'#ffd860');p.rect(12,26,2,4,'#fff');p.rect(16,26,5,1,'#fff');p.rect(20,27,1,3,'#fff');p.rect(24,26,6,1,'#fff');p.rect(24,28,4,1,'#fff');p.outline('auto',{k:.5});shade(p,20,42,14,2);}});
  /** One wooden seat. o.you: the one everybody leaves empty */
  defObj('ch04_seat',{w:1,h:1,solid:false,size:[24,26],art(p,o){const R=o.you?GOLD:o.c==='b'?BLUE:PINK;p.rect(4,3,16,12,R[1]);p.rect(4,3,16,2,R[3]);p.rect(5,5,14,9,R[2]);p.ell(12,16,9,4.4,R[1]);p.ell(12,15,9,4,R[3]);if(o.you){p.ell(12,15,5.4,2.4,R[1]);p.ell(12,15.4,4,1.6,R[2]);p.rect(7,6,10,5,'#fffce8');p.rect(8,8,8,1,'#a08050');}p.rect(5,18,2,5,LIL[1]);p.rect(17,18,2,5,LIL[1]);p.outline('auto',{k:.5});shade(p,12,23,9,2);}});
  /** Fallen star */
  defObj('ch04_star',{w:1,h:1,size:[24,30],frames:4,fps:3,light:{x:8,y:-10,r:34,c:'#fff0a0',a:.8},art(p,o,s,f){const y=16+[0,1,1,0][f],a=[];for(let i=0;i<10;i++){const q=-Math.PI/2+i*Math.PI/5+.12,r=i%2?4:9;a.push([12+Math.cos(q)*r,y+Math.sin(q)*r]);}p.gpoly(a,GOLD);p.ell(11,y-1,2.4,2,'#fffce8');p.set(10,y+1,'#6c4010');p.set(13,y+1,'#6c4010');p.outline('auto',{k:.5});shade(p,12,28,8,2);}});
}

{ // the house you didn't know you had, and what's under the bed
  const WOOD=['#5c3454','#8c5870','#b88088','#dcae9c','#f8dcc0'],BLUE=['#28407c','#4468b0','#6c94dc','#a4c4f4','#e0f0ff'],SILK=['#8c8458','#bcb478','#e4dca0','#f8f4cc','#fffef0'],RED=['#7c2440','#b83c50','#e06868','#f8a090','#ffd8c8'],GREY=['#2c2850','#4c4878','#7470a0','#a09cc8','#d4d0f0'];
  const shade=(p,x,y,a,b)=>{p.behind=true;p.ell(x,y,a,b,'#18103848');p.behind=false;};
  /** Seat number one, bed number one. There's a gap underneath. */
  defObj('ch04_kidbed',{w:3,h:2,size:[52,54],frames:2,fps:.5,light:{x:24,y:-4,r:26,c:'#80ffd0',a:.45},art(p,o,s,f){
    p.rect(3,4,46,16,WOOD[2]);p.rect(3,4,46,2,WOOD[4]);p.rect(3,18,46,2,WOOD[1]);for(const x of[2,46]){p.rect(x,1,4,40,WOOD[2]);p.rect(x,1,1,40,WOOD[4]);p.ball(x+2,1,3,3,WOOD);}
    p.rect(5,16,42,24,BLUE[2]);p.rect(5,16,42,9,'#fffdf4');p.ell(26,18,14,5,'#d8d4f0');p.ell(26,17,14,5,'#ffffff');for(let y=27;y<40;y++)for(let x=5;x<47;x++)p.set(x,y,((x>>2)+(y>>2))%2?BLUE[2]:BLUE[3]);p.rect(5,25,42,3,'#ffffff');p.rect(5,27,42,1,'#c8d0f0');
    for(const[x,y]of[[11,33],[22,36],[33,32],[42,36]]){p.rect(x-1,y,3,1,'#fff0a0');p.rect(x,y-1,1,3,'#fff0a0');}
    p.rect(3,40,46,3,WOOD[3]);p.rect(3,42,46,1,WOOD[1]);p.rect(5,43,42,8,'#120e2c');p.rect(2,40,4,12,WOOD[2]);p.rect(46,40,4,12,WOOD[1]);for(let x=9;x<43;x+=2)if((x*7)%5<3)p.set(x,49,'#38c8a0');p.rect(9,50,34,1,'#1c7c70');
    if(!f){p.rect(30,46,2,2,'#fff8a0');p.rect(35,46,2,2,'#fff8a0');}p.outline('auto',{k:.5});}});
  /** The window looks out of the inside of a cocoon. */
  defObj('ch04_window',{w:2,h:1,solid:false,size:[34,30],frames:4,fps:2,light:{x:16,y:-4,r:52,c:'#ffe890',a:.9},art(p,o,s,f){
    p.rect(3,2,28,24,WOOD[2]);p.rect(3,2,28,1,WOOD[4]);p.rect(3,25,28,1,WOOD[0]);p.rect(6,5,22,17,SILK[3]);for(let y=5;y<22;y++)for(let x=6;x<28;x++){const d=Math.hypot((x-17)/11,(y-13)/8.5),n=vnoise(x/3+f*.2,y/3,4);p.set(x,y,SILK[clamp(Math.round(4.4-d*2.4-n*1.6),0,4)]);}
    for(let i=0;i<7;i++){p.line(6,6+i*3,27,4+((i*5)%19),SILK[1]+'90');}p.rect(16,5,2,17,WOOD[2]);p.rect(16,5,1,17,WOOD[3]);p.rect(6,13,22,1,WOOD[2]);p.rect(1,24,32,3,WOOD[3]);p.rect(1,26,32,1,WOOD[1]);
    p.poly([[1,1],[9,1],[6,10],[3,22],[1,22]],RED[2]);p.poly([[33,1],[25,1],[28,10],[31,22],[33,22]],RED[2]);p.rect(0,0,34,3,RED[3]);p.rect(0,2,34,1,RED[1]);p.outline('auto',{k:.5});}});
  /** Ten years of pencil marks, going up a door frame. */
  defObj('ch04_chart',{w:1,h:1,solid:false,size:[14,34],art(p){p.rect(3,1,8,31,'#fff4d0');p.rect(3,1,1,31,'#ffffff');p.rect(10,1,1,31,'#d8b888');[29,27,25,22,20,17,15,12,9,6].forEach((y,i)=>{p.rect(4,y,i===9?6:4,1,i===9?'#e04858':'#8c6878');p.set(9,y-1,'#b89898');});p.outline('auto',{k:.5});}});
  /** A sock. You remember this sock. */
  defObj('ch04_sock',{w:5,h:3,size:[98,84],solid:['###..','#####','.####'],art(p,o){const C=[RED,BLUE][o.v||0];p.limb([[20,10],[22,42]],15,16,C);p.limb([[22,44],[44,62],[72,62]],16,14,C);p.clip();for(let y=0;y<84;y++)for(let x=0;x<98;x++)if(p.get(x,y)){const k=x<40&&y<46?(y>>3)%2:0;if(k)p.set(x,y,mixHex(C[3],'#ffffff',.35));if((x+y*2)%5===0&&vnoise(x/6,y/6,2)<.5)p.set(x,y,C[1]+'58');}p.ball(78,62,11,13,ramp('#f8f0dc'));p.ball(16,56,9,9,ramp('#f8f0dc'));p.unclip();
    p.ell(20,8,16,6,C[1]);p.ell(20,8,13,4,'#1c1638');for(let x=5;x<36;x+=3)p.rect(x,10,1,8,C[1]);p.ell(82,56,4,3,'#1c1638');p.line(79,53,85,60,C[1]);p.outline('auto');shade(p,48,77,42,5);}});
  defObj('ch04_marble',{w:2,h:1,size:[36,38],light:{x:16,y:-14,r:30,c:'#b0e0ff',a:.6},art(p,o){const C=[BLUE,RED,['#1c6458','#309c7c','#60d0a0','#a8f0c8','#f0fff4']][(o.v||0)%3];p.ball(18,19,15,15,C,{amb:.4});p.clip();p.curve(6,26,18,4,30,20,'#fff8e0',4);p.curve(8,30,22,12,31,26,'#ffd860',3);p.unclip();p.ell(12,12,4,3,'#ffffff');p.ell(12,12,2,1.4,'#ffffff');p.set(25,27,'#ffffff');p.outline('auto');shade(p,18,34,13,3);}});
  /** Dust bunny. Harmless. Breeds. */
  defObj('ch04_bunny',{w:1,h:1,size:[24,28],frames:4,fps:3,variants:3,art(p,o,s,f){const y=17+[0,0,-1,0][f],r=seeded(s+3);p.limb([[9,y-6],[7+f%2,y-14]],2,2.4,GREY);p.limb([[14,y-6],[17-f%2,y-13]],2,2.4,GREY);for(let i=0;i<9;i++){const a=i*.7;p.ball(12+Math.cos(a)*5,y+Math.sin(a)*4,3+r()*1.6,3+r()*1.4,GREY);}p.ball(12,y,7,6,GREY,{amb:.35});p.rect(9,y-1,1,2,'#fff8c0');p.rect(14,y-1,1,2,'#fff8c0');p.set(12,y+2,RED[2]);p.outline('auto',{k:.5});shade(p,12,25,8,2);}});
  /** The gaps between the floorboards, and what's shining up through them. */
  defObj('ch04_crack',{w:6,h:2,flat:true,solid:false,size:[96,32],frames:8,fps:4,light:{x:48,y:-14,r:62,c:'#60ffc8',a:.7},art(p,o,s,f){const r=seeded(9+(o.v||0)*7);let y=16;for(let x=2;x<94;x++){if(r()<.2)y+=r()<.5?-1:1;y=clamp(y,6,25);const w=Math.sin(x/96*Math.PI)*3.2+(r()<.1?2:0),g=.5+.5*Math.sin(x*.15-f/8*Math.PI*2);for(let j=-Math.ceil(w);j<=w;j++)p.set(x,y+j,Math.abs(j)>w-1?'#1c1440':g>.7?'#f0ffe8':g>.35?'#80ffd8':'#38c8a0');if(r()<.06){let yy=y,xx=x;const d=r()<.5?-1:1;for(let i=0;i<9;i++){yy+=d*(r()<.7?1:0);xx+=r()<.5?1:-1;p.set(xx,yy,i<5?'#38c8a0':'#1c1440');}}}}});
  defObj('ch04_pencil',{w:5,h:1,size:[84,22],art(p){const G=['#8c5410','#c88820','#f8c840','#ffe488','#fffbd8'];p.rect(14,6,54,10,G[2]);p.rect(14,6,54,3,G[3]);p.rect(14,13,54,3,G[1]);p.poly([[68,6],[80,11],[68,16]],'#f0d0a0');p.poly([[75,8.6],[81,11],[75,13.4]],'#3c3458');p.rect(8,6,6,10,'#c8c8d8');p.rect(9,6,1,10,'#8888a8');p.rect(12,6,1,10,'#8888a8');p.ball(5,11,5,5,RED);p.rect(26,9,22,1,G[0]);p.outline('auto');shade(p,42,18,38,2);}});
  /** A triangle. The musical kind. */
  defObj('ch04_triangle',{w:1,h:1,size:[24,28],frames:6,fps:5,light:{x:8,y:-8,r:36,c:'#fff8d0',a:.9},art(p,o,s,f){p.line(12,5,4,20,'#a8b0d0',2);p.line(12,5,20,20,'#e8ecff',2);p.line(4,20,17,20,'#c8d0ec',2);p.line(12,5,12,1,'#e06868');const q=[[12,6],[17,14],[19,20],[10,21],[5,19],[9,11]][f];p.rect(q[0]-2,q[1],5,1,'#ffffff');p.rect(q[0],q[1]-2,1,5,'#ffffff');p.outline('auto',{k:.5});shade(p,12,24,8,2);}});
  /** Two thorns on a branch, minding their own business */
  defObj('ch04_thorns',{w:4,h:1,draw(g,x,y,t){const im=CH4.once('bram',()=>pxCanvas(84,40,p=>{const B=['#4c2c48','#7c4c5c','#a87470','#cca088','#f0d0b0'];p.limb([[2,30],[20,22],[42,27],[62,20],[82,27]],4,3.4,B);p.limb([[24,23],[30,10],[38,6]],2.4,1.2,B);p.limb([[60,21],[56,34],[64,37]],2.2,1.2,B);for(const[a,b,d]of[[10,24,-1],[20,19,-1],[33,22,-1],[48,22,-1],[70,20,-1],[78,22,-1],[14,31,1],[40,31,1],[72,27,1]]){p.gpoly([[a-3,b],[a+3,b],[a+1,b+d*8]],['#3c6050','#5c9460','#90c878','#d0f0a0','#f8ffd8']);}p.outline('auto');}));
    g.fillStyle='rgba(74,60,156,.2)';g.fillRect(x+2,y-4,60,3);g.drawImage(im,x-10,y-38);const b=n=>((t+n)%260)<230?0:1;g.drawImage(BugArt.mini('treehopper','right',0),x+8,y-36-b(0)*2);g.drawImage(BugArt.mini('treehopper','left',0),x+36,y-35-b(110)*2);}});
  /** Falling water, the other way. It goes up, sits about in a cloud for a bit, and comes down as rain. */
  defObj('ch04_fountain',{w:4,h:3,draw(g,x,y,t){const im=CH4.once('fnt',()=>pxCanvas(84,60,p=>{const S=['#5c50a0','#8c80cc','#b8b0ec','#dcd8fc','#fcfbff'],W=['#2c70c8','#50a0f0','#80c8ff','#c0ecff','#ffffff'];
        p.ell(42,42,38,14,S[1]);p.ell(42,38,38,14,S[3]);p.ell(42,37,37,13,S[4]);p.ell(42,38,33,10.5,S[1]);p.ell(42,40,32,9,W[1]);p.ell(42,41,28,7,W[2]);for(let i=0;i<13;i++){const a=i/12*Math.PI,q=42+Math.cos(a)*36,w=44+Math.sin(a)*11;p.rect(q,w-4,1,7,S[1]);}
        p.rect(37,20,10,22,S[2]);p.rect(37,20,3,22,S[4]);p.rect(44,20,3,22,S[1]);p.ell(42,42,9,4,W[3]);p.ell(42,20,15,5,S[2]);p.ell(42,18,15,5,S[4]);p.ell(42,18.6,12,3.4,W[1]);p.outline('auto',{k:.5});}));
      const cl=CH4.once('fntc',()=>pxCanvas(64,30,p=>{for(const[a,b,q,w]of[[14,18,12,8],[32,13,16,12],[50,18,12,8]]){p.ell(a,b+2,q,w,'#8a86d0');}for(const[a,b,q,w]of[[14,18,12,8],[32,13,16,12],[50,18,12,8]])p.ell(a,b,q,w,'#d6d0fc');for(const[a,b,q,w]of[[14,17,10,6],[32,11,14,9],[50,17,10,6]])p.ell(a,b,q,w,'#fcfbff');p.rect(24,15,2,2,'#54488c');p.rect(36,15,2,2,'#54488c');p.ell(31,20,2,1,'#e888a8');p.outline('auto',{k:.55});}));
      g.fillStyle='rgba(74,60,156,.2)';g.beginPath();g.ellipse(x+32,y-3,36,6,0,0,7);g.fill();g.drawImage(im,x-10,y-58);const by=Math.round(Math.sin(t*.04)*1.5);
      for(let i=0;i<5;i++){const w=(i-2)*5,q=Math.abs(i-2);for(let k=0;k<30;k++){const u=(k/30+t*.012)%1,yy=y-42-u*40,xx=x+32+w*(.4+u*1.5);g.fillStyle=(k+i)%4===0?'#ffffff':q>1?'#a0d8ff':'#78c0ff';g.fillRect(Math.round(xx),Math.round(yy),q>1?1:2,3);}}
      g.drawImage(cl,x,y-108+by);for(let i=0;i<12;i++){const u=((t*.022+i*.37)%1),xx=x+(i<6?-1:47)+((i*7)%17),yy=y-82+u*62;g.fillStyle='#90d0ff';g.fillRect(Math.round(xx),Math.round(yy),1,4);if(u>.94){g.fillStyle='#fff';g.fillRect(Math.round(xx)-1,Math.round(y-20),3,1);}}}});
}

defMap('high',{name:'HIGH, HIGH, HIGH',theme:'ch04_sky',music:'high',bg:'sky',weather:'motes petals',light:'day',start:[32,54],startDir:'up',
  gates:{start:[32,54]},backdrop:CH4.backdrop,drawUnder:CH4.under,voidColor:'#86c4fc',
  rows:[
    '                                                                  ',
    '                                                                  ',
    '                                                                  ',
    '                                                                  ',
    '                           ...====...                             ',
    '                       .......====.......                         ',
    '                    ..........====..........             ...      ',
    '                  ............====............          .....     ',
    '      ...       ........***...====..............       .......    ',
    '     .....     ...............====...............       .....     ',
    '      ...     ................====................       ...      ',
    '              ......========================......                ',
    '              ......========================......                ',
    '               ...............====...............                 ',
    '                ......****....====...****.......                  ',
    '                  ^^^^^^^^^^^^====^^^^^^^^^^^^                    ',
    '                    ^^^^^^^^^^====^^^^^^^^^^                      ',
    '                      ^^^^^^^^====^^^^^^^^                        ',
    '                      ^^^^^^^^====^^^^^^^^                        ',
    '                        ......====......                ggg       ',
    '                      ........====........            ggggg,,,    ',
    '      ....          ..........====..........         gggggg,,,    ',
    '    ........       ...........====...........      ,,,ggggggggg   ',
    '   ..........     ............====............     ,,,ggggggggg   ',
    '   ,,,.....,,    ........**..------..**........    ,,,gggggggggg  ',
    '  ...~~~~..,,.   ..........----------..........    gggggggggg*gg  ',
    '  ..~~~~~~.,,.  ..==.....--------------.....==..   ggggg**ggg*gg  ',
    ' ..~~~~~~~~.... ..==....----------------....==..   ggggg**ggg*gg  ',
    ' ..~~~~~~~~.... ..==....----------------....==..   ggggggggggggg  ',
    ' ..~~~~~~~~..bbbb=======----------------=======bbbbbgggggggggggg  ',
    ' ..~~~~~~~~..bbbb=======----------------=======bbbbbgggggggggggg  ',
    ' ..~~~~~~~~.... .***....----------------........   ggggggggg,,,g  ',
    '  .~~~~~~~.... ..........--------------..........  ggggggggg,,,g  ',
    '  .~~~~~~..... ............----------............   gg**gggg,,,   ',
    '  ,,,,~....... .......========----========..***..   gggggggg,,,   ',
    '  ,,,,,,......  ......====================..***.    g,,,,,ggggg   ',
    '  ,,,,,,......  ..............====..............     ,,,,,gggg    ',
    '    .........    .........***.====.***.........      ,,,,,ggg     ',
    '      .....       ........***.====.***........          ggg       ',
    '                    ... ......====...... ...                      ',
    '                         .....====.....                           ',
    '                          ....====....                            ',
    '                             .====.                               ',
    '                              bbbb                                ',
    '                              bbbb                                ',
    '         ...                  bbbb                 ggggg          ',
    '        .....                 bbbb                ggggggg         ',
    '       .......                bbbb                 ggggg          ',
    '        .....        ggggg    bbbb    ggggg                       ',
    '         ...       gggggggg**g====ggg,,,,,ggg                     ',
    '                  gg,,,,,gg**g====ggg,,,,,gggg                    ',
    '                  **,,,,,ggggg====ggg,,,,,gggg                    ',
    '                  **,,,,,ggggg====ggg,,,,,gggg                    ',
    '                   g,,,,,,,,gg====gg,,,gggggg                     ',
    '                     gggg,,,gg====gg,,,gggg                       ',
    '                       ggggggg====g**gggg                         ',
    '                         gggggggggggggg                           ',
    '                            gggggggg                              ',
    '                                                                  ',
    '                                                                  ',
  ],
  objects:[
    ['sky_house',18,24,{v:0}],['sky_house',41,24,{v:1}],['fountain',31,28,{}],['ch04_stairs',18,8,{}],['ch04_upside',42,9,{v:2}],['ch04_moon',4,23,{}],
    ['ch04_leaf',55,22,{}],['ch04_leaf',62,24,{}],['ch04_leaf',55,33,{}],['ch04_door',46,12,{c:'pink'}],['ch04_poster',26,24,{}],['rainbow_arch',28,40,{}],['ch04_star',28,52,{}],['ch04_seat',29,36,{}],['ch04_seat',30,36,{you:1}],
  ],
  npcs:[{id:'seventeen',sprite:'big:cicada',x:35,y:27},{id:'tiny',sprite:'big:elephant',x:26,y:35},{id:'x',sprite:'mini:ladybug',x:30,y:33},{id:'y',sprite:'big:luna',x:24,y:28}],
});
