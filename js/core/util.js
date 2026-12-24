'use strict';
// ─────────────────────────────────────────────────────────────
// util.js — tiny shared helpers. No game state in here.
// ─────────────────────────────────────────────────────────────
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
const ease={
  out:t=>1-Math.pow(1-clamp(t,0,1),3),
  in:t=>Math.pow(clamp(t,0,1),3),
  inOut:t=>{t=clamp(t,0,1);return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;},
  back:t=>{t=clamp(t,0,1);const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2);},
  bounce:t=>{t=clamp(t,0,1);const n=7.5625,d=2.75;
    if(t<1/d)return n*t*t;if(t<2/d)return n*(t-=1.5/d)*t+.75;
    if(t<2.5/d)return n*(t-=2.25/d)*t+.9375;return n*(t-=2.625/d)*t+.984375;},
};
/** Deterministic hash of up to three ints → [0,1). Use for stable decoration noise. */
function hash2(x,y=0,s=0){
  let h=(x|0)*374761393+(y|0)*668265263+(s|0)*2147483647;
  h=(h^(h>>>13))>>>0;h=Math.imul(h,1274126177)>>>0;
  return ((h^(h>>>16))>>>0)/4294967296;
}
/** Seeded RNG: const r=seeded(5); r() → [0,1) */
function seeded(seed){let a=(seed|0)||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/** Smooth value noise → [0,1) */
function vnoise(x,y,s=0){
  const xi=Math.floor(x),yi=Math.floor(y),u=smooth(x-xi),v=smooth(y-yi);
  return lerp(lerp(hash2(xi,yi,s),hash2(xi+1,yi,s),u),lerp(hash2(xi,yi+1,s),hash2(xi+1,yi+1,s),u),v);
}
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const chance=p=>Math.random()<p;
/** Weighted pick. items:[[value,weight],...] */
function wpick(items){let t=0;for(const i of items)t+=i[1];let r=Math.random()*t;for(const i of items){r-=i[1];if(r<=0)return i[0];}return items[0][0];}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c;}
const DIRS={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const DIRN=['up','right','down','left'];
const OPP={up:'down',down:'up',left:'right',right:'left'};
