'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 11 · THE HEART
// Down through the roots, past what everybody remembers, to the one who has
// been minding you. Then you play the night it happened. Then somebody who has
// walked past ten years of their own voice says hello.
// Paid off here: J + ? + K · the lid with fork holes · the jar label "-ING" ·
// "Hi. It's me." · "They dig all right" · the thing that hums back in the well ·
// "Technically." · four o'clock · the cicada.
// Planted here: the doctor's wish · the star with a window in it, and the window is
// open · eight bugs who came to watch · "those aren't badges".
// ─────────────────────────────────────────────────────────────
Object.assign(CAST,{
  jkid:{name:'JESSE, AGE 9',sprite:'jesse_kid',v:1.5},wmargo:{name:'WARDEN MARGO',sprite:'margo',v:1},
  surveyor:{name:'LONE SURVEYOR',sprite:'bug:weaver',v:1.5},knocker:{name:'DEATHWATCH BEETLE',sprite:'bug:watchbeetle',v:.7},gladys:{name:'ANOTHER BEETLE',sprite:'bug:watchbeetle',v:1.3},
  e_pip:{name:'PIP, REMEMBERING',sprite:'pip',v:1.6},e_deet:{name:'DEET, REMEMBERING',sprite:'deet',v:.8},e_nella:{name:'NELLA, REMEMBERING',sprite:'nella',v:1.3},e_rey:{name:'EL REY, REMEMBERING',sprite:'elrey',v:.6},
  e_you:{name:'YOU, NINE FEET TALL',sprite:'player',v:.4},e_sal:{name:'SAL, REMEMBERING',sprite:'sal',v:.85},stone11:{name:'THE STONE',sprite:null,v:.6},frog11:{name:'FROG',sprite:'frog',v:.4},well11:{name:'SOMEBODY UP THERE',sprite:null,v:1.6},fly11:{name:'A FLY',sprite:'bug:housefly',v:1.8},
});

// ══ TOOLS OF THIS CHAPTER ═════════════════════════════════════
const CH11=(()=>{
  const S={steps:[],floats:[],beam:0,lit:{},ring:0};
  const testing=()=>typeof Test!=='undefined'&&Test.on;

  // ── the five notes of the Hum, one at a time, on a glass bell ──
  ['F5','C6','D6','A5','G5'].forEach((n,i)=>defJingle('ch11_n'+i,{bpm:96,key:'F',vol:1.1,tracks:{a:{inst:'glass',vol:.5,verb:.5},b:{inst:'hum',vol:.34,verb:.5}},A:{bars:1,ch:'F',a:n+':6 . .',b:n.replace(/\d/,d=>d-1)+':6 . .'},form:['A']},{}));
  S.note=(i,v=1)=>Sfx('ch11_n'+i,{v});
  /** All five, one after the other. each(i) runs with every note. */
  S.tune=async(s,n=5,each,gap=26)=>{for(let i=0;i<n;i++){S.note(i);if(each)each(i);await s.wait(gap);}};

  // ── words that hang in the air while you walk on ──
  S.say=(x,y,text,o={})=>{S.floats=S.floats.filter(f=>f.text!==text);S.floats.push(Object.assign({x,y,text,lines:wrap(text,o.w||210,20),t:0,life:o.life||230,c:'#fff8e0'},o));};
  S.drawFloats=()=>{for(const f of S.floats){const k=clamp(f.t/14,0,1)*clamp((f.life-f.t)/40,0,1),rise=ease.out(clamp(f.t/40,0,1))*5;X.save();X.globalAlpha=k;f.lines.forEach((l,i)=>{const y=f.y-rise-(f.lines.length-1-i)*11;for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1],[-1,1]])T(l,f.x+a*.5,y+b*.5,10,'#20143c','center');T(l,f.x,y,10,f.c,'center');});X.restore();}};
  S.wide=f=>{const n=Math.max(0,Math.round(String(f.text||f.s||f.lines||'').length/18));return n>1?[-56,0,56]:n?[-30,30]:[0];};
  S.floatLight=glow=>{for(const f of S.floats)for(const d of(S.wide(f)))glow(f.x+d,f.y-4,50,'#fff4d8',.95*clamp(f.t/14,0,1)*clamp((f.life-f.t)/40,0,1));};
  S.echoLight=glow=>{for(const e of World.ents)if(typeof e.sprite==='string'&&e.sprite.startsWith('echo:')){const b=e.sprite==='echo:you';glow(e.px+8,e.py-(b?22:4),b?130:86,'#d8fff8',1);}};
  S.tick=()=>{for(const f of S.floats)f.t++;S.floats=S.floats.filter(f=>f.t<f.life);for(const q of S.steps)q.t++;S.steps=S.steps.filter(q=>q.t<260);};
  /** The mycelium lights up where you tread. */
  S.tread=(x,y)=>{S.steps=S.steps.filter(q=>q.x!==x||q.y!==y);S.steps.push({x,y,t:0});if(S.steps.length>24)S.steps.shift();};
  S.stepLight=(glow,c='#6cf0d8')=>{for(const q of S.steps){const a=clamp(1-q.t/260,0,1);glow(q.x*16+8,q.y*16+9,30,c,a*.75);}};
  S.stepDraw=(g,c='#b8fff0')=>{for(const q of S.steps){const a=clamp(1-q.t/170,0,1);if(a<=0)continue;g.globalAlpha=a*.8;g.fillStyle=c;const r=q.t*.12;for(let i=0;i<7;i++){const an=hash2(q.x+i,q.y,7)*6.3,d=2+hash2(i,q.x+q.y)*5+r*.5;g.fillRect(Math.round((q.x*16+8+Math.cos(an)*d)*2)/2,Math.round((q.y*16+9+Math.sin(an)*d*.7)*2)/2,1,1);}}g.globalAlpha=1;};

  // ── what is behind the edge of everything: her, going on for ever ──
  const webTile=(seed,n,c0,c1,w)=>{const W=256,c=makeCanvas(W,W),g=c.getContext('2d'),r=seeded(seed);for(let k=0;k<n;k++){let x=r()*W,y=r()*W,a=r()*6.28;const L=60+r()*150,len=[];for(let i=0;i<L;i++){a+=(r()-.5)*.5;x+=Math.cos(a)*1.4;y+=Math.sin(a)*1.1;len.push([x,y]);}
      len.forEach(([x,y],i)=>{const e=1-Math.abs(i/L*2-1);g.fillStyle=i%23===0?c1:c0;const z=Math.max(1,Math.round(w*e));for(const ox of[-W,0,W])for(const oy of[-W,0,W])g.fillRect(Math.round(x)+ox,Math.round(y)+oy,z,z);});
      const[ex,ey]=len[len.length>>1];g.fillStyle=c1;for(const ox of[-W,0,W])for(const oy of[-W,0,W]){g.fillRect(Math.round(ex)-1+ox,Math.round(ey)+oy,3,1);g.fillRect(Math.round(ex)+ox,Math.round(ey)-1+oy,1,3);}}return c;};
  const seeded=n=>{let s=n*7919+13;return()=>(s=(s*16807)%2147483647)/2147483647;};
  let far,mid,near;const wrapDraw=(g,im,ox,oy)=>{const W=256;ox=((ox%W)+W)%W;oy=((oy%W)+W)%W;for(let y=-oy;y<216;y+=W)for(let x=-ox;x<240;x+=W)g.drawImage(im,Math.round(x*2)/2,Math.round(y*2)/2);};
  S.web=pink=>(g,cx,cy,t)=>{if(!far){far=webTile(3,16,'#2c4a86','#5a8cc8',1);mid=webTile(8,12,'#3a7ca0','#90f0e0',2);near=webTile(21,7,'#58b8b8','#e0fff4',2);}
    const q=g.createLinearGradient(0,0,0,216);if(pink){q.addColorStop(0,'#5c3878');q.addColorStop(.5,'#3c2c68');q.addColorStop(1,'#1c1c48');}else{q.addColorStop(0,'#1c2050');q.addColorStop(.6,'#1c2c5c');q.addColorStop(1,'#24204c');}g.fillStyle=q;g.fillRect(0,0,240,216);
    const b=.5+.5*Math.sin(t*.02);g.globalAlpha=.55;wrapDraw(g,far,cx*.25,cy*.25);g.globalAlpha=.5+b*.2;wrapDraw(g,mid,cx*.45,cy*.45);g.globalAlpha=.55+(1-b)*.25;wrapDraw(g,near,cx*.7+40,cy*.7);g.globalAlpha=1;
    for(let i=0;i<26;i++){const u=((t*(.0012+hash2(i,5)*.0012)+hash2(i,1))%1),x=((hash2(i,2)*300-cx*.6+Math.sin(t*.01+i)*8)%260+260)%260-10,y=226-u*240;g.fillStyle=i%4?'#90f0e0':pink?'#ffc0e0':'#ffe8a8';g.globalAlpha=Math.sin(u*Math.PI)*.8;const z=i%5===0?2:1;g.fillRect(Math.round(x),Math.round(((y-cy*.6)%230+230)%230),z,z);}g.globalAlpha=1;};

  // ── edges: wherever the ground stops, steps become slopes and the underside hangs with roots ──
  const FACE={myc:['#d8fff4','#3c7484','#244c68','#1c2c50'],dirt:['#7c6c9c','#40345c','#2c2446','#1c1a38'],moss:['#7cd0b0','#2c6460','#204858','#1c2c48'],planks:['#a88cac','#4c3854','#342848','#1c1c38'],pave:['#a0a4bc','#4c5068','#343850','#1c2038'],tall:['#7cd0b0','#2c6460','#204858','#1c2c48'],flower:['#7c6c9c','#40345c','#2c2446','#1c1a38']};
  S.rim=m=>{if(m._rim)return m._rim;const W=m.w*16,H=m.h*16,K=(x,y)=>x<0||y<0||x>=m.w||y>=m.h?'cliff':KN[m.kind[y*m.w+x]],air=(x,y)=>K(x,y)==='void',c=makeCanvas(W,H),g=c.getContext('2d'),mask=new Uint8Array(W*H),src=(x,y)=>{const i=Math.floor(x/Terrain.CT),j=Math.floor(y/Terrain.CT);return[Terrain.chunk(m,i,j).c,(x-i*Terrain.CT)*16,(y-j*Terrain.CT)*16];};
    const own=new Int16Array(m.w*m.h).fill(-1);
    for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){if(!air(x,y)){for(let j=0;j<16;j++)mask.fill(1,(y*16+j)*W+x*16,(y*16+j)*W+x*16+16);continue;}
      for(const[dx,dy]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const a=K(x+dx,y),b=K(x,y+dy);if(a==='void'||b==='void'||a==='cliff'||b==='cliff'||a==='planks'!==(b==='planks')||!air(x-dx,y)||!air(x,y-dy))continue;const[im,sx,sy]=src(x,y+dy);
        g.save();g.beginPath();for(let j=0;j<16;j++){const n=clamp(16-j-1+Math.round((vnoise((x*16+j)/5,(y*16)/5,3)-.5)*5),0,16),yy=dy<0?y*16+j:y*16+15-j,x0=dx<0?x*16:x*16+16-n;if(n>0){g.rect(x0,yy,n,1);mask.fill(1,yy*W+x0,yy*W+x0+n);}}g.clip();g.drawImage(im,sx,sy,16,16,x*16,y*16,16,16);g.restore();own[y*m.w+x]=KN.indexOf(b);}}
    const kindOf=(px,py)=>{const x=px>>4,y=py>>4,o=own[y*m.w+x];return o>=0?KN[o]:K(x,y);},id=g.getImageData(0,0,W,H),D=new Uint32Array(id.data.buffer),hex=q=>{const n=parseInt(q.slice(1),16);return(255<<24|(n&255)<<16|(n>>8&255)<<8|n>>16)>>>0;},cache={};const col=(k,i)=>cache[k+i]||(cache[k+i]=hex((FACE[k]||FACE.dirt)[i]));
    for(let x=0;x<W;x++)for(let y=1;y<H;y++){const i=y*W+x;if(mask[i])continue;if(mask[i-W]){const k=kindOf(x,y-1);if(k!=='cliff'&&k!=='void'){const L=7+Math.floor(vnoise(x/6,y/40,9)*7),root=hash2(x,y>>4,5)<.1?6+Math.floor(hash2(x,y,6)*20):0;if(mask[i-W-1]&&mask[i-W+1])D[i-W]=col(k,1);for(let d=0;d<L+root;d++){const q=i+d*W;if(q>=D.length||mask[q])break;D[q]=d<2?col(k,1):d<L-3?col(k,(x+d&1)&&d>3?2:1):d<L?col(k,2):d===L+root-1&&k!=='pave'?hex('#a0ffe8'):col(k,3);}}}
      if(x&&mask[i-1]&&kindOf(x-1,y)!=='cliff'&&!D[i])D[i]=col(kindOf(x-1,y),2);if(x<W-1&&mask[i+1]&&kindOf(x+1,y)!=='cliff'&&!D[i])D[i]=col(kindOf(x+1,y),1);if(y<H-1&&mask[i+W]&&kindOf(x,y+1)!=='cliff'&&!D[i])D[i]=col(kindOf(x,y+1),1);}
    g.putImageData(id,0,0);return m._rim=c;};
  /** Light, pouring over an edge into the dark. */
  S.falls=(g,L,t)=>{for(const[x,y,w,h,c]of L){const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,c+'d0');q.addColorStop(.5,c+'60');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(x-w/2,y,w,h);g.fillStyle=c+'38';g.fillRect(x-w/2-2,y,w+4,h*.6);for(let i=0;i<w*1.6;i++){const u=((t*(.006+hash2(i,x)*.006)+hash2(x,i))%1);g.globalAlpha=(1-u)*.95;g.fillStyle=i%3?'#ffffff':c;g.fillRect(Math.round(x-w/2+hash2(i,3)*w),Math.round(y+u*h),1,3+Math.round(u*5));}g.globalAlpha=1;}};

  // ── echoes: people as somebody remembers them, made of light ──
  const base=Chars.draw,tmp=makeCanvas(64,80),tg=tmp.getContext('2d'),halo=makeCanvas(64,80),hg=halo.getContext('2d');
  Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){
    if(typeof id!=='string'||!id.startsWith('echo:'))return base.call(Chars,g,id,x,y,dir,fr,o);
    const who=id.slice(5),t=o.t||0,big=who==='you',z=big?2.4:1;tg.clearRect(0,0,64,80);tg.globalCompositeOperation='source-over';tg.globalAlpha=1;base.call(Chars,tg,big?'player':who,32,72,dir,fr,o);
    hg.globalCompositeOperation='source-over';hg.clearRect(0,0,64,80);hg.drawImage(tmp,0,0);hg.globalCompositeOperation='source-in';hg.fillStyle='#c8fff4';hg.fillRect(0,0,64,80);
    tg.globalCompositeOperation='source-atop';tg.fillStyle='rgba(150,252,238,.42)';tg.fillRect(0,0,64,80);tg.fillStyle='rgba(255,255,255,.24)';for(let i=0;i<80;i+=4)tg.fillRect(0,(i+(t>>2))%80,64,1);
    g.save();g.globalAlpha=.92+Math.sin(t*.09)*.06;const bob=Math.sin(t*.05)*1.4;g.imageSmoothingEnabled=false;for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1]])g.drawImage(halo,Math.round(x-32*z)+a,Math.round((y-72*z+bob)*2)/2+b,64*z,80*z);g.drawImage(tmp,Math.round(x-32*z),Math.round((y-72*z+bob)*2)/2,64*z,80*z);g.restore();if(o.ent)o.ent.tall=big?44:0;};

  // ── the inside of a wishing well. The bricks shrink as you go up. (They don't.) ──
  let brick;S.well=(g,cx,cy)=>{if(!brick){const W=384,H=1024;brick=pxCanvas(W,H,p=>{const R=[['#2c3450','#3c4868','#4c5c80','#64789c'],['#2c3c50','#3c5068','#50687c','#6c8898'],['#343c48','#4c5868','#687888','#8898a4'],['#403c44','#5c5860','#7c7880','#a09ca0']];
      let y=H;while(y>0){const k=clamp(y/H,0,1),h=Math.round(5+k*k*46),w=Math.round(h*2.1),i=Math.min(3,Math.floor((1-k)*4)),r=R[i],off=(Math.round((H-y)/h)&1)*w/2;y-=h;
        for(let x=-w;x<W+w;x+=w){const X0=Math.round(x+off),v=hash2(X0,y,3);p.rect(X0,y,w,h,r[0]);p.rect(X0+1,y+1,w-2,h-2,mix32(r[1],r[2],v*.8));p.rect(X0+1,y+1,w-2,Math.max(1,h*.1|0),mix32(r[2],r[3],.5+v*.5));p.rect(X0+1,y+1,Math.max(1,h*.08|0),h-2,r[2]);p.rect(X0+w-2,y+2,1,h-3,r[0]);
          if(v>.72&&h>7)for(let j=0;j<h*1.6;j++)p.set(X0+2+hash2(j,X0)*(w-4),y+h-2-hash2(X0,j)*h*.4,hash2(j,y)>.5?'#3c8068':'#58a880');if(h>14&&v<.3){const a=X0+w*.3,b=y+h*.3;p.line(a,b,a+h*.3,b+h*.24,r[0]);p.line(a+h*.3,b+h*.24,a+h*.26,b+h*.5,r[0]);}}}
});}
    g.drawImage(brick,-cx,-cy);for(const[x0,x1]of[[0,90],[384,294]]){const v=g.createLinearGradient(x0-cx,0,x1-cx,0);v.addColorStop(0,'rgba(16,18,44,.92)');v.addColorStop(1,'rgba(16,18,44,0)');g.fillStyle=v;g.fillRect(Math.min(x0,x1)-cx,0,90,216);}const l=g.createLinearGradient(0,-cy,0,-cy+300);l.addColorStop(0,'rgba(255,220,180,.55)');l.addColorStop(1,'rgba(255,220,180,0)');g.fillStyle=l;g.fillRect(0,0,240,216);};

  /** Mother's place in the story: who comes with you, and is he out of the bag? */
  S.kingBug=()=>G.party.find(b=>b.key==='king')||G.box.find(b=>b.key==='king');
  S.testing=testing;return S;
})();

