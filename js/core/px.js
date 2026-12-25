'use strict';
// ─────────────────────────────────────────────────────────────
// px.js — PixelForge. A little software rasteriser for drawing
// GBA-style pixel sprites in code: shaded balls, limbs, polygons,
// automatic outlines. Everything is hard-edged (no antialiasing).
// See docs/ART.md for how to use it.
// ─────────────────────────────────────────────────────────────
function hexRGB(h){
  if(h[0]!=='#')return null;
  if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];
  const n=parseInt(h.slice(1,7),16);return[(n>>16)&255,(n>>8)&255,n&255];
}
const _c32=new Map();
/** '#rgb', '#rrggbb', '#rrggbbaa' → packed ABGR uint32 (little endian) */
function c32(h){
  if(typeof h==='number')return h;
  let v=_c32.get(h);if(v!==undefined)return v;
  const[r,g,b]=hexRGB(h);const a=h.length===9?parseInt(h.slice(7),16):255;
  v=((a<<24)|(b<<16)|(g<<8)|r)>>>0;_c32.set(h,v);return v;
}
function rgbHex(r,g,b){const f=v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0');return'#'+f(r)+f(g)+f(b);}
function mixHex(a,b,t){const A=hexRGB(a),B=hexRGB(b);return rgbHex(lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2],B[2],t));}
function rgb2hsl(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;let h=0,s=0;if(M!==m){const d=M-m;s=l>.5?d/(2-M-m):d/(M+m);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return[h,s,l];}
function hslHex(h,s,l){h=((h%360)+360)%360;s=clamp(s,0,1);l=clamp(l,0,1);const f=n=>{const k=(n+h/30)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1));};return rgbHex(f(0)*255,f(8)*255,f(4)*255);}
const _rampCache=new Map();
/** Build a hue-shifted 5-tone ramp (dark→light) from one mid colour.
 *  Shadows lean toward blue/purple, highlights toward yellow, like GBA art. */
