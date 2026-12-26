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
  // The Hand. Out of the side of the bed, one knuckle at a time. e.reach 0..1
  const hand=f=>once('hand'+f,()=>pxCanvas(48,46,p=>{const R=['#38180c','#6c3414','#a85c20','#d88c38','#f8c878'],Y=['#7c4808','#b87c10','#e8b828','#f8dc60','#fff8b8'],c=f?2:0;
    p.limb([[40,-2],[41,10],[34,19],[24,23]],3.4,2.8,R);for(const[x,y]of[[41,6],[37,16],[29,21]])p.ball(x,y,3,2.6,Y);
    for(const[a,b,m,n]of[[14,20,4,25+c],[13,24,5,33-c],[17,27,11,39+c],[24,28,20,41-c]]){p.limb([[24,23],[a,b],[m,n]],1.9,1.2,R);p.ball(a,b,1.7,1.7,Y);p.ball(m,n,1.5,1.5,['#140c10','#2c1c20','#4c343c','#8c7078','#fff']);}
    p.ball(24,23,4.4,3.8,R);p.outline('auto');}));
  const memo=new Map();function once(k,f){let v=memo.get(k);if(!v)memo.set(k,v=f());return v;}
  const base=Chars.draw;
  Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){
    const m=typeof id==='string'&&/^(big|mini|ch04):(\w+)$/.exec(id);if(!m)return base.call(Chars,g,id,x,y,dir,fr,o);
    const e=o.ent||{},t=(CH4.stop||o.t||0)+(e.bob||0),flip=dir==='right'||(dir!=='left'&&e.flip);if(dir==='right')e.flip=true;else if(dir==='left')e.flip=false;
    if(m[1]==='mini'){if(e.def&&e.def.sit)y-=5+(CH4.stop?0:Math.abs(Math.sin(t*.09))*(flag('c4_gig')||G.quest==='c4_gig'?2.4:.8));const fly=BUGS[m[2]]&&BUGS[m[2]].type==='FLYING'?3+Math.sin(t*.12)*1.6:0,im=BugArt.mini(m[2],flip?'right':'left',e.moving?Math.floor(e.anim*2)%2:Math.floor(t/22)%2);g.drawImage(im,Math.round(x-8),Math.round((y-16-fly)*2)/2);return;}
    if(m[2]==='hand'){const q=e.reach===undefined?1:e.reach,h=Math.round(46*q);if(h>0)g.drawImage(hand(e.tap?1:0),0,46-h,48,h,Math.round(x-31),Math.round(y-13),48,h);return;}
    if(m[1]==='ch04'){const im=roll(Math.floor(e.moving?e.px/10:t/40)&3);g.drawImage(im,Math.round(x-20),Math.round(y-39));e.tall=22;return;}
    const im=BugArt.get(m[2],{frame:Math.floor(t/(e.jam?12:26))%2,flip}),hop=e.jam?Math.round(Math.abs(Math.sin(t*.13))*3):e.shiver?(t>>1)&1:0;e.tall=m[2]==='centipede'?22:34;
    g.fillStyle='rgba(60,40,110,.2)';g.beginPath();g.ellipse(x,y-1,25,5,0,0,7);g.fill();if(e.kneel)g.drawImage(im,Math.round(x-33),Math.round(y-50),66,54);else g.drawImage(im,Math.round(x-32+(e.shiver?hop:0)),Math.round(y-60-(e.jam?hop:0)));};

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
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=K(x,y);if(k==='void'||k==='planks')continue;const R=k==='moss'||k==='tall'&&[-4,-3,-2,-1,1,2,3,4].some(d=>K(x+d,y)==='moss'||K(x,y+d)==='moss')?LEAF:CLOUD,j=(a,b)=>hash2(x*3+a,y*3+b,41);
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
  const mood={glow:0,glowTo:0};
  const dark=()=>World.map&&World.map.id==='highstage'&&!!flag('c4_lights');
  function backdrop(g,cx,cy,t){const n=mood.dark!==undefined?mood.dark:dark();const im=sky(n),x=-((cx*.2+t*.04)%400+400)%400,y=-Math.round(clamp(cy*.14,0,110));for(let i=0;i<2;i++)g.drawImage(im,Math.round(x+i*400),y);
    if(mood.glow>.01){g.save();g.globalAlpha=mood.glow*(.85+Math.sin(t*.07)*.15);const h=threads();for(let i=0;i<2;i++)g.drawImage(h,Math.round(x+i*400),y);g.globalAlpha=mood.glow*.35;const q=g.createLinearGradient(0,VH,0,0);q.addColorStop(0,'#90ffd0');q.addColorStop(1,'rgba(60,200,170,0)');g.fillStyle=q;g.fillRect(0,0,VW,VH);g.restore();}
    for(let i=0;i<5;i++){const s=.35+i*.12,px=((i*131-cx*s-t*(.06+i*.03))%360+360)%360-60,py=((i*83-cy*s)%300+300)%300-40;g.globalAlpha=n?.35:.75;g.drawImage(wisp(i%3,n),Math.round(px),Math.round(py));}g.globalAlpha=1;}
  const wisp=(i,n)=>once('wisp'+i+n,()=>pxCanvas(60,24,p=>{const a=n?'#5c4cac':'#ffffff',b=n?'#40348c':'#d4e4ff',L=[[[12,14,8,6],[26,10,11,8],[42,13,10,7]],[[14,12,9,7],[30,14,12,6],[46,13,7,5]],[[18,12,7,6],[30,9,9,7],[40,14,9,5]]][i];for(const[x,y,q,w]of L)p.ell(x,y+2,q,w,b);for(const[x,y,q,w]of L)p.ell(x,y,q-.5,w-1,a);}));
  /** The stage at night, and the one second it's lit from below. */
  const stageLight=()=>flag('c4_lights')?mood.glow>.01?mixHex('#6a68c0','#c8fff0',mood.glow*.8):'#6a68c0':'day';
  const tick=()=>{mood.glow+=clamp(mood.glowTo-mood.glow,-.02,.02);};
  function shine(g,cx,cy,t){if(flag('c4_lights'))[[4,5],[5.7,3.1],[7.4,1.7]].forEach(([x,y],i)=>{const a=Math.round(x*16),b=Math.round(y*16),q=1+Math.round(1.5+Math.sin(t*.07+i*2)*1.4);g.fillStyle='#fff8c8';g.fillRect(a-q-1,b,q*2+3,1);g.fillRect(a,b-q-1,1,q*2+3);g.fillStyle='#ffffff';g.fillRect(a-1,b-1,3,3);});
    if(mood.glow<.02)return;g.save();g.globalCompositeOperation='lighter';g.globalAlpha=mood.glow*(.4+Math.sin(t*.06)*.1);const h=threads(),x0=Math.floor(cx/400)*400;for(let i=0;i<2;i++)for(let y=Math.floor(cy/330)*330;y<cy+VH;y+=330)g.drawImage(h,x0+i*400,y);g.restore();
    for(let i=0;i<34;i++){const x=cx+((hash2(i,1)*VW+Math.sin(t*.02+i)*9)%VW),u=(t*.006*(1+hash2(i,2))+hash2(i,3))%1;g.globalAlpha=mood.glow*(1-u);g.fillStyle=i%3?'#a8ffe0':'#ffffff';g.fillRect(x,cy+VH-u*VH*1.05,i%4?1:2,i%4?2:3);}g.globalAlpha=1;}
  /** Spotlights on the band once it's dark. They wander when the music's on. */
  function spots(glow,t){if(!flag('c4_lights'))return;const k=G.quest==='c4_gig'?1:.4;glow(14.5*16,10.6*16,86,'#fff0d0',1);glow(12*16,9.6*16,54,'#ffb0d8',.8);glow(17*16,9.6*16,54,'#a0d0ff',.8);glow(19.5*16,13*16,34,'#c8ffd8',.8);for(let i=0;i<3;i++)glow((14.5+Math.sin(t*.013+i*2.1)*7*k)*16,(17+Math.cos(t*.017+i)*2.4)*16,34,['#ff90c0','#ffe080','#90c8ff'][i],.55);}
  return{tick,spots,stageLight,shine,backdrop,under,mood,once,CLOUD,LEAF,RAIN,rim,turn:0};
})();

// ══ THE OTHER WAY UP ══════════════════════════════════════════
// With flag c4_flip set you walk about town on the ceiling: the whole map hangs the other way up, you stay the right way up,
// and up on the pad is still up on the screen. CH4.turn goes 0 (normal) → 1 (over) by itself, so the world *swings*.
{const over=()=>CH4.turn>.5&&!!World.map&&World.map.id==='high',W=World,draw=W.draw,ent=W.drawEnt,emo=W.drawEmote,prm=W.drawPrompt,guide=W.guide,tile=W.tileAt,rem=W.remember,dir=Input.dir;let last=null;
  CH4.over=over;CH4.spin=()=>{const to=flag('c4_flip')?1:0;CH4.turn=Test.fast?to:CH4.turn+clamp(to-CH4.turn,-.02,.02);};
  const angle=()=>ease.inOut(CH4.turn)*Math.PI,about=(x,y,a,f)=>{X.save();X.translate(x,y);X.rotate(a);X.translate(-x,-y);f();X.restore();};
  W.draw=function(){const here=this.map&&this.map.id==='high';if(this.map!==last){last=this.map;CH4.turn=here&&flag('c4_flip')?1:0;}if(!here||!CH4.turn)return draw.call(this);
    const nh=this.nohud,a=angle(),k=1+Math.sin(a)*.3;this.nohud=true;X.fillStyle=this.map.voidColor;X.fillRect(0,0,GW,GH);X.save();X.translate(GW/2,GH/2);X.rotate(a);X.scale(k,k);X.translate(-GW/2,-GH/2);CH4.rot=a;try{draw.call(this);}finally{CH4.rot=0;X.restore();this.nohud=nh;}
    if(!nh)this.hud(Math.round(this.cam.x*2)/2,Math.round(this.cam.y*2)/2);};
  // you and whoever is behind you stay upright. Mr. Ceiling is always the other way up from everybody else.
  const upright=(e,f)=>{const a=e.id==='ceiling'?Math.PI:CH4.rot&&(e.kind==='player'||e.kind==='follower')?-CH4.rot:0;if(!a)return f();const d=e.dir;if(CH4.rot>Math.PI/2&&e.kind!=='npc')e.dir=OPP[d];about(e.px+8,e.py+6,a,f);e.dir=d;};
  W.drawEnt=function(e){upright(e,()=>ent.call(this,e));};W.drawEmote=function(e){if(!CH4.rot||e.kind==='player'||e.kind==='follower')return CH4.rot?upright(e,()=>emo.call(this,e)):emo.call(this,e);about(e.px+8,e.py-19-(e.z||0)-(e.tall||0),-CH4.rot,()=>emo.call(this,e));};
  W.drawPrompt=function(){const p=this.promptAt,o=p&&p.obj;if(!CH4.rot||!p)return prm.call(this);about(p.x*TS+8,o?(o.y+o.h)*TS-Math.min(o.def.missing?16:objArt(o.def,o,this.t).height,44)-6:p.y*TS-16,-CH4.rot,()=>prm.call(this));};
  W.guide=function(cx,cy){if(!over())return guide.call(this,cx,cy);about(GW/2,GH/2,Math.PI,()=>guide.call(this,cx,cy));};
  W.tileAt=function(p){return tile.call(this,over()?{x:GW-p.x,y:GH-p.y}:p);};
  Fish.over=over;Fish.turn=(x,y,f)=>CH4.rot?about(x,y,-CH4.rot,f):f();   // the rod, the catch and the words about it are as upright as you are
  W.remember=function(){rem.call(this);const d=this.later.dir;if(d&&!d.f){d.f=1;if(over())d.d=OPP[d.d];}};
  Input.dir=function(){const d=dir.call(this);return d&&over()&&Scenes.is('world')&&!Dialog.active?OPP[d]:d;};
}
/** Swing the whole of High, High, High over, or back. */
async function c4Turn(s,on){if(!!flag('c4_flip')===!!on)return;s.sfx('squeak');s.shake(1,20);await s.wait(24);setFlag('c4_flip',on?1:0);s.sfx('whoosh');await s.wait(52);s.sfx('thud');s.shake(5,16);await s.wait(16);}

{ // props that only exist up here
  const{CLOUD,LEAF,once}=CH4,PINK=['#a8508c','#e07cb0','#ffa8cc','#ffd0e4','#fff2f8'],LIL=['#5c4ca0','#8c78d0','#b8a4f0','#dcd0ff','#f8f4ff'],GOLD=['#8c4c14','#c88020','#f0c040','#fce078','#fffcd0'],MINT=['#20707c','#40a890','#78dcb0','#b0f8d0','#f0fff4'],BLUE=['#28489c','#4878d0','#78b0f8','#b0d8ff','#eef8ff'];
  const heap=(p,L,R)=>{for(const[x,y,a,b]of L)p.ell(x,y+2,a,b,R[1]);for(const[x,y,a,b]of L)p.ell(x,y,a,b,R[2]);for(const[x,y,a,b]of L)p.ell(x-1,y-1.4,a*.84,b*.8,R[3]);for(const[x,y,a,b]of L)p.ell(x-a*.22,y-b*.34,a*.5,b*.38,R[4]);};
  const shade=(p,x,y,a,b)=>{p.behind=true;p.ell(x,y,a,b,'#4a3c9c38');p.behind=false;};
  /** Stairs to nowhere. Ten steps, a landing, a drop. */
  defObj('ch04_stairs',{w:4,h:2,size:[84,110],solid:['####','####'],art(p,o){const n=11;
    for(let i=n;i>=0;i--){const x=8+i*5.4,y=90-i*6.4,top=o.c==='mint'?MINT:PINK;p.rect(x,y+3,7,12+(i>8?0:4),i%2?LIL[2]:LIL[3]);p.rect(x+5,y+3,2,12+(i>8?0:4),LIL[1]);p.rect(x-1,y,8,3,top[3]);p.rect(x-1,y,8,1,top[4]);p.rect(x-1,y+3,8,1,top[1]);}
    for(let i=0;i<=n;i+=2){const x=9+i*5.4,y=90-i*6.4;p.rect(x,y-13,1,14,'#fff');p.rect(x+1,y-13,1,14,LIL[1]);}p.limb([[8,76],[8+n*5.4,76-n*6.4]],1.3,1.3,GOLD);p.ball(8,74,2.6,2.6,GOLD);p.ball(70,5,2.6,2.6,GOLD);
    p.outline('auto',{k:.5});const q=new Px(84,110);heap(q,[[10,101,9,6],[26,103,10,5],[42,102,9,6],[56,103,8,5]],CLOUD);q.outline('auto',{k:.6});p.stamp(q,0,0);shade(p,34,106,32,3);}});
  /** A door with no house. o.c paint, o.open: leads into the light, o.sign: something on it */
  defObj('ch04_door',{w:1,h:1,size:[34,50],light:{x:8,y:-16,r:30,c:'#ffe8c0',a:.5},art(p,o){const R={pink:PINK,mint:MINT,blue:BLUE,lilac:LIL,gold:GOLD}[o.c||'blue'];
    p.rect(6,5,22,40,LIL[1]);p.rect(6,5,22,2,LIL[3]);p.rect(6,5,2,40,LIL[2]);p.rect(9,8,16,37,o.open?'#fffbe0':R[2]);
    if(o.open){p.rect(9,8,5,37,R[2]);p.rect(13,8,1,37,R[0]);p.rect(15,20,8,25,'#ffffff');}else{p.rect(9,8,1,37,R[3]);p.rect(24,8,1,37,R[1]);for(const[a,b]of[[11,11],[18,11],[11,27],[18,27]]){p.rect(a,b,5,12,R[1]);p.rect(a+1,b+1,4,11,R[3]);}p.ell(22,26,1.4,1.4,GOLD[3]);}
    if(o.star){p.poly([[17,1],[18.6,4.6],[22,5],[19.4,7.4],[20.2,11],[17,9],[13.8,11],[14.6,7.4],[12,5],[15.4,4.6]],GOLD[3]);}
    p.outline('auto',{k:.5});const q=new Px(34,50);heap(q,[[8,45,6,4],[26,45,6,4],[17,46,6,3]],CLOUD);q.outline('auto',{k:.6});p.stamp(q,0,0);shade(p,17,47,14,2);}});
  /** The moon, in for repairs. Tied up like a boat. */
  defObj('ch04_moon',{w:2,h:1,size:[104,130],frames:8,fps:4,light:{x:20,y:-86,r:70,c:'#fff4c0',a:.9},art(p,o,s,f){const b=Math.round(Math.sin(f/8*Math.PI*2)*2),cx=54,cy=46+b;
    p.curve(56,cy+30,46,100,52,120,'#a87848',2);p.curve(56,cy+30,46,100,52,120,'#e8c890');
    p.ball(cx,cy,33,33,['#b09868','#e4cc80','#fbeeb0','#fffbe0','#ffffff'],{amb:.35,dither:.5});p.clip();for(const[x,y,r]of[[-16,-4,6],[14,14,8],[-6,20,5],[20,-8,4],[-22,14,3]]){p.ell(cx+x,cy+y,r,r*.85,'#e6d08c');p.ell(cx+x+1,cy+y+1,r-1.6,r*.85-1.4,'#f2e2a4');}p.unclip();
    p.curve(cx-19,cy+1,cx-13,cy+7,cx-7,cy+1,'#6c5040',2);p.curve(cx+3,cy+1,cx+9,cy+7,cx+15,cy+1,'#6c5040',2);p.ell(cx-2,cy+14,3+(f&4?1:0),2+(f&4?1:0),'#8c5c48');p.ell(cx-22,cy+9,4,2.4,'#ffc0a0');p.ell(cx+18,cy+9,4,2.4,'#ffc0a0');
    // nightcap
    p.gpoly([[cx-28,cy-19],[cx-8,cy-36],[cx+14,cy-38],[cx+38,cy-24],[cx+42,cy-10],[cx+33,cy-16],[cx+24,cy-20],[cx,cy-24]],BLUE,{from:[cx-20,cy-38],to:[cx+30,cy-10]});for(let i=0;i<9;i++){const u=i/8;p.ball(cx-29+u*56,cy-17-Math.sin(u*Math.PI)*9,4,3.4,CLOUD);}p.ball(cx+42,cy-7,4.4,4.4,CLOUD);
    if(f>3){p.path([[cx+34,cy-34],[cx+38,cy-34],[cx+34,cy-30],[cx+38,cy-30]],'#fff');}
    p.outline('auto',{k:.5});p.limb([[52,128],[52,114]],2.4,2.2,['#5c3860','#8c5c78','#b88890','#e0b8a8','#fce8d0']);p.rect(49,119,7,2,'#e8c890');p.outline('auto',{k:.5});shade(p,54,127,12,2);}});
  /** Somebody's house, the other way up. */
  defObj('ch04_upside',{w:5,h:2,size:[80,60],art(){},draw(g,x,y,t,o){const im=objArt(OBJ.sky_house,o._in||(o._in={o:{},seed:o.o.v||1}),t);g.fillStyle='rgba(74,60,156,.22)';g.beginPath();g.ellipse(x+40,y-3,30,5,0,0,7);g.fill();g.save();g.translate(Math.round(x+40-im.width/2),Math.round(y+Math.sin(t*.03)*1.5-4));g.scale(1,-1);g.drawImage(im,0,0);g.restore();}});
  /** The rolled-up leaves on the terrace: how big you'd need, to hide a bass player. o.shut / o.open */
  defObj('ch04_leaf',{w:2,h:1,size:[52,40],frames:4,fps:2,art(p,o,s,f){const L=LEAF.map((c,i)=>mixHex(c,['#1c5c30','#3c9c40','#70c850','#a8ec78','#e8ffb8'][i],.7)),b=o.still?0:[0,0,1,1][f];
    if(o.open){p.gpoly([[2,30],[10,21],[28,18],[46,22],[50,27],[38,34],[16,36]],L,{from:[4,18],to:[48,36]});p.line(5,30,49,26,L[0]);for(let i=0;i<5;i++){p.line(11+i*7,29-i*.6,16+i*7,22,L[1]);p.line(11+i*7,29-i*.6,17+i*7,34-i*.6,L[1]);}p.outline('auto');shade(p,26,36,22,2.4);return;}
    p.limb([[9,24-b*.5],[42,23-b*.5]],11+b*.5,10+b*.5,L);p.ell(8,24,6,11+b*.5,L[1]);p.ell(8,24,4.6,8.6,L[3]);p.ell(8.4,24.4,3.2,6,L[1]);p.ell(8.6,24.6,2,3.8,L[0]);for(let i=0;i<5;i++){p.line(16+i*6,24,20+i*6,15,L[1]);p.line(16+i*6,25,20+i*6,32,L[1]);}p.line(13,24,47,23,L[4]);
    for(const x of[20,33])for(let y=-11;y<=11;y++)p.set(x+Math.round(Math.sqrt(1-(y/11.6)**2)*2),24+y,'#fffcf0');p.poly([[41,14],[51,6],[47,17]],L[2]);p.line(41,14,51,6,L[4]);p.outline('auto');shade(p,26,36,22,2.4);}});
  /** Invisible extra tiles for bugs that take up more than one. */
  defObj('ch04_body',{w:3,h:1,size:[16,44],art(){},draw(){}});
  /** THE SEVENTEEN, TONIGHT */
  defObj('ch04_poster',{w:2,h:1,size:[40,44],art(p,o){for(const x of[6,32]){p.rect(x,8,3,34,LIL[1]);p.rect(x,8,1,34,LIL[3]);}p.rect(4,3,33,30,'#fff8e8');p.rect(6,5,29,26,o.c||'#e84880');p.ball(20,16,8,6,MINT);p.ball(13.5,13,2.6,2.6,'#ff5060');p.ball(26.5,13,2.6,2.6,'#ff5060');p.poly([[14,20],[6,27],[16,25]],'#ffd860');p.poly([[26,20],[34,27],[24,25]],'#ffd860');p.rect(12,26,2,4,'#fff');p.rect(16,26,5,1,'#fff');p.rect(20,27,1,3,'#fff');p.rect(24,26,6,1,'#fff');p.rect(24,28,4,1,'#fff');p.outline('auto',{k:.5});shade(p,20,42,14,2);}});
  /** One seat, from behind: whoever is in it looks over the top. o.you: the one everybody leaves empty */
  defObj('ch04_seat',{w:1,h:1,solid:false,size:[20,20],art(p,o){const R=o.you?GOLD:o.c==='b'?BLUE:PINK;p.rect(4,14,2,4,LIL[1]);p.rect(14,14,2,4,LIL[1]);p.rect(3,6,14,9,R[2]);p.rect(4,5,12,1,R[2]);p.rect(4,5,12,1,R[4]);p.rect(3,6,1,8,R[3]);p.rect(16,6,1,9,R[1]);p.rect(3,14,14,1,R[1]);for(const x of[7,10,13])p.set(x,9,R[1]);
    if(o.you){p.rect(5,7,10,6,'#fffce8');p.rect(6,8,8,1,'#a08050');p.rect(7,10,6,1,'#e04858');p.poly([[10,0],[11.4,2.6],[14,3],[12,4.8],[10,4.4],[8,4.8],[6,3],[8.6,2.6]],GOLD[3]);}p.outline('auto',{k:.5});shade(p,10,18,8,1.6);}});
  /** Fallen star */
  defObj('ch04_star',{w:1,h:1,size:[24,30],frames:4,fps:3,light:{x:8,y:-10,r:34,c:'#fff0a0',a:.8},art(p,o,s,f){const y=16+[0,1,1,0][f],a=[];for(let i=0;i<10;i++){const q=-Math.PI/2+i*Math.PI/5+.12,r=i%2?4:9;a.push([12+Math.cos(q)*r,y+Math.sin(q)*r]);}p.gpoly(a,GOLD);p.ell(11,y-1,2.4,2,'#fffce8');p.set(10,y+1,'#6c4010');p.set(13,y+1,'#6c4010');p.outline('auto',{k:.5});shade(p,12,28,8,2);}});
}