// ══ ART ═══════════════════════════════════════════════════════
{
  const R=ramp,sh=(p,x,y,rx,ry=2.4)=>{p.behind=true;p.ell(x,y,rx,ry,'#140c2858');p.behind=false;};
  // One of the little lights in the gallery. Dark until you come past.
  const capArt=lit=>pxCanvas(20,26,p=>{const c=lit?['#a05020','#e89838','#ffd468','#fff2b8','#ffffff']:['#2c2850','#443f70','#5c5488','#746ca0','#9088b8'];p.limb([[10,23],[9,17],[10,12]],1.6,1.3,lit?R('#f0dcc0'):R('#6c6494'));p.ell(10,12,6.4,2.2,c[1]);p.ell(10,12.4,4.6,1.4,c[lit?4:2]);for(let y=4;y<=11;y++)for(let x=2;x<=18;x++){const u=(x-10)/7.4,v=(y-11.6)/7.8;if(u*u+v*v>1)continue;p.set(x,y,c[clamp(Math.floor((-u*.5-v*.7+.55)*2.6)+1,0,4)]);}p.ell(7.6,7.6,1.4,1,c[4]);p.ell(12.6,9,1.1,.8,c[3]);p.outline();sh(p,10,23,6,1.8);});
  const caps={};defObj('ch11_light',{w:1,h:1,size:[20,26],art(){},label:'Listen',draw(g,x,y,t,o){const on=CH11.lit[o.o.n]||flag('c11_four'),k=on?1:0;const im=caps[k]||(caps[k]=capArt(k)),b=on?Math.sin(t*.06+o.seed)*.6:0;g.drawImage(im,x-2,Math.round((y-24+b)*2)/2);if(on)for(let i=0;i<3;i++){const u=((t*.008+i*.33+o.seed%7*.1)%1);g.globalAlpha=1-u;g.fillStyle='#fff4c0';g.fillRect(Math.round(x+8+Math.sin(u*7+i*2)*5),Math.round(y-14-u*18),1,1);g.globalAlpha=1;}}});
  // The five that sing. o.n: which note · o.c colour
  const singC=[['#3c1c70','#6c3cc0','#a070f0','#d8b8ff','#ffffff'],['#187878','#38b8a8','#78ecd0','#c8fff0','#ffffff'],['#a05020','#e89838','#ffd468','#fff2b8','#ffffff'],['#7c2c70','#c858a8','#ff9cd4','#ffdcf0','#ffffff'],['#1c4c98','#3c88e0','#78c0ff','#d0ecff','#ffffff']],singIm={};
  const singArt=(n,on)=>pxCanvas(34,40,p=>{const c=singC[n],q=i=>on?c[Math.min(4,i+1)]:c[i];p.limb([[17,36],[16,27],[17,18]],3.2,2.6,R('#e8d8d0'));p.ell(17,18,13,4,q(1));for(let i=-11;i<=11;i+=2)p.line(17+i*.4,17,17+i,18+Math.sqrt(Math.max(0,1-(i/13)**2))*3.4,q(3));for(let y=3;y<=17;y++)for(let x=2;x<=32;x++){const u=(x-17)/14.4,v=(y-17.6)/14.6;if(u*u+v*v>1)continue;p.set(x,y,q(clamp(Math.floor((-u*.5-v*.75+Math.sqrt(1-u*u-v*v)*.3+.25)*2.9),0,3)));}for(const[x,y,s]of[[11,9,2.4],[20,6,1.8],[24,12,2.2],[15,14,1.6]])p.ell(x,y,s,s*.7,q(3));p.outline();sh(p,17,36,10);});
  defObj('ch11_sing',{w:1,h:1,size:[34,40],art(){},label:'Touch',draw(g,x,y,t,o){const n=o.o.n,h=CH11.ring&&CH11.ringN===n?CH11.ring/22:0,k=n+(h>0?'on':'');const im=singIm[k]||(singIm[k]=singArt(n,h>0)),w=34*(1+h*.16),H=40*(1-h*.12);g.drawImage(im,Math.round(x+8-w/2),Math.round(y+2-H),w,H);if(h>0){g.globalAlpha=h;g.strokeStyle=singC[n][3];g.lineWidth=1;g.beginPath();g.ellipse(x+8,y-20,(1-h)*34+12,(1-h)*22+8,0,0,7);g.stroke();g.globalAlpha=1;}}});
  // Roots knotted across the way
  defObj('ch11_knot',{w:4,h:1,size:[76,50],frames:4,fps:3,light:{x:32,y:-16,r:44,c:'#c090ff',a:.6},label:'Look',art(p,o,s,f){const B=['#241a3c','#3c2c5c','#5c4680','#8068a4','#a890c4'];for(const L of[[[2,46],[16,30],[34,34],[52,18],[74,22]],[[3,24],[20,18],[38,28],[56,40],[73,44]],[[8,48],[18,38],[22,20],[36,12],[52,30],[70,34]],[[30,48],[40,40],[46,24],[62,14],[70,8]],[[4,36],[24,44],[44,42],[60,28],[72,30]]])p.limb(L,4,2.6,B);p.clip();for(const L of[[[4,40],[20,30],[38,30],[54,18],[72,22]],[[6,24],[22,20],[40,30],[58,42]]])p.path(L,B[4]);p.unclip();p.outline();const u=f*4;for(let i=0;i<14;i++){const x=6+((i*5+u)%66),y=26+Math.sin(x*.16)*9;p.set(x,y,i%3?'#d8b8ff':'#ffffff');p.set(x+1,y,'#a070f0');}sh(p,38,47,34,2.4);}});
  // A cicada's bed: a matchbox drawer, a leaf, a very old pillow
  defObj('ch11_bed',{w:4,h:3,flat:true,solid:false,size:[70,52],art(p){const w=R('#b89068'),q=R('#4c8c6c');p.rect(3,14,64,34,w[1]);p.rect(3,14,64,3,w[3]);p.rect(3,45,64,5,w[0]);p.rect(5,17,60,28,'#58406c');p.rect(5,46,60,3,w[2]);for(let i=0;i<9;i++)p.rect(9+i*6,46,3,2,'#c85048');p.rect(6,18,58,26,'#e8e0f0');p.rect(6,18,58,2,'#fffaff');p.gpoly([[16,20],[62,18],[64,30],[60,43],[20,44],[12,34]],q,{from:[14,18],to:[62,44]});p.curve(14,32,38,28,62,30,q[4]);for(const x of[24,34,44,54])p.line(x,30,x+4,42,q[1]);p.ball(12,26,6,7,R('#f0e4d0'));p.line(9,24,14,22,'#c8b8a8');p.outline();}});
  defObj('ch11_quilt',{w:4,h:1,solid:false,size:[70,30],art(p){const w=R('#b89068'),q=R('#4c8c6c');p.gpoly([[5,8],[18,3],[36,6],[56,2],[65,8],[66,22],[4,22]],q,{from:[6,0],to:[60,26]});for(const[x,c]of[[14,'#d8a848'],[30,'#c86858'],[46,'#7888c8']]){p.rect(x,9,9,9,c);p.rect(x,9,9,1,'#fff0d0');p.set(x+4,13,'#fff0d0');}p.curve(5,8,36,3,65,8,q[4]);p.rect(2,20,66,8,w[1]);p.rect(2,20,66,2,w[3]);p.rect(2,26,66,2,w[0]);for(let i=0;i<9;i++)p.rect(8+i*6,23,3,2,'#c85048');p.outline();}});
  THEMES.ch11_well=Object.assign({},THEMES.root,{pave:'#6c7890',planks:'#7c6058',moss:'#3c7c68'});
  defObj('ch11_shoe',{w:1,h:1,flat:false,solid:false,size:[20,16],label:'Look',art(p){const r=R('#d84038');p.gpoly([[3,6],[8,5],[10,8],[15,9],[17,12],[17,13],[3,13]],r,{from:[4,4],to:[16,14]});p.rect(2,13,16,2,'#f8f0e0');p.rect(2,14,16,1,'#c8b8a0');p.ell(5.5,6,2.6,1.2,'#5c1c28');p.line(9,8,11,6,'#fff8e8');p.line(11,9,13,7,'#fff8e8');p.rect(5,9,3,1,'#ffe070');p.set(6,8,'#ffe070');p.set(6,10,'#ffe070');p.outline();}});
  // Every cave has one. This is the first one there ever was.
  defObj('ch11_slip',{w:1,h:1,size:[26,32],label:'Read',light:{y:-14,r:24,c:'#f0e0c0',a:.6},art(p){const s=R('#a09890');p.gpoly([[3,30],[2,8],[6,3],[19,2],[24,7],[23,30]],s,{from:[2,2],to:[24,30],dither:.5});p.rect(6,7,14,2,s[0]);for(const[y,w]of[[11,12],[14,10],[17,13],[20,7]])p.rect(6,y,w,1,s[1]);p.ring(17,23,3.4,3.4,s[1],1);p.line(5,27,9,24,s[1]);p.outline();sh(p,13,30,11);}});
  // The parcel. Wrong address, right place.
  defObj('ch11_parcel',{w:4,h:3,size:[74,66],label:'Look',light:{x:32,y:-26,r:54,c:'#ffd0a0',a:.7},art(p){const b=R('#a88860'),g=R('#4c9c84');p.gpoly([[6,28],[38,20],[68,28],[36,38]],[b[1],b[2],b[3],b[4],b[4]],{from:[6,20],to:[60,38]});p.poly([[14,28],[38,23],[60,28],[36,34]],'#2c1c3c');p.gpoly([[6,28],[36,38],[36,62],[8,52]],b,{from:[6,28],to:[30,62]});p.gpoly([[68,28],[36,38],[36,62],[66,52]],[b[0],b[0],b[1],b[2],b[2]],{from:[68,28],to:[40,62]});
      p.gpoly([[6,28],[0,16],[28,10],[38,20]],b,{from:[0,10],to:[36,26]});p.gpoly([[68,28],[73,18],[50,9],[38,20]],[b[0],b[1],b[2],b[2],b[3]],{from:[72,10],to:[40,26]});
      p.poly([[12,36],[24,40],[24,49],[12,45]],'#e8dcc0');p.line(14,39,22,42,'#6c5848');p.line(14,42,20,44,'#6c5848');p.poly([[42,42],[52,39],[52,47],[42,50]],'#d05848');p.line(44,45,50,43,'#fff0e0');p.line(6,40,36,50,'#d8c49c');p.line(68,40,36,50,'#8c7450');
      for(const[x,y,s]of[[22,26,4],[34,22,5],[46,26,4],[30,30,3.6],[41,30,3]]){p.ball(x,y,s,s*.8,g);p.set(x-1,y-2,'#c8fff0');}for(const[x,y]of[[8,53],[60,54],[36,62],[18,57]])p.ell(x,y,4,2.4,g[2]);p.outline();sh(p,37,61,34,3);}});
  // One light for each Court. o.c colour, o.i which
  const orb={};defObj('ch11_court',{w:1,h:1,size:[18,34],art(){},label:'Look',draw(g,x,y,t,o){const c=o.o.c,im=orb[c]||(orb[c]=pxCanvas(18,34,p=>{const r=R(c);p.limb([[9,31],[8,24],[9,19]],1.8,1.2,R('#c8b0d0'));for(const[a,b]of[[3,31],[14,31]])p.limb([[9,29],[a,b]],1.2,.7,R('#c8b0d0'));p.ball(9,11,6.4,6.6,[r[1],r[2],r[3],r[4],'#ffffff']);p.ell(7,8.6,2,1.7,'#ffffff');p.outline();sh(p,9,31,6,1.6);}));const b=Math.sin(t*.05+o.o.i)*1;g.drawImage(im,x-1,Math.round((y-32+b)*2)/2);}});
  // Money, thrown down a hole. o.s: 0 big as a table … 3 small as a coin. o.c: 'g' 's' 'b'
  defObj('ch11_coin',{w:1,h:1,size:o=>[[44,44],[28,28],[18,18],[12,12]][o.s||0],label:'Pick up',art(p,o){const s=o.s||0,q=[[44,20],[28,12.6],[18,7.6],[12,4.6]][s],m=q[0]/2,r0=q[1],r=R({g:'#e8b838',s:'#b0bccc',b:'#b8744c'}[o.c||'b']);p.ell(m+1.4,m+1,r0,r0*.92,r[0]);p.ell(m,m,r0,r0*.92,r[2]);if(s<3){p.ring(m,m,r0*.84,r0*.77,r[3],1);p.ell(m-r0*.2,m-r0*.3,r0*.5,r0*.3,r[3]);}if(s<2){const k=r0/20;p.ell(m,m-3*k,5*k,6*k,r[1]);p.poly([[m-9*k,m+11*k],[m-5*k,m+3*k],[m+5*k,m+3*k],[m+9*k,m+11*k]],r[1]);p.line(m-3*k,m-5*k,m+3*k,m-7*k,r[4]);}p.line(m-r0*.6,m-r0*.6,m-r0*.3,m-r0*.76,r[4]);p.outline();p.behind=true;p.ell(m,m+r0*.86,r0,r0*.22,'#140c2850');p.behind=false;}});
  // The same frog. o.s 0..3
  defObj('ch11_frog',{w:1,h:1,size:o=>[[96,76],[50,40],[26,22],[14,12]][o.s||0],frames:3,fps:.9,label:'Talk',art(p,o,seed,f){const z=[4,2,1,.5][o.s||0],W=[96,50,26,14][o.s||0],H=[76,40,22,12][o.s||0],g=R('#6cb048'),m=W/2,b=H-3*Math.max(1,z*.5),E=(x,y,a,c,r)=>p.ball(m+x*z,b-y*z,Math.max(.8,a*z),Math.max(.8,c*z),r);E(-7,2,4,2.6,g);E(7,2,4,2.6,g);E(0,5.4,8.4,5.6,g);p.ell(m,b-3*z,5.4*z,3*z,'#d8e8a0');E(0,10,7,4.2,g);for(const s of[-1,1]){E(s*4.4,14,2.5,2.4,g);if(f===2)p.rect(m+s*4.4*z-1.6*z,b-14*z,3.2*z,Math.max(1,z*.4),g[0]);else{p.ell(m+s*4.4*z,b-14.2*z,1.7*z,1.6*z,'#f8e888');p.ell(m+s*4.4*z,b-14.2*z,Math.max(.6,.9*z),1.3*z,'#182030');if(z>1)p.ell(m+s*4.4*z-.5*z,b-14.8*z,.4*z,.4*z,'#fff');}}p.curve(m-5.4*z,b-9.6*z,m,b-7.6*z,m+5.4*z,b-9.6*z,g[0]);if(z>1){for(const[x,y,a]of[[-4,6,1],[3,8,.8],[5,5,.9]])p.ell(m+x*z,b-y*z,a*z,a*.7*z,g[1]);if(f===1)p.ell(m,b-6.6*z,3*z,1.6*z,'#f0f4c0');}p.outline();sh(p,m,H-2,8.6*z,1.6*z);}});
  // Two bicycles, one bell
  defObj('ch11_bikes',{w:3,h:1,size:[58,38],label:'Look',art(p){const bike=(x,c)=>{const k='#28304c',r=R(c);for(const a of[x,x+19]){p.ring(a,27,7,7,k,1.4);p.set(a,27,'#a8b0c0');for(let i=0;i<5;i++){const n=i*1.256;p.line(a,27,a+Math.cos(n)*6,27+Math.sin(n)*6,'#7880a0');}}p.line(x,27,x+5,17,r[2],2);p.line(x+5,17,x+15,17,r[3],2);p.line(x+15,17,x+9,27,r[2],2);p.line(x+9,27,x+5,17,r[1],2);p.line(x+15,14,x+19,27,r[2],2);p.line(x+15,14,x+13,11,k);p.line(x+11,11,x+16,10,k,2);p.rect(x+2,14,6,2,k);};bike(28,'#2cb0a4');bike(9,'#e05040');p.ell(26,10,1.6,1.4,'#f8d048');p.outline();sh(p,28,35,26,2.4);}});
  // The gap in the fence
  defObj('ch11_notice',{w:1,h:1,size:[26,32],label:'Read',art(p){const w=R('#a87c50');p.rect(11,14,4,16,w[1]);p.rect(11,14,1,16,w[3]);p.rect(2,3,22,14,w[2]);p.rect(2,3,22,2,w[4]);p.rect(4,6,18,9,'#f4ecd8');p.rect(6,8,14,1,'#c03830');p.rect(6,10,11,1,'#58506c');p.rect(6,12,13,1,'#58506c');p.outline();sh(p,13,30,6);}});
  // A hedge. Nobody is in it. (Yet: see the man in Joad's story.)
  defObj('ch11_hedge',{w:3,h:1,size:[62,46],label:'Look',art(p,o,s){const g=R('#3c7458');for(const[x,y,a]of[[12,30,11],[27,20,14],[42,25,13],[52,32,9],[32,34,13],[18,35,9]])p.ball(x,y,a,a*.82,g,{dither:.6});p.clip();p.ell(30,33,9,9.5,g[0]);p.ell(31,34,7,8,'#16243a');for(let i=0;i<74;i++){const x=4+hash2(i,s)*54,y=8+hash2(s,i)*34,d=Math.hypot(x-31,y-34);if(d<8)continue;p.rect(x,y,2,1,g[i%3===0?1:i%3===1?3:4]);}for(const[x,y]of[[13,24],[44,20],[50,33],[21,14]]){p.ell(x,y,1.6,1.4,'#e8e0f8');p.set(x,y,'#f8d060');}p.unclip();p.outline();sh(p,31,43,28,2.6);}});
  // The jar on the stump, with whatever is in it. o.n fireflies
  const jar=n=>pxCanvas(26,34,p=>{const l='#d8f0ff';p.rect(5,9,16,21,'#5878a868');p.ell(13,30,8,2.4,'#7898c090');p.ell(13,25,7,4,'#5c8c58');p.ell(13,24,6,3,'#78a868');p.ball(13,23,4.4,3.4,R('#7c7888'));p.line(10,22,11,25,'#585468');p.line(13,20,13,26,'#585468');p.line(16,22,15,25,'#585468');for(let y=9;y<30;y++){p.set(4,y,l);p.set(21,y,'#90b0d0');}p.line(4,30,8,32,l);p.line(8,32,18,32,l);p.line(18,32,21,30,'#90b0d0');p.rect(7,11,1,14,'#ffffff');p.rect(5,5,16,4,'#b87848');p.rect(5,5,16,1,'#e8b080');p.rect(4,8,18,1,'#7c4c30');for(const x of[8,12,16])p.set(x,5,'#3c2818');for(let i=0;i<n;i++){const x=7+hash2(i,4)*12,y=11+hash2(4,i)*9;p.rect(x,y,2,2,'#ffffd0');p.set(x-1,y,'#f0e860');p.set(x+2,y,'#f0e860');p.set(x,y-1,'#f0e860');}p.outline();});const jars={};
  defObj('ch11_jar',{w:1,h:1,size:[26,34],solid:true,art(){},label:'Look',light:{x:8,y:-22,r:92,c:'#ffe890',a:1,flicker:true},draw(g,x,y,t,o){const n=(t>>4)%4;const im=jars[n]||(jars[n]=(()=>{return jar(8);})());g.drawImage(im,x-5,y-34-Math.round(G.quest==='c11_light'?29+Math.sin(t*.05)*2:o.o.lift||0));}});
  // Something shiny
  defObj('ch11_glint',{w:1,h:1,size:[16,16],solid:false,flat:true,art(){},label:'Dig',light:{x:8,y:-8,r:24,c:'#fff0c0',a:.5,flicker:true},draw(g,x,y,t,o){const f=(t+o.seed)%70;g.fillStyle='#b8a890';g.fillRect(x+6,y-7,4,2);g.fillStyle='#fff';if(f<22){const r=Math.round(Math.sin(f/22*Math.PI)*5);g.fillRect(x+8-r,y-8,r*2+1,1);g.fillRect(x+8,y-8-r,1,r*2+1);}}});
  // A round door in the floor
  defObj('ch11_lid',{w:2,h:1,flat:true,solid:false,size:[34,22],label:'Open',art(p){p.ell(17,12,14,8,'#1c1430');p.ball(17,10,13,7.4,R('#6c5c80'),{dither:.6});p.clip();for(let i=0;i<9;i++)p.line(17,10,17+Math.cos(i*.7)*13,10+Math.sin(i*.7)*7,'#4c4068');p.unclip();p.rect(14,8,7,3,'#d8c8a0');p.rect(15,9,5,1,'#584868');p.outline();}});
  // Red tape, from very far away
  defObj('ch11_tape',{w:3,h:3,flat:false,solid:true,size:[70,90],frames:4,fps:5,label:'Look',light:{x:24,y:-30,r:46,c:'#ff7060',a:.8},art(p,o,s,f){const B=['#241a3c','#3c2c5c','#5c4680','#8068a4','#a890c4'];p.limb([[35,88],[32,66],[38,44],[30,20],[34,2]],11,7,B);p.limb([[34,80],[14,86]],6,2,B);p.limb([[36,80],[58,86]],6,2,B);p.outline();for(let i=0;i<6;i++){const y=14+i*12,a=Math.sin(i*1.9+f*.4)*3;p.poly([[17,y+a],[52,y+6-a],[52,y+11-a],[17,y+5+a]],'#d03838');p.line(17,y+a,52,y+6-a,'#ff8070');p.line(17,y+5+a,52,y+11-a,'#801c30');}for(let i=0;i<4;i++){const x=54+Math.sin(f*1.4+i)*3;p.limb([[50,24+i*14],[x+4,30+i*14],[x+8,24+i*14+f]],1.8,1,['#801c30','#d03838','#ff8070','#ffb0a0','#fff']);}p.poly([[22,44],[46,48],[46,60],[22,56]],'#fff4e0');p.rect(26,49,14,1,'#d03838');p.rect(26,52,16,1,'#584868');p.outline();}});
}

