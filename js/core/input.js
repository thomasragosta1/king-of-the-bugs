'use strict';
// ─────────────────────────────────────────────────────────────
// input.js — every device becomes the same few buttons:
//   up down left right · a (yes/talk) · b (no/run) · start (menu) · l r (tabs)
// Keyboard, gamepad, touch pad and taps on the canvas all end up here.
//   Input.pressed('a')  true for one update
//   Input.held('up')    true while down
//   Input.repeat('up')  pressed, then auto-repeats (menus)
//   Input.crank         the same pad, keys, stick or finger as a reel that you turn (fishing)
// ─────────────────────────────────────────────────────────────
const Input={
  down:{},edge:{},rep:{},order:[],         // order: held directions, newest last
  mode:'keys',                             // 'keys' | 'touch' | 'pad' → which prompts to show
  tap:null,drag:null,wheel:0,hover:null,   // canvas pointer in 480×432 space
  capture:null,                            // fn(key) while typing a name
  touchRun:false,
  KEYS:{ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right',
    KeyZ:'a',KeyY:'a',Space:'a',Enter:'a',NumpadEnter:'a',KeyJ:'a',KeyX:'b',Escape:'b',Backspace:'b',KeyK:'b',ShiftLeft:'run',ShiftRight:'run',
    KeyM:'start',Semicolon:'start',Tab:'start',KeyC:'start',KeyQ:'l',KeyE:'r',PageUp:'l',PageDown:'r'},
  press(b,src){if(src)this.mode=src;if(DIRS[b]&&this.crank.on){this.crank.key(b);return;}if(!this.down[b]){this.edge[b]=true;this.rep[b]=0;}this.down[b]=(this.down[b]||0)|1;
    if(DIRS[b]){this.order=this.order.filter(d=>d!==b);this.order.push(b);}},
  release(b){delete this.down[b];if(DIRS[b]){this.order=this.order.filter(d=>d!==b);this.crank.up(b);}},
  releaseAll(){this.crank.drop();this.down={};this.hold=null;this.order=[];this.touchRun=false;this._pads={};if(typeof Touch!=='undefined'&&Touch.drop)Touch.drop();},   // a thumb or stick that is still down counts again as soon as it moves
  pressed(b){return !!this.edge[b];},
  /** consume a press so nothing else this frame sees it */
  eat(b){const v=!!this.edge[b];delete this.edge[b];return v;},
  held(b){return !!this.down[b];},
  repeat(b){if(this.edge[b])return true;const r=this.rep[b]||0;return !!this.down[b]&&r>16&&r%5===0;},
  /** Direction the player wants right now: the newest held key, or one tapped so quickly it is already up again */
  dir(){return this.order.length?this.order[this.order.length-1]:DIRN.find(d=>this.edge[d])||null;},
  running(){const h=this.down.run||this.down.b||this.touchRun;return Opts.run==='always'?!h||this.touchRun:!!h;},
  /** Called once per fixed update, after the scene has read input. */
  endFrame(){this.edge={};this.tap=null;this.wheel=0;if(this.drag&&this.drag.done)this.drag=null;for(const b in this.down)this.rep[b]=(this.rep[b]||0)+1;this.crank.rest();},
  _pads:{},
  pollPads(){const gp=navigator.getGamepads?navigator.getGamepads():[];for(const p of gp){if(!p||!p.connected)continue;const B=i=>p.buttons[i]&&p.buttons[i].pressed,ax=p.axes||[];
      const st=this.crank.stick(ax),now={up:B(12)||st&&ax[1]<-.5,down:B(13)||st&&ax[1]>.5,left:B(14)||st&&ax[0]<-.5,right:B(15)||st&&ax[0]>.5,a:B(0),b:B(1)||B(2),start:B(9)||B(3),l:B(4),r:B(5),run:B(7)||B(6)};
      const was=this._pads[p.index]||{};for(const k in now){if(now[k]&&!was[k])this.press(k,'pad');else if(!now[k]&&was[k])this.release(k);}this._pads[p.index]=now;}},
  yes:'Z',   // KEYS goes by place on the board. German boards have Z where Y was (so both count), French ones M beside L (so both count) and Z where W was: that one walks, so there we say W
  /** Human label for a button on the device in use */
  label(b){const L={keys:{a:this.yes,b:'X',start:'M',run:'SHIFT'},touch:{a:'A',b:'B',start:'MENU',run:'B'},pad:{a:'A',b:'B',start:'START',run:'B'}};return(L[this.mode]||L.keys)[b]||b;},
  buzz(ms=12){if(!Opts.haptics||this.mode!=='touch')return;if(App.on)App.buzz(ms);else if(navigator.vibrate)try{navigator.vibrate(ms);}catch(e){}},
};
/** The reel. While `on`, the pad, the arrow keys, the stick and a finger on the picture turn it, and none of them walks, flips a card or opens anything.
 *    Input.crank.grab()   in every frame in which turning belongs to the line. After that the thumb has to come up, or keep still for a moment, before it steers again
 *    Input.crank.read()   once a frame: {q: turns in this frame, v: turns a second, s: which way around (1 or -1), lean, lean2: the angle a thumb rests at (0 right, clockwise) or null, held: something is down, still: frames without turning}.
 *                         lean is seen from the circle it was drawing, lean2 from the middle of the pad: a thumb that draws its circles off to one side means the arm it is on
 *  A thumb draws its circles anywhere: the middle is on a short leash and comes after it, so small, large, crooked and drifting circles all count the same.
 *  Either way around winds. After turning back, the first sixth of a turn is slack, so a thumb that swings from side to side, or trembles, winds nothing.
 *  Whoever taps the arms of the pad one after the other turns it as well, as with the arrow keys: a third of a turn for each (land, lift).
 *  Lengths are in pad radii (84 px on a phone). A finger on the picture works the same, anywhere; mid is where the drawn reel is (screen pixels), for a finger that comes down on it. */
