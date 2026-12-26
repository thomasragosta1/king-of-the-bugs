'use strict';
// ─────────────────────────────────────────────────────────────
// items_art.js — 24×24 bag icons for everything in data/items.js and the
// eight 32×32 enamel-pin crests. Light from the top left, one white glint,
// a dark outline last. Helpers up here, one short block per icon below.
// ─────────────────────────────────────────────────────────────
(()=>{
const TAU=Math.PI*2;
/** Register an icon and outline it. */
const item=(id,fn)=>defItemArt(id,p=>{fn(p);p.at();p.outline();});
/** A four-point twinkle, drawn after the outline. */
const twinkle=(p,x,y,n=2,c='#ffffff')=>{p.rect(x-n,y,n*2+1,1,c);p.rect(x,y-n,1,n*2+1,c);};
/** Icon with sparkles on top of the outline: pts [[x,y,size]…] */
const shiny=(id,pts,fn)=>defItemArt(id,p=>{fn(p);p.at();p.outline();for(const[x,y,n,c]of pts)twinkle(p,x,y,n,c);});

/** Round-shouldered glass jar with a lid. fill = ramp of the contents, level = y of the surface. */
function jar(p,x,y,w,h,fill,lid,level=y+3){
  const r=ramp(fill),k=ramp(lid);
  p.rect(x+1,y,w-2,h,'#d4eef4');p.rect(x,y+1,w,h-2,'#d4eef4');
  p.clip();p.rect(x,level,w,h,r[2]);p.rect(x,level,w,1,r[4]);p.rect(x+w-3,level+1,3,h,r[1]);p.rect(x,y+h-2,w,2,r[1]);p.rect(x+2,level+2,2,h-(level-y)-5,r[3]);p.unclip();
  p.rect(x+2,y+1,1,h-4,'#ffffff');p.rect(x+w-2,y+2,1,2,'#ffffff');
  p.rect(x,y-4,w,4,k[2]);p.rect(x,y-4,w,1,k[4]);p.rect(x+w-3,y-3,3,3,k[1]);p.rect(x+1,y-1,w-2,1,k[1]);
}
/** Slim corked bottle. */
function bottle(p,cx,y,w,h,fill){
  const r=ramp(fill),n=Math.round(w*.22);p.rect(cx-n,y,n*2+1,5,'#cfe8ee');p.rect(cx-n,y-3,n*2+1,3,'#c89058');p.rect(cx-n,y-3,n*2+1,1,'#e8bc84');
  p.ball(cx,y+h*.62,w/2,h*.42,r);p.clip();p.rect(cx-w,y+3,w*2,Math.round(h*.2),'#e4f6fa');p.rect(cx-w,y+3+Math.round(h*.2),w*2,1,r[4]);p.unclip();
  p.rect(cx-n-1,y+4,n*2+3,1,'#ffffff');p.rect(Math.round(cx-w*.3),y+Math.round(h*.5),1,3,'#ffffff');
}
/** Butterfly net, handle bottom-left, hoop top-right. */
function net(p,wood,hoop,mesh,drip){
  const M=ramp(mesh),H=ramp(hoop);
  p.poly([[9,7],[22,10],[20,18],[17,22],[14,21],[11,15]],M[2]);p.poly([[17,10],[22,10],[20,18],[17,22],[16,20]],M[1]);
  p.clip();for(let i=0;i<5;i++){p.line(8+i*4,6,4+i*4,24,M[3]);p.line(6+i*4,6,14+i*4,24,M[4]);}p.unclip();
  p.limb([[2,21],[10,12]],1.3,1.2,wood);p.ell(15,8,7.4,4.4,H[1]);p.ring(15,7.6,7.4,4.4,H[3],1.6);p.ell(15,8,5.4,2.6,M[0]);p.clip();p.line(11,8,18,9,M[1]);p.unclip();p.line(9,5,14,4,H[4]);
  if(drip){p.rect(15,20,2,3,drip);p.rect(19,17,2,3,drip);p.set(15,20,'#fff2b0');}
}
/** A sheet of paper with a folded corner. */
function card(p,x,y,w,h,c){const r=ramp(c);p.rect(x,y,w,h,r[2]);p.rect(x,y,w,1,r[4]);p.rect(x,y,1,h,r[3]);p.rect(x,y+h-1,w,1,r[1]);p.rect(x+w-1,y+1,1,h-1,r[1]);}

// ── food and healing ─────────────────────────────────────────
item('berry',p=>{const c=ramp('#e83c58');p.ball(8,14,4.8,4.4,c,{spec:true});p.ball(16,13,4.8,4.4,c,{spec:true});p.ball(12,18,5,3.8,c,{spec:true});
  p.limb([[12,9],[13,3]],.8,.7,'#7a5230');p.poly([[12,8],[4,8],[2,4],[7,3],[11,5]],'#58b848');p.line(3,5,11,7,'#a0e070');p.poly([[13,8],[20,8],[22,4],[17,3]],'#3c9444');});
item('honey',p=>{jar(p,4,8,16,14,'#f0a820','#d84848',9);p.rect(7,13,10,6,'#fff4d0');p.rect(9,14,2,4,'#4a3020');p.rect(12,14,2,4,'#4a3020');p.rect(8,15,8,2,'#f8c838');p.rect(9,15,2,2,'#4a3020');p.rect(12,15,2,2,'#4a3020');p.rect(5,8,3,4,'#f8c030');p.set(6,12,'#f8c030');});
shiny('nectar',[[19,5,1]],p=>{bottle(p,11,6,16,15,'#f070a8');for(const[x,y]of[[8,2],[14,2],[11,1],[9,4],[13,4]])p.ball(x,y,2,1.8,'#f8d048');p.rect(10,2,3,2,'#f08830');p.rect(6,13,11,1,'#ffd8ec');});
item('jelly',p=>{const g=ramp('#e8b030'),j=ramp('#f8eed0');p.ball(12,10,7.5,6,j,{spec:true});p.poly([[3,11],[21,11],[19,20],[16,22],[8,22],[5,20]],g[2]);p.poly([[14,11],[21,11],[19,20],[16,22],[14,22]],g[1]);p.rect(3,11,18,2,g[3]);p.rect(3,11,12,1,g[4]);
  p.sprite(8,14,['r..r..r','rr.r.rr','rrrrrrr','rrrrrrr'],{r:'#c83848'});p.rect(8,17,7,1,'#f07880');});
item('leafwrap',p=>{const g=ramp('#58ac48');p.poly([[2,12],[6,5],[18,4],[22,11],[18,20],[6,21]],g[2]);p.poly([[2,12],[6,5],[18,4],[12,12]],g[3]);p.poly([[22,11],[18,20],[6,21],[12,12]],g[1]);p.line(6,5,12,12,g[4]);p.line(18,4,12,12,g[2]);p.line(6,21,12,12,g[0]);p.line(18,20,12,12,g[0]);
  p.path([[3,14],[12,13],[21,9]],'#f0dca8',2);p.path([[11,4],[12,13],[13,21]],'#f0dca8',2);p.ell(9,10,2,1.6,'#fff0c8');p.ell(15,10,2,1.6,'#e0c080');p.rect(11,11,3,3,'#fff8e0');});
item('picnic',p=>{const w=ramp('#c88c48');p.ring(12,10,8.5,8.5,w[2],2);p.ring(12,10,8.5,8.5,w[3],1);p.rect(2,12,20,10,w[2]);p.rect(3,21,18,1,w[0]);for(let y=0;y<4;y++)for(let x=0;x<7;x++)p.rect(2+x*3,14+y*2,2,1,(x+y)&1?w[3]:w[1]);p.rect(1,11,22,2,w[4]);p.rect(1,12,22,1,w[1]);
  p.poly([[4,10],[20,10],[21,16],[17,14],[14,18],[10,14],[6,17],[3,14]],'#ffffff');p.clip();for(let y=9;y<18;y+=4)for(let x=3;x<22;x+=4){p.rect(x,y,2,2,'#e84858');p.rect(x+2,y+2,2,2,'#e84858');}p.unclip();});

// ── nets ─────────────────────────────────────────────────────
shiny('silknet',[[21,3,1]],p=>net(p,'#8878b8','#e8e8f8','#c8d4f0'));
item('honeynet',p=>net(p,'#a06830','#f8c838','#f0a828','#f8b820'));
item('bugnet',p=>{net(p,'#9a6a3c','#b8b0a8','#a8d098');p.rect(17,13,4,4,'#e87858');p.set(17,13,'#ffffff');p.set(20,16,'#ffffff');p.rect(4,17,3,2,'#e0483c');});

// ── battle boosts ────────────────────────────────────────────
item('coffee',p=>{const w=ramp('#f0ece4');p.ring(18,14,4,4.4,w[2],2);p.rect(4,9,14,12,w[2]);p.rect(5,21,12,1,w[1]);p.rect(4,9,2,12,w[4]);p.rect(15,10,3,11,w[1]);p.ell(11,9,7,2.4,w[4]);p.ell(11,9,5.4,1.5,'#6a3c20');p.rect(8,8,3,1,'#a87040');
  p.curve(8,19,9,14,12,12,'#3c9448');for(const[x,y]of[[8,16],[10,14]])p.line(x,y,x-2,y-1,'#58b858');for(const[x,y]of[[9,18],[11,15]])p.line(x,y,x+3,y,'#58b858');p.path([[8,5],[7,3],[9,1]],'#ffffff');p.path([[13,6],[14,4],[12,2]],'#ffffff');});
item('thornoil',p=>{bottle(p,12,5,15,16.5,'#8838a8');const t=ramp('#58a040');p.path([[4,20],[9,16],[15,17],[20,13]],t[2],2);p.path([[4,19],[9,15],[15,16],[20,12]],t[3]);for(const[x,y,d]of[[7,16,-1],[12,16,-1],[17,14,-1],[10,18,1],[15,19,1]]){p.set(x,y+d,'#f0f0d0');p.set(x,y+d*2,'#f0f0d0');}});
item('waxcoat',p=>{const t=ramp('#8c9cb8'),w=ramp('#f0c050');p.ell(12,17,10,4.8,t[1]);p.rect(2,13,21,4,t[2]);p.rect(2,13,4,5,t[4]);p.rect(18,13,5,5,t[1]);p.ell(12,12,10,4.4,t[3]);p.ell(12,12,8.4,3.2,w[2]);p.ell(10,11,5,1.4,w[4]);p.curve(8,13,13,14,17,12,w[1]);
  p.ball(17,6,4.6,3.6,'#e8dcc0');p.rect(15,8,4,3,w[2]);p.rect(14,5,2,1,'#ffffff');});

// ── useful in the field ──────────────────────────────────────
item('citronella',p=>{const b=ramp('#f0c838');p.poly([[4,11],[20,11],[18,22],[6,22]],b[2]);p.poly([[15,11],[20,11],[18,22],[14,22]],b[1]);p.poly([[4,11],[7,11],[8,22],[6,22]],b[4]);p.ell(12,11,8,2.4,b[3]);p.ell(12,11,6.4,1.5,'#fff8d8');p.poly([[8,15],[15,15],[16,19],[9,19]],'#58a848');p.line(9,18,15,16,'#a8e078');
  p.rect(12,8,1,3,'#4a3020');p.poly([[12.5,1],[15.5,6],[14.5,9],[10.5,9],[9.5,6]],'#f07028');p.poly([[12.5,4],[14.5,7],[13.5,9],[11.5,9],[10.5,7]],'#f8d048');p.rect(12,7,1,2,'#fffbe0');});
item('growjelly',p=>{jar(p,4,8,16,14,'#70d048','#7858b8',9);p.poly([[12,10],[17,15],[14,15],[14,20],[10,20],[10,15],[7,15]],'#ffffff');p.poly([[12,11],[12,20],[14,20],[14,15],[16,15]],'#e0f8c8');});
shiny('sugarwater',[[5,5,1],[20,6,1]],p=>{bottle(p,11,5,15,16.5,'#58c0f0');const s=['#a8b8d0','#d8e4f0','#ffffff'];for(const[x,y]of[[14,15],[18,17]]){p.rect(x,y,5,5,s[1]);p.rect(x,y,5,2,s[2]);p.rect(x+4,y+2,1,3,s[0]);}});
item('scrap',p=>{const m=ramp('#98a4b4'),r=ramp('#b87048');p.poly([[2,14],[13,9],[22,15],[20,21],[8,22]],r[2]);p.poly([[2,14],[13,9],[22,15],[11,18]],r[3]);p.line(3,15,11,18,r[4]);p.set(8,14,r[0]);p.set(17,15,r[0]);
  for(let i=0;i<8;i++){const a=i/8*TAU;p.ell(9+Math.cos(a)*6.4,8+Math.sin(a)*6.4,1.4,1.4,m[i<3?1:2]);}p.ball(9,8,5.6,5.6,m);p.ell(9,8,2.2,2.2,m[0]);p.rect(6,4,2,1,'#ffffff');p.path([[17,11],[20,7],[18,4]],m[3],2);});
shiny('shinyrock',[[7,6,2],[18,4,1],[20,17,1]],p=>{p.poly([[3,14],[6,7],[13,3],[19,7],[21,14],[17,21],[7,21]],'#58c8e0');p.poly([[3,14],[6,7],[11,11],[9,17]],'#a0ecf8');p.poly([[6,7],[13,3],[19,7],[11,11]],'#d8fcff');p.poly([[19,7],[21,14],[15,16],[11,11]],'#58a8e8');p.poly([[21,14],[17,21],[15,16]],'#4868c8');p.poly([[9,17],[15,16],[17,21],[7,21]],'#5888d8');p.poly([[3,14],[9,17],[7,21]],'#70c0f0');p.poly([[9,17],[11,11],[15,16]],'#88e0f0');});

// ── eggs and pupae ───────────────────────────────────────────
item('chrysalis',p=>{const J=ramp('#58c898');p.limb([[2,4],[12,3],[22,5]],1.4,1.1,'#8a5c38');p.rect(11,4,2,3,'#3a2a24');p.ball(12,12,5.4,6,J);p.ball(12,17,3.6,5,J);p.rect(7,9,11,1,'#f8d850');for(const x of[7,9,11,13,15])p.set(x,10,'#4a3a28');for(const[x,y]of[[9,14],[14,14],[11,18],[13,19]])p.set(x,y,'#ffe870');p.rect(9,12,1,3,'#ffffff');p.curve(15,11,16,16,13,21,J[1]);p.poly([[17,5],[22,8],[20,11],[17,8]],'#70b848');});
item('silkpod',p=>{const s=ramp('#e8e4f0');p.poly([[2,16],[8,20],[16,21],[23,16],[16,14],[8,14]],'#58a848');p.line(3,16,21,17,'#98d870');p.ball(12,12,9,6.6,s,{rot:-.25});p.clip();for(const[a,b,c,d]of[[5,10,14,6],[4,13,18,7],[7,16,20,10],[11,18,20,13]])p.curve(a,b,(a+c)/2-1,(b+d)/2-2,c,d,s[1]);p.unclip();p.rect(8,8,3,1,'#ffffff');p.line(19,6,22,3,'#f8f8ff');p.line(4,16,1,19,'#f8f8ff');});
item('igbean',p=>{const b=ramp('#8c60d0');p.limb([[15,6],[10,8],[9,12],[13,16]],4.8,4.8,b);p.clip();p.curve(4,5,9,9,17,12,'#70f0c8',2);p.curve(3,12,8,14,12,22,'#70f0c8',2);p.unclip();p.rect(11,3,3,1,'#ffffff');p.set(10,4,'#ffffff');p.curve(3,18,3,22,7,23,'#58c8a8');p.curve(20,13,22,17,20,20,'#58c8a8');p.line(20,2,22,4,'#58c8a8');});

// ── key items ────────────────────────────────────────────────
// The crumb rod: a stick with a twig still on it, a ladybug of a cork, and the crumb. No hook.
item('crumbrod',p=>{const w=ramp('#b07840'),c=ramp('#e8b060');p.limb([[2.5,21],[7,13],[13,2.5]],1.8,.9,w);p.limb([[8,12],[5,9]],.7,.5,w[2]);p.ell(3.6,7.6,1.9,1.3,'#68b848');p.set(3,7,'#b8ec88');for(const[x,y]of[[4,17],[5,16],[5,15]]){p.line(x-1,y,x+1,y+1,'#f4ead0');}
  p.path([[13,2],[15,2],[17,4],[17,18]],'#f8f8f0');p.ball(17,10.5,4,3.8,ramp('#e83c2c'));p.rect(12,12,11,4,null);p.rect(13,12,9,1,'#ffffff');p.rect(14,13,7,1,'#ffffff');p.rect(15,14,5,1,'#d0d4e4');p.rect(15,6,5,1,'#33283c');p.rect(16,5,3,1,'#33283c');p.rect(17,7,1,5,'#7a1c1c');for(const[x,y]of[[15,8],[19,8],[14,10],[20,10]])p.set(x,y,'#33283c');p.set(14,9,'#ffd0c0');p.set(15,9,'#ff8c78');
  p.poly([[13,19],[15,17],[19,17],[21,19],[21,21],[19,23],[14,23],[13,21]],c[2]);p.poly([[13,19],[15,17],[19,17],[18,19],[14,21]],c[4]);p.rect(18,21,3,1,c[1]);p.rect(16,18,2,2,'#6a3c20');p.set(19,19,'#6a3c20');p.set(15,21,'#6a3c20');p.set(18,21,'#6a3c20');});
item('slip',p=>{card(p,4,2,16,20,'#f8e0a8');p.rect(4,2,16,5,'#e05848');p.rect(6,4,8,1,'#fff4e0');p.rect(16,3,3,3,'#fff4e0');for(const y of[9,11])p.rect(6,y,11,1,'#a07858');p.rect(6,14,3,3,'#a07858');p.rect(7,15,1,1,'#f8e0a8');p.rect(11,15,6,1,'#a07858');p.line(6,14,7,16,'#d83838');p.line(7,16,10,12,'#d83838');for(let x=5;x<20;x+=3)p.set(x,19,'#a07858');p.poly([[15,21],[20,16],[20,22]],'#d8b878');});
item('lakerake',p=>{const m=ramp('#98a8b8');p.limb([[17,1],[12,11]],1.5,1.5,'#b87c40');for(let i=0;i<5;i++){const x=2+i*4.6;p.path([[x,12],[x,17],[x+1,20],[x+2,21]],m[3]);p.path([[x+1,12],[x+1,17],[x+2,19]],m[1]);}p.rect(1,11,22,3,m[2]);p.rect(1,11,22,1,m[4]);p.rect(1,13,22,1,m[1]);
  p.path([[6,10],[9,14],[7,18],[10,22]],'#3c9450',2);p.path([[8,14],[12,16],[15,15],[15,19],[18,21]],'#48a858',2);p.path([[6,10],[8,14],[6,18]],'#98e080');p.path([[11,15],[14,14]],'#98e080');});
item('lakeweed',p=>{const g=ramp('#3c9458');for(const[a,k]of[[[[12,2],[7,8],[10,14],[5,21]],1],[[[12,2],[17,8],[14,14],[19,21]],1],[[[12,2],[13,9],[10,15],[13,22]],2]]){p.path(a,g[k],3);p.path(a.map(([x,y])=>[x-1,y]),g[k+1]);}for(const[x,y,d]of[[7,8,-1],[10,13,-1],[17,8,1],[15,14,1],[11,16,-1],[18,18,1]])p.poly([[x,y],[x+d*4,y-2],[x+d*5,y+1],[x,y+2]],g[3]);p.rect(3,17,1,2,'#88d8f8');p.rect(21,13,1,2,'#88d8f8');p.set(12,3,g[4]);});
item('larvaplate',p=>{p.ell(12,16,10.5,5,'#c8ccd8');p.ell(12,15,10.5,4.8,'#ffffff');p.ell(12,15.4,7.6,3,'#dfe4ee');const l=ramp('#f0d8a0');for(const[x,y]of[[17,12],[14,11],[11,11],[8,12]])p.ball(x,y,2.7,2.9,l);p.rect(6,11,1,1,'#3a2820');p.set(5,10,'#3a2820');for(const[x,y]of[[8,9],[11,8],[14,8],[17,10]])p.rect(x,y,2,1,'#e09038');p.poly([[17,17],[20,13],[21,16]],'#48a848');p.poly([[4,16],[6,14],[8,17]],'#e84858');p.path([[9,5],[8,3],[10,1]],'#ffffff');p.path([[15,5],[16,3],[14,1]],'#ffffff');});
item('truffle',p=>{const t=ramp('#6e545e');for(const[x,y,a,b]of[[8,14,5.5,5.5],[15.5,13,5.6,6],[12,9,5.4,4.6],[12,17,6,4.6]])p.ball(x,y,a,b,t);p.clip();for(const[a,b,c,d]of[[11,13,13,15],[6,17,8,19],[16,17,18,16]])p.line(a,b,c,d,t[0]);for(const[x,y]of[[9,9],[14,11],[8,14],[17,13],[12,18]]){p.rect(x,y,2,2,'#48c8c0');p.set(x,y,'#d0fff8');}p.unclip();p.path([[2,5],[1,8],[2,11]],'#58d8d0');p.path([[21,4],[23,7],[22,10]],'#58d8d0');});
shiny('madhoney',[[20,8,1,'#ffd8f8']],p=>{jar(p,4,8,16,14,'#d83c70','#4c3880',9);p.clip();p.curve(7,18,6,11,12,11,'#ffb050',2);p.curve(12,11,18,12,16,17,'#ffb050',2);p.curve(16,17,13,20,11,17,'#ffb050',2);p.set(12,15,'#fff0b0');p.unclip();p.rect(6,9,1,9,'#ffffff');p.rect(9,5,2,2,'#f8d048');p.rect(14,5,2,2,'#f8d048');});
item('digscroll',p=>{const s=ramp('#ecd8a0');p.rect(5,4,14,16,s[2]);p.rect(5,4,2,16,s[3]);p.rect(17,4,2,16,s[1]);for(const y of[3,20]){p.rect(3,y-1,18,3,s[3]);p.rect(3,y-1,18,1,s[4]);p.rect(3,y+1,18,1,s[1]);p.rect(1,y-1,2,3,'#b85838');p.rect(21,y-1,2,3,'#b85838');}
  p.line(15,7,11,12,'#8a5830',2);p.poly([[8,11],[13,14],[11,17],[7,18],[7,14]],'#8898a8');p.line(8,12,7,15,'#d8e4f0');p.rect(14,16,2,1,'#a87848');p.rect(12,18,2,1,'#a87848');});
shiny('metal',[[8,6,1]],p=>{p.poly([[3,16],[6,4],[15,2],[21,8],[18,20],[9,22]],'#6c84b8');p.poly([[3,16],[6,4],[15,2],[10,12]],'#a8c8e8');p.poly([[15,2],[21,8],[18,20],[10,12]],'#8878c8');p.poly([[10,12],[18,20],[9,22],[3,16]],'#5868a8');p.path([[9,9],[12,7],[13,11],[10,13],[14,15]],'#70ffe0');p.set(16,9,'#70ffe0');p.set(16,11,'#70ffe0');});
item('wire',p=>{const c=ramp('#e08848');[[9.8,1],[8.8,3],[7.8,2],[6.8,4],[5.8,1],[4.8,3]].forEach(([R,k])=>p.ring(12,12,R,R*.88,c[k]));p.ring(12,12,3.8,3.2,c[0]);p.clip();p.poly([[2,15],[9,13],[10,16],[3,20]],'#4c6888');p.line(3,16,9,14,'#88a8c8');p.unclip();p.path([[19,18],[22,20],[23,17]],c[3],2);p.path([[7,4],[5,1],[2,3]],c[3]);p.set(1,4,'#f0f4f8');p.set(23,15,'#f0f4f8');});
item('orb',p=>{const o=ramp('#50409c');p.ball(12,12,9.6,9.6,o);p.ell(12,12.5,6.6,4.2,'#f8f4ff');p.ball(12,12.5,3.8,3.8,'#40d8b8');p.ell(12,12.5,1.3,2.6,'#1c1838');p.set(11,11,'#ffffff');p.set(10,11,'#ffffff');p.curve(5,11,12,5,19,11,o[4]);p.curve(5,14,12,20,19,14,o[1]);p.rect(6,5,3,1,'#ffffff');p.set(5,6,'#ffffff');});
defItemArt('gravcore',p=>{const m=ramp('#8c9cb8');p.ell(12,9.5,10.5,4,m[1]);p.ring(12,9,10.5,4,m[3],1.8);p.ball(12,9,5.6,5.6,'#58c8f8');p.ell(10.5,7,2,1.6,'#ffffff');p.clip();p.curve(1,10,12,17,22,10,m[2],2);p.curve(1,9,12,16,22,9,m[4]);p.unclip();p.rect(3,8,2,2,'#f8c838');p.rect(19,8,2,2,'#f8c838');p.outline();p.ell(12,21,6,1.4,'#1410323c');for(const[x,y,h]of[[8,16,3],[12,17,2],[16,16,3]])p.rect(x,y,1,h,'#58c8f8');});
item('shrinkcap',p=>{const r=ramp('#e04c40'),s=ramp('#f4e8d0');p.poly([[8,12],[15,12],[15,20],[13,22],[9,22],[8,19]],s[2]);p.rect(8,12,2,9,s[4]);p.rect(14,13,1,8,s[1]);p.poly([[2,12],[3,7],[7,3],[13,2],[15,3],[14,6],[17,8],[15,12]],r[2]);p.poly([[3,9],[7,3],[13,2],[10,5],[5,10]],r[3]);p.rect(2,11,14,2,s[1]);p.ell(8,7,1.8,1.5,'#fff6e6');p.rect(4,9,2,1,'#fff6e6');p.poly([[15,3],[17,5],[16,7],[19,9],[16,12],[14,11],[14,6]],s[3]);
  p.path([[15,16],[18,15]],'#a07848');p.rect(17,13,6,5,'#fff8e0');p.poly([[18,14],[22,14],[20,17]],'#4878c8');});
shiny('goldcrumb',[[5,5,2],[20,5,1],[21,16,1,'#fff6c0']],p=>{const g=ramp('#f8b820');p.poly([[3,14],[4,9],[8,9],[9,5],[14,3],[17,6],[20,8],[19,12],[21,15],[17,18],[15,21],[10,20],[6,20],[5,17]],g[2]);p.poly([[3,14],[4,9],[8,9],[9,5],[14,3],[17,6],[13,8],[12,11],[8,12],[6,16]],g[3]);p.poly([[8,9],[9,5],[14,3],[13,5],[10,7],[10,9]],'#fffbd8');p.poly([[4,13],[4,9],[7,9],[5,11]],'#fffbd8');p.poly([[19,12],[21,15],[17,18],[15,21],[10,20],[14,18],[16,14]],g[1]);p.line(12,11,16,14,g[4]);p.line(8,12,12,11,g[4]);
  for(const[x,y]of[[14,8],[8,14],[12,16]]){p.rect(x,y,3,2,'#8a4a14');p.rect(x,y,2,1,'#c07820');}p.set(17,11,g[1]);p.set(10,13,g[1]);p.rect(2,20,2,2,g[3]);p.set(3,21,g[1]);p.rect(19,21,2,1,g[2]);});
item('exampass',p=>{card(p,1,5,22,15,'#a8dcb8');p.rect(1,5,22,4,'#48986c');p.rect(3,6,10,1,'#f0fff0');p.rect(3,10,8,8,'#fff8e8');p.ball(7,14.5,2.6,2.5,'#8a6038');p.set(6,11,'#302028');p.rect(5,11,4,1,'#302028');for(const y of[11,13])p.rect(13,y,8,1,'#407858');p.ring(18,16,2.6,2.6,'#d84848');p.set(18,16,'#d84848');});
defItemArt('blessing',p=>{const g='#a8ffe0';p.ell(12,12,10.5,10.5,'#70f0c848');p.ell(12,12,8,8,'#90ffd870');const c=ramp('#58dcb8');for(let i=0;i<8;i++){const a=i/8*TAU;p.limb([[12+Math.cos(a)*4,12+Math.sin(a)*4],[12+Math.cos(a)*7,12+Math.sin(a)*7]],1,.6,c);p.ell(12+Math.cos(a)*7.6,12+Math.sin(a)*7.6,1,1,'#e8fff4');}p.ball(12,12,4.8,4.8,c);p.ell(12,12,2.4,2.4,g);p.set(11,11,'#ffffff');p.set(12,11,'#ffffff');p.set(11,12,'#ffffff');p.outline();});
item('ticket',p=>{const c=ramp('#f4b0a8'),k='#803848';p.rect(1,6,22,12,c[2]);p.rect(1,6,22,1,c[4]);p.rect(1,17,22,1,c[1]);p.ell(1,12,1.6,1.8,null);p.ell(22,12,1.6,1.8,null);for(let y=7;y<17;y+=2)p.set(17,y,c[0]);
  p.sprite(4,9,['a.a.aa..aaa','a.a..a..a.a','aaa..a..aaa','..a..a....a','..a.aaa.aaa'],{a:k});p.rect(4,15,11,1,c[1]);p.rect(19,8,1,8,k);p.rect(21,14,1,2,k);p.rect(21,8,1,2,k);});
item('bottlecap',p=>{const c=ramp('#e04a3c'),m=ramp('#c8ccd8');p.poly([[2,20],[1,8],[6,13],[8,5],[12,11],[16,4],[18,12],[23,7],[21,20]],c[2]);p.poly([[14,20],[16,4],[18,12],[23,7],[21,20]],c[1]);p.line(2,9,3,19,c[4]);p.line(8,6,7,13,c[4]);p.ell(12,20,9.6,2.4,m[1]);p.ell(12,19,9.6,2,m[3]);p.rect(3,17,18,2,c[3]);for(const x of[5,9,13,17])p.set(x,18,m[4]);p.set(8,5,m[4]);p.set(16,4,m[4]);p.set(1,8,m[4]);p.set(22,7,m[4]);p.poly([[10,15],[12,12],[14,15],[12,17]],'#f8d048');p.set(11,14,'#fff8d0');});

// ── crests: cloisonné pins ───────────────────────────────────
const GOLD=['#7a4a18','#b87820','#e8b038','#f8d868','#fff6c0'],SILVER=['#4c5470','#7c88a8','#b0bcd4','#dce4f0','#ffffff'];
/** Turn a silhouette into a bevelled pin: metal rim outside, glossy enamel inside.
 *  shape(q) paints the silhouette on a spare canvas; enamel = ramp dark→light; rim = px of metal. */
function pin(p,shape,enamel,metal=GOLD,rim=2){
  const q=new Px(32,32);shape(q);const W=32,D=new Int8Array(W*W).fill(0),on=(x,y)=>x>=0&&y>=0&&x<W&&y<W&&q.d[y*W+x]>>>24;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++)if(on(x,y)){let d=1;while(d<7){let ok=true;for(let j=-d;j<=d&&ok;j++)for(let i=-d;i<=d;i++)if(i*i+j*j<=d*d+.5&&!on(x+i,y+j)){ok=false;break;}if(!ok)break;d++;}D[y*W+x]=d;}
  const at=(x,y)=>x<0||y<0||x>=W||y>=W?0:D[y*W+x];
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const d=at(x,y);if(!d)continue;
    // which way does the edge face? positive = towards the light
    let gx=0,gy=0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){gx+=i*at(x+i,y+j);gy+=j*at(x+i,y+j);}const lit=gx*.55+gy*.8;
    if(d<=rim)p.set(x,y,metal[lit>7?(d===1?4:3):lit>-4?2:d===1?0:1]);
    else if(d===rim+1)p.set(x,y,lit>4?enamel[0]:lit<-6?enamel[3]:enamel[1]);
    else p.set(x,y,enamel[(x+y)<25?3:(x+y)<41?2:1]);}
}
/** A crisp sliver of gloss across the enamel, top left. */
const gloss=(p,x0,y0,cx,cy,x1,y1)=>{p.clip();p.curve(x0,y0,cx,cy,x1,y1,'#ffffff');p.unclip();};
const crest=(id,fn,sparks)=>defCrestArt(id,p=>{fn(p);p.at();p.outline();for(const[x,y,n]of sparks)twinkle(p,x,y,n);});