// ══ TWO CLOSE-UPS ═════════════════════════════════════════════
const JAR11=(()=>{
  // Letters the way a nine-year-old writes them. Points in a 10×14 box; null lifts the pen.
  const L={K:[[8,0],[8,14],null,[1,1],[8,8],null,[7,7],[1,14]],W:[[0,0],[3,14],[5,5],[8,14],[10,0]],R:[[1,14],[1,0],[7,1],[8,5],[1,7],null,[4,7],[9,14]],S:[[9,2],[5,0],[1,3],[8,8],[7,13],[1,13]],P:[[1,14],[1,0],[8,1],[8,6],[1,8]],B:[[1,0],[1,14],[8,12],[7,8],[1,7],null,[7,6],[7,1],[1,0]],Z:[[1,1],[9,0],[1,14],[9,13]],I:[[5,0],[5,14],null,[2,0],[8,0],null,[2,14],[8,14]],N:[[1,14],[1,0],[8,14],[9,0]],G:[[9,3],[6,0],[1,3],[1,11],[5,14],[9,11],[9,8],[6,8]]};
  const pen=(g,ch,x,y,z,c,w=3)=>{const P=L[ch];if(!P)return;g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();let up=true;for(const q of P){if(!q){up=true;continue;}const X0=x+q[0]*z,Y=y+q[1]*z;up?g.moveTo(X0,Y):g.lineTo(X0,Y);up=false;}g.stroke();};
  let bg;const back=()=>bg||(bg=pxCanvas(240,216,p=>{for(let y=0;y<216;y++)for(let x=0;x<240;x++){const d=Math.hypot((x-120)/150,(y-92)/110),n=(vnoise(x/14,y/14,5)-.5)*.12;p.set(x,y,mix32('#5c4c94','#141438',clamp(d+n+((x+y)&1)*.03,0,1)));}
      for(let i=0;i<34;i++){const x=hash2(i,1)*240,y=hash2(1,i)*216;p.set(x,y,'#c8c0f8');}
      // the stump, close to
      p.ell(120,196,104,26,'#3c2c50');p.ell(120,190,102,24,'#7c5c60');p.ell(120,188,96,21,'#a8806c');for(const r of[84,66,48,30,14])p.ring(120,188,r,r*.21,'#8c6860',1);p.ell(120,188,5,1.6,'#6c5058');}));
  const glass=(g,cx,top,h,w)=>{g.fillStyle='rgba(150,190,240,.16)';g.fillRect(cx-w,top,w*2,h);g.fillStyle='rgba(220,244,255,.85)';g.fillRect(cx-w,top,2,h);g.fillRect(cx-w+8,top+10,3,h*.55);g.fillRect(cx-w+13,top+10,1,h*.3);g.fillStyle='rgba(140,180,220,.8)';g.fillRect(cx+w-2,top,2,h);g.fillStyle='rgba(220,244,255,.6)';g.beginPath();g.ellipse(cx,top+h,w,7,0,0,7);g.strokeStyle='rgba(220,244,255,.85)';g.lineWidth=2;g.stroke();};
  const flies=(g,cx,cy,t,n,rx,ry)=>{for(let i=0;i<n;i++){const x=cx+Math.sin(t*.011*(1+i*.13)+i*2.1)*rx,y=cy+Math.sin(t*.017*(1+i*.09)+i*1.3)*ry,b=.55+.45*Math.sin(t*.07+i*1.9);g.globalAlpha=b*.35;g.fillStyle='#ffe860';g.beginPath();g.arc(x,y,9,0,7);g.fill();g.globalAlpha=b*.6;g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.globalAlpha=1;g.fillStyle='#fffff0';g.fillRect(Math.round(x)-1,Math.round(y)-1,3,3);g.fillStyle='#584030';g.fillRect(Math.round(x)-1,Math.round(y)-3,3,2);}};
  const moss=(g,cx,y,w)=>{g.fillStyle='#3c6c50';g.beginPath();g.ellipse(cx,y,w,9,0,0,7);g.fill();g.fillStyle='#589468';g.beginPath();g.ellipse(cx-2,y-2,w-4,7,0,0,7);g.fill();for(let i=0;i<16;i++){g.fillStyle=i%2?'#78b878':'#4c8060';g.fillRect(Math.round(cx-w+6+hash2(i,2)*(w*2-12)),Math.round(y-7+hash2(2,i)*10),2,3);}};
  return{pen,back,glass,flies,moss};
})();
const NAMES11={W:["WING. He doesn't *have* any.","That's sort of his whole thing."],R:["RING. He does *roll up* into one.","It's not his name, though."],S:['SING. ...He does *hum* a little.','No.'],P:["PING. That's a noise.","That's not a *name*."],B:['*Bing.*','...Bing. ...*No.*'],Z:['ZING. He took an *hour* to cross my hand.'],K:['...']};
// Jesse has written the end. You write the front.
Scenes.register('ch11_tag',{
  enter(){this.t=0;this.pick='';this.k=0;this.line='*You* do the front. Then he\'s yours *and* mine.';this.done=0;this.order=['W','R','S','K','P','B','Z'];this.tried={};},
  update(){this.t++;UI.t=(UI.t||0);if(typeof Test!=='undefined'&&Test.fast&&this.t>1){this.done=1;setFlag('c11_named');Scenes.pop('K');return;}
    if(this.pick&&++this.k){if(this.pick==='K'){if(this.k===50)Sfx('chime');if(this.k===70)this.line='...*KING.*';if(this.k>190||(this.k>90&&(Input.pressed('a')||Input.tap))){Input.tap=null;setFlag('c11_named');Scenes.pop('K');}}
      else if(this.k>24&&(this.k>200||Input.pressed('a')||Input.pressed('b')||Input.tap)){Input.tap=null;Input.edge={};this.tried[this.pick]=1;this.nx='t'+this.order.find(c=>!this.tried[c]);this.pick='';this.k=0;this.line=Object.keys(this.tried).length>2?'Come on. You *know* what he\'s called.':'Try another one.';}}},
  draw(){const g=X,t=this.t;g.save();g.scale(2,2);g.imageSmoothingEnabled=false;g.drawImage(JAR11.back(),0,0);const cx=120;
    JAR11.moss(g,cx,150,46);g.fillStyle='#4c4860';g.beginPath();g.ellipse(cx+4,140+Math.sin(t*.03)*.6,18,13+Math.sin(t*.03)*.6,0,0,7);g.fill();g.fillStyle='#6c6880';g.beginPath();g.ellipse(cx+2,138+Math.sin(t*.03)*.6,15,10,0,0,7);g.fill();for(let i=-2;i<3;i++){g.strokeStyle='#4c4860';g.lineWidth=1;g.beginPath();g.ellipse(cx+2+i*6,138,2,10,0,-1.4,1.4);g.stroke();}
    JAR11.flies(g,cx,100,t,8,38,34);JAR11.glass(g,cx,44,112,52);g.fillStyle='#8c5030';g.fillRect(cx-54,30,108,15);g.fillStyle='#d09060';g.fillRect(cx-54,30,108,3);g.fillStyle='#5c3020';g.fillRect(cx-54,43,108,3);for(const x of[-26,-10,8,24]){g.fillStyle='#2c1410';g.fillRect(cx+x,32,2,2);g.fillRect(cx+x+3,33,2,2);}
    // the tag, on string
    const sw=Math.sin(t*.025)*1.5;g.strokeStyle='#e8d8b0';g.lineWidth=1;g.beginPath();g.moveTo(cx-30,46);g.quadraticCurveTo(cx-20,60,cx-8+sw,74);g.moveTo(cx+30,46);g.quadraticCurveTo(cx+20,60,cx+8+sw,74);g.stroke();
    g.save();g.translate(cx+sw,92);g.rotate(-.04+sw*.01);g.fillStyle='#3c2c44';g.fillRect(-45,-19,90,40);g.fillStyle='#f6e8c4';g.fillRect(-44,-20,88,38);g.fillStyle='#fff8e0';g.fillRect(-44,-20,88,2);g.fillStyle='#d8c090';g.fillRect(-44,15,88,3);g.fillStyle='#3c2c44';g.fillRect(-2,-17,4,3);
    ['I','N','G'].forEach((c,i)=>JAR11.pen(g,c,-14+i*18,-10+(i%2)*1.6,1.5,'#3858b0',2.6));if(this.pick){const k=this.pick;JAR11.pen(g,k,-37,-11,1.6,k==='K'?'#c83838':'#c8383899',k==='K'?3.2:2.4);}else if((t>>4)&1){g.fillStyle='#c83838';g.fillRect(-36,12,15,2);}g.restore();g.restore();
    const ls=wrap(this.pick&&this.pick!=='K'?NAMES11[this.pick].join(' '):this.line,420,22);UI.panel(14,326,452,34+ls.length*0+ (ls.length>1?24:0),'box');ls.forEach((l,i)=>rich11(l,30,350+i*24));
    if(!this.pick){if(this.nx){UI.setFocus(this.nx);this.nx='';}this.order.forEach((c,i)=>{if(UI.btn('t'+c,24+i*63,378,54,44,c,{size:28,row:0,col:i,disabled:!!this.tried[c]})){this.pick=c;this.k=1;Sfx('jar',{v:.7});}});}else if(this.pick==='K'&&this.k>50){g.save();g.globalAlpha=clamp((this.k-50)/30,0,1)*(.4+.2*Math.sin(t*.1));g.fillStyle='#fff0b0';g.beginPath();g.arc(240,184,120,0,7);g.globalCompositeOperation='overlay';g.fill();g.restore();}},
});
/** Cinema bars would sit on top of a close-up, so they step aside for it. */
async function close11(s,q){const on=Fx.barsTo;s.bars(false);Fx.bars=0;UI.toasts=[];const r=await(q.name?Scenes.push(q.name,q.arg):Scenes.push(q));if(on)s.bars(true);return r;}
/** A line with *key words*, for scenes that draw their own box. */
function rich11(l,x,y,size=22){let on=rich11.on&&!/^\s*$/.test(l)&&false;for(const part of l.split(/(\*)/)){if(part==='*'){on=!on;continue;}if(!part)continue;T(part,x,y,size,on?'#c83838':INK);x+=textW(part,size);}}
// Who wears it for whom.
Scenes.register('ch11_crown',{
  enter(a){this.t=0;this.k=0;this.again=!!(a&&a.again);this.ph=this.again?3:0;this.say=this.again?'':'Hold still. He\'s got to hold *still*.';},
  update(){this.t++;this.k++;if(typeof Test!=='undefined'&&Test.fast&&this.t>1){Scenes.pop(true);return;}const ok=Input.pressed('a')||Input.tap;Input.tap=null;const go=(p,s)=>{this.ph=p;this.k=0;this.say=s;};
    if(this.ph===0&&this.k>70)go(1,'');                                          // it comes down
    else if(this.ph===1&&this.k===26)Sfx('pop');else if(this.ph===1&&this.k>60)go(2,'He tipped it *off*.');
    else if(this.ph===2&&this.k===1)Sfx('coin',{v:.4});else if(this.ph===2&&this.k>100)go(3,'*You* do it.');
    else if(this.ph===3&&this.k>20&&(ok||this.k>900)){go(4,'');Sfx('pop');}
    else if(this.ph===4&&this.k>70){go(5,'...');}
    else if(this.ph===5&&this.k>70){go(6,'...He\'s keeping it *on*.');Sfx('chime');}
    else if(this.ph===6&&this.k>60&&(ok||this.k>260))Scenes.pop(true);},
  draw(){const g=X,t=this.t;g.save();g.scale(2,2);g.imageSmoothingEnabled=false;g.drawImage(JAR11.back(),0,0);const cx=120,open=this.ph>=5;
    if(this.again){const q=g.createLinearGradient(0,0,0,216);q.addColorStop(0,'rgba(255,150,200,.3)');q.addColorStop(1,'rgba(70,20,110,.42)');g.fillStyle=q;g.fillRect(0,0,240,216);}const l=g.createRadialGradient(cx,110,10,cx,110,120);l.addColorStop(0,'rgba(255,232,150,'+(.42+Math.sin(t*.05)*.05)+')');l.addColorStop(1,'rgba(255,232,150,0)');g.fillStyle=l;g.fillRect(0,0,240,216);
    JAR11.moss(g,cx,170,62);JAR11.flies(g,cx,86,t,8,74,40);
    const crowned=this.ph>=4&&this.k>24||this.ph>4,im=BugArt.get('pillbug',{frame:(t>>5)&1}),bob=Math.round(Math.sin(t*.04)*.7);g.drawImage(im,cx-64,52+bob,128,128);
    // the crown: a bottlecap, bent on one side
    const cap=this.cap||(this.cap=pxCanvas(34,20,p=>{const r=ramp('#d8483c'),m=ramp('#c8ccd8');p.gpoly([[3,17],[1,5],[7,9],[10,2],[15,8],[19,1],[23,8],[28,3],[29,10],[33,7],[30,17]],m,{from:[2,2],to:[32,18]});p.rect(4,14,26,3,r[2]);p.rect(4,14,26,1,r[4]);p.ell(17,14,3,1.6,'#fff0d0');p.outline();}));
    const TX=70,TY=106;let x=TX,y=TY+bob,a=0;const P=this.ph,k=this.k;if(P===0){y=34+Math.sin(t*.06)*3;x+=Math.sin(t*.03)*6;}else if(P===1){y=lerp(34,TY,ease.out(clamp(k/26,0,1)));}else if(P===2){const u=clamp(k/36,0,1);x=TX-u*46;y=TY+u*u*66-Math.sin(u*3.1)*30;a=-u*4.2;}else if(P===3){y=34+Math.sin(t*.06)*3;x+=Math.sin(t*.03)*6;}else if(P===4)y=lerp(34,TY,ease.out(clamp(k/26,0,1)));
    g.save();g.translate(x+17,y+10);g.rotate(a);g.drawImage(cap,-17,-10);g.restore();
    if(P>=5)for(let i=0;i<10;i++){const u=((t*.007+i*.1)%1);g.globalAlpha=Math.sin(u*3.14);g.fillStyle=i%2?'#fff0a0':'#ffffff';const an=i*2.4+t*.004;g.fillRect(Math.round(cx-10+Math.cos(an)*(20+u*60)),Math.round(70+Math.sin(an)*(12+u*40)),2,2);}g.globalAlpha=1;g.restore();
    if(this.say){const ls=wrap(this.say,420,22);UI.panel(14,352,452,34,'box');rich11(ls[0],30,376);}
    if(P===3)UI.footer([['a','Put it on him']]);else if(P===6&&k>60)UI.footer([['a',this.again?'Go on':'All hail']]);},
});
// The same night, from further off. One of the stars has a window in it.
// {} : Jesse points it out. {beam:1} : somebody in it has just heard a shout.
{
  const SX=171,SY=40,GXX=112,GYY=184;let far,near;
  const farArt=()=>far||(far=pxCanvas(240,216,p=>{const B=['#101238','#171a4a','#20245c','#2c3070','#3c3c84','#544c98','#7060a8'];
    for(let y=0;y<216;y++)for(let x=0;x<240;x++){const v=clamp(y/168*6+(vnoise(x/40,y/22,5)-.5)*1.1,0,5.99),i=Math.floor(v);p.set(x,y,B[v-i>BAYER[((y&3)<<2)|(x&3)]?i+1:i]);}
    for(let i=0;i<150;i++){const x=hash2(i,1)*240|0,y=Math.pow(hash2(i,2),1.3)*150|0,b=hash2(i,3);if(Math.hypot(x-SX,y-SY)<12)continue;p.set(x,y,b>.8?'#fff6d8':b>.4?'#a8b4f0':'#6870b8');if(b>.95){p.set(x-1,y,'#8890d0');p.set(x+1,y,'#8890d0');p.set(x,y-1,'#8890d0');p.set(x,y+1,'#8890d0');}}
    // the wood: caps behind caps
    const cap=(x,y,r,h,c,l,d)=>{p.rect(x-Math.max(1,r*.16),y,Math.max(3,r*.32),h,d);for(let j=-r*.72|0;j<=2;j++){const q=1-(j<0?(j/(r*.72))**2:0),w=Math.round(Math.sqrt(Math.max(0,q))*r);p.rect(x-w,y+j,w*2+1,1,j>0?d:c);if(j<0){p.set(x-w,y+j,l);p.set(x-w+1,y+j,l);}}};
    for(let i=0;i<17;i++)cap(i*15+hash2(i,5)*8,142+hash2(5,i)*10,8+hash2(i,6)*6,60,'#302c6c','#5850a0','#26245c');
    for(let i=0;i<13;i++){const x=i*20-2+hash2(i,8)*8;if(Math.abs(x-GXX)<30)continue;cap(x,158+hash2(8,i)*12,11+hash2(i,9)*7,60,'#1f1e54','#443f8c','#191848');}
    p.rect(0,190,240,26,'#12123a');p.ell(GXX,196,62,14,'#12123a');p.ell(GXX,195,54,10.5,'#1f3c4c');p.ell(GXX-3,193.5,47,8,'#2c5458');for(let i=0;i<60;i++){const a=hash2(i,3)*6.3,d=Math.sqrt(hash2(3,i));p.set(GXX+Math.cos(a)*d*46,194+Math.sin(a)*d*7,i%2?'#3c7068':'#20404c');}
    for(let i=0;i<9;i++){const a=i/9*6.28,x=GXX+Math.cos(a)*30,y=194+Math.sin(a)*6;p.ell(x,y-2,2.4,1.7,'#a090d8');p.set(x,y,'#d8d0f0');p.set(x,y+1,'#8880b8');}
    p.rect(GXX-6,190,12,5,'#6c5058');p.ell(GXX,190,6.5,2.2,'#a8806c');
    // the star that isn't
    p.ell(SX,SY,9,4.4,'#262a66');p.ell(SX,SY-1,7.4,3,'#30347a');p.rect(SX-2,SY-2,4,4,'#8c5c30');}));
  const nearArt=()=>near||(near=pxCanvas(240,216,p=>{const H=['#1a1c48','#262a62','#343a7c','#464c94','#6068b0'];
    for(let y=0;y<216;y++)for(let x=0;x<240;x++)p.set(x,y,'#101238');for(let i=0;i<60;i++)p.set(hash2(i,1)*240,hash2(i,2)*216,i%4?'#6870b8':'#fff6d8');
    for(let y=0;y<216;y++)for(let x=0;x<240;x++){const e=((x-120)/172)**2+((y-104)/88)**2;if(e>1)continue;const v=clamp((1-e)*2.4+(104-y)/88*1.5+.8,0,3.99),i=Math.floor(v);p.set(x,y,H[v-i>BAYER[((y&3)<<2)|(x&3)]?i+1:i]);}
    for(const r of[.7,.93])for(let a=0;a<6.28;a+=.004)p.set(120+Math.cos(a)*172*r,104+Math.sin(a)*88*r,H[0]);for(let i=0;i<40;i++){const a=i/40*6.28;p.ell(120+Math.cos(a)*172*.96,104+Math.sin(a)*88*.96,1.6,1.4,H[4]);}
    p.ell(120,90,51,49,H[0]);p.ell(120,89,50,48,'#c8943c');p.ell(119,87.5,48,46,'#f0c868');p.ell(120,89,44,42,'#8c5c30');for(let i=0;i<10;i++){const a=i/10*6.28+.3;p.ell(120+Math.cos(a)*47,89+Math.sin(a)*45,2,1.8,'#8c5c30');p.set(119+Math.cos(a)*47,88+Math.sin(a)*45,'#fff0b0');}}));
  Scenes.register('ch11_star',{
    enter(a){this.t=0;this.beam=!!(a&&(a.beam||a.torch));this.tor=!!(a&&a.torch);this.on=0;this.soft=0;CH11.star=this;this.ph=0;this.k=0;this.say='';},
    update(){this.t++;this.k++;const ok=Input.pressed('a')||Input.pressed('b')||Input.tap;if(this.tor){this.ph=3;if(CH11.torch)this.on=Math.min(1,this.on+.08);if(CH11.torch>1)this.soft=Math.min(1,this.soft+.007);return;}Input.tap=null;Input.edge={};if(typeof Test!=='undefined'&&Test.fast&&this.t>1){Scenes.pop();return;}const go=n=>{this.ph=n;this.k=0;},k=this.k,P=this.ph;
      if(!this.beam){if(P===0){if(k===46)this.say='That star\'s got a *window* in it.';if(k>50&&(ok||k>170))go(1);}else if(P===1){this.say='';if(k>44)go(2);}else if(P===2){if(k===34)this.say='...It\'s *open*.';if(k>70&&(ok||k>320))Scenes.pop();}return;}
      // a long quiet bit, then somebody jumps
      if(P===0){if(k>70)go(1);}else if(P===1){if(k>40)go(2);}
      else if(P===2){if(k===26){this.say='*"...King?"*';Sfx('blip',{v:.5});}if(k===96){this.say='*"KING?!"*';Sfx('hop',{v:.6});}if(k===128){Sfx('clang',{v:.7});}if(k===140)this.say='*"Oh!"*';if(k>200){this.say='';go(3);}}
      else if(P===3){if(k===16){Sfx('beam');}if(k>120)Scenes.pop();}},
    draw(){const g=X,t=this.t,k=this.k,P=this.ph;g.save();g.scale(2,2);g.imageSmoothingEnabled=false;g.fillStyle='#101238';g.fillRect(0,0,240,216);
      if(P===2){g.drawImage(nearArt(),0,0);const b=this.beam,bang=b&&k>126;
        g.save();g.beginPath();g.ellipse(120,89,41,39,0,0,7);g.clip();g.fillStyle=bang&&k<150&&k%6<3?'#d8fff0':'#ffd890';g.fillRect(70,40,100,100);g.fillStyle='#f8b868';g.fillRect(70,104,100,40);g.fillStyle='#ffe8b0';g.fillRect(70,48,100,6);
        // a lamp, a chair back, and the shadow of whoever is on nights
        g.fillStyle='#c87848';g.fillRect(146,70,3,40);g.fillStyle='#e8584c';g.beginPath();g.moveTo(138,72);g.lineTo(157,72);g.lineTo(152,60);g.lineTo(143,60);g.fill();g.fillStyle='#fff6d0';g.fillRect(140,72,15,2);g.fillStyle='#a86040';g.fillRect(74,108,92,4);g.fillRect(74,112,92,30);
        g.fillStyle='#6c3c50';let x=112,y=106,up=0;if(!b){y=108+Math.sin(t*.05)*1.4;}else if(k<26)y=108;else if(k<96)y=102;else if(k<126){up=1;y=94-Math.abs(Math.sin((k-96)*.21))*9;}else{y=98;x=112-clamp((k-126)*2,0,8);}
        g.beginPath();g.ellipse(x,y-9,11,14,0,0,7);g.fill();g.fillRect(x-14,y+1,28,40);g.beginPath();g.ellipse(x,y+3,15,7,0,0,7);g.fill();g.beginPath();g.ellipse(x+3,y-20,11,6,-.12,0,7);g.fill();g.fillRect(x-13,y-19,6,9);g.fillRect(x+12,y-20,3,2);
        if(up){for(const s of[-1,1])g.fillRect(x+s*15-2,y-16,4,20);}else if(bang){g.save();g.translate(x+13,y+4);g.rotate(.5);g.fillRect(0,-3,18,6);g.restore();}
        // the thing he should not have put his elbow on
        g.fillStyle='#584868';g.fillRect(132,102,12,7);g.fillStyle=bang?'#58ffc8':'#d83838';g.fillRect(134,bang?101:98,8,bang?2:5);g.restore();
        // the pane, swung right out
        g.strokeStyle='#8c5c30';g.lineWidth=5;g.beginPath();g.ellipse(188,92,15,41,0,0,7);g.stroke();g.strokeStyle='#f0c868';g.lineWidth=3;g.beginPath();g.ellipse(187,91,15,41,0,0,7);g.stroke();g.fillStyle='rgba(190,220,255,.2)';g.beginPath();g.ellipse(187,91,13,39,0,0,7);g.fill();g.fillStyle='#8c5c30';g.fillRect(166,86,8,9);g.fillStyle='rgba(230,244,255,.6)';g.fillRect(181,68,2,24);g.fillRect(185,66,1,12);
        const f=g.createRadialGradient(120,89,20,120,89,120);f.addColorStop(0,bang?'rgba(200,255,232,.4)':'rgba(255,220,150,.3)');f.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=f;g.fillRect(0,0,240,216);
      }else{const z=P===1?1+ease.in(clamp(k/(this.beam?40:44),0,1))*7:1;if(z>1){const q=(z-1)/7;g.translate(lerp(SX,120,q),lerp(SY,89,q));g.scale(z,z);g.translate(-SX,-SY);}
        g.drawImage(farArt(),0,0);for(let i=0;i<14;i++){const a=.5+.5*Math.sin(t*.06+i*2);g.globalAlpha=a;g.fillStyle='#ffffff';g.fillRect(hash2(i,21)*240|0,hash2(21,i)*110|0,1,1);}g.globalAlpha=1;
        // the window
        const w=.7+.3*Math.sin(t*.05);g.globalAlpha=.3*w;g.fillStyle='#ffd880';g.beginPath();g.arc(SX,SY,7,0,7);g.fill();g.globalAlpha=1;g.fillStyle='#ffe8a8';g.fillRect(SX-1,SY-2,3,4);g.fillStyle='#fffbe0';g.fillRect(SX-1,SY-2,2,2);
        const hit=this.tor?1:this.beam&&P===3?clamp((k-16)/16,0,1):0;
        // two small people and a jar
        const kid=(x,hat,hc,top,c)=>{const y=195;g.fillStyle=hc;g.fillRect(x-2,y-12,5,3);if(hat){g.fillStyle=hc;g.fillRect(x-3,y-10,7,1);}g.fillStyle=c;g.fillRect(x-2,y-10+(hat?1:0),5,3);g.fillStyle=top;g.fillRect(x-2,y-7,5,4);g.fillStyle='#38406c';g.fillRect(x-2,y-3,2,3);g.fillRect(x+1,y-3,2,3);};
        if(!this.beam||hit>0){const c=hit?'rgba(210,255,240,':'rgba(255,220,120,';const q=g.createRadialGradient(GXX,GYY,2,GXX,GYY,hit?70:46);q.addColorStop(0,c+(hit?.8:.62)+')');q.addColorStop(1,c+'0)');g.fillStyle=q;g.fillRect(GXX-70,GYY-70,140,100);}
        if(!this.tor)kid(GXX-14,1,'#d84038','#f0e8d8','#f0c090');kid(GXX+(this.tor?-4:14),0,'#2c2438','#2cb0a4','#c88a5c');
        if(!this.tor){g.fillStyle='#d8f0ff';g.fillRect(GXX-3,GYY-3,7,8);g.fillStyle=this.beam&&!hit?'#5468a0':'#ffe890';g.fillRect(GXX-2,GYY-2,5,6);g.fillStyle='#b87848';g.fillRect(GXX-3,GYY-5,7,2);}
        if(hit){const e=ease.out(hit),x1=lerp(SX,GXX,e),y1=lerp(SY+4,GYY+10,e);for(let j=5;j;j--){g.globalAlpha=(j>3?.12:.2)*(k%5<2?.8:1);g.fillStyle=j>3?'#90ffd8':'#f0fff8';g.beginPath();g.moveTo(SX-1,SY+3);g.lineTo(SX+2,SY+3);g.lineTo(x1+(3+j*4)*e,y1);g.lineTo(x1-(3+j*4)*e,y1);g.fill();}g.globalAlpha=1;if(hit>=1)for(let i=0;i<16;i++){const u=((t*.014+hash2(i,2))%1);g.globalAlpha=1-u;g.fillStyle='#fff';g.fillRect(Math.round(lerp(GXX,SX,u*.6)+(hash2(i,3)-.5)*24*(1-u)),Math.round(lerp(GYY+8,SY,u*.6)),1,2);}g.globalAlpha=1;
          if(this.tor){const s=ease.inOut(this.soft),u=.44-s*.12+Math.sin(t*.04)*.008,yx=lerp(GXX,SX,u),yy=lerp(GYY+8,SY,u);
            if(this.on){const f=this.on*(.9+Math.sin(t*.4)*.06);g.globalAlpha=.42*f;g.fillStyle='#ffe070';g.beginPath();g.moveTo(GXX-1,GYY+4);g.lineTo(yx-13,yy+16);g.lineTo(yx+15,yy+10);g.fill();g.globalAlpha=.9*f;const q=g.createRadialGradient(GXX,GYY+3,0,GXX,GYY+3,15);q.addColorStop(0,'#fff6c0');q.addColorStop(1,'rgba(255,224,112,0)');g.fillStyle=q;g.fillRect(GXX-16,GYY-13,32,32);g.globalAlpha=1;g.fillStyle='#ffffff';g.fillRect(GXX-1,GYY+2,3,3);}
            // something soft
            if(s>0)for(let i=0;i<9;i++){const x0=GXX-46+i*11.5,n=26,h=clamp(s*1.25-i%3*.08,0,1);g.strokeStyle=i%2?'#ffe4f0':'#ffffff';g.globalAlpha=.9;g.lineWidth=i%3?1:1.6;g.beginPath();for(let j=0;j<=n*h;j++){const v=j/n,X0=lerp(x0,yx-1,ease.inOut(v))+Math.sin(v*9+i+t*.03)*(1-v)*5,Y0=lerp(197,yy+9,v);j?g.lineTo(X0,Y0):g.moveTo(X0,Y0);}g.stroke();}g.globalAlpha=1;
            // you
            g.save();g.translate(yx,yy);g.rotate(-.25+Math.sin(t*.03)*.08);g.fillStyle='#d84038';g.fillRect(-3,-8,6,3);g.fillRect(-4,-6,8,1);g.fillStyle='#f0c090';g.fillRect(-3,-5,6,4);g.fillStyle='#f0e8d8';g.fillRect(-3,-1,6,5);g.fillStyle='#e05040';g.fillRect(-3,1,6,1);g.fillStyle='#f0c090';g.fillRect(-6,-4,3,2);g.fillRect(3,-4,3,2);g.fillStyle='#3f6cc0';g.fillRect(-3,4,6,2);g.fillStyle='#f0c090';g.fillRect(-3,6,2,4);g.fillRect(1,6,2,4);g.restore();}
        }}
      g.restore();
      const a=this.tor?1-clamp(t/20,0,1):P===2?1-clamp(k/14,0,1):P===3&&k<16?1-k/16:P===0?1-clamp(k/20,0,1):0;if(a>0){g.globalAlpha=a;g.fillStyle='#101238';g.fillRect(0,0,GW,GH);g.globalAlpha=1;}
      if(this.say){const y=P===0?14:352;UI.panel(14,y,452,34,'box');rich11(this.say,30,y+24);if(!this.beam&&(P===0&&k>70||P===2&&k>70))UI.footer([['a','Go on']]);}},
  });
}
// The part Jesse has never told anybody properly. It lies under the talking; the script moves it on with CH11.hold.
// 0 reaching · 1 got you · 2 King changes hands · 3 fingers · 4 a shoe
{
  let A=null;const YS=['#8c4c48','#d08868','#f6c8a0','#ffe0c4','#fff2e4'],JS=['#4c2828','#94583c','#c88a5c','#e0ac80','#f4cca4'],TE=['#144c54','#1f807c','#2cb0a4','#5cd8c4','#a0f4e0'];
  const stripes=(p,x0,y0,x1,y1)=>{for(let i=0;i<4;i++){const t=.18+i*.26,x=lerp(x0,x1,t),y=lerp(y0,y1,t);p.line(x-16,y+3,x+16,y-1,'#e05040');p.line(x-16,y+4,x+16,y,'#e05040');p.line(x-16,y+5,x+16,y+1,'#b83838');}};
  const fing=(p,x,y,dx,sk,n=4,g=5.2)=>{for(let i=0;i<n;i++){const w=i===0||i===n-1?.86:1;p.limb([[x,y+i*g],[x+dx*w,y+i*g+1]],3,2.7,sk);p.rect(x+dx*w-1,y+i*g-1,3,2,sk[4]);}};
  const art=()=>A||(A={
    // yours come from the top, Jesse's from the bottom. Each arm in two layers, so that hands can hold on to each other.
    y:pxCanvas(80,130,p=>{p.limb([[30,-20],[36,20]],15,14,['#a89888','#d8c8b0','#fbf4e4','#fffaf0','#ffffff']);p.clip();stripes(p,28,-16,37,24);p.unclip();p.limb([[37,24],[41,60],[44,88]],10.5,7.6,YS);p.ball(45,98,9.6,11,YS,{dither:.4});p.outline();}),
    yf:pxCanvas(80,130,p=>{fing(p,39,95,15,YS);p.limb([[52,92],[58,98],[57,104]],3.2,2.8,YS);p.outline();}),
    j:pxCanvas(80,230,p=>{p.limb([[66,250],[54,160],[48,112]],17,14.6,TE);p.limb([[47,108],[42,70],[39,44]],10.5,7.8,JS);p.ball(38,33,9.8,11,JS,{dither:.4});p.rect(43,78,7,4,'#f4dcb0');p.rect(45,79,3,2,'#e0b888');p.outline();}),
    jf:pxCanvas(80,230,p=>{fing(p,44,21,-15,JS);p.limb([[31,40],[25,34],[27,28]],3.2,2.8,JS);p.outline();}),
    cupY:pxCanvas(90,110,p=>{p.limb([[62,-20],[56,20]],15,14,['#a89888','#d8c8b0','#fbf4e4','#fffaf0','#ffffff']);p.clip();stripes(p,64,-16,55,24);p.unclip();p.limb([[55,24],[48,48],[42,64]],10,7.6,YS);p.ball(38,72,10,8.6,YS,{dither:.4});p.outline();}),
    cupYf:pxCanvas(90,110,p=>{for(let i=0;i<4;i++)p.limb([[31+i*5,74],[28+i*5.4,86]],3,2.6,YS);p.outline();}),
    cupJ:pxCanvas(110,230,p=>{p.limb([[96,250],[70,140],[60,96]],17,14.6,TE);p.limb([[58,92],[50,62],[45,46]],10,8,JS);p.ball(42,38,12,8.6,JS,{dither:.4});p.outline();}),
    // the same hand, wide open
    openJ:pxCanvas(90,130,p=>{for(const[x,y,a,b]of[[33,33,22,14],[38,31,33,6],[44,31,46,6],[50,33,58,12]])p.limb([[x,y],[a,b]],3.2,2.6,JS);p.limb([[52,40],[64,34]],3.4,2.8,JS);p.outline();}),
    openY:pxCanvas(90,130,p=>{for(const[x,y,a,b]of[[36,102,28,120],[42,106,38,126],[48,106,49,126],[53,102,59,120]])p.limb([[x,y],[a,b]],3.2,2.6,YS);p.limb([[36,96],[25,102]],3.4,2.8,YS);p.outline();}),
    openYc:pxCanvas(90,130,p=>{for(const[x,y,a,b]of[[31,76,22,90],[36,79,32,97],[41,79,43,97],[46,76,53,91]])p.limb([[x,y],[a,b]],3.2,2.6,YS);p.limb([[46,68],[57,74]],3.4,2.8,YS);p.outline();}),
    cupJf:pxCanvas(90,130,p=>{for(let i=0;i<4;i++)p.limb([[29+i*6.4,33],[27+i*7.6,19+(i===0||i===3?3:0)]],3,2.6,JS);p.outline();}),
    king:pxCanvas(34,32,p=>{const r=['#28284c','#485880','#7088a4','#98b4c0','#c4dcdc'];p.ball(17,18,13,11.4,r,{dither:.4});p.clip();for(let i=-3;i<=3;i++){const a=i*4.2;p.curve(17+a*.5,5,17+a*1.35,18,17+a*.5,31,r[0]);p.curve(18+a*.5,5,18+a*1.35,18,18+a*.5,31,r[3]);}p.unclip();p.outline();}),
    shoe:pxCanvas(46,32,p=>{const r=ramp('#d84038');p.gpoly([[4,10],[16,6],[22,14],[36,17],[42,23],[42,26],[4,26]],r,{from:[4,4],to:[40,28]});p.rect(3,26,40,4,'#f8f0e0');p.rect(3,29,40,1,'#c8b8a0');p.ell(10,9,6,2.4,'#5c1c28');p.line(20,13,26,9,'#fff8e8');p.line(25,15,31,11,'#fff8e8');for(const[a,b,w]of[[12,16,7],[14,14,3],[13,19,5],[12,20,2],[17,20,2]])p.rect(a,b,w,2,'#ffe070');p.outline();}),
  });
  Scenes.register('ch11_hands',{
    enter(){art();this.t=0;this.reach=0;this.slip=0;this.pass=0;this.tear=0;this.gone=0;CH11.hold=0;CH11.hands=this;},
    leave(){CH11.hands=null;},
    update(){this.t++;const h=CH11.hold||0,q=(k,on,v)=>{this[k]=clamp(this[k]+(on?v:-v),0,1);if(typeof Test!=='undefined'&&Test.fast)this[k]=on?1:0;};q('reach',h>=1,.05);q('pass',h>=2,.028);q('slip',h>=3,.012);q('tear',h>=3.5,.06);q('gone',h>=4,.022);},
    draw(){const g=X,a=art(),t=this.t;g.save();g.scale(2,2);g.imageSmoothingEnabled=false;
      // straight up the light
      const b=g.createLinearGradient(0,0,240,0);b.addColorStop(0,'#2c2c6c');b.addColorStop(.2,'#6474b8');b.addColorStop(.42,'#d4e4fc');b.addColorStop(.6,'#f4faff');b.addColorStop(.82,'#7c88c8');b.addColorStop(1,'#30307c');g.fillStyle=b;g.fillRect(0,0,240,216);
      const d=g.createLinearGradient(0,60,0,216);d.addColorStop(0,'rgba(30,26,84,0)');d.addColorStop(1,'rgba(30,26,84,.85)');g.fillStyle=d;g.fillRect(0,0,240,216);
      for(let i=0;i<44;i++){const v=1.4+hash2(i,2)*3,y=216-((t*v+hash2(i,1)*260)%260),x=hash2(i,3)*240;g.globalAlpha=.35+hash2(i,4)*.5;g.fillStyle='#ffffff';g.fillRect(Math.round(x),Math.round(y),1,4+Math.round(v*3));}g.globalAlpha=1;
      const e=ease.out(this.reach),sl=ease.in(this.slip)*22,go=ease.in(this.gone)*150,sh=this.reach>=1&&!this.gone?Math.sin(t*.7)*.7:0,lift=Math.sin(t*.05)*2;
      const yx=62,yy=-10-(1-e)*18-sl*.5-go+lift+sh,jx=66,jy=56+(1-e)*42+sl*.5+go*.42+lift*.4;
      const D=(im,x,y)=>g.drawImage(im,Math.round(x*2)/2,Math.round(y*2)/2);
      // the two that are holding on
      if(e<.55||this.gone>.02){D(a.openY,yx,yy);}D(a.y,yx,yy);if(e<.55)D(a.openJ,jx-4,jy-2);D(a.j,jx,jy);if(e>=.55&&this.gone<=.02)D(a.yf,yx,yy);if(this.gone<.05){if(e>=.55)D(a.jf,jx,jy);}else{D(a.shoe,jx+14,jy+4);D(a.jf,jx+3,jy+2);}
      // the two with somebody in them
      const p=ease.inOut(this.pass),ux=130,uy=-12-p*9-sl*.4-go+lift*.8,wx=128,wy=76+(1-p)*26+go*.42-p*4+lift*.3,kx=lerp(ux+22,wx+25,p),ky=lerp(uy+78,wy-1,p);
      if(p>=.5)D(a.openYc,ux,uy);D(a.cupY,ux,uy);if(p<.5)D(a.openJ,wx,wy);D(a.cupJ,wx,wy);D(a.king,kx,ky);if(p<.5)D(a.cupYf,ux,uy);else D(a.cupJf,wx,wy);
      // his label, and who had hold of which end of it
      if(this.pass>.3){const T=this.tear,lx=kx+30,ly=ky-6,card=(x,y,s,c0,c1)=>{g.save();g.translate(x,y);g.rotate(s);g.fillStyle='#3c2c44';g.fillRect(c0-1,-9,c1-c0+2,19);g.fillStyle='#f6e8c4';g.fillRect(c0,-8,c1-c0,17);g.fillStyle='#fff8e0';g.fillRect(c0,-8,c1-c0,1);return()=>g.restore();};
        if(!T)card(lx,ly,-.08,0,48)();const k0=T?card(lx,ly+2,-.08-T*.25,0,12):(g.save(),g.translate(lx,ly),g.rotate(-.08),()=>g.restore());JAR11.pen(g,'K',1.6,-5.6,.86,'#c83838',2);k0();
        const y1=ly-T*(16+ease.in(this.gone)*150)-(T?Math.sin(t*.1)*1.5:0),k1=T?card(lx+12+T*4,y1,-.08+T*.3,0,36):(g.save(),g.translate(lx+12,y1-1),g.rotate(-.08),()=>g.restore());['I','N','G'].forEach((c,i)=>JAR11.pen(g,c,2+i*11.4,-5.6,.86,'#3858b0',1.8));k1();
        if(T>0&&T<1)for(let i=0;i<7;i++){g.fillStyle='#fff8e0';g.fillRect(lx+12+(hash2(i,2)-.5)*26*T,ly-T*20+(hash2(2,i)-.5)*26*T,2,1);}}
      const v=g.createRadialGradient(120,76,60,120,90,170);v.addColorStop(0,'rgba(20,16,60,0)');v.addColorStop(1,'rgba(20,16,60,.6)');g.fillStyle=v;g.fillRect(0,0,240,216);g.restore();}
  });
}
// The inside of a frog. It is roomier than you'd think, for a bit.
{
  let bg;const back=()=>bg||(bg=pxCanvas(240,216,p=>{const B=['#2c0c24','#54183a','#842c50','#b8486c','#e07890','#f8a8b0'];
    for(let y=0;y<216;y++)for(let x=0;x<240;x++){const dx=(x-120)/132,dy=(y-86)/92,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),r=d*7.2+Math.sin(a*5+1)*.12+(vnoise(x/18,y/18,4)-.5)*.5,f=r-Math.floor(r);let v=clamp(.7+d*3.2-(f<.22?1.1:f>.8?-.55:0)-(dy>0?.2:0),0,4.99);const i=Math.floor(v);p.set(x,y,B[v-i>BAYER[((y&3)<<2)|(x&3)]?Math.min(5,i+1):i]);}
    // the way out, shut
    p.ell(120,86,17,13,'#2c0c24');p.ell(120,86,14,10,'#1a0618');p.limb([[120,70],[120,80],[121,86]],3.4,4.6,['#842c50','#b8486c','#e07890','#f8a8b0','#ffd8d8']);
    // the floor is a tongue
    p.ell(120,206,150,64,'#842c50');p.ell(120,208,146,62,'#e07890');p.ell(116,204,132,54,'#f08c9c');for(let i=0;i<120;i++){const x=hash2(i,2)*230+5,y=152+hash2(2,i)*60;if(((x-116)/132)**2+((y-204)/54)**2<.95){p.set(x,y,'#ffc0c4');p.set(x,y+1,'#c85c78');}}p.line(120,152,120,216,'#d06880');p.line(121,152,121,216,'#ffb4bc');}));
  Scenes.register('ch11_gut',{
    enter(){this.t=0;this.lit=0;this.g=0;CH11.gut=this;CH11.gutK=0;},leave(){CH11.gut=null;},
    update(){this.t++;const k=CH11.gutK;this.lit=clamp(this.lit+(k>0?.12:-1),0,1);this.g=clamp(this.g+(k>1?.03:-1),0,1);if(typeof Test!=='undefined'&&Test.fast){this.lit=k>0?1:0;this.g=k>1?1:0;}},
    draw(){const g=X,t=this.t,q=this.g,sq=1-ease.back(q)*.13+Math.sin(t*.06)*.012;g.save();g.fillStyle='#14040e';g.fillRect(0,0,GW,GH);g.scale(2,2);g.imageSmoothingEnabled=false;
      const jx=q?Math.sin(t*.9)*q*1.6:0,z=lerp(1.5,4.4,ease.back(q)),fy=lerp(172,192,q);
      g.save();g.translate(120+jx,100);g.scale(1/sq*.98,sq);g.drawImage(back(),-122,-102,244,220);g.restore();
      const man=(id,x,dir,o)=>{g.save();g.translate(x,fy);g.scale(z,z);Chars.draw(g,id,0,0,dir,0,o||{});g.restore();};
      // the resident
      const b=BugArt.mini('housefly','left',(t>>5)&1,{});g.fillStyle='#8a5a30';g.beginPath();g.ellipse(196,176,17,6,0,0,7);g.fill();g.fillStyle='#d8a048';g.beginPath();g.ellipse(196,173,17,6,0,0,7);g.fill();g.drawImage(b,180,148-(q?Math.abs(Math.sin(t*.5))*6:0),32,32);g.fillStyle='#f4ecd8';g.fillRect(170,158,11,13);g.fillStyle='#8c8090';for(let i=0;i<4;i++)g.fillRect(172,160+i*3,i===3?4:7,1);
      man('jesse',120-15*(1+q*.9),'right');man(G.sprite&&G.sprite!=='player_kid'?G.sprite:'player',120+15*(1+q*.9),'left');
      // dark, except for eyes; then a torch
      const D=.93*(1-this.lit);if(D>0){g.fillStyle='rgba(16,4,12,'+D+')';g.fillRect(0,0,240,216);g.fillStyle='#ffffff';const bl=t%130<6;if(!bl)for(const x of[101,107,130,136])g.fillRect(x,fy-21,3,3);if(t%90>5)for(const x of[184,190]){g.fillStyle='#e85848';g.fillRect(x,156,3,3);}}
      if(this.lit){const r=g.createRadialGradient(120,120,20,130,120,150);r.addColorStop(0,'rgba(255,240,170,.34)');r.addColorStop(.6,'rgba(255,220,140,.05)');r.addColorStop(1,'rgba(20,4,14,.62)');g.globalAlpha=this.lit;g.fillStyle=r;g.fillRect(0,0,240,216);g.globalAlpha=1;}
      g.restore();}
  });
}
// Two bits of card, ten years apart.
Scenes.register('ch11_scrap',{modal:true,enter(){this.t=0;},update(){this.t++;if((typeof Test!=='undefined'&&Test.fast)||(this.t>40&&(Input.pressed('a')||Input.pressed('b')||Input.tap))){Input.tap=null;Input.edge={};Scenes.pop();}},
  draw(){const g=X,t=this.t,k=ease.out(clamp(t/24,0,1));g.save();g.fillStyle='rgba(16,10,40,'+k*.6+')';g.fillRect(0,0,GW,GH);g.translate(240,190+(1-k)*60);g.globalAlpha=k;g.rotate(-.06+Math.sin(t*.02)*.01);g.scale(2,2);
    const e=[[-38,-34],[30,-36],[24,-26],[33,-16],[22,-6],[31,4],[24,14],[30,24],[22,34],[-38,36]];g.fillStyle='rgba(10,6,30,.5)';g.beginPath();e.forEach(([x,y],i)=>i?g.lineTo(x+2,y+4):g.moveTo(x+2,y+4));g.fill();g.fillStyle='#ecdcb4';g.beginPath();e.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill();g.strokeStyle='#fff8e4';g.lineWidth=1.4;g.beginPath();e.slice(1,9).forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
    g.fillStyle='rgba(180,140,90,.35)';g.fillRect(-10,-34,1,69);g.fillRect(-38,2,64,1);g.beginPath();g.arc(-30,-28,3,0,7);g.fill();JAR11.pen(g,'K',-24,-22,3.1,'#c04040',5);g.restore();if(t>40)UI.footer([['a','Put it back in the hat']]);}});

