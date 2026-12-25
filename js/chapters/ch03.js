'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 3 · SOMETHING IN THE MUSHROOMS
// A village that can't sleep, a pig with standards, three holes in the ground,
// and Jesse, who hands you the most important animal in the world and can't say so.
// Clues planted: everyone's one dream, the slip dated that night, the mushrooms
// that lean (not at you: at your bag), four o'clock, the phone that said "oh."
// ─────────────────────────────────────────────────────────────

// ══ ART ═══════════════════════════════════════════════════════
{
  const mx=(a,b,t)=>mix32(a,b,t),TA=Math.PI*2;
  const hexA=(h,a)=>h.slice(0,7)+Math.round(clamp(a,0,1)*255).toString(16).padStart(2,'0');
  /** The top of a giant mushroom, big enough to live on. o:{rx,ry (pixels), c, spot, moss, stem (pixels), seed} */
  defObj('ch03_cap',{w:1,h:1,flat:true,solid:false,size:o=>[o.rx*2+12,o.ry*2+28+(o.stem||60)],art(p,o){
    const{rx,ry}=o,cx=rx+6,cy=ry+4,r=ramp(o.c||'#c4b0dc'),sd=o.s||1,rim=15,st=o.stem||60,W=p.w,H=p.h,deep='#2c2350';
    const wob=(a)=>1+Math.sin(a*3+sd)*.012+Math.sin(a*5+sd*2)*.012;
    // stalk, going down into the dark
    const sw=Math.max(16,rx*.3),sr=ramp('#cdbfd6');
    for(let y=cy+ry*.5|0;y<H;y++){const t=(y-cy-ry*.5)/(H-cy-ry*.5),w=sw*(1-.18*Math.sin(t*2.6)+t*.25);for(let x=-w|0;x<=w;x++){const u=x/w;let c=u<-.72?sr[3]:u<.1?sr[2]:u<.6?mx(sr[2],sr[1],.5):sr[1];if(((x+200+Math.floor(vnoise(x/5,y/30,sd)*4))%9)===0)c=mx(c,sr[0],.35);c=mx(c,deep,clamp(.18+t*.82,0,.94));const fade=t>.6?1-(t-.6)/.4:1;if(fade<1&&BAYER[((y&3)<<2)|((x+cx)&3)]>fade)continue;p.set(cx+x,y,c);}}
    // skirt round the stalk
    const sk=cy+ry*.5+rim+st*.42|0;for(let x=-sw*1.3|0;x<=sw*1.3;x++){const d=Math.sqrt(Math.max(0,1-(x/(sw*1.3))**2))*5;for(let j=0;j<4+(((x+90)%6)<3?2:0);j++)p.set(cx+x,sk+d+j,j===0?mx(sr[3],deep,.35):mx(sr[2],deep,.5));}
    // underside: gills with light in them
    const g=ramp(o.gill||'#58c8b8');for(let y=cy-2;y<=cy+ry+rim+7;y++)for(let x=0;x<W;x++){const ex=(x-cx)/(rx-3),ey=(y-cy-rim-3)/(ry+2);const q=ex*ex+ey*ey;if(q>1)continue;const a=Math.atan2(ey,ex),k=Math.floor(a*rx*.36+99)%3;let c=k===0?mx(g[1],deep,.35):mx(g[2],deep,.42);if(q>.93)c=mx(g[4],deep,.1);p.set(x,y,c);}
    // the thick rolled edge
    for(let j=rim;j>=0;j--)for(let i=0;i<=1400;i++){const a=i/1400*Math.PI,w=wob(a),x=cx+Math.cos(a)*rx*w*(1-(j/rim)**2*.028),y=cy+Math.sin(a)*ry*w+j;const u=Math.cos(a);let c=j>rim-2?r[0]:j>rim*.55?mx(r[1],r[0],u>.2?.5:.1):j>2?r[u>.35?1:2]:r[3];p.set(x,y,c);if(j>rim*.55&&j<rim-1&&i%88<2)p.set(x,y,mx(r[2],r[1],.4));}
    // top
    const mr=ramp(o.moss||'#6f9f70');
    for(let y=cy-ry-3|0;y<=cy+ry+3;y++)for(let x=0;x<W;x++){const ex=(x-cx)/rx,ey=(y-cy)/ry,a=Math.atan2(ey,ex),d=Math.hypot(ex,ey)/wob(a);if(d>1)continue;
      const n=vnoise(x/26+sd*7,y/18,4);let c=n>.63?mx(r[2],r[3],.55):n<.3?mx(r[2],r[1],.18):mx(r[2],r[3],.22);
      if(d>.9){const lit=clamp(ey*1.1+.5+(ex<0?.12:-.06),0,1),k=lit>.7?mx(r[3],r[4],.5):lit>.5?r[3]:lit>.3?mx(r[2],r[1],.12):mx(r[2],r[1],.4);c=d>.965?mx(k,lit>.5?r[4]:r[3],.55):k;}
      if(hash2(x>>1,y>>1,sd+4)<.012)c=r[1];
      if(o.moss){const e=.8+(vnoise(x/9,y/9,sd+2)-.5)*.16;if(d<e){const b=vnoise(x/34,y/26,sd);c=TEX.grass(x,y,mr);if(b>.58)c=mx(c,mr[3],.3);if(d>e-.035)c=ey>0?mr[1]:mr[3];}else if(d<e+.03&&ey>0)c=mx(c,r[0],.4);}
      p.set(x,y,c);}
    // warts, flat enough to walk over
    const spot=ramp(o.spot||'#f4e8d4');for(const[a,d,s]of o.spots||[[2.45,.86,8],[2.85,.84,5],[3.6,.85,7],[4.35,.83,9],[4.75,.86,5],[5.35,.86,7],[.3,.87,8],[.62,.84,4],[1.05,.88,7],[1.85,.88,9],[2.15,.86,4],[5.95,.86,5]]){const x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;p.ell(x+1,y+1,s,s*.62,r[1]);p.ell(x,y,s,s*.6,spot[2]);p.ell(x-1,y-1,s*.72,s*.36,spot[3]);p.set(x-s*.4,y-s*.25,spot[4]);p.set(x-s*.4+1,y-s*.25,spot[4]);}
    for(let i=0;i<9;i++){const a=.25+i/9*2.7,x=cx+Math.cos(a)*(rx-4),y=cy+Math.sin(a)*ry+rim+4+(i%3)*2;p.set(x,y,'#e8fff4');p.set(x,y+1,g[4]);}
  }});
  /** Rope bridges. Walk along them: `len` tiles, two wide. The near rope is a separate piece so it can pass in front of your legs. */
  const plank=(p,x,y,w,h,vert,i)=>{const r=ramp(['#b08458','#a4784e','#ba9062'][i%3]);p.rect(x,y,w,h,r[2]);if(vert){p.rect(x,y,w,1,r[4]);p.rect(x,y+h-1,w,1,r[0]);}else{p.rect(x,y,1,h,r[4]);p.rect(x+w-1,y,1,h,r[0]);}if(hash2(i,3)<.4)p.rect(x+(vert?3+i%9:1),y+(vert?1:4+i%11),vert?6:w-2,vert?1:1,r[1]);p.set(x+1,y+1,r[4]);};
  const cable=(p,x0,x1,y,sag,c=ramp('#d8b888'))=>{for(let x=x0;x<=x1;x++){const t=(x-x0)/(x1-x0),yy=Math.round(y+Math.sin(t*Math.PI)*sag);p.set(x,yy-1,'#4a3048');p.set(x,yy,((x>>1)&1)?c[3]:c[2]);p.set(x,yy+1,c[1]);p.set(x,yy+2,'#4a3048');}};
  const post=(p,x,y,h)=>{const r=ramp('#8c6048');p.rect(x-1,y-h-1,5,h+2,'#33203a');p.rect(x,y-h,3,h,r[2]);p.rect(x,y-h,1,h,r[3]);p.rect(x,y-h,3,1,r[4]);p.rect(x,y-h+3,3,2,'#d8b888');};
  defObj('ch03_bridge',{w:3,h:2,flat:true,solid:false,size:o=>[(o.w||3)*16+8,50],art(p,o){const W=(o.w||3)*16,sag=Math.min(4,W/24);
    for(let i=0;i*6<W;i++){const x=4+i*6,t=(i*6+3)/W,s=Math.round(Math.sin(t*Math.PI)*sag);p.rect(x,17+s+30,5,1,'#1c143c66');plank(p,x,15+s,5,31,false,i);}
    cable(p,4,W+3,16,sag);for(let i=1;i*12<W;i++){const t=i*12/W,s=Math.round(Math.sin(t*Math.PI)*sag);p.rect(4+i*12,6+Math.round(Math.sin(t*Math.PI)*6),1,10+s-Math.round(Math.sin(t*Math.PI)*6),'#b89870');}
    cable(p,4,W+3,5,6);post(p,2,18,16);post(p,W+3,18,16);}});
  defObj('ch03_rail',{w:3,h:1,solid:false,size:o=>[(o.w||3)*16+8,24],art(p,o){const W=(o.w||3)*16,sag=Math.min(4,W/24);for(let i=1;i*12<W;i++){const t=i*12/W;p.rect(4+i*12,8+Math.round(Math.sin(t*Math.PI)*6),1,12-Math.round(Math.sin(t*Math.PI)*3),'#c8a880');}cable(p,4,W+3,7,6);post(p,2,21,17);post(p,W+3,21,17);}});
  defObj('ch03_bridge_v',{w:2,h:3,flat:true,solid:false,size:o=>[42,(o.h||3)*16+14],art(p,o){const H=(o.h||3)*16;
    for(let i=0;i*6<H+4;i++)plank(p,6,8+i*6,30,5,true,i);
    const c=ramp('#d8b888');for(const x of[4,36]){for(let y=6;y<H+12;y++){p.set(x-1,y,'#4a3048');p.set(x,y,((y>>1)&1)?c[3]:c[2]);p.set(x+1,y,c[1]);p.set(x+2,y,'#4a3048');}for(let y=14;y<H+6;y+=12)p.rect(x===4?6:33,y,3,1,'#b89870');post(p,x-1,13,11);post(p,x-1,H+12,11);}}});
  /** Forest mushrooms: the woods round here. Three shapes, dusky colours, one tile wide at the foot. */
  const shroom=(p,cx,yb,o)=>{const r=ramp(o.c),st=ramp(o.st||'#d8cce0'),gl=ramp(o.g||'#58b8b0'),{rx,ry,h}=o,cy=yb-h;
    p.limb([[cx+(o.bend||0),cy+2],[cx+(o.bend||0)*.4,yb-h*.4],[cx,yb-2]],o.w0||3,o.w1||4.6,st);
    p.ell(cx+(o.bend||0),yb-h*.52,(o.w0||3)+2.4,1.8,st[1]);p.ell(cx+(o.bend||0),yb-h*.52-1,(o.w0||3)+2.4,1.4,st[3]);
    const x=cx+(o.bend||0);p.ell(x,cy+1.5,rx-1,ry*.42+1,gl[1]);for(let i=-rx+2;i<rx-1;i+=2)p.line(x+i*.35,cy-1,x+i,cy+1.5+Math.sqrt(Math.max(0,1-(i/rx)**2))*(ry*.4),gl[i&2?2:3]);
    if(o.cone){p.gpoly([[x-rx,cy+1],[x-rx*.45,cy-ry*.55],[x+rx*.12,cy-ry*1.5],[x+rx*.5,cy-ry*.5],[x+rx,cy+1],[x+rx*.5,cy+3],[x-rx*.5,cy+3]],r,{from:[x-rx*.7,cy-ry],to:[x+rx,cy+2],dither:.6});}
    else{for(let y=Math.floor(cy-ry);y<=cy+2;y++)for(let i=-rx;i<=rx;i++){const q=(i/rx)**2+((y-cy-1)/(ry+1))**2;if(q>1)continue;const nz=Math.sqrt(1-q),v=clamp((-(i/rx)*.5-((y-cy)/ry)*.62+nz*.5)*.62+.34,0,.999);p.set(x+i,y,p._tone(r,v,x+i,y,.35));}}
    p.clip();const sp=ramp(o.sp||'#f0e0ec');for(const[a,b,s]of o.spots||[[-.45,-.55,2.6],[.15,-.8,2],[.5,-.35,2.4],[-.05,-.28,1.8],[-.78,-.12,1.6]]){p.ell(x+a*rx,cy+b*ry,s,s*.78,sp[2]);p.set(x+a*rx-1,cy+b*ry-1,sp[4]);}p.unclip();};
  const DUSK=['#8a5a9c','#4a7c94','#a8586c','#6a62a8'];
  defObj('ch03_tree',{w:1,h:1,variants:6,size:[42,56],art(p,o,v){const c=o.c||DUSK[v%4];
    if(v%3===0)shroom(p,20,53,{c,rx:16,ry:13,h:33,w0:3.4,w1:5});
    else if(v%3===1){shroom(p,31,53,{c:mx(c,'#584878',.35),rx:7,ry:6,h:15,w0:1.6,w1:2.2,spots:[[-.3,-.5,1.2],[.4,-.3,1]]});shroom(p,17,53,{c,rx:12,ry:13,h:32,cone:1,bend:2,w0:2.6,w1:4});}
    else{shroom(p,28,53,{c,rx:12,ry:9,h:21,w0:2.6,w1:3.6});shroom(p,15,53,{c:mx(c,'#7868b0',.3),rx:13,ry:10,h:38,bend:-1,w0:2.6,w1:3.8});}
    p.outline();p.behind=true;p.ell(20,53,14,2.6,'#1c164058');p.behind=false;}});
  /** Mushrooms that listen. They tilt towards you as you go by. (Or towards something in your bag.) */
  const leanArt={};const leanPic=(k,f)=>{const id=k+','+f;return leanArt[id]||(leanArt[id]=pxCanvas(26,30,p=>{const b=f*3.2,c=['#d8688c','#e0a050','#8c74d0'][k%3],hs=[[13,18,8,6],[6,10,4.4,3.4],[20,9,4.2,3.2]];for(const[x,h,rx,ry]of[hs[1],hs[2],hs[0]])shroom(p,x,27,{c,rx,ry,h,bend:b*h/18,w0:rx>6?2:1.1,w1:rx>6?2.8:1.5,g:'#90fff0',spots:rx>6?[[-.4,-.5,1.5],[.35,-.45,1.2],[0,-.85,1]]:[[-.2,-.5,.9]]});p.outline();p.behind=true;p.ell(13,27,10,2,'#1c164058');p.behind=false;}));};
  defObj('ch03_lean',{w:1,h:1,light:{y:-14,r:26,c:'#a0f0e0',a:.55},draw(g,x,y,t,o){const P=World.player||{px:x,py:y},dx=P.px-x,d=Math.hypot(dx,P.py+16-y);const want=d<76?clamp(Math.round(dx/20),-2,2)||(d<30?0:Math.sign(dx)):0;o._f=o._f===undefined?0:o._f+(want-o._f)*.09;g.drawImage(leanPic(o.seed%3,Math.round(o._f)),x-5,y-28);}});
  /** A cap with a spring in it. Squash and boing are done by the script (o.hop counts down). */
  defObj('ch03_bounce',{w:1,h:1,label:'Bounce',light:{y:-8,r:24,c:'#ffb0c0',a:.5},draw(g,x,y,t,o){const im=this._i||(this._i=pxCanvas(26,22,p=>{p.limb([[13,12],[13,18]],5,6,'#f0dcd0');p.ell(13,12,10,3.4,'#b85070');p.ball(13,8,12,7.4,'#f06a88',{dither:.5});p.clip();for(const[a,b,s]of[[6,6,2.4],[13,3,2.2],[19,7,2.6],[12,9,1.8]])p.ell(a,b,s,s*.7,'#fff0e0');p.unclip();p.outline();p.behind=true;p.ell(13,19,10,2,'#1c164058');p.behind=false;}));const q=o.hop>0?(o.hop--,Math.sin(o.hop*.5)*o.hop*.03):Math.sin(t*.07+o.seed)*.03;const w=26*(1+q),h=22*(1-q);g.drawImage(im,x+8-w/2,y+1-h,w,h);}});
  /** The bald circle in the clearing: nothing has grown here for ten years. */
  defObj('ch03_circle',{w:11,h:9,flat:true,solid:false,size:[176,144],art(p){const cx=88,cy=74;for(let y=0;y<144;y++)for(let x=0;x<176;x++){const ex=(x-cx)/84,ey=(y-cy)/66,d=Math.hypot(ex,ey)+(vnoise(x/6,y/6,4)-.5)*.035;if(d>1)continue;const n=vnoise(x/14,y/10,9);let c=d>.94?'#5c5478':d>.88?'#8c84a4':d>.8?'#d8d4e4':n>.6?'#c4bcd0':n<.34?'#aea4bc':'#b8b0c6';const a=Math.atan2(ey,ex);if(d<.8&&d>.1&&Math.abs(((a*9/Math.PI+20)%1)-.5)<.03+.012/d)c=mx(c,'#8c84a4',.7);if(d<.16)c=d<.05?'#f4f0ff':d<.1?'#8c84a4':'#d8d4e4';if(hash2(x>>1,y>>1,3)<.015)c='#8c84a4';if(d>.985&&hash2(x>>1,y>>1,6)<.5)continue;p.set(x,y,c);}
    p.set(88,70,'#fff');for(const[x,y]of[[70,82],[72,80],[103,66],[105,68]])p.rect(x,y,2,1,'#8c84a4');}});
}