{ // the house you didn't know you had, and what's under the bed
  const WOOD=['#5c3454','#8c5870','#b88088','#dcae9c','#f8dcc0'],BLUE=['#28407c','#4468b0','#6c94dc','#a4c4f4','#e0f0ff'],SILK=['#c8b868','#e8d888','#f8eeb0','#fffad8','#ffffff'],RED=['#7c2440','#b83c50','#e06868','#f8a090','#ffd8c8'],GREY=['#2c2850','#4c4878','#7470a0','#a09cc8','#d4d0f0'];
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
    p.rect(3,2,28,24,WOOD[2]);p.rect(3,2,28,1,WOOD[4]);p.rect(3,25,28,1,WOOD[0]);p.rect(6,5,22,17,SILK[3]);for(let y=5;y<22;y++)for(let x=6;x<28;x++){const d=Math.hypot((x-17)/11,(y-13)/8.5),n=vnoise(x/3+f*.2,y/3,4);p.set(x,y,SILK[clamp(Math.round(4.6-d*1.7-n*1.5),0,4)]);}
    for(let i=0;i<7;i++){p.line(6,6+i*3,27,4+((i*5)%19),'#a8985860');}p.rect(16,5,2,17,WOOD[2]);p.rect(16,5,1,17,WOOD[3]);p.rect(6,13,22,1,WOOD[2]);p.rect(1,24,32,3,WOOD[3]);p.rect(1,26,32,1,WOOD[1]);
    p.poly([[1,1],[9,1],[6,10],[3,22],[1,22]],RED[2]);p.poly([[33,1],[25,1],[28,10],[31,22],[33,22]],RED[2]);p.rect(0,0,34,3,RED[3]);p.rect(0,2,34,1,RED[1]);p.outline('auto',{k:.5});}});
  /** Ten years of pencil marks, going up a door frame. */
  defObj('ch04_chart',{w:1,h:1,solid:false,size:[14,34],art(p){p.rect(3,1,8,31,'#fff4d0');p.rect(3,1,1,31,'#ffffff');p.rect(10,1,1,31,'#d8b888');[29,27,25,22,20,17,15,12,9,6].forEach((y,i)=>{p.rect(4,y,i===9?6:4,1,i===9?'#e04858':'#8c6878');p.set(9,y-1,'#b89898');});p.outline('auto',{k:.5});}});
  /** A sock. You remember this sock. */
  defObj('ch04_sock',{w:5,h:3,size:[98,88],solid:['###..','#####','.####'],art(p,o){const C=[RED,BLUE][o.v||0];p.limb([[20,16],[22,42]],15,16,C);p.limb([[22,44],[44,62],[72,62]],16,14,C);p.clip();for(let y=0;y<88;y++)for(let x=0;x<98;x++)if(p.get(x,y)){const k=x<40&&y<46?(y>>3)%2:0;if(k)p.set(x,y,mixHex(C[3],'#ffffff',.35));if((x+y*2)%5===0&&vnoise(x/6,y/6,2)<.5)p.set(x,y,C[1]+'58');}p.ball(78,62,11,13,ramp('#f8f0dc'));p.ball(16,56,9,9,ramp('#f8f0dc'));p.unclip();
    p.ell(20,9,16,6,C[1]);p.ell(20,8,16,6,C[3]);p.ell(20,8,13,4,'#1c1638');for(let x=5;x<36;x+=3)p.rect(x,12,1,7,C[1]);p.ell(82,56,4,3,'#1c1638');p.line(79,53,85,60,C[1]);p.outline('auto');shade(p,48,80,42,5);}});
  defObj('ch04_marble',{w:2,h:1,size:[36,38],light:{x:16,y:-14,r:30,c:'#b0e0ff',a:.6},art(p,o){const C=[BLUE,RED,['#1c6458','#309c7c','#60d0a0','#a8f0c8','#f0fff4']][(o.v||0)%3];p.ball(18,19,15,15,C,{amb:.4});p.clip();p.curve(6,26,18,4,30,20,'#fff8e0',4);p.curve(8,30,22,12,31,26,'#ffd860',3);p.unclip();p.ell(12,12,4,3,'#ffffff');p.ell(12,12,2,1.4,'#ffffff');p.set(25,27,'#ffffff');p.outline('auto');shade(p,18,34,13,3);}});
  /** Dust bunny. Harmless. Breeds. */
  defObj('ch04_bunny',{w:1,h:1,size:[24,28],frames:4,fps:3,variants:3,art(p,o,s,f){const y=17+[0,0,-1,0][f],r=seeded(s+3);p.limb([[9,y-6],[7+f%2,y-14]],2,2.4,GREY);p.limb([[14,y-6],[17-f%2,y-13]],2,2.4,GREY);for(let i=0;i<9;i++){const a=i*.7;p.ball(12+Math.cos(a)*5,y+Math.sin(a)*4,3+r()*1.6,3+r()*1.4,GREY);}p.ball(12,y,7,6,GREY,{amb:.35});p.rect(9,y-1,1,2,'#fff8c0');p.rect(14,y-1,1,2,'#fff8c0');p.set(12,y+2,RED[2]);p.outline('auto',{k:.5});shade(p,12,25,8,2);}});
  /** The gaps between the floorboards, and what's shining up through them. */
  defObj('ch04_crack',{w:6,h:2,flat:true,solid:false,size:[96,32],frames:8,fps:4,light:{x:48,y:-14,r:62,c:'#60ffc8',a:.7},art(p,o,s,f){const r=seeded(9+(o.v||0)*7);let y=16;for(let x=2;x<94;x++){if(r()<.2)y+=r()<.5?-1:1;y=clamp(y,6,25);const w=Math.sin(x/96*Math.PI)*3.2+(r()<.1?2:0),g=.5+.5*Math.sin(x*.15-f/8*Math.PI*2);for(let j=-Math.ceil(w);j<=w;j++)p.set(x,y+j,Math.abs(j)>w-1?'#1c1440':g>.7?'#f0ffe8':g>.35?'#80ffd8':'#38c8a0');if(r()<.06){let yy=y,xx=x;const d=r()<.5?-1:1;for(let i=0;i<9;i++){yy+=d*(r()<.7?1:0);xx+=r()<.5?1:-1;p.set(xx,yy,i<5?'#38c8a0':'#1c1440');}}}}});
  defObj('ch04_pencil',{w:5,h:1,size:[84,22],art(p){const G=['#8c5410','#c88820','#f8c840','#ffe488','#fffbd8'];p.rect(14,6,54,10,G[2]);p.rect(14,6,54,3,G[3]);p.rect(14,13,54,3,G[1]);p.poly([[68,6],[80,11],[68,16]],'#f0d0a0');p.poly([[75,8.6],[81,11],[75,13.4]],'#3c3458');p.rect(8,6,6,10,'#c8c8d8');p.rect(9,6,1,10,'#8888a8');p.rect(12,6,1,10,'#8888a8');p.ball(5,11,5,5,RED);p.rect(26,9,22,1,G[0]);p.outline('auto');shade(p,42,18,38,2);}});
  /** A triangle. The musical kind. */
  defObj('ch04_triangle',{w:1,h:1,size:[24,28],frames:6,fps:5,light:{x:8,y:-8,r:36,c:'#fff8d0',a:.9},art(p,o,s,f){p.line(12,5,4,20,'#a8b0d0',2);p.line(12,5,20,20,'#e8ecff',2);p.line(4,20,17,20,'#c8d0ec',2);p.line(12,5,12,1,'#e06868');const q=[[12,6],[17,14],[19,20],[10,21],[5,19],[9,11]][f];p.rect(q[0]-2,q[1],5,1,'#ffffff');p.rect(q[0],q[1]-2,1,5,'#ffffff');p.outline('auto',{k:.5});shade(p,12,24,8,2);}});
  /** Two thorns on a branch, minding their own business */
  defObj('ch04_thorns',{w:4,h:1,size:[64,40],art(){},draw(g,x,y,t){const im=CH4.once('bram',()=>pxCanvas(84,40,p=>{const B=['#4c2c48','#7c4c5c','#a87470','#cca088','#f0d0b0'];p.limb([[2,30],[20,22],[42,27],[62,20],[82,27]],4,3.4,B);p.limb([[24,23],[30,10],[38,6]],2.4,1.2,B);p.limb([[60,21],[56,34],[64,37]],2.2,1.2,B);for(const[a,b,d]of[[10,24,-1],[20,19,-1],[33,22,-1],[48,22,-1],[70,20,-1],[78,22,-1],[14,31,1],[40,31,1],[72,27,1]]){p.gpoly([[a-3,b],[a+3,b],[a+1,b+d*8]],['#3c6050','#5c9460','#90c878','#d0f0a0','#f8ffd8']);}p.outline('auto');}));
    g.fillStyle='rgba(74,60,156,.2)';g.fillRect(x+2,y-4,60,3);g.drawImage(im,x-10,y-38);const b=n=>((t+n)%260)<230?0:1;g.drawImage(BugArt.mini('treehopper','right',0),x+8,y-36-b(0)*2);g.drawImage(BugArt.mini('treehopper','left',0),x+36,y-35-b(110)*2);}});
  /** Falling water, the other way. It goes up, sits about in a cloud for a bit, and comes down as rain. */
  defObj('ch04_fountain',{w:4,h:3,size:[64,84],art(){},draw(g,x,y,t){if(CH4.stop)t=CH4.stop;const im=CH4.once('fnt',()=>pxCanvas(84,60,p=>{const S=['#5c50a0','#8c80cc','#b8b0ec','#dcd8fc','#fcfbff'],W=['#2c70c8','#50a0f0','#80c8ff','#c0ecff','#ffffff'];
        p.ell(42,42,38,14,S[1]);p.ell(42,38,38,14,S[3]);p.ell(42,37,37,13,S[4]);p.ell(42,38,33,10.5,S[1]);p.ell(42,40,32,9,W[1]);p.ell(42,41,28,7,W[2]);for(let i=0;i<13;i++){const a=i/12*Math.PI,q=42+Math.cos(a)*36,w=44+Math.sin(a)*11;p.rect(q,w-4,1,7,S[1]);}
        p.rect(37,20,10,22,S[2]);p.rect(37,20,3,22,S[4]);p.rect(44,20,3,22,S[1]);p.ell(42,42,9,4,W[3]);p.ell(42,20,15,5,S[2]);p.ell(42,18,15,5,S[4]);p.ell(42,18.6,12,3.4,W[1]);p.outline('auto',{k:.5});}));
      const cl=CH4.once('fntc',()=>pxCanvas(64,30,p=>{for(const[a,b,q,w]of[[14,18,12,8],[32,13,16,12],[50,18,12,8]]){p.ell(a,b+2,q,w,'#8a86d0');}for(const[a,b,q,w]of[[14,18,12,8],[32,13,16,12],[50,18,12,8]])p.ell(a,b,q,w,'#d6d0fc');for(const[a,b,q,w]of[[14,17,10,6],[32,11,14,9],[50,17,10,6]])p.ell(a,b,q,w,'#fcfbff');p.rect(24,15,2,2,'#54488c');p.rect(36,15,2,2,'#54488c');p.ell(31,20,2,1,'#e888a8');p.outline('auto',{k:.55});}));
      g.fillStyle='rgba(74,60,156,.2)';g.beginPath();g.ellipse(x+32,y-3,36,6,0,0,7);g.fill();g.drawImage(im,x-10,y-58);const by=Math.round(Math.sin(t*.04)*1.5);
      for(let i=0;i<5;i++){const w=(i-2)*5,q=Math.abs(i-2);for(let k=0;k<30;k++){const u=(k/30+t*.012)%1,yy=y-42-u*40,xx=x+32+w*(.4+u*1.5);g.fillStyle=(k+i)%4===0?'#ffffff':q>1?'#a0d8ff':'#78c0ff';g.fillRect(Math.round(xx),Math.round(yy),q>1?1:2,3);}}
      g.drawImage(cl,x,y-108+by);for(let i=0;i<12;i++){const u=((t*.022+i*.37)%1),xx=x+(i<6?-1:47)+((i*7)%17),yy=y-82+u*62;g.fillStyle='#90d0ff';g.fillRect(Math.round(xx),Math.round(yy),1,4);if(u>.94){g.fillStyle='#fff';g.fillRect(Math.round(xx)-1,Math.round(y-20),3,1);}}}});
  /** One leg of the bed. It goes up and up. */
  defObj('ch04_leg',{w:3,h:2,size:[54,150],zoff:0,art(p){const C=['#241838','#40284c','#5c3c60','#7c5474','#a07888'];p.grect(6,0,42,136,[C[1],C[2],C[3],C[2],C[1]],{horiz:true});for(let i=0;i<9;i++){const x=9+i*4.6;p.curve(x,0,x+Math.sin(i)*4,70,x,136,C[i%3===0?0:1]);}p.ell(27,60,6,9,C[1]);p.ell(27,60,4,6,C[2]);p.ell(27,60,2,3,C[0]);p.rect(4,120,46,22,C[2]);p.rect(4,120,46,3,C[4]);p.rect(4,138,46,5,C[1]);p.outline('auto',{k:.5});shade(p,27,144,26,4);}});
  /** Up between the cliffs: cloud, cut into steps. */
  defObj('ch04_steps',{w:4,h:4,flat:true,solid:false,size:[64,64],art(p){for(let i=0;i<8;i++){const y=i*8;p.rect(0,y,64,8,i%2?'#fbf9ff':'#f2eeff');p.rect(0,y,64,2,'#ffffff');p.rect(0,y+5,64,3,'#c8bcf4');p.rect(0,y+7,64,1,'#a898e4');for(let x=(i*13)%17;x<64;x+=17){p.rect(x,y+3,4,1,'#ffc4d8');}}for(const x of[0,61]){p.rect(x,0,3,64,'#ffc4d8');p.rect(x+(x?0:2),0,1,64,'#f090b8');}}});
  /** The whole band, in a shoebox. */
  defObj('ch04_shoebox',{w:2,h:1,size:[38,30],art(p){p.rect(2,4,34,22,'#c88860');p.rect(2,4,34,2,'#f0c098');p.rect(4,6,30,17,'#38245c');p.rect(4,6,30,3,RED[2]);for(let x=4;x<34;x+=4)p.ell(x+2,9,2,2,RED[1]);p.rect(4,18,30,5,'#e8b088');p.rect(4,18,30,1,'#ffe0b8');p.ball(19,15,3.4,3,['#143c34','#287858','#48b07c','#88e0a8','#d0ffd8']);p.set(17,13,'#ff4058');p.set(21,13,'#ff4058');p.ball(10,15,3,3,WOOD);p.line(8,12,7,9,'#2c2030');p.ball(28,15,2,2,BLUE);p.ball(25,16,2,2,BLUE);p.line(31,11,33,16,'#e8ecff');p.rect(17,25,4,3,'#f0c040');p.rect(17,24,4,1,'#fffcd0');p.rect(8,26,24,2,'#a06848');p.outline('auto',{k:.5});shade(p,19,28,16,2);}});
}

// ══ PEOPLE ════════════════════════════════════════════════════
const _c4=(id,name,bug,v)=>{CAST[id]={name,sprite:bug.includes(':')?bug:'bug:'+bug,v};};
_c4('tiny','TINY','elephant',1.5);_c4('rollo','ROLLO','tentcat',.8);_c4('lunam','LUNA','luna',1.2);_c4('kingthorn','KING THORN','treehopper',1.15);
_c4('thorn1','A THORN','treehopper',1.1);_c4('thorn2','ANOTHER THORN','treehopper',1.3);_c4('dawn','DAWN','mayfly',1.45);_c4('noon','NOON','mayfly',1.3);_c4('dusk','DUSK','mayfly',1.1);
_c4('nan','GRANDMA BEDBUG','bedbug',.95);_c4('holes','MISS HOLES','clothesmoth',1.2);_c4('atlasm','ATLAS','atlas',.7);_c4('moorer','MOON PARKER','tardigrade',.6);_c4('lampy','THE LAMPLIGHTER','glowworm',.85);
_c4('ceiling','MR. CEILING','housefly',1.35);_c4('critic','THE CRITIC','cricket',1);_c4('wed1','NEWLYWED','ladybug',1.2);_c4('wed2','OTHER NEWLYWED','ladybug',1.35);_c4('crabby','SOMEBODY CHANGING','crabspider',1.1);
_c4('monster','THE MONSTER UNDER THE BED','centipede',.5);_c4('petal','A FLOWER','orchid',1.25);
/** Whoever is walking behind you, now that you can understand them. */
const ch4Mine=()=>G.party.find(b=>b.key!=='king'&&b.hp>0)||G.party.find(b=>b.key!=='king')||G.party[0]||{id:'firefly'},ch4Bag=()=>G.party.find(b=>b.key==='king');
CAST.ch04_me={get name(){return bugName(ch4Mine());},get sprite(){return'bug:'+ch4Mine().id;},v:1.3};

// ══ THE ROAD ══════════════════════════════════════════════════
const C4_LEAF=[[55,22],[61,24],[52,32],[59,36]],ch4Knocked=()=>[1,2,3,4].filter(i=>flag('c4_l'+i)).length,ch4Leaf=()=>[1,2,3,4].find(i=>!flag('c4_l'+i))||flag('c4_who')||4;
defQuest('c4',{text:'Shut your eyes and climb',map:()=>flag('c4_in')?'high':World.map.id==='high'?'high':'hollow',at:()=>World.map.id==='high'||!MAPS.hollow?[31,53]:(MAPS.hollow.gates||{}).clearing||[1,1]});
defQuest('c4_bridge',{text:'Cross the rainbow into town',map:'high',at:'thorngate'});
defQuest('c4_old',{text:'Wake the big one by the fountain',map:'high',at:'seventeen'});
defQuest('c4_tiny',{text:()=>['Find TINY the drummer. He\'s hiding','Find TINY again. Try the lantern','Find TINY again. Try the clothesline'][flag('c4_t2')?2:flag('c4_t1')?1:0],map:'high',at:'tiny'});
defQuest('c4_rollo',{text:()=>ch4Knocked()?`Knock on another leaf (${ch4Knocked()} of 4)`:'Find ROLLO: knock on the leaves',map:'high',at:()=>'leaf'+ch4Leaf()});
defQuest('c4_luna',{text:'See LUNA, outside the blue house',map:'high',at:'lunam'});
defQuest('c4_window',{text:'Go in and look out the window',map:'highroom',at:'silkwindow'});
defQuest('c4_bed',{text:'Look under your bed',map:'highroom',at:'kidbed'});
const c4Below=()=>!!World.map&&World.map.id==='highunder';
defQuest('c4_under',{text:()=>!c4Below()?'Crawl back under the bed':flag('c4_boo')?'Get the triangle out of the gray':'Go south. Something is moving there',map:()=>c4Below()?'highunder':'highroom',at:()=>!c4Below()?'kidbed':flag('c4_boo')?'triangle':'monster'});
defQuest('c4_ting',{text:'Take LUNA her triangle',map:'high',at:'lunam'});
defQuest('c4_boys',{text:"See who's screaming by the fountain",map:'high',at:'noon'});
defQuest('c4_king',{text:'Ask the King for the stage',map:'high',at:'kingthorn'});
defQuest('c4_ceil',{text:'Ask MR. CEILING about the steps',map:'high',at:'ceiling'});
defQuest('c4_door',{text:'Go through the pink door',map:'high',at:'pinkdoor'});
defQuest('c4_down',{text:()=>flag('c4_flip')?'Go DOWN the steps to the King':'Use the pink door again, bottom handle',map:'high',at:()=>flag('c4_flip')?'kingthorn':'pinkdoor'});
defQuest('c4_seat',{text:'Sit in your seat: front row, the gold one',map:'highstage',at:'yourseat'});
defQuest('c4_gig',{text:'Get up on that stage',map:'highstage',at:'seventeen'});
defQuest('c4_last',{text:'One more, with OLD SEVENTEEN',map:'highstage',at:'seventeen'});
defQuest('c4_sleep',{text:'Lie down on the bed-shaped cloud',map:'highstage',at:'cloudbed'});