// ══ THE LAY OF THE LAND ═══════════════════════════════════════
/*ROWS*/
const R11={
 underroot:[
  '^^^^^^^^^^^^^^^^^^^^*.iii..^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^..iii..^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^.^..iii....^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^.......iii.ggg..^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^,,,......iiiggggg..^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^,,,,,.....iii.ggg....^^^^^^^^^^^^^',
  '^^^^^^^^^^^,,,,,,,....ii.....ggg..^^^^^^^^^^^^',
  '^^^^^^^^^^^^,,,,,....iii....ggggg.^^^^^^^^^^^^',
  '^^^^^^^^^^^^.,,,*....ii....ggggg*g^^^^^^^^^^^^',
  '^^^^^^^^^^^^.....gggiii.....ggggg^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^*..ggggiii....*.gg*^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^.ggg.ii......^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^^ii....^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^^bbb        ^^^^^^^^^^^^^^',
  '^^^^^^^^^^           bbb          ^^^^^^^^^^^^',
  '^^^^^^^              bbb            ^^^^^^^^^^',
  '^^^^^^               bbb             ^^^^^^^^^',
  '^^^^^^               bbb             ^^^^^^^^^',
  '^^^^^^^              bbb            ^^^^^^^^^^',
  '^^^^^^^^             bbb           ^^^^^^^^^^^',
  '^^^^^^^^^^^^         bbb        ^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^*..bib......^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^*.......iii........^^^^^^^^^^^^^^',
  '^^^^^^^^^^^.....*.....iii.........^^^^^^^^^^^^',
  '^^^^^^^^^.........*.*.iii**.....g*g^^^^^^^^^^^',
  '^^^^^^^^^.....ggggg....iii....*ggggg^^^^^^^^^^',
  '^^^^^^^^^.*..ggggggg...iii....,,,gg^^^^^^^^^^^',
  '^^^^^^^^^^....ggggg....iii...,,,,,^^^^^^^^^^^^',
  '^^^^^^^^^^^^...........iii..,,,,,,,^^^^^^^^^^^',
  '^^^^^^^^^^ggggg^^^^^^..ii...^,,,,,^ggg^^^^^^^^',
  '^^^^^^^^^ggggggg^^.....ii.^^^^,,,^ggggg^^^^^^^',
  '^^^^^^^^^^ggggg*......iii........^^ggg^^^^^^^^',
  '^^^^^^^^^^^..iiiiiiiiiiiiiiiiiiii...^^^^^^^^^^',
  '^^^^^^^^....iiiiiiiiiiiiiiiiiiiiii....^^^^^^^^',
  '^^^^^......iii..           .....iii......^^^^^',
  '^^^..ggg...ii..              ....ii...ggg..^^^',
  '^^..ggggg.ii..                 ..*ii.ggggg..^^',
  '^^...ggg..ii..                  .*ii.*ggg...^^',
  '^^.*.iiiiiii..                  ..iiiiiii...^^',
  '^^^*......i.*.                  ...ii...*..^^^',
  '^^.....*.iii..                  ..iii....^^^^^',
  '^^.*......ii...               ....ii.....^^^^^',
  '^^^.......ii....           ......iii.....^^^^^',
  '^^^...,,,,iii.......     .....*..ii......^^^^^',
  '^^^..,,,,,,iii....*...  ...*....ii,,,,*.^^^^^^',
  '^^^^,,,,,,,,iii..............*iii,,,,,,.^^^^^^',
  '^^^^^,,,,,,,.iiii.......iiiiiiii,,,,,,,,*^^^^^',
  '^^^...,,,,,..*iiiiiiiiiiiiiiiii.,,,,,,,..*.^^^',
  '^^.....*.........iiiiiii.........,,,,,......^^',
  '^^...ggggg...........ii....ggg*g.......ggg..^^',
  '^^*.gggg*gg..*ggggg..ii...gggg**g.....ggggg.^^',
  '^^^..g*ggg...ggggggg*ii....ggggg..*....ggg.^^^',
  '^^^^^.....^^^.ggggg..ii..........^^^.....^^^^^',
  '^^^^^^^^^^^^^^.......ii......*.^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^.....ii....^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^....ii...^^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^.ggg..ii.....*.^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^ggggg.ii.*..ggg.^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^.ggg..ii...ggggg^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^.*....ii....ggg.^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^.*...iii.....^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^..i..^^^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^^.i.^^^^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^ggg....i.^...*^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^ggggg...i.....,,,^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^..ggg....i....,,,,,^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^.........iii..,,,,,,,^^^^^^^^^^^^^',
  '^^^^^^^^^^^^.........*i....,,,,,^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^*.........i.*...,,,.^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^.*ggg.....i.........^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^g*g*g....i*.......^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^*gg.....i....ggg^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^....i...gggg*^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^...i..^^ggg^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^..i..^^^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^.iii.^^^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^      iii       ^^^^^^^^^^^^^^^',
  '^^^^^^  ^^^^^         ii       iiiiiii^^^^^^^^',
  '^^^^^^                iiiiiiiiiiiiiiiiiii^^^^^',
  '^^^^^                  iiiiiiiii      iiii^^^^',
  '^^                                      ii  ^^',
  '^^                                      ii  ^^',
  '^^                                      ii  ^^',
  '^^        iiiiiiiii          iiiiiiiiiiiii  ^^',
  '^^     iiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii   ^^',
  '^^   iiiiii        iiiiiiiiiii              ^^',
  '^^  iii                                     ^^',
  '^^  ii                                      ^^',
  '^^  ii                                      ^^',
  '^^  iiiiiiiiiiiiii                          ^^',
  '^^   iiiiiiiiiiiiiiii                       ^^',
  '^^     iii       iiiiii                     ^^',
  '^^^^                iiii                  ^^^^',
  '^^^^^                 iii                ^^^^^',
  '^^^^^^                iii               ^^^^^^',
  '^^^^^^    ^^^^^       iii    ^^^^^^^^^  ^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^^^iii^^^^^^^^^^^^^^^^^^^^^',
  '^^^^^^^^^^^^^^^^^^^^^^iii^^^^^^^^^^^^^^^^^^^^^',
 ],
 heart:[
  '                                      ',
  '                                      ',
  '                                      ',
  '                                      ',
  '                                      ',
  '                ggggggggg             ',
  '           ggggggggggggggg            ',
  '         ggggggg........gggg          ',
  '       ggggg.............ggggg        ',
  '      gggg.................ggggg      ',
  '     ggg.....................gggg     ',
  '    ggg........................ggg    ',
  '    ggg.........................ggg   ',
  '   ggg...........iii............ggg   ',
  '   ggg.i.........iii..........i.gggg  ',
  '   gggiii........iii.........iiigggg  ',
  '   ggg.ii........iii........iii.ggg   ',
  '   ggg..iii.iiiiiiiiiiii..iiii..ggg   ',
  '      g.iiiiiiiiiiiiiiiiiiiii..ggg    ',
  '       g..ii.....iii....iii..gggg     ',
  '        gg.......iii.......ggggg      ',
  '       ggggggggggiii....gggggg        ',
  '         ggggggggiiiiggggggg          ',
  '                  iiigggg             ',
  '                  iii                 ',
  '                  iii                 ',
  '                  iii                 ',
  '                 iii                  ',
  '                 iii                  ',
  '                 iii                  ',
  '                 iii                  ',
  '                 iii                  ',
 ],
 hollow_past:[
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMM~~~MMMMMMMMMMMMMM',
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMM~~~MMMMMMMMMMMMMM',
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM~~~MMMMMMMMMMMMM',
  'MMMMMMMMMMMMMMMMMMMMMMMMMMMMMM~~~MMMMMMMMMMMMM',
  'MMMMMMMMMMMMMMMMMMMMMMMMMM*t..~~~MMMMMMMMMMMMM',
  'MMMMMMMMMMMMMMMMMM........t...*~~~MMMMMMMMMMMM',
  'MMMMMMMMMMMMMMM.......iiiiiii..~~~MMMMMMMMMMMM',
  'MMMMMMMMMMMMM......iiiiiiiiiii..~~~MMMMMMMMMMM',
  'MMMMMMMMMMMM....iiiiiiiiiiiiiii.~~~MMMMMMMMMMM',
  'MMMMMMMMMMM....iiiiiii...iiiiii.~~~~MMMMMMMMMM',
  'MMMMMMMMMMM...iiiiiii.....iiiii..~~~~MMMMMMMMM',
  'MMMMMMMMMMM...iiiiii.......iiii..M~~~MMMMMMMMM',
  'MMMMMMMMMMM...iiiiiii..=..iiii...MM~~~MMMMMMMM',
  'MMMMMMMMMMMM...iiiiiii===iiiii...MM~~~~MMMMMMM',
  'MMMMMMMMMMMMM....iiii.==..iiii...MMM~~~MMMMMMM',
  'MMMMMMMMMMMMMMM.....i.==..iii...MMMM~~~MMMMMMM',
  'MMMMMMMMMMMMMMMMMMt...==...i*...MMMM~~~MMMMMMM',
  'MMMMMMMMMMMMMMMMMMM...==..*.,,,MMMMM~~MMMMMMMM',
  'MMMMMMMMMMMMMMMMMMMM..==...,,,,,MMM~~~MMMMMMMM',
  'MMMMMMMMMMMMMMMMMMMM.===..M,,,,,MMM~~~MMMMMMMM',
  'MMMMMMMMMMMMMM.MMMM..===..M,,,,,MMM~~~MMMMMMMM',
  'MMMMMMMMMMM.....MMMM*.==...M,,,MMMM~~~~MMMMMMM',
  'MMMMMMMM,,,,,..t.MMM..===..MMMMMMMMM~~~~MMMMMM',
  'MMMMMMM,,,,,,,....MMM..==..MM........~~~.MMMMM',
  'MMMMMM,,,,,,,,,......*.===............~~~.MMMM',
  'MMMMM..,,,,,,,.........======t........~~~~.MMM',
  'MMMM....,,,,,=........*===========....*~~~.MMM',
  'MMMM....*...=============......====...*~~~*MMM',
  'MMMM..................==..MMM..,,,,,...~~~MMMM',
  'MMMM.......t...t......==..MMM.,,,,,,,.~~~MMMMM',
  'MMMMM...*...*........===..MMM,,,,,,,,,~~~MMMMM',
  'MMMMMMMMMMMM....MMM*.===.MMMMM,,,,,,,~~~MMMMMM',
  'MMMMMMMMMMMMMMMMMMMM.===..MMMMM,,,,,.~~~MMMMMM',
  'MMMMMMMMMMMMMMMMMMMM..==..MMMMMMMMMM.~~~MMMMMM',
  'MMMMMMMMMMMMMMMMMMMM*.==..MMMMMMMMMMMM~~~MMMMM',
  'MMMMMMMMMMMMMMM,,,,,..==.*MMMMMMMMMMMM~~~~MMMM',
  'MMMMMMMMMMMMMM,,,,,,,.==....MMMMMMMMMMM~~~MMMM',
  'MMMMMMMMMMMMMMM,,,,,..===......MMMMMMMMM~~~MMM',
  'MMMMMMMMMMMMMM..*.....===.......MMMMMMMM~~~MMM',
  'MMMMMMMMMMMMMM........===........MMMMMMM~~~MMM',
  'MMMMMMMMMMMMMM*....*..===.......MMMMMMMM~~~MMM',
  'MMMMMMMMMMMMMMMM......===.....MMMMMMMMMM~~~MMM',
  'MMMMMMMMMMMMMMMMMMMMM.===..MMMMMMMMMMMMM~~~MMM',
  'MMMMMMMMMMMMMMMMMMMMM.===..MMMMMMMMMMMMM~~MMMM',
  'MMMMMMMMMMMMMMMMMMMMM.===..MMMMMMMMMMMM~~~MMMM',
  'MMMMMMMMMMMMMMMMMMMM..===..MMMMMMMMMMMM~~~MMMM',
 ],
 wishwell:[
  '           ---          ',
  '           ---          ',
  '          -----         ',
  '        ---------       ',
  '          -----         ',
  '            bb          ',
  '            bb          ',
  '            bbb         ',
  '            bbb         ',
  '            bbb         ',
  '           bbb          ',
  '      ---bbbb           ',
  '     ---bbbb            ',
  '    -----b---           ',
  '     --------           ',
  '     b----              ',
  '     bbb                ',
  '     bbb                ',
  '     bbb                ',
  '      bb                ',
  '      bbbb              ',
  '       bbbbb            ',
  '        bbbbbbb-----    ',
  '           bbbbb-----   ',
  '           ---b-------  ',
  '            ---------   ',
  '               ----b    ',
  '               bbbb     ',
  '              bbbb      ',
  '             bbbb       ',
  '           bbbbb        ',
  '         bbbbb          ',
  '     --bbbbb            ',
  '    --bbbb-             ',
  '   ----b----            ',
  '    --------            ',
  '    b-----              ',
  '    bbb                 ',
  '     bb                 ',
  '     bbb                ',
  '     bbb                ',
  '      bbbb              ',
  '       bbbbbb ------    ',
  '        bbbbbbb------   ',
  '           bbbbb------  ',
  '            -bb------   ',
  '               ----b    ',
  '                 bbb    ',
  '                 bbb    ',
  '                 bbb    ',
  '                 bb     ',
  '                bbb     ',
  '               bbb      ',
  '         gggggbbbb      ',
  '      gggggggbbbbg      ',
  '     gggggggbbbbgggg    ',
  '    gggggggbbbggggggg   ',
  '   gg~~~ggggbggggggggg  ',
  '   g~~~~~ggggggggggggg  ',
  '   ~~~~~~~ggggggg~~~g   ',
  '    ~~~~~ggggggg~~~~~   ',
  '     ~~~   ggggg ~~~    ',
  '                        ',
  '                        ',
 ],
};
/*END ROWS*/

// ══ WHAT TO DO, IN ORDER ══════════════════════════════════════
const echoN=()=>['pip','duo','rey'].filter(k=>flag('c11_e_'+k)).length,echoNext=()=>['pip','duo','rey'].find(k=>!flag('c11_e_'+k))||'pip';
const flyN=()=>[0,1,2,3,4,5,6,7].filter(i=>flag('c11_f'+i)).length,FLIES=[[24,35],[18,37],[26,33],[16,27],[9,24],[31,27],[34,30],[29,19]],flyNext=()=>FLIES[[0,1,2,3,4,5,6,7].find(i=>!flag('c11_f'+i))]||[23,25];
defQuest('c11',{text:'Follow the glowing root south',map:'underroot',at:[24,24]});
defQuest('c11_echo',{text:()=>`Listen to the three whispering stones (${echoN()} of 3)`,map:'underroot',at:()=>'st_'+echoNext()});
defQuest('c11_door',{text:()=>CH11.tuneAt?'Touch the mushrooms in the same order':'Go south to the humming root door',map:'underroot',at:()=>CH11.tuneAt&&(CH11.testing()||CH11.oops>1)?'sing'+CH11.HUM[CH11.tuneI||0]:'knot'});
defQuest('c11_old',{text:'Get past whoever is snoring',map:'underroot',at:'seventeen'});
defQuest('c11_four',{text:'Follow the little lights south',map:'underroot',at:[23,95]});
defQuest('c11_mother',{text:()=>flag('c11_met')?'Lie down in your old bed, to the east':'Find out who is humming',map:'heart',at:()=>flag('c11_met')?'bed':[18,17]});
defQuest('c11_night',{text:()=>flyN()?`Fireflies in the jar (${flyN()} of 8)`:'Walk into fireflies to catch them',map:'hollow_past',at:()=>flyNext()});
defQuest('c11_warden',{text:'Hide in the tall grass!',map:'hollow_past',at:[30,18]});
defQuest('c11_tag',{text:'Make his label, at the stump',map:'hollow_past',at:[22,13]});
defQuest('c11_prac',{text:'Practice battle with Jesse',map:'hollow_past',at:'jkid'});
defQuest('c11_cap',{text:'Find something shiny in the mud',map:'hollow_past',at:()=>['g1','g2','g3'].find(k=>!flag('c11_'+k))||'g1'});
defQuest('c11_hail',{text:'Crown him, at the stump',map:'hollow_past',at:'pjar'});
defQuest('c11_light',{text:'Jump into the light! Get him back!',map:'hollow_past',at:[23,12]});
defQuest('c11_jesse',{text:'There is somebody behind you',map:'heart',at:'jesse'});
defQuest('c11_tape',{text:'Pull the red tape off her root',map:'heart',at:'tape'});
defQuest('c11_bless',{text:'Ask her if King can sign',map:'heart',at:[18,14]});
defQuest('c11_up',{text:'Go west, and climb up the well',map:'wishwell',at:[12,1]});
defQuest('c11_dawn',{text:'Morning',map:'mosswick',at:'green'});

// ══ UNDERROOT ═════════════════════════════════════════════════
/** Which way something is from where you're standing, in one word. So nobody down here ever points the wrong way. */
const way11=(x,y)=>{const p=World.player,dx=x-p.x,dy=y-p.y,a=Math.abs(dx),b=Math.abs(dy);return(b*2>=a?dy<0?'north':'south':'')+(a*2>=b?dx<0?'west':'east':'');};
const STONES11={pip:[6,36],duo:[39,36],rey:[22,53]},listed=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l[l.length-1];
const stonesLeft=()=>listed(['pip','duo','rey'].filter(k=>!flag('c11_e_'+k)).map(k=>'one *'+way11(...STONES11[k])+'*'));
/** What anybody in the Underroot can tell you about the way, for as long as you still need it. */
const wayDown=()=>{const q=G.quest;if(q==='c11_door'&&flag('c11_sang'))return['The door made of *roots* wants a tune. It\'s *'+way11(22,60)+'* of here.','Touch the mushrooms next to it, in this order: *'+tuneOrder()+'*.'];return q==='c11'?'The light runs *south*, down the big root. Follow *that*.':q==='c11_echo'?'Some of the big stones *whisper*. Go listen. There\'s '+stonesLeft()+'.':q==='c11_door'?'All the light is running to a door made of *roots*. It\'s *'+way11(22,60)+'* of here.':['c11_old','c11_four','c11_mother'].includes(q)?'Go through the root door, then keep going *south*. Somebody *very* big is humming.':'';};
async function pointOn(s,who,first){const w=wayDown();if(w)await s.say(who,[first].concat(w));}
CH11.HUM=[0,1,2,3,4];                       // the order they are sung in; where they stand is another matter
// x, y, which stretch of the ribbon, what it says
const LIGHTS11=[[26,77,0,'Hi. It\'s me.'],[30,81,0,'Hi. It\'s me. It\'s raining.'],[35,80,0,'They said to talk normally. So. ...How\'s it going?'],[40,76,0,'I\'m watering your plant. I think it\'s plastic.'],[37,87,1,'I passed my spelling test. You\'d have passed it better.'],
  [32,81,1,'I\'m taller than you now. Sorry.'],[27,87,1,'Happy birthday. I ate your cake. It was going bad.'],[22,82,1,'He ate a whole potato peel. A WHOLE one.'],[17,86,1,'The doctor does his crossword with you. Did you know?'],[12,81,1,'I can\'t come tomorrow.'],[8,87,1,'...I came anyway.'],
  [2,90,2,'I\'ve got something of yours. I\'m looking after him.'],[9,92,2,'I almost told the doctor today.'],[14,87,2,'It was me who shouted.'],[18,93,2,'Hi. It\'s me.']];
const lane11=(p,l)=>l===0?p.y<82:l===1?p.y>81&&p.y<88&&p.x>5:p.y>85&&(p.x<7||p.y>87);
const echo11=(s,id,who,x,y,dir)=>{s.sfx('warp',{v:.5});s.burst([x,y],'spark',18,{c:'#a0fff0',v:1.2});return s.spawn({id,sprite:'echo:'+who,x,y,dir});};
async function echoOut(s,...ids){s.sfx('whoosh',{v:.5});for(const id of ids){s.burst(id,'spark',22,{c:'#a0fff0',v:1.4,g:-.03});s.despawn(id);}await s.wait(24);}
async function echoDone(s,k){setFlag('c11_e_'+k);const n=echoN();s.sfx('chime');await s.wait(20);
  if(n===3&&G.quest==='c11_echo'){await s.wait(20);await s.hum(70);await s.read(['The light runs out of all three stones and away across the floor.','It goes *'+way11(22,60)+'*, to a door made of knotted roots. Your pillbug wants to go *now*.']);s.quest('c11_door');}
  else{World.refresh();if(G.quest==='c11_echo')await s.read(n===2?'The light in this stone comes loose. One more stone is still whispering, *'+way11(...STONES11[echoNext()])+'* of here.':'The light in this stone comes loose. Two more are still whispering: '+stonesLeft()+'.');}}
