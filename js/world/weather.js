'use strict';
// ─────────────────────────────────────────────────────────────
// weather.js — drifting things in front of the camera. map.weather is one
// or more of: pollen fireflies spores leaves petals rain snow dust embers
// stars mist rays clouds bubbles paper motes neonrain
// ─────────────────────────────────────────────────────────────
const Weather={
  draw(m,cx,cy,t){let w=typeof m.weather==='function'?m.weather():m.weather;if(!w)return;if(World.quiet>.6&&!m.keepWeather)return;X.save();for(const k of Array.isArray(w)?w:w.split(' '))if(this[k])this[k](cx,cy,t);X.restore();},
  /** n particles tiled across the screen with parallax p; fn(x,y,i,h) draws each */
  field(cx,cy,n,p,vx,vy,t,fn,s=1){for(let i=0;i<n;i++){const h=hash2(i,s,91),h2=hash2(s,i,17),sp=.6+h*.8;let x=(h*GW*3+vx*t*sp-cx*2*p),y=(h2*GH*3+vy*t*sp-cy*2*p);x=((x%(GW+40))+GW+40)%(GW+40)-20;y=((y%(GH+40))+GH+40)%(GH+40)-20;fn(x,y,i,h);}},
  pollen(cx,cy,t){X.fillStyle='#fffbd0';this.field(cx,cy,22,1,.25,-.12,t,(x,y,i,h)=>{X.globalAlpha=.35+Math.sin(t*.03+i)*.3;X.fillRect(x+Math.sin(t*.02+i)*8|0,y|0,2,2);});},
  motes(cx,cy,t){X.fillStyle='#fff';this.field(cx,cy,16,1,.1,-.08,t,(x,y,i)=>{X.globalAlpha=.2+Math.sin(t*.02+i*2)*.15;X.fillRect(x|0,y|0,2,2);});},
  fireflies(cx,cy,t){this.field(cx,cy,18,1,.12,.05,t,(x,y,i)=>{const a=Math.max(0,Math.sin(t*.04+i*1.7));x+=Math.sin(t*.017+i)*22;y+=Math.cos(t*.021+i*2)*16;X.globalAlpha=a*.3;X.fillStyle='#e8ff80';X.beginPath();X.arc(x,y,8,0,7);X.fill();X.globalAlpha=a;X.fillStyle='#fbffc8';X.fillRect(x-1|0,y-1|0,3,3);});},
  spores(cx,cy,t){this.field(cx,cy,30,1.1,.14,-.4,t,(x,y,i,h)=>{X.globalAlpha=.55;X.fillStyle=['#d8b0ff','#a0ffe0','#ffc0e8'][i%3];const s=h>.7?4:2;X.fillRect(x+Math.sin(t*.02+i)*10|0,y|0,s,s);});},
  leaves(cx,cy,t){this.field(cx,cy,12,1.15,.7,.8,t,(x,y,i)=>{X.globalAlpha=.85;X.fillStyle=['#8cc050','#d0b040','#6aa048'][i%3];const f=Math.sin(t*.08+i)>0;X.fillRect(x+Math.sin(t*.04+i)*14|0,y|0,f?6:4,f?2:4);});},
  petals(cx,cy,t){this.field(cx,cy,18,1.1,.5,.6,t,(x,y,i)=>{X.globalAlpha=.85;X.fillStyle=['#ffb0d0','#ffd8e8','#fff0a0'][i%3];const f=Math.sin(t*.06+i)>0;X.fillRect(x+Math.sin(t*.03+i)*16|0,y|0,f?4:2,f?2:4);});},
  rain(cx,cy,t,c='#c8e4ff'){X.fillStyle=c;this.field(cx,cy,60,1.1,-2.4,9,t,(x,y)=>{X.globalAlpha=.45;X.fillRect(x|0,y|0,2,10);X.fillRect((x|0)-2,(y|0)+8,2,6);});X.globalAlpha=.1;X.fillStyle='#203060';X.fillRect(0,0,GW,GH);},
  neonrain(cx,cy,t){this.field(cx,cy,46,1.1,-1.6,8,t,(x,y,i)=>{X.globalAlpha=.4;X.fillStyle=['#ff80d0','#80f0ff','#c0b0ff'][i%3];X.fillRect(x|0,y|0,2,12);});},
  snow(cx,cy,t){X.fillStyle='#fff';this.field(cx,cy,40,1.1,.3,1,t,(x,y,i,h)=>{X.globalAlpha=.8;const s=h>.6?4:2;X.fillRect(x+Math.sin(t*.03+i)*12|0,y|0,s,s);});},
  dust(cx,cy,t){X.fillStyle='#fff0c8';this.field(cx,cy,26,1.2,3.2,.2,t,(x,y,i,h)=>{X.globalAlpha=.3;X.fillRect(x|0,y|0,6+h*16,2);});},
  embers(cx,cy,t){this.field(cx,cy,22,1,.3,-1,t,(x,y,i)=>{X.globalAlpha=.6+Math.sin(t*.2+i)*.3;X.fillStyle=i%2?'#ffb040':'#ff7038';X.fillRect(x+Math.sin(t*.05+i)*8|0,y|0,2,2);});},
  stars(cx,cy,t){X.fillStyle='#fff';this.field(cx,cy,30,.2,0,0,t,(x,y,i)=>{X.globalAlpha=.4+Math.sin(t*.05+i*3)*.4;X.fillRect(x|0,y|0,2,2);});},
  /** A shape made of ovals, painted once, so that where they overlap it isn't twice as thick. edge: how far in it is still thin (every other pixel). */
  _shapes:{},shape(id,w,h,c,ovals,edge=0){if(this._shapes[id])return this._shapes[id];const k=makeCanvas(w,h),g=k.getContext('2d'),inside=(x,y,e)=>ovals.some(([a,b,r,q])=>{const u=(x+.5-a)/(r-e),v=(y+.5-b)/(q-e*q/r*1.4);return u*u+v*v<1;});g.fillStyle=c;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(inside(x,y,0)&&(!edge||((x>>1)+y)%2===0||inside(x,y,edge)))g.fillRect(x,y,1,1);return this._shapes[id]=k;},
  mist(cx,cy,t){const im=this.shape('mist',190,44,'#fff',[[95,24,92,13],[62,18,48,14],[126,17,42,13],[98,28,70,14]],12);X.globalAlpha=.13;
    for(let i=0;i<4;i++){const x=((t*.3*(1+i*.3)+i*170-cx)%(GW+400)+GW+400)%(GW+400)-390;X.drawImage(im,Math.round(x/2)*2,46+i*90+Math.round(Math.sin(t*.008+i*2)*4)*2,380,88);}},
  rays(cx,cy,t){X.globalCompositeOperation='lighter';for(let i=0;i<4;i++){X.globalAlpha=.05+Math.sin(t*.012+i*2)*.025;X.fillStyle='#fff4c0';const x=((i*150-cx*.6)%700+700)%700-100;X.beginPath();X.moveTo(x,-10);X.lineTo(x+60,-10);X.lineTo(x-90,GH);X.lineTo(x-200,GH);X.fill();}X.globalCompositeOperation='source-over';},
  clouds(cx,cy,t){const im=this.shape('cloud',104,52,'#182040',[[50,28,30,18],[79,34,23,14],[22,35,21,13],[60,18,22,13]]);X.globalAlpha=.11;
    for(let i=0;i<3;i++){const x=((t*.35+i*330-cx*2)%(GW+500)+GW+500)%(GW+500)-250,y=((i*190-cy*2+t*.08)%(GH+300)+GH+300)%(GH+300)-150;X.drawImage(im,Math.round(x/2)*2-104,Math.round(y/2)*2-52,208,104);}},
  bubbles(cx,cy,t){X.strokeStyle='#fff';this.field(cx,cy,16,1,.1,-.7,t,(x,y,i,h)=>{X.globalAlpha=.5;X.beginPath();X.arc(x+Math.sin(t*.04+i)*6,y,2+h*5,0,7);X.stroke();});},
  paper(cx,cy,t){X.fillStyle='#fffdf0';this.field(cx,cy,10,1.1,1.2,.9,t,(x,y,i)=>{X.globalAlpha=.9;const f=Math.abs(Math.sin(t*.05+i));X.fillRect(x+Math.sin(t*.03+i)*20|0,y|0,10,2+f*6|0);});},
};