const c4At=q=>flag('c4_done')||questReached(q),c4On=(a,b)=>()=>c4At(a)&&!(b&&c4At(b)),c4Home=()=>!questReached('c4_seat')||flag('c4_done');
/** Where to go next, for the friends who stay in town and get asked */
const c4Where=()=>({c4_tiny:flag('c4_t2')?'TINY? There was a crash by the *clothesline,* in the *southeast* corner.':flag('c4_t1')?'TINY? He\'s behind the lantern, in the *southwest* corner. Mostly.':'TINY\'s hiding *west,* over the bridge, by the lake.',
  c4_rollo:'*Rollo\'s* over the *east* bridge, in one of those rolled-up leaves. Knock on all of them.',c4_luna:'*Luna\'s* outside the *blue house,* on the *east* side of town.',c4_window:'The blue house, on the *east* side? There\'s a light in the *window* in there. Go look out of it first.',c4_bed:'Luna\'s triangle is in the *blue house,* on the *east* side. Under the bed.',c4_under:'Luna\'s triangle is in the *blue house,* on the *east* side. Under the bed.',
  c4_ting:'*Luna* wants that triangle. She\'s outside the *blue house,* on the *east* side.',c4_boys:'Hear that screaming? It\'s right by the *fountain.*',c4_king:'The King? Go *north,* all the way up the steps.',c4_ceil:'*Mr. Ceiling?* *North,* up the steps, at the *east* end of the pink path.',
  c4_door:'The *pink door?* *North,* up the steps, at the *west* end of the pink path.',c4_down:CH4.over()?'The King? *North* is *down* now. So go down the steps.':'The *pink door* again, *bottom* handle. Then go *down* the steps to the King.'}[G.quest]);
const c4Tag=async(s,who)=>{const w=c4Where();if(w)await s.say(who,w);};
/** Bugs up here are big. One tile to stand on, one either side that you can also talk to. */
const C4N=[],C4O=[];
function ch4Big(id,bug,x,y,o){C4N.push(Object.assign({id,sprite:'big:'+bug,x,y,noturn:true},o));for(const d of[-1,1])C4O.push(['ch04_body',x+d,y,{w:1,h:1,if:o.if,label:'Talk',talk:s=>{const e=World.ent(id);return(e&&e.def&&e.def.talk||o.talk)(s,e);}}]);}

// ── the band ──
ch4Big('seventeen','cicada',37,31,{dir:'left',if:()=>!questReached('c4_seat')&&!flag('c4_done'),talk:seventeenTalk});
ch4Big('tiny','elephant',9,36,{dir:'right',if:()=>!flag('c4_t1'),talk:tinyTalk});
ch4Big('tiny','elephant',21,36,{dir:'left',if:()=>flag('c4_t1')&&!flag('c4_t2'),talk:tinyTalk});
ch4Big('tiny','elephant',42,36,{dir:'left',if:()=>flag('c4_t2')&&!flag('c4_tdone'),talk:tinyTalk});
ch4Big('tiny','elephant',27,32,{dir:'right',if:()=>flag('c4_tdone')&&c4Home(),talk:tinyTalk});
ch4Big('rollo','tentcat',37,27,{dir:'left',if:()=>flag('c4_rollo')&&c4Home(),talk:rolloTalk2});
ch4Big('lunam','luna',47,27,{dir:'left',if:()=>!flag('c4_ting'),talk:lunaTalk});
ch4Big('lunam','luna',26,28,{dir:'right',if:()=>flag('c4_ting')&&c4Home(),talk:lunaTalk});

async function seventeenTalk(s){
  if(G.quest==='c4_old')await c4Front(s,'seventeen');
  if(!questReached('c4_old')){await s.say('seventeen','zzz');return;}
  if(!questPast('c4_old')){
    await s.emote('seventeen','zzz',50);await s.say('seventeen',['...five more minutes, Mom...']);
    const c=await s.choose(null,'He is snoring in tune.',['Poke him','Hum along']);
    if(c===0){s.sfx('hit');await s.jump('seventeen',1.4);}else{s.sfx('chirp');await s.wait(40);}
    await s.emote('seventeen','!');
    await s.say('seventeen',c?'Who\'s flat?':'Who\'s *there*?');
    await s.say('seventeen',['Seventeen years I was asleep. In the *ground*. I woke up last night.','How long were you out?']);
    await s.choose('seventeen','Well? How long?',['Ten years','I was in a cocoon']);
    await s.say('seventeen','Ten years? *Amateur*.');
    await s.wait(20);await s.face('seventeen','player');await s.wait(30);
    await s.say('seventeen',['Hold on. Do I know you?','Shut your eyes for a second.']);
    await s.wait(30);await s.say('seventeen',['No. I lost it. Open them up, you\'re next to a fountain.','I\'m *OLD SEVENTEEN*. Singer. You\'ve heard me. Everybody\'s heard me. That\'s kind of the point of me.']);
    await s.say('seventeen',['Here\'s how it works. You sleep seventeen years. You get *one night*. You sing.','Tonight\'s the night. I\'ve got a stage. I\'ve got a crowd. I\'ve got *no band*.']);
    await s.say('seventeen',['*TINY* plays drums. He\'s hiding. He\'s terrible at it.','*ROLLO* plays bass. He rolled himself up in a leaf.','And *LUNA* plays the triangle.']);
    await s.choose('seventeen','Something funny about the triangle?',['No','A little']);
    await s.say('seventeen',['Just you wait.','Start with *Tiny*. He went *west*, over the bridge, to hide by the lake. When you find him, look surprised.']);
    s.quest('c4_tiny');return;
  }
  if(!flag('c4_letter')){setFlag('c4_letter');await s.say('seventeen',['Do me a favor, read me this letter. My eyes are just for show.']);
    await s.read(['It\'s from a museum. *"Dear Sir. You hold the record for LONGEST NAP. Please send a photograph."*']);
    await s.say('seventeen',['*Longest*? Ha! Not even close.','I was in the ground seventeen years, and somebody else was already down there. Right underneath me. Snoring.','That\'s where I got the tune.']);
    await s.say('seventeen','Here. Send them a picture. That\'s my good side. They\'re all my good side.');setFlag('c4_photo');s.sfx('item');await s.read('You got a *signed photo* for the museum. He signed it right across his face.');}
  const q=G.quest;
  await s.say('seventeen',q==='c4_tiny'?(flag('c4_t2')?'I heard a crash by the *clothesline*, *southeast* of here. That\'s him being sneaky.':flag('c4_t1')?'Tiny just tiptoed right past me. Try the lantern in the *southwest* corner.':'Tiny\'s the size of a couch. He\'ll be behind something the size of a *cup*. Go *west*, over the bridge, by the lake.'):q==='c4_rollo'?'Rollo\'s over the *east* bridge, in one of the leaves. Knock. Keep knocking.':q==='c4_luna'?'Luna\'s by the *blue house*, just *east* of here. She\'s been knocking on that door for *days*. Nobody\'s home.':q==='c4_window'?'The blue house, just *east* of here? I can hear voices at the *window* in there. Look out of it first. Then the bed.':/bed|under/.test(q)?'It\'s under the bed? In the *blue house*? I\'ve been under things for seventeen years. You won\'t catch *me* looking under a bed.':q==='c4_ting'?'You\'ve got it? Don\'t give it to me. Give it to *Luna*, by the *blue house*. I\'m not allowed to hold it.':q==='c4_boys'?'Hear that? They\'re right by the *fountain*. It\'s a boy band. You\'ll see the *hair* first.':q==='c4_ceil'?['The King said no? Go ask *Mr. Ceiling*. *North*, up the steps, at the *east* end of the pink path.','He sees things differently.']:/door|down/.test(q)?['Go *down* the *up* steps? I\'ve known drummers who\'d think of that. *Never* a singer.','You want the *pink door*. *North*, up the steps, at the *west* end of the path. *Bottom* handle.']:'The stage is *north*, all the way up the steps. Some guy up there calls himself a king. In my day, kings came with a *horse*.');
}

async function tinyTalk(s){
  if(questReached('c4_tiny')&&!flag('c4_tdone'))await c4Front(s,'tiny');
  if(flag('c4_done')){await s.say('tiny',flag('gameDone')?['I heard you, you know. From all the way down there. *Everyone* did.','I didn\'t hide. I was behind a door, but it was *open*.']:['*Old Seventeen* went back in the ground at sunrise. He told me, "Keep the beat."','So I\'m keeping it. It\'s in *here*. Ba-dum.']);return;}
  if(!questReached('c4_tiny')){await s.say('tiny',flag('c4_shh')?'Still nobody.':'There\'s nobody here. It\'s only a tulip.');setFlag('c4_shh');return;}
  if(!flag('c4_t1')){
    await s.read('An enormous beetle is standing behind a small tulip.');
    const c=await s.choose('tiny','...',['Found you','What a nice tulip']);
    if(c===0)await s.say('tiny',['No, you didn\'t.','...','Did you?']);else await s.say('tiny',['Thank you. I\'m *very* proud of it.','Oh, *shoot*.']);
    await s.emote('tiny','sweat');await s.say('tiny','Excuse me. I just remembered I\'m supposed to be somewhere else.');
    await c4Sneak(s,'r3 u1 r2');setFlag('c4_t1');s.refresh();await s.read(['He tiptoes back *east* over the bridge. The bridge does not enjoy it.','Across the gap, in the *southwest* corner of town, something huge squeezes in behind a *lantern*.']);return;}
  if(!flag('c4_t2')){
    await s.read('He is standing behind a lantern. The lantern is *on*. He is lit up like a birthday cake.');
    const c=await s.choose('tiny','Is it the horn? It\'s the horn that gives me away, isn\'t it.',['It\'s the horn','It\'s all of you']);
    await s.say('tiny',c?'...All of me. That\'s most of me.':'I *knew* it. I tried putting a hat on it. Then it just looked like I\'d caught a hat.');
    await s.say('tiny','Let me try again. Count to ten. Do it *slowly*. There\'s a lot of me to move.');
    await c4Sneak(s,'r5');setFlag('c4_t2');s.refresh();await s.read('One. Two. There\'s a crash to the *east*, over by the *clothesline*. Somebody says *"sorry"* to a tree.');return;}
  if(!flag('c4_tdone')){
    if(!flag('c4_t3')){
      await s.read('There\'s a bedsheet on the clothesline. The bedsheet has a horn.');
      await s.say('tiny','There\'s nobody here. Just laundry.');
      await s.choose(null,'What do you say to laundry?',['Hello, laundry','Tiny.']);
      await s.wait(40);await s.say('tiny',['...','Okay. You\'re very good at this.']);
      await s.say('tiny',['I like playing the drums. It\'s the *looking up* I don\'t like.','There was this one seat, in the front row. The same kid sat in it every night, for *ten years*.','Eyes shut. Smiling. So I\'d play to that kid, and I\'d be okay.']);
      s.music(null);await s.wait(30);
      await s.say('tiny',['Then one night I looked up, and the seat was *empty*.','I dropped both sticks.']);
      await s.wait(60);await s.emote('tiny','?');await s.say('tiny','...Would you shut your eyes for a minute?');
      await s.choose(null,'He has come out from behind the sheet.',['Shut your eyes','Shut your eyes and smile']);
      await s.fadeOut(24);await s.wait(70);await s.say('tiny','*Oh*.',{pic:null});await s.wait(30);await s.say('tiny','It\'s *you*.',{pic:null});await s.fadeIn(24);
      s.burst('tiny','heart',10);s.mapMusic();
      await s.say('tiny',['You woke *up*. That\'s where you went. You were just waking up.','I thought it was the drum solo.']);
      setFlag('c4_t3');}
    await s.say('tiny',['I\'m really out of practice. Would it be okay if I *hit* something?','Politely.']);
    await s.battle({name:'TINY',sprite:'bug:elephant',team:[['elephant',20]],bg:'sky',music:'boss',money:260,boss:true,intro:'Tell me if it hurts. I\'ll stop.',lose:'Oh, that was *wonderful*. Thank you.',
      events:[{when:'hp',below:.5,once:true,do:async ui=>{await ui.say('tiny','Ba-dum. Sorry. *Tss*.');ui.shake(6,20);}}]});
    setFlag('c4_tdone');s.refresh();await s.wait(10);
    await s.say('tiny',['I\'ll do it. I\'ll do the show.','Drums are very big. When you think about it, they\'re the best thing up here to *hide behind*.']);
    s.quest('c4_rollo');await s.say('tiny',['Is *Rollo* next? Something scared him. I know the look.','Go over the *east* bridge. There are four rolled-up leaves. He\'s in *one* of them, so knock on them all.']);return;}
  await s.say('tiny',pick(['Will you be in your seat? You don\'t have to smile. It helps, though.','I\'ve been practicing on the fountain. I apologized to the fountain.','Ba-dum. *Tss*. ...Too loud?']));
  await c4Tag(s,'tiny');
}
/** Big bugs hide you when you come at them from behind. Walk round to where people can see you. x0..x1 = the tiles it takes up. */
async function c4Round(s,x0,x1,y,id,front){const p=World.player;if(front?p.y>y:p.y>=y||p.x<x0||p.x>x1)return;
  const w=[...(front?[]:[[x0-1,y],[x1+1,y]]),...Array.from({length:x1-x0+1},(_,i)=>[x0+i,y+1])].map(([x,v])=>{if(!World.free(x,v,p,'down')||World.kind(x,v)==='tall')return null;const q=World.pathFor(p,x,v);return q&&q.length<10?[q.length,x,v]:null;}).filter(Boolean).sort((a,b)=>a[0]-b[0])[0];
  if(!w)return;await s.walk('player',[w[1],w[2]],{speed:8});await s.wait(4);if(id)s.face('player',id);else p.dir=p.x<x0?'right':p.x>x1?'left':'up';}
const c4Front=(s,id)=>{const e=World.ent(id);return e?c4Round(s,e.x-1,e.x+1,e.y,id):Promise.resolve();};
/** Sixteen legs' worth of tiptoe, and gone. */
async function c4Sneak(s,path){const e=World.ent('tiny');if(!e)return;e.jam=1;for(const p of path.split(' ')){s.sfx('step');await s.walk('tiny',p,{speed:14,ghost:true});}s.burst('tiny','dust',10);s.hide('tiny');e.jam=0;await s.wait(20);}

async function lunaTalk(s){
  if(!flag('c4_done'))await c4Front(s,'lunam');
  const card=t=>s.say('lunam',t);
  if(flag('c4_done')){await card(flag('gameDone')?'"I HEARD IT HUM BACK."':'"SEVENTEEN YEARS IS A LONG TIME TO HOLD A TRIANGLE."');await card(flag('gameDone')?'"I ALWAYS SAID IT WAS THE IMPORTANT PART."':'"I HAVE STARTED."');return;}
  if(!questReached('c4_luna')){await s.read('She has no mouth. Luna moths don\'t have one. She holds up a *card*.');await card('"HELLO. I AM WAITING FOR SOMEBODY TO COME HOME."');return;}
  if(!questPast('c4_luna')){
    await s.read(['A luna moth. They don\'t have mouths. Not even small ones.','She has a stack of *cards* under one wing.']);
    await card('"HELLO."');await card('"MY TRIANGLE ROLLED UNDER THE BED IN THIS HOUSE."');await card('"I HAVE KNOCKED EVERY DAY. NOBODY ANSWERS."');
    await s.choose(null,'It\'s a small blue house with a star on the roof. You\'ve never seen it before.',['Whose house is it?','I\'ll knock']);
    await s.face('lunam','player');await s.wait(40);await card('"..."');await s.read('She goes through the whole stack looking for the right card.');
    await card('"HAPPY BIRTHDAY, UNCLE KEN."');await s.emote('lunam','sweat');await card('"IT IS YOUR HOUSE, DEAR."');
    s.quest('c4_window');await s.read('The mailbox has your name on it. It\'s in *your* handwriting.');await card('"GO ON IN. MY TRIANGLE IS UNDER YOUR BED."');await card('"BUT LOOK OUT THE *WINDOW* FIRST. I CAN HEAR VOICES IN IT."');return;}
  if(!questReached('c4_ting')){await card('"GO ON IN. IT IS YOUR DOOR."');await card('"MY TRIANGLE IS UNDER THE BED. WATCH OUT FOR THE MONSTER."');if(G.quest==='c4_window')await card('"BUT LOOK OUT THE *WINDOW* FIRST. I CAN HEAR VOICES IN IT."');return;}
  if(!questPast('c4_ting')){
    await s.read('You hold out the triangle. It\'s the size of a cookie.');await s.wait(20);
    await s.emote('lunam','heart',50);s.music(null);await s.wait(50);
    s.sfx('glass');CH4.stop=World.t;s.burst('lunam','star',4);await s.wait(130);CH4.stop=0;
    await card('"THAT IS MY WHOLE PART."');await card('"IT COMES AFTER THE LOUD PART."');await card('"WHEN EVERYBODY THINKS IT IS OVER."');
    setFlag('c4_ting');s.refresh();s.mapMusic();s.quest('c4_boys');await s.wait(20);s.sfx('crowd');await s.read('Somebody is screaming over by the *fountain*, just *west* of here. It\'s the *good* kind of screaming.');return;}
  await card(flag('c4_king')?'"SEE YOU UP THERE."':pick(['"NO MOUTH, SO NO LUNCH. YOU GET A LOT DONE."','"YOU MUST BE JOKING." ...No. Wrong card. "GOOD LUCK."']));
}

async function rolloTalk2(s){if(flag('c4_done')){await s.say('rollo',flag('gameDone')?'*Wings*. Any day now. I can feel it in all sixteen feet. I\'m not even *mad* about it.':['I might give wings a try. In a while. No rush.','I wrote all the songs on the *inside* of my leaf. So they\'ll be the first thing I see.']);return;}
  await s.say('rollo',pick(['Still me. I checked.','I kept the leaf. For *emergencies*.','That tune\'s going around in my head. There\'s a lot of me for it to go around.']));await c4Tag(s,'rollo');}

// ── the bridge ──
async function thornsTalk(s){
  if(!questPast('c4')){await s.read('A thorny branch.');return;}
  if(!flag('c4_hedge')){await s.read('A thorny branch, right across the bridge. Two of the thorns are breathing.');
    await s.say('thorn1','Move along. We\'re thorns.');
    const c=await s.choose('thorn2','Just thorns.',['Thorns don\'t talk','Sorry, thorns']);
    if(c===0){await s.wait(50);await s.say('thorn2',['...','That\'s a good *point*.']);}else{await s.say('thorn2','That\'s okay!');await s.wait(20);await s.say('thorn1','You *answered!* Thorns don\'t *answer!*');}
    await s.say('thorn1',['Fine. *Royal Guard*. Nobody crosses, by order of the King.','He\'s a new king. It\'s a new job. We get a hat after three months.']);setFlag('c4_hedge');}
  else await s.say('thorn1','Halt again.');
  await s.battle({name:'TWO THORNS',sprite:'bug:treehopper',team:[['treehopper',18],['treehopper',18]],bg:'sky',music:'trainer',money:180,intro:'We\'re *pointy*.',lose:'We\'d like to go back to being thorns.'});
  setFlag('c4_thorns');s.refresh();
  s.spawn({id:'t1',sprite:'mini:treehopper',x:31,y:48,dir:'down'});s.spawn({id:'t2',sprite:'mini:treehopper',x:32,y:48,dir:'down'});
  await s.say('thorn2',['Okay, go ahead. Town is *north*, over the rainbow.','Watch out for the third stripe. It\'s wet.']);
  if(ch4Bag()){await s.wait(20);await s.emote('t1','!');await s.say('thorn1',['Wait. What\'s that in your *bag*?','...']);await s.all(s.jump('t1',1.2),s.jump('t2',1.2));s.music(null);await s.wait(50);await s.say('thorn1','*Sir*.');await s.say('thorn2','*Sir*.');await s.wait(30);await s.say('thorn1','Not you.');s.mapMusic();}
  await s.all(s.walk('t1','l1'),s.walk('t2','r1'));s.burst('t1','dust',6);s.burst('t2','dust',6);s.despawn('t1');s.despawn('t2');
  s.quest('c4_old');
}