// Moss: one broad leaf, veins in gold wire.
crest('moss',p=>{pin(p,q=>{q.poly([[16,1],[24,6],[28,14],[25,22],[17,28],[14,28],[6,22],[3,14],[7,6]],'#fff');q.poly([[14,26],[18,26],[19,31],[15,31]],'#fff');},ramp('#4cac44'));
  p.line(16,5,16,26,GOLD[3]);p.line(15,5,15,26,GOLD[1]);for(const[y,n]of[[10,5],[15,7],[20,6]]){p.line(15,y+3,15-n,y-n*.5+1,GOLD[2]);p.line(16,y+3,16+n,y-n*.5+1,GOLD[3]);}
  p.ball(21,21,2.6,2.6,'#a8ecff',{spec:true});gloss(p,7,12,8,7,13,6);},[[8,7,2]]);
// Ripple: a drop with rings running out from the middle.
crest('ripple',p=>{pin(p,q=>{q.poly([[16,0],[21,8],[26,15],[27,21],[24,27],[16,31],[8,27],[5,21],[6,15],[11,8]],'#fff');q.ell(16,20,10.6,10.4,'#fff');},ramp('#3088e0'),SILVER);
  for(const[rx,ry,c]of[[8,5,'#7cc8ff'],[5,3,'#b8ecff'],[2,1.2,'#ffffff']])p.ring(16,21,rx,ry,c);p.clip();p.curve(9,24,16,30,23,24,'#1858a8');p.unclip();p.rect(15,11,2,4,'#e8fbff');p.set(16,10,'#e8fbff');gloss(p,10,16,11,12,14,8);},[[12,9,2]]);