// ── village things ──
{
  const mx=(a,b,t)=>mix32(a,b,t),R=c=>ramp(c),shade=(p,x,y,rx,ry=2.4)=>{p.behind=true;p.ell(x,y,rx,ry,'#1c164058');p.behind=false;};
  /** Eighteen people drew their dream. It is always the same drawing. */
  defObj('ch03_drawline',{w:4,h:1,size:[72,34],art(p){for(const x of[3,67]){p.rect(x,4,3,27,R('#8c6048')[2]);p.rect(x,4,1,27,R('#8c6048')[3]);p.ell(x+1,4,2.4,2,'#e8788c');}for(let x=5;x<68;x++)p.set(x,8+Math.round(Math.sin((x-5)/63*Math.PI)*3),'#e8d8b8');
    const C=[['#f8f4e4','#f0c040','#5868a8'],['#f0e8f4','#f0d860','#58405c'],['#e8f4ec','#f0b838','#4c7c78'],['#f8ecd8','#f8d048','#8c4c5c'],['#f4f0ec','#f0c848','#48487c']];
    for(let i=0;i<5;i++){const x=8+i*12,y=10+Math.round(Math.sin((i+.7)/5*Math.PI)*3)+(i&1);p.rect(x,y,10,13,C[i][0]);p.rect(x+9,y+1,1,12,'#c8bcc8');p.rect(x,y+12,10,1,'#c8bcc8');p.rect(x+1,y+7,8,4,C[i][2]);p.ell(x+4.5,y+7,3.2,2.2,C[i][1]);p.ell(x+4.5,y+7,1.6,1,'#fffce0');p.rect(x+4,y-1,2,2,'#c06848');if(i===3){p.set(x+4,y+5,'#e03830');p.set(x+5,y+5,'#e03830');p.set(x+4,y+6,'#483040');}else{p.set(x+3,y+5,'#584858');p.set(x+6,y+5,'#584858');}}
    p.outline();shade(p,4,32,4,1.6);shade(p,68,32,4,1.6);}});
  /** Lamp of the village: a firefly lives in it. Unlit until its firefly comes home. */
  const lampArt=(p,on)=>{const w=R('#9c7058');p.limb([[9,33],[8,22],[9,12]],1.6,2.2,w);p.limb([[9,14],[13,9],[17,9]],1,1.3,w);p.line(17,9,17,12,'#58406c');const g=on?R('#ffd860'):R('#7c7898');p.ball(17,18,5.4,6,g,{amb:on?.35:0});if(on){p.ell(17,18,2.6,3,'#fffbd8');}p.rect(14,12,7,2,'#58406c');p.rect(15,24,5,2,'#58406c');p.set(14,16,'#fff');p.set(14,17,'#fff');p.ball(7,31,4,2.4,R('#58b8a8'));p.outline();shade(p,9,33,6);};
  defObj('ch03_lamp',{w:1,h:1,size:[26,36],art(p,o){lampArt(p,!!o.on);},label:'Look'});
  defObj('ch03_lamp_on',{w:1,h:1,size:[26,36],light:{x:12,y:-16,r:58,c:'#ffd070',a:.8},art(p){lampArt(p,true);},label:'Look'});
  /** An escaped firefly, minding its own business. */
  defObj('ch03_spark',{w:1,h:1,solid:false,light:{y:-14,r:34,c:'#f0ff90',a:.8,flicker:true},label:'Catch',draw(g,x,y,t,o){const im=BugArt.mini('firefly',Math.sin(t*.01+o.seed)>0?'left':'right',Math.floor(t/12)%2,{}),a=t*.03+o.seed;g.fillStyle='rgba(20,16,50,.2)';g.beginPath();g.ellipse(x+8,y-2,4,1.6,0,0,7);g.fill();g.drawImage(im,Math.round(x+8-im.width/2+Math.sin(a)*4),Math.round(y-im.height-7+Math.cos(a*1.7)*3));}});
  /** A hammock strung between two toadstools. o.puff: somebody is in it, eyes wide open */
  defObj('ch03_hammock',{w:3,h:1,size:[60,36],variants:1,art(p,o){for(const x of[6,53]){p.limb([[x,33],[x,14]],2.6,2.2,'#e0d0dc');p.ball(x,12,7,5.6,R('#5c94b0'),{dither:.35});p.clip();p.ell(x-2,9,1.6,1.2,'#f0e8f0');p.ell(x+3,12,1.4,1,'#f0e8f0');p.unclip();}
    const r=R('#d87890');for(let x=8;x<=52;x++){const t=(x-8)/44,y=16+Math.sin(t*Math.PI)*11;for(let j=0;j<7;j++)p.set(x,y+j-(t<.1||t>.9?0:2),j===0?r[4]:j<3?((x>>2)&1?r[3]:'#f8e8dc'):j<5?r[2]:r[1]);}
    if(o.puff){p.ball(17,18,4.2,3.8,R('#5880c8'));p.ell(20,20,3,2.6,'#f0c8a0');p.set(20,19,'#282038');p.set(22,19,'#282038');p.rect(19,18,2,1,'#fff');for(let x=24;x<46;x++){const y=20+Math.sin((x-24)/22*Math.PI)*3;p.rect(x,y,1,4,(x>>2)&1?'#b8c8e8':'#88a0d0');}p.rect(45,20,3,3,'#f0c8a0');}
    p.outline();shade(p,6,34,6);shade(p,53,34,6);}});
  /** Your bag, on the floor, being leaned at */
  defObj('ch03_bag',{w:1,h:1,size:[18,18],art(p){const r=R('#d8a040');p.ball(9,11,6,5.4,r,{dither:.4});p.rect(4,7,10,3,r[1]);p.rect(5,7,8,1,r[4]);p.rect(7,10,4,4,'#c84838');p.rect(8,11,2,1,'#f8e8a0');p.curve(6,7,9,1,12,7,'#8c5828');p.outline();shade(p,9,16,6,1.6);}});
  defObj('ch03_cheese',{w:2,h:1,size:[34,30],art(p,o){const w=R('#a87848');p.rect(3,20,28,4,w[2]);p.rect(3,20,28,1,w[4]);p.rect(5,24,3,5,w[1]);p.rect(26,24,3,5,w[1]);const r=R('#f0c048');for(let y=0;y<9;y++)for(let x=-11;x<=11;x++){const q=(x/11.4)**2;if(q<=1)p.set(17+x,11+y+Math.sqrt(1-q)*3.4,y===0?r[3]:x>5?r[1]:r[2]);}p.ell(17,10,11,4.2,r[3]);p.ell(15,9,7,2,r[4]);p.ell(12,16,1.6,1.4,r[0]);p.ell(20,18,1.4,1.2,r[0]);p.ell(23,15,1,1,r[0]);p.set(14,14,'#482830');p.set(19,14,'#482830');p.line(15,17,18,17,'#482830');if(o.cut){p.poly([[17,10],[28,8],[28,15],[19,15]],'#00000000');}p.rect(8,4,1,5,'#a87848');p.rect(5,2,8,4,'#f8f4e4');p.rect(6,3,5,1,'#8c6c60');p.outline();}});
  /** Le Sty: one table, for one. */
  defObj('ch03_table',{w:3,h:2,size:[56,46],light:[{x:8,y:-34,r:28,c:'#ffd080',a:.8},{x:40,y:-34,r:28,c:'#ffd080',a:.8}],art(p,o){const c=R('#f4ece8');p.ell(28,25,25,9,c[2]);for(let x=3;x<=53;x++){const k=Math.sqrt(Math.max(0,1-((x-28)/25.4)**2)),y=25+k*9,h=11+Math.sin(x*.7)*1.6;for(let j=0;j<h;j++)p.set(x,y+j,Math.sin(x*.7)>.3?c[1]:mx(c[2],c[1],.3));}p.ell(28,23,25,9,c[3]);p.ell(26,22,20,6,c[4]);
    for(const x of[12,44]){p.rect(x-1,9,3,12,R('#d8a838')[2]);p.rect(x-3,20,7,2,R('#d8a838')[1]);p.rect(x-1,4,3,6,'#fff8e8');p.rect(x,1,1,3,'#f8b030');p.set(x,2,'#fff8c0');}
    if(o.plate){p.ell(28,24,10,3.6,'#b8a8c0');p.ell(28,23,10,3.6,'#ffffff');p.ell(28,23,7,2.2,'#e8e0f0');p.ball(28,19,5,4,R('#f0c048'));}else{const s=R('#b8c4d4');p.ell(28,25,11,3.6,s[0]);p.ball(28,20,9.6,8,s,{spec:true});p.rect(27,10,3,3,s[3]);p.poly([[17,20],[39,20],[39,28],[17,28]].map(([x,y])=>[x,y+30]),s[1]);p.ell(28,25,11,2,s[1]);}
    p.outline();shade(p,28,43,24,2.6);}});
  defObj('ch03_chaise',{w:3,h:1,size:[52,32],art(p){const r=R('#9c3c68'),g=R('#d8a838');p.ball(9,13,7,10,r,{dither:.4});p.rect(6,14,40,9,r[2]);p.rect(6,14,40,2,r[4]);p.rect(6,20,40,3,r[1]);for(const x of[13,20,27,34,41])p.set(x,17,g[4]);p.ball(45,17,4.4,6,r,{dither:.4});p.rect(5,23,41,2,g[2]);p.rect(5,23,41,1,g[4]);for(const x of[7,42]){p.rect(x,25,3,4,g[1]);}p.outline();shade(p,26,29,22);}});
  /** Le Sty's walls: velvet, with gold cord */
  defObj('ch03_drape',{w:2,h:1,solid:false,size:[34,42],variants:1,art(p){const r=R('#8c2c58');for(let x=0;x<34;x++){const w=Math.sin(x*.75)*.5+.5;for(let y=4;y<40+w*2;y++)p.set(x,y,w>.75?r[3]:w>.4?r[2]:w>.15?r[1]:r[0]);}p.rect(0,2,34,3,'#d8a838');p.rect(0,2,34,1,'#f8e088');for(let x=2;x<34;x+=5){p.rect(x,5,1,3,'#f0c858');p.set(x,8,'#d8a838');}}});
  /** Iris's wall: a number for every day. They go down. */
  defObj('ch03_tally',{w:4,h:1,solid:false,size:[66,28],art(p){p.rect(1,1,64,24,'#33283c');p.rect(2,2,62,22,'#4c5c58');p.rect(2,2,62,1,'#66786c');const F={0:'757',1:'262',2:'653',3:'636',4:'571',5:'646',6:'475',7:'711',8:'777',9:'751'};const D=(x,y,s,c)=>{for(const ch of s){F[ch]&&[...F[ch]].forEach((n,j)=>{for(let b=0;b<3;b++)if((+n>>(2-b))&1)p.set(x+b,y+j,c);});x+=4;}};let n=3653;for(let j=0;j<4;j++)for(let i=0;i<4;i++){const c=j===3&&i===3?'#f8d048':'#c8d4c8';D(5+i*15,4+j*4,String(n),c);if(!(j===3&&i===3))p.line(5+i*15,5+j*4,19+i*15,5+j*4,'#8ca49888');n-=j<2?1:j===2?9:131;}p.ring(57,18,9,4,'#e86858',1);p.outline();}});
  /** Witches' butter: a real fungus, and exactly as described */
  defObj('ch03_butter',{w:3,h:1,size:[54,28],light:{y:-12,r:30,c:'#ffc060',a:.6},variants:1,art(p,o){const r=R('#7c5a4c');p.limb([[5,18],[48,18]],7,7.4,r);p.ell(6,18,5.4,6.6,'#c8a07c');p.ring(6,18,4,5,'#a07858',1);p.ring(6,18,2,2.6,'#a07858',1);p.clip();for(let i=0;i<7;i++)p.line(14+i*5,13+i%3*3,19+i*5,13+i%3*3,r[1]);for(let i=0;i<9;i++)p.ell(12+i*4.4,11+(i%2),2.6,1.6,'#6c9c74');p.unclip();if(!o.bare){const b=R('#f8a830');for(const[x,y,s]of[[24,10,5],[30,9,5.4],[36,11,4.6],[27,14,4],[33,14,4.4],[21,13,3.4]])p.ball(x,y,s,s*.8,b,{dither:.35,spec:true});for(const[x,y]of[[25,11],[31,10],[36,12],[29,14]])p.curve(x-2,y,x,y+2,x+2,y,b[1]);}p.outline();shade(p,27,26,23);}});
  /** Cans of Quiet. 100% nothing. */
  defObj('ch03_cans',{w:2,h:1,size:[34,34],art(p){const can=(x,y)=>{const r=R('#a8b0b8');p.rect(x,y,8,10,r[2]);p.rect(x,y,2,10,r[3]);p.rect(x+6,y,2,10,r[1]);p.rect(x,y,8,1,r[4]);p.rect(x,y+3,8,4,'#5c6470');p.rect(x+2,y+4,4,1,'#e8ecf0');};for(const[x,y]of[[2,22],[12,22],[22,22],[7,12],[17,12],[12,2]])can(x,y);p.outline();shade(p,17,32,15,1.6);}});
  /** The lid of a jam jar, with holes punched in it. Lying in the middle of nothing. */
  defObj('ch03_lid',{w:1,h:1,flat:true,solid:false,size:[16,16],art(p){p.ell(8,9,5.4,3.6,'#5c4c5c');p.ell(8,8,5.4,3.6,'#b88868');p.ell(8,8,4,2.6,'#d0a078');for(const[x,y]of[[6,7],[9,7],[8,9],[10,9],[6,9]])p.set(x,y,'#3c2c40');p.set(5,6,'#fff0d8');}});
  /** Dug-out hollow with a spore-bather's head sticking out */
  defObj('ch03_mound',{w:1,h:1,flat:true,solid:false,size:[30,18],art(p){const r=R('#6d5468');p.ell(15,10,13,6.4,r[1]);p.ell(15,9,12,5.6,r[2]);p.ell(15,10,8,3.4,r[0]);for(let i=0;i<9;i++)p.ell(15+Math.cos(i*.7)*12,9+Math.sin(i*.7)*5.6,2,1.4,i&1?r[3]:r[2]);}});
  /** Paper lanterns for the night in the clearing are just lights; this is a picnic nobody planned */
  defObj('ch03_snacks',{w:2,h:1,flat:true,solid:false,size:[36,24],art(p){for(let y=0;y<18;y++)for(let x=0;x<32;x++)p.set(2+x+(y>>2),3+y,((x>>2)+(y>>2))&1?'#e87888':'#fff4ec');p.ball(12,10,4,3,R('#f0c048'));p.ball(21,9,3,2.6,R('#d88858'));p.ball(26,13,3,2.4,R('#e8d0a0'));p.rect(14,14,6,3,'#8cb0d8');p.outline();}});
  /** Inside the mushrooms everything is made of mushroom */
  THEMES.ch03_in={ground:['wood','#cfa58c'],tall:'#58a868',path:'#c89c80',sand:'#e0ccb0',mud:'#8c6474',moss:'#80a078',water:'#6a62c0',cliff:['#e8d8d4','#a07c94'],pave:'#d8c8c8',road:'#a090a0',planks:'#b88468',floor:'#cda288',floor2:'#dcc8d0',rug:'#7c5ca4',metal:'#a8a0b0',myc:'#ece4f0',goo:'#60d060',wall:['#e6d2d2','#7c5c80'],wallstyle:'shroom',floorstyle:'wood',flower:['#f0a0e0'],scatter:0};
  THEMES.ch03_sty={...THEMES.ch03_in,floor:'#8c3c54',floor2:'#e8dcd4',rug:'#c89838',wall:['#5c2444','#3c1830'],ground:['wood','#8c3c54']};delete THEMES.ch03_sty._r;
}

