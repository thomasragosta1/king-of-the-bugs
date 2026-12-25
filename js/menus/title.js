'use strict';
// ─────────────────────────────────────────────────────────────
// title.js — everything before the adventure starts:
//   'title'     dawn meadow, logo, bug parade, Continue / New / Load / Options
//   'slots'     pick a save slot           push('slots',{mode:'load'|'new'|'save'}) → slot | null
//   'naming'    on-screen + real keyboard  push('naming',{...}) → string | null
//   'prologue'  eight lines over pixel vignettes, ends on black
//   'welcome'   once, for players coming back from the old game
// Pictures are painted once with PixelForge at 1 px = 2 units, like the world.
// ─────────────────────────────────────────────────────────────
(function(){

// ═════════ THE LOGO ═════════
// Letters are fat strokes: [x,y] nodes in a 100×100 box, stamped with a rounded square.
const GLYPH={
  K:{w:94,s:[[[18,14],[18,86]],[[80,14],[28,54]],[[42,46],[82,86]]]},
  I:{w:72,s:[[[36,14],[36,86]],[[18,14],[54,14]],[[18,86],[54,86]]]},
  N:{w:92,s:[[[17,86],[17,14],[75,86],[75,14]]]},
  G:{w:96,s:[[[80,28],[66,15],[45,13],[24,25],[15,50],[24,75],[45,87],[66,85],[81,74],[81,56],[58,56]]]},
  B:{w:92,s:[[[17,14],[17,86]],[[17,14],[52,14],[67,23],[67,38],[52,48],[20,48]],[[20,48],[57,48],[76,59],[76,74],[58,86],[17,86]]]},
  U:{w:98,s:[[[17,14],[17,60],[28,80],[49,87],[70,80],[81,60],[81,14]]]},
  S:{w:92,s:[[[76,27],[61,14],[38,13],[20,23],[21,39],[46,50],[69,60],[77,73],[61,86],[36,87],[15,75]]]},
};
const GOLD=['#fffbd0','#fff08a','#ffe045','#ffc820','#fba714','#ee7f12'];
/** Stamp one letter's strokes into a mask. Returns nothing; mask holds 1 where the letter is. */
function stampLetter(mask,W,H,glyph,ox,oy,sc,rot){
  const cs=Math.cos(rot),sn=Math.sin(rot),R=13.5*sc,mid=glyph.w/2;
  for(const line of glyph.s)for(let i=1;i<line.length;i++){
    const[ax,ay]=line[i-1],[bx,by]=line[i],n=Math.ceil(Math.hypot(bx-ax,by-ay)*sc*1.5);
    for(let k=0;k<=n;k++){
      const u=lerp(ax,bx,k/n)-mid,v=lerp(ay,by,k/n)-50,cx=ox+(mid+u*cs-v*sn)*sc,cy=oy+(50+u*sn+v*cs)*sc;
      const r=R*(1.06-(v+50)/100*.16);                       // heavier at the top, like brush lettering
      for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){
        const dx=(x-cx)/r,dy=(y-cy)/r;if(dx*dx*dx*dx+dy*dy*dy*dy<=1&&x>=0&&y>=0&&x<W&&y<H)mask[y*W+x]=1;}
    }}
}
/** Fill, bevel, extrude and double-outline a word onto p. */
function drawWord(p,word,x,y,sc,wobble,deep){
  const W=p.w,H=p.h,all=new Uint8Array(W*H),letters=[];let cx=x;
  [...word].forEach((ch,i)=>{const g=GLYPH[ch],m=new Uint8Array(W*H),[rot,dy]=wobble[i];stampLetter(m,W,H,g,cx,y+dy,sc,rot);letters.push({m,x:cx,y:y+dy,w:g.w*sc});for(let k=0;k<m.length;k++)if(m[k])all[k]=1;cx+=g.w*sc+1;});
  const near=(m,px,py,r)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(i*i+j*j>r*r+1)continue;const a=px+i,b=py+j;if(a>=0&&b>=0&&a<W&&b<H&&m[b*W+a])return true;}return false;};
  const body=new Uint8Array(W*H);                            // letters plus their thickness below
  for(let py=0;py<H;py++)for(let px=0;px<W;px++)for(let d=0;d<=deep&&!body[py*W+px];d++)if(py>=d&&all[(py-d)*W+px])body[py*W+px]=1;
  for(let py=0;py<H;py++)for(let px=0;px<W;px++){if(body[py*W+px])continue;if(near(body,px,py,2))p.set(px,py,'#1e1c56');else if(near(body,px,py,3))p.set(px,py,'#8fd0ff');}
  for(let py=0;py<H;py++)for(let px=0;px<W;px++)if(body[py*W+px]&&!all[py*W+px])p.set(px,py,py>0&&all[(py-1)*W+px]?'#a8341c':(px+py)%4===0?'#6c1c3c':'#7e2232');
  for(const L of letters){const m=L.m,at=(a,b)=>a>=0&&b>=0&&a<W&&b<H&&m[b*W+a];
    for(let py=0;py<H;py++)for(let px=0;px<W;px++){if(!m[py*W+px])continue;
      const v=clamp((py-L.y)/(100*sc),0,.999)*(GOLD.length-1),f=v-Math.floor(v);
      let c=GOLD[Math.floor(v)+(f>.7||(f>.45&&(px+py)&1)?1:0)];
      if(!at(px-1,py-1)&&!at(px,py-1))c='#ffffff';else if(!at(px-1,py))c='#fff6b8';
      else if(!at(px,py+1)||!at(px+1,py+1))c='#c4520e';else if(!at(px+1,py))c='#dd7410';
      p.set(px,py,c);}}
  // a dark seam wherever two letters touch
  for(let i=1;i<letters.length;i++){const a=letters[i-1].m,b=letters[i].m;for(let k=0;k<a.length;k++)if(b[k]&&!a[k]&&(a[k-1]||a[k-W]||a[k+1]))p.set(k%W,(k/W)|0,'#1e1c56');}
  return letters;
}
/** The bottlecap, worn upside down so the crimps make the points of a crown. One side is bent.
 *  Drawn upright in its own 30×18 space, then sampled at an angle. (cx,cy) is the middle. */