// Spore: a toadstool with gold-ringed spots, spores lifting off.
crest('spore',p=>{pin(p,q=>{q.ell(16,14,14.6,12.6,'#fff');q.rect(0,18,32,14,null);q.poly([[1,14],[31,14],[30,19],[2,19]],'#fff');},ramp('#a04cd0'));
  pin(p,q=>q.poly([[11,18],[21,18],[21,26],[24,30],[8,30],[11,26]],'#fff'),ramp('#f0dcf4'),GOLD,1);p.rect(5,18,22,1,GOLD[1]);
  for(const[x,y,r]of[[11,9,2.6],[20,7,2],[23,13,2.2],[15,14,1.4],[7,14,1.2]]){p.ell(x,y,r,r*.9,'#7dffe0');p.ring(x,y,r+1,r*.9+1,GOLD[2]);p.set(x-1,y-1,'#ffffff');}gloss(p,6,11,8,6,12,4);},[[27,4,1],[26,24,1],[5,24,1]]);
// Cloud: a pink cloud lifted on a cicada's wings.
crest('cloud',p=>{
  for(const d of[-1,1]){const X=x=>15.5+d*x,q=[[X(1),22],[X(3),12],[X(7),5],[X(12),1],[X(15.5),3],[X(15.5),12],[X(12),20]];
    pin(p,z=>z.poly(q,'#fff'),['#58a8d8','#88d0f0','#b8f0ff','#e0fbff','#ffffff'],GOLD,1);p.line(X(3),18,X(13),4,GOLD[2]);p.line(X(5),16,X(14),11,GOLD[2]);p.line(X(9),10,X(10),13,GOLD[2]);}
  pin(p,q=>{q.ell(7,24.5,5.6,4.6,'#fff');q.ell(24.5,24.5,5.4,4.6,'#fff');q.ell(12.5,18.5,6,6,'#fff');q.ell(20.5,20.5,5,5,'#fff');q.rect(7,23,18,7,'#fff');},['#c0508c','#ec84b8','#fbb0d4','#ffd4e8','#ffffff']);
  p.curve(17,24,21,20,24,25,'#e070a8');p.curve(7,26,9,22,13,25,'#e070a8');p.curve(10,17,12,15,15,16,'#ffffff');},[[26,5,1],[9,20,1]]);
