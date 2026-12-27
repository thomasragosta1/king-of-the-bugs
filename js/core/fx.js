'use strict';
// ─────────────────────────────────────────────────────────────
// fx.js — whole-screen effects: shake, flash, fades, iris wipes,
// letterbox bars, and big title cards. Works over any scene.
// ─────────────────────────────────────────────────────────────
const Fx={
  shakeT:0,shakeM:0,flashT:0,flashN:1,flashC:'#fff',cover:0,coverC:'#000',mode:'fade',tw:null,bars:0,barsTo:0,card:null,cx:GW/2,cy:GH/2,
  /** Shakes the picture, and the phone with it. Each has its own switch in Options. */
  shake(mag=4,n=20){Input.buzz(20);if(!Opts.shake)return;this.shakeM=Math.max(this.shakeT>0?this.shakeM:0,mag);this.shakeT=Math.max(this.shakeT,n);this.shakeN=this.shakeT;},
  flash(c='#fff',n=14){this.flashC=c;this.flashT=this.flashN=Opts.flash?n:Math.max(n,24);},
  /** Animate the cover to v (1 = fully hidden). mode: 'fade' | 'iris' | 'bars' | 'pixel' */
  to(v,n=20,c='#000',mode='fade'){this.coverC=c;this.mode=mode;return new Promise(res=>{if(this.tw)this.tw.res();if(n<=0){this.cover=v;this.tw=null;res();return;}this.tw={a:this.cover,b:v,t:0,n,res};});},
  irisAt(x,y){this.cx=x;this.cy=y;},
  /** Big centred lines on black. Resolves when the player presses A, or after `hold` frames.
   *  o.draw(t): paint the whole screen yourself instead. It comes down over everything like a curtain, and goes up again. */
  title(lines,o={}){return new Promise(res=>{this.card={lines:Array.isArray(lines)?lines:[lines],t:0,hold:o.hold||0,sub:o.sub,col:o.color||'#f8f6e8',bg:o.bg||'#000',draw:o.draw,res,out:0};});},
  update(){if(this.shakeT>0)this.shakeT--;if(this.flashT>0)this.flashT--;const w=this.tw;if(w){w.t++;this.cover=lerp(w.a,w.b,smooth(w.t/w.n));if(w.t>=w.n){this.cover=w.b;this.tw=null;w.res();}}this.bars+=clamp(this.barsTo-this.bars,-.06,.06);
    // the name of the place you came into: its time starts once you can see it, and runs on while people talk
    const b=World.banner;if(b&&this.cover<.5&&!this.card&&Scenes.is('world')&&++b.t>170)World.banner=null;
    const c=this.card;if(c){c.t++;const skip=Input.pressed('a')||Input.tap||(typeof Test!=='undefined'&&Test.fast);if(!c.out&&((c.hold&&c.t>=c.hold)||(c.t>24&&skip))){c.out=1;Input.eat('a');Input.tap=null;}else if(c.out&&++c.out>16){this.card=null;c.res();}}},
  pre(){if(this.shakeT>0){const k=this.shakeT/this.shakeN*this.shakeM;X.translate(Math.round(rnd(-k,k)),Math.round(rnd(-k,k)));}},
  /** Film bars belong to the walking-about screen; battles, menus and pictures opened on top get the whole screen. */
  barsNow(){return Scenes.is('world')?this.bars:0;},
  post(){
    if(this.barsNow()>0){const h=Math.round(this.bars*34);X.fillStyle='#000';X.fillRect(0,0,GW,h);X.fillRect(0,GH-h,GW,h);}
    if(this.flashT>0){X.globalAlpha=(this.flashT/this.flashN)*(Opts.flash?.92:.3);X.fillStyle=this.flashC;X.fillRect(0,0,GW,GH);X.globalAlpha=1;}
    const v=this.cover;if(v>0){X.fillStyle=this.coverC;if(this.mode==='iris'){const R=Math.hypot(GW,GH)*(1-v);X.beginPath();X.rect(0,0,GW,GH);X.arc(this.cx,this.cy,Math.max(0,R),0,Math.PI*2,true);X.fill('evenodd');}
      else if(this.mode==='bars'){const n=12,h=GH/n;for(let i=0;i<n;i++){const w=GW*clamp(v*1.6-(i%2?.3:0)-i*.025,0,1);X.fillRect(i%2?GW-w:0,i*h,w,h+1);}if(v>=1)X.fillRect(0,0,GW,GH);}
      else if(this.mode==='pixel'){const s=24;for(let y=0;y<GH;y+=s)for(let x=0;x<GW;x+=s)if(hash2(x,y,4)<v)X.fillRect(x,y,s,s);}
      else{X.globalAlpha=v;X.fillRect(0,0,GW,GH);X.globalAlpha=1;}}
    const c=this.card;if(c&&c.draw){X.save();X.translate(0,-Math.round(GH*(c.out?ease.in(c.out/16):1-ease.out(c.t/16))));c.draw(c.t);X.restore();}
    else if(c){const a=c.out?1-c.out/16:clamp(c.t/18,0,1);X.globalAlpha=a;X.fillStyle=c.bg;X.fillRect(0,0,GW,GH);const n=c.lines.length;c.lines.forEach((l,i)=>{X.globalAlpha=a*clamp((c.t-8-i*16)/18,0,1);H(l,GW/2,GH/2+(i-(n-1)/2)*34+6,l.length>24?12:16,c.col,'center');});if(c.sub){X.globalAlpha=a*clamp((c.t-20-n*16)/18,0,1);T(c.sub,GW/2,GH/2+n*17+26,20,'#9aa0b8','center');}X.globalAlpha=1;}
  },
};
