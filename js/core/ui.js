'use strict';
// ─────────────────────────────────────────────────────────────
// ui.js — the 480×432 screen: text, panels, bars, and immediate-mode
// buttons/lists that work with d-pad, keyboard, gamepad, mouse and touch
// without the scene having to care.
// ─────────────────────────────────────────────────────────────
const GW=480,GH=432;
const SCREEN=document.getElementById('c');
/** X is the screen context. Coordinates are always 480×432 whatever the real size. */
const X=SCREEN.getContext('2d');
const INK='#2b3044',PAPER='#f8f6e8',ACCENT='#d8483c';
const FRAMES=[['#4a5a80','#a8b8e0'],['#b04038','#f0b0a0'],['#3c7a48','#a8dca0'],['#7a4a98','#d8b0f0'],['#9a6a20','#f0d080'],['#2a2a34','#8888a0']];
const FONT={body:'"Jersey 10"',bold:'"Jersey 15"',head:'"Press Start 2P"'};
/** The words that know who you are. {he|she} is the first for the guy and the second for the girl, whatever stands in it ({his|her}, {Sir|Ma'am},
 *  {*him*|*her*}), and {name} is your name. This is the only place that knows: T, textW, wrap and plain all come through here, so it works wherever there is text. */
const heShe=s=>typeof s==='string'&&s.includes('{')?s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g,(m,a,b)=>G.who==='girl'?b:a).replace(/\{name\}/g,()=>G.name||'you'):s;
/** Draw text. y is the baseline. T('HP',10,20,20,'#fff','center') · font: 'body' | 'bold' | 'head' */
function T(str,x,y,size=20,col=INK,align='left',font='body',ctx=X){
  ctx.font=`${size}px ${FONT[font]||font}, monospace`;ctx.textAlign=align;ctx.textBaseline='alphabetic';ctx.fillStyle=col;ctx.fillText(heShe(String(str)),x,y);
}
/** The same words without the *red*, ~wavy~ and ^shaky^ marks that only the talk box understands */
const plain=s=>heShe(String(s)).replace(/([*~^])([^*~^]+)\1/g,'$2');
/** Heading in the chunky font */
const H=(s,x,y,size=16,col=INK,align='left')=>T(s,x,y,size,col,align,'head');
/** Text with a 1–2px dark outline, for text over busy art */
function TO(str,x,y,size=20,col='#fff',align='left',font='body',out='#1a1c2c',w=2){
  for(const[dx,dy]of[[-w,0],[w,0],[0,-w],[0,w],[-w,-w],[w,-w],[-w,w],[w,w]])T(str,x+dx,y+dy,size,out,align,font);T(str,x,y,size,col,align,font);
}
function textW(str,size=20,font='body'){X.font=`${size}px ${FONT[font]}, monospace`;return X.measureText(heShe(str).replace(/[*~^]/g,'')).width;}
/** Word wrap to pixel width → array of lines. Honours \n. What comes out has the right he or she in it, so count letters only after this. */
function wrap(str,w,size=20,font='body'){const out=[];for(const para of heShe(String(str)).split('\n')){let line='';for(const word of para.split(' ')){const t=line?line+' '+word:word;if(line&&textW(t,size,font)>w){out.push(line);line=word;}else line=t;}out.push(line);}return out;}
function TW_(lines,x,y,lh=22,size=20,col=INK,align='left',font='body'){lines.forEach((l,i)=>T(l,x,y+i*lh,size,col,align,font));}
/** Rect with n-px stepped corners — the game's signature shape */
function cutRect(x,y,w,h,c,n=2,ctx=X){ctx.fillStyle=c;x|=0;y|=0;w|=0;h|=0;for(let i=0;i<n;i++){const k=(n-i)*1;ctx.fillRect(x+k,y+i,w-2*k,1);ctx.fillRect(x+k,y+h-1-i,w-2*k,1);}ctx.fillRect(x,y+n,w,h-2*n);}