// ── the terrace ──
async function leafTalk(s,i){
  const id='leaf'+i,was=flag('c4_l'+i);
  if(!questReached('c4_rollo')){await s.read('A leaf, rolled up tight and tied with silk. Somebody inside is humming a very low note.');return;}
  if(was===1){await s.say('wed1',flag('c4_gig')?'We could hear the *band* from in here! We *danced*! There\'s not much room!':'Still on our honeymoon! Try another leaf!');return;}
  if(was===2){await s.read('Just a crust now, and a new note. *"I SAW THAT."*');return;}
  if(was===3){await s.say('crabby','I went with the *yellow*. Do you like the yellow? Don\'t answer.');return;}
  if(was===4){await s.read(flag('c4_rollo')?'An empty leaf. It still smells like a bass player.':'"There\'s nobody in here."');if(!flag('c4_rollo'))await rolloTalk(s);return;}
  await c4Round(s,C4_LEAF[i-1][0],C4_LEAF[i-1][0]+1,C4_LEAF[i-1][1],null,true);s.sfx('knock');s.sfx('thud');await s.wait(24);const n=ch4Knocked();
  if(n===0){await s.say('wed1','*Occupied!*');await s.say('wed2','We\'re on our *honeymoon!*');await s.choose(null,'It is one leaf.',['Congratulations','In a leaf?']);await s.say('wed1',['We looked at a petal first. Too expensive.','The bass player? He\'s in another leaf. He *hums*. It\'s very romantic, if you don\'t know him.']);setFlag('c4_l'+i,1);await c4Leaves(s);}
  else if(n===1){await s.wait(30);await s.read(['No answer. You peek in at the end.','It\'s a *sandwich*. It has its own room.','There\'s a note. *"ROLLO\'S. HANDS OFF."*']);await s.choose(null,'Nobody is looking.',['Take a bite','Take a polite bite']);await s.give('leafwrap',2);setFlag('c4_l'+i,2);await c4Leaves(s);}
  else if(n===2){await s.say('crabby','I\'m *CHANGING!*');const c=await s.choose(null,'It\'s a crab spider. They change color. It takes about three days.',['Sorry!','Into what?']);await s.say('crabby',c?'Into someone who *hits people*!':'You\'re *still looking*!');
    await s.battle({name:'SOMEBODY CHANGING',sprite:'bug:crabspider',team:[['crabspider',19],['crabspider',18]],bg:'sky',music:'trainer',money:200,intro:'I was *halfway to yellow*!',lose:'Shut the leaf. It\'s *cold* out there.'});
    setFlag('c4_l'+i,3);await s.say('crabby',['Sorry. I get like this between colors.','If you ever battle *Old Seventeen*, catch one of us in the tall grass first. His wings are thin, and we *bite*.']);await c4Leaves(s);}
  else{await s.say('rollo','There\'s nobody in here.');const c=await s.choose(null,'It\'s a very low voice.',['Then who said that?','OK, nobody']);await s.wait(30);await s.say('rollo',c?['...','You\'re the first one to take that well.']:['...','Nobody. He\'s a friend of mine.']);setFlag('c4_who',i);setFlag('c4_l'+i,4);s.refresh();await rolloTalk(s);}
}
/** Your bug keeps count of the leaves you still have to knock on */
async function c4Leaves(s){const l=['north','east','west','south'].filter((_,i)=>!flag('c4_l'+(i+1))).map(d=>'*'+d+'*');
  await s.say('ch04_me',l.length>1?`Nope. ${['','','Two','Three'][l.length]} more leaves to knock on: ${l.slice(0,-1).join(', ')} and ${l[l.length-1]}.`:`Nope. That leaves *one* leaf, on the ${l[0]} side. ...*Leaves*. Ha.`);}
async function rolloTalk(s){const i=flag('c4_who')||4,L=C4_LEAF[i-1];
  await s.say('rollo',['Seventeen sent you. I know. The show.','I can\'t. I\'m in the leaf now. You know what happens to a caterpillar who goes in a leaf.']);
  await s.say('rollo',['My brother went in one. Great guy. Came out a week later with *wings*. Didn\'t know a single song.','He looked right at me and said, "Do you know where there are any *lamps*?"']);
  s.music(null);await s.say('rollo','You were in a cocoon. Ten years, they say. Did you come out the same?');
  const c=await s.choose('rollo','Did you come out *you*?',['I don\'t know yet','Mostly. Taller','I still know the songs']);
  await s.wait(40);
  await s.say('rollo',c===0?['...','That\'s the first true thing anyone\'s said to me through this leaf.']:c===1?['*Taller*.','I wouldn\'t mind taller.']:['Which one?','...No. Don\'t tell me. Hum it.']);
  await s.wait(20);await s.read(c===2?'So you *hum* it.':'You don\'t know what to say. So you *hum* a little.');s.sfx('hum');await s.wait(50);await s.say('rollo',['I know that song.','I *still* know that song!','Okay. I\'m coming out.']);
  s.shake(3,20);await s.wait(30);s.shake(4,24);await s.wait(30);await s.say('rollo',['I\'m stuck.','Give me a push, would you? A *small* o-']);
  // One of the great entrances.
  await s.wait(8);s.sfx('dash');setFlag('c4_push',1);const ex=L[0]+2,ey=L[1]+1;s.spawn({id:'roll',sprite:'ch04:roll',x:L[0]+1,y:L[1],dir:'right',solid:false});CH4.gone=i;s.refresh();s.sfx('roll');
  s.pan(62,L[1],30);await s.walk('roll',[...Array(65-ex)].map(()=>'r1').join(' ')||'r1',{speed:4,ghost:true});
  await s.wait(6);await s.emote('roll','!',24);s.sfx('drop');const e=World.ent('roll');for(let k=0;k<(Test.fast?1:26);k++){e.arc=-(k*k*.35);await s.wait(1);}s.despawn('roll');
  await s.wait(70);await s.say('rollo','...*aaaaa*...',{pic:null});await s.wait(40);
  s.bars(true);await s.pan(8,32,70);await s.wait(40);await s.say('rollo','...*aaaaaAAAAA*...',{pic:null});
  s.spawn({id:'roll',sprite:'ch04:roll',x:1,y:29,dir:'right',solid:false});s.sfx('roll');s.burst('roll','cloud',12);s.burst([1,29],'dust',12);
  s.pan(20,30,64);await s.walk('roll','d1 r1 d1 r1 d1 r1 d1 r1 r1 u1 r1 r1 u1 r1 u1 r1 r1 r1 r1',{speed:4,ghost:true});s.pan(34,30,60);await s.walk('roll','r14',{speed:4,ghost:true});
  s.sfx('splash');s.shake(8,26);s.burst('roll','drop',24);s.burst('roll','leaf',16);s.despawn('roll');CH4.gone=0;setFlag('c4_rollo');s.refresh();s.place('player',35,32,'up');await s.pan(35,30,1);s.bars(false);await s.wait(50);
  await s.say('rollo',['...','Did I go *around*?']);s.mapMusic();await s.face('player','rollo');await s.choose('rollo','I think I went *all* the way around.',['All the way around','Under, mostly']);
  await s.say('seventeen',['There he is. Late. *Wet*. Same as always.','See, Rollo? You came out of the leaf, and you\'re still a pain.']);
  await s.emote('rollo','note',50);World.cam.follow=true;s.quest('c4_luna');await s.say('seventeen','That\'s drums and bass. Now go see *Luna*. She\'s outside the *blue house*, just *east* of here.');
}

// ── the ONE-DAY WONDERS ──
async function boysTalk(s){
  if(!flag('c4_boys')){
    if(!flag('c4_boys0')){s.sfx('crowd');await s.say('dawn','Hi! We\'re the *ONE-DAY WONDERS!*');await s.say('noon','We\'ve been together since *this morning!*');await s.say('dusk','We\'re breaking up at *six*.');
      await s.choose('dawn','You\'ve probably heard of us!',['Since this morning?','Why six?']);
      await s.say('noon',['We\'re *mayflies*. We only get one day. We already made our comeback album. We did it at *lunch*.']);
      await s.say('dawn','And we want to play *tonight*! We\'d ask nicely, but we\'re on a schedule!');setFlag('c4_boys0');}
    else await s.say('dusk','Quick, please. That was about a *year*, to us.');
    await s.battle({name:'THE ONE-DAY WONDERS',sprite:'bug:mayfly',team:[['mayfly',19],['mayfly',19],['mayfly',20]],bg:'sky',music:'rival',money:300,intro:'This one\'s for our *fans!* Both of them!',lose:'That was the best fight of our *lives!*'});
    setFlag('c4_boys');await s.say('dusk','It was the *only* fight of our lives.');await s.say('dawn','*Still!*');await s.wait(20);
    s.music(null);await s.wait(30);await s.say('dusk','Excuse me. What time is it?');await s.wait(50);await s.say('noon','...');
    await s.say('seventeen',['Hey, kids. You only get one day, huh?','I only get one *night*. You can open for us.']);await s.wait(20);await s.say('dawn','*Really?*');await s.all(s.jump('dawn'),s.jump('noon',2.8),s.jump('dusk',2));s.sfx('crowd');s.mapMusic();
    await s.say('seventeen',['That\'s a band *and* a warm-up act. Now all we need is the stage.','It\'s *north*, up the steps. Some guy at the top says he\'s *king* of it. Go be charming.']);
    s.quest('c4_king');return;}
  await s.say(pick(['dawn','noon','dusk']),pick(['We\'re making a *greatest hits* album. It\'s one song. It\'s great, though.','I was a child when we met you. That was *ten minutes ago*.','We had a big fight, made up, and wrote a ballad about it.']));
}

// ── the King of the Steps ──
async function kingTalk(s){
  if(flag('c4_king')){await s.say('kingthorn',flag('gameDone')?['I hear your *pillbug* is king now. The *real* king.','I met him, you know. He was in your bag. I called him "sir."']:flag('c4_gig')?'I ripped two hundred tickets. Then I remembered you\'re only supposed to rip them *once*.':'Tickets, please. No, not *you*, sir. Sirs. Oh, just go in. It\'s *north*, right up the path.');return;}
  if(!questReached('c4_king')){await s.say('kingthorn',['*HALT*. You are addressing KING THORN. King of the Steps. Duke of *Up*.','Nobody goes up. By order of *me*.']);return;}
  await c4Front(s,'kingthorn');
  if(!questPast('c4_king')){
    if(!flag('c4_king0')){
      await s.say('kingthorn',['*KNEEL*.','No? People usually ask why. I had a speech ready.']);
      await s.say('kingthorn','Behold the crown. I *grew* it. That\'s how you can tell it\'s a real one.');
      const c=await s.choose('kingthorn','Any questions for the King?',['Can we use the stage?','Is that a thorn?']);
      if(c===1){await s.say('kingthorn','It is a *CROWN*.');await s.wait(30);}
      await s.say('kingthorn',['No show. *Nobody goes UP these steps*. By order of the King.','I wrote the order myself. I\'ve got a stamp and everything. It\'s *airtight*.']);setFlag('c4_king0');}
    else await s.say('kingthorn','Nobody goes *up*. It\'s airtight.');
    await s.wait(20);await s.say('ceiling','*Psst!* You! Up there, on the *ceiling*.',{pic:null});await s.face('player','right');await s.pan(43,11,40);await s.wait(20);await s.say('ceiling',['Over here! At the *east* end of the pink path!','I go right past him every *morning*.']);await s.camBack(24);s.quest('c4_ceil');return;}
  if(!flag('c4_king1')){
    if(!flag('c4_flip')){await s.say('kingthorn',['*HALT*. Nobody goes *up*. I know the order by *heart*.',questReached('c4_door')?'And stay away from that *pink door*, off to the *west*. It gives people *ideas*.':'And don\'t listen to that *fly*, over on the *east* side. He\'s got everything *upside down*.']);return;}
    await s.say('kingthorn','*HALT!* Nobody goes u-');s.music(null);await s.wait(50);await s.emote('kingthorn','?',50);
    await s.say('kingthorn','You\'re going *down*.');await s.read('He gets the order out and reads it. He turns it over. He holds it up to the light.');
    const c=await s.choose('kingthorn','It doesn\'t say anything about *down*.',['Can I go by?','Nice crown']);await s.wait(30);await s.say('kingthorn',c?['It is, isn\'t it.','...I\'m not going to *cry*. Kings don\'t.']:['Who goes *down* to a show? It was *airtight*!']);
    await s.wait(40);await s.say('kingthorn',['Well, I already *said* no. In front of people. Now we have to battle about it.']);setFlag('c4_king1');}
  else await s.say('kingthorn','Did you come back to kneel? No? Then we battle.');
  await s.battle({name:'KING THORN',sprite:'bug:treehopper',team:[['treehopper',20],['atlas',20],['treehopper',21]],bg:'sky',music:'boss',money:420,boss:true,intro:'For the *steps!*',lose:'The crown is itchy, if you must know.'});
  setFlag('c4_king');s.music(null);await s.wait(20);
  if(flag('c4_flip')){await s.say('kingthorn',['Fine. Good. That was very nicely done.','Now would you get *down* from there? Up. You know what I mean.']);await c4Turn(s,false);await s.wait(20);await s.say('kingthorn','Better. I hereby *quit* being king. I\'m going to go sit d-');}
  else await s.say('kingthorn','Fine. Good. That was nicely done. I hereby *quit* being king. I\'m going to go sit d-');
  await s.wait(20);await s.emote('kingthorn','!',60);await s.wait(20);
  if(ch4Bag()){await s.read('He isn\'t looking at you. He\'s looking at your *bag*.');s.sfx('heartbeat');await s.wait(60);{const e=World.ent('kingthorn');if(e)e.kneel=1;}s.sfx('thud');await s.wait(30);await s.read('The King of the Steps gets down on *all six* knees.');await s.wait(40);
    const c=await s.choose('kingthorn','Why didn\'t you *say*?',['Say what?','Are you okay?']);await s.say('kingthorn',['Nothing. Nobody. It\'s a very nice bag.','(to your *bag*) Those NO SLEEPING signs all over town, sir? That was me. I am *so* sorry.']);if(c===0)await s.say('kingthorn','He\'s asleep. *Good*. Let\'s not wake him. Let\'s all just walk backward.');}
  else await s.say('kingthorn','Sorry. I thought I saw somebody I should kneel to. It just happens sometimes.');
  await s.say('kingthorn',['I\'ll take the *tickets*. Go on in. It\'s *north*, right up the path. Everyone else is already there.','Your seat\'s in the front row. It\'s the *gold* one.']);{const e=World.ent('kingthorn');if(e)e.kneel=0;}await s.walk('kingthorn',[28,6],{ghost:true,speed:12});s.face('kingthorn','right');s.mapMusic();s.quest('c4_seat');s.refresh();
}
/** The only one in town who thinks he's the right way up. */
async function ceilingTalk(s){
  if(G.quest==='c4_ceil'){
    await s.say('ceiling',['The King says *nobody goes up*. So I go *down*.','He\'s never said a word about it.']);
    await s.choose(null,'He is standing on his head. Or else you are.',['Down the UP steps?','Which of us is upside down?']);
    await s.say('ceiling',['They\'re only *up* if you\'re on the ceiling. And you, I\'m sorry to say, are on the *ceiling*.','Go through the *pink door*. Straight *west* along this path. Use the *bottom* handle. And hold on to your hat.']);
    s.quest('c4_door');setFlag('c4_up');return;}
  if(flag('c4_flip')){await s.say('ceiling',flag('c4_c_ceiling')?'The King\'s just *down* the path from here. Walk up to him like you *own* a floor.':['*There* you are! Look at you. On the floor, like a person.','You have no idea how worried I was. Now keep going *down* the path, and see the King.']);setFlag('c4_c_ceiling');return;}
  await s.say('ceiling',flag('gameDone')?['I hear you stood up for everybody.','Right side *up*, I hope.']:flag('c4_done')?['Your band was very good. It would\'ve been better right side up, but you did your best.']:flag('c4_king')?'And now you\'re right back up on the *ceiling*. After all that.':flag('c4_up')&&/door|down/.test(G.quest)?['Please get *down* from there. It\'s the *pink door*, straight *west* along this path.','The *bottom* handle. The top one doesn\'t do anything interesting.']:flag('c4_up')?'I asked you nicely to get *down* from there.':['What do you mean, "upside down"?','*I\'m* standing on the floor. *You\'re* the one on the ceiling. It\'s very worrying.']);setFlag('c4_up');
}
/** What the town says to somebody walking about over its head. */
const C4_OVER={seventeen:['You\'re on the ceiling, kid. I\'m not judging. I\'ve played *festivals*.','So *north* is *down* now, right? Then the steps go down. Go down them and see that King.'],tiny:'If you fall, yell, and I\'ll get underneath you. There\'s a lot of me to land on.',rollo:'I\'ve been around like that. Don\'t look for the *floor*. It\'s never where you left it.',
  dawn:'*Whoa!* Is that what happens when you get *OLD?*',noon:'I\'m going to do that! After *lunch!* No. We already *had* lunch.',dusk:'Everybody ends up there in the end. ...Sorry. It\'s almost *six*.',
  nan:'*Feet!* Off my clean sky!',holes:'You should sew your pockets shut. I can\'t *sew*. I can only do the other thing.',fan:'HOW are you DOING that? Can I do that? I\'m going to do that.',worry:'*DON\'T LET GO!*',critic:'*Gimmicky*. One star.',lampy:'Don\'t step on the stars. They\'re *under* you now.',
  doorman:'You used the *bottom* handle. I really need to put up a *sign*.',atlasm:['Oh, for goodness\' sake. Now my whole map is *upside down*.','The King? For you, *north* is *down* now. So go down the steps. Don\'t ask me how to draw that.'],moorer:'The moon says hello. The moon says, are you *okay*?'};
const c4Over=(id,old)=>async(s,e)=>{if(!CH4.over())return old(s,e);if(id==='lunam'){await s.read('Luna turns her card *upside down*, so that you can read it.');await s.say('lunam','"HELLO, DEAR."');return;}if(C4_OVER[id])await s.say(id,C4_OVER[id]);if(/tiny|rollo/.test(id)&&G.quest==='c4_down')await c4Tag(s,id);if(id==='nan'||!C4_OVER[id])return old(s,e);};

// ══ HIGH ══════════════════════════════════════════════════════
const c4Two=(a,b,c)=>flag('gameDone')&&c?c:flag('c4_done')?b:a;
const C4_TOWN=[
  {id:'nan',sprite:'mini:bedbug',x:22,y:27,dir:'down',talk:nanTalk},
  {id:'holes',sprite:'mini:clothesmoth',x:25,y:33,dir:'down',noturn:true,talk:holesTalk},
  {id:'moorer',sprite:'mini:tardigrade',x:10,y:26,dir:'left',talk:async s=>{await s.say('moorer',c4Two(['Watch out for the rope. That\'s the *moon* on the end of it.','I park him here every night. He comes in for *dinner*.','See those bugs in the *reeds*, swimming upside down? Splashers. Anything with *wings* can\'t stand them.'],['He watched the whole show. Didn\'t blink. He doesn\'t have *eyelids*.','If you\'re ever up on him, say hi to my cousin. I\'ve got a cousin *everywhere*.'],['You\'ve been up on the *moon!* He told me! He says you were very careful with the dust.']));}},
  {id:'lampy',sprite:'mini:glowworm',x:18,y:38,dir:'right',talk:lampTalk},
  {id:'ceiling',sprite:'mini:housefly',x:43,y:12,dir:'down',talk:ceilingTalk},
  {id:'critic',sprite:'mini:cricket',x:38,y:36,dir:'left',talk:async s=>{await s.say('critic',flag('c4_done')?['I wrote the review before the show. *"Loud. Sticky. Two stars."*','Then I went to the show.','Now I\'m giving it *every* star in the sky. I asked them to put up some *more*.']:['I\'m reviewing tonight. I\'ve already written it.','*"Loud. Sticky. Two stars."* Saves time.']);}},
  {id:'larva',name:'SMALL FAN',sprite:'mini:ladylarva',x:28,y:34,dir:'up',move:'wander',range:3,talk:async s=>{await s.say('fan',c4Two(flag('c4_boys')?'I love the One-Day Wonders! I\'ve loved them my *whole life!* Since *ten o\'clock!*':'I\'m going to be a drummer. I\'ve got the legs for it. I\'ve got *six*.',['TINY gave me his STICK! I\'m going to sleep on it! I did! It *hurt!*']));}},
  {id:'worry',name:'WORRIED GNAT',sprite:'mini:shroomfly',x:48,y:33,dir:'right',talk:async s=>{await s.say('worry',c4Two(['Don\'t look down. I looked down. There\'s *nothing holding us up*.','I asked what *is* holding us up. Somebody said, *"Shh! Don\'t tell the town!"*'],['I looked down again. During the show.','There was a *lot* holding us up.']));}},
  {id:'doorman',name:'DOORMAN',sprite:'mini:watchbeetle',x:20,y:9,dir:'right',talk:async s=>{if(G.quest==='c4_door'||G.quest==='c4_down')return s.say('doorman','The *pink door*? It\'s right here. It has *two* handles. Don\'t touch the *bottom* one. Things get silly.');await s.say('doorman',c4Two(['They\'re just doors. The houses are still on *order*.','Try any door you like. Not the gold one. It isn\'t *ready*.'],['One of them got *mail* once. For a house that isn\'t there. A *hundred years* ago.','I think about that a lot.']));}},
];
_c4('fan','SMALL FAN','ladylarva',1.6);_c4('worry','WORRIED GNAT','shroomfly',1.5);_c4('doorman','DOORMAN','watchbeetle',.75);
ch4Big('atlasm','atlas',26,38,{dir:'right',if:c4Home,talk:atlasTalk});
C4N.push({id:'kingthorn',sprite:'big:treehopper',x:32,y:7,noturn:true,talk:kingTalk,if:()=>!flag('c4_king')});
for(const x of[31,33])C4O.push(['ch04_body',x,7,{w:1,h:1,if:'!c4_king',talk:kingTalk}]);
C4N.push({id:'kingthorn',sprite:'big:treehopper',x:28,y:6,noturn:true,dir:'right',talk:kingTalk,if:'c4_king'});
for(const[id,x,y]of[['dawn',30,32],['noon',32,32],['dusk',34,32]])C4N.push({id,sprite:'mini:mayfly',x,y,dir:'down',noturn:true,if:()=>c4On('c4_boys','c4_seat')()&&!flag('c4_done'),talk:boysTalk});
for(const n of C4_TOWN){const i=n.if;n.if=()=>c4Home()&&cond(i);}
for(const n of[...C4N,...C4_TOWN])if(!/kingthorn|ceiling/.test(n.id))n.talk=c4Over({larva:'fan'}[n.id]||n.id,n.talk);