Input.crank={on:false,line:false,LEASH:.21,NEAR:.1,ARM:.25,STEP:1/3,EASE:.5,EASED:12,R:84,mid:null,
  owe:0,ease:0,eased:0,braked:false,leg:'',free1:false,usual:1,n:0,pend:0,side:'',beat:12,keyed:false,v:0,s:1,got:0,still:99,pad:null,pic:null,st:null,keys:[],last:null,kt:99,since:0,arm:null,paid:0,was:null,deaf:0,out:{q:0,v:0,s:1,lean:null,lean2:null,held:false,still:99},
  grab(){if(!this.on){this.on=true;this.owe=this.got=this.still=this.kt=this.pend=this.paid=0;this.last=this.arm=null;this.leg='';this.keys=[];for(const d of DIRN)Input.release(d);if(typeof Touch!=='undefined'&&Touch.reel)Touch.reel(true);}this.line=true;},
  /** The pad steers again. If somebody has pushed to one side since the line was in, and is still there, that is where they want to go */
  free(){const p=this.pad,w=this.was,T=typeof Touch!=='undefined'?Touch.at:null,far=!!(T&&p)&&Math.hypot(T.x,T.y)>.3&&(!w||w.n!==p.n||Math.hypot(T.x-w.x,T.y-w.y)>Math.max(.28,w.r*1.3)),k=this.keys[this.keys.length-1];
    this.on=this.line=false;this.owe=this.v=0;this.pad=this.pic=null;this.keys=[];this.mid=null;this.deaf=this.st?1:0;if(typeof Touch!=='undefined'&&Touch.reel)Touch.reel(false,far);if(k&&w&&!w.keys.includes(k))Input.press(k);},
  drop(){this.pad=this.pic=this.st=this.arm=null;this.keys=[];this.owe=0;},
  /** Runs after every frame. Nobody grabbed it this time, so the line is in: is the thumb done as well? A thumb is when it has stayed in one place, however it got there. Somebody slow with the arrows gets two of their own beats of time */
  rest(){if(!this.on){if(typeof Touch!=='undefined'&&Touch.wake)Touch.wake();return;}if(this.line){this.line=false;this.fresh=true;return;}
    if(this.fresh){const p=this.pad;this.fresh=false;this.since=0;this.was={n:p?p.n:0,x:p?p.mx:0,y:p?p.my:0,r:p?p.mr:0,keys:this.keys.slice()};}
    this.read();this.since++;const h=this.pad||this.pic,quiet=Math.min(this.since,this.keyed?this.kt:999,h?h.rest:999,this.st?this.still:999);if(quiet>(this.keyed?clamp(this.beat*2,11,30):11))this.free();},
  /** An arrow: every one that isn't the last one again is a third of a turn, in a circle or just left, right, left, right. The newest one, kept down, leans */
  key(d){this.keys=this.keys.filter(k=>k!==d);this.keys.push(d);this.step(d);},
  step(d){const gap=this.kt;this.kt=0;if(d===this.last)return 0;const i=DIRN.indexOf(d),j=DIRN.indexOf(this.last);if(this.last&&(i-j+4)%4!==2)this.s=(i-j+4)%4===1?1:-1;this.last=d;this.keyed=true;const r=gap/this.beat,late=this.braked&&gap>5&&(r<.75||r>1.3),k=this.STEP*(late?.6:1)+(gap>12?0:this.pend);this.beat=clamp(gap,3,20);if(late&&d===this.side){this.pend=k;this.owe=0;return 0;}this.pend=0;this.add(k);this.owe=Math.min(.7,this.owe);return k;},
  add(k){const e=Math.min(k,this.ease);this.ease-=e;this.got+=k-e;this.owe+=k-e;},
  up(d){if(this.keys.length)this.keys=this.keys.filter(k=>k!==d);},
  armAt:(x,y)=>Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):y>0?'down':'up',
  /** A thumb comes down on the pad, x,y from its middle. On an arm, that is a third of a turn; if it starts to draw a circle now, that much of it has been paid already. In a bolt it may be there to lean, so there it counts when it comes up again, and only if that is soon */
  land(x,y){this.arm=null;this.paid=0;if(!this.on||Math.hypot(x,y)<this.ARM)return;const d=this.armAt(x,y);this.arm={d,x,y,n:this.n,done:!this.braked};if(!this.braked)this.paid=this.step(d);},
  lift(x,y){const a=this.arm;this.arm=null;if(a&&!a.done&&this.on&&this.n-a.n<15&&Math.hypot(x-a.x,y-a.y)<.2&&a.d!==this.side)this.step(a.d);},
  /** The stick has a middle of its own. True if it may steer: not while it winds, and not until it has been back in the middle after that, or has pointed to one side for a while when there is nothing left to wind */
  stick(ax){const x=ax[0]||0,y=ax[1]||0,far=Math.hypot(x,y)>.5;if(!far){this.st=null;this.deaf=0;}else if(this.on||this.deaf){const h=this.st||(this.st={a:null,dir:0,back:0}),a=Math.atan2(y,x);if(!this.on)this.deaf=this.idle()&&h.a!==null&&Math.cos(a-h.a)>.96?this.deaf+1:1;this.turn(h,a);if(this.deaf>20)this.deaf=0;}return!this.on&&!this.deaf;},
  /** Nothing is going on but walking about */
  idle:()=>typeof Scenes!=='undefined'&&Scenes.is('world')&&!Dialog.active&&!Script.running&&!Fish.now,
  /** From one angle to the next */
  turn(h,b){const TAU=Math.PI*2;if(h.a===null){h.a=b;return;}const d=b-h.a-Math.round((b-h.a)/TAU)*TAU,w=Math.abs(d),s=Math.sign(d);h.a=b;if(w>2||!s)return;
    if(!h.dir||s===h.dir){h.dir=s;const k=Math.max(0,w-h.back)/TAU;h.back=Math.max(0,h.back-w);if(k){this.add(k);this.keyed=false;this.s=s;}}else if((h.back+=w)>1.05){h.dir=s;h.back=0;}},
  /** A thumb at x,y (pad radii). n: another number is another touch. m: where it is seen from the middle of the pad or the drawn reel. mx,my,mr: about where its circles are, and how large. rest: frames since it was somewhere else */
  thumb(h,x,y,n,m){if(!h||h.n!==n){const back=this.paid*Math.PI*2;this.paid=0;return{n,x,y,cx:x,cy:y,a:null,dir:0,back,m,mx:x,my:y,mr:0,ax:x,ay:y,rest:0};}if(Math.hypot(x-h.ax,y-h.ay)>.12){h.ax=x;h.ay=y;h.rest=0;}else h.rest++;h.x=x;h.y=y;h.m=m;h.mx+=(x-h.mx)*.05;h.my+=(y-h.my)*.05;h.mr+=(Math.hypot(x-h.mx,y-h.my)-h.mr)*.05;
    let dx=x-h.cx,dy=y-h.cy,r=Math.hypot(dx,dy);if(r>this.LEASH){const k=1-this.LEASH/r;h.cx+=dx*k;h.cy+=dy*k;dx=x-h.cx;dy=y-h.cy;r=this.LEASH;}if(r>=this.NEAR)this.turn(h,Math.atan2(dy,dx));return h;},
  read(){if(!this.braked)this.ease=0;this.braked=false;this.n++;const T=typeof Touch!=='undefined'&&Touch.at,H=Input.hold,k=(parseFloat(SCREEN.style.width)||GW)/GW/this.R,M=this.mid;
    this.pad=T?this.thumb(this.pad,T.x,T.y,T.n,[T.x,T.y]):null;
    this.pic=H?this.thumb(this.pic,H.x*k,H.y*k,H.n||0,M&&Math.hypot(H.x-M.x,H.y-M.y)<90?[(H.x-M.x)*k,(H.y-M.y)*k]:null):null;
    // usual: how many frames this screen lets pass between two words about a moving thumb. A slow phone tells us only every third one, and in between nobody has stopped
    if(this.got>.004){if(!this.keyed&&this.still<7)this.usual+=(this.still+1-this.usual)*.2;this.still=0;}else this.still=Math.min(999,this.still+1);this.got=0;this.kt=Math.min(999,this.kt+1);
    this.owe=Math.min(this.owe,this.keyed?.7:.27);const q=Math.min(4/60,this.owe*(this.keyed?Math.min(.14,1.4/this.beat):.25));this.owe-=q;this.v=q*60;
    const o=this.out;o.q=q;o.v=this.v;o.s=this.s;o.still=this.still;o.held=!!(this.pad||this.pic||this.keys.length||this.st);o.lean=this.lean();o.lean2=this.lean2();return o;},
  lean(){for(const h of[this.pad,this.pic])if(h){const x=h.x-h.cx,y=h.y-h.cy;if(Math.hypot(x,y)>=this.NEAR-1e-6)return Math.atan2(y,x);if(h.m&&Math.hypot(h.m[0],h.m[1])>.25)return Math.atan2(h.m[1],h.m[0]);}
    if(this.keys.length&&this.kt>5){const[x,y]=DIRS[this.keys[this.keys.length-1]];return Math.atan2(y,x);}return this.st?this.st.a:null;},
  lean2(){for(const h of[this.pad,this.pic])if(h&&h.m&&Math.hypot(h.m[0],h.m[1])>.4)return Math.atan2(h.m[1],h.m[0]);return null;},
  /** In every frame of a bolt. side: the one to lean to, leg: which bolt this is. A thumb that has stopped is about to go over there, and half a turn on the way winds nothing: once for each bolt, or somebody could roll on in short strokes and never notice there was one. Arrows (key): one out of step with those before it counts for less, and for that side not at all unless another one comes soon after it. If it stays down, it means "lean" */
  brake(side,leg){this.braked=true;this.side=side;if(leg!==this.leg){this.leg=leg;this.free1=true;}if(this.keyed){if(this.kt>5&&this.last===side&&(this.keys.length||this.pad)||this.kt>this.beat*1.3)this.owe=0;return;}const s=this.still-this.usual;if(s>.5)this.owe=0;if(this.eased>0&&--this.eased<=0)this.ease=0;if(s>2.5&&this.free1){this.free1=false;this.ease=this.EASE;this.eased=this.EASED;}},
};
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(document.activeElement&&/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;
  if(e.code==='KeyW')Input.yes=/^z$/i.test(e.key)?'W':'Z';
  if(Input.capture){if(e.key==='Tab')e.preventDefault();if(Input.capture(e)){e.preventDefault();return;}}
  const b=Input.KEYS[e.code];if(!b)return;e.preventDefault();if(e.repeat)return;
  Input.press(b,'keys');if(e.code==='Enter')Input.edge.enter=true;if(e.code==='Escape')Input.edge.esc=true;
});
if(navigator.keyboard&&navigator.keyboard.getLayoutMap)navigator.keyboard.getLayoutMap().then(m=>{if(m.get('KeyW')==='z')Input.yes='W';}).catch(()=>{});   // where the browser can tell us, before the first key
window.addEventListener('keyup',e=>{const b=Input.KEYS[e.code];if(b)Input.release(b);});
window.addEventListener('blur',()=>Input.releaseAll());
// Putting the phone away or closing the tab saves the game
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(App.on){App.sleep();return;}Input.releaseAll();if(World.map)Save.auto();}});
window.addEventListener('pagehide',()=>{if(World.map)Save.auto();});
