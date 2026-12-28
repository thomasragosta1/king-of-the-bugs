'use strict';
// ─────────────────────────────────────────────────────────────
// options.js — scene 'options': device settings (Opts), saved the moment they change. In the middle of a game there is one more, on top: who you are.
// That one belongs to the adventure (G.who), not to the device, and is saved with it.
// Up/down picks a row, left/right changes it, A steps forward. Taps: the arrows step, a volume bar goes where the finger is, also while it slides sideways.
// The box at the top is a live sample of the dialog frame and the text speed.
// ─────────────────────────────────────────────────────────────
(function(){
const onOff=(k,label,help,on='On',off='Off')=>({k,label,help,vals:[true,false],names:[on,off]});
const volume=(k,label,help)=>({k,label,help,vals:[0,1,2,3,4,5,6,7,8,9,10].map(v=>v/10),bar:true});
const ALL=[
  {k:'who',label:'You',help:'',vals:['guy','girl'],game:true},
  {k:'guide',label:'Guide',help:()=>({on:'An arrow shows the way.',goals:'No arrow. The top says what to do.',off:'No arrow, no goal. Ask around.'})[Opts.guide],vals:['on','goals','off'],names:['On','Goals only','Off']},
  volume('music','Music',''),
  volume('sfx','Sounds','Chirps, thumps, coins.'),
  ...(navigator.audioSession?[{k:'onSilent',label:'On silent',help:()=>Opts.onSilent?'You hear the game even on silent.':'Quiet on silent. Other apps keep playing.',vals:[true,false],names:['Play','Stay quiet']}]:[]),   // iPhone and iPad only
  {k:'textSpeed',label:'Text speed',help:'',vals:[0,1,2],names:['Calm','Normal','Zippy']},
  {k:'frame',label:'Frame color',help:'',vals:FRAMES.map((_,i)=>i),names:['Dusk','Ladybug','Moss','Truffle','Honey','Midnight']},
  {k:'run',label:'Running',help:()=>({auto:`You break into a run after a few steps, or hold ${Input.label('run')}.`,hold:`Hold ${Input.label('run')} to run.`,always:`Always run. Hold ${Input.label('run')} to walk.`})[Opts.run],vals:['auto','hold','always'],names:['Auto','Hold','Always']},
  onOff('timing','Timing hits','Off: every hit counts as Good.'),
  onOff('follower','Bug follows you',''),
  onOff('shake','Screen shake',''),
  onOff('flash','Flashing','Reduced: soft and slow.','Full','Reduced'),
  onOff('lefty','Left-handed','The on-screen buttons swap sides.'),
  onOff('haptics','Vibration',''),
  ...(App.cloud?[onOff('icloud','iCloud',()=>Opts.icloud?'Your next iPhone will have your game too.':'Your game stays on this iPhone only.')]:[]),
  {label:'About',help:'',go:'about'},   // a button, not a setting
];
let ROWS=ALL;
/** Where a setting lives, and what it is now */
const home=r=>r.game?G:Opts,now=r=>r.game?Chars.whoIs():Opts[r.k];
const SAMPLE='People will talk to you like this.';
Scenes.register('options',{
  enter(){ROWS=ALL.filter(r=>!r.game||Scenes.has('world'));UI.select('opts',0,'options');this.st=0;this.hop=0;},
  leave(){saveOpts();},
  /** Where a setting is in the list, or -1 */
  row:k=>ROWS.findIndex(r=>r.k===k||r.go===k),
  /** Move row i by d steps. Volumes stop at the ends, everything else goes round. */
  step(i,d){const r=ROWS[i];if(r.go)return;const n=r.vals.length;const is=now(r);let j=r.vals.findIndex(v=>v===is||(r.bar&&Math.abs(v-is)<.05));j=r.bar?clamp(j+d,0,n-1):(j+d+n)%n;this.put(i,r.vals[j]);},
  put(i,v){const r=ROWS[i];home(r)[r.k]=v;if(r.game){this.hop=16;Sfx('hop');return;}saveOpts();if(typeof Audio2!=='undefined'&&Audio2.volumes)Audio2.volumes();if(r.k==='lefty')Main.resize();if(r.k==='textSpeed'||r.k==='frame')this.st=this.t;
    Sfx(r.k==='sfx'?'coin':'tick');if(r.k==='shake'&&v)Fx.shake(4,14);if(r.k==='haptics')Input.buzz(40);if(r.k==='flash')Fx.flash('#fff',14);if(r.k==='icloud'&&v)Cloud.look(true);},
  /** A finger that starts on a volume bar and goes sideways holds on to it until it lifts, wherever it slides, and the list stays where it is. Its first few pixels decide: up or down scrolls, as anywhere else */
  slide(){const q=Input.drag;if(!q){this.grip=null;return;}
    if(!this.grip||this.grip.q!==q){const on=Math.abs(q.x-q.x0)>Math.abs(q.y-q.y0)?(this.bars||[]).find(([,x,y,h])=>q.x0>=x+218&&q.x0<x+412&&q.y0>=y&&q.y0<y+h):null;this.grip={q,on};if(on)UI.select('opts',on[0],'options');}
    const on=this.grip.on;if(!on)return;q.y=q.y0;const v=this.level(q.x,on[1]);if(Math.abs(v-now(ROWS[on[0]]))>.01)this.put(on[0],v);},
  /** The volume at a place on a bar whose row begins at x */
  level:(at,x)=>clamp(Math.floor((at-x-225)/18)+1,0,10)/10,
  update(){this.slide();if(this.hop)this.hop--;if(Input.pressed('b')){Sfx('back');Scenes.pop();return;}const i=UI.sel('opts');for(const[b,d]of[['left',-1],['right',1]])if(Input.repeat(b))this.step(i,d);},
  draw(){
    UI.backdrop();UI.header('OPTIONS');
    // live sample
    UI.panel(12,46,456,60,'box');const n=Math.floor((this.t-this.st)*Dialog.speed);T(SAMPLE.slice(0,n),34,82,22);if(n>SAMPLE.length+260)this.st=this.t;
    const F=FRAMES[Opts.frame];if(n>=SAMPLE.length){const b=Math.sin(this.t*.16)*2;X.fillStyle='#e8483c';X.beginPath();X.moveTo(436,76+b);X.lineTo(450,76+b);X.lineTo(443,85+b);X.fill();}
    this.bars=[];const spots=[],i=UI.list('opts',16,114,436,246,ROWS.length,(i,x,y,w,h,f)=>{const r=ROWS[i];cutRect(x,y,w,h,f?'#f8c838':'#1c2338',4);cutRect(x+2,y+2,w-4,h-4,f?PAPER:'#e0dccc',3);T(r.label,x+18,y+27,22);if(f)UI.cursor(x,y+h/2);if(r.go){this.arrow(x+w-18,y+h/2,1,f);spots.push([i,x,y,h]);return;}this.arrow(x+206,y+h/2,-1,f);this.arrow(x+w-18,y+h/2,1,f);
      if(r.game){r.vals.forEach((w,j)=>this.head(x+248+j*70,y+3,58,h-6,w));}
      else if(r.bar){for(let j=0;j<10;j++){const lit=Opts[r.k]>j/10+.01,hh=8+j*1.6;cutRect(x+226+j*18,Math.round(y+h/2+11-hh),14,Math.round(hh),lit?F[0]:'#b8b4a4',2);}}
      else{const j=r.vals.indexOf(Opts[r.k]),nm=r.names[j];if(r.k==='frame'){cutRect(x+232,y+10,26,20,F[0],3);cutRect(x+235,y+13,20,14,F[1],2);}T(nm,x+313+(r.k==='frame'?14:0),y+27,22,r.vals[j]===false?'#8a7a78':'#2f5a9c','center','bold');}
      spots.push([i,x,y,h]);},{rowH:40});
    if(i>=0){if(ROWS[i].go)Scenes.push(ROWS[i].go);else this.step(i,1);}
    // finger-sized zones over the arrows and bars, clipped to the visible part of the list
    for(const[j,x,y,h]of spots){const y0=Math.max(y,114),hh=Math.min(y+h,360)-y0;if(hh<20||ROWS[j].go)continue;const pick_=(id,ax,aw)=>{if(!UI.hit(id+j,ax,y0,aw,hh,{nofocus:true,sfx:' '}))return false;UI.select('opts',j,'options');return true;};
      if(ROWS[j].bar){this.bars.push([j,x,y0,hh]);if(pick_('b',x+218,194))this.put(j,this.level(UI.at.x,x));if(pick_('-',x+172,46))this.step(j,-1);if(pick_('+',x+412,46))this.step(j,1);}
      else{if(ROWS[j].game)ROWS[j].vals.forEach((w,q)=>{if(pick_('who'+q+'_',x+248+q*70-6,70))this.put(j,w);});if(pick_('-',x+184,ROWS[j].game?56:64))this.step(j,-1);if(pick_('+',x+(ROWS[j].game?388:372),ROWS[j].game?48:64))this.step(j,1);}}
    const r=ROWS[UI.sel('opts')],help=typeof r.help==='function'?r.help():r.help,fits=textW(help,18)<=456,l=fits?[help]:wrap(help,436,20);l.forEach((s,j)=>T(s,GW/2,fits?388:380+j*20,fits?MenuKit.fit(s,456,20):20,'#dfe6ff','center'));
    UI.footer([['a',r.go?'Open':'Change'],['b','Back']]);
  },
  /** One of the two in a small window, in what you have on. The one you are is in the light. */
  head(x,y,w,h,who){const me=who===Chars.whoIs();cutRect(x,y,w,h,me?'#2b3044':'#a8a494',4);cutRect(x+2,y+2,w-4,h-4,me?'#8cd068':'#b8b4a4',3);X.save();X.beginPath();X.rect(x+2,y+2,w-4,h-4);X.clip();X.globalAlpha=me?1:.45;X.translate(x+w/2,y+48-(me&&this.hop?Math.round(Math.sin(this.hop/16*Math.PI)*3)*2:0));X.scale(2,2);Chars.draw(X,'player',0,0,'down',0,{who,gear:G.gear});X.restore();},
  arrow(x,y,d,on){X.fillStyle=on?'#c8372c':'#8a8878';X.beginPath();X.moveTo(x+d*8,y);X.lineTo(x-d*4,y-9);X.lineTo(x-d*4,y+9);X.fill();},
});

// ═════════ SCENE: ABOUT ═════════
// Whose game this is, what it knows about you (nothing), whose letters these are, and the way to the two pages about it.
Scenes.register('about',{
  WORDS:'This game collects nothing about you. '+(App.on?App.cloud?'Your saves stay on your iPhone and, if you are signed in, in your own iCloud.':'Your saves stay on your iPhone.':'Your saves stay in this browser, on this device.'),
  FONTS:'Jersey 10 and Jersey 15 by the Soft Type Project Authors. Press Start 2P by the Press Start 2P Project Authors. All under the SIL Open Font License.',
  enter(){UI.setFocus('help','about');this.want=null;
    // Browsers open a page only for a real click. It can come after the picture in which the game heard of the press (always with the A button): then open() has left word in `want`.
    // Or before it: then the tap is still waiting in Input.tap, and the click looks for itself what is under it.
    this.click=()=>{const q=Input.tap&&UI.tapped(Input.tap,UI.items),page=this.want||(q&&/^(help|privacy)$/.test(q.id)?q.id+'.html':null);if(page&&window.open(page)){this.want=Input.tap=null;if(q)UI.setFocus(q.id,UI.scope);}};if(!App.on)document.addEventListener('click',this.click);},
  leave(){document.removeEventListener('click',this.click);},
  open(page){if(App.on){App.open(page).then(ok=>{if(!ok)UI.toast('That did not open.');});return;}
    this.want=window.open(page+'.html')?null:page+'.html';this.since=this.t;},
  update(){if(this.want&&this.t-this.since>90){this.want=null;UI.toast('Your browser kept that page shut. Tap the button.',{life:240});}
    if(Input.pressed('b')){Sfx('back');Scenes.pop();}},
  draw(){UI.backdrop();UI.header('ABOUT');
    const part=(y,h,head,words)=>{UI.panel(12,y,456,h,'box');T(head,30,y+28,22,'#a83c28','left','bold');wrap(words,420,20).forEach((s,i)=>T(s,30,y+51+i*21,20,INK));};
    UI.panel(12,46,456,66,'box');H('KING OF THE BUGS',GW/2,76,16,'#a83c28','center');T('Version '+(App.version?App.version+(App.build?` (${App.build})`:''):VERSION),GW/2,99,20,INK,'center');
    part(118,92,'Your privacy',this.WORDS);part(216,112,'The letters you read',this.FONTS);
    if(UI.btn('privacy',12,338,222,52,'Privacy',{size:24,color:'#a8d0f0'}))this.open('privacy');else if(UI.btn('help',246,338,222,52,'Help',{size:24,color:'#a8e0a0'}))this.open('help');
    UI.footer([['a','Open'],['b','Back']]);},
});
})();