async function listen(s,first){s.sfx('hum',{v:.35});await s.wait(26);if(first&&!flag('c11_ear')){setFlag('c11_ear');await s.read(['You put your ear to the stone. It\'s warm.','It isn\'t playing back what *happened*. It\'s playing back what somebody *remembers*.']);}}

async function stonePip(s){
  await listen(s,1);if(flag('c11_e_pip')){await s.say('e_pip',pick([['And *then* I went home and had soup.'],['I tell that one the *best*.']]));return;}
  const p=World.player;echo11(s,'e_pip','pip',8,37,'left');await s.wait(20);s.face('player','e_pip');
  await s.say('e_pip',["Okay. So. I've told this a *million* times, so I know it's true."]);
  await s.say('e_pip',['It was the first day. I had a *hundred* bugs. The kid from the coma had none.']);
  const c=await s.choose('e_pip','And I said, "Fight me!" And the kid went all *pale*.',['Is that how it went?','It was one worm']);
  await s.say('e_pip',c?['It was a hundred worms.','In *one worm*.']:["That's how it went. I was *there*."]);
  await s.say('e_pip',"And out he came! *WORM THE MIGHTY!* And behind him... a *DRAGON!*");
  await s.battle({name:'PIP, AS PIP TELLS IT',sprite:'pip',who:'e_pip',team:[['worm',46,{nick:'WORM THE MIGHTY'}],['dragonfly',46,{nick:'A DRAGON'}]],bg:'root',money:700,intro:'ROAR! That was the *worm*.',lose:'And it was a *draw*.'});
  await s.say('e_pip',['And it was a *draw*. That\'s how I tell it.']);await s.wait(30);
  await s.say('e_pip',['And then the kid went off and did everything. And I tell everybody.']);await s.say('e_pip',['I say, "I know them."']);
  await s.wait(20);await echoOut(s,'e_pip');await echoDone(s,'pip');
}
async function stoneDuo(s){
  await listen(s,1);if(flag('c11_e_duo')){await s.say('e_nella',pick(["It was *Deet's* fault."]));await s.say('e_deet','It was *Nella\'s* fault.');return;}
  echo11(s,'e_deet','deet',37,37,'right');echo11(s,'e_nella','nella',41,37,'left');await s.wait(20);s.face('player','e_deet');
  await s.say('e_deet','So we had this kid *cornered*.');await s.say('e_nella','*Every* time. Cornered.');
  await s.say('e_deet',['And then Nella dropped the net.']);await s.say('e_nella',['*Deet* dropped the net.']);await s.say('e_deet','There were *two* nets.');
  const c=await s.choose('e_nella','And the kid said, *super* scary...',['"Boo."','"Is this your net?"']);await s.say('e_deet',c?'"Is this your *net*." I still hear it.':'I had to sit *down*.');
  await s.battle({name:'DEET',sprite:'deet',name2:'NELLA',sprite2:'nella',who:'e_deet',team:[['cockroach',46,{nick:"DEET'S BEST ONE"}],['centipede',46,{nick:"NELLA'S BEST ONE"}],['velvetant',47,{nick:'THE GOOD ONE'}]],bg:'root',money:900,intro:'We were *amazing*, though.',lose:'See? *That* part was Nella.'});
  await s.say('e_nella',['We tell that one at parties.']);await s.wait(24);await s.say('e_deet',['We don\'t tell the one with the *pillbug*.']);await s.wait(30);
  await s.say('e_nella','He was *warm*, Deet.');await s.wait(24);await s.say('e_deet',"...No. We don't tell that one.");await s.wait(20);
  await echoOut(s,'e_deet','e_nella');await echoDone(s,'duo');
}
async function stoneRey(s){
  await listen(s,1);if(flag('c11_e_rey')){await s.say('e_rey','And do you know who *signed my towel?*');return;}
  echo11(s,'e_rey','elrey',19,53,'right');await s.wait(16);s.face('player','e_rey');s.sfx('bell');await s.say('e_rey',['*DAMAS Y CABALLEROS!* Tonight I tell you of the one time I lost!']);
  await s.say('e_rey',['In the red corner! *Nine feet tall!*','Arms like *LEGS!*','Legs like somebody *ELSE\'S* legs!']);
  s.shake(3,30);s.sfx('thud');await s.wait(16);s.shake(4,24);s.sfx('thud');echo11(s,'e_you','you',25,53,'left');await s.wait(16);s.face('player','e_you');await s.emote('player','!',36);
  const c=await s.choose('e_rey','The crowd goes *silent*. A baby is *born*.',["That's ME?","I'm not that tall"]);await s.say('e_rey',c?['In the *story* you are that tall.']:['It is how I *saw* it, little one.']);
  await s.wait(16);await s.say('e_you',['*GRRR,* you said.'],{name:'YOU, NINE FEET TALL'});
  const mine=G.party.filter(b=>b.key!=='king').slice(0,3).map(b=>[b.id,clamp(b.lv-6,38,44),{moves:b.moves.slice(),nick:'THE MIGHTY '+(b.nick||BUGS[b.id].name).slice(0,11)}]);if(!mine.length)mine.push(['stag',45,{nick:'THE MIGHTY STAG'}]);
  await s.battle({name:'YOU, NINE FEET TALL',sprite:'player',who:'e_you',team:mine,bg:'root',music:'champion',money:1000,intro:'I brought all of *your* bugs. We have good *taste*.',lose:'You fall over, very slowly, for about a minute.'});
  s.shake(6,40);s.sfx('thud');s.despawn('e_you');s.burst([25,53],'spark',40,{c:'#a0fff0',v:2});await s.wait(40);
  await s.say('e_rey',['And I went home, and I *wept*. Into a towel. With my own face on it.']);await s.wait(20);await s.say('e_rey',['You had *signed* that towel.','I never told you I kept it.']);await s.wait(20);
  await echoOut(s,'e_rey');await echoDone(s,'rey');
}
async function stoneSal(s){
  await listen(s,1);if(flag('c11_sal')){await s.say('e_sal','Then we had a *picnic*. That part really happened.');return;}
  echo11(s,'e_sal','sal',13,51,'down');await s.wait(16);s.face('player','e_sal');await s.say('e_sal',['Kneel!']);await s.wait(20);await s.say('e_sal',["You don't have to *kneel*. In *my* version you brought sandwiches."]);
  if(!await s.yes('e_sal','Want to do the fight? I *win*, in this one.','Okay!','Maybe later')){await echoOut(s,'e_sal');return;}
  await s.battle({name:'KING SAL, AS SAL TELLS IT',sprite:'sal',who:'e_sal',team:[['waterbug',47],['strider',46],['mosquitoad',48,{nick:'THE ROYAL FROG'}]],bg:'pond',money:1200,intro:'And the crowd said "oooh".',lose:"...That's not how I tell it."});
  await s.say('e_sal',["Funny. It keeps coming out like that.","It's still my favorite. Somebody *visited*."]);setFlag('c11_sal');await echoOut(s,'e_sal');await s.give('nectar',1);
}
async function stoneMargo(s){
  await listen(s,1);const n=['a hoo','a badger','somebody saying there was nobody there'][G.flags.c11_noise-1];
  await s.say('margo',["*Incident report.* Mushroom Hollow. Ten years ago. 10:40 at night."],{name:'MARGO, REMEMBERING'});
  if(n)await s.say('margo',[`"Heard *${n}*. In my opinion it was *very* badly done."`,'"Went home."'],{name:'MARGO, REMEMBERING'});else await s.say('margo',['"Heard a *kssshhh*."','The stone goes fuzzy at that part. Then it clears up again.'],{name:'MARGO, REMEMBERING'});
  await s.wait(20);await s.say('margo',['"*Should have looked.*"'],{name:'MARGO, REMEMBERING'});
}
const stoneOnce=(lines,who)=>async s=>{await listen(s,1);if(who)await s.say(who[0],lines,{name:who[1]});else await s.read(lines);};
const stoneMarshall=async s=>{await listen(s,1);const st=(CH11.md=(CH11.md||0)+1)%3,o={name:'THE DOCTOR, REMEMBERING'};
  if(st===1)await s.say('marshall',['"Not dead." Eight letters.','...*Sleeping.* Ha.'],o);else if(st===2)await s.say('marshall',['You would have gotten that one. You\'d have gotten it *years* ago.'],o);else{await s.say('marshall',['There\'s something I ought to tell you, and I can only say it while you\'re asleep.'],o);await s.wait(40);await s.say('marshall',['...Four across. "Coward." Six letters.'],o);await s.wait(30);await s.say('marshall','*Doctor* fits.',o);}};

// ── the five that sing ──
const CAPS11=[[17,57,1],[19,56,3],[24,55,0],[26,57,4],[27,59,2]];   // x, y, which note
/** The tune in words, by color, and where the new ones stand. All of it is measured from the door, so it's true wherever you are. */
const tuneOrder=()=>['purple, green','purple, green, gold','purple, green, gold, pink, blue'][clamp(G.flags.c11_round||0,0,2)];
const tuneSay=s=>s.read([['Touch the mushrooms in this order: *purple, then green*.','Purple is *north* of the door. Green is *northwest* of it, on the far left.'],['Touch the mushrooms in this order: *purple, green, gold*.','Gold is *east* of the door.'],['Touch the mushrooms in this order: *purple, green, gold, pink, blue*.','Pink is *northwest* of the door, right next to green. Blue is *northeast*, right next to gold.']][clamp(G.flags.c11_round||0,0,2)]);
async function rootDoorTalk(s){
  if(G.quest!=='c11_door'){await s.read(G.quest==='c11_echo'?['Roots, knotted right across the way. They\'re holding hands.','They\'re waiting for the light in the whispering stones. There\'s still '+stonesLeft()+'.']:['Roots, knotted right across the way. They\'re warm.','They\'re waiting for the *light* to get here.']);return;}
  if(!flag('c11_doorsaid')){setFlag('c11_doorsaid');await s.read(['The roots are knotted tight. They\'re *humming*, all together, very low.','Your pillbug rolls up to the nearest mushroom and bumps it with his head.']);}
  await playTune(s);
}
async function playTune(s){const r=G.flags.c11_round||0,n=[2,3,5][r]||5;CH11.tuneI=0;CH11.tuneAt=true;await s.wait(14);
  for(let i=0;i<n;i++){CH11.ringN=i;CH11.ring=22;CH11.note(i);const c=CAPS11.find(c=>c[2]===i);s.burst([c[0],c[1]-1],'note',4,{c:'#fff0a0'});await s.wait(30);}
  CH11.ring=0;if(!flag('c11_sang')){setFlag('c11_sang');await s.read(['The mushrooms light up and sing, one at a time. The roots want *you* to play it back.','Nobody minds if you get it wrong. Touch the *roots* to hear the tune again.']);}
  await tuneSay(s);}
const singTalk=n=>async s=>{CH11.ringN=n;CH11.ring=22;CH11.note(n);const c=CAPS11.find(c=>c[2]===n);s.burst([c[0],c[1]-1],'note',4,{c:'#fff0a0'});
  if(G.quest!=='c11_door')return;if(!CH11.tuneAt){await s.wait(20);await rootDoorTalk(s);return;}
  const r=G.flags.c11_round||0,len=[2,3,5][r]||5;
  if(n!==CH11.tuneI){CH11.oops=(CH11.oops||0)+1;await s.wait(22);s.sfx('deny',{v:.5});await s.read(pick(["That's not the one. The roots don't mind. They sing it again.",'Not quite. The roots sing it for you again.']));await playTune(s);return;}
  CH11.tuneI++;await s.wait(6);if(CH11.tuneI<len)return;
  CH11.oops=0;setFlag('c11_round',r+1);await s.wait(22);
  if(r<2){s.burst('player','spark',20,{c:'#c8a0ff'});s.shake(2,14);s.sfx('rustle');await s.read(r?'Another knot comes undone. The roots are *enjoying* this. One to go: the whole tune, *five* notes.':'One knot comes undone. Two to go. The next tune has *three* notes.');await playTune(s);return;}
  CH11.tuneAt=false;await openDoor(s);};
async function openDoor(s){s.bars(true);await s.pan(23,59,30);await CH11.tune(s,5,i=>{CH11.ringN=i;CH11.ring=22;},20);await s.wait(50);await s.read('There\'s a gap at the end, where a sixth note would go. Nobody sings it.');
  s.shake(3,40);s.sfx('rumble');for(let i=0;i<4;i++){s.burst([21+i,59],'spark',16,{c:'#c8a0ff',v:1.6});s.burst([21+i,59],'puff',3);await s.wait(8);}setFlag('c11_open');World.refresh();s.sfx('bloom',{v:.6});await s.wait(40);await s.camBack(20);s.bars(false);
  await s.wait(10);s.sfx('snore');await s.wait(30);await s.read('The way is open. From the dark just *south* of the door comes a *snore*. A long one.');s.quest('c11_old');}

// ── OLD SEVENTEEN, back in bed ──
/** You can go round the bed. You just can't do it quietly. */
async function sneak17(s){
  await s.read('You tiptoe around the bed. You\'re *very* good at this.');s.sfx('crunch');s.shake(1,6);await s.wait(24);await s.read('You stepped on a *cookie*.');await s.emote('seventeen','!',30);s.face('player','up');
  await s.say('seventeen',["That was *breakfast*. For when I get *up*."]);await s.walk('player',[22,69],{speed:14});s.face('player','up');CH11.snuck=1;await seventeen11(s);}
async function seventeen11(s){
  if(questPast('c11_old')||flag('c11_oldwon')){await s.say('seventeen',flag('gameDone')?["Heard it all worked out.","Sixteen years to go. Keep it *down*."]:['c11_four','c11_mother'].includes(G.quest)?['zzz... follow the little *lights*...','...*south*... all the way down... zzz...']:pick([['zzz'],['...one of you\'s got cold feet...'],["If it's past four o'clock, tell the kid I said *hi* back."]]));return;}
  if(CH11.snuck)CH11.snuck=0;else{await s.emote('seventeen','zzz',40);const c=await s.choose(null,'He\'s in bed. The bed is in the *way*.',['Knock on his shell','Whisper']);
  if(c)await s.wait(40);else{s.sfx('knock');await s.wait(20);}await s.emote('seventeen','!',30);
  await s.say('seventeen',c?["Don't *whisper*. It's *creepy*."]:["Is it seventeen *years* already?"]);}
  const d=await s.choose('seventeen','How long have I been down here?',['About a month','Nearly seventeen years']);await s.say('seventeen',d?["Don't lie to a man in his *bed*."]:['A *MONTH?*',"I just got to the good *part!*"]);
  await s.say('seventeen',["It's like a *bus station* down here. Ants. A guy with a roll of red tape. *You*.",'I put my bed here for the *peace and quiet!*']);
  await s.say('seventeen',["No. I'm not getting up. You'll have to get past me, my *blanket*, and my *pillow*."]);
  await s.battle({name:'OLD SEVENTEEN',sprite:'bug:cicada',who:'seventeen',team:[['silkcocoon',46,{nick:'HIS PILLOW'}],['velvetworm',47,{nick:'HIS BLANKET'}],['cicada',48,{nick:'HIMSELF'}]],bg:'root',money:1700,boss:true,intro:'Pillow! *Get* them.',lose:'...That wore me right *out*.',
    events:[{when:'turn',turn:2,once:true,do:async ui=>{await ui.say('seventeen','Who\'s winning? I had my eyes closed.');}},{when:'hp',below:.45,index:2,once:true,do:async ui=>{await ui.say('seventeen','And another... thing...');ui.status('foe','sleep');await ui.say(null,'OLD SEVENTEEN fell asleep. Right in the middle of a *sentence*.');}}]});
  setFlag('c11_oldwon');await s.wait(20);await s.say('seventeen',['*Perfect.* Now I\'ll sleep like a *log*.']);await s.say('seventeen',['You know those little lights, farther down? They *talk*. I\'ve been hearing them for *years*.']);
  await s.say('seventeen',['Every day. About four o\'clock. *"Hi. It\'s me."*']);await s.wait(30);await s.say('seventeen',['...You get to like it.']);await s.wait(10);
  await s.say('seventeen',"Here. Push the bed over, would you? Careful with my *pillow*. He's had a day.");s.sfx('rumble');s.shake(2,40);{const B=World.objs.filter(o=>/^ch11_(bed|quilt)$/.test(o.type)),e=World.ent('seventeen');for(let i=1;i<=40;i++){const k=5*ease.back(i/40);B.forEach(o=>{o.x=20-k;});if(e)e.px=(22-k)*16;await s.wait(1);}}setFlag('c11_moved');World.refresh();await s.give('jelly',2,{text:'He gave you *2× ROYAL JELLY* from under the mattress!'});await s.say('seventeen',['Now follow the lights, *south*, all the way down. The path wiggles, but there\'s only *one*.']);await s.emote('seventeen','zzz',50);s.quest('c11_four');
}

// ── KNOCK KNOCK ── (deathwatch beetles really do it: head on wood, and wait to be answered)
async function knocker(s){
  if(flag('c11_knock')){await s.say('knocker',['*Knock knock.*']);await s.choose('knocker','...',["Who's there?","It's open!"]);await s.say('knocker',['*Gladys.*']);await s.say('gladys',['...He\'s been doing that since you *left*.']);return;}
  s.sfx('knock');await s.emote('knocker','...',40);await s.say('knocker',['*Knock knock.*']);const c=await s.choose('knocker','...',["Who's there?",'Come in!']);
  await s.emote('knocker','!',30);await s.say('knocker',c?["No, that's... I'm *outside*. We're both outside."]:["...I don't know. Nobody's ever *answered* before."]);
  if(flag('c11_gladys')){await s.say('knocker',['*Who* knocked back? Over *there?*','Four days I\'ve been banging my *head* on this!']);setFlag('c11_knock');await s.jump('knocker');s.sfx('hop');World.refresh();await s.fadeOut(12);World.refresh();await s.fadeIn(12);await s.wait(10);s.sfx('knock');await s.wait(40);s.sfx('knock',{r:1.3});await s.emote('gladys','heart',50);
    await s.say('gladys',["You could have just *shouted*, you know."]);await s.say('knocker',['I was being *romantic*.']);await s.give('growjelly',1,{text:'They both insisted you take a *GROW JELLY*!'});return;}
  await s.say('knocker',["You bang your head on the wood. Then you *listen*. If there's a lady, she bangs *back*.",'Four days. I think I\'m getting a *dent*.']);setFlag('c11_knock0');
}
async function gladys(s){
  if(flag('c11_knock')){await s.say('gladys',["He's got a *joke* now. It's just my name."]);return;}
  await s.say('gladys',["Shh. Hear that? Somebody over there's banging his *head* on something."]);await s.wait(16);s.sfx('knock',{v:.5});await s.wait(40);await s.say('gladys',['I banged back on Tuesday. I don\'t think he *noticed*. He was busy banging.']);
  if(!flag('c11_gladys')){setFlag('c11_gladys');await s.say('gladys',['He\'s a long way *'+way11(11,36)+'* of here. If you see him, tell him I banged *back*.']);}
}
// ── the ant who said I ──
async function surveyor(s){
  const k=G.flags.c11_ant||0;
  if(k===0){await s.say('surveyor',['We are measuring how far down it goes.','So far, the answer is *"really far"*.']);await s.choose('surveyor','We came with two hundred. We went on ahead.',['Where are the rest?','Who\'s "we"?']);await s.wait(20);await s.say('surveyor',['...']);await s.wait(30);await s.say('surveyor',["There's only one of us down here."]);await s.wait(20);await s.say('surveyor',['Of *me*.']);await s.emote('surveyor','!',40);await s.say('surveyor',['I said *ME!*']);setFlag('c11_ant',1);}
  else if(k===1&&questPast('c11_door')){await s.say('surveyor',["I've had an *idea*. All by myself. I've got a *name*."]);await s.wait(16);await s.say('surveyor',["It's *Kevin*."]);setFlag('c11_ant',2);await s.give('coffee',2,{text:'KEVIN gave you *2× COFFEE*! He signed the box "Kevin".'});}
  else await s.say('surveyor',flag('gameDone')?["I went home. Told them about *I*.","There are nine Kevins now. It's getting out of hand."]:k>1?pick([['Kevin thinks you should pack more honey.'],['Kevin is *very tired*. Isn\'t that *great*?']]):['Me. Me me me. It tastes *funny*.']);
  await pointOn(s,'surveyor','I can tell you the way. *Me*. I know it.');
  if(await s.yes('surveyor','I\'ve got supplies for two hundred, and there\'s just *me*. Want some?','Show me','No thanks'))await s.shop(['honeynet','honey','jelly','nectar','coffee','citronella','thornoil','waxcoat'],{title:'EXPEDITION SUPPLIES',keeper:'surveyor'});
}

async function arrive11(s){
  setFlag('noTravel');s.playAs(null);s.bars(true);await s.wait(20);await s.chapter(11,'THE HEART');await s.wait(20);await s.walk('player','d3');s.face('player','down');await s.wait(20);
  await s.read(['You thought it would be *dark* down here. It isn\'t.','The *floor* is glowing. It gets a little brighter wherever you put your feet.']);
  const k=CH11.kingBug(),box=G.box.indexOf(k);await s.wait(10);s.sfx('hop');s.spawn({id:'roly',sprite:'mini:pillbug',x:World.player.x+1,y:World.player.y,dir:'down'});await s.jump('roly',2);await s.wait(16);
  await s.read(box>=0?['Your pillbug is here. You left him at the *Bug Hotel*.','He\'s a little out of breath.']:['Your pillbug is here already. He\'s been *waiting* for you.','He\'s tapping a foot. It takes him a while. He has *fourteen*.']);
  if(box>=0&&G.party.length<PARTY_MAX){G.box.splice(box,1);G.party.push(k);}
  await s.walk('roly','d2',{speed:16});s.face('roly','up');await s.emote('roly','note',40);await s.read(['The glow runs along one big root, *south*, and down into the dark.','Your pillbug looks that way. Then he looks at you. He wants to *follow* it.']);s.despawn('roly');s.companion('mini:pillbug');setFlag('c11_in');s.bars(false);s.rest('underroot',20,6,'down');
}
async function firstRoot(s){
  s.bars(true);s.music(null);await s.wait(20);await s.pan(24,24,40);await s.wait(20);await s.read(['The glow runs along the root to right here. Then it *stops*.','Something has been *eating* it.']);
  s.sfx('quiet');s.spawn({id:'q1',sprite:'big:nullmoth',x:24,y:25,dir:'down'});s.shake(2,24);await s.wait(30);const r=World.ent('companion');if(r){await s.emote(r.id,'!',24);await s.read('Your pillbug gets *in front of you*. Nobody told him to.');}
  await s.camBack(14);s.bars(false);await s.battle({name:'THE QUIET',sprite:'bug:nullmoth',team:[['quietmite',45],['quietmite',45],['nullmoth',46]],bg:'quiet',music:'boss',boss:true,money:0,intro:'...',lose:'...'});
  s.despawn('q1');setFlag('c11_first');await s.bloom();s.bars(true);await s.pan(24,30,50);await s.wait(20);await s.read(['The light thinks about it. Then it goes *on*, and splits three ways.','One goes *'+way11(...STONES11.pip)+'*, one *'+way11(...STONES11.duo)+'* and one straight *'+way11(...STONES11.rey)+'*.','Each one runs to a tall stone. The stones are *whispering*. You\'d have to go right up to them to hear.']);await s.camBack(20);s.bars(false);s.quest('c11_echo');
}
async function galleryEnd(s){setFlag('c11_four');s.music(null);await s.wait(30);await s.read(["The last little light isn't lit.","You wait a little, in case it's just *slow*."]);await s.wait(50);await s.read(["It's nearly four o'clock.",'Just past the light, to the *south*, somebody is *humming*. Somebody very, very big.']);s.quest('c11_mother');s.mapMusic();}