// ══ SPOREHAM ══════════════════════════════════════════════════
// Nine giant caps in a ring over the Hollow, tied together with rope. From above, the village is a fairy ring.
const SPORE_CAPS=[
  // cx,cy,rx,ry in tiles, colour, spots
  {id:'oyster',x:15,y:9,rx:6,ry:5,c:'#a8c4c0',stem:90,s:1},{id:'lab',x:32,y:9,rx:8.5,ry:6,c:'#b8a0dc',stem:90,s:2},{id:'look',x:48,y:11,rx:5,ry:4,c:'#dcbc8c',stem:110,s:3},
  {id:'house',x:9,y:22,rx:6.5,ry:5.5,c:'#dcb0a4',stem:90,s:4},{id:'green',x:28,y:25,rx:8.5,ry:6.5,c:'#d8c4a0',moss:'#6c9c74',stem:100,s:5,spots:[]},{id:'step',x:46,y:25,rx:5.5,ry:4.5,c:'#c4b0dc',stem:90,s:6},
  {id:'pig',x:10,y:36,rx:6.5,ry:5.5,c:'#e0a8b8',stem:120,s:7},{id:'shop',x:42,y:36,rx:6.5,ry:5,c:'#98c8bc',stem:120,s:8},{id:'inn',x:26,y:41,rx:8,ry:5.5,c:'#d8a0ac',stem:90,s:9},
];
const SPORE_ROPES=[ // x,y,len, and v for the ones that go north to south
  [36,24,6],[51,24,7],[15,23,6],[40,10,4],[20,9,5],[33,38,4],[15,38,5],
  [30,14,6,1],[31,30,8,1],[47,14,8,1],[44,28,5,1],[13,25,8,1],[12,12,7,1],
];
const spOpen=new Set();
for(const c of SPORE_CAPS)for(let y=0;y<50;y++)for(let x=0;x<58;x++)if(((x+.5-c.x)/(c.rx-.35))**2+((y+.5-c.y)/(c.ry-.3))**2<=1)spOpen.add(x+','+y);
for(const[x,y,n,v]of SPORE_ROPES)for(let i=0;i<n;i++)for(let j=0;j<2;j++)spOpen.add(v?(x+j)+','+(y+i):(x+i)+','+(y+j));
const spGround=[...SPORE_CAPS.map(c=>{const W=c.rx*32+12,H=c.ry*32+28+c.stem,w=2,h=1;return['ch03_cap',Math.round(c.x-1),0,{rx:c.rx*16,ry:c.ry*16,c:c.c,moss:c.moss,stem:c.stem,s:c.s,spots:c.spots,w:2,h:Math.round((c.y*16-c.ry*16-4+H)/16)}];}),
  ...SPORE_ROPES.map(([x,y,n,v])=>v?['ch03_bridge_v',x,y,{w:2,h:n}]:['ch03_bridge',x,y,{w:n}])];
