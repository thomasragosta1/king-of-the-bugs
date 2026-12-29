'use strict';
// ─────────────────────────────────────────────────────────────
// main.js — fixed 60Hz loop, screen scaling, pointer and touch controls.
// draw() runs once per displayed frame, update() exactly 60×/s.
// ─────────────────────────────────────────────────────────────
const Main={
  W:document.getElementById('game-wrap'),k:1,acc:0,last:0,frame:0,fps:60,errs:0,bad:0,
  resize(){
    const vw=window.innerWidth,vh=window.innerHeight,touch=Touch.on,land=vw>vh*1.05,css=document.body.style;let cw,ch;
    // held sideways, the picture stops short of the bottom edge: a thumb there would pull up the phone's own bar instead
    const low=touch&&land?Math.max(12,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--home'))||0):0;css.setProperty('--low',low+'px');
    document.body.classList.toggle('touch',touch);document.body.classList.toggle('land',land);document.body.classList.toggle('lefty',!!Opts.lefty);
    if(touch&&!land){const pad=Math.max(190,Math.min(300,vh*.34));cw=Math.min(vw,(vh-pad)*GW/GH);}else if(touch){/* 16: the pad stands 8 in from the edge and feels a thumb 8 further than it looks */cw=Math.min(vw-2*(Math.min(150,vw*.17)+16),(vh-low)*GW/GH);}else cw=Math.min(vw,vh*GW/GH);
    cw=Math.floor(cw);ch=Math.floor(cw*GH/GW);
    const dpr=window.devicePixelRatio||1;this.k=clamp(Math.round(cw*dpr/GW+.25),1,4);
    if(SCREEN.width!==GW*this.k){SCREEN.width=GW*this.k;SCREEN.height=GH*this.k;}
    SCREEN.style.width=cw+'px';SCREEN.style.height=ch+'px';this.W.style.width=cw+'px';this.W.style.height=ch+'px';
    SCREEN.style.imageRendering=(cw*dpr)%GW===0?'pixelated':'auto';
  },
  step(){const s=Scenes.top;G.stats.time+=1/60;UI.update();if(typeof Dialog!=='undefined'&&Dialog.active)Dialog.update();else if(s&&s.update){s.t++;s.update();}if(typeof Script!=='undefined')Script.tick();if(typeof Fx!=='undefined')Fx.update();if(App.on)Cloud.tick();else Canary.tick();Input.endFrame();this.frame++;},
  draw(){X.setTransform(this.k,0,0,this.k,0,0);X.imageSmoothingEnabled=false;X.globalAlpha=1;X.globalCompositeOperation='source-over';
    let i=Scenes.stack.length-1;while(i>0&&Scenes.stack[i].modal)i--;X.fillStyle='#000';X.fillRect(0,0,GW,GH);
    X.save();if(typeof Fx!=='undefined')Fx.pre();let s;for(;i<Scenes.stack.length&&i>=0;i++){s=Scenes.stack[i];UI.under=s!==Scenes.top;UI.begin(s.name);X.save();s.draw&&s.draw();X.restore();}if(s!==Scenes.top)UI.items=[];   // it closed while drawing: the buttons it still put down are nobody's
    X.restore();Fx.post();/* talk goes on top of fades and film bars, so people can speak over a black screen */Reveal.after();if(Dialog.active&&!Fx.card){X.save();Dialog.draw();X.restore();}UI.under=false;UI.fire=null;UI.drawToasts();},
  loop(now){requestAnimationFrame(t=>Main.loop(t));if(!this.last)this.last=now;let dt=Math.min(100,now-this.last);this.last=now;
    this.fps=lerp(this.fps,1000/Math.max(1,dt),.05);if(typeof Test!=='undefined'&&Test.manual)return;
    this.acc+=dt;let n=0;try{Input.pollPads();while(this.acc>=1000/60-.5&&n<4){this.step();this.acc-=1000/60;n++;}if(n===4)this.acc=0;if(n){this.draw();this.bad=0;if(App.on&&Scenes.has('title'))App.ready();}}
    catch(e){this.errs++;this.acc=0;console.error(e);if(App.on&&this.bad>60&&Input.edge.a)location.reload();Input.endFrame();
      // One bad picture passes. If it keeps failing, say what to do: the words are drawn here, because draw() never gets that far.
      if(++this.bad===1)UI.toast('Something went wrong. Your last save is safe.');else if(this.bad%240===60){UI.toast(App.on?'The game is stuck. Tap the screen to start it again.':'The game is stuck. Please reload the page.',{life:240});if(App.on)App.stuck();}
      for(let i=0;i<40;i++)X.restore();try{X.setTransform(this.k,0,0,this.k,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';UI.drawToasts();}catch(_){}}
    Ambient.update();Touch.sync();},
  /** 'Play it' in tools/editor.html: try the map you are editing, without touching any save. */
  playEdit(){let e=null;try{e=JSON.parse(Store.getItem('kotb3_edit'));}catch(_){}const m=e&&MAPS[e.map];if(!m){Scenes.push('title');return;}m.rows=e.rows;m.objects.push(...e.objects.map(o=>[...o,{}]));m._ex=null;Terrain.build(m);currentSlot=null;G=freshState();G.party.push(newBug('stag',30));Scenes.push('world',{map:e.map});},
  async boot(){Touch.init();this.resize();window.addEventListener('resize',()=>this.resize());
    try{await Promise.race([Promise.all(['20px "Jersey 10"','20px "Jersey 15"','8px "Press Start 2P"'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
    document.getElementById('boot')?.remove();if(Test.on)await Test.boot();else if(/[?&]edit/.test(location.search))this.playEdit();else Scenes.push('title');requestAnimationFrame(t=>this.loop(t));},
};
// ── are the pictures still there? ──
/** The website's guard (the app has its own, docs/APP.md). A phone may end the process that draws for the page, mostly while another app is in front.
 *  The game runs on, but everything it has ever painted is empty and nobody says so. So a small white picture hangs among the others. When it has gone,
 *  the game waits for a quiet moment, saves and starts again: at most once in ten minutes, and never when that can't be remembered. */
const Canary={bird:null,n:0,gone:false,still:0,KEY:'kotb3_again',
  paint(){const c=makeCanvas(64,64),g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,64);return c;},
  white(c){const g=makeCanvas(1,1).getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0,1,1);return g.getImageData(0,0,1,1).data.every(v=>v>200);},
  /** Some browsers don't let anyone read pixels, or answer with made-up ones. There a fresh white picture isn't white either, and we know nothing. */
  dead(){try{return!this.white(this.bird)&&this.white(this.paint())&&this.white(this.paint());}catch(e){return false;}},
  /** Would starting again cost the player anything? Not on the bare title, and not standing about in the world. A visit to the safari park isn't saved until it is over. */
  quiet(){return Scenes.stack.length===1&&(Scenes.is('title')?!Scenes.top.busy&&!Fx.tw&&!Fx.cover:Cloud.quiet()&&!flag('saf_on'));},
  tick(){if(App.on||Test.on)return;if(!this.bird){this.bird=this.paint();return;}
    if(!this.gone){if(++this.n<600)return;this.n=0;this.gone=this.dead();this.still=0;return;}
    this.still=this.quiet()?this.still+1:0;if(this.still>45){this.still=0;this.again();}},
  again(){try{const now=Date.now();if(now-(+sessionStorage.getItem(this.KEY)||0)<600000)return;
      if(!Scenes.is('title')&&!Save.write()){this.gone=false;this.n=-36000;return;}   // it can't be saved, and the player has been told why: leave everything as it is, look again in ten minutes
      sessionStorage.setItem(this.KEY,now);if(+sessionStorage.getItem(this.KEY)===now)location.reload();}catch(e){}this.gone=false;this.n=-36000;},
};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Canary.n>=0)Canary.n=570;});   // back from another app: look in half a second
// ── soft glow around the screen that follows the game's colours ──
const Ambient={el:document.getElementById('amb'),g:null,n:0,update(){if(!this.el||Touch.on||this.n++%12)return;if(!this.g){this.el.width=20;this.el.height=18;this.g=this.el.getContext('2d');}this.g.globalAlpha=.25;this.g.drawImage(SCREEN,0,0,20,18);}};

// ── pointer on the canvas ──
(function(){
  const pos=e=>{const r=SCREEN.getBoundingClientRect();return{x:(e.clientX-r.left)*GW/r.width,y:(e.clientY-r.top)*GH/r.height};};let d=null;
  let count=0;const fingers=[]; // every finger that is down, newest last. n: which touch it is, so that a new one starts a new circle (Input.crank)
  SCREEN.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType==='touch'){Input.mode='touch';}else Input.mode='keys';const p=pos(e);p.n=++count;d={x0:p.x,y0:p.y,x:p.x,y:p.y,n:p.n,id:e.pointerId,moved:false,at:performance.now()};const k=fingers.findIndex(q=>q.id===e.pointerId);if(k>=0)fingers.splice(k,1);fingers.push(d);Input.hold=p;try{SCREEN.setPointerCapture(e.pointerId);}catch(_){}});
  SCREEN.addEventListener('pointermove',e=>{const p=pos(e);if(e.pointerType!=='touch')Input.hover=p;const q=fingers.find(q=>q.id===e.pointerId);if(q){q.x=p.x;q.y=p.y;if(q===d)Input.hold={x:p.x,y:p.y,n:q.n,back:q.back};if(!q.moved&&Math.hypot(p.x-q.x0,p.y-q.y0)>9){q.moved=true;if(q===d)Input.drag=q;}}});
  const up=e=>{const i=fingers.findIndex(q=>q.id===e.pointerId);if(i<0)return;const q=fingers.splice(i,1)[0];if(!q.moved&&e.type==='pointerup')Input.tap={x:q.x0,y:q.y0,n:q.n};if(Input.drag===q)q.done=true;d=fingers[fingers.length-1]||null;if(d)d.back=true;Input.hold=d?{x:d.x,y:d.y,n:d.n,back:true}:null;};
  SCREEN.addEventListener('pointerup',up);SCREEN.addEventListener('pointercancel',up);SCREEN.addEventListener('pointerleave',()=>{Input.hover=null;});
  SCREEN.addEventListener('wheel',e=>{e.preventDefault();Input.wheel+=clamp(e.deltaY,-80,80);},{passive:false});SCREEN.addEventListener('contextmenu',e=>e.preventDefault());
})();

// ── on-screen controls (touch) ──
const Touch={
  on:false,ctx:null,at:null,   // at: where the thumb is on the pad, in pad radii from its middle, and which touch it is
  init(){this.on=matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search);window.addEventListener('touchstart',()=>{if(!this.on){this.on=true;Main.resize();}},{passive:true,once:true});
    window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!this.on){this.on=true;Main.resize();}},{passive:true});
    const pad=document.getElementById('pad'),nub=document.getElementById('nub');if(!pad)return;let act=null,cur=null,n=0,mute=null;const all=[];   // all: every finger on the pad, newest last {id,n: which touch it is,x,y,rolls: when it last moved about}. act: the one that steers
    const set=n=>{if(n===cur)return;mute=null;if(cur)Input.release(cur);cur=n;pad.dataset.d=n||'';if(n){Input.press(n,'touch');Input.buzz(6);}};
    this.drop=()=>{act=cur=mute=null;pad.dataset.d='';this.at=null;};
    const way=(dx,dy)=>{const hx=Math.abs(dx)*(cur==='left'||cur==='right'?1.35:1),hy=Math.abs(dy)*(cur==='up'||cur==='down'?1.35:1);return hx>hy?(dx>0?'right':'left'):(dy>0?'down':'up');};
    // The pad is a reel now, or a pad again. A thumb that is still there then stands for its direction already, without a press: it steers again when it goes somewhere else, or right away if it was pushed there on purpose (real)
    this.reel=(on,real)=>{pad.classList.toggle('reel',on);if(on){set(null);mute=null;Input.touchRun=false;}else{const p=this.at,d=p&&Math.hypot(p.x,p.y)>=.2?way(p.x,p.y):null;if(d&&real)set(d);else{cur=d;pad.dataset.d=cur||'';mute=d?{t:0,x:p.x,y:p.y}:null;}}if(!this.at)nub.style.transform='';};
    /** Once a frame while it's a pad: a thumb that has stayed out on one arm for a third of a second, with nothing else going on, wants to walk */
    this.wake=()=>{const m=mute,p=this.at;if(!m)return;if(!p){mute=null;return;}if(!Input.crank.idle()||Math.hypot(p.x-m.x,p.y-m.y)>.1){m.t=0;m.x=p.x;m.y=p.y;return;}if(++m.t>20&&Math.hypot(p.x,p.y)>=.5){const d=cur;cur=null;set(d);}};
    const use=t=>{const r=pad.getBoundingClientRect(),dx=t.x-(r.left+r.width/2),dy=t.y-(r.top+r.height/2),m=Math.hypot(dx,dy),R=r.width/2,reel=Input.crank.on;this.at={x:dx/R,y:dy/R,n:t.n};const k=Math.min(1,R*(reel?.6:.42)/Math.max(1,m));nub.style.transform=`translate(${dx*k}px,${dy*k}px)`;
      if(reel)return;if(m<R*.2){set(null);Input.touchRun=false;return;}Input.touchRun=m>R*.98;set(way(dx,dy));};
    // The newest finger steers. While one of them draws circles on the reel, another that only touches the pad takes nothing away from it
    const busy=t=>Input.crank.on&&act&&act!==t&&Main.frame-act.rolls<20;
    pad.addEventListener('pointerdown',e=>{e.preventDefault();const i=all.findIndex(t=>t.id===e.pointerId);if(i>=0)all.splice(i,1);const t={id:e.pointerId,n:++n,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,rolls:-99};all.push(t);Input.mode='touch';try{pad.setPointerCapture(e.pointerId);}catch(_){}if(busy(t))return;act=t;use(t);if(Input.crank.on)Input.crank.land(this.at.x,this.at.y);});
    pad.addEventListener('pointermove',e=>{const t=all.find(t=>t.id===e.pointerId);if(!t)return;t.x=e.clientX;t.y=e.clientY;if(Math.hypot(t.x-t.x0,t.y-t.y0)>9)t.rolls=Main.frame;if(act!==t){if(act&&!(Input.crank.on&&Main.frame-act.rolls>=20&&t.rolls===Main.frame))return;act=t;}use(t);});
    const up=e=>{const i=all.findIndex(t=>t.id===e.pointerId);if(i<0)return;const t=all.splice(i,1)[0];if(t!==act)return;if(e.type==='pointerup'&&this.at)Input.crank.lift(this.at.x,this.at.y);act=null;this.at=null;set(null);mute=null;Input.touchRun=false;nub.style.transform='';};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
    document.querySelectorAll('[data-btn]').forEach(el=>{const b=el.dataset.btn;const dn=e=>{e.preventDefault();el.classList.add('on');el.setPointerCapture&&el.setPointerCapture(e.pointerId);Input.press(b,'touch');Input.buzz(10);},u=()=>{el.classList.remove('on');Input.release(b);};el.addEventListener('pointerdown',dn);el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u);el.addEventListener('contextmenu',e=>e.preventDefault());});},
  _l:'',sync(){if(!this.on)return;const dive=Scenes.is('dive'),l=(typeof World!=='undefined'&&!Dialog.active&&heShe(Scenes.is('world')?Fish.label()||World.prompt:dive?Fish.label():''))||'';if(l!==this._l){this._l=l;const e=document.getElementById('alabel');if(e)e.textContent=l;}
    const q=dive?Fish.cue():'',c=q!=='hit'?'':Opts.flash?'hit':'now';if(c!==this._c){this._c=c;const e=document.querySelector('[data-btn="a"]');if(e)e.dataset.cue=c;}
    if(Input.crank.on)Pull.pad(document.getElementById('pad'));},
};
window.addEventListener('error',e=>{Main.errs++;});