async function nanTalk(s){
  if(!flag('c4_nan')){setFlag('c4_nan');await s.say('nan',['There you are! I kept your bed warm for *weeks*. Then I gave up.','*I\'m a bed bug*. I run the beds. People are so rude about it, until they want a *bed*.']);}
  const c=await s.choose('nan',World.map.id==='highstage'?'I brought a pillow. I *always* bring a pillow. '+(flag('c4_after')?'Or try that cloud, *southeast* of the seats. It\'s shaped like a *bed*.':'Quick nap before the big show?'):c4Two('Lie down, sweetie. All of you. Shoes off, however many you have.','Back for a real sleep? Best beds in the sky.'),['Take a nap','Read the guest book','No thanks'],{cancel:1});
  if(c===0){await s.fadeOut(20);s.heal();World.map.id==='high'?s.rest('high',19,27,'down'):s.rest('highstage',14,29,'up');await s.wait(50);await s.fadeIn(20);await s.say('nan',pick(['You talk in your sleep. You said *"toast."*','There. I gave you the pillow with *two* cold sides.','Now get going. Don\'t tell anyone I tucked you in.']));}
  else if(c===1){await s.read(['*THE NAP. Guest book.*','*"J. Couldn\'t sleep. Came anyway."* The same line, every night, for pages and pages.','*"Dr. M."* Made a reservation every night for years. Never once showed up. Grandma wrote *"Does he SLEEP?"*']);await s.read('*"C. Winks."* Every single night, until ten years ago. Then *"checked out,"* and a pressed flower.');setFlag('c4_guest');}
}
async function holesTalk(s){
  if(!flag('c4_holes')){setFlag('c4_holes');await s.say('holes',['Tour shirts! I made two hundred! But I\'m a *clothes moth*. I got hungry.','I still have the *buttons*. And some other stuff.']);}
  else await s.say('holes',World.map.id==='highstage'?'Popcorn! Programs! I ate the *programs*. Popcorn!':c4Two('The holes are the *design*.','I sold a sleeve! To somebody with one *arm!*'));
  await s.shop(['honey','leafwrap','berry','silknet','honeynet','growjelly','coffee','thornoil','waxcoat'].filter(i=>ITEMS[i]));
}
async function atlasTalk(s){
  const inside='Inside the *blue house*, on the *east* side of town. I don\'t do *insides*.';
  const where={c4_old:'The big one by the *fountain*? Just *north* of here. He\'s a deep sleeper. Give him a poke.',c4_tiny:'The drummer? '+(flag('c4_t2')?'*Southeast* corner. Behind the *laundry*.':flag('c4_t1')?'He\'s behind that *lantern*, right next to me. You didn\'t hear it from me.':'*West*, over the bridge, by the lake. He\'s behind a tulip, poor thing.'),c4_rollo:'Rollo? Over the *east* bridge. Then knock on leaves. There are *four*.',c4_luna:'Luna? The *blue house*, on the *east* side of town. She\'s the green one.',c4_window:'Inside the blue house, on the *east* side of town. Look out the *window* first. Then the bed. I don\'t do insides.',c4_bed:inside,c4_under:inside,c4_ting:'Luna? The *blue house*, on the *east* side. She\'s the green one.',c4_boys:'The screaming? By the *fountain*. It\'s a boy band. You can\'t miss the *hair*.',c4_king:'The King? *North*. Up the steps, until somebody yells at you.',c4_ceil:'MR. CEILING? *North*, up the steps, at the *east* end of the pink path. You\'ll have to turn your *head* over.',c4_door:'The *pink door*? *North*, up the steps, at the *west* end of the pink path. *Bottom* handle? That\'s not on my map.',c4_down:'The *pink door* again, up *north*. Then *down* the steps. After that, I\'m no use to anybody.'}[G.quest];
  if(!flag('c4_atlas')){setFlag('c4_atlas');await s.say('atlasm',['I am an *ATLAS* moth. My wings are a map. Go on, look.','*You are here*.']);await s.say('atlasm','*West*, the lake. *East*, the leaves. *North*, a king. *Down*... we don\'t do down.');if(where)await s.say('atlasm',where);return;}
  if(!flag('beat_atlasm')&&await s.yes('atlasm','I\'m a map. Nobody can ever fold me back up. Want to *try*?','Try it','Not now')){
    await s.battle({name:'ATLAS',sprite:'bug:atlas',team:[['atlas',20],['luna',19]],bg:'sky',music:'trainer',money:320,intro:'Watch the *creases*.',lose:'Folded! And along the wrong *lines!*'});setFlag('beat_atlasm');
    await s.say('atlasm',['Nobody\'s ever folded me before! Here. This was stuck to my bottom corner.','It\'s where it says "HERE BE" and then there\'s a rip.']);await s.give('growjelly',1);if(where)await s.say('atlasm',where);return;}
  await s.say('atlasm',flag('c4_done')?'I put you on the map. You\'re a small dot. You keep *moving*. It\'s very annoying.':where||'North is up. It\'s *mostly* up, here.');
}
// Side road: three stars that came unstuck
const ch4Stars=()=>[1,2,3].filter(i=>flag('c4_star'+i)).length;
async function lampTalk(s){
  if(flag('c4_lamp')){await s.say('lampy',c4Two('All present and *twinkling*.','They stayed lit the whole show. I saw three of them *clap*.'));return;}
  const n=ch4Stars();
  if(!flag('c4_lamp0')){setFlag('c4_lamp0');await s.say('lampy',['I put the stars up. Every night, one at a time, with a *ladder*.','*Three* of my stars blew down in the wind. If you see one, just pick it up. They don\'t bite.','Well. One of them *nips*. And one of them is *shy*.']);}
  if(n<3){const l=['*southeast*, past the rainbow','*west*, by the lake','*east*, by the big leaves'].filter((_,i)=>!flag('c4_star'+(i+1)));await s.say('lampy',[n?`That's ${n}. ${3-n} to go.`:'Three *stars*. About so big. Pointy.',l.length>1?l.map(d=>`One fell ${d}.`).join(' '):`The last one fell ${l[0]}.`]);return;}
  await s.say('lampy',['One. Two. ...*Three*. You found the shy one.','Here. Wear these. They wobble. They\'re not stars, but the kids think they are.']);setFlag('c4_lamp');await s.gear('hat','antennae');await s.say('lampy','The bugs you meet look *shinier* when you wear those. I never figured out why.');
}
async function starTake(s,i){setFlag('c4_star'+i);s.sfx('get');s.sfx('chime');s.burst('player','star',14);s.refresh();await s.read([['The star is warm. It buzzes a little, like a phone.'],['This is the star that nips. *Ow*.'],['This star was hiding in the tall grass. It looks relieved.']][i-1][0]);await s.read(ch4Stars()<3?`That's *${ch4Stars()} of 3* fallen stars.`:'That\'s all three. The *Lamplighter* is in the *southwest* corner of town.');}
async function moonTalk(s){const n=(flag('c4_moon')||0)+1;if(flag('c4_moon')==='done'){await s.read('The moon is fast asleep. It snores a very small snore.');return;}
  s.sfx('squeak');s.shake(1,10);if(n<3){setFlag('c4_moon',n);await s.read(n===1?'You give the rope a tug. The moon says *"mmf"*.':'You tug it again. *"Five more minutes,"* says the moon.');return;}
  setFlag('c4_moon','done');s.shake(3,20);await s.read('You tug it a third time. The moon rolls over, and something falls out of its *hat*.');await s.give('growjelly',1);}
async function doorTalk(s,k){
  if(k==='pink'){
    const lower=questReached('c4_door')||flag('c4_done')?G.quest==='c4_door'?0:await s.choose(null,'The pink door has two handles.',['The bottom one','The top one','Neither'],{cancel:2}):1;if(lower===2)return;
    if(lower===0){const on=!flag('c4_flip'),first=G.quest==='c4_door';if(first){await s.read(['The door has *two* handles. One at the top, and one way down by the step.','You use the *bottom* one.']);}
      s.sfx('door');if(first){await s.warp('high','home','down','white');await s.wait(50);await s.say('ch04_me','We came out our own *front door*. Is that all?');await s.wait(40);await c4Turn(s,true);await s.say('ch04_me',['...I\'d like to go back to my *bush*.','Hey, wait. We\'re upside down! So *north* is *down* now!','And those big steps to the King go *DOWN!* Let\'s go down them!']);s.quest('c4_down');return;}
      await s.warp('high',25,8,'down','white');await c4Turn(s,on);return;}
    s.sfx('door');await s.warp('high',25,8,'down','door');if(!flag('c4_d1')){setFlag('c4_d1');await s.read('You came out of the *mint green* door, right next to it.');await s.say('doorman','They\'re *neighbors*.');}return;}
  if(k==='mint'){s.sfx('door');await s.warp('high',21,8,'down','door');return;}
  if(k==='blue'){if(!flag('c4_slip')){setFlag('c4_slip');await s.read(['There\'s no house behind this door. There\'s an old yellow card on it.','*"SORRY WE MISSED YOU. We came by on..."* and the date is a *hundred years ago*.','*"We left your package with a NEIGHBOR."* The neighbor\'s name is blank.']);await s.say('doorman','It was here when we opened.');}else await s.read('*"SORRY WE MISSED YOU."* From a hundred years ago. Somebody keeps dusting it.');return;}
  if(!flag('c4_doc')){setFlag('c4_doc');s.sfx('door');s.flash('#80ffe8',20);await s.wait(20);await s.read(['Behind the gold door is a *round room* full of small lights.','Four chairs, bolted to the floor. Three of them look used. The *fourth* is covered in dust.','A calm voice says *"Not yet, please,"* and the door shuts itself.']);await s.say('doorman',['I *said* not the gold one.','What was behind it this time? Usually it\'s the *ocean*.']);}else await s.read('Now there\'s only a wall behind it. Somebody has written *"NOT YET"* on the bricks.');
}
async function stairsTalk(s){
  if(CH4.over()){await s.read('From here they go *down* to nowhere. That\'s not a joke. That\'s just a *hole*.');return;}
  await s.read(['Stairs. They go up, and then they stop going up.','A sign: *"WATCH OUT FOR THE LAST STEP. THERE ISN\'T ONE."*']);if(!await s.yes(null,'Go up anyway?','Go up','Better not'))return;
  const p=World.player,n=Test.fast?2:1;World.place(p,38,9);p.dir='right';const at=i=>{p.px=601+i*5.4;p.arc=35+i*6.4;};World.tail.forEach(e=>e.hidden=true);
  for(let i=0;i<11;i+=n){at(i);s.sfx('step');p.anim=(p.anim+.25)%4;await s.wait(9);}at(10.6);await s.wait(30);p.dir='down';await s.pan(41,3,40);await s.wait(20);
  await s.read(flag('c4_view')?'Still nothing up here. It\'s a very good nothing.':['There\'s nothing at the top. But you can see *everything* from here.','The town. The lake. And a long way down, a village, with one lit window, and somebody in a chair.']);
  if(!flag('c4_view')){setFlag('c4_view');await s.read('Somebody before you left their lunch on the last step.');await s.give('nectar',1);}
  s.sfx('squeak');await s.emote('player','sweat',30);s.sfx('drop');for(let k=0,a=p.arc;k<60&&p.arc>0;k+=n){p.arc=Math.max(0,a-k*k*.3);p.dir=['down','left','up','right'][(k>>2)&3];await s.wait(1);}
  p.arc=0;World.place(p,42,10);p.dir='down';World.tail.forEach(e=>e.hidden=false);s.sfx('bounce');s.burst('player','cloud',10);s.burst('player','dust',14);await s.camBack(14);if(!flag('c4_fell')){setFlag('c4_fell');await s.say('ceiling','They fell *UP!* Did anyone else see that? Right *up!*');}
}
async function petalTalk(s){
  if(flag('c4_petal')){await s.read('A gap in the flowers, about the size of a mantis.');return;}
  if(!flag('c4_petal0')){setFlag('c4_petal0');await s.read('A big pink flower. It doesn\'t smell like anything.');await s.say('petal','Nice day.');await s.wait(20);await s.say('petal','I mean. *Rustle*.');}
  if(!await s.yes(null,'The flower is looking at you. It has *knees*.','Pick it','Leave it alone'))return;
  const r=await s.wild('orchid',19,{bg:'sky',music:'battle'});if(r==='caught'||r==='win'){setFlag('c4_petal');s.refresh();}
}

defMap('high',{name:'HIGH, HIGH, HIGH',theme:'ch04_sky',music:'high',bg:'sky',weather:'motes petals',light:'day',nocompanion:true,start:[31,54],startDir:'up',nohatch:true,update:CH4.spin,
  gates:{start:[31,54],home:[45,27],stage:[31,5]},backdrop:CH4.backdrop,drawUnder:CH4.under,voidColor:'#86c4fc',plain:true,
  rows:[
    '                              bbbb                                ',
    '                              bbbb                                ',
    '                              bbbb                                ',
    '                              bbbb                                ',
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
    '                  ............====............                    ',
    '                    ^^^^^^^^^^====^^^^^^^^^^                      ',
    '                    ^^^^^^^^^^====^^^^^^^^^^                      ',
    '                    ^^^^^^^^^^====^^^^^^^^^^                      ',
    '                     .........====.........             ggg       ',
    '                   ...........====...........         ggggg,,,    ',
    '      ....         ...........====...........        gggggg,,,    ',
    '    ........       ...........====...........      ,,,ggggggggg   ',
    '   ..........     ............====............     ,,,ggggggggg   ',
    '   ,,,.....,,    ........**..------..**........    ,,,gggggggggg  ',
    '  ...::~~..,,.   ..........----------..........    ggggggggggggg  ',
    '  ..:::~~~.,,.  ..==.....--------------.....==..   ggggggggggggg  ',
    ' ..:::~~~~~.... ..==....----------------....==..   ggggggggggggg  ',
    ' ..:::~~~~~.... ..==....----------------....==..   ggggggggggggg  ',
    ' ..:::~~~~~..bbbb=======----------------=======bbbbbgggggggggggg  ',
    ' ..:::~~~~~..bbbb=======----------------=======bbbbbgggggggggggg  ',
    ' ..::::~~~~.... .***....----------------........   ggggggggg,,,g  ',
    '  .:::::~~.... ..........--------------..........  ggggggggg,,,g  ',
    '  .::::::..... ............----------............   gggggggg,,,   ',
    '  ,,,::::..... .......========----========..***..   gggggggg,,,   ',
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
    '         ...       ggggggggggg====ggg,,,,,ggg                     ',
    '                  gg,,,,,ggggg====ggg,,,,,gggg                    ',
    '                  gg,,,,,ggggg====ggg,,,,,gggg                    ',
    '                  gg,,,,,ggggg====ggg,,,,,gggg                    ',
    '                   g,,,,,,,,gg====gg,,,gggggg                     ',
    '                     gggg,,,gg====gg,,,gggg                       ',
    '                       ggggggg====ggggggg                         ',
    '                         ggggg====ggggg                           ',
    '                            ggbbbbgg                              ',
    '                              bbbb                                ',
    '                              bbbb                                ',
  ],
  objects:[...C4O,
    // the way in
    ['ch04_thorns',30,49,{id:'thorngate',if:()=>!flag('c4_thorns')&&!flag('c4_done'),label:'Look',talk:thornsTalk}],['sky_tree',22,48,{v:1}],['sky_tree',38,47,{v:0}],['sky_tree',41,51,{v:1}],['sky_tree',17,49,{v:0}],
    ['signpost',34,56,{text:()=>flag('c4_done')?'*THE SLIDE.* All the way down. Watch your elbows.':'*THE SLIDE.* Closed until you\'ve *finished* up here.'}],['signpost',28,54,{text:['*THE TOP OF THE TREE.*','(But not the top of everything. Keep going *north*.)']}],
    ['ch04_star',44,51,{if:'!c4_star1',label:'Look',talk:s=>starTake(s,1)}],['pickup',19,53,{item:{id:'honey',n:1,flag:'it_c4a'},if:'!it_c4a'}],
    // town
    ['rainbow_arch',28,40,{}],['ch04_fountain',30,27,{label:'Look',text:['The water falls *up*. It hangs around in a cloud for a while, then comes down as rain.','A sign: *"HAS BEEN DOING THIS SINCE THURSDAY."*']}],
    ['sky_house',17,23,{v:0,label:'Knock',text:()=>['*THE NAP.* Beds by the hour.',flag('c4_king')?'Under it: *"SLEEP ALL YOU LIKE. SORRY. BY ORDER OF THE KING."*':'Under it, bigger: *"NO SLEEPING. BY ORDER OF THE KING."* Somebody drew a mustache on it.']}],['cloud_bed',23,25,{label:'Lie down',talk:nanTalk}],
    ['sky_house',43,23,{v:1,door:{to:'highroom',at:'door',dir:'up',need:()=>flag('c4_done')||questPast('c4_luna'),no:async s=>{await s.read(['It\'s locked. There\'s a *star* on the door, in crayon.','The big green *moth* out front is waiting for somebody to come home.']);}}}],
    ['mailbox',42,26,{text:()=>questPast('c4_luna')?['*Your* mailbox. It\'s full. Ten years of cards, and every single one says *"Get well soon."*','They\'re all in the same handwriting.']:'A mailbox. The name has rubbed off.'}],
    ['ch04_poster',26,23,{text:()=>['*THE SEVENTEEN. TONIGHT. EVERYBODY WELCOME.*',flag('c4_king')?'Under it: *"OKAY, FINE. EVERYBODY. BY ORDER OF THE KING."*':'Under it: *"NO THEY AREN\'T. BY ORDER OF THE KING."*']}],['noticeboard',37,24,{text:()=>[flag('c4_king')?'*"SIT. STAND. DO WHAT YOU WANT. BY ORDER OF THE KING."*':'*"NO SITTING."* And next to it, *"NO STANDING. BY ORDER OF THE KING."*','*"LOST: one brother. Caterpillar. May now be a moth. Likes lamps."*']}],
    ['market_stall',22,33,{v:1,label:'Shop',talk:holesTalk}],['bench',35,37,{text:'*"THIS IS A BENCH. BY ORDER OF THE KING."* He was running out of ideas by then.'}],['star_lantern',21,37,{id:'lantern'}],['star_lantern',29,24,{}],['star_lantern',34,24,{}],
    ['clothesline',41,37,{label:'Look',talk:async s=>flag('c4_t2')&&!flag('c4_tdone')?tinyTalk(s):s.read('A whole line of socks. No two match, and none of them has a *hole*. This is definitely a dream.')}],['tulip',9,37,{color:'#ff80b8',text:'A tulip. It\'s doing its best.'}],
    ['sky_tree',16,33,{v:2}],['sky_tree',46,37,{v:1}],['sky_tree',35,20,{v:2}],['sky_tree',26,20,{v:0}],['cloud_big',37,20,{}],['balloon',27,41,{v:0}],['balloon',36,41,{v:2}],
    ['signpost',37,31,{if:'c4_done',text:()=>flag('gameDone')?['*"BACK IN 17 YEARS."*','Under it, written in fresh dirt: *"HEARD THE ENCORE. NOT BAD. NOW SHUSH."*']:['A sign, stuck in the cloud where *Old Seventeen* used to stand.','*"BACK IN 17 YEARS."* Somebody has crossed it out and written *"16 AND A HALF."*']}],['pickup',46,34,{item:{id:'honeynet',n:2,flag:'it_c4b'},if:'!it_c4b'}],
    // the lake, and who's tied up in it
    ['ch04_moon',10,24,{label:'Pull the rope',talk:moonTalk}],['cloud_puff',4,38-1,{}],['pickup',3,23,{item:{id:'nectar',n:1,flag:'it_c4c'},if:'!it_c4c'}],['bench',11,32,{text:'A bench with a view of the lake. The lake has a view of the *bench*.'}],
    ['ch04_star',3,36,{if:'!c4_star2',label:'Look',talk:s=>starTake(s,2)}],
    // the leaves
    ...[[27,51,'#ff80b8'],[28,50,'#ffd048'],[18,52,'#ff80b8'],[36,49,'#ffd048'],[56,27,'#ffd048'],[57,28,'#60a8ff'],[53,34,'#ff80b8'],[62,27,'#ffd048']].map(([x,y,c])=>['tulip',x,y,{color:c,solid:false}]),
    ...C4_LEAF.map(([x,y],i)=>['ch04_leaf',x,y,{id:'leaf'+(i+1),label:'Knock',if:()=>!(CH4.gone===i+1||flag('c4_who')===i+1&&flag('c4_rollo')),talk:s=>leafTalk(s,i+1)}]),
    ...C4_LEAF.map(([x,y],i)=>['ch04_leaf',x,y,{open:true,if:()=>CH4.gone===i+1||flag('c4_who')===i+1&&flag('c4_rollo'),text:'An empty leaf. It still smells like a bass player.'}]),
    ['sky_tree',57,19+1,{v:1}],['sky_tree',62,30,{v:0}],['sky_tree',50,25,{v:1}],['ch04_star',60,34,{if:'!c4_star3',label:'Look',talk:s=>starTake(s,3)}],
    ['tulip',58,26,{color:'#ff9cd0',label:'Look',talk:petalTalk,if:'!c4_petal'}],['signpost',50,28,{text:'*LEAVES.* Knock first. *Second* time, knock louder.'}],
    // upstairs
    ['ch04_stairs',38,7,{label:'Go up',talk:stairsTalk}],['ch04_upside',44,9,{v:2,label:'Knock',text:()=>flag('c4_flip')?'A perfectly ordinary house. You feel a little silly.':'You can\'t reach the door. It\'s on the *roof*. The roof is on the ground.'}],
    ['ch04_door',21,7,{c:'pink',id:'pinkdoor',label:'Open',talk:s=>doorTalk(s,'pink')}],['ch04_door',25,7,{c:'mint',label:'Open',talk:s=>doorTalk(s,'mint')}],['ch04_door',18,10-1,{c:'blue',label:'Read',talk:s=>doorTalk(s,'blue')}],['ch04_door',23,5,{c:'gold',star:true,label:'Open',talk:s=>doorTalk(s,'gold')}],
    ['ch04_steps',30,15,{}],['star_lantern',29,13,{}],['star_lantern',34,13,{}],['cloud_big',34,5,{v:1}],
    ['signpost',28,10,{text:['*HIGH.* That way, down.','*HIGH, HIGH.* You are here.','*HIGH, HIGH, HIGH.* Up. Bring a coat.']}],
  ],
  npcs:[...C4N,...C4_TOWN],
  exits:[{x:30,y:2,w:4,h:1,to:'highstage',at:'door',dir:'up',fixed:true,need:'c4_king',who:'kingthorn',no:kingTalk},{x:30,y:58,w:4,h:1,to:'dept',at:'bed',dir:'down',fixed:true,need:'c4_done',no:'It\'s a very long rainbow, and it goes straight *down*. Not yet. You\'d miss the show.'}],
  triggers:[
    {x:0,y:0,w:66,h:60,if:()=>G.quest==='c4',run:ch4Arrive},
    {x:30,y:38,w:4,h:1,if:()=>questReached('c4_old')&&!flag('c4_hello'),run:async s=>{setFlag('c4_hello');s.sfx('chatter');await s.pan(31,33,30);await s.say('nan','Look who it *is!*');await s.say('holes','You got so *tall*! Well, you were always lying down before.');await s.say('atlasm',['You just *stopped coming*! We thought you moved away!','Go say hi to the big one by the *fountain*, straight *north*. He just got back too. You may have to poke him.']);await s.camBack(20);
      await s.say('ch04_me',['They *know* you. Why do they know you?','I\'ve never been here in my life. I\'m *from a bush*.']);}},
  ],
  wild:{n:5,terrain:'tall',list:[['treehopper',16,18,3],['luna',16,18,2,()=>World.player.y<40],['tentcat',16,18,3,()=>World.player.x>46||World.player.y>44],['crabspider',17,19,5,()=>World.player.x>46],['backswim',16,18,5,()=>World.player.x<16],['cicada',17,18,2,()=>World.player.y>44],['atlas',17,18,1],['elephant',18,19,1,()=>World.player.y>44]]},
  onEnter:async s=>{if(!flag('c4_done')&&(!flag('c4_in')||G.quest==='c4'))await ch4Arrive(s);},
});