const FALLS11=[[15*16,13*16+15,12,70,'#80f0e0'],[30*16+4,13*16+15,8,60,'#c0a0ff'],[17*16,34*16+12,9,66,'#80f0e0'],[26*16,34*16+12,13,78,'#ffb0e0'],[13*16,77*16+14,10,90,'#80f0e0'],[36*16,77*16+14,0,0,'#c0a0ff'],[7*16,76*16+8,6,60,'#ffd890']].filter(f=>f[2]);
defMap('underroot',{
  name:'UNDERROOT',theme:'root',music:'underroot',bg:'root',weather:'spores',light:'#5c5890',lantern:58,voidColor:'#1c2050',start:[23,3],startDir:'down',nofollow:true,
  get norun(){return !flag('c11_four')&&World.map===this&&World.player&&World.player.y>75;},
  gates:{top:[23,3],heart:[23,93]},rows:R11.underroot,backdrop:CH11.web(false),
  quiet:()=>false,quietZone:(x,y)=>!flag('c11_first')&&y>19&&y<30?clamp((y-19)/3,0,1):0,
  update(){CH11.tick();if(CH11.ring>0)CH11.ring--;const p=World.player;if(p.y>74&&!Script.running)LIGHTS11.forEach(([x,y,l,t],i)=>{if(!CH11.lit[i]&&lane11(p,l)&&Math.abs(p.px/16-x)<1.6&&Math.abs(p.py/16-y)<4){CH11.lit[i]=1;CH11.note([0,1,2,3,4][i%5],.6);World.burst(x*16+8,y*16-8,'spark',10,{c:'#fff0a0',v:.8,g:-.02});if(!flag('c11_four')||flag('c11_done'))CH11.say(clamp(x*16+8,118,46*16-118),Math.min(p.py-26,y*16-14),t,{w:200});}});},
  onStep(x,y){const k=World.kind(x,y);if(k==='myc'||k==='planks'||k==='moss')CH11.tread(x,y);},
  drawUnder(g,cx,cy,t){g.drawImage(CH11.rim(this),0,0);CH11.falls(g,FALLS11,t);CH11.stepDraw(g);},drawOver:()=>CH11.drawFloats(),
  lights(glow,t){CH11.stepLight(glow);CH11.echoLight(glow);for(const[x,y,w,h,c]of FALLS11){glow(x,y+8,34+w*2,c,.9);glow(x,y+h*.4,30+w*2,c,.5);}CH11.floatLight(glow);LIGHTS11.forEach(([x,y],i)=>{if(CH11.lit[i]||flag('c11_four'))glow(x*16+8,y*16-2,50,'#ffdc88',1);});if(CH11.ring>0){const c=CAPS11.find(c=>c[2]===CH11.ringN);if(c)glow(c[0]*16+8,c[1]*16,90,'#ffffff',CH11.ring/22);}
    // the long cracks in the dark: her light, coming up from below
    for(const[x,y,r]of[[14,16,70],[33,17,60],[22,38,90],[10,79,80],[34,90,90],[24,87,80]])glow(x*16,y*16,r*(1+.06*Math.sin(t*.03+x)),'#4878b8',.6);},
  exits:[{x:20,y:0,w:7,h:1,to:'formica',at:MAPS.formica&&MAPS.formica.gates.deep?'deep':'gate',dir:'down',if:()=>!!MAPS.formica},{x:21,y:97,w:5,h:1,to:'heart',at:'start',dir:'up',fixed:1}],
  objects:[
    ['spore_lamp',18,4,{}],['glow_cap',29,4,{c:'mint'}],['glow_cap',15,9,{c:'pink'}],['root_pillar',13,9,{}],['root_pillar',31,2,{}],['log',29,8,{text:'A twig. From down here it\'s a *fallen tree*.'}],
    ['campfire',19,6,{text:'It isn\'t a fire. It\'s a mushroom doing its *best*.',label:'Warm up',talk:async s=>{await s.read('It isn\'t a fire. It\'s a mushroom doing its best. It\'s nice and warm.');s.heal();s.rest('underroot',20,6,'down');await s.read('Everybody feels better.');}}],
    ['ch11_slip',27,24,{talk:async s=>{await s.read(['Every cave has one. This one is *stone*.','*"SORRY WE MISSED YOU. We called on: A TUESDAY. Nobody was in. It was mostly LICHEN."*','*"Your parcel has been left: WHEREVER IT LANDED."*']);if(!flag('c11_slip')){setFlag('c11_slip');await s.read('It has been here for *four hundred million years*. You\'re the first to read it.');}}}],
    ['root_pillar',15,22,{}],['root_pillar',30,22,{}],['spore_lamp',20,29,{c:'mint'}],['bones',17,25,{text:'A very old trilobite. It has a *pen* in its mouth.'}],
    // three stones on the road
    ['echo_stone',6,36,{id:'st_pip',bug:'worm',label:'Listen',talk:stonePip}],['echo_stone',39,36,{id:'st_duo',bug:'cockroach',label:'Listen',talk:stoneDuo}],['echo_stone',22,53,{id:'st_rey',bug:'hercules',label:'Listen',talk:stoneRey}],
    // and the ones off it
    ['echo_stone',12,50,{bug:'waterbug',label:'Listen',talk:stoneSal}],['echo_stone',4,49,{label:'Listen',talk:stoneMargo}],['echo_stone',30,34,{label:'Listen',talk:stoneOnce(['The stone is *snoring*.','It sounds like somebody with ten years to catch up on.'])}],['echo_stone',41,49,{label:'Listen',talk:stoneMarshall}],
    ['echo_stone',30,65,{label:'Listen',talk:stoneOnce(['This one\'s *yours*. It\'s just somebody breathing.','It goes on for ten years. Then it says: *"...is it still Tuesday?"*'])}],['echo_stone',14,33,{label:'Listen',talk:stoneOnce(['*"Truffle,"* says the stone, with great feeling. *"Truffle. TRUFFLE. ...Boot."*'],['pig','THE PIG, REMEMBERING'])}],
    ['spore_lamp',9,35,{c:'pink'}],['spore_lamp',36,35,{c:'violet'}],['spore_lamp',18,45,{}],['spore_lamp',27,45,{c:'mint'}],['glow_cap',3,38,{c:'mint'}],['glow_cap',42,38,{c:'gold'}],['glow_cap',4,46,{c:'pink'}],['glow_cap',41,46,{c:'violet'}],
    ['root_pillar',16,34,{}],['root_pillar',27,41,{}],['root_pillar',0,46,{}],['mushroom_giant',9,30,{}],['crystal',38,34,{}],['crystal',2,48,{}],['dewdrop',29,48,{text:'A drop of water the size of a *sofa*. You can see yourself in it, upside down, waving.'}],['dewdrop',14,44,{text:'It wobbles when you hum at it.'}],
    ['ch11_lid',33,51,{if:'!c11_lid',talk:async s=>{await s.read(['There\'s a round door in the floor. It says *PUSH*.']);if(!await s.yes(null,'Push it?','Push','Do not push'))return;s.sfx('door');await s.wait(16);const r=await s.wild('trapdoor',47,{bg:'root'});setFlag('c11_lid');World.refresh();await s.read(r==='caught'?'The door says *PUSH* on this side, too.':'Behind the door is a hallway, a coat rack and a snack.');await s.give('nectar',1);}}],
    ...CAPS11.map(([x,y,n])=>['ch11_sing',x,y,{id:'sing'+n,n,talk:singTalk(n),light:{x:8,y:-16,r:52,c:['#c090ff','#90ffe0','#ffd878','#ff9cd4','#90c8ff'][n],a:.95}}]),
    ['roots_arch',19,60,{}],['ch11_knot',20,61,{id:'knot',if:'!c11_open',talk:rootDoorTalk}],
    ['ch11_bed',20,66,{if:'!c11_moved',solid:['####','####','##.#'],label:'Knock',talk:s=>seventeen11(s)}],['ch11_bed',15,66,{if:'c11_moved',solid:['####','####','##.#'],label:'Talk',talk:s=>seventeen11(s)}],['ch11_quilt',20,68,{if:'!c11_moved',z:69.2}],['ch11_quilt',15,68,{if:'c11_moved',z:69.2}],['sign',18,64,{text:['*DO NOT DISTURB.* BACK IN 17 YEARS.','Underneath: *"YES, STILL."*']}],['spore_lamp',14,66,{}],['glow_cap',31,70,{c:'violet'}],['bottlecap',27,69,{text:'The big cicada uses this bottlecap as a *bathtub*.'}],['root_pillar',13,63,{}],['root_pillar',30,61,{}],
    ...LIGHTS11.map(([x,y,l,t],i)=>['ch11_light',x,y,{n:i,talk:async s=>{await s.say('jesse',t,{name:'JESSE, REMEMBERING'});}}]),
    ['ch11_light',21,95,{n:99,if:()=>!flag('c11_apol'),text:"This one isn't lit yet."}],['ch11_light',21,95,{n:0,if:'c11_apol',talk:async s=>{await s.say('jesse','Hi. It\'s *us*.',{name:'THE LAST ONE'});}}],
    ['pickup',31,9,{item:{id:'jelly',flag:'c11_i1'},if:'!c11_i1'}],['pickup',4,40,{item:{id:'growjelly',flag:'c11_i2'},if:'!c11_i2'}],['pickup',43,37,{item:{id:'honeynet',n:3,flag:'c11_i3'},if:'!c11_i3'}],['pickup',13,71,{item:{id:'nectar',n:2,flag:'c11_i4'},if:'!c11_i4'}],['pickup',33,27,{money:900,flag:'c11_i5',if:'!c11_i5'}],
  ],
  npcs:[
    {id:'surveyor',sprite:'mini:weaver',x:27,y:6,dir:'left',talk:surveyor},{id:'seventeen',sprite:'big:cicada',x:22,y:68,dir:'left',noturn:true,if:()=>!flag('c11_moved'),talk:seventeen11},{id:'seventeen',sprite:'big:cicada',x:17,y:68,dir:'right',noturn:true,if:'c11_moved',talk:seventeen11},
    {id:'knocker',sprite:'mini:watchbeetle',x:()=>flag('c11_knock')?36:11,y:()=>flag('c11_knock')?50:36,dir:'right',talk:async s=>{await knocker(s);await pointOn(s,'knocker','With my head on the wall all day, I hear *everything*.');}},{id:'gladys',sprite:'mini:watchbeetle',x:37,y:50,dir:'left',talk:async s=>{await gladys(s);await pointOn(s,'gladys','You hear all sorts of things through *wood*, dear.');}},
  ],
  triggers:[{x:18,y:21,w:12,h:2,once:'c11_firstT',if:()=>G.quest==='c11'&&!flag('c11_first'),run:async s=>{await firstRoot(s);}},
    {x:12,y:71,w:22,h:2,if:()=>G.quest==='c11_old'&&!flag('c11_oldwon'),run:sneak17},{x:20,y:94,w:6,h:2,if:()=>G.quest==='c11_four',run:galleryEnd}],
  wild:{n:7,terrain:'tall',list:[['glowworm',44,47,3],['watchbeetle',44,46,2],['velvetworm',44,47,3],['molecricket',44,47,2],['springtail',43,46,2],['millipede',44,46,1],['trapdoor',46,47,.5]]},
  onLoad(){if(!flag('c11_in')&&G.quest==='c11')Script.run(arrive11);},
  async onEnter(s){CH11.steps=[];CH11.floats=[];CH11.tuneAt=false;if(!flag('c11_four'))CH11.lit={};if(!flag('c11_in')&&G.quest==='c11')await arrive11(s);},
});

// ══ THE HEART ═════════════════════════════════════════════════
const COURT11=[['moss','#58b04c','The Court of Moss. A small green light, very *upright*.'],['ripple','#3c94e0','The Court of Ripples. It won\'t hold still.'],['spore','#d070c0','The Court of Spores. It *giggles*.'],['cloud','#98a8f8','The Court of Clouds. You have to look *up* at it, even though it\'s down here.'],['honey','#f0b428','The Court of Honey. It says "dear".'],['dune','#e08848','The Court of Dunes. It\'s warm on one side.'],['neon','#f05090','The Court of Neon. It *winks* at you.'],['colony','#c0583c','The Court of the Colony. It is several lights, holding hands.']];
const ORB11=[[5,12],[7,19],[11,21],[14,22],[22,22],[25,21],[29,19],[34,15]];
async function meetMother(s){
  s.bars(true);s.music(null);await s.wait(20);await s.walk('player',[18,16],{speed:16});s.face('player','up');await s.pan(18,8,90);await s.wait(50);s.sfx('hum',{v:.6});await s.wait(60);s.music('mother');
  await s.say('mother','hello, small one.');await s.wait(50);await s.say('mother','you grew.');await s.wait(50);await s.say('mother','i kept you as long as i could.');await s.wait(30);
  const c=await s.choose('mother','',['Who are you?','Are you... the mushrooms?']);await s.say('mother',c?'yes. all of them.':"i'm the mushrooms.");await s.wait(20);await s.say('mother',"it's a lot of *hats*.");await s.wait(20);
  await s.say('mother',['i was a parcel, once. i was for somebody else.','but they left me *here*. it was empty. i was lonely, so i grew some things.','and now there\'s *everybody*.']);await s.wait(16);
  await s.say('mother',["now they want me *back*. they sent a form."]);await s.wait(16);await s.say('mother',['i was counting the hours until they come for me. there were six hundred and *three* left.','then i heard your *pillbug* hum. i think i said "oh".']);
  const r=World.ent('companion');if(r){await s.camBack(30);await s.emote(r.id,'heart',50);await s.pan(18,8,30);}
  await s.say('mother',['you came to ask me something. the answer\'s yes.','but you don\'t know what you\'re asking yet. you were too *little* to remember.']);
  const d=await s.choose('mother','i can show you what happened that *night*. do you want to see?',["Yes","I don't remember it"]);if(d)await s.say('mother','no. you were *busy*. i remember it.');
  await s.say('mother',['they had the outside of you upstairs, in a bed. i had the *rest*.',"i kept your old bed the right size. it's *you* that keeps changing.","it's just *east* of you, with the little lights over it. go lie *down*."]);setFlag('c11_met');await s.camBack(30);s.bars(false);
}
async function lieDown(s){
  if(G.quest!=='c11_mother'){await s.read(flag('gameDone')?['Ten little lights on strings. She put one up every year.','There\'s an eleventh now. It\'s *facing the door*.']:['The cocoon. There\'s still a dent in it.','Ten little lights hang over it, on strings. She put one up every *year*.']);return;}
  if(!flag('c11_met')){s.face('player','up');await s.say('mother','small one. hello *first*.',{pic:'mother'});await meetMother(s);return;}
  if(!await s.yes(null,['The cocoon is torn down the front, from the *inside*. Your blanket is still in it.','Lie down?'],'Lie down','Not yet'))return;
  s.bars(true);await s.walk('player',[27,15],{speed:18});await s.wait(10);s.sfx('hop');CH11.inbed=1;s.face('player','down');s.burst('player','puff',4);await s.wait(20);await s.read('It fits. It smells like *rain*, and a tiny bit like *bandages*.');await s.wait(30);const r=World.ent('companion');if(r){s.sfx('hop',{r:1.3});r.hidden=true;}if(r)await s.read('Your pillbug climbs in after you and turns around three times, like a very small dog.');s.heal();if(G.party.length>1)await s.read('Then everybody else gets in. It\'s like a *bus*. A very well *rested* bus.');
  await s.wait(20);await s.say('mother',"i'll start where *you* come in.",{pic:'mother'});await s.wait(20);s.music('memory');await s.fadeOut(80,'#ffe8f0');s.bars(false);CH11.inbed=0;World.player.z=0;await enterPast(s);
}
// Everything they said to each other. Kept short on purpose.
async function jesseNear(s,dx,dy){const p=World.player,x=p.x+dx,y=p.y+dy;await s.walk('jesse',[x,y],{speed:14}).catch(()=>{});const j=World.ent('jesse');if(j&&(j.x!==x||j.y!==y))s.place('jesse',x,y,'right');s.face('jesse','player');s.face('player','jesse');}
async function apology(s){
  UI.toasts=[];s.bars(true);s.spawn({id:'jesse',sprite:'jesse',x:18,y:28,dir:'up'});s.face('player','down');await s.wait(40);await s.pan(18,22,50);await s.wait(20);
  await s.read('Somebody is standing at the edge of the light, holding their hat in both hands.');await s.wait(30);await s.walk('jesse','u5',{speed:22});await s.wait(40);
  await s.say('jesse','Hi. It\'s me.');await s.wait(20);const c=await s.choose(null,'',['Hi. It\'s me.',"You're late. It's past four."]);await s.wait(20);
  if(c===0){await s.say('jesse','...That\'s *my* line.');}else{await s.say('jesse',['There was a *line*. It was all ants.']);}
  setFlag('c11_apol0');await s.camBack(30);await jesseNear(s,-2,0);s.face('jesse','player');s.face('player','jesse');await s.wait(30);
  await s.say('jesse',['Iris had another shrinking mushroom. I asked her which side to *eat*. *Four times*.','Then I came down after you.']);await s.say('jesse',['I walked past all those little lights. They\'re all *me*, saying hi. Every day, for ten years.','I didn\'t know anybody was *saving* them.']);await s.wait(50);
  await s.say('jesse','It was me who shouted.');await s.wait(40);
  await s.say('jesse',['They only wanted a king to *sign* for something. Iris told me.','And I stood in a field and *yelled* that we *had* one.']);await s.wait(40);
  const d=await s.choose(null,'',['I said "louder"','It was a really good shout']);
  if(d)await s.say('jesse',['It *was*, wasn\'t it.']);else await s.emote('jesse','?',40);
  await s.wait(24);await s.say('jesse',d?["You said \"louder\". I'd forgotten that. You kept saying *louder*."]:['You did, didn\'t you. *Three times.*']);await s.wait(40);await s.say('jesse',["I've been telling it wrong. For *ten years*. I always leave you out of it."]);await s.wait(30);
  await s.say('jesse',[flag('c11_take')?'You said "take him". So I took him. I don\'t think I did anything *else*.':'You said "look after him". So I did. I don\'t think I did anything *else*.']);await s.wait(16);
  await s.say('jesse',['I had a whole speech ready, at the Hollow. And then there you *were*, and I gave you a *lunchbox*.']);await s.wait(20);await s.say('jesse',['I filed the air holes smooth, though. The ones in the jar had *edges*.']);await s.wait(60);
  await s.say('jesse',"I'm sorry.");await s.wait(80);
  const e=await s.choose(null,'',['(Cry.)','Ten years, and you didn\'t bring a snack?']);
  if(e===0){s.music(null);await s.wait(30);s.emote('player','sweat',90);await s.wait(50);s.emote('jesse','sweat',90);await jesseNear(s,-1,0);await s.wait(90);await s.read('It takes a while. Nobody\'s counting.');await s.wait(40);await s.say('jesse',['...You\'ve got mushroom on your *face*.']);await s.wait(20);await s.read(['So does *Jesse*.']);}
  else{await s.wait(40);await s.emote('jesse','...',50);await s.say('jesse','I brought potato peel.');await s.wait(30);await s.say('jesse',['It\'s not for *you*. It\'s for *him*.']);await s.wait(20);s.emote('player','note',60);s.emote('jesse','note',60);s.sfx('chatter');await s.wait(70);await s.read(['You laugh until it turns into the other thing.','Then it turns back.']);}
  s.music('mother');await s.wait(40);
  if(flag('c7_done')||questPast('c11')){await s.read(["You tell Jesse what the camel man said to tell them.",'*"They dig all right."*']);await s.wait(30);await s.say('jesse',['...He gave me his *good* shovel. He used a frying pan.']);await s.wait(20);}
  setFlag('c11_apol');await scrap(s);
}
async function scrap(s){
  if(!World.ent('jesse'))s.spawn({id:'jesse',sprite:'jesse',x:World.player.x-1,y:World.player.y,dir:'right'});s.bars(true);
  CH11.shoe=1;World.refresh();s.sfx('drop');await s.wait(20);await s.read('Jesse puts something down in front of you. It\'s a small red shoe with a *star* on it. The left one.');
  const h=await s.choose('jesse','The ants made me fill out a *form* to bring this in.',["The other one's a house","It won't fit me"]);await s.wait(16);
  if(h===0){await s.emote('jesse','?',50);await s.read(['You explain about the other shoe. Then you explain it *again*.']);await s.say('jesse',['...So somebody\'s been taking *care* of it.']);}else await s.say('jesse',['It wouldn\'t fit *anybody*. Look at the size of it. Look how *little* that is.']);
  await s.wait(30);await s.say('jesse',['And there\'s this. The shoe, this, and *him*. That\'s all I managed to hold on to.']);await s.wait(16);await close11(s,'ch11_scrap');await s.wait(16);await s.read(['It\'s a corner of a label, gone soft from being held.','There\'s a *K* on it. It\'s backwards. It\'s in *your* writing.']);
  await s.say('jesse',["The rest of it's in a box at the doctor's, I think. It just says *ING*."]);await s.wait(30);
  s.companion(null);s.sfx('hop');const p=World.player;s.spawn({id:'roly',sprite:'mini:pillbug',x:p.x,y:p.y+1,dir:'up'});await s.jump('roly',2);await s.wait(30);s.face('player','down');s.face('jesse','roly');
  await s.say('jesse',['He\'s been waiting for you to remember his *name*.']);await s.wait(30);await s.say('jesse',["I tried his *crown* on him every birthday. He just tipped it off. *Every* time.",'*You* do it.']);
  await s.give('bottlecap',1,{text:'Jesse gave you a *BOTTLECAP*. It\'s been polished every day for ten years.'});await s.wait(16);await close11(s,{name:'ch11_crown',arg:{again:1}});
  await crownKing(s);
}
async function crownKing(s){
  s.music(null);await s.wait(30);const k=CH11.kingBug();
  if(k){const i=G.box.indexOf(k);if(i>=0){G.box.splice(i,1);if(G.party.length>=PARTY_MAX){let j=G.party.length-1;const out=G.party.splice(j,1)[0];G.box.push(out);await s.read(`*${bugName(out)}* has gone up to the *Bug Hotel*, to make room. Nobody asked. They just *went*.`);}G.party.push(k);}
    const top=Math.max(...G.party.map(b=>b.lv));while(k.lv<top)k.lv++;k.xp=0;}
  await s.read('1, 2, and...');await s.wait(40);s.sfx('pop');await s.read('...*Poof!*');await s.wait(20);await s.read('*PILLBUG* forgot being called PILLBUG.');await s.wait(40);await s.read('And...');await s.wait(50);s.burst('roly','star',40,{c:'#ffe890',v:2});s.flash('#fff0c0',30);s.sfx('fanfare');
  if(k){k.nick='KING';if(!k.moves.includes('All Hail')){const mv=k.moves;if(mv.length<4)mv.push('All Hail');else{let w=0,b=1e9;mv.forEach((m,i)=>{const v=moveWorth(m,'BEETLE');if(v<b&&m!=='Curl Up'){b=v;w=i;}});mv[w]='All Hail';}}k.hp=statsOf(k).hp;k.status=null;}
  await s.read('*KING* remembered *ALL HAIL!*');setFlag('c11_king');await s.wait(20);s.music('mother');await s.say('mother','oh. *there* he is.');await s.wait(20);await s.say('jesse',['All hail.'],{});await s.wait(30);await s.say('jesse',['...I did that one *quietly*.']);await s.wait(20);
  await theTape(s);
}
async function theTape(s){
  s.music(null);s.shake(4,50);s.sfx('rumble');await s.wait(40);s.sfx('whoosh');await s.wait(20);setFlag('c11_tapeon');World.refresh();await s.pan(30,14,40);s.shake(3,30);s.sfx('stamp');await s.wait(40);await s.say('mother','oh. they\'re early.');await s.read('Something red is winding itself around one of her roots. It\'s got a *label* on it.');
  await s.camBack(24);await s.say('jesse',['Is that... *tape?*','It\'s on that big root, right there, *'+way11(31,13)+'*. Come on. Let\'s pull it *off* her.']);s.despawn('roly');s.despawn('jesse');CH11.shoe=0;World.refresh();s.companion('jesse');s.music('boss');s.bars(false);s.quest('c11_tape');
}
async function tapeFight(s){
  if(G.quest!=='c11_tape'){await s.read('*"RETURN TO SENDER."* It\'s holding on very tight.');return;}
  s.face('player','tape');await s.read(['*"RETURN TO SENDER. DO NOT BEND. DO NOT ASK."*','It turns around. The label is its *face*.']);await s.say('jesse',['Together? We used to be *pretty good*.']);
  await s.battle({name:'THE RED TAPE',sprite:'bug:redtape',team:[['stamptick',48,{nick:'THE STAMP'}],['holebeetle',48,{nick:'THE HOLE PUNCH'}],['redtape',50,{nick:'THE RED TAPE'}]],ally:{name:'JESSE',sprite:'jesse',bug:['hornet',49]},bg:'heart',music:'boss',boss:true,money:2600,intro:'Please hold.',lose:'Your call was important to us.',
    events:[{when:'start',once:true,do:async ui=>{await ui.say('jesse','Does it have a *form* on it? I hate forms.');}},{when:'faint',index:1,once:true,do:async ui=>{await ui.say('mother','watch the root, please. i\'m *using* it.');}},{when:'hp',below:.5,index:2,once:true,do:async ui=>{await ui.say('jesse','Let *him* have a turn. I\'ll do the shouting.');}}]});
  setFlag('c11_tapeoff');s.sfx('bloom');s.flash('#fff0e0',30);for(let i=0;i<5;i++){s.burst([31,14],'leaf',16,{c:'#e04848',v:2});await s.wait(6);}World.refresh();s.mapMusic();await s.wait(30);await s.say('jesse',['I did the shouting. Did you hear me? I did it at a *sensible volume*.','Okay. Back to her, just *west*. Go ask her if he can *sign*.']);s.quest('c11_bless');
}
async function blessing11(s){
  s.bars(true);await s.walk('player',[18,15],{speed:14});s.face('player','up');await s.pan(18,9,50);await s.say('mother','that was loud. i *liked* it.');await s.wait(20);await s.say('mother','all right. *ask* me.');
  const c=await s.choose(null,'',['Can he sign for you?','Do you want to stay?']);
  if(c===0){await s.say('mother',['who, *him?*']);await s.wait(30);await s.say('mother',['yes. i think he\'s the only one who should.']);}else{await s.wait(30);await s.say('mother',['nobody ever asked me that.']);await s.wait(40);await s.say('mother','yes. very much.');}
  await s.wait(20);await s.say('mother',["i'd like to *stay* here, if that's all right. i've put down *roots*."]);await s.wait(50);await s.say('mother',["that was a joke. i've had four hundred million years to work on it."]);await s.wait(20);
  s.sfx('chime');s.burst('player','spark',40,{c:'#c8fff0',v:1.5});await s.give('blessing',1);await s.wait(16);
  s.sfx('hum');for(const[x,y]of ORB11){s.burst([x,y-1],'star',12,{c:'#ffffff'});await s.wait(5);}await s.say('mother',["and look after your eight *crests*. they're not just *badges*, you know."]);await s.choose(null,'',['What are they?',"They're not?"]);await s.say('mother',["i won't tell. it's a *good* secret."]);await s.wait(20);
  await s.say('mother',['the way you came is a long climb. there\'s a shorter way up, just *west* of me.','people keep dropping *money* down it.']);s.sfx('rumble');s.shake(2,30);setFlag('c11_blessed');World.refresh();await s.pan(4,15,40);await s.wait(40);await s.camBack(30);
  await s.say('mother',['goodnight, small one.']);await s.wait(30);await s.say('mother',["...don't worry. you don't have to *sleep* this time.","now go *west*, and climb *up*."]);s.bars(false);s.quest('c11_up');
}
async function motherTalk(s){
  if(G.quest==='c11_mother'&&!flag('c11_met')){await meetMother(s);return;}
  if(G.quest==='c11_bless'){await blessing11(s);return;}
  if(flag('gameDone')){await s.say('mother',pick([['hello, small one. there are so many of you *singing* up there now.'],['i\'m not counting anything anymore. it\'s *nice*.'],['tell the ants i said there\'s no rush.']]));if(await s.yes('mother','do you want to see the fireflies again?','Yes','Not today')){s.music('memory');await s.fadeOut(60,'#ffe8f0');G.flags.c11_visit=1;setFlag('noTravel');await enterPast(s);}return;}
  await s.say('mother',G.quest==='c11_mother'?"your old bed is just *"+way11(27,15)+"*, with the little lights over it. go lie *down*.":G.quest==='c11_tape'?"it's only pinching. it's on my *east* root. take your time.":G.quest==='c11_up'?"the short way up is just *west* of me. keep climbing until you see *sky*.":pick([["you've got your whole life to get to bed."],['that boat you were on, in the sky. that was *my* idea.'],["people say mushrooms want to take over the world. mostly we just want to *sit*."]]));
}
defMap('heart',{
  name:'THE HEART',theme:'root',music:()=>G.quest==='c11_tape'?'boss':'mother',bg:'heart',weather:'spores',light:'#8c7cb4',lantern:60,voidColor:'#3c2c68',start:[18,29],startDir:'up',nofollow:true,
  gates:{start:[18,29],well:[6,15],bed:[27,16]},rows:R11.heart,backdrop:CH11.web(true),
  update(){CH11.tick();if(CH11.inbed){const p=World.player;p.z=27;p.vz=0;}},onStep(x,y){const k=World.kind(x,y);if(k==='myc'||k==='moss')CH11.tread(x,y);},drawUnder(g,cx,cy,t){g.drawImage(CH11.rim(this),0,0);CH11.stepDraw(g,'#ffe0f0');},drawOver:()=>CH11.drawFloats(),
  lights(glow,t){CH11.stepLight(glow,'#f8a8d8');COURT11.forEach(([id,c],i)=>{const[x,y]=ORB11[i];if(hasCrest(id)||flag('c11_done'))glow(x*16+8,y*16-8,46+Math.sin(t*.04+i)*4,c,.95);});for(const[x,y,r]of[[6,24,80],[31,25,80],[19,28,60]])glow(x*16,y*16,r,'#8858b0',.6);},
  exits:[{x:16,y:31,w:6,h:1,to:'underroot',at:'heart',dir:'up'},{x:2,y:13,w:2,h:5,to:'wishwell',at:'bottom',dir:'up',if:'c11_blessed'}],
  objects:[
    ['heart_mother',12,5,{id:'mum',label:'Talk',talk:motherTalk}],['cocoon_empty',26,12,{id:'bed',label:'Look',talk:lieDown}],['ch11_parcel',6,11,{talk:async s=>{await s.read(['A cardboard box the size of a *church*. It\'s nearly all moss now.','The label says *"INNER BOX. LIVING THINGS. THIS WAY UP."*']);await s.read('It landed the other way up.');}}],
    ...COURT11.map(([id,c,t],i)=>['ch11_court',...ORB11[i],{c,i,text:t}]),
    ['ch11_shoe',26,17,{if:()=>!!CH11.shoe}],['ch11_tape',30,12,{id:'tape',if:()=>flag('c11_tapeon')&&!flag('c11_tapeoff'),talk:tapeFight}],['root_pillar',30,12,{if:()=>!(flag('c11_tapeon')&&!flag('c11_tapeoff'))}],
    ['roots_arch',1,13,{if:'!c11_neverr',z:14}],['ch11_knot',2,16,{if:'!c11_blessed',text:['Roots, wound up tight. You can feel *air* coming through. It smells like rain and old coins.','They\'re *her* roots. Only she could open them.']}],
    ['glow_cap',4,18,{c:'pink'}],['glow_cap',32,17,{c:'pink'}],['spore_lamp',15,24,{c:'pink'}],['spore_lamp',21,25,{c:'pink'}],['glow_cap',10,16,{c:'gold'}],['glow_cap',22,16,{c:'mint'}],['mushroom_giant',9,8,{}],['mushroom_giant',26,8,{}],
  ],
  triggers:[{x:14,y:15,w:9,h:4,once:'c11_metT',if:()=>G.quest==='c11_mother'&&!flag('c11_met'),run:meetMother},{x:16,y:13,w:5,h:3,if:()=>G.quest==='c11_bless',run:blessing11}],
  onLoad(){if(G.quest==='c11_jesse')Script.run(s=>this.onEnter(s));},
  async onEnter(s){CH11.floats=[];CH11.inbed=0;if(G.quest==='c11_jesse'){s.playAs(null);if(!flag('c11_apol'))await apology(s);else if(!flag('c11_king'))await scrap(s);else await theTape(s);}
    else if(!flag('c11_heartin')){setFlag('c11_heartin');s.rest('heart',18,26,'up');if(G.quest==='c11_mother')await s.read('The humming is all around you now. It\'s coming from the *north*, where the light is.');}},
});

