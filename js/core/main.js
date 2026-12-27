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
    if(touch&&!land){const pad=Math.max(190,Math.min(300,vh*.34));cw=Math.min(vw,(vh-pad)*GW/GH);}else if(touch){cw=Math.min(vw-2*Math.min(150,vw*.17),(vh-low)*GW/GH);}else cw=Math.min(vw,vh*GW/GH);
    cw=Math.floor(cw);ch=Math.floor(cw*GH/GW);
    const dpr=window.devicePixelRatio||1;this.k=clamp(Math.round(cw*dpr/GW+.25),1,4);
    if(SCREEN.width!==GW*this.k){SCREEN.width=GW*this.k;SCREEN.height=GH*this.k;}
    SCREEN.style.width=cw+'px';SCREEN.style.height=ch+'px';this.W.style.width=cw+'px';this.W.style.height=ch+'px';
    SCREEN.style.imageRendering=(cw*dpr)%GW===0?'pixelated':'auto';
  },
  step(){const s=Scenes.top;G.stats.time+=1/60;UI.update();if(typeof Dialog!=='undefined'&&Dialog.active)Dialog.update();else if(s&&s.update){s.t++;s.update();}if(typeof Script!=='undefined')Script.tick();if(typeof Fx!=='undefined')Fx.update();if(App.on)Cloud.tick();Input.endFrame();this.frame++;},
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
// ── soft glow around the screen that follows the game's colours ──
const Ambient={el:document.getElementById('amb'),g:null,n:0,update(){if(!this.el||Touch.on||this.n++%12)return;if(!this.g){this.el.width=20;this.el.height=18;this.g=this.el.getContext('2d');}this.g.globalAlpha=.25;this.g.drawImage(SCREEN,0,0,20,18);}};

// ── pointer on the canvas ──
(function(){
  const pos=e=>{const r=SCREEN.getBoundingClientRect();return{x:(e.clientX-r.left)*GW/r.width,y:(e.clientY-r.top)*GH/r.height};};let d=null;
  const fingers=[]; // every finger that is down, newest last
  SCREEN.addEventListener('pointerdown',e=>{e.preventDefault();if(e.pointerType==='touch'){Input.mode='touch';}else Input.mode='keys';const p=pos(e);d={x0:p.x,y0:p.y,x:p.x,y:p.y,id:e.pointerId,moved:false,at:performance.now()};const k=fingers.findIndex(q=>q.id===e.pointerId);if(k>=0)fingers.splice(k,1);fingers.push(d);Input.hold=p;try{SCREEN.setPointerCapture(e.pointerId);}catch(_){}});
  SCREEN.addEventListener('pointermove',e=>{const p=pos(e);if(e.pointerType!=='touch')Input.hover=p;const q=fingers.find(q=>q.id===e.pointerId);if(q){q.x=p.x;q.y=p.y;if(q===d)Input.hold={x:p.x,y:p.y,back:q.back};if(!q.moved&&Math.hypot(p.x-q.x0,p.y-q.y0)>9){q.moved=true;if(q===d)Input.drag=q;}}});
  const up=e=>{const i=fingers.findIndex(q=>q.id===e.pointerId);if(i<0)return;const q=fingers.splice(i,1)[0];if(!q.moved&&e.type==='pointerup')Input.tap={x:q.x0,y:q.y0};if(Input.drag===q)q.done=true;d=fingers[fingers.length-1]||null;if(d)d.back=true;Input.hold=d?{x:d.x,y:d.y,back:true}:null;};
  SCREEN.addEventListener('pointerup',up);SCREEN.addEventListener('pointercancel',up);SCREEN.addEventListener('pointerleave',()=>{Input.hover=null;});
  SCREEN.addEventListener('wheel',e=>{e.preventDefault();Input.wheel+=clamp(e.deltaY,-80,80);},{passive:false});SCREEN.addEventListener('contextmenu',e=>e.preventDefault());
})();

// ── on-screen controls (touch) ──
const Touch={
  on:false,ctx:null,
  init(){this.on=matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search);window.addEventListener('touchstart',()=>{if(!this.on){this.on=true;Main.resize();}},{passive:true,once:true});
    window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!this.on){this.on=true;Main.resize();}},{passive:true});
    const pad=document.getElementById('pad'),nub=document.getElementById('nub');if(!pad)return;let id=null,cur=null;
    const set=n=>{if(n===cur)return;if(cur)Input.release(cur);cur=n;pad.dataset.d=n||'';if(n){Input.press(n,'touch');Input.buzz(6);}};
    this.drop=()=>{cur=null;pad.dataset.d='';};
    const mv=e=>{const r=pad.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),m=Math.hypot(dx,dy),R=r.width/2;const k=Math.min(1,R*.42/Math.max(1,m));nub.style.transform=`translate(${dx*k}px,${dy*k}px)`;
      if(m<R*.2){set(null);Input.touchRun=false;return;}Input.touchRun=m>R*.98;const hx=Math.abs(dx)*(cur==='left'||cur==='right'?1.35:1),hy=Math.abs(dy)*(cur==='up'||cur==='down'?1.35:1);set(hx>hy?(dx>0?'right':'left'):(dy>0?'down':'up'));};
    pad.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;pad.setPointerCapture(id);mv(e);});pad.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e);});
    const up=e=>{if(e.pointerId!==id)return;id=null;set(null);Input.touchRun=false;nub.style.transform='';};pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
    document.querySelectorAll('[data-btn]').forEach(el=>{const b=el.dataset.btn;const dn=e=>{e.preventDefault();el.classList.add('on');el.setPointerCapture&&el.setPointerCapture(e.pointerId);Input.press(b,'touch');Input.buzz(10);},u=()=>{el.classList.remove('on');Input.release(b);};el.addEventListener('pointerdown',dn);el.addEventListener('pointerup',u);el.addEventListener('pointercancel',u);el.addEventListener('contextmenu',e=>e.preventDefault());});},
  _l:'',sync(){if(!this.on)return;const l=(typeof World!=='undefined'&&Scenes.is('world')&&!Dialog.active&&(Fish.label()||World.prompt))||'';if(l!==this._l){this._l=l;const e=document.getElementById('alabel');if(e)e.textContent=l;}
    const q=typeof Fish!=='undefined'&&Scenes.is('world')?Fish.cue():'',c=q==='hit'&&!Opts.flash?'now':q;if(c!==this._c){this._c=c;const e=document.querySelector('[data-btn="a"]');if(e)e.dataset.cue=c;}},
};
window.addEventListener('error',e=>{Main.errs++;});