async function ch4Arrive(s){
  if(!flag('c4_in')){
    s.rest('high',31,54,'up');await s.fadeOut(1);await s.chapter(4,'HIGH, HIGH, HIGH');await s.mini('runner',{must:true});setFlag('c4_in');}
  s.rest('high',31,54,'up');const p=World.player;s.place('player',31,54,'up');s.hide('player');const m=ch4Mine();World.tail.forEach(e=>e.hidden=true);World.snapCam&&World.snapCam();
  s.music(null);await s.fadeIn(40,'fade');await s.wait(50);
  s.sfx('hop');s.hide('player',false);await s.jump('player',3.4);s.burst('player','leaf',14);s.face('player','down');await s.wait(40);s.face('player','left');await s.wait(24);s.face('player','right');await s.wait(24);s.face('player','up');s.mapMusic();await s.wait(50);
  s.spawn({id:'ch04me',sprite:'mini:'+m.id,x:32,y:54,dir:'left'});s.burst('ch04me','star',10);s.sfx('pop');s.face('player','right');await s.wait(30);
  await s.say('ch04_me',['*Finally*. Okay. Hello. I have a list.']);await s.emote('player','!');
  await s.say('ch04_me',['One. The *net*. I live with you now. You can put the net *down*.','Two. When I win, you say "good job." Say it like you *mean* it.']);
  await s.say('ch04_me',m.id==='firefly'?'Three. I can see in the dark. I\'ve seen you eat berries off the *floor*.':m.id==='ambush'?'Three. I\'m not mad. This is just my *face*.':m.id==='strider'?'Three. I walk on *water*. Every day. Nobody\'s ever said "wow".':m.nick?`Three. *"${m.nick}."* ...No, I like it. I just wanted to be asked.`:'Three. You hum when you walk. It\'s always the same tune. It\'s *nice*. Don\'t stop.');
  const c=await s.choose('ch04_me','That\'s the list.',['You can talk?','Good job']);
  if(c===0)await s.say('ch04_me','I never stopped! You just heard *"bzz"*!');
  else{await s.wait(50);await s.emote('ch04me','heart',50);await s.say('ch04_me','...I have something in my eye. Which one? I have about a *thousand*.');}
  const kb=ch4Bag();if(kb&&kb!==m){await s.wait(10);await s.say('ch04_me',['Oh, and four. This is the *big* one.','It\'s about the little round guy. The pillb-']);}else await s.say('ch04_me','Oh, and four. This is the *big* one. It\'s ab-');
  s.sfx('horn');s.shake(2,14);await s.wait(20);await s.say('thorn1','*HALT!* WHO GOES THERE?',{pic:null});await s.wait(20);await s.say('thorn2','We\'re *thorns*. Thorns don\'t say "halt."',{pic:null});
  await s.emote('ch04me','sweat');await s.say('ch04_me','I\'ll tell you later. That came from the *north*, by the rainbow. Let\'s go see.');s.despawn('ch04me');World.tail.forEach(e=>e.hidden=false);s.quest('c4_bridge');s.save();
}