// Honey: a brimming hexagon of seven cells.
crest('honey',p=>{const hex=(q,x,y,r,c)=>q.poly([0,1,2,3,4,5].map(i=>[x+Math.sin(i*TAU/6)*r,y+Math.cos(i*TAU/6)*r]),c);
  pin(p,q=>hex(q,15.5,15.5,16.4,'#fff'),['#a85808','#d88818','#f8b828','#ffd860','#fff4b0']);
  for(const[x,y,c]of[[15.5,8.5,1],[9.5,12,0],[21.5,12,2],[15.5,15.5,1],[9.5,19,2],[21.5,19,0],[15.5,22.5,1]]){hex(p,x,y,4.1,GOLD[1]);hex(p,x-.3,y-.3,3.1,['#ffe480','#f8b020','#e08a10'][c]);p.rect(x-1.5,y-1.5,1,1,'#fffbe0');}
  p.poly([[14,24],[18,24],[17.6,28],[16,30],[14.4,28]],'#f8c030');p.set(15,26,'#fffbe0');gloss(p,4,12,6,8,10,6);},[[8,6,2]]);
// Dune: jaws closing over a pit of sand.
crest('dune',p=>{const jaw=q=>{for(const d of[-1,1]){const X=x=>15.5+d*x;q.limb([[X(8),19],[X(14),12],[X(11),4],[X(4),2]],3.2,1.2,'#fff');q.poly([[X(12),10],[X(7),10],[X(12),13]],'#fff');}};
  pin(p,jaw,ramp('#b4502c'),GOLD,1);
  pin(p,q=>{q.poly([[1,20],[6,15],[25,15],[30,20],[27,27],[16,31],[15,31],[4,27]],'#fff');},ramp('#eeb058'));
  p.clip();for(const[y,w,c]of[[20,9,'#c87834'],[23,6.5,'#a85824'],[26,4,'#7c3818']])p.curve(15.5-w,y-2,15.5,y+3,15.5+w,y-2,c,1.4);p.unclip();p.ell(15.5,25,1.6,1,'#5a2410');
  p.rect(10,17,2,2,'#2c1418');p.rect(19,17,2,2,'#2c1418');p.set(10,17,'#ffffff');p.set(19,17,'#ffffff');},[[7,5,1],[6,19,1]]);