// ══ THE NIGHT, TEN YEARS AGO ══════════════════════════════════
const JARC=[23,11],past11=()=>!flag('c11_past')||flag('c11_visit');
const FLYSAY=["One! I can see my *hand*.",'Two! I can see *your* face. Put it back.',"Three. That's a *candle*.",'Four! That\'s half a flashlight.',"Five. He woke up. He's *looking* at them.","Six. Don't *shake* it.","Seven! The last one's up the *hill!*",'Eight! *FLASHLIGHT!*'];
const COURTB=[['stag',17,8],['strider',29,8],['millipede',16,11],['luna',30,11],['honeybee',17,14],['scarab',29,14],['cockroach',19,16],['weaver',27,16]];
async function enterPast(s){s.playAs('player_kid');s.companion('jesse_kid');const v=flag('c11_visit');if(!v){s.quest('c11_night');UI.toasts=[];}await s.warp('hollow_past','start','up',v||Fx.cover<1?'white':'none');}
async function nightIntro(s){
  if(flag('c11_visit')){await s.say('jkid','You came *back!* ...I mean. You never *left*. It\'s complicated.');return;}
  s.bars(true);UI.toasts=[];if(Fx.cover>=1&&!(typeof Test!=='undefined'&&Test.fast))for(let i=1;i<=30;i++){Fx.coverC=mixHex('#ffe8f0','#1c1838',i/30);await s.wait(1);}await s.fadeOut(1,'#1c1838');UI.toasts=[];World.banner=null;s.place('player',23,39,'up');World.snapCam();{const j=World.ent('companion');if(j)World.place(j,24,39);}s.face('player','companion');s.face('companion','player');await Fx.title(['TEN YEARS AGO'],{hold:80,sub:'about 10:40 at night'});await s.fadeIn(50);await s.wait(20);
  await s.say('jkid',['Did anyone *see* us?']);await s.choose('jkid','',['A cow','A lady in a car. Yawning']).then(c=>s.say('jkid',c?['She\'ll be asleep by *eleven*. We\'re fine.']:['Did it look like it would *tell?*']));await s.wait(30);
  await s.say('jkid','You\'ve only got one *shoe* on.');await s.choose('jkid','',['It\'s back in the village. We were running.','I\'m resting the other foot.']);await s.say('jkid',['We\'ll get it *tomorrow*.','Okay. *Flashlight.*']);await s.wait(30);await s.say('jkid','...');await s.choose('jkid','You\'ve got the flashlight.',["I thought YOU had it",'What flashlight?']);
  await s.wait(20);await s.say('jkid',['So *nobody* has the flashlight.']);await s.wait(30);await s.say('jkid',['Plan B. *Fireflies*. Eight in a jar is *basically* a flashlight. My cousin said so.']);
  await s.say('jkid',["Put them in with *him*. He won't mind. He likes company."]);await s.wait(10);await s.read('You\'ve got the jar. You made the air holes with a *fork*. Something small in it is asleep.');
  await s.say('jkid',['Look, there\'s some just *north* of us. You\'ve got the net. Run right *into* them!']);s.bars(false);setFlag('c11_nightin');s.rest('hollow_past',23,42,'up');}
function flyPos(i,t){const[x,y]=FLIES[i];return[x*16+8+Math.sin(t*.013+i*2)*13+Math.sin(t*.031+i)*4,y*16-2+Math.cos(t*.017+i*1.4)*9];}
const flyThere=i=>!flag('c11_f'+i)&&(i<7||flyN()===7);
/** The closest firefly that is still out, as a direction. */
const flyWay=()=>{const p=World.player,f=FLIES.filter((_,i)=>flyThere(i)).sort((a,b)=>Math.hypot(a[0]-p.x,a[1]-p.y)-Math.hypot(b[0]-p.x,b[1]-p.y))[0];return f?way11(...f):'';};
/** Jesse is right behind you and can't be talked to, so every so often they say it again by themselves. */
const flyLeft=()=>['No','One','Two','Three','Four','Five','Six','Seven','Eight'][8-flyN()];
const JNAG={c11_night:()=>flyLeft()+' to go! There\'s one '+flyWay()+' of us!',c11_tag:()=>'The stump\'s '+way11(23,11)+' of us!'};let nagT=0;
const nag11=()=>{if(Script.running||!JNAG[G.quest]||++nagT<480)return;nagT=0;const p=World.player;CH11.say(clamp(p.px+8,110,46*16-110),p.py-22,JNAG[G.quest](),{w:220,life:170});};
function nightTick(){CH11.tick();nag11();const p=World.player,t=World.t;
  if(CH11.caught>0&&--CH11.caught===0)Sfx('gotcha');
  if(!Script.running&&G.quest==='c11_night')for(let i=0;i<8;i++){if(!flyThere(i))continue;const[x,y]=flyPos(i,t);if(Math.hypot(p.px+8-x,p.py+4-y)<21||(CH11.testing()&&Math.abs(p.x-FLIES[i][0])+Math.abs(p.y-FLIES[i][1])<2)){setFlag('c11_f'+i);p.swing=14;Sfx('swing');CH11.caught=8;const n=flyN();World.burst(x,y,'spark',16,{c:'#fff080',v:1.2});CH11.note((n-1)%5,.5);const j=World.ent('companion')||p;nagT=0;CH11.say(clamp(p.px+8,110,46*16-110),p.py-22,FLYSAY[n-1].replace(/\*/g,'')+(n<7?' There\'s one '+flyWay()+'!':n<8?' It\'s '+flyWay()+' of us!':''),{w:220,life:270});if(n<8)UI.toast(n+' of 8 fireflies. Next one: *'+flyWay()+'*');if(n===8)Script.run(wardenComes);break;}}
  const w=World.ent('wmargo');if(w&&!Script.running&&G.quest==='c11_warden'&&!w.moving&&t%4===0&&w.y>24)World.tryStep(w,'up',30,true);
  if(CH11.lift>0){CH11.lift=Math.min(1,CH11.lift+.006);p.z=10+CH11.lift*16+Math.sin(t*.05)*3;p.vz=0;if(t%5===0)World.burst(p.px+rnd(16),p.py-p.z,'spark',1,{c:'#ffffff',v:.4,g:-.05});}
  if(CH11.beam>0&&CH11.beamTo)CH11.beam=Math.min(1,CH11.beam+.02);}
async function wardenComes(s){
  await s.wait(30);s.music(null);s.sfx('rustle');await s.wait(20);s.spawn({id:'wmargo',sprite:'margo',x:22,y:36,dir:'up',solid:false,name:'WARDEN MARGO'});await s.say('wmargo','*Who\'s there?*');await s.emote('player','!',26);
  await s.say('jkid',["*Warden Margo.* She'll tell my *mom*.",'Get down in the *tall grass!* It\'s right here'+(World.player.x===30&&World.player.y===18?'':', just *'+way11(30,18)+'*')+'! Go go go!']);s.quest('c11_warden');}
async function wardenHide(s){
  s.bars(true);const j=World.ent('companion');if(j){World.place(j,World.player.x===28?29:World.player.x-1,World.player.y);j.dir='left';}s.face('player','left');if(!World.ent('wmargo'))s.spawn({id:'wmargo',sprite:'margo',x:23,y:26,dir:'up',solid:false,name:'WARDEN MARGO'});s.place('wmargo',23,24,'up');
  await s.walk('wmargo',[23,19],{speed:22});await s.wait(20);s.face('wmargo','right');await s.emote('wmargo','?',50);await s.say('wmargo','I can *hear* you.');s.emote('jkid','sweat',50);await s.say('jkid','*Do something! Make an ANIMAL noise!*');
  const c=await s.choose(null,'',['"Hoo."','"Badger."',"\"There's nobody here!\""]);G.flags.c11_noise=c+1;await s.wait(50);
  if(c===0)await s.say('wmargo',['...That is a *terrible* owl.']);else if(c===1){await s.say('wmargo',['...']);await s.say('wmargo',['Who told you a badger *sounds* like that?']);}else{await s.say('wmargo',['Oh. ...My mistake.']);}
  await s.wait(20);s.sfx('chatter',{v:.5,r:.7});await s.read('She laughs. It\'s a big laugh. She writes something in a little book.');await s.say('wmargo','Ten minutes, "'+['owl','badger','nobody'][c]+'". Then *bed*.');await s.walk('wmargo','d6',{speed:18});s.despawn('wmargo');await s.wait(30);
  await s.say('jkid',['...We\'re *geniuses*.','Come on. There\'s a good stump just *'+way11(23,11)+'*. We can put the jar on it and make him a *label*.']);s.bars(false);s.mapMusic();s.quest('c11_tag');}
async function nameTag(s){
  s.bars(true);const p=World.player;await s.walk('player',[22,12]);s.face('player','right');const j=World.ent('companion');await s.wait(20);setFlag('c11_jarset');World.refresh();s.sfx('jar');await s.read('You put the jar down on the stump. Everything goes *gold*.');
  s.companion(null);s.spawn({id:'jkid',sprite:'jesse_kid',x:24,y:12,dir:'left'});await s.wait(20);await s.say('jkid',['Look at him. He\'s got a *nightlight*.']);await s.wait(16);
  await s.say('jkid',['Okay. *Label*. That\'s the rules. Jar, label, bug.']);await s.say('jkid',["I already did the end of it. I started at the wrong *end*."]);
  await close11(s,'ch11_tag');await s.wait(16);await s.say('jkid',['Your K\'s *backwards*.']);await s.choose('jkid','',["It's looking at the others",'No it isn\'t']);await s.say('jkid',["...It's a *good* K."]);await s.wait(16);
  await s.say('jkid',['King of *what*, though?']);const c=await s.choose(null,'',['Of the bugs','Of the jar']);await s.say('jkid',c?['*KING OF THE JAR.*','...Kind of small. *King of the BUGS.*']:['*KING OF THE BUGS.*','...*Yeah.*']);
  await s.wait(20);s.face('jkid','up');await s.wait(40);s.face('player','up');await close11(s,'ch11_star');s.face('jkid','left');s.face('player','right');await s.say('jkid',['Somebody\'s up *late*.','Hey. We should *practice* for tomorrow. Tell me when you\'re ready.']);
  s.despawn('jkid');s.bars(false);CH11.nums=0;s.quest('c11_prac');World.refresh();}
async function practice(s){
  if(!CH11.nums){CH11.nums=1;await s.say('jkid',["I got our *numbers*. You're thirty-one. I'm thirty-*two*.","Don't lose it. They won't give you *another*."]);await s.wait(16);}
  await s.say('jkid',["Contest's at *ten*. We've never done a battle. Not a *real* one."]);if(!await s.yes('jkid',"I'll be SIR SPOTS. You be King. Rules are: nobody gets *hurt* and we both *win*.",'Ready!','Hang on'))return;
  const keep=G.party,st=JSON.stringify(G.stats);let r='win';const k=newBug('pillbug',6,{nick:'KING',moves:['Bite','Curl Up','Roll Out']}),b=newBug('ladybug',5,{nick:'SIR SPOTS',moves:['Bite','Stink Cloud']});
  try{G.party=[k];G.c11party=keep;r=await s.battle({name:'JESSE, AGE 9',sprite:'jesse_kid',who:'jkid',team:[['ladybug',4,{nick:'SIR SPOTS',moves:['Bite']}]],bg:'night',music:'memory',money:0,noItems:true,noRun:true,canLose:true,intro:'En *guard!* ...That\'s what you say.',lose:'We both won!',
    events:[{when:'start',once:true,do:async ui=>{await ui.say(null,'This is the first battle either of you has *ever* had.');}},{when:'turn',turn:2,once:true,do:async ui=>{await ui.say('jkid','Is he supposed to do that? He turned into a *ball*.');}}]});}finally{G.party=keep;delete G.c11party;}
  await s.say('jkid',r==='win'?['You won! *And* I won. That\'s the rules.']:['I won! *And* you won. That\'s the rules.']);await s.say('jkid',['He\'s going to be *amazing* tomorrow.']);await s.wait(20);
  await s.say('jkid',["A king has to have a *crown*, though. I bet it's in the *rules*."]);await s.say('jkid',["There's always shiny stuff in the mud, by the *stream*. It's *southeast* of here.","You go look for the *sparkles*. I'll watch *him*."]);s.quest('c11_cap');}
const DIG11=[['A *pull tab*, off a soda can.',['It won\'t even fit around his *foot*.','Does he even *have* feet?',"He has *fourteen*."]],['A tooth. Not a *person* one. Probably.',['Put it *back*. Put it back put it back.']],['A *bottlecap*. It\'s bent on one side.',['...Oh, that\'s *it*. That\'s a *crown*.']]];
const digGlint=k=>async s=>{if(G.quest!=='c11_cap')return;const n=['g1','g2','g3'].filter(k=>flag('c11_'+k)).length,[t,l]=DIG11[n];s.sfx('dig');s.burst('player','dust',14,{c:'#8c7c70'});await s.wait(24);setFlag('c11_'+k);World.refresh();await s.read(t);await s.say('jkid',l,{name:n<2?'JESSE, YELLING':'JESSE, AGE 9'});
  if(n<2)await s.say('jkid',n?'Keep looking! There\'s one more sparkle, *'+glintWays()+'* of you!':'Keep looking! There\'s two more sparkles! '+glintWays()+'!',{name:'JESSE, YELLING'});
  else{await s.say('jkid','Bring it back to the *stump!* It\'s *'+way11(23,11)+'!*',{name:'JESSE, YELLING'});s.quest('c11_hail');}};
const GLINTS11={g1:[36,22],g2:[35,29],g3:[32,24]},glintWays=()=>{const l=Object.keys(GLINTS11).filter(k=>!flag('c11_'+k)).map(k=>way11(...GLINTS11[k]));return l.length>1?(l[0]===l[1]?'Both *'+l[0]+'*':'One *'+l[0]+'*, one *'+l[1]+'*'):l[0];};
async function coronation(s){
  s.bars(true);await s.walk('player',[22,11]);s.face('player','right');s.place('jkid',24,11,'left');await s.wait(10);await s.say('jkid',['Get the lid off. *Gently.*']);s.sfx('jar');await s.wait(20);await s.read(['A small gray ball unrolls itself. It takes a look around.','It\'s a *pillbug*.']);
  await close11(s,'ch11_crown');await s.wait(16);await s.say('jkid',['He likes it when *you* do it.']);await s.wait(20);
  s.music(null);s.sfx('rustle',{v:.5});for(const[id,x,y]of COURTB){s.spawn({id:'cb_'+id,sprite:'mini:'+id,x,y,dir:x<23?'right':'left',solid:false});s.burst([x,y],'spark',5,{c:'#fff0a0'});CH11.note(COURTB.findIndex(c=>c[0]===id)%5,.4);await s.wait(16);}
  await s.wait(20);s.face('jkid','down');await s.say('jkid',["...Where did *they* all come from?"]);await s.read('Eight wild bugs are sitting in a *ring* around the stump. They all came from different directions.');s.face('jkid','left');
  await s.say('jkid',["They want to *watch*. Do the *words*. No, I'll do the words."]);await s.wait(20);
  await s.say('jkid','all hail king');await s.wait(30);const a=await s.choose(null,'',['Louder!','That was a whisper']);await s.wait(10);await s.jump('jkid',2);s.shake(1,12);s.sfx('crowd',{v:.35});await s.say('jkid','ALL HAIL KING!');await s.wait(16);
  await s.choose(null,'',['LOUDER!','They can\'t hear you in Mosswick']);await s.wait(10);for(const[id]of COURTB)s.jump('cb_'+id,1.6);await s.wait(24);
  await s.jump('jkid',3.2);s.shake(4,40);s.sfx('roar',{v:.5});await s.say('jkid','^ALL HAIL KING!^ ^KING OF THE BUGS!^');
  // the whole Hollow answers
  s.bars(true);await s.wait(30);await CH11.tune(s,5,i=>{for(const[id,x,y]of COURTB)if(COURTB.findIndex(c=>c[0]===id)%5===i)s.burst('cb_'+id,'note',6,{c:'#fff0a0'});s.burst(JARC,'ring',2);},24);s.hum(90);await s.wait(70);
  await s.say('jkid',['...Did you *hear* that?']);await s.wait(60);
  // and then nothing does
  setFlag('c11_dark',1);s.sfx('quiet');for(const[id]of COURTB)s.despawn('cb_'+id);await s.wait(70);await s.say('jkid','...Did the fireflies go *out?*');await s.wait(50);await close11(s,{name:'ch11_star',arg:{beam:1}});
  s.sfx('hum',{v:.5});CH11.beam=.02;CH11.beamTo=1;s.flash('#ffffff',20);s.shake(2,80);await s.wait(60);s.face('jkid','up');s.face('player','right');await s.wait(20);
  await s.walk('jkid',[24,15],{run:true});await s.walk('player',[21,16],{run:true}).catch(()=>{});s.face('player','up');s.face('jkid','up');const o=World.objs.find(o=>o.o.id==='pjar');
  s.sfx('powerup');for(let i=0;i<30;i++){if(o)o.o.lift=i;await s.wait(2);}await s.emote('player','!',30);await s.say('jkid',["It's got *him*. It's got ^KING!^",'Run into the *LIGHT!* Over the stump! Get him ^BACK!^']);
  s.quest('c11_light');s.bars(false);}
const shut11=()=>{if(Scenes.top===CH11.hands||Scenes.top===CH11.star)Scenes.pop();};
async function theLight(s){
  s.bars(true);UI.toasts=[];s.music(null);await s.walk('player',[23,12],{run:true});s.face('player','up');s.sfx('hop');await s.jump('player',3.4);CH11.lift=.01;s.flash('#ffffff',40);s.sfx('glass');s.shake(6,40);setFlag('c11_jarset',0);setFlag('c11_broke');World.refresh();
  await s.wait(30);await s.read(['The jar cracks right down the middle.','You\'ve *got* him.']);await s.wait(20);
  for(let i=0;i<8;i++){s.burst([23,12],'spark',10,{c:'#ffffff',v:2,g:-.08});await s.wait(4);}
  await s.walk('jkid',[23,13],{run:true});s.face('jkid','up');s.flash('#ffffff',24);await s.wait(6);s.bars(false);Fx.bars=0;Scenes.push('ch11_hands');await s.wait(16);CH11.hold=1;await s.wait(22);s.sfx('thud',{v:.5});s.shake(2,10);
  await s.say('jkid',["I've got your *hand!* I've got you! I've *got* you!"]);await s.wait(16);await s.read('You\'re going *up*. Jesse isn\'t heavy enough to stop it.');await s.wait(24);
  const c=await s.choose(null,'',['Take him.','Look after him.']);setFlag('c11_take',c===0?1:0);await s.wait(10);CH11.hold=2;await s.wait(40);s.sfx('pop');
  await s.say('jkid',["I've got him. Okay. I've got him. Now *you*."]);CH11.hold=3;await s.wait(30);await s.say('jkid',['Now *you!*']);await s.wait(34);CH11.hold=3.5;s.sfx('paper');await s.wait(20);await s.read('Something tears. It\'s only the label.');await s.wait(16);
  CH11.hold=4;s.sfx('whoosh',{v:.6});await s.wait(44);await s.read('Then your other shoe comes off, and Jesse\'s still *holding* it.');await s.wait(40);
  s.flash('#ffffff',30);shut11();CH11.beam=1;CH11.torch=0;Scenes.push('ch11_star',{torch:1});s.sfx('hum',{v:.6});await s.wait(80);CH11.torch=1;s.sfx('tick');await s.wait(30);
  await s.read(['A long way down, a small light comes *on*.','It\'s the *flashlight*. It was in Jesse\'s pocket the *whole time*.']);await s.wait(30);CH11.torch=2;s.hum(120);await s.wait(90);
  await s.read(['Then something soft takes hold of your ankle.','It doesn\'t *pull*. It just doesn\'t let go.']);await s.fadeOut(110,'#ffe4ee');shut11();CH11.beam=0;CH11.beamTo=0;CH11.lift=0;CH11.torch=0;World.player.z=0;await s.wait(50);
  await s.say('mother','hello, small one.',{pic:null});await s.wait(40);await s.say('mother',["shh. it's only light."],{pic:null});await s.wait(30);await s.say('mother',['go to sleep. i\'ll look after you.'],{pic:null});await s.wait(70);
  setFlag('c11_past');s.playAs(null);s.companion(null);s.bars(false);s.quest('c11_jesse');s.rest('heart',18,24,'up');await s.warp('heart','bed','down','white');}
async function visitJar(s){await s.say('jkid',pick([['He\'s going to *win*. I just think he is.'],['When we\'re *old*, like twenty, can we still do this?'],["I'm not even *tired*. Are you tired? I'm not tired."]]),{});
  if(await s.yes('jkid','Want to stay a little longer?','Go home','A little longer')){await s.say('jkid','Same time *tomorrow*.');await s.fadeOut(60,'#ffe8f0');setFlag('c11_visit',0);setFlag('noTravel',0);s.playAs(null);s.companion(null);await s.warp('heart','bed','down','white');}}