// ══ YOUR HOUSE ════════════════════════════════════════════════
defMap('highroom',{name:'YOUR HOUSE',nocompanion:true,theme:'home',music:'memory',light:'#fff0d8',start:[6,8],startDir:'up',gates:{door:[6,8],bed:[8,5]},nohatch:true,
  rows:[
    '##############',
    '##############',
    '#____________#',
    '#____________#',
    '#___""""_____#',
    '#___""""_____#',
    '#___""""_____#',
    '#____________#',
    '#____________#',
    '######cc######',
  ],
  objects:[
    ['ch04_kidbed',8,2,{id:'kidbed',label:'Look under',talk:bedTalk}],['ch04_window',5,1,{id:'silkwindow',label:'Look out',talk:windowTalk}],['ch04_chart',3,1,{label:'Look',talk:async s=>{await s.read(['Pencil marks up the wall. *You*, every year. Ten of them.','Somebody has written *"asleep, but growing"* next to all of them.']);}}],
    ['desk',1,2,{text:['Crayon drawings. You, a band, a very big moon. You, a band, a smaller moon.','In every one there\'s a *gray dot* in the corner of the page. You don\'t remember drawing it.']}],
    ['shelf_books',11,2,{text:'All your old books. In a dream you can\'t read, so they all say *"BOOK."*'}],['lamp_floor',12,7,{}],['plant_pot',1,7,{text:'Somebody has been watering this plant. You\'ve never seen it before. You water it too.'}],['painting',7,1,{text:'You, front row, eyes shut. In the back, slightly out of focus, everyone you\'ve met today.'}],
    ['ch04_shoebox',3,5,{label:'Look',text:['A shoebox, on its side. You made a *stage* in it.','The whole band\'s in there. There\'s a matchstick for a drumstick. There\'s one little seat.']}],['ch04_bunny',11,6,{text:'A dust bunny. It looks at the bed, then at you, and shakes its head.'}],
  ],
  exits:[{x:6,y:9,w:2,h:1,to:'high',at:'home',dir:'down',fixed:true}],
  onEnter:async s=>{if(!flag('c4_done'))s.rest('highroom',6,7,'up');if(flag('c4_tri')&&!flag('c4_hand')&&World.player.x>=7&&World.player.y<=6){await handScene(s);return;}if(!flag('c4_room')){setFlag('c4_room');await s.wait(40);await s.read('You\'ve never been here.');await s.wait(20);await s.read('You know which floorboard *squeaks*.');}
    const q=G.quest;if(q==='c4_window'){await s.wait(20);await s.read('There\'s a light behind the *window*. You can hear people talking on the other side.');}else if(q==='c4_bed'||q==='c4_under'){s.sfx('dig');await s.read('Something under the *bed* goes *scritch*.');}},
});
/** He said he'd be awful tonight. */
async function handScene(s){
  s.place('player',8,5,'left');await s.wait(50);s.music(null);await s.wait(30);s.sfx('dig');await s.read('Behind you, something under the bed goes *scritch*.');await s.wait(40);
  const e=s.spawn({id:'hand',sprite:'ch04:hand',x:9,y:4,dir:'down',solid:false});e.reach=0;const n=Test.fast?1:7;
  for(const to of[.3,.55,.8,1]){s.sfx('step');for(let i=1,a=e.reach;i<=n;i++){e.reach=lerp(a,to,i/n);await s.wait(1);}await s.wait(18);}
  for(let i=0;i<2;i++){e.tap=1;s.sfx('knock');await s.wait(8);e.tap=0;await s.wait(12);}
  const c=await s.choose(null,'It taps you on the *ankle*.',['AAAAAAH!','Very good']);
  if(c===0){s.shake(4,18);await s.jump('player',3.6);await s.wait(20);await s.say('monster',['*Ha!* Oh, that was wonderful. That was a *real* one.','I waited ten *years* for that.'],{pic:null});}
  else await s.say('monster',['Only *very good?*','...No. No, I\'ll take it. Goodnight.'],{pic:null});
  for(let i=n,a=e.reach;i>0;i--){e.reach=a*(i-1)/n;await s.wait(1);}s.despawn('hand');s.burst([9,4],'heart',8);s.sfx('drop');setFlag('c4_hand');s.mapMusic();
}
async function windowTalk(s){
  s.music(null);await s.read(flag('c4_win')?'It\'s still four o\'clock out there.':['The glass is soft. It\'s *silk*. You look through it, at the light on the other side.']);
  await s.scene('ch04_window',{});if(!flag('c4_win')){setFlag('c4_win');await s.wait(30);await s.read('The chair is empty again. Tomorrow, at four o\'clock, it won\'t be.');}
  s.mapMusic();if(G.quest==='c4_window'){s.quest('c4_bed');await s.wait(10);s.sfx('dig');await s.read(['Next to you, something under the *bed* goes *scritch*.','Luna\'s *triangle* is under there somewhere.']);}
}
async function bedTalk(s){
  if(!c4At('c4_window')){await s.read('Your bed.');return;}
  if(G.quest==='c4_window'){await s.read('It\'s dark under there. But there\'s a light at the *window*, and voices. You should look at that first.');return;}
  if(G.quest==='c4_bed'){await s.read(['You kneel down and look.','It goes back *much* farther than it should.']);if(!await s.yes(null,'Crawl in?','Crawl in','Not yet'))return;}
  else if(!await s.yes(null,flag('c4_tri')?'Say hello to the Monster?':'Crawl back under?','Crawl under','Not now'))return;
  s.sfx('dig');await s.warp('highunder','start',undefined,'down');if(G.quest==='c4_bed')s.quest('c4_under');
}
/** What you'd have seen, if you'd opened your eyes. Ten years of four o'clocks, through silk. */
Scenes.register('ch04_window',{
  enter(){this.i=-1;this.a=0;this.k=0;this.t0=0;this.lines=[['doctor','Any change?'],['nurse','No change, Doctor. Same as Tuesday.'],['clock','Four o\'clock.'],['j','Hi. It\'s me. I brought my homework.'],['j','Hi. It\'s me. I got *tall*. You missed it.'],['j','Hi. I don\'t know if you like this song. You used to.'],['j','I\'m studying mushrooms now. It\'s a *whole thing*.'],['j','I\'ve got something of yours. I\'m looking after it.'],['j','...See you tomorrow.']];this.next();},
  next(){this.i++;this.k=0;Sfx(this.i===2?'bell':'blip');if(this.i>=this.lines.length)Scenes.pop();},
  update(){this.k++;if(Test.fast&&this.k>1){this.next();return;}if(this.k>14&&(Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;this.next();}},
  draw(){const c=this._c||(this._c=makeCanvas(60,54)),g=c.getContext('2d'),n=clamp(this.i-3,0,4),who=(this.lines[Math.min(this.i,this.lines.length-1)]||[''])[0],t=this.t;g.imageSmoothingEnabled=true;
    const q=g.createLinearGradient(0,0,0,54);q.addColorStop(0,'#f0e8b0');q.addColorStop(1,'#c8b878');g.fillStyle=q;g.fillRect(0,0,60,54);g.fillStyle='#fffce8';g.fillRect(20,2,20,5);g.fillStyle='#a8b098';g.fillRect(0,40,60,14);g.fillStyle='#d8dcc0';g.fillRect(4,12,12,14);g.fillStyle='#88a8b8';g.fillRect(40,28,9,14);g.fillRect(40,18,2,14);
    const put=(id,x,y,h,dir,bob)=>{const k=this['_'+id]||(this['_'+id]=(()=>{const m=makeCanvas(48,56);Chars.draw(m.getContext('2d'),id,24,52,dir,0,{});return m;})());g.drawImage(k,x-h*.43,y-h+(bob||0),h*.86,h);};
    if(who==='doctor'||who==='nurse'){put('doctor',18,48,40,'right',Math.sin(t*.05)*.6);put('nurse',44,48,38,'left',Math.sin(t*.05+2)*.6);}
    else if(who==='j'){put('jesse',38,46+n*.4,26+n*3.4,'left',Math.sin(t*.03)*.5);g.fillStyle='#fff8c0';const s=1.5+Math.sin(t*.12);g.fillRect(30-s/2,38,s,s);}
    X.fillStyle='#e8dca0';X.fillRect(0,0,GW,GH);X.save();X.imageSmoothingEnabled=true;X.drawImage(c,-10+Math.sin(t*.01)*6,-6,GW+20,GH+12);X.restore();X.imageSmoothingEnabled=false;
    for(let i=0;i<46;i++){const a=i*2.399,r0=150+hash2(i,1)*60,x=GW/2+Math.cos(a)*r0*1.25,y=GH/2-20+Math.sin(a)*r0;X.strokeStyle=i%3?'rgba(255,250,220,.5)':'rgba(168,144,72,.45)';X.lineWidth=i%4?2:4;X.beginPath();X.moveTo(GW/2+Math.cos(a)*420,GH/2+Math.sin(a)*380);X.quadraticCurveTo(x,y,GW/2+Math.cos(a+1.1)*400,GH/2+Math.sin(a+1.1)*360);X.stroke();}
    const v=X.createRadialGradient(GW/2,GH/2-20,90,GW/2,GH/2,330);v.addColorStop(0,'rgba(90,60,10,0)');v.addColorStop(1,'rgba(70,44,8,.86)');X.fillStyle=v;X.fillRect(0,0,GW,GH);
    const L=this.lines[Math.min(this.i,this.lines.length-1)];if(L){X.globalAlpha=clamp(this.k/12,0,1);const tx=L[1].replace(/\*/g,'');UI.panel(24,330,GW-48,70,'box');TW_(wrap(who==='clock'?tx:'"'+tx+'"',390,22),44,360,24,22);X.globalAlpha=1;}
    UI.footer([['a',this.i<this.lines.length-1?'Listen':'Let go']]);},
});

// ══ UNDER THE BED ═════════════════════════════════════════════
/** The slats of the bed, a long way up, and the light that gets between them. */
function ch4Slats(g,cx,cy,t){g.fillStyle='rgba(16,10,44,.26)';for(let y=Math.floor(cy/72)*72-72;y<cy+VH;y+=72)g.fillRect(cx,y+(cy*.35|0)%72,VW,30);
  const q=g.createLinearGradient(0,24,0,110);q.addColorStop(0,'rgba(255,214,150,.42)');q.addColorStop(1,'rgba(255,214,150,0)');if(cy<110){g.fillStyle=q;g.fillRect(cx,24,VW,86);}
  for(let i=0;i<22;i++){const x=((hash2(i,1)*400+Math.sin(t*.006+i)*18-cx*1.1)%(VW+20)+VW+20)%(VW+20)-10,y=((hash2(2,i)*400-t*.08*(.5+hash2(i,4))-cy*1.1)%(VH+20)+VH+20)%(VH+20)-10;g.fillStyle=i%5?'rgba(212,208,240,.4)':'rgba(144,255,216,.75)';g.fillRect(cx+x,cy+y,1,1);}}
defMap('highunder',{name:'UNDER THE BED',theme:'ch04_under',music:()=>flag('c4_tri')?'memory':'night',light:'#6a62a4',drawOver:ch4Slats,start:[17,5],startDir:'down',gates:{start:[17,5]},nohatch:true,
  quietZone:(x,y)=>flag('c4_tri')?0:clamp(1.5-Math.hypot((x-18)/8,(y-27)/6),0,1),lantern:70,
  rows:[
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^.........^^^^^^^^^^^^^',
    '^^^^^^^^^^.................^^^^^^^^^',
    '^^^^^^^^.....................^^^^^^^',
    '^^^^^^.........................^^^^^',
    '^^^^^...........................^^^^',
    '^^^^^...........................^^^^',
    '^^^^^...........................^^^^',
    '^^^^................,,,..........^^^',
    '^^^..,,,,........................^^^',
    '^^^..,,,,.........................^^',
    '^^^..,,,,...^...............,,,,..^^',
    '^^^^.......^^^..............,,,,..^^',
    '^^^^^......^^^..............,,,,.^^^',
    '^^^^^^^....^^^..........^........^^^',
    '^^^^^.......^..........^^^.......^^^',
    '^^^^....................^.........^^',
    '^^^.,,,...........................^^',
    '^^^.,,,...........................^^',
    '^^^.,,,..........................^^^',
    '^^^^............................^^^^',
    '^^^^.............................^^^',
    '^^^^.............................^^^',
    '^^^^.............................^^^',
    '^^^^^....................,,,,,..^^^^',
    '^^^^^....................,,,,,..^^^^',
    '^^^^^^^.......................^^^^^^',
    '^^^^^^^^.....................^^^^^^^',
    '^^^^^^^^^^.................^^^^^^^^^',
    '^^^^^^^^^^^^^^.........^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  objects:[
    ['ch04_leg',5,2,{}],['ch04_leg',28,2,{}],['ch04_leg',2,24,{}],['ch04_leg',31,24,{}],
    ['ch04_sock',5,6,{label:'Look',text:'Your sock. You looked *everywhere* for this sock.'}],['ch04_marble',13,6,{v:0}],['ch04_marble',24,6,{v:1,text:'A marble the size of a car. It has a tiny *galaxy* in it, spinning around.'}],['ch04_pencil',21,8,{text:'A giant pencil. Somebody\'s been sharpening it. With *teeth*.'}],
    ['bottlecap',27,10,{text:'A bottlecap as big as a kiddie pool. Somebody has kept this one *shiny*.'}],['ch04_sock',25,20,{v:1,text:'The other sock. It isn\'t the same *kind* of sock. It never was.'}],['ch04_marble',11,19,{v:2}],['lost_shoe',5,23,{text:['A giant shoe. One.','The other one is still missing.']}],
    ['ch04_crack',14,14,{v:1}],['ch04_crack',9,8,{v:0}],['ch04_crack',20,18,{v:2}],['ch04_crack',12,27,{v:3}],['ch04_crack',20,24,{v:4}],['ch04_crack',15,21,{v:5}],['ch04_crack',26,16,{v:6}],
    ['ch04_bunny',11,5,{text:'A dust bunny. It says *"poof."*'}],['ch04_bunny',22,12,{if:'!c4_tri',text:'The dust bunny is shaking. It keeps looking *south*.'}],['ch04_bunny',14,12,{if:'c4_tri',text:'The dust bunny stopped shaking. It had *babies*.'}],['ch04_bunny',15,13,{if:'c4_tri',text:'Poof!'}],['ch04_bunny',30,12,{text:'This dust bunny is wearing a *cookie crumb*.'}],
    ['ch04_triangle',18,27,{id:'triangle',if:'!c4_tri',label:'Take it',talk:triTalk}],
    ['pickup',32,14,{item:{id:'shinyrock',n:1,flag:'it_c4d'},if:'!it_c4d'}],['pickup',8,19,{item:{id:'jelly',n:1,flag:'it_c4e'},if:'!it_c4e'}],['pickup',29,26,{item:{money:250,flag:'it_c4f'},if:'!it_c4f'}],
  ],
  wild:{n:3,terrain:'tall',list:[['silverfish',17,19,4],['clothesmoth',16,18,3],['bedbug',17,18,2]]},
  npcs:[{id:'monster',sprite:'big:centipede',x:18,y:10,dir:'left',noturn:true,if:()=>!flag('c4_boo')||flag('c4_tri'),talk:monsterTalk}],
  exits:[{x:16,y:3,w:4,h:1,to:'highroom',at:'bed',dir:'left',fixed:true}],
  triggers:[{x:12,y:18,w:14,h:1,if:()=>flag('c4_boo')&&!flag('c4_grey'),run:async s=>{setFlag('c4_grey');await s.wait(20);await s.say('monster',['There it is. The gray. Your triangle\'s right in the middle, straight *south*. I\'ll be behind you. *Way* behind you.','See those *silver* bugs in the dust? Catch one! The gray slides right off a *silverfish*.']);}}],
  onEnter:async s=>{const f=flag('c4_boo')&&!flag('c4_tri');if(f!==!!G.companion)s.companion(f?'big:centipede':null);if(!flag('c4_boo')){s.music(null);await s.wait(40);s.sfx('step');await s.wait(16);for(let i=0;i<9;i++){s.sfx('step');await s.wait(4);}await s.read('Something runs past you in the dark. It has a *lot* of feet. They stop just *south* of you.');s.mapMusic();}},
});
async function monsterTalk(s){
  if(flag('c4_tri')){await s.say('monster',flag('c4_roar')?pick(['*RAAAR!* ...Still got it.','I did the hand yesterday. You know, the *hand*. Out of the side. *Classic*.','Leaving? I\'ll be here. That\'s kind of my whole *thing*.']):'You go on up. I\'m going to stay down here and be *terrible*.');setFlag('c4_roar');if(G.quest==='c4_ting')await s.say('monster','Take that triangle to *Luna*! The way out is *north*, where you came in.');return;}
  if(!flag('c4_boo')){
    await c4Front(s,'monster');s.music(null);await s.wait(40);await s.say('monster','...');await s.wait(30);await s.say('monster','Boo.');
    const c=await s.choose('monster','I said *boo*.',['AAAAH!','Hello']);
    if(c===0){s.shake(3,16);await s.jump('player',3);await s.emote('monster','heart',50);await s.say('monster',['*Really?*','Was that for me? Did you do that for *me*?']);}else await s.say('monster',['Hello. No, that\'s fair.','I\'m a little rusty.']);
    s.mapMusic();await s.say('monster',['I\'m *The Monster Under The Bed*. It\'s on the lease.','I haunted this bed for ten years. The scratching. The *hand*. And you never once woke up.']);
    await s.say('monster',['Then you did. And you *left*. And I thought, was it something I scratched?']);
    await s.choose('monster','Was it?',['You did a good job','I\'m awake now']);await s.wait(30);
    await s.say('monster',['You want that *triangle*? It rolled to the far *south* end. And there\'s something else down there now. It\'s all gray.','It isn\'t scary. I\'d *respect* scary. It\'s just... nothing. So I went to growl at it.']);
    await s.say('monster','And I opened my mouth and there wasn\'t a growl *in* there.');
    await s.wait(30);await s.say('monster',['I\'ll come with you. We go *south*, as far as the gray part.','I don\'t like the gray part.']);
    setFlag('c4_boo');s.refresh();s.companion('big:centipede');return;}
}
async function triTalk(s){
  if(!flag('c4_boo')){await s.read('Something behind you clears its throat.');return;}
  s.music(null);await s.wait(20);await s.read(['The triangle is gray. Now your hand is too.','You tap the triangle, very gently. It doesn\'t make a *sound*.']);
  await s.wait(30);s.shake(2,30);await s.wait(20);s.spawn({id:'null1',sprite:'big:nullmoth',x:18,y:25,dir:'down',solid:false});s.sfx('quiet');await s.emote('player','!',30);
  await s.battle({name:'THE NOTHING',sprite:'bug:nullmoth',team:[['quietmite',18],['quietmite',18],['nullmoth',19]],bg:'quiet',music:'boss',boss:true,money:0,intro:'...',lose:'...',events:[{when:'faint',once:true,do:async ui=>{await ui.say('monster','Go *on!* I\'m right behind you! Well. *Far* behind you!');}}]});
  s.despawn('null1');s.companion(null);setFlag('c4_tri');await s.bloom();s.refresh();await s.wait(20);s.sfx('glass');s.burst([18,26],'star',16);await s.read('*Ting.*');
  await s.wait(40);const e=World.ent('monster');if(e)s.place('monster',21,24,'left');await s.say('monster',['Oh. Oh, wait. My growl! It\'s coming *back*! Look out!','Hhh. Hhhhh.']);
  s.music(null);await s.wait(30);s.sfx('roar');s.shake(12,60);s.flash('#fff',10);for(let i=0;i<4;i++){s.burst([12+i*4,23],'dust',12);await s.wait(6);}await s.say('monster','^RAAAAAAAAAAR!^');await s.wait(50);
  await s.say('monster',['...','Did you *see* that? Did you see those *dust bunnies* run?']);await s.emote('monster','heart',50);await s.say('monster','I\'m back. I\'m *back!* Oh, I\'m going to be so *awful* tonight.');
  await s.say('monster','Now go give *Luna* her triangle! The way out is *north*, where you came in.');
  s.mapMusic();s.quest('c4_ting');
}

// ══ THE STAGE ═════════════════════════════════════════════════
const C4_SEATS=[];for(const[y,xs]of[[17,[7,8,9,10,11,12,16,17,18,19,20,21]],[19,[6,7,8,9,10,11,12,16,17,18,19,20,21,22]],[21,[7,8,9,10,11,12,16,17,18,19,20,21]]])for(const x of xs)C4_SEATS.push([x,y]);
const C4_CROWD=['ladybug','cricket','bee','shroomfly','glowworm','housefly','treehopper','ladylarva','clothesmoth','bedbug','whirligig','watchbeetle','firefly','silverfish','millipede','ladybug','stinkbug','weevil','bee','aphid','cicada','lacewing','springtail','tardigrade','ladybug','stickbug','treehopper','cricket'];
const c4Show=()=>questReached('c4_seat')&&!flag('c4_done');
defMap('highstage',{name:'THE STAGE AT THE TOP',nocompanion:true,theme:'ch04_sky',music:()=>flag('c4_lights')?'night':'high',bg:'sky',weather:()=>flag('c4_lights')?'motes':'motes petals',light:CH4.stageLight,lights:CH4.spots,update:CH4.tick,drawOver:CH4.shine,start:[14,31],startDir:'up',gates:{door:[14,31]},backdrop:CH4.backdrop,drawUnder:CH4.under,voidColor:'#241a58',nohatch:true,plain:true,
  rows:[
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '            .....             ',
    '         ...........          ',
    '       ...............        ',
    '     ....-----------....      ',
    '    .....-----------.....     ',
    '    .....-----------.....     ',
    '   ......-----------......    ',
    '  .......-----------.......   ',
    '  .....---------------.....   ',
    '  ....-----------------....   ',
    ' ......---------------......  ',
    ' .........---------.........  ',
    ' ............===............  ',
    ' ............===............  ',
    ' ....====================...  ',
    '  ...====================..   ',
    '  **.........===..........**  ',
    '  **.........===..........**  ',
    '   ..........===..........    ',
    '    .........===.........     ',
    '    .........===.........     ',
    '     ........===........      ',
    '     ........===........      ',
    '     ...***..===..***...      ',
    '      .......===.......       ',
    '       ......===......        ',
    '        .....===.....         ',
    '           ..===..            ',
    '             ===              ',
    '                              ',
  ],
  objects:[['stage_cicada',10,9,{}],['drumkit',14,10,{if:'c4_done',label:'Play',talk:encoreTalk}],['amp',18,12,{if:'c4_done',label:'Play',talk:encoreTalk}],...C4_SEATS.filter(([x,y])=>!(x===12&&y===17)).map(([x,y],i)=>['ch04_seat',x,y,{c:i%2?'b':'p'}]),['ch04_seat',12,17,{you:true,id:'yourseat',label:'Sit down',talk:seatTalk}],
    ['cloud_bed',22,23,{id:'cloudbed',label:'Lie down',talk:sleepTalk}],['star_lantern',12,25,{}],['star_lantern',16,25,{}],['star_lantern',12,30,{}],['star_lantern',16,30,{}],['ch04_poster',9,25,{c:'#5868d8',text:'*THE SEVENTEEN. ONE NIGHT ONLY.* Every seventeen years.'}],
    ['cloud_big',4,15,{v:1}],['cloud_big',22,15,{}],['sky_tree',3,18,{v:2}],['sky_tree',23,18,{v:0}],['balloon',8,14,{v:1}],['balloon',20,14,{v:3}],['bench',19,26,{}],
    ['signpost',15,12,{if:'c4_done',text:['*"BACK IN 17 YEARS."*','Somebody has added: *"BRING A PILLOW."*']}],
    ...[13,15].map(x=>['ch04_body',x,12,{w:1,h:1,if:c4Show,talk:s=>stageTalk(s)}]),
  ],
  npcs:[
    {id:'seventeen',sprite:'big:cicada',x:14,y:12,dir:'left',noturn:true,if:c4Show,talk:stageTalk},{id:'tiny',sprite:'big:elephant',x:12,y:10,dir:'right',noturn:true,if:c4Show,talk:s=>s.say('tiny',flag('c4_after')?'Did you see? I looked *up*! I looked up at *everybody*!':G.quest==='c4_gig'?'You\'re playing *with* us? Up here? But who\'s going to be in your *seat*?':'Could you go sit in your *seat*? The *gold* one, in front. I can\'t start until you\'re in your seat.')},{id:'rollo',sprite:'big:tentcat',x:16,y:10,dir:'left',noturn:true,if:c4Show,talk:s=>s.say('rollo','Bom. Bom-bom. *Bom*.')},{id:'lunam',sprite:'big:luna',x:19,y:14,dir:'left',noturn:true,if:c4Show,talk:s=>s.say('lunam',flag('c4_gig')?'"I TOLD YOU."':'"WAIT FOR IT."')},
    ...C4_SEATS.filter(([x,y])=>!(x===12&&y===17)).map(([x,y],i)=>i%8===5?null:{id:'aud'+i,sprite:'mini:'+C4_CROWD[i%C4_CROWD.length],x,y,sit:1,dir:x<14?'right':'left',noturn:true,if:c4Show,talk:s=>s.say('fan',pick(flag('c4_after')?['Best. Show. *Ever*.','I\'m going to tell my *eggs* about this.','I didn\'t see a thing. I was behind a *stag beetle*. It was *great*.','That was YOU? From the front row? With your eyes *open*?']:['Shh! It\'s *starting!*','Can you see? I can\'t see. I\'m behind a *stag beetle*.','I\'ve been waiting in line for *seventeen years*.','Is that YOU? The kid from the front row? You\'re *standing up!*']))}).filter(Boolean),
    {id:'nan',sprite:'mini:bedbug',x:18,y:27,dir:'down',noturn:true,if:c4Show,talk:nanTalk},{id:'holes',sprite:'mini:clothesmoth',x:9,y:27,dir:'down',noturn:true,if:c4Show,talk:holesTalk},
    ...['dawn','noon','dusk'].map((id,i)=>({id,sprite:'mini:mayfly',x:13+i,y:15,dir:'down',noturn:true,if:()=>c4Show()&&!flag('c4_lights'),talk:s=>s.say(id,['We\'re on *first!*','I feel sick. I feel *great*.','What time is it?'][i])})),
  ],
  exits:[{x:13,y:33,w:3,h:1,to:'high',at:'stage',dir:'down',fixed:true}],
  onEnter:async s=>{s.rest('highstage',14,31,'up');if(!flag('c4_stage0')&&c4Show()){setFlag('c4_stage0');await s.pan(14,13,50);await s.wait(30);s.sfx('crowd');await s.say('seventeen','There you are! Go sit in your *seat*, kid. *Front row*, the *gold* one. It has your name on it.');await s.camBack(30);}},
});
async function encoreTalk(s){
  if(!await s.yes(null,'Everything\'s still plugged in. Play the whole set again?','Play it','Not tonight'))return;
  const r=await s.mini('cicada');s.sfx('applause');s.burst('player','note',14);if(r&&r.win&&!flag('c4_encore')){setFlag('c4_encore');await s.read('Out in the dark, somebody whistles. Somebody else throws a *coin*. Then everybody does.');await s.money(500);}else await s.read('Out in the dark, somebody very small shouts *"MORE!"*');
}
async function seatTalk(s){
  if(flag('c4_done')){await s.read('*RESERVED.* Still warm.');return;}
  if(questPast('c4_seat')){await s.read('Not tonight. Tonight you belong up on the *stage*.');return;}
  await s.read(['Front row, on the aisle. The gold one.','The velvet has worn thin in the shape of somebody small. And around that, somebody *bigger*.','The card says *RESERVED*, and your name.']);
  s.place('player',12,17,'up');s.bars(true);await s.pan(14,14,40);s.music(null);await s.wait(40);
  await s.say('dawn','Hello, High, High, High! We\'re the *One-Day Wonders!*');await s.say('dusk','This is our first song. It\'s also our last one. It\'s called *"Afternoon."*');
  s.music('memory');['dawn','noon','dusk'].forEach(i=>{const e=World.ent(i);if(e)e.jam=1;});for(let i=0;i<5;i++){s.burst(['dawn','noon','dusk'][i%3],'note',5);await s.wait(28);}
  await s.read('It lasts two minutes. It\'s the best thing you\'ve ever heard. The sun goes down for it.');
  await s.fadeOut(40);setFlag('c4_lights');s.refresh();s.music(null);await s.wait(40);await s.fadeIn(60);await s.wait(20);
  for(const[x,y]of[[12,9],[14,7],[16,9]]){s.burst([x,y],'star',12);s.sfx('chime');await s.wait(26);}
  await s.say('dusk','That was the best day of my life.',{pic:null});await s.say('dawn','It was the *only* day of your life.',{pic:null});await s.say('dusk','I *know*.',{pic:null});
  await s.wait(30);await s.pan(9,6,70);await s.wait(50);await s.read('There are three new stars over the stage.');await s.pan(14,14,40);
  await s.wait(30);await s.say('seventeen',['...','Well. How do I follow *that*?']);
  await s.say('seventeen',['There\'s one thing I didn\'t mention. I can\'t sing and play at the same time. We still need a *guitar*.','Ten years, front row. Every song. Every night. With your eyes shut.','You know where I\'m going with this. Get up here on the *stage*, kid. Come see me.']);
  s.bars(false);s.quest('c4_gig');await s.camBack(20);
}
async function stageTalk(s){
  if(!questReached('c4_gig')){await s.say('seventeen',['Your seat\'s the *gold* one. *Front row*.','Sit. *Sit*. The boys go first.']);return;}
  if(!flag('c4_gig')){
    const c=await s.choose('seventeen','Here\'s your guitar. Her name is *Marjorie*. Don\'t drop her.',['I don\'t know how to play','Give me the guitar']);
    if(c===0)await s.say('seventeen','Neither did I. I just stood near the *noise*.');else await s.say('seventeen','*That\'s* the spirit.');
    s.sfx('crowd');await s.say('tiny','Is the kid in the seat? I can\'t *see* the kid in the seat.');await s.say('seventeen','Look *left*, you big lug.');await s.wait(30);await s.emote('tiny','heart',50);await s.say('tiny','*Ohh*.');
    await s.say('seventeen','Shut your eyes, kid. You know this one.');
    await s.mini('cicada',{must:true});setFlag('c4_gig');setFlag('sawHum');s.save();}
  if(!flag('c4_after')){
    s.music(null);s.bars(true);s.place('player',14,14,'down');await s.pan(14,14,1);await s.wait(90);
    CH4.mood.glowTo=1;s.sfx('hum');await s.hum(120);await s.wait(30);await s.read(['Nobody claps. Nobody *moves*.','There\'s a light coming up through the floor.']);await s.pan(20,24,80);
    await s.pan(14,14,1);await s.scene('ch04_below',{});s.face('player','up');s.shake(1,40);await s.wait(70);
    CH4.mood.glowTo=0;s.sfx('applause');s.sfx('crowd');for(let i=0;i<5;i++){s.burst([8+i*3,18],pick(['heart','star','note']),8);await s.wait(10);}
    setFlag('c4_after');s.bars(false);s.music('night');
    await s.say('rollo','I knew *all* of it.');await s.say('tiny','I looked up. I looked up the *whole time*.');s.quest('c4_last');}
  if(!flag('c4_won')){
    await s.say('seventeen',['*That\'s* it. That\'s the humming I heard, down in the ground. Seventeen years of it.','I never knew if it could hear *me*.']);
    await s.wait(20);await s.say('seventeen',['Well! It\'s not even midnight. I\'ve got till *sunrise*, and I\'m not spending it signing autographs.']);
    if(!await s.yes('seventeen','Come on. *Encore*. You and me, one last battle.','Encore','Give me a minute')){await s.say('seventeen','Take two minutes. Not three. Then come see me.');return;}
    s.rest('highstage',14,15,'up');
    await s.battle({name:'OLD SEVENTEEN',sprite:'bug:cicada',team:[['luna',21],['tentcat',21],['elephant',22],['cicada',23]],bg:'sky',music:'champion',money:800,boss:true,intro:'From the *top!*',lose:'*HA!* Oh, that was worth getting up for.',
      events:[{when:'start',do:async ui=>{await ui.say('seventeen','Luna! Rollo! Tiny! *With* me!');}},{when:'faint',index:2,once:true,do:async ui=>{await ui.say('seventeen',['You beat my whole *band*. So now it\'s just me.','*Solo.*']);ui.flash('#ffe890');ui.shake(6,20);}},{when:'hp',index:3,below:.5,once:true,do:async ui=>{await ui.say('seventeen','Seventeen years I saved this note!');ui.flash('#fff');ui.shake(10,30);if(ui.stage)await ui.stage('foe',{atk:1});}}]});
    setFlag('c4_won');s.save();}
  if(!hasCrest('cloud')){
    s.place('player',14,14,'up');await s.pan(14,13,1);
    await s.say('seventeen',['*Ha!* Look at that. I\'m out of breath. I haven\'t been out of breath since I was *four*.']);await s.wait(30);
    await s.say('seventeen',['I figured it out, you know. Where I\'ve seen you. It\'s the *eyes*. I\'d only ever seen them shut.']);
    await s.wait(40);await s.say('seventeen',['Kid. You weren\'t asleep.','You were *listening*.']);await s.wait(50);await s.crest('cloud');}
  World.cam.follow=true;
  if(!G.gearOwned.guitar){await s.say('seventeen',['And you\'d better hang on to Marjorie. Where I\'m going, there\'s no *room*.']);G.gearOwned.guitar=1;s.sfx('fanfare');await s.read(['You got *OLD SEVENTEEN\'S GUITAR*!','It fits right on your back. Change clothes in the menu.']);}
  if(G.quest==='c4_last'){
    await s.say('seventeen',['I\'ll be going back down at sunrise. *Seventeen years*. Don\'t be late for the next one.','Now go get some sleep. See that cloud shaped like a *bed*? *Southeast*, past the seats. I was saving it.']);s.quest('c4_sleep');return;}
  await s.say('seventeen',['If you ever hear somebody humming down there, hum back. It\'s only *polite*.','Now go lie down. It\'s the cloud shaped like a *bed*, *southeast*, past the seats.']);
}
/** The one second. Looking down through the hole in the clouds at everywhere you've been, and a few places you haven't. */
const C4_BELOW=(()=>{const W=240,HH=216,CX=122,CY=136,memo={};
  // the threads: grown once, from the clearing outwards, flat on the ground. They stop short of the city.
  const roots=()=>memo.r||(memo.r=(()=>{const r=seeded(23),L=[];const grow=(x,y,a,n,w)=>{for(let i=0;i<n;i++){const u=i/n,k=clamp((y-50)/110,.18,1);L.push([x,y,Math.max(.35,w*(1-u*.7)*k)]);a+=(r()-.5)*.42;x+=Math.cos(a)*1.5*(.5+k*.6);y+=Math.sin(a)*.8*(.35+k*.7);
        if(y<57||x<-6||x>W+6||y>HH+6||Math.hypot((x-200)/44,(y-60)/20)<1)return;if(w>.8&&r()<.028)grow(x,y,a+(r()<.5?-1:1)*(.5+r()*.7),n*.55|0,w*.6);}};
      for(let i=0;i<11;i++)grow(CX,CY+2,i/11*Math.PI*2+r()*.3,150,2);return L;})());
  const TREES=(()=>{const r=seeded(4),L=[];for(let i=0;i<190;i++){const y=70+r()*r()*150,x=r()*W;const k=clamp((y-44)/120,.2,1.15);
      if(Math.hypot((x-CX)/34,(y-CY)/17)<1||Math.hypot((x-46)/44,(y-108)/15)<1||x<92&&y>158&&y<204||Math.hypot((x-196)/30,(y-116)/15)<1||y<84&&x>150||y<82&&x<92||x>176&&y>150&&y<186)continue;L.push([x,y,k,r()]);}return L.sort((a,b)=>a[1]-b[1]);})();
  const rimOf=()=>memo.e||(memo.e=(()=>{const E=[],q=seeded(8);for(let i=0;i<30;i++){const u=i/29;E.push([u*W,214-Math.abs(u-.5)*22+q()*5,12+q()*9]);E.push([q()*10-6,60+u*170,9+q()*9+u*8]);E.push([W+6-q()*10,60+u*170,9+q()*9+u*8]);}return E;})());
  function paint(lit){return pxCanvas(W,HH,p=>{
    const sky=lit?['#0c1038','#141c54','#1c3470','#2c6488','#58b0a8']:['#0c0a2c','#141238','#1e1a4c','#2c2460','#403074'],land=lit?['#1c5868','#1c6470','#207478','#288880']:['#1c1c4c','#20205a','#262866','#2c3072'],r=seeded(2);
    const ramp2=(y0,y1,C)=>{for(let y=y0;y<y1;y++)for(let x=0;x<W;x++){const v=clamp((y-y0)/(y1-y0),0,.999)*(C.length-1),i=Math.floor(v),f=v-i;p.set(x,y,f*1.6-.3>BAYER[((y&3)<<2)|(x&3)]?C[i+1]:C[i]);}};
    ramp2(0,56,sky);for(let i=0;i<60;i++){const x=r()*W,y=r()*44;p.set(x,y,r()<.3?'#fff':'#8c88d0');}
    // the desert, and the city on the edge of everything
    const D=lit?['#8c6848','#c89858']:['#30265c','#3c2e6c'];p.poly([[-4,58],[14,47],[30,53],[48,44],[70,54],[96,58]],D[0]);p.poly([[14,47],[30,53],[24,58],[2,58]],D[1]);p.poly([[48,44],[70,54],[60,58],[40,58]],D[1]);
    const C=['#1a1840','#242050'];for(const[x,w,h,q]of[[160,7,8,0],[166,6,14,1],[171,8,10,0],[178,6,19,1],[183,9,13,0],[196,8,12,1],[203,7,20,0],[209,9,11,1],[217,6,15,0],[222,10,8,1]])p.rect(x,58-h,w,h,C[q]);p.rect(189,16,9,42,'#100e2c');p.rect(191,13,5,4,'#100e2c');p.rect(193,7,1,6,'#100e2c');
    for(let i=0;i<54;i++){const x=161+r()*68|0,y=40+r()*17|0;if((p.get(x,y)&0xffffff)===(c32('#1a1840')&0xffffff)||(p.get(x,y)&0xffffff)===(c32('#242050')&0xffffff))p.set(x,y,r()<.7?'#f0c060':'#f088a0');}p.set(193,20,'#ff5060');p.set(193,6,'#ff5060');
    ramp2(56,HH,land);if(lit){for(let y=56;y<90;y++)for(let x=140;x<W;x++){const q=Math.hypot((x-200)/52,(y-58)/25);if(q<1&&(1-q)*2.2>BAYER[((y&3)<<2)|(x&3)])p.set(x,y,y>66?'#4a4c5c':'#3c3e50');}}
    // folds of land
    for(const[x,y,a,b]of[[60,74,70,8],[180,88,60,9],[20,140,60,14],[230,150,50,14],[110,190,90,14]])for(let i=0;i<b*2;i++){const yy=y-b+i,w=a*Math.sqrt(Math.max(0,1-((i-b)/b)**2));for(let xx=Math.floor(x-w);xx<x+w;xx++)if(xx>=0&&xx<W&&((xx+yy)&1)&&i<b)p.set(xx,yy,lit?'#38a094':'#30347c');}
    if(lit)for(const[x,y,w]of roots())if(w>.5)p.ell(x,y+w*.4,w+.5,w*.6+.2,'#289c90');
    if(lit)for(const[x,y,w]of roots()){if(w>.6)p.ell(x,y,w*.6,w*.38,'#70f0c8');else p.set(x,y,w>.45?'#70f0c8':'#48c8b0');}
    if(lit)for(const[x,y,w]of roots())if(w>.9)p.set(x,y,'#f4fff0');
    // the pond, with a town standing in it
    p.ell(46,109,40,11,lit?'#48e0c8':'#141440');p.ell(46,109,38,9.6,lit?'#2888a8':'#1c2058');for(const[x,y,w]of[[20,106,9],[52,113,14],[70,106,7],[34,115,8]])p.rect(x,y,w,1,lit?'#b8fff0':'#383c88');
    const hut=(x,y,c,k=1)=>{const a=5*k,b=4*k;p.rect(x-a,y-b,a*2,b,lit?'#c8b0a0':'#4c3c64');p.poly([[x-a-2,y-b],[x+a+2,y-b],[x+a-1,y-b-5*k],[x-a+1,y-b-5*k]],c);p.rect(x-1,y-b+1,Math.max(1,2*k|0),2,'#ffe070');if(lit)p.rect(x-a,y-1,a*2,1,'#d0ffe8');};
    for(const[x,y]of[[36,106],[50,103],[60,109]]){p.rect(x-3,y,1,4,'#2c1c3c');p.rect(x+3,y,1,4,'#2c1c3c');hut(x,y,lit?'#d87850':'#5c3460',.8);}
    // the hive
    for(const[y,a]of[[118,15],[113,14],[108,12],[103,9],[99,5]]){p.ell(196,y,a,3.6,lit?'#a86c18':'#40305c');p.ell(196,y-1,a-1,2.8,lit?'#f0b838':'#54406c');}p.ell(196,117,3,3,'#1c1030');p.rect(191,108,2,2,'#ffe070');p.rect(200,111,2,2,'#ffe070');if(lit)p.rect(182,121,28,1,'#e8ffd0');
    // the woods
    for(const[x,y,k,q]of TREES){const a=5.4*k,b=5*k,G=lit?q<.5?['#a0ffd0','#2c8c78','#1c5c68']:['#90f8d8','#28788c','#1c4c6c']:q<.5?['#181844','#262c68','#30387c']:['#181844','#2a2664','#363078'];p.rect(x-.5*k,y-1,Math.max(1,k*1.6),3*k,lit?'#d0ffe0':'#141238');p.ell(x,y-b*.8,a,b,G[0]);p.ell(x,y-b*.8-1,a-.4,b-.9,G[1]);p.ell(x-a*.25,y-b*1.1-1,a*.5,b*.42,G[2]);}
    // Sporeham: the big mushrooms, round the clearing
    for(const[x,y,k,c]of[[84,124,.9,0],[99,117,.8,1],[146,116,.85,0],[162,126,1,1],[92,150,1.1,1],[156,150,1.15,0]]){p.rect(x-2*k,y-12*k,4*k,12*k,lit?'#e8fff0':'#443c74');p.rect(x-2*k,y-12*k,1,12*k,lit?'#90f0d0':'#5c5490');p.ell(x,y-12*k,10*k,3*k,lit?'#c0ffe0':'#2c2458');p.ell(x,y-15*k,11*k,5.4*k,(lit?['#e05870','#b070d8']:['#54305c','#3c3070'])[c]);p.ell(x-3*k,y-17*k,4*k,1.8*k,(lit?['#ff98a0','#d8a0f8']:['#6c3c6c','#4c3c84'])[c]);for(const d of[-6,0,6])p.set(x+d*k,y-15*k,lit?'#fff':'#8c80b8');p.rect(x-1,y-5*k,2,3,'#ffe070');}
    // home
    for(const[x,y,c,k]of[[30,170,0,1.2],[54,166,1,1.2],[78,172,2,1.2],[22,190,1,1.4],[50,192,3,1.4],[76,194,0,1.4]])hut(x,y,(lit?['#d85848','#5890d8','#e0a040','#58a868']:['#54305c','#303c78','#503c5c','#2c4464'])[c],k);p.rect(60,178,1,6,'#8c5c30');p.rect(58,177,7,3,lit?'#f0d8a0':'#5c4c6c');
    // a road, some lamps
    for(const[x,y]of[[96,178],[104,170],[100,186],[176,164],[188,170],[206,160],[222,172]]){p.rect(x,y-4,1,4,'#1c1838');p.rect(x-1,y-6,3,2,'#ffe088');}
    // the clearing, and who's in it
    p.ell(CX,CY,25,10.5,lit?'#c8fff0':'#2a2a68');p.ell(CX,CY,23,9.2,lit?'#58d8b8':'#32347a');if(lit){p.ell(CX,CY,15,6,'#90ffd8');p.ell(CX,CY,9,3.6,'#e8fff4');}
    for(let i=0;i<9;i++){const a=i/9*Math.PI*2+.2,x=CX+Math.cos(a)*20,y=CY+Math.sin(a)*8;p.rect(x-1,y-6,3,5,['#54406c','#6c3c50','#3c4c74'][i%3]);p.rect(x-1,y-8,3,2,'#c89878');p.rect(x+2,y-3,2,2,'#ffe070');}
    p.rect(CX-7,CY-1,13,3,'#8c3040');p.rect(CX-7,CY-1,13,1,'#d85060');p.rect(CX-11,CY-2,4,4,'#e0b090');p.rect(CX-12,CY-3,4,2,'#c83040');p.rect(CX+8,CY-1,5,4,'#a87038');p.rect(CX+8,CY-1,5,1,'#e0a858');
    // the edge of the hole
    const N=['#241c54','#382c78','#54449c'],E=rimOf();
    for(const[x,y,a]of E)p.ell(x,y+3,a,a*.72,lit?'#4cd8b8':N[0]);for(const[x,y,a]of E)p.ell(x,y+4,a-.6,a*.7,N[1]);for(const[x,y,a]of E)p.ell(x-1,y+6,a*.8,a*.5,N[2]);});}
  const dark=()=>memo.d||(memo.d=paint(false)),lit=()=>memo.l||(memo.l=paint(true)),pulse=()=>memo.p||(memo.p=pxCanvas(W,HH,p=>{for(const[x,y,w]of roots())if(!rimOf().some(e=>Math.hypot((x-e[0])/(e[2]+4),(y-e[1]-3)/(e[2]*.72+4))<1))p.ell(x,y,w*1.3+.3,w*.8+.2,'#ffffff');}));
  return{W,HH,CX,CY,dark,lit,pulse,view:()=>memo.v||(memo.v=makeCanvas(W,HH))};})();
Scenes.register('ch04_below',{
  LINES:['You can see right down through the clouds.','All the woods and ponds and towns, lit up from underneath.','It all leads to one clearing in the woods. People are standing around it with lanterns.','Somebody is asleep in the middle. It\'s you.','And then, when everybody thinks it\'s over...','Ting.','From a long way down, somebody hums it back.'],
  enter(){this.f=0;this.i=0;this.k=0;this.rad=0;this.w=[];this.up=0;C4_BELOW.dark();},
  wave(o){this.w.push(Object.assign({r:0,v:2.4},o));},
  next(){this.i++;this.k=0;const i=this.i;if(i>=this.LINES.length){Scenes.pop();return;}if(i===4)Sfx('heartbeat');if(i===5){Sfx('glass');this.wave({x:120,y:-10,v:5,c:'#ffffff'});}if(i===6){Sfx('hum');Fx.shake(1,50);this.up=1;for(let n=0;n<3;n++)this.wave({r:-n*34,v:2.2,c:'#ffffff'});}},
  update(){this.f++;this.k++;if(Test.fast&&this.f>2){Scenes.pop();return;}if(this.f===30){Sfx('hum');C4_BELOW.lit();C4_BELOW.pulse();}
    if(this.f>70)this.rad=Math.min(300,this.rad+.5+this.rad*.013);if(this.f>70&&this.f%110===0&&this.i<4)this.wave({});for(const w of this.w)w.r+=w.v;this.w=this.w.filter(w=>w.r<330);
    const need=[70,150,110,120,70,120,150][this.i];if(this.k>need&&(Input.pressed('a')||Input.pressed('b')||Input.tap)||this.k>900){Input.tap=null;this.next();}},
  draw(){const B=C4_BELOW,c=B.view(),g=c.getContext('2d'),t=this.f,at=(r,f,x=B.CX,y=B.CY)=>{if(r<=0)return;g.save();g.beginPath();g.ellipse(x,y,r*1.25,r*.8,0,0,7);g.clip();f();g.restore();};g.imageSmoothingEnabled=false;g.globalAlpha=1;g.drawImage(B.dark(),0,0);
    if(this.rad>0)at(this.rad,()=>{g.globalAlpha=1;g.drawImage(B.lit(),0,0);});
    for(const w of this.w){if(w.r<=2)continue;g.save();g.beginPath();g.ellipse(w.x||B.CX,w.y||B.CY,w.r*1.25,w.r*.8,0,0,7);const q=Math.max(1,w.r-12);g.ellipse(w.x||B.CX,w.y||B.CY,q*1.25,q*.8,0,0,7);g.clip('evenodd');g.globalAlpha=w.c?.95:.6;if(w.y){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,0,B.W,B.HH);}g.drawImage(B.pulse(),0,0);g.restore();}
    if(this.rad>30){const a=.5+Math.sin(t*.09)*.5,x=B.CX+10,y=B.CY;g.fillStyle='#ffffff';g.fillRect(x,y,1,1);if(a>.4){g.fillRect(x-1,y,3,1);g.fillRect(x,y-1,1,3);}if(a>.8){g.fillRect(x-3,y,7,1);g.fillRect(x,y-3,1,7);}
      for(let i=0;i<46;i++){const u=(t*(.0022+hash2(i,2)*.003)+hash2(i,3)+this.up*0)%1,mx=hash2(i,1)*B.W+Math.sin(t*.02+i)*4,my=B.HH-u*(B.HH-40);if(Math.hypot((mx-B.CX)/1.25,(my-B.CY)/.8)>this.rad)continue;g.globalAlpha=(1-u)*.9;g.fillStyle=i%3?'#a8ffe0':'#ffffff';g.fillRect(Math.round(mx),Math.round(my),1,i%4?1:2);}g.globalAlpha=1;}
    X.imageSmoothingEnabled=false;X.drawImage(c,0,0,GW,GH);const o=clamp(1-t/40,0,1);if(o){X.globalAlpha=o;X.fillStyle='#c8fff0';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}
    const L=this.LINES[this.i];if(L&&t>50){X.globalAlpha=clamp(this.k/14,0,1);const R=wrap(L,400,24),h=30+R.length*27;UI.panel(18,GH-h-10,GW-36,h,'dark');TW_(R,GW/2,GH-h+22,27,24,'#fffbe8','center');X.globalAlpha=1;
      const need=[70,150,110,120,70,120,150][this.i];if(this.k>need){const b=Math.sin(t*.16)*2;X.fillStyle='#90ffd8';X.beginPath();X.moveTo(GW-46,GH-32+b);X.lineTo(GW-32,GH-32+b);X.lineTo(GW-39,GH-23+b);X.fill();}}},
});
async function sleepTalk(s){
  if(flag('c4_done')){if(await s.yes(null,'The good cloud. Go back to the Department?','Lie down','Stay up')){await s.warp('dept','bed',undefined,'down','white');}return;}
  if(!questReached('c4_sleep')){await s.read('A cloud, shaped like a bed. There\'s a card on it: *"DIBS. Signed, Seventeen."*');return;}
  if(!await s.yes(null,'It\'s the softest thing in the world. Lie down?','Lie down','Not yet'))return;
  const m=ch4Mine();s.music('memory');s.spawn({id:'ch04me',sprite:'mini:'+m.id,x:21,y:24,dir:'right'});World.tail.forEach(e=>e.hidden=true);
  await s.say('ch04_me',['Scoot over.','...','That was good. *You* were good. Good job.']);await s.wait(40);await s.fadeOut(70);await s.wait(40);
  await s.say('ch04_me','You\'re waking up, aren\'t you. You\'re going see-through.',{pic:null});await s.say('ch04_me','*Quick*. Listen. It\'s important. The round one. Ask him his n-',{pic:null});
  await s.wait(30);await s.scene('ch04_fall',{});s.despawn('ch04me');await ch4Wake(s);
}
/** Down, past everything. */
Scenes.register('ch04_fall',{
  enter(){this.k=0;this.y=0;Sfx('drop');Sfx('wind');},
  update(){this.k++;this.y+=Math.min(9,this.k*.12);if(this.k%40===0)Sfx('whoosh');if(this.k===232)Sfx('crash');if(this.k>250||(Test.fast&&this.k>4)||(this.k>40&&Input.pressed('b')))Scenes.pop();},
  draw(){const u=clamp(this.y/1500,0,1),S=[['#1b1650','#66389c'],['#4c8cf0','#ffd4e4'],['#88b8d8','#d8e8c8']],i=u<.5?0:1,f=(u%.5)*2,g=X.createLinearGradient(0,0,0,GH);g.addColorStop(0,mixHex(S[i][0],S[i+1][0],f));g.addColorStop(1,mixHex(S[i][1],S[i+1][1],f));X.fillStyle=g;X.fillRect(0,0,GW,GH);
    for(let i=0;i<26;i++){const d=.5+hash2(i,3)*1.2,y=((hash2(i,5)*900-this.y*d*1.6)%900+900)%900-100,x=hash2(i,7)*GW;X.fillStyle='rgba(255,255,255,'+(.25+d*.25)+')';X.fillRect(x,y,2,30*d+this.k*.15);}
    const put=(id,o,x,at,k)=>{const y=GH+at-this.y;if(y<-260||y>GH+260)return;const im=objArt(OBJ[id],{o,seed:0,w:OBJ[id].w,h:OBJ[id].h},this.t);X.save();X.translate(x,y);X.rotate(Math.sin(this.t*.02+at)*.12);X.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k);X.restore();};
    X.imageSmoothingEnabled=false;put('ch04_moon',{},100,40,1.6);put('ch04_stairs',{},380,190,1.6);put('ch04_door',{c:'pink'},120,380,2);put('ch04_upside'in OBJ&&'sky_house',{},390,560,1.5);put('ch04_sock',{},100,720,1.5);put('ch04_leaf',{},370,860,2);put('ch04_star',{},120,960,2);
    const x=GW/2+Math.sin(this.k*.05)*26,y=GH*.42+Math.sin(this.k*.08)*10;X.save();X.translate(x,y);X.rotate(this.k*.05);X.scale(3,3);Chars.draw(X,'player',0,14,'down',0,{});X.restore();
    const b=BugArt.mini(ch4Mine().id,'left',(this.t>>2)&1);X.drawImage(b,x+70+Math.sin(this.k*.07)*16,y-60+Math.cos(this.k*.06)*20,48,48);
    if(this.k>226){X.globalAlpha=clamp((this.k-226)/14,0,1);X.fillStyle='#fff';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}},
});
async function ch4Wake(s){
  setFlag('c4_done');setFlag('sawHum');if(!hasCrest('cloud'))G.crests.push('cloud');
  await s.fadeOut(8,'#fff');await s.warp('dept','bed',undefined,'down','none');s.place('marshall',8,5,'left');s.place('fern',6,8,'up');s.rest('dept',4,6,'down');s.music(null);await s.fadeIn(50);s.bars(true);s.shake(6,20);s.sfx('thud');s.burst([4,5],'dust',20);s.burst([4,4],'leaf',14);await s.wait(80);
  await s.say('fern','...That was the *roof*.');await s.wait(30);await s.say('marshall','What a vivid dream.');await s.wait(20);await s.say('marshall',['You ate *cheese* before bed. Cheese gives people like us strange dreams.','You have been in this bed the *whole* time.']);
  await s.say('fern',['Doctor. That bed was *empty* all night. And there\'s a *hole* in the roof.','The hole has little *arms*.']);await s.wait(40);
  await s.read('Something is digging into your palm. You open your hand.');s.sfx('crest');s.burst('player','star',16);await s.read('It\'s the *CLOUD CREST*.');await s.wait(50);
  await s.emote('marshall','!',40);s.shake(1,40);s.sfx('squeak');await s.read('Dr. Marshall\'s coffee cup is shaking. The rest of him is perfectly still.');await s.say('marshall','...Vivid.');await s.wait(20);
  await s.emote('follower','note',40);await s.say('ch04_me','*Bzz*.');await s.wait(20);await s.say('ch04_me','*Bzz!* Bzz bzz *bzz!*');await s.wait(40);
  await s.say('fern','Oh, and *Jesse* is outside, right by the front door. They say they\'re *not* waiting for you.');s.bars(false);s.mapMusic();
  if(QUESTS.c5)s.quest('c5');else G.quest='c5';s.save();
}

