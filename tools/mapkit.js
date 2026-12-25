// tools/mapkit.js — sketch map rows with shapes instead of counting characters.
//   const M=require('./tools/mapkit'); const m=new M(44,36,'.');
//   m.border('T',2).road([[21,0],[21,16]],3).ell(21,17,7,5,'=').ell(21,17,5,3,'.').rect(26,24,8,6,'~').scatter('t',0.02,'.');
//   m.keep([[9,10,3,2]]);  // clear blockers (T t o h f) from [x,y,w,h] areas
//   console.log(m.toString());   // paste-ready rows:[...]
class M{
  constructor(w,h,c='.'){this.w=w;this.h=h;this.g=Array.from({length:h},()=>Array(w).fill(c));let s=7;this.r=()=>(s=(s*16807)%2147483647)/2147483647;}
  seed(n){let s=n||7;this.r=()=>(s=(s*16807)%2147483647)/2147483647;return this;}
  set(x,y,c){if(x>=0&&y>=0&&x<this.w&&y<this.h)this.g[y][x]=c;return this;}
  get(x,y){return this.g[y]&&this.g[y][x];}
  rect(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);return this;}
  frame(x,y,w,h,c){for(let i=0;i<w;i++){this.set(x+i,y,c);this.set(x+i,y+h-1,c);}for(let j=0;j<h;j++){this.set(x,y+j,c);this.set(x+w-1,y+j,c);}return this;}
  ell(cx,cy,rx,ry,c){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(((x-cx)/(rx+.3))**2+((y-cy)/(ry+.3))**2<=1)this.set(x,y,c);return this;}
  blob(cx,cy,rx,ry,c,rough=.35){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const a=Math.atan2(y-cy,x-cx),k=1+rough*(Math.sin(a*3+cx)*.5+Math.sin(a*5+cy)*.3);if(((x-cx)/(rx*k+.3))**2+((y-cy)/(ry*k+.3))**2<=1)this.set(x,y,c);}return this;}
  /** Path through points, w tiles wide, axis-aligned legs (horizontal first unless vfirst) */
  road(pts,w=2,c='=',vfirst){const o=Math.floor((w-1)/2);const seg=(x0,y0,x1,y1)=>{for(let y=Math.min(y0,y1)-o;y<=Math.max(y0,y1)-o+w-1;y++)for(let x=Math.min(x0,x1)-o;x<=Math.max(x0,x1)-o+w-1;x++)this.set(x,y,c);};for(let i=1;i<pts.length;i++){const[a,b]=pts[i-1],[d,e]=pts[i];if(a!==d&&b!==e){if(vfirst){seg(a,b,a,e);seg(a,e,d,e);}else{seg(a,b,d,b);seg(d,b,d,e);}}else seg(a,b,d,e);}return this;}
  border(c='T',n=2,ragged=true){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const d=Math.min(x,y,this.w-1-x,this.h-1-y);if(d<n||(ragged&&d===n&&this.r()<.4))this.set(x,y,c);}return this;}
  scatter(c,p,on='.'){for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(on.includes(this.g[y][x])&&this.r()<p)this.g[y][x]=c;return this;}
  keep(areas,c='.'){for(const[x,y,w=1,h=1]of areas)for(let j=0;j<h;j++)for(let i=0;i<w;i++)if('TtohfpP'.includes(this.get(x+i,y+j)))this.set(x+i,y+j,c);return this;}
  stamp(x,y,rows){rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='?')this.set(x+i,y+j,c);}));return this;}
  rows(){return this.g.map(r=>r.join(''));}
  toString(){return 'rows:[\n'+this.rows().map(r=>`'${r.replace(/'/g,"\\'")}',`).join('\n')+'\n],';}
}
module.exports=M;