let _spBack=null;
/** Far below: the Hollow, seen from the height of a church. */
function sporeBackdrop(g,cx,cy,t){
  if(!_spBack){_spBack=pxCanvas(320,320,p=>{
      for(let y=0;y<320;y++)for(let x=0;x<320;x++){const a=Math.sin(x/320*Math.PI*2)*.5+Math.sin(y/320*Math.PI*2+1)*.5,n=vnoise(x/20,y/16,3)*.4+a*.3;p.set(x,y,n>.32?'#3a2f68':n>.12?'#332a5e':n>-.1?'#2d2554':'#282048');}
      const list=[];for(let i=0;i<120;i++)list.push([hash2(i,1,5)*320,hash2(2,i,5)*320,3+hash2(i,i,8)*13,i]);list.sort((a,b)=>a[2]-b[2]);
      for(const[x,y,r,i]of list){const c=mix32(['#5c4890','#3c6080','#744c84','#4c4c94'][i%4],'#2d2554',.5-r/40);for(const ox of[-320,0,320])for(const oy of[-320,0,320]){const X0=x+ox,Y0=y+oy;if(X0<-30||X0>350||Y0<-30||Y0>350)continue;p.ell(X0,Y0+r*.34,r,r*.62,'#1e183c');p.ell(X0,Y0,r,r*.62,c);p.ell(X0-r*.15,Y0-r*.14,r*.7,r*.36,mix32(c,'#c8b0e8',.14));if(r>8){for(let k=0;k<4;k++)p.ell(X0+Math.cos(k*1.7+i)*r*.55,Y0+Math.sin(k*1.7+i)*r*.3,1.3,.9,mix32(c,'#ffffff',.34));}if(i%5===0){p.set(X0+r,Y0+2,'#90f0d8');p.set(X0-r+1,Y0+3,'#90f0d8');}}}
      for(let i=0;i<60;i++){const x=hash2(i,40)*320|0,y=hash2(41,i)*320|0;p.set(x,y,i%3?'#f8d890':'#90f0d8');}
    });}
  const s=320,ox=-((cx*.45)%s+s)%s,oy=-((cy*.45)%s+s)%s;for(let y=oy-s;y<VH;y+=s)for(let x=ox-s;x<VW;x+=s)if(x>-s&&y>-s)g.drawImage(_spBack,Math.round(x),Math.round(y));
  for(let i=0;i<5;i++){g.globalAlpha=.1;g.fillStyle=i%2?'#b8a0f0':'#80c8d8';const w=150+i*20,x=((t*.12*(1+i*.25)+i*113-cx*.65)%(VW+w*2)+VW+w*2)%(VW+w*2)-w,y=((i*71-cy*.65)%(VH+80)+VH+80)%(VH+80)-40;g.beginPath();g.ellipse(x,y,w,20+i*3,0,0,7);g.fill();}g.globalAlpha=1;}
defMap('sporeham',{
  name:'SPOREHAM',theme:'spore',music:'sporeham',bg:'hollow',weather:'spores',light:'#b8a0cc',start:[46,25],startDir:'left',fastTravel:[45,26],
  gates:{east:[55,24],lab:[33,8],inn:[23,40],pig:[7,35],shop:[39,35],oyster:[15,7],button:[6,21]},
  backdrop:sporeBackdrop,
  rows:Array(50).fill(' '.repeat(58)),
  objects:[...spGround,
    ['shroom_house_tall',31,5,{v:0}],['mushroom_telephone',26,8,{}],
    ['shroom_house_tall',13,4,{v:1}],['shroom_house',4,17,{v:0}],['pigsty',5,32,{}],['shroom_shop',37,32,{}],['shroom_inn',20,36,{}],
    ['spore_well',27,24,{}],
    ...SPORE_ROPES.filter(r=>!r[3]).map(([x,y,n])=>['ch03_rail',x,y+1,{w:n}]),
  ],
  npcs:[],
  exits:[],
});
MAPS.sporeham.open=spOpen;