// Neon: a horned beetle wired like a shop sign.
crest('neon',p=>{const N=ramp('#20304c');
  pin(p,q=>{q.ell(15.5,21,10,9.6,'#fff');q.ell(15.5,12,7,4.6,'#fff');q.poly([[13,11],[13.6,4],[11,1],[15.5,2.4],[20,1],[17.4,4],[18,11]],'#fff');for(const d of[-1,1])for(const[y,k]of[[15,-3],[20,0],[25,4]])q.limb([[15.5+d*8,y],[15.5+d*13,y+k]],1.5,1.3,'#fff');},N,['#0c6c80','#18a0b0','#30e0d4','#58f8e8','#b8fff6'],1);
  const a='#ff58c0',b='#58f8e8',c='#f8f060';p.ell(15.5,22,7.6,7,'#18243c');p.ring(15.5,22,7.6,7,a);p.line(15.5,16,15.5,28,a);p.ring(15.5,12,4.6,2.4,b);p.line(15.5,3,15.5,9,b);p.curve(10,21,12,17,14,17,c);p.curve(21,21,19,17,17,17,c);p.rect(11,23,2,2,b);p.rect(18,23,2,2,b);p.set(12,12,'#ffffff');p.set(19,12,'#ffffff');},[[24,6,1],[6,8,1]]);