const UI={
  items:[],prev:[],focus:{},scope:'',live:'',under:false,fire:null,t:0,toasts:[],_lists:{},lastInput:0,
  // ── panels ──
  /** style: 'box' (cream dialog) · 'dark' · 'card' · 'glass' · 'plain' */
  panel(x,y,w,h,style='box',o={}){
    x|=0;y|=0;w|=0;h|=0;const[f1,f2]=o.frame||FRAMES[Opts.frame]||FRAMES[0];
    if(style==='box'){X.globalAlpha=.25;cutRect(x+2,y+4,w,h,'#101020',5);X.globalAlpha=1;cutRect(x,y,w,h,'#262a3c',5);cutRect(x+2,y+2,w-4,h-4,f1,4);cutRect(x+4,y+4,w-8,h-8,f2,3);cutRect(x+6,y+6,w-12,h-12,o.bg||PAPER,2);}
    else if(style==='dark'){cutRect(x,y,w,h,'#12141f',5);cutRect(x+2,y+2,w-4,h-4,f1,4);cutRect(x+4,y+4,w-8,h-8,o.bg||'#23283a',3);}
    else if(style==='card'){cutRect(x,y,w,h,o.line||'#2b3044',4);cutRect(x+2,y+2,w-4,h-4,o.bg||PAPER,3);X.fillStyle='rgba(255,255,255,.5)';X.fillRect(x+5,y+2,w-10,2);}
    else if(style==='glass'){X.globalAlpha=o.a===undefined?.72:o.a;cutRect(x,y,w,h,o.bg||'#12141f',4);X.globalAlpha=1;}
    else cutRect(x,y,w,h,o.bg||PAPER,2);
  },
  /** Coloured bar with highlight. v 0..1 */
  bar(x,y,w,h,v,col,bg='#30364a'){cutRect(x-2,y-2,w+4,h+4,'#1c2030',2);X.fillStyle=bg;X.fillRect(x,y,w,h);const n=Math.max(v>0?1:0,Math.round(w*clamp(v,0,1)));X.fillStyle=col;X.fillRect(x,y,n,h);X.fillStyle='rgba(255,255,255,.45)';X.fillRect(x,y,n,Math.max(1,h/3|0));X.fillStyle='rgba(0,0,0,.18)';X.fillRect(x,y+h-Math.max(1,h/4|0),n,Math.max(1,h/4|0));},
  hp(x,y,w,v,h=8){this.bar(x,y,w,h,v,v>.5?'#4cc850':v>.22?'#f0b828':'#e8483c');},
  // ── interaction ──
  /** Call first in a scene's draw() with a stable name. Focus is remembered per scope. */
  begin(scope){this.scope=scope;if(this.under)return;if(this.live!==scope){this.live=scope;this.prev=[];this.fire=null;}this.items=[];},
  setFocus(id,scope=this.scope){this.focus[scope]=id;},
  isFocus(id){return this.focus[this.scope]===id;},
  /** Invisible hit area. Returns true on the frame it's activated (tap, or A while focused). */
  hit(id,x,y,w,h,o={}){if(this.under)return false;this.items.push({id,x,y,w,h,dis:!!o.disabled,nofocus:!!o.nofocus,col:o.col,row:o.row});if(this.focus[this.scope]===undefined&&!o.disabled&&!o.nofocus)this.focus[this.scope]=id;
    if(this.fire===id){this.fire=null;if(o.disabled){Sfx('deny');return false;}Sfx(o.sfx||'select');Input.buzz();return true;}return false;},
  /** Standard button. o:{disabled,color,size,icon(fn),align,sub,nofocus} */
  btn(id,x,y,w,h,label,o={}){
    const on=this.isFocus(id)&&!o.nofocus,hov=Input.hover&&Input.hover.x>=x&&Input.hover.x<x+w&&Input.hover.y>=y&&Input.hover.y<y+h;
    const base=o.disabled?'#b9b6a8':o.color||'#f0ead6',txt=o.disabled?'#8a877c':o.text||INK;
    const dy=on?-1+Math.round(Math.sin(this.t*.12)):0;
    cutRect(x,y+3,w,h-1,'#161a28',4);cutRect(x,y+dy,w,h,on?'#f8c838':'#2b3044',4);cutRect(x+2,y+2+dy,w-4,h-4,base,3);X.fillStyle='rgba(255,255,255,'+(hov||on?.55:.3)+')';X.fillRect(x+5,y+3+dy,w-10,3);X.fillStyle='rgba(0,0,0,.1)';X.fillRect(x+4,y+h-6+dy,w-8,3);
    const sz=o.size||20,al=o.align||'center',ix=o.icon?24:0;if(o.icon)o.icon(x+(al==='left'?18:16),y+h/2+dy);
    const tx=al==='left'?x+12+ix:x+w/2+ix/2;T(label,tx,y+h/2+dy+sz*.32-(o.sub?6:0),sz,txt,al,o.font||'body');if(o.sub)T(o.sub,tx,y+h/2+dy+15,18,o.disabled?txt:'#6a6e80',al);
    if(on)this.cursor(x-3,y+h/2+dy);
    return this.hit(id,x,y,w,h,o);
  },
  cursor(x,y){const b=Math.round(Math.sin(this.t*.15)*1.5);x=(x+b)|0;y|=0;X.fillStyle='#1c2030';X.beginPath();X.moveTo(x-11,y-8);X.lineTo(x+3,y);X.lineTo(x-11,y+8);X.fill();X.fillStyle='#e8483c';X.beginPath();X.moveTo(x-9,y-5);X.lineTo(x,y);X.lineTo(x-9,y+5);X.fill();},
  /** Scrolling list. row(i,x,y,w,h,focused) draws one row. Returns the index activated this frame or -1.
   *  o:{rowH,gap,id,onFocus,empty}. The focused index is UI.sel(id). */
  list(id,x,y,w,h,n,row,o={}){
    const rh=o.rowH||40,gap=o.gap===undefined?4:o.gap,L=this._lists[id]||(this._lists[id]={s:0,v:0,ts:0,i:0});const total=Math.max(0,n*(rh+gap)-gap),max=Math.max(0,total-h);
    L.i=clamp(L.i,0,Math.max(0,n-1));const fid=id+':'+L.i;let out=-1;
    if(Input.drag&&Input.drag.x0>=x&&Input.drag.x0<x+w&&Input.drag.y0>=y&&Input.drag.y0<y+h){if(L.dg!==Input.drag){L.dg=Input.drag;L.ds=L.ts;}L.ts=L.ds-(Input.drag.y-Input.drag.y0);L.free=30;}
    if(Input.wheel&&(!Input.hover||(Input.hover.x>=x&&Input.hover.x<x+w))){L.ts+=Input.wheel;L.free=30;}
    if(!L.free&&n){const ty=L.i*(rh+gap);if(ty<L.ts+2)L.ts=ty-(L.i?gap:0);if(ty+rh>L.ts+h-2)L.ts=ty+rh-h+(L.i<n-1?gap:0);}else if(L.free)L.free--;
    L.ts=clamp(L.ts,0,max);
    // Scrolled with a finger or a wheel: the chosen row comes along at the edge. If it stayed behind, the list would spring back to it half a second later
    if(L.free&&n&&!this.under){const p=rh+gap,lo=Math.min(n-1,Math.ceil((L.ts-2)/p)),hi=Math.max(lo,Math.floor((L.ts+h-rh+2)/p)),k=clamp(L.i,lo,hi);if(k!==L.i){if(this.focus[this.scope]===fid)this.focus[this.scope]=id+':'+k;L.i=k;}}
    L.s+= (L.ts-L.s)*.4;if(L.jump||Math.abs(L.ts-L.s)<.5)L.s=L.ts;L.jump=false;
    X.save();X.beginPath();X.rect(x-14,y-2,w+18,h+4);X.clip();
    for(let i=0;i<n;i++){const ry=Math.round(y+i*(rh+gap)-L.s);if(ry+rh<y-4||ry>y+h+4)continue;const f=this.focus[this.scope]===id+':'+i;row(i,x,ry,w,rh,f);
      const vy=Math.max(ry,y),vh=Math.min(ry+rh,y+h)-vy;if(vh>4&&!this.under)this.items.push({id:id+':'+i,x,y:vy,w,h:vh,list:id,i,n});if(this.fire===id+':'+i&&!this.under){this.fire=null;L.i=i;L.free=0;out=i;Sfx('select');Input.buzz();}if(f&&L.i!==i){L.i=i;}}
    X.restore();
    if(!n&&o.empty)T(o.empty,x+w/2,y+h/2,20,'#8a90a8','center');
    if(max>0){const bh=Math.max(18,h*h/total),by=y+(h-bh)*(L.s/max);X.fillStyle='rgba(20,24,40,.35)';X.fillRect(x+w+3,y,4,h);X.fillStyle='#f8c838';X.fillRect(x+w+3,by,4,bh);}
    if(n&&(this.focus[this.scope]===undefined))this.focus[this.scope]=fid;
    return out;
  },
  sel(id){return(this._lists[id]||{i:0}).i;},
  select(id,i,scope=this.scope){(this._lists[id]||(this._lists[id]={s:0,v:0,ts:0,i:0})).i=i;this._lists[id].free=0;this.focus[scope]=id+':'+i;},
  /** Screens that are nothing but buttons: a tap that lands beside one counts for the nearest. (Games and pictures read taps themselves.) */
  NEAR:/^(title|hero|slots|naming|confirm|saved|menu|crests|party|summary|hotel|bag|dex|dexentry|wardrobe|shop|travel|questlog|notebook|fishlog|guidance|options|battle|learnmove)$/,
  /** The item under a tap, or the nearest one within reach of a fingertip */
  tapped(p,its){let best=null,bd=this.NEAR.test(this.scope)?12:3.01;for(let i=its.length-1;i>=0;i--){const b=its[i],d=Math.max(b.x-p.x,p.x-b.x-b.w,b.y-p.y,p.y-b.y-b.h);if(d<=0)return b;if(d<bd){bd=d;best=b;}}return best;},
  /** A press meant for the screen before must not count on this one. Every screen begins like this (Scenes does it), and so does every new set of buttons in the middle of one: a battle menu, a counter.
   *  A counts after n frames. n over 20 is for where a press costs something: there a hand that is hammering has to rest for as long (26 at most, and after `most` frames it counts anyway). A second tap in the place of the last one counts after `again` frames, a finger that was down already not at all.
   *  Going back always works, only the second half of a double tap that opened a screen doesn't shut it again. Whoever steers to something has seen it. */
  born:0,wait:0,again:30,most:1e9,rush:-99,finger:0,at:null,
  fresh(n=14,again=30,most=1e9){this.born=this.t;this.wait=n;this.again=again;this.most=most;this.rush=-99;this.finger=Input.hold&&Input.hold.n||0;},
  early(p,id){if(Test.fast)return false;const back=/^(_f_.*|back)$/.test(id),age=this.t-this.born,last=this.at;if(p)p.back=back;if(back&&(!p||age>20||!last||last.back))return false;if(p){if(this.finger&&p.n===this.finger)return true;if(!last||this.t-last.t>40||Math.hypot(p.x-last.x,p.y-last.y)>44)return false;if(back)return true;}
    if(p?this.t-Math.max(this.born,this.rush)>this.again:age>this.wait&&(this.wait<=20||this.t-this.rush>Math.min(this.wait,26)||age>this.most))return false;this.rush=this.t;return true;},
  /** Runs before each scene update: moves focus, converts A/taps into activations. A press stays in `fire` until the
   *  screen has been drawn (Main.draw clears it), so nothing is lost when a slow phone runs several updates per picture. */
  update(){this.t++;const its=this.prev=this.items,p=Input.tap;if(p)p.t=this.t;if(Dialog.active){if(p)this.at=p;return;}
    if(p){const b=this.tapped(p,its);if(b){Input.tap=null;if(!this.early(p,b.id)){this.fire=b.id;if(!b.nofocus)this.focus[this.scope]=b.id;}}this.at=p;}
    const foc=its.filter(b=>!b.nofocus);if(!foc.length)return;let cur=foc.find(b=>b.id===this.focus[this.scope]);
    for(const d of DIRN)if(Input.repeat(d)){
      if(cur&&cur.list&&(d==='up'||d==='down')){const L=this._lists[cur.list],ni=cur.i+(d==='down'?1:-1);if(ni>=0&&ni<cur.n){L.i=ni;L.free=0;this.focus[this.scope]=cur.list+':'+ni;Sfx('tick');cur={id:cur.list+':'+ni,list:cur.list,i:ni,n:cur.n,x:cur.x,y:cur.y+(d==='down'?cur.h:-cur.h),w:cur.w,h:cur.h};continue;}}
      // Past the end of a list: a held key stops there. A new press goes on to whatever is beyond it, or round to the other end.
      const past=cur&&cur.list&&(d==='up'||d==='down');if(past&&!Input.edge[d])continue;
      const nx=this._near(cur,past?foc.filter(b=>b.list!==cur.list):foc,d);if(past&&!nx){if(cur.n>1){const L=this._lists[cur.list];L.i=d==='down'?0:cur.n-1;L.free=0;L.jump=true;this.focus[this.scope]=cur.list+':'+L.i;Sfx('tick');}break;}if(nx){this.focus[this.scope]=nx.id;if(nx.list&&(!cur||cur.list!==nx.list)){const L=this._lists[nx.list];const t=foc.find(b=>b.list===nx.list&&b.i===L.i);if(t&&(d==='left'||d==='right'))this.focus[this.scope]=t.id;else L.i=nx.i;}cur=nx;Sfx('tick');}}
    if(!cur&&foc.length&&!String(this.focus[this.scope]).includes(':')){this.focus[this.scope]=foc[0].id;cur=foc[0];}
    if(DIRN.some(d=>Input.edge[d]))this.wait=0;
    if(cur&&Input.pressed('a')){if(!this.early(null,cur.id))this.fire=this.focus[this.scope];Input.eat('a');Input.eat('enter');}
  },
  _near(c,its,d){if(!c)return its[0];const[dx,dy]=DIRS[d],cx=c.x+c.w/2,cy=c.y+c.h/2;let b=null,bs=1e9;for(const i of its){if(i.id===c.id)continue;const ix=i.x+i.w/2,iy=i.y+i.h/2,al=(ix-cx)*dx+(iy-cy)*dy;if(al<=3)continue;
      const gap=dx?Math.max(0,Math.max(c.y,i.y)-Math.min(c.y+c.h,i.y+i.h)):Math.max(0,Math.max(c.x,i.x)-Math.min(c.x+c.w,i.x+i.w)),per=dx?Math.abs(iy-cy):Math.abs(ix-cx);const over=dx?Math.min(c.y+c.h,i.y+i.h)-Math.max(c.y,i.y)>Math.min(c.h,i.h)*.5:Math.min(c.x+c.w,i.x+i.w)-Math.max(c.x,i.x)>Math.min(c.w,i.w)*.5;const s=al+gap*4+per*.35+(over?0:160);if(s<bs){bs=s;b=i;}}
    if(!b){for(const i of its){if(i.id===c.id)continue;const ix=i.x+i.w/2,iy=i.y+i.h/2,al=(ix-cx)*dx+(iy-cy)*dy,per=dx?Math.abs(iy-cy):Math.abs(ix-cx);const ov=dx?per<Math.max(c.h,i.h)*.6:per<Math.max(c.w,i.w)*.6;if(ov&&al<bs){bs=al;b=i;}}}
    return b;},
  // ── toasts ── in: the scene it belongs to. While another one is on top it waits.
  toast(msg,o={}){this.toasts.push({msg:plain(msg),t:0,life:o.life||150,icon:o.icon,color:o.color,in:o.in});if(this.toasts.length>3)this.toasts.shift();},
  /** Long ones get a second line (and time to be read), split near the middle so that no word is left alone */
  toastLines(t,w){let ls=wrap(t.msg,w,20);if(ls.length<2)return ls;t.life=Math.max(t.life,60+t.msg.length*3);for(let k=Math.ceil(textW(t.msg,20)/ls.length);k<w;k+=8){const q=wrap(t.msg,k,20);if(q.length===ls.length)return q;}return ls;},
  drawToasts(){if(typeof Dialog!=='undefined'&&Dialog.active&&Dialog.active.big)return;let y=10+Math.round(Fx.barsNow()*34);if(typeof World!=='undefined'&&World.banner&&Scenes.is('world'))y=Math.max(y,56);for(const t of this.toasts){if(t.in&&!Scenes.is(t.in))continue;t.t++;const a=t.t<10?ease.out(t.t/10):t.t>t.life-14?clamp((t.life-t.t)/14,0,1):1,pad=t.icon?52:32,ls=t.lines||(t.lines=this.toastLines(t,440-pad)),w=Math.min(440,Math.max(...ls.map(l=>textW(l,20)))+pad),h=10+22*ls.length,x=(GW-w)/2,yy=y-(1-a)*(h-2);X.globalAlpha=a;this.panel(x,yy,w,h,'dark',{bg:t.color});if(t.icon)t.icon(x+20,yy+h/2);ls.forEach((l,i)=>T(l,x+w/2+(t.icon?10:0),yy+22+i*22,20,'#f8f6e8','center'));X.globalAlpha=1;y+=(h+4)*a;}this.toasts=this.toasts.filter(t=>t.t<t.life);},
  /** Little key-cap hint, e.g. UI.hint(x,y,'a','Talk') → returns width */
  hint(x,y,b,label,col='#f8f6e8'){const k=Input.label(b),kw=Math.max(18,textW(k,15,'bold')+10);cutRect(x,y-9,kw,18,'#12141f',3);cutRect(x+1,y-8,kw-2,15,'#f8f6e8',3);T(k,x+kw/2,y+4,15,INK,'center','bold');if(label)TO(label,x+kw+5,y+5,18,col,'left','body','#1a1c2c',1);return kw+8+(label?textW(label,18):0);},
  /** Full-screen menu backdrop: slow drifting diagonal pattern */
  backdrop(c1='#2c3a5c',c2='#263250',t=this.t){X.fillStyle=c1;X.fillRect(0,0,GW,GH);X.fillStyle=c2;const o=(t*.25)%48;for(let y=-48;y<GH+48;y+=48)for(let x=-48;x<GW+48;x+=48){const q=((x+y)/48)&1;if(q)continue;X.beginPath();X.moveTo(x+24+o,y+o);X.lineTo(x+48+o,y+24+o);X.lineTo(x+24+o,y+48+o);X.lineTo(x+o,y+24+o);X.fill();}},
  /** Title strip used by every menu screen */
  header(title,sub){const f=FRAMES[Opts.frame]||FRAMES[0];X.fillStyle='#161a28';X.fillRect(0,0,GW,40);X.fillStyle=f[0];X.fillRect(0,0,GW,36);X.fillStyle='rgba(255,255,255,.14)';X.fillRect(0,0,GW,6);H(title,14,26,14,'#fff');if(sub)T(sub,GW-14,25,20,'#fff','right');},
  /** Bottom strip with button hints: UI.footer([['a','Choose'],['b','Back']]) ; the B hint is tappable. */
  footer(hints){X.fillStyle='rgba(16,18,30,.85)';X.fillRect(0,GH-26,GW,26);let x=12;for(const[b,l]of hints){const w=this.hint(x,GH-13,b,l);const id='_f_'+b;if(this.under){x+=w+16;continue;}this.items.push({id,x,y:GH-28,w,h:28,nofocus:true});if(this.fire===id){this.fire=null;Input.edge[b]=true;}x+=w+16;}},
};
/** Safe sound calls (audio module may still be loading). Whatever goes wrong in there, the game goes on without the sound */
function Sfx(n,o){try{if(typeof Audio2!=='undefined'&&Audio2.sfx)Audio2.sfx(n,o);}catch(e){console.error(e);}}
function Music(n,o){try{if(typeof Audio2!=='undefined'&&Audio2.music)Audio2.music(n,o);}catch(e){console.error(e);}}