function drawCap(p,cx,cy,rot,ink='#1e1c56'){
  const cs=Math.cos(rot),sn=Math.sin(rot),red=ramp('#e42c30'),q=new Px(p.w,p.h),TIP=[0,2,4,5,4,2],FLUTE=[0,2,3,4,3,1];
  for(let y=Math.floor(cy-18);y<cy+18;y++)for(let x=Math.floor(cx-18);x<cx+18;x++){
    const u=(x-cx)*cs+(y-cy)*sn,v=-(x-cx)*sn+(y-cy)*cs+9,k=u/(14.5*(1-(v-6)*.018));if(Math.abs(k)>1)continue;
    const round=Math.sqrt(1-k*k),bent=k>.55?(k-.55)*9:0,ph=((Math.floor(k*14.5+15)%6)+6)%6;
    const front=9+round*2-TIP[ph]+bent,foot=13.5+round*2.4,back=6-round*1.6-TIP[(ph+3)%6]*.6+bent;
    if(v>=front&&v<foot)q.set(x,y,v<front+1.2?'#fff0b0':v>foot-1.3?red[0]:red[clamp(FLUTE[ph]-(k>.5?1:0),0,4)]);
    else if(v>=back&&v<front)q.set(x,y,v<back+1.2?'#d8b070':'#7c3a2a');       // inside, and the far rim
  }
  q.outline(ink);q.outline(ink);p.stamp(q,0,0);
}
const SMALL={O:['.####.','######','##..##','##..##','##..##','######','.####.'],F:['######','######','##....','#####.','##....','##....','##....'],T:['######','######','..##..','..##..','..##..','..##..','..##..'],H:['##..##','##..##','##..##','######','##..##','##..##','##..##'],E:['######','######','##....','#####.','##....','######','######']};
const LOGO_W=172,LOGO_H=98;
/** 'KING OF THE BUGS' → one canvas, LOGO_W×LOGO_H px */
function makeLogo(){
  const W=LOGO_W,p=new Px(W,LOGO_H);
  drawWord(p,'KING',10,15,.33,[[-.05,1],[.03,0],[-.02,1],[.05,0]],4);
  // ribbon with OF THE
  const rib=new Px(W,LOGO_H),r=ramp('#d83a4a');
  rib.poly([[160,27],[170,27],[165,32],[170,37],[158,37]],r[1]);rib.gpoly([[119,20],[163,22],[163,35],[119,34]],r,{from:[119,20],to:[121,36]});rib.outline('#1e1c56');p.stamp(rib,0,0);
  let x=122;for(const w of['OF','THE']){for(const ch of w){p.sprite(x+1,26,SMALL[ch],{'#':'#6a1430'});p.sprite(x,25,SMALL[ch],{'#':'#fffbe8'});x+=7;}x+=3;}
  const L=drawWord(p,'BUGS',8,50,.42,[[-.04,0],[.02,1],[-.02,-1],[.05,0]],5);
  // the U is somebody: antennae and eyes
  const u=L[1],a=new Px(W,LOGO_H);
  for(const s of[-1,1]){const bx=u.x+(s<0?.17:.83)*u.w,by=u.y+4;a.curve(bx,by,bx+s*1,by-8,bx+s*6,by-10,'#fbb41c',2);a.ball(bx+s*7,by-10,2.4,2.4,'#ffd838',{spec:true});}
  a.outline('#1e1c56');a.outline('#1e1c56');for(let k=0;k<a.d.length;k++)if(a.d[k]>>>24&&!((p.d[k]>>>24)&&((k/W)|0)>u.y+1))p.d[k]=a.d[k];
  for(const s of[-1,1]){const ex=u.x+(s<0?.17:.83)*u.w,ey=u.y+12;p.ell(ex,ey,2.6,3.6,'#1e1c56');p.rect(ex-2,ey-3,2,2,'#ffffff');p.set(ex+1,ey+2,'#7878d0');}
  drawCap(p,24,12,-.2);
  return p.canvas();
}
window._mk=makeLogo;
})();