// Colony: a red shield, and everyone on it.
crest('colony',p=>{pin(p,q=>q.poly([[3,3],[10,4],[16,1],[22,4],[29,3],[29,16],[25,24],[16,31],[7,24],[3,16]],'#fff'),['#5c1024','#98202c','#c43030','#dc5040','#f08068']);
  const g=[GOLD[1],GOLD[2],GOLD[2],GOLD[3],GOLD[4]];for(const d of[-1,1]){const X=x=>16+d*x;p.path([[X(1),14],[X(6),11],[X(8),14]],GOLD[3]);p.path([[X(1),16],[X(7),17],[X(8),21]],GOLD[3]);p.path([[X(1),17],[X(5),21],[X(5),25]],GOLD[3]);p.path([[X(1),8],[X(3),5],[X(6),5]],GOLD[3]);}
  p.ball(16,22.5,3.4,4.4,g,{spec:true});p.ball(16,15.5,2,2.6,g);p.ball(16,10.2,3.2,2.6,g,{spec:true});p.rect(14,10,1,1,'#5a1c18');p.rect(18,10,1,1,'#5a1c18');for(const[x,y]of[[7,8],[25,8],[9,22],[23,22]])p.set(x,y,GOLD[4]);gloss(p,6,14,6,8,9,7);},[[7,6,2]]);
})();
