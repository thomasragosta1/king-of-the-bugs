'use strict';
// ─────────────────────────────────────────────────────────────
// input.js — every device becomes the same few buttons:
//   up down left right · a (yes/talk) · b (no/run) · start (menu) · l r (tabs)
// Keyboard, gamepad, touch pad and taps on the canvas all end up here.
//   Input.pressed('a')  true for one update
//   Input.held('up')    true while down
//   Input.repeat('up')  pressed, then auto-repeats (menus)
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
  press(b,src){if(src)this.mode=src;if(!this.down[b]){this.edge[b]=true;this.rep[b]=0;}this.down[b]=(this.down[b]||0)|1;
    if(DIRS[b]){this.order=this.order.filter(d=>d!==b);this.order.push(b);}},
  release(b){delete this.down[b];if(DIRS[b])this.order=this.order.filter(d=>d!==b);},
  releaseAll(){this.down={};this.order=[];this.touchRun=false;this._pads={};if(typeof Touch!=='undefined'&&Touch.drop)Touch.drop();},   // a thumb or stick that is still down counts again as soon as it moves
  pressed(b){return !!this.edge[b];},
  /** consume a press so nothing else this frame sees it */
  eat(b){const v=!!this.edge[b];delete this.edge[b];return v;},
  held(b){return !!this.down[b];},
  repeat(b){if(this.edge[b])return true;const r=this.rep[b]||0;return !!this.down[b]&&r>16&&r%5===0;},
  /** Direction the player wants right now: the newest held key, or one tapped so quickly it is already up again */
  dir(){return this.order.length?this.order[this.order.length-1]:DIRN.find(d=>this.edge[d])||null;},
  running(){const h=this.down.run||this.down.b||this.touchRun;return Opts.run==='always'?!h||this.touchRun:!!h;},
  /** Called once per fixed update, after the scene has read input. */
  endFrame(){this.edge={};this.tap=null;this.wheel=0;if(this.drag&&this.drag.done)this.drag=null;for(const b in this.down)this.rep[b]=(this.rep[b]||0)+1;},
  _pads:{},
  pollPads(){const gp=navigator.getGamepads?navigator.getGamepads():[];for(const p of gp){if(!p||!p.connected)continue;const B=i=>p.buttons[i]&&p.buttons[i].pressed,ax=p.axes||[];
      const now={up:B(12)||ax[1]<-.5,down:B(13)||ax[1]>.5,left:B(14)||ax[0]<-.5,right:B(15)||ax[0]>.5,a:B(0),b:B(1)||B(2),start:B(9)||B(3),l:B(4),r:B(5),run:B(7)||B(6)};
      const was=this._pads[p.index]||{};for(const k in now){if(now[k]&&!was[k])this.press(k,'pad');else if(!now[k]&&was[k])this.release(k);}this._pads[p.index]=now;}},
  yes:'Z',   // KEYS goes by place on the board. German boards have Z where Y was (so both count), French ones M beside L (so both count) and Z where W was: that one walks, so there we say W
  /** Human label for a button on the device in use */
  label(b){const L={keys:{a:this.yes,b:'X',start:'M',run:'SHIFT'},touch:{a:'A',b:'B',start:'MENU',run:'B'},pad:{a:'A',b:'B',start:'START',run:'B'}};return(L[this.mode]||L.keys)[b]||b;},
  buzz(ms=12){if(!Opts.haptics||this.mode!=='touch')return;if(App.on)App.buzz(ms);else if(navigator.vibrate)try{navigator.vibrate(ms);}catch(e){}},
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
