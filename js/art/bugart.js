'use strict';
// ─────────────────────────────────────────────────────────────
// bugart.js — sprite registry for bugs. The drawings live in bugs_a.js … bugs_e.js.
//   defBug('stag',{ draw(p,f){...64×64, facing LEFT, feet near y=58...}, mini(p,f){...16×16, facing LEFT...} })
// f is the animation frame (0 or 1).
// ─────────────────────────────────────────────────────────────
const BUGART={};
function defBug(id,d){BUGART[id]=d;}
const BugArt={
  _c:new Map(),
  /** 64×64 battle sprite facing left. o:{frame,gold,flip,back,sil:'#hex'} */
  get(id,o={}){const k='B'+id+(o.frame?1:0)+(o.gold?'g':'')+(o.flip?'f':'')+(o.sil||'');let c=this._c.get(k);if(c)return c;const p=new Px(64,64),d=BUGART[id];try{if(d)d.draw(p,o.frame?1:0);else this._stub(p,id);}catch(e){console.error('bug art',id,e);this._stub(p,id);}
    p.at(0,0).unclip();c=this._finish(p,id,o);this._c.set(k,c);return c;},
  /** 16×16 overworld sprite. dir left/right mirror; up/down keep the last side. */
  mini(id,dir='left',frame=0,o={}){const flip=dir==='right'||dir==='up',k='M'+id+(frame?1:0)+(flip?'f':'')+(o.gold?'g':'')+(o.sil||'');let c=this._c.get(k);if(c)return c;const p=new Px(16,16),d=BUGART[id];try{if(d&&d.mini)d.mini(p,frame?1:0,dir);else this._stubMini(p,id,frame);}catch(e){console.error('bug mini',id,e);this._stubMini(p,id,frame);}
    p.at(0,0).unclip();c=this._finish(p,id,Object.assign({flip},o));this._c.set(k,c);return c;},
  _finish(p,id,o){if(o.gold)this._gild(p);if(o.sil)p.each(()=>o.sil);let c=p.canvas();if(o.flip){const q=makeCanvas(p.w,p.h),g=q.getContext('2d');g.translate(p.w,0);g.scale(-1,1);g.drawImage(c,0,0);c=q;}return c;},
  /** Golden bugs: whatever colour a bug mostly is turns to gold; the rest swings to teal if it was cool. */
  _gild(p){let cool=0,all=0;p.each((x,y,[r,g,b])=>{const[h,s,l]=rgb2hsl(r,g,b);if(l<.13||l>.95)return undefined;all++;if(h>150&&h<290)cool++;return undefined;});const blue=cool>all*.45;p.each((x,y,c)=>this.golden(c,blue));},
  golden([r,g,b],blue){const[h,s,l]=rgb2hsl(r,g,b);if(l<.13||l>.95)return undefined;const cool=!blue&&h>150&&h<290;return hslHex(cool?168:44+(l-.5)*14,cool?.75:.92,clamp(l*1.08+.04,0,.94));},
  _stub(p,id){const c=TYPES[BUGS[id]?BUGS[id].type:'BEETLE'].col;for(const x of[22,34,44])p.limb([[x,40],[x-6,48],[x-8,57]],1.6,1,'#403028');p.ball(38,36,18,13,c,{dither:.5});p.ball(18,38,9,8,mixHex(c,'#000000',.2));p.ell(14,37,2,2,'#fff');p.set(13,37,'#000');p.outline();},
  _stubMini(p,id,f){const c=TYPES[BUGS[id]?BUGS[id].type:'BEETLE'].col;p.ball(9,9,5,4,c);p.ball(4,10,2.5,2.5,mixHex(c,'#000000',.2));p.set(3,10,'#fff');for(const x of[5,8,11])p.line(x,12,x-1+(f?1:0),14,'#302018');p.outline();},
};
/** 24×24 item icons. defItemArt('berry',p=>{...}) */
const ITEMART={};function defItemArt(id,fn){ITEMART[id]=fn;}
const ItemArt={_c:{},get(id){if(this._c[id])return this._c[id];const p=new Px(24,24),f=ITEMART[id];try{if(f)f(p);else throw 0;}catch(e){if(e)console.error('item art',id,e);const k=(ITEMS[id]||{}).kind,c={heal:'#e05070',net:'#58a0e0',boost:'#e8a030',field:'#78b858',egg:'#d8c090',key:'#a878d8'}[k]||'#999';p.ball(12,13,8,8,c,{spec:true});p.outline();}return this._c[id]=p.canvas();}};
/** 32×32 crest badges. defCrestArt('moss',p=>{...}) */
const CRESTART={};function defCrestArt(id,fn){CRESTART[id]=fn;}
const CrestArt={_c:{},get(id){if(this._c[id])return this._c[id];const p=new Px(32,32);if(CRESTART[id])CRESTART[id](p);else{p.ball(16,16,12,12,CRESTS[id].col,{spec:true});p.outline();}return this._c[id]=p.canvas();},
  /** The same shape in one color. a<1 lets the picture show through. */
  tint(id,c,a=1){const n=id+c+a;if(this._c[n])return this._c[n];const k=makeCanvas(32,32),g=k.getContext('2d');g.drawImage(this.get(id),0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=c;g.fillRect(0,0,32,32);return this._c[n]=k;},
  /** As a thick coin, turned by `a`: a stack of edges with a face on whichever side is showing. (x,foot) is the middle of its bottom edge. gleam 0..1 = a band of light on its way across */
  coin(g,id,x,foot,w,h,a=0,thick=6,gleam=1){const P=ramp(CRESTS[id].col),c=Math.cos(a),s=Math.sin(a),ww=Math.max(4,Math.round(w*Math.abs(c))),put=(im,dx)=>g.drawImage(im,Math.round(x-ww/2+dx),foot-h,ww,h),edge=this.tint(id,P[0]);
    for(let i=0;i<=thick;i++)put(edge,(i/thick-.5)*thick*2*s);put(c>=0?this.get(id):this.tint(id,P[1],.72),-thick*s*Math.sign(c));
    if(gleam<1){const k=makeCanvas(32,32),q=k.getContext('2d'),X0=-14+gleam*56;q.drawImage(this.tint(id,'#ffffff'),0,0);q.globalCompositeOperation='destination-in';q.fillStyle='#fff';q.beginPath();q.moveTo(X0,0);q.lineTo(X0+7,0);q.lineTo(X0-7,32);q.lineTo(X0-14,32);q.fill();put(k,0);}},
};