// ══ WHAT IT LEAVES BEHIND ═════════════════════════════════════
// Chapter 3 puts you to sleep in the clearing itself. This catches anyone holding quest c4 anywhere else in the hollow.
if(MAPS.hollow)extendMap('hollow',{triggers:[{x:0,y:15,w:56,h:46,if:()=>G.quest==='c4'&&!flag('c4_in'),run:async s=>{await s.warp('high','start',undefined,'up','white');}}]});
if(MAPS.dept)extendMap('dept',{objects:[
  ['ch04_hole',5,5,{if:'c4_done',flat:true,solid:false}],
  ['cloud_puff',2,5,{if:'c4_done',label:'Look',talk:async s=>{await s.read('A little piece of cloud. It followed you home. Fern has put out a *saucer* for it.');const c=await s.choose(null,'It\'s about the size of a pillow.',['Take a nap','Nap the long way around','Not now'],{cancel:2});if(c===2||c<0)return;if(c===1)await s.mini('runner');await s.warp('high','start',undefined,'up','white');}}],
]});
/** Sunlight, coming through a hole in the roof. The hole is the shape of you. */
defObj('ch04_hole',{w:3,h:2,flat:true,solid:false,size:[56,56],light:{x:24,y:-18,r:50,c:'#f0f8ff',a:.8},art(p){const sh=(k,c)=>{p.ell(28,12,6+k,5.4+k,c);p.gpoly([[20-k,17-k],[36+k,17-k],[34+k,36+k],[22-k,36+k]],[c,c,c,c,c]);p.limb([[22,20],[9,12]],3+k,2.6+k,[c,c,c,c,c]);p.limb([[34,20],[47,12]],3+k,2.6+k,[c,c,c,c,c]);p.limb([[24,34],[17,48]],3.4+k,3+k,[c,c,c,c,c]);p.limb([[32,34],[39,48]],3.4+k,3+k,[c,c,c,c,c]);};sh(2,'#84b0cc');sh(.6,'#d8f0fc');sh(-.6,'#ffffff');p.rect(27,5,11,3,'#ffffff');p.rect(28,8,10,1,'#84b0cc');
  const r=seeded(6);for(let i=0;i<16;i++){const a=r()*6.3,q=20+r()*8,x=28+Math.cos(a)*q,y=30+Math.sin(a)*q*.8,w=1+r()*3;p.rect(x,y,w+1,2,'#a8b8c0');p.rect(x,y-1,w+1,2,'#f4f0e4');}for(let i=0;i<9;i++){const x=6+r()*44,y=10+r()*40;p.rect(x,y,3,1,'#48a890');p.rect(x+1,y-1,2,1,'#98e8b8');}}});

if(MAPS.museum)extendMap('museum',{objects:[['ch04_photo',15,1,{if:'c4_hung',label:'Look',text:['*THE WORLD\'S LONGEST NAP.* Signed photograph. He signed it right across his face.','Under it, in small brass letters: *"SINGLE. LIKES DIRT."*']}]],
  enter:{if:'c4_photo',once:'c4_hung',run:async s=>{await s.wait(20);await s.emote('pettibone','!');await s.say('pettibone','Is that... is that *HIM?*');await s.say('pettibone',['I\'ve been writing to him for ten years. He *signed* it!','He signed it right across his *face*.']);setFlag('c4_hung');s.refresh();s.sfx('thud');await s.wait(20);await s.say('pettibone','We can charge *six* coins now. Here. A finder\'s fee.');await s.money(400);}}});
defObj('ch04_photo',{w:1,h:1,solid:false,size:[22,26],art(p){p.rect(1,2,20,21,'#c88020');p.rect(1,2,20,1,'#fce078');p.rect(1,22,20,1,'#8c4c14');p.rect(3,4,16,16,'#3c2c68');p.ball(11,13,6,5,['#143c34','#287858','#48b07c','#88e0a8','#d0ffd8']);p.ball(7,10,2.4,2.4,['#8c1830','#d03048','#ff5060','#ff9898','#ffe0e0']);p.ball(15,10,2.4,2.4,['#8c1830','#d03048','#ff5060','#ff9898','#ffe0e0']);p.path([[4,17],[8,13],[10,17],[14,12],[17,16]],'#ffffff');p.outline('auto',{k:.5});}});
