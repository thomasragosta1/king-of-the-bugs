'use strict';
// ─────────────────────────────────────────────────────────────
// options.js — scene 'options': device settings (Opts), saved the moment they change.
// Up/down picks a row, left/right changes it, A steps forward. Taps: the arrows step, a volume bar can be tapped anywhere.
// The box at the top is a live sample of the dialog frame and the text speed.
// ─────────────────────────────────────────────────────────────
(function(){
const onOff=(k,label,help,on='On',off='Off')=>({k,label,help,vals:[true,false],names:[on,off]});
const volume=(k,label,help)=>({k,label,help,vals:[0,1,2,3,4,5,6,7,8,9,10].map(v=>v/10),bar:true});
const ROWS=[
  {k:'guide',label:'Guide',help:()=>({on:'An arrow shows the way and the top says what to do.',goals:'The top of the screen says what to do. No arrow.',off:'No arrow, no goals. Talk to people to find out.'})[Opts.guide],vals:['on','goals','off'],names:['On','Goals only','Off']},
  volume('music','Music','How loud the music is.'),
  volume('sfx','Sounds','Chirps, thumps and the noise of coins.'),
  ...(navigator.audioSession?[{k:'onSilent',label:'On silent',help:()=>Opts.onSilent?'You hear the game even when your phone is on silent.':'Quiet when your phone is on silent. Other apps keep playing.',vals:[true,false],names:['Play','Stay quiet']}]:[]),   // iPhone and iPad only
  {k:'textSpeed',label:'Text speed',help:'How fast people talk.',vals:[0,1,2],names:['Calm','Normal','Zippy']},
  {k:'frame',label:'Frame color',help:'The border around every text box.',vals:FRAMES.map((_,i)=>i),names:['Dusk','Ladybug','Moss','Truffle','Honey','Midnight']},
  {k:'run',label:'Running',help:()=>({auto:`Starts by itself after a few steps, or hold ${Input.label('run')}.`,hold:`Hold ${Input.label('run')} to run.`,always:`Always run. Hold ${Input.label('run')} to walk.`})[Opts.run],vals:['auto','hold','always'],names:['Auto','Hold','Always']},
  onOff('timing','Timing hits','Press at the right moment to hit harder. Off: every hit counts as Good.'),
  onOff('follower','Bug follows you','Your first bug walks behind you.'),
  onOff('shake','Screen shake','Big hits shake the screen.'),
  onOff('flash','Flashing','Reduced makes every flash soft and slow.','Full','Reduced'),
  onOff('lefty','Left-handed','Swaps the sides of the on-screen buttons.'),
  onOff('haptics','Vibration',App.on?'A tiny buzz with each press.':'A tiny buzz with each press, on phones that can.'),
  ...(App.cloud?[onOff('icloud','iCloud',()=>Opts.icloud?'Signed in to iCloud? Then your adventures are copied there, and a new iPhone has them too.':'What you play now stays on this iPhone only.')]:[]),
  {label:'About',help:'The version, your privacy, and help.',go:'about'},   // a button, not a setting
];
const SAMPLE='People will talk to you like this.';
Scenes.register('options',{
  enter(){UI.select('opts',0,'options');this.st=0;},
  leave(){saveOpts();},
  /** Where a setting is in the list, or -1 */
  row:k=>ROWS.findIndex(r=>r.k===k||r.go===k),
  /** Move row i by d steps. Volumes stop at the ends, everything else goes round. */
  step(i,d){const r=ROWS[i];if(r.go)return;const n=r.vals.length;let j=r.vals.findIndex(v=>v===Opts[r.k]||(r.bar&&Math.abs(v-Opts[r.k])<.05));j=r.bar?clamp(j+d,0,n-1):(j+d+n)%n;this.put(i,r.vals[j]);},
  put(i,v){const r=ROWS[i];Opts[r.k]=v;saveOpts();if(typeof Audio2!=='undefined'&&Audio2.volumes)Audio2.volumes();if(r.k==='lefty')Main.resize();if(r.k==='textSpeed'||r.k==='frame')this.st=this.t;
    Sfx(r.k==='sfx'?'coin':'tick');if(r.k==='shake'&&v)Fx.shake(4,14);if(r.k==='haptics')Input.buzz(40);if(r.k==='flash')Fx.flash('#fff',14);if(r.k==='icloud'&&v)Cloud.look(true);},
  update(){if(Input.pressed('b')){Sfx('back');Scenes.pop();return;}const i=UI.sel('opts');for(const[b,d]of[['left',-1],['right',1]])if(Input.repeat(b))this.step(i,d);},
  draw(){
    UI.backdrop();UI.header('OPTIONS');
    // live sample
    UI.panel(12,46,456,60,'box');const n=Math.floor((this.t-this.st)*[.5,1,2.2][Opts.textSpeed]);T(SAMPLE.slice(0,n),34,82,22);if(n>SAMPLE.length+260)this.st=this.t;
    const F=FRAMES[Opts.frame];if(n>=SAMPLE.length){const b=Math.sin(this.t*.16)*2;X.fillStyle='#e8483c';X.beginPath();X.moveTo(436,76+b);X.lineTo(450,76+b);X.lineTo(443,85+b);X.fill();}
    const spots=[],i=UI.list('opts',16,114,436,246,ROWS.length,(i,x,y,w,h,f)=>{const r=ROWS[i];cutRect(x,y,w,h,f?'#f8c838':'#1c2338',4);cutRect(x+2,y+2,w-4,h-4,f?PAPER:'#e0dccc',3);T(r.label,x+18,y+27,22);if(f)UI.cursor(x,y+h/2);if(r.go){this.arrow(x+w-18,y+h/2,1,f);spots.push([i,x,y,h]);return;}this.arrow(x+206,y+h/2,-1,f);this.arrow(x+w-18,y+h/2,1,f);
      if(r.bar){for(let j=0;j<10;j++){const lit=Opts[r.k]>j/10+.01,hh=8+j*1.6;cutRect(x+226+j*18,Math.round(y+h/2+11-hh),14,Math.round(hh),lit?F[0]:'#b8b4a4',2);}}
      else{const j=r.vals.indexOf(Opts[r.k]),nm=r.names[j];if(r.k==='frame'){cutRect(x+232,y+10,26,20,F[0],3);cutRect(x+235,y+13,20,14,F[1],2);}T(nm,x+313+(r.k==='frame'?14:0),y+27,22,r.vals[j]===false?'#8a7a78':'#2f5a9c','center','bold');}
      spots.push([i,x,y,h]);},{rowH:40});
    if(i>=0){if(ROWS[i].go)Scenes.push(ROWS[i].go);else this.step(i,1);}
    // finger-sized zones over the arrows and bars, clipped to the visible part of the list
    for(const[j,x,y,h]of spots){const y0=Math.max(y,114),hh=Math.min(y+h,360)-y0;if(hh<20||ROWS[j].go)continue;const pick_=(id,ax,aw)=>{if(!UI.hit(id+j,ax,y0,aw,hh,{nofocus:true,sfx:' '}))return false;UI.select('opts',j,'options');return true;};
      if(ROWS[j].bar){for(let b=0;b<10;b++)if(pick_('b'+b+'_',x+225+b*18,18))this.put(j,(b+1)/10);if(pick_('-',x+184,40))this.step(j,-1);if(pick_('+',x+406,34))this.step(j,1);}
      else{if(pick_('-',x+184,64))this.step(j,-1);if(pick_('+',x+372,64))this.step(j,1);}}
    const r=ROWS[UI.sel('opts')],help=typeof r.help==='function'?r.help():r.help,fits=textW(help,18)<=456,l=fits?[help]:wrap(help,436,20);l.forEach((s,j)=>T(s,GW/2,fits?388:380+j*20,fits?MenuKit.fit(s,456,20):20,'#dfe6ff','center'));
    UI.footer([['a',r.go?'Open':'Change'],['b','Back']]);
  },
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
    this.click=()=>{const q=Input.tap&&UI.tapped(Input.tap,UI.items),page=this.want||(q&&/^(help|privacy)$/.test(q.id)?q.id+'.html':null);if(page&&window.open(page))this.want=Input.tap=null;};if(!App.on)document.addEventListener('click',this.click);},
  leave(){document.removeEventListener('click',this.click);},
  open(page){if(App.on){App.open(page).then(ok=>{if(!ok)UI.toast('That did not open. Try again in a moment.');});return;}
    this.want=window.open(page+'.html')?null:page+'.html';this.since=this.t;},
  update(){if(this.want&&this.t-this.since>90){this.want=null;UI.toast('Your browser kept that page shut. Tap the button to open it.',{life:240});}
    if(Input.pressed('b')){Sfx('back');Scenes.pop();}},
  draw(){UI.backdrop();UI.header('ABOUT');
    const part=(y,h,head,words)=>{UI.panel(12,y,456,h,'box');T(head,30,y+28,22,'#a83c28','left','bold');wrap(words,420,20).forEach((s,i)=>T(s,30,y+51+i*21,20,INK));};
    UI.panel(12,46,456,66,'box');H('KING OF THE BUGS',GW/2,76,16,'#a83c28','center');T('Version '+(App.version?App.version+(App.build?` (${App.build})`:''):VERSION),GW/2,99,20,INK,'center');
    part(118,92,'Your privacy',this.WORDS);part(216,112,'The letters you read',this.FONTS);
    if(UI.btn('privacy',12,338,222,52,'Privacy',{size:24,color:'#a8d0f0'}))this.open('privacy');else if(UI.btn('help',246,338,222,52,'Help',{size:24,color:'#a8e0a0'}))this.open('help');
    UI.footer([['a','Open'],['b','Back']]);},
});
})();