/** Things that only last as long as the page is open, put back the way the story says they are. */
function past0(){const up=G.quest==='c11_light'&&!flag('c11_visit');CH11.floats=[];CH11.caught=0;CH11.lift=0;CH11.torch=0;CH11.beam=up?.5:0;CH11.beamTo=up?1:0;if(G.c11party){G.party=G.c11party;delete G.c11party;}}
defMap('hollow_past',{
  name:'MUSHROOM HOLLOW',theme:'spore',music:()=>G.quest==='c11_warden'||G.quest==='c11_light'||G.quest==='c11_hail'&&flag('c11_dark')?null:'memory',bg:'night',weather:'spores',light:()=>flag('c11_dark')&&!flag('c11_visit')?'#40407c':flag('c11_visit')?'#5c5aa4':mix11('#33336c','#5452a0',G.quest==='c11_night'?flyN()/8:1),start:[23,43],startDir:'up',nofollow:true,nohatch:true,
  get lantern(){return flag('c11_visit')||flag('c11_jarset')?60:30+flyN()*9;},gates:{start:[23,43]},legend:{M:{t:'grass',obj:'ch03_tree'}},rows:R11.hollow_past,update:nightTick,
  drawOver(g,cx,cy,t){
    if(G.quest==='c11_night'||flag('c11_visit'))for(let i=0;i<8;i++){if(!flyThere(i)&&!flag('c11_visit'))continue;const[x,y]=flyPos(i,t),b=.5+.5*Math.sin(t*.09+i*2);g.globalAlpha=.25+b*.35;g.fillStyle='#fff070';g.beginPath();g.arc(x,y,7,0,7);g.fill();g.globalAlpha=.5+b*.5;g.fillStyle='#fffcb0';g.beginPath();g.arc(x,y+1,2.6,0,7);g.fill();g.globalAlpha=1;g.fillStyle='#ffffff';g.fillRect(Math.round(x*2)/2-1,Math.round(y*2)/2,3,2);g.fillStyle='#4c3040';g.fillRect(Math.round(x*2)/2-1,Math.round(y*2)/2-2,2,2);g.fillStyle='rgba(230,240,255,.7)';if((t>>1)&1){g.fillRect(Math.round(x)-3,Math.round(y)-3,2,1);g.fillRect(Math.round(x)+1,Math.round(y)-3,2,1);}else{g.fillRect(Math.round(x)-3,Math.round(y)-1,2,1);g.fillRect(Math.round(x)+1,Math.round(y)-1,2,1);}}
    if(CH11.beam>0){const k=CH11.beam,x=JARC[0]*16+8,y=JARC[1]*16+12,w=Math.max(1,26*k+Math.sin(t*.3)*1.5);const l=g.createLinearGradient(x-w*1.5,0,x+w*1.5,0);l.addColorStop(0,'rgba(255,255,255,0)');l.addColorStop(.28,'rgba(230,240,255,'+.5*k+')');l.addColorStop(.5,'rgba(255,255,255,'+(CH11.lift>0?.55:.9)*k+')');l.addColorStop(.72,'rgba(230,240,255,'+.5*k+')');l.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=l;g.fillRect(x-w*1.5,cy-4,w*3,y-cy+4);g.fillStyle='rgba(255,255,255,'+(CH11.lift>0?.35:.6)*k+')';g.beginPath();g.ellipse(x,y,w*1.5,w*.6,0,0,7);g.fill();for(let i=0;i<22;i++){const u=((t*.012+hash2(i,2))%1);g.globalAlpha=k*(1-u);g.fillStyle='#fff';g.fillRect(Math.round(x+(hash2(i,3)-.5)*w*2),Math.round(y-u*170),1,3);}g.globalAlpha=1;}
    CH11.drawFloats();},
  lights(glow,t){CH11.floatLight(glow);if(G.quest==='c11_night'||flag('c11_visit'))for(let i=0;i<8;i++)if(flyThere(i)||flag('c11_visit')){const[x,y]=flyPos(i,t);glow(x,y,34+Math.sin(t*.09+i*2)*8,'#f8f070',.95);}const w=World.ent('wmargo');if(w)glow(w.px+8,w.py+2,84,'#ffe0a0',1);if(CH11.beam>0){for(let i=0;i<5;i++)glow(JARC[0]*16+8,JARC[1]*16-i*44,(i?74:120)*CH11.beam,'#ffffff',1);}glow(23*16,9*16,110,'#7068c0',.5);for(const e of World.ents)if(String(e.id).startsWith('cb_'))glow(e.px+8,e.py+4,34+Math.sin(t*.05+e.px)*3,'#fff0b0',1);},
  objects:[
    ['stump',23,11,{if:'!c11_jarset',text:'A good stump. It\'s the right height for *important* things.'}],['ch11_jar',23,11,{id:'pjar',if:'c11_jarset',talk:async s=>{if(flag('c11_visit')){await visitJar(s);return;}if(G.quest==='c11_hail')await coronation(s);else await s.read(['King is asleep again. There are eight fireflies sitting around him, like a *campfire*.']);}}],['fairyring',22,10,{}],
    ['ch11_bikes',18,41,{text:['Your bike and Jesse\'s bike. Jesse\'s has a *bell*.','Yours has a place where a bell was. Jesse\'s has *two* bells.']}],['ch11_notice',26,41,{text:['*"KEEP OUT AFTER DARK. Signed, the Warden. (I mean it.)"*','Stapled on: *"BUG-CATCHING CONTEST. TOMORROW, 10 A.M. ALL WELCOME."*']}],
    ['ch11_hedge',11,10,{id:'hedge',talk:async s=>{const n=CH11.hn=(CH11.hn||0)+1,j=World.ent('jkid')||World.ent('companion');await s.read(n%2?'A hedge. There\'s a hole in it, about the size of a *person*.':'There\'s still nobody in the hedge.');if(j)await s.say('jkid',n%2?'I could *sleep* in there.':'You checked that *already*.');}}],
    ['mushroom_giant',14,6,{}],['mushroom_giant',28,5,{}],['mushroom_m',18,5,{}],['mushroom_m',30,13,{}],['mushroom_s',14,14,{}],['glowshroom',21,5,{}],['glowshroom',15,8,{}],['glowshroom',29,15,{}],['glowshroom',8,28,{}],['glowshroom',36,24,{}],['glowshroom',27,37,{}],['log',11,28,{text:'You both jumped off this on *Sunday*. Jesse did it with their eyes shut and won\'t do it again.'}],['rock',38,27,{}],
    ['bench',25,14,{text:'There\'s a carving on the bench. It\'s fresh. *"J + _ + K. (I did mine and his. You do yours TOMORROW.)"*',if:'c11_named'}],['bench',25,14,{text:'A log bench. Jesse has their *pocketknife* out.',if:'!c11_named'}],
    ['ch11_glint',36,22,{id:'g1',if:()=>G.quest==='c11_cap'&&!flag('c11_g1'),talk:digGlint('g1')}],['ch11_glint',35,29,{id:'g2',if:()=>G.quest==='c11_cap'&&!flag('c11_g2'),talk:digGlint('g2')}],['ch11_glint',32,24,{id:'g3',if:()=>G.quest==='c11_cap'&&!flag('c11_g3'),talk:digGlint('g3')}],
    ['ch11_blanket',6,27,{text:['Supplies: two jelly sandwiches, one *potato peel*.','The peel isn\'t yours.']}],
  ],
  npcs:[{id:'jkid',sprite:'jesse_kid',x:24,y:12,dir:'left',if:()=>flag('c11_visit')||['c11_prac','c11_cap','c11_hail'].includes(G.quest)||(G.quest==='c11_light'),noturn:false,talk:async s=>{if(flag('c11_visit')){await visitJar(s);return;}if(G.quest==='c11_prac'){await practice(s);return;}await s.say('jkid',G.quest==='c11_cap'?pick([["Look for the *sparkles* in the mud. By the *stream*, *southeast*. I'm watching *him*."],['He just did a *yawn*. I think. Something opened.','Go get his crown! Something *shiny!* It\'s *southeast*, by the stream.']]):G.quest==='c11_hail'?'Put it *on* him! He\'s in the *jar!* On the *stump!*':'^GET HIM!^ Run into the *LIGHT!* Right there, over the stump!');}}],
  triggers:[{x:20,y:44,w:7,h:2,if:()=>true,run:async s=>{await s.say('jkid',pick(["We only just *got* here!","You can't go home. You've got the *jar*."]));const w={c11_night:'The fireflies are all the other way! *North!*',c11_warden:'The tall grass is up the *hill!* *'+way11(29,19)+'!*',c11_tag:'Let\'s go make his *label*. At the stump, up *north*.',c11_cap:'The sparkly mud is *northeast*, by the stream!',c11_hail:'He needs his *crown!* He\'s on the stump, up *north!*',c11_light:'^HE\'S UP NORTH!^ In the *LIGHT!*'}[G.quest];if(w)await s.say('jkid',w);await s.walk('player','u2');}},
    {x:26,y:16,w:6,h:7,if:()=>G.quest==='c11_warden',run:wardenHide},{x:19,y:9,w:9,h:6,if:()=>G.quest==='c11_tag',run:nameTag},{x:20,y:9,w:7,h:6,if:()=>G.quest==='c11_light',run:theLight}],
  onLoad(){past0();if(flag('c11_visit'))return;if(G.quest==='c11_night'&&!flag('c11_nightin'))Script.run(nightIntro);else if(G.quest==='c11_night'&&flyN()===8)Script.run(wardenComes);else if(G.quest==='c11_warden')Script.run(async s=>{s.spawn({id:'wmargo',sprite:'margo',x:22,y:34,dir:'up',solid:false,name:'WARDEN MARGO'});await s.say('jkid','*Warden Margo!* Get in the *tall grass!* It\'s up the hill, *'+way11(29,19)+'!*');});},
  async onEnter(s){past0();if(flag('c11_visit')||G.quest==='c11_night'&&!flag('c11_nightin'))await nightIntro(s);},
});
defObj('ch11_blanket',{w:2,h:1,flat:true,solid:false,size:[36,24],label:'Look',art(p){for(let y=0;y<18;y++)for(let x=0;x<32;x++)p.set(2+x+(y>>3),3+y,((x>>2)+(y>>2))&1?'#d85048':'#f8f0e0');p.outline();p.ball(12,10,4,3,ramp('#e8c890'));p.ball(17,12,4,3,ramp('#e8c890'));p.line(9,10,15,10,'#c03850');p.line(14,12,20,12,'#c03850');p.limb([[24,8],[28,10],[26,14]],1.4,1,ramp('#c8a068'));}});

// ══ UP THE WISHING WELL ═══════════════════════════════════════
const wish=(lines,o={})=>async s=>{s.sfx('coin',{v:.6,r:o.r||1});await s.read(lines);if(o.j&&G.companion==='jesse')await s.say('jesse',o.j);if(o.f&&!flag(o.f)){setFlag(o.f);await s.money(o.m||100);}};
async function growBand(s,n){
  if((G.flags.c11_size||0)>=n)return;setFlag('c11_size',n);s.bars(true);await s.wait(10);s.sfx('grow');s.flash('#fff0d0',26);for(let i=0;i<5;i++){s.burst('player','star',10,{c:pick(['#fff0a0','#a0fff0','#ffb0d8']),v:1.4});s.shake(1+i*.5,8);await s.wait(8);}await s.wait(20);const w=World.ent('companion');if(w)s.face('companion','player');
  if(n===1){await s.read(['*Pop.* You got bigger!','You\'re about as big as a *mouse* now.']);await s.say('jesse',['My *sleeves* fit again. Do yours?']);}
  else{await s.read(['*Pop.* You\'re your own size again!','There are your *knees*, right where you left them.']);await s.say('jesse',['There we are. *People.*']);await s.wait(20);await s.say('jesse',['...King hasn\'t changed at all.']);}
  s.bars(false);}
async function theWishes(s){
  s.sfx('coin',{v:.5});await s.read(['There\'s a huge pile of coins here. They all have the *same* wish on them.','*"I wish they\'d wake up."*']);s.sfx('coin',{v:.4});await s.read('*"I wish they\'d wake up."* *"I wish they\'d wake up."* *"I wish they\'d wake up."*');
  if(G.companion==='jesse'){await s.wait(20);await s.say('jesse','Don\'t read those.');await s.wait(16);if(!flag('c11_wishes')){const c=await s.choose(null,'',['Every Sunday?','It worked']);await s.say('jesse',c?['It took its *time*.']:['Two on *Sundays*. In case the first one missed.']);await s.wait(16);await s.say('jesse',['That\'s a thousand and *forty* coins. I want them back.']);await s.wait(20);await s.say('jesse',['...No I don\'t.']);setFlag('c11_wishes');}}}
async function pipCalls(s){
  setFlag('c11_pipcall');s.bars(true);s.music(null);await s.wait(20);await s.say('well11','*HELLOOOOO?*');await s.wait(30);await s.say('jesse',["That's *Pip*. Shouting down a well. At five in the *morning*."]);
  const c=await s.choose(null,'',['(Hum back.)','(Say nothing.)']);if(c===0){await CH11.tune(s,5,null,22);await s.wait(40);await s.say('well11',['...It *HUMMED* at me.']);await s.say('well11','*MOOOOM!*');s.sfx('step');}else{await s.wait(40);await s.say('well11',['It hums if you *wait*.']);await s.wait(30);await s.say('jesse','Oh, come *on*. Hum for him.');await CH11.tune(s,5,null,22);await s.say('well11','*YES!* *MOOOOM!*');}
  await s.wait(30);await s.read('So *that\'s* why the well hums.');s.bars(false);s.mapMusic();}
/** He has never moved. He moves once. */
async function gulp(s){
  s.bars(true);s.music(null);setFlag('c11_frogup');World.refresh();const p=World.player,j=World.ent('companion'),f=World.objs.find(o=>o.o.id==='bigfrog');s.face('player','up');if(j)s.face('companion','up');await s.pan(8,36,30);await s.wait(26);
  await s.say('jesse',['Hey. Wasn\'t that frog *behind* us?']);await s.wait(36);
  const put=(e,x,y)=>{e.px=x;e.py=y;},mx=8*16+8,my=35*16-6;CH11.tongue={x:mx,y:my,k:0};s.sfx('whoosh');for(let i=1;i<=5;i++){CH11.tongue.k=i/5;await s.wait(1);}s.sfx('thud');s.shake(3,10);p.emote={k:'!',t:20};await s.wait(18);
  const x0=p.px,y0=p.py,a0=j?j.px:0,b0=j?j.py:0;for(let i=1;i<=9;i++){const u=ease.in(i/9);CH11.tongue.k=1-u;put(p,lerp(x0,mx-8,u),lerp(y0,my-10,u));if(j)put(j,lerp(a0,mx-8,u),lerp(b0,my-6,u));await s.wait(1);}
  CH11.tongue=null;p.hidden=true;if(j)j.hidden=true;s.sfx('eat');await s.wait(44);s.sfx('drop');await s.wait(20);s.bars(false);Fx.bars=0;UI.toasts=[];Scenes.push('ch11_gut');await s.wait(50);
  await s.read('It\'s dark. It\'s warm. The floor is *licking* you.');s.sfx('tick');CH11.gutK=1;await s.wait(34);await s.say('jesse',flag('c11_frog0')?['I *said* not to look edible.']:['...This is a *frog*. We\'re *in* the frog.']);await s.wait(14);
  await s.say('fly11',['Oh, *finally*. A light. I\'ve been on page *one* all my life.']);const c=await s.choose('fly11','',['How do we get out?','Is it a good paper?']);await s.say('fly11',c?['It\'s all about *frogs*. Kind of one-sided.']:['Out? You\'d have to be too *big* for it.','...What\'s that *noise?*']);
  await s.wait(16);s.sfx('grow');CH11.gutK=2;s.shake(3,50);await s.wait(40);await s.read('*Pop.* You start to *grow* again.');await s.say('jesse','Not *now!*');s.shake(5,40);s.sfx('rumble');await s.wait(30);await s.read('The frog turns a funny *color*.');await s.wait(20);
  s.sfx('bubble');s.sfx('burst');s.flash('#ffffff',22);Scenes.pop();setFlag('c11_gulp');setFlag('c11_size',2);World.refresh();s.bars(true);p.hidden=false;World.place(p,9,34);p.dir='down';if(j){j.hidden=false;World.place(j,8,34);j.dir='down';}World.cam.follow=true;World.snapCam();p.z=j?.01:0;p.vz=4.4;if(j){j.z=.01;j.vz=3.8;}
  s.burst([7,34],'splash',26,{c:'#ffb0c0',v:2});s.spawn({id:'fly11',sprite:'mini:housefly',x:7,y:34,dir:'right',solid:false});await s.wait(34);s.sfx('drop');s.shake(2,8);await s.say('fly11',['*Free!* ...I left my *paper*.']);s.sfx('buzz');s.walk('fly11','r3 u4',{speed:7}).then(()=>s.despawn('fly11'));await s.wait(30);
  await s.read('You got *bigger*. You\'re about as big as a cat now. A pretty big cat.');if(j){s.face('companion','player');s.face('player','companion');}await s.say('jesse',['You used to be taller than me.']);await s.choose(null,'',['I still am','Since when?']);await s.say('jesse',['Since you were about *eleven*. I stood next to the bed and *measured*.']);s.despawn('fly11');s.bars(false);s.mapMusic();}
const drawTongue=g=>{const q=CH11.tongue,p=World.player;if(!q||q.k<=0)return;const x1=lerp(q.x,CH11.tx=q.k>=1?p.px+8:(CH11.tx||p.px+8),q.k),y1=lerp(q.y,CH11.ty=q.k>=1?p.py-2:(CH11.ty||p.py-2),q.k),n=26;for(const[w,c]of[[9,'#5c1c38'],[7,'#e8607c'],[3,'#ffa0ac']])for(let i=0;i<=n;i++){const u=i/n,x=lerp(q.x,x1,u)+Math.sin(u*3.14)*5,y=lerp(q.y,y1,u),r=w/2*(.75+u*.45);g.fillStyle=c;g.fillRect(Math.round((x-r)*2)/2,Math.round((y-r)*2)/2,r*2,r*2);}g.fillStyle='#e8607c';g.beginPath();g.ellipse(x1,y1,7,6,0,0,7);g.fill();g.fillStyle='#ffa0ac';g.beginPath();g.ellipse(x1-1,y1-2,4,2.6,0,0,7);g.fill();};
const froggy=n=>async s=>{const L=[['It\'s a frog. It\'s the size of a *bus*.','It looks at you. It looks at you some *more*.'],['It\'s the same frog. He\'s the size of a sofa now.','He hasn\'t *moved*. You have.'],['Same frog. About as big as a loaf of bread.','He won\'t *look* at you.'],['He\'s a very small frog on the edge of a well.','He goes *"Ribbit"*, like he\'s been saving it up.']][n];await s.read(L);if(n===0&&G.companion==='jesse'){await s.say('jesse','Don\'t look *edible*.');setFlag('c11_frog0');}if(n===3&&!flag('c11_frog')){setFlag('c11_frog');await s.read('He pushes something toward you with one foot. It\'s been in his *mouth*. So have *you*.');await s.give('nectar',1);}};
defMap('wishwell',{
  name:'THE WISHING WELL',theme:'ch11_well',music:()=>World.player&&World.player.y<22?'mosswick':'underroot',bg:'root',weather:'motes',light:()=>{const y=World.player?World.player.y:56,k=clamp(1-y/58,0,1);return mix11('#545890','#f0c8b8',k);},get lantern(){return G.companion==='jesse'&&flag('c11_torch')?92:52;},voidColor:'#20263c',start:[12,56],startDir:'up',nofollow:true,
  gates:{bottom:[12,57],top:[12,2]},rows:R11.wishwell,backdrop:CH11.well,update(){CH11.tick();},onStep(x,y){if(y>40&&World.kind(x,y)!=='pave')CH11.tread(x,y);if(y<43&&x<10&&y>39&&G.quest==='c11_up'&&!flag('c11_frogup')){setFlag('c11_frogup');World.refresh();}},drawUnder(g,cx,cy,t){g.drawImage(CH11.rim(this),0,0);CH11.stepDraw(g);},drawOver:drawTongue,
  lights(glow,t){CH11.stepLight(glow);glow(12*16,0,300,'#ffd8b0',1);glow(6*16,59*16,90,'#5898c8',.7);for(const[x,y]of[[16,44],[7,34],[16,24],[8,13]])glow(x*16,y*16,80,'#a898b8',.7);},
  exits:[{x:10,y:61,w:5,h:2,to:'heart',at:'well',dir:'right'},{x:10,y:0,w:5,h:1,to:'mosswick',at:'green',dir:'down',if:()=>flag('c11_done')}],
  objects:[
    ['ch11_coin',4,56,{s:0,c:'b',talk:wish(['A bronze coin as big as a *table*. The wish is still on it.','*"I wish for a pony."*'],{f:'c11_w1',m:200})}],['ch11_coin',16,58,{s:0,c:'g',talk:wish(['Solid gold, stamped *SWATCO*. The wish is very neat.','*"I wish it would STOP."*'],{f:'c11_w2',m:900,j:['She wished on a *well?*','...She must have been so *tired*.']})}],['ch11_coin',19,55,{s:0,c:'s',talk:wish(['*"I wish for the big one."* It smells like *boat*.'],{f:'c11_w3',m:200})}],
    ['ch11_frog',7,59,{s:0,solid:false,talk:froggy(0)}],['sign',15,60,{talk:async s=>{await s.read(['*"PLEASE STOP. It is a very nice ROOF."*',(G.flags.well||0)?'Behind it is a very nice roof. It has *'+(G.flags.well>2?'three dents':G.flags.well>1?'two dents':'one dent')+'*. You recognize the coin.':'Behind it is a very nice roof. It has a whole lot of *dents*.']);}}],['glow_cap',10,54,{c:'mint'}],['glow_cap',17,56,{c:'pink'}],['spore_lamp',8,55,{c:'gold'}],
    ['ch11_coin',13,43,{s:1,c:'b',talk:theWishes}],['ch11_coin',14,42,{s:1,c:'b',talk:theWishes}],['ch11_coin',18,43,{s:1,c:'s',talk:wish(['Doctor\'s handwriting. You can *almost* read it.','*"I wish for a little longer."*'],{j:['A little longer for *what?*']})}],['ch11_frog',21,45,{s:1,talk:froggy(1),if:'!c11_frogup'}],['ch11_frog',8,35,{s:1,id:'bigfrog',if:()=>flag('c11_frogup')&&!flag('c11_gulp')}],
    ['ch11_coin',4,33,{s:2,c:'b',talk:wish(['*"I wish I hadn\'t wished for a pony."*'],{f:'c11_w4',m:100})}],['ch11_coin',10,33,{s:2,c:'b',talk:wish(['*"I wish for a hat like the KING\'S."* It\'s from Sal. He *is* the king.'])}],['ch11_frog',5,35,{s:2,talk:froggy(2),if:'c11_gulp'}],
    ['ch11_coin',19,24,{s:2,c:'s',talk:wish(['*"I wish somebody would come to the museum."*','There are *nine* of these.'])}],['ch11_coin',13,24,{s:2,c:'b',talk:wish(['*"no wish. just seeing how deep it is"*'],{j:['That\'s *mine*, too.']})}],['ch11_slate',17,22,{text:['Somebody has scratched a line in the brick, at about *knee* height.','*"THE FROG WAS HERE."*']}],
    ['ch11_coin',5,13,{s:3,c:'b',talk:wish(['Just a coin. You could pick it up with two fingers.','You\'ve got *fingers*. Look at them all.'],{f:'c11_w5',m:1})}],['ch11_coin',10,14,{s:3,c:'g',talk:wish(['*"I wish it was my birthday."*','There are three hundred and sixty-*four* of these.'])}],['ch11_frog',9,3,{s:3,talk:froggy(3)}],
  ],
  npcs:[],
  triggers:[{x:10,y:42,w:12,h:5,if:()=>(G.flags.c11_size||0)<1&&G.quest==='c11_up',run:s=>growBand(s,1)},{x:3,y:31,w:10,h:6,if:()=>(G.flags.c11_size||0)<2&&G.quest==='c11_up',run:gulp},{x:4,y:38,w:5,h:2,if:()=>(G.flags.c11_size||0)<2&&G.quest==='c11_up',run:gulp},{x:3,y:11,w:11,h:5,if:()=>(G.flags.c11_size||0)<3&&G.quest==='c11_up',run:s=>growBand(s,3)},
    {x:9,y:6,w:8,h:3,if:()=>!flag('c11_pipcall')&&G.quest==='c11_up',run:pipCalls},{x:7,y:0,w:10,h:2,if:()=>G.quest==='c11_up',run:overTheTop}],
  onLoad(){if(!flag('c11_wellin')&&G.quest==='c11_up')Script.run(s=>this.onEnter(s));},
  async onEnter(s){CH11.floats=[];if(!flag('c11_wellin')&&G.quest==='c11_up'){setFlag('c11_wellin');s.companion('jesse');s.rest('wishwell',12,56,'up');s.bars(true);await s.wait(20);s.sfx('tick');setFlag('c11_torch');s.flash('#fff4c8',16);await s.wait(16);await s.read('*Click.* Jesse has a *flashlight*.');await s.say('jesse',['I check *every* pocket now.']);await s.wait(16);await s.pan(12,40,90);await s.wait(20);await s.pan(12,54,60);await s.camBack(10);await s.read('It\'s a very long way up. At the top there\'s a circle of sky, about as big as a *penny*.');await s.say('jesse',['...Is this the *wishing well?* The one back *home?*']);await s.wait(20);await s.say('jesse',['Oh no.']);await s.choose(null,'',['What?','Why "oh no"?']);await s.say('jesse','Nothing. Just keep climbing *up*. And don\'t read any of the *coins*.');s.bars(false);}},
});
function mix11(a,b,t){const A=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)),B=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16));return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('');}
defObj('ch11_slate',{w:1,h:1,size:[18,18],label:'Read',art(p){p.rect(2,3,14,12,'#4c5868');p.rect(2,3,14,1,'#8898a4');p.line(4,7,13,6,'#c8d0d8');p.line(4,10,12,10,'#c8d0d8');p.line(5,12,10,12,'#c8d0d8');p.outline();}});

// ══ MORNING ═══════════════════════════════════════════════════
async function overTheTop(s){s.quest('c11_dawn');s.playAs(null);const w=well11at();CH11.up=1;await s.warp('mosswick',w[0]+2,w[1]+1,'down','white');CH11.up=0;if(G.quest==='c11_dawn')await morning(s);}
/** Wherever the well on the green happens to stand. */
const well11at=()=>{const o=(MAPS.mosswick.objects||[]).find(o=>o[0]==='well');return o?[o[1],o[2]]:[23,28];};
/** One sparrow, for one hop. */
let sparrowIm=null;{const draw=Chars.draw;Chars.draw=function(g,id,x,y,dir='down',fr=0,o={}){if(id!=='sparrow11')return draw.call(Chars,g,id,x,y,dir,fr,o);
  if(!sparrowIm)sparrowIm=[0,1].map(f=>pxCanvas(16,14,p=>{const B=ramp('#a87848'),W='#f0e4d0',D='#5a3824';if(!f){p.rect(6,11,1,2,'#c88850');p.rect(9,11,1,2,'#c88850');}p.ball(8,8,3.8,2.9,B);p.rect(11,6,4,2,D);p.rect(5,9,4,2,W);p.line(8,7,12,8,D);p.ball(5,4.5,2.6,2.4,B);p.rect(4,2,3,1,'#8c5a34');p.set(4,4,'#201822');p.rect(4,6,2,1,W);p.rect(1,4,2,1,'#4a4a58');p.outline('auto');}));
  g.save();g.translate(Math.round(x),Math.round(y));if(dir==='right')g.scale(-1,1);g.drawImage(sparrowIm[(o.ent&&o.ent.z>0)?1:0],-8,-13);g.restore();};}
async function morning(s){
  const[wx,wy]=well11at();UI.toasts=[];for(const e of World.ents)if(e!==World.player)e.hidden=true;
  s.bars(true);s.companion(null);s.playAs(null);s.music(null);s.place('player',wx+2,wy+1,'down');s.spawn({id:'jesse',sprite:'jesse',x:wx+3,y:wy+1,dir:'down'});s.burst([wx+.5,wy],'splash',20,{c:'#a0d0f0'});await s.wait(60);s.sfx('chirp');await s.wait(50);s.sfx('chirp',{r:1.2});await s.wait(40);
  await s.pan(wx+5,wy-7,90);await s.wait(30);await s.camBack(50);s.mapMusic();await s.say('jesse',['I\'ve never seen it this *early*.','I\'m only ever here at *four o\'clock*.']);await s.wait(24);
  await s.choose(null,'',['What time is it?','What do you do at five?']);await s.say('jesse',['...I don\'t know. I don\'t have to be *anywhere*.']);await s.wait(20);s.face('jesse','player');s.face('player','jesse');
  s.spawn({id:'sparrow11',sprite:'sparrow11',x:wx+4,y:wy+3,dir:'left',solid:false});s.sfx('hop');s.spawn({id:'roly',sprite:'ch14_king',x:wx+2,y:wy+2,dir:'down'});await s.jump('roly',1.6);await s.wait(20);await s.say('jesse',['So he just has to *sign* something. How hard can it be?']);await s.wait(20);s.face('roly','right');await s.wait(20);await s.emote('sparrow11','!',30);{const e=s.ent('sparrow11');s.jump('sparrow11',1.6);await s.walk('sparrow11','r1',{speed:12,ghost:true});e.dir='left';}await s.read('King looks at the grass. He\'s wearing his crown. A sparrow *steps back*.');await s.wait(20);
  await s.say('jesse',["I'm going to go make us some *tea*."]);await s.wait(30);await s.say('jesse',['I don\'t *have* a kettle.']);await s.wait(16);await s.say('jesse',["I'll go *buy* one."]);await s.walk('jesse','r3 u2',{speed:12});await s.wait(16);s.face('jesse','left');await s.wait(30);await s.say('jesse',['See you in a little while.']);await s.wait(20);await s.emote('player','heart',50);
  s.sfx('hop');s.despawn('roly');await s.walk('jesse','r6',{speed:11}).catch(()=>{});s.despawn('jesse');s.despawn('sparrow11');await s.wait(30);await s.fadeOut(50,'#fff0dc');await s.wait(20);await s.read(['Nothing happens for almost an *hour*. It\'s wonderful.','Then somebody starts hanging up little *flags*, just *northeast* of the well.']);
  setFlag('c11_done');setFlag('c11_sunrise');s.heal();s.rest('mosswick',wx+2,wy+1,'down');if(QUESTS.c12)await s.quest('c12');else G.quest='c12';for(const e of World.ents)e.hidden=false;World.refresh();s.bars(false);await s.fadeIn(40);s.mapMusic();s.save();
}
{const m=MAPS.mosswick;if(m){const L=m.light,Mu=m.music;m.light=()=>G.quest==='c11_dawn'?'#e8a8a8':typeof L==='function'?L():L;extendMap('mosswick',{enter:{if:()=>G.quest==='c11_dawn'&&!CH11.up,run:morning}});}}