function ramp(base,o={}){
  const key=base+JSON.stringify(o);if(_rampCache.has(key))return _rampCache.get(key);
  const[r,g,b]=hexRGB(base),[h,s,l]=rgb2hsl(r,g,b);
  const con=o.contrast||1,n=o.steps||5,out=[];
  const toward=(from,to,t)=>{let d=((to-from+540)%360)-180;return from+d*t;};
  for(let i=0;i<n;i++){
    const t=(i/(n-1))*2-1; // -1..1
    const L=t<0?l*(1+t*.62*con):l+(1-l)*t*.44*con;
    const H=t<0?toward(h,255,-t*.16):toward(h,58,t*.18);
    const S=t<0?Math.min(1,s*(1-t*.12)):Math.min(1,s*(1+t*.1));
    out.push(hslHex(H,S,L));
  }
  _rampCache.set(key,out);return out;
}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
class Px{
  constructor(w,h){this.w=w|0;this.h=h|0;this.d=new Uint32Array(this.w*this.h);this.ox=0;this.oy=0;this.clipTo=null;this.behind=false;}
  // ── basics ──
  /** Shift the origin for subsequent drawing. */
  at(x=0,y=0){this.ox=x;this.oy=y;return this;}
  set(x,y,c){x=Math.round(x+this.ox);y=Math.round(y+this.oy);if(x<0||y<0||x>=this.w||y>=this.h)return;
    const i=y*this.w+x;if(this.clipTo&&!this.clipTo[i])return;if(this.behind&&(this.d[i]>>>24))return;
    if(c===null){this.d[i]=0;return;}
    c=c32(c);const a=c>>>24;if(a===255||!(this.d[i]>>>24)){this.d[i]=c;return;}
    const o=this.d[i],k=a/255,m=(s)=>Math.round(((o>>>s)&255)*(1-k)+((c>>>s)&255)*k);
    this.d[i]=((255<<24)|(m(16)<<16)|(m(8)<<8)|m(0))>>>0;}
  get(x,y){x=x+this.ox|0;y=y+this.oy|0;if(x<0||y<0||x>=this.w||y>=this.h)return 0;return this.d[y*this.w+x];}
  /** Only draw where pixels are already opaque (great for spots, stripes, shine). Call unclip() after. */
  clip(){this.clipTo=new Uint8Array(this.d.length);for(let i=0;i<this.d.length;i++)this.clipTo[i]=(this.d[i]>>>24)?1:0;return this;}
  unclip(){this.clipTo=null;return this;}
  rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);return this;}
  line(x0,y0,x1,y1,c,t=1){const n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));
    for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),y=lerp(y0,y1,i/n);if(t<=1)this.set(x,y,c);else this.ell(x,y,t/2,t/2,c);}return this;}
  /** polyline: pts [[x,y],...] */
  path(pts,c,t=1){for(let i=1;i<pts.length;i++)this.line(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],c,t);return this;}
  /** quadratic curve */
  curve(x0,y0,cx,cy,x1,y1,c,t=1){let px=x0,py=y0;for(let i=1;i<=14;i++){const u=i/14,v=1-u;const x=v*v*x0+2*v*u*cx+u*u*x1,y=v*v*y0+2*v*u*cy+u*u*y1;this.line(px,py,x,y,c,t);px=x;py=y;}return this;}
  ell(cx,cy,rx,ry,c){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x-cx)/(rx+.35),dy=(y-cy)/(ry+.35);if(dx*dx+dy*dy<=1)this.set(x,y,c);}return this;}
  ring(cx,cy,rx,ry,c,t=1){for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const a=Math.hypot((x-cx)/(rx+.35),(y-cy)/(ry+.35)),b=Math.hypot((x-cx)/Math.max(.1,rx-t+.35),(y-cy)/Math.max(.1,ry-t+.35));if(a<=1&&b>1)this.set(x,y,c);}return this;}
  _inPoly(pts,x,y){let r=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j],yi=a[1],yj=b[1];if((yi>y)===(yj>y))continue;const xi=a[0],xj=b[0];if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)r=!r;}return r;}
  poly(pts,c){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++)if(this._inPoly(pts,x+.01,y+.01))this.set(x,y,c);return this;}
  // ── shaded primitives (r = colour ramp dark→light, or a single hex that becomes a ramp) ──
  _tone(r,v,x,y,dither){const n=r.length;let t=clamp(v,0,.9999)*n;if(dither){const f=t-Math.floor(t);t=Math.floor(t)+(f>BAYER[((y&3)<<2)|(x&3)]*dither+(1-dither)*.5?1:0);if(!dither)t=Math.floor(t);}else t=Math.floor(t);return r[clamp(t|0,0,n-1)];}
  /** Shaded ellipsoid lit from top-left. o:{light:[x,y],dither:0..1,amb,spec:true|color,rot:radians} */
  ball(cx,cy,rx,ry,r,o={}){
    if(typeof r==='string')r=ramp(r);
    const lx=(o.light||[-.5,-.7])[0],ly=(o.light||[-.5,-.7])[1],lz=Math.sqrt(Math.max(.05,1-lx*lx-ly*ly));
    const rot=o.rot||0,cs=Math.cos(rot),sn=Math.sin(rot),R=Math.max(rx,ry);
    for(let y=Math.floor(cy-R-1);y<=Math.ceil(cy+R+1);y++)for(let x=Math.floor(cx-R-1);x<=Math.ceil(cx+R+1);x++){
      const ux=x-cx,uy=y-cy,ex=(ux*cs+uy*sn)/(rx+.35),ey=(-ux*sn+uy*cs)/(ry+.35),q=ex*ex+ey*ey;if(q>1)continue;
      const nz=Math.sqrt(1-q),nx=ex*cs-ey*sn,ny=ex*sn+ey*cs;
      let v=(nx*lx+ny*ly+nz*lz)*.5+.5;v=clamp((v-.18)/.8,0,1)*(1-(o.amb||0))+(o.amb||0);
      this.set(x,y,this._tone(r,v*.98,Math.round(x+this.ox),Math.round(y+this.oy),o.dither||0));
    }
    if(o.spec){const sx=cx+lx*rx*.55,sy=cy+ly*ry*.55,c=o.spec===true?'#ffffff':o.spec;this.set(sx,sy,c);if(Math.min(rx,ry)>4){this.set(sx+1,sy,c);this.set(sx,sy+1,c);}}
    return this;}
  /** Tapered shaded tube along points: legs, horns, antennae, stems, worms. */
  limb(pts,r0,r1,r){if(typeof r==='string')r=ramp(r);let L=0;const seg=[];for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(l);L+=l;}
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),m=Math.max(r0,r1)+1;
    for(let y=Math.floor(Math.min(...ys)-m);y<=Math.max(...ys)+m;y++)for(let x=Math.floor(Math.min(...xs)-m);x<=Math.max(...xs)+m;x++){
      let best=1e9,bt=0,bx=0,by=0,acc=0;for(let i=1;i<pts.length;i++){const[ax,ay]=pts[i-1],[ex,ey]=pts[i],l2=seg[i-1]*seg[i-1]||1;const t=clamp(((x-ax)*(ex-ax)+(y-ay)*(ey-ay))/l2,0,1),qx=ax+(ex-ax)*t,qy=ay+(ey-ay)*t,d=Math.hypot(x-qx,y-qy);if(d<best){best=d;bt=(acc+t*seg[i-1])/(L||1);bx=x-qx;by=y-qy;}acc+=seg[i-1];}
      const rad=lerp(r0,r1,bt);if(best>rad+.3)continue;const k=rad<.8?.45:clamp(.5+(-bx*.5-by*.75)/(rad+.3)*.5,0,1);this.set(x,y,this._tone(r,k,x,y,0));}
    return this;}
  /** Polygon with a linear ramp across a light direction. o:{from:[x,y],to:[x,y],dither} (from=lightest) */
  gpoly(pts,r,o={}){if(typeof r==='string')r=ramp(r);const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const f=o.from||[Math.min(...xs),Math.min(...ys)],t=o.to||[Math.max(...xs),Math.max(...ys)],dx=t[0]-f[0],dy=t[1]-f[1],l2=dx*dx+dy*dy||1;
    for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++)if(this._inPoly(pts,x+.01,y+.01)){const u=clamp(((x-f[0])*dx+(y-f[1])*dy)/l2,0,1);this.set(x,y,this._tone(r,1-u,x,y,o.dither||0));}return this;}
  /** Rect with a vertical (or horizontal) ramp, light at top/left. */
  grect(x,y,w,h,r,o={}){return this.gpoly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],r,{from:[x,y],to:o.horiz?[x+w,y]:[x,y+h],dither:o.dither});}
  // ── whole-sprite passes ──
  /** Copy the left half onto the right around axis x (default centre). Draw one side only! */
  mirror(ax=(this.w-1)/2){for(let y=0;y<this.h;y++)for(let x=0;x<Math.ceil(ax);x++){const m=Math.round(2*ax-x);if(m>=0&&m<this.w){const s=this.d[y*this.w+x];if(s>>>24)this.d[y*this.w+m]=s;}}return this;}
  /** 1px outline around everything drawn so far. 'auto' darkens the neighbouring colour (GBA selective outline). */
  outline(c='auto',o={}){const s=this.d.slice(),w=this.w,h=this.h;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(s[i]>>>24)continue;let n=0;
      if(x>0&&s[i-1]>>>24)n=s[i-1];else if(x<w-1&&s[i+1]>>>24)n=s[i+1];else if(y>0&&s[i-w]>>>24)n=s[i-w];else if(y<h-1&&s[i+w]>>>24)n=s[i+w];
      if(!n||(n>>>24)<200)continue;if(c==='auto'){const k=o.k||.32;const r=(n&255)*k,g=((n>>8)&255)*k,b=Math.min(255,((n>>16)&255)*k+10);this.d[i]=((255<<24)|((b|0)<<16)|((g|0)<<8)|(r|0))>>>0;}else this.d[i]=c32(c);}return this;}
  /** Per-pixel edit of opaque pixels: fn(x,y,[r,g,b]) → '#hex' | undefined */
  each(fn){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const v=this.d[y*this.w+x];if(!(v>>>24))continue;const r=fn(x,y,[v&255,(v>>8)&255,(v>>16)&255]);if(r!==undefined)this.d[y*this.w+x]=r===null?0:((c32(r)&0xffffff)|(v&0xff000000))>>>0;}return this;}
  /** Paint a sprite written as text. rows:['..a','.ab'] pal:{a:'#..'}  '.' and ' ' = transparent */
  sprite(x,y,rows,pal){rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c!=='.'&&c!==' '&&pal[c])this.set(x+i,y+j,pal[c]);}});return this;}
  /** Stamp another Px (o.flip mirrors it) */
  stamp(p,x,y,o={}){for(let j=0;j<p.h;j++)for(let i=0;i<p.w;i++){const v=p.d[j*p.w+(o.flip?p.w-1-i:i)];if(v>>>24)this.set(x+i,y+j,v);}return this;}
  canvas(){const c=makeCanvas(this.w,this.h),g=c.getContext('2d'),im=g.createImageData(this.w,this.h);new Uint32Array(im.data.buffer).set(this.d);g.putImageData(im,0,0);return c;}
}
/** Convenience: pxCanvas(32,32,p=>{...}) → canvas */
function pxCanvas(w,h,fn){const p=new Px(w,h);fn(p);return p.canvas();}
