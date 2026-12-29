'use strict';
// ─────────────────────────────────────────────────────────────
// fishlog.js — the fishing log: what you have had on the line, how big, and what else came out.
//   Scenes.push('fishlog')            a waterproof notebook with two tabs: BUGS and THINGS (world/fishing.js)
//   Scenes.push('fishlog',{tab:1})    …opened at the things
// Reached from MENU, Notebook and from the crumb rod in the bag. A bug you never had is a shadow with the places to try,
// but only places you have been to: the rest are '???'. A thing you never had is a splash.
// ─────────────────────────────────────────────────────────────
const FishLog={
  /** Every species that can bite somewhere, and anything a story put on your line, in the order of the Bugdex */
  bugs(){const s=new Set(['horseshoe',...Object.keys(Fish.log().got)]);for(const w of Object.values(WATERS))for(const q of w.bugs)s.add(q[0]);return[...s].filter(id=>BUGS[id]).sort((a,b)=>BUGS[a].no-BUGS[b].no);},
  things:()=>Object.keys(THINGS),
  had:id=>Fish.log().got[id],
  /** The map a water belongs to. A sand hole may have a name of its own ('antlionpit_hole') or say {map:'…'} */
  mapOf(w){return MAPS[w.map]?w.map:MAPS[w.id]?w.id:Object.keys(MAPS).filter(m=>w.id.startsWith(m)).sort((a,b)=>b.length-a.length)[0];},
  /** 'JOAD'S REST' → "Joad's Rest" */
  name:id=>MenuKit.place(id).toLowerCase().replace(/(^|[\s-])([a-z])/g,(m,a,b)=>a+b.toUpperCase()),
  /** Where on that map, if it isn't the open water: a hole in the sand, or the edge of a cloud. A water can say it in its own words: {at:'by the big rock'} */
  spot:w=>w.at||(w.dry?w.bg==='sky'?'at the edge':'in the sand':''),
  /** Where a species bites, best place first: names of places you have been to, and '???' last if there are more */
  where(id){const best={};let more=false;const ok=c=>{try{return cond(c);}catch(e){return false;}};
    for(const w of Object.values(WATERS)){const m=this.mapOf(w),q=w.bugs.filter(q=>q[0]===id);if(!m||!q.length&&!(id==='horseshoe'&&m==='lilyport'))continue;
      if(!G.visited[m]||q.length&&!(ok(w.if)&&q.some(q=>ok(q[2])))){more=true;continue;}
      const at=this.spot(w),k=q.reduce((n,q)=>n+q[1],0)/Math.max(1,w.bugs.reduce((n,q)=>n+q[1],0));if(!best[m]||k>best[m][1])best[m]=[this.name(m)+(at?` (${at})`:''),k];}   // one line for each map, the better half of it
    const out=[...new Set(Object.values(best).sort((a,b)=>b[1]-a[1]).map(l=>l[0]))];if(more||!out.length)out.push('???');return out;},
  /** As many of those as fit on one line */
  tryLine(id,w){const L=this.where(id);let n=L.length;const s=()=>L.slice(0,n).join(' · ')+(n<L.length?` · ${L.length-n} more`:'');while(n>1&&textW(s(),18)>w)n--;return s();},
  /** What you thought of a thing, as it was the first time. Once you have two, there may be more to say */
  text(id){const t=THINGS[id],n=Fish.log().things[id],of=(q,n)=>typeof q==='function'?q(n):q;let v='';try{v=[].concat(of(t.text,1)||'',n>1&&of(t.again,n)||[]);}catch(e){}return plain([].concat(v||'').join(' ')).replace(/\{name\}/g,G.name);},
  /** Ruler from the smallest to the biggest they get, filled up to yours. Gold, with a crown on it, for one that doesn't get any bigger (or a giant) */
  ruler(id,best,x,y,w){const[a,b]=Fish.range(id),mm=v=>Fish.mm(v),A=mm(a),B=mm(b),unit=A.slice(A.indexOf(' '))===B.slice(B.indexOf(' ')),lo=(unit?A.slice(0,A.indexOf(' ')):A).replace('.0',''),hi=B.replace('.0',''),hw=textW(hi,18),lw=textW(lo,18),rw=w-hw-lw-12,k=clamp((best-a)/Math.max(.1,b-a),0,1),rx=x+lw+6;
    T(lo,x,y+12,18,Page.PEN);T(hi,x+w,y+12,18,Page.PEN,'right');cutRect(rx,y,rw,13,'#3b3040',2);X.fillStyle='#fff6d0';X.fillRect(rx+2,y+2,rw-4,9);const f=Math.round((rw-4)*k);const top=k>=.97;X.fillStyle=top?'#f8c030':'#58b0dc';X.fillRect(rx+2,y+2,f,9);X.fillStyle=top?'#fff0a0':'#a8e0f4';X.fillRect(rx+2,y+2,f,2);
    X.fillStyle='rgba(59,48,64,.55)';for(let i=1;i<10;i++)X.fillRect(Math.round(rx+2+(rw-4)*i/10),y+(i===5?6:8),1,i===5?5:3);const mx=clamp(rx+1+f,rx+2,rx+rw-4);if(top){const cx=rx+rw-18,c=[[0,8,18,8],[0,3,4,6],[7,0,4,9],[14,3,4,6]];X.fillStyle='#7a4a08';for(const[a,b,w,h]of c)X.fillRect(cx+a-2,y-4+b-2,w+4,h+4);X.fillStyle='#f8c030';for(const[a,b,w,h]of c)X.fillRect(cx+a,y-4+b,w,h);X.fillStyle='#fff0a0';X.fillRect(cx,y+5,18,2);X.fillStyle='#d8402c';X.fillRect(cx+7,y+8,4,3);return;}
    X.fillStyle='#fff';X.fillRect(mx-2,y-3,6,19);X.fillStyle='#d8402c';X.fillRect(mx-1,y-2,4,17);},
  _art:{},
  /** Something in the water that nobody has pulled out yet */
  splash(){return this._art.splash||(this._art.splash=pxCanvas(24,24,p=>{const a='#8fb4c8',b='#b4d0dc',c='#d8e8ec';p.ring(12,18,10,4,b,1);p.ell(12,18,7,2.6,a);p.ell(12,17.4,5.4,1.6,c);
    p.poly([[7,18],[5,10],[9,14],[12,7],[15,14],[19,10],[17,18]],b);p.poly([[10,18],[9,14],[12,9],[15,14],[14,18]],c);for(const[x,y,r]of[[4,7,1],[12,3,1.4],[20,7,1],[8,6,.6],[16,5,.6]])p.ell(x,y,r,r*1.2,a);}));},
  /** A square of pond to stand a bug in */
  water(x,y,w,h,on){cutRect(x,y,w,h,on?'#7cc8e4':'#c0d4d8',3);X.fillStyle=on?'#5cb0d8':'#acc4cc';X.fillRect(x+1,y+Math.round(h*.62),w-2,h-Math.round(h*.62)-3);X.fillStyle=on?'#b4e8f8':'#ccdce0';for(const[i,j,n]of[[.1,.68,.22],[.62,.8,.26],[.2,.9,.16]])X.fillRect(Math.round(x+w*i),Math.round(y+h*j),Math.round(w*n),2);},
  /** Drops of water that sit on the cover and the paper and do no harm: [[x,y,big?]…] */
  drops(L){const A=this._art,map={o:'#2c7898',b:'#6cb8d8',l:'#a8e0f4',w:'#ffffff'},big=A.big||(A.big=pxCanvas(9,8,p=>p.sprite(0,0,['..ooooo..','.obbbbbo.','obwwbbbbo','obwbbbblo','obbbbbllo','obbbbllbo','.obllllo.','..ooooo..'],map))),small=A.small||(A.small=pxCanvas(5,5,p=>p.sprite(0,0,['.ooo.','obbbo','obwlo','oblbo','.ooo.'],map)));
    X.globalAlpha=.85;for(const[x,y,b]of L){const c=b?big:small;X.drawImage(c,x,y,c.width*2,c.height*2);}X.globalAlpha=1;},
};

Scenes.register('fishlog',{
  TABS:[['BUGS','#58a8dc'],['THINGS','#e8a848']],
  enter(a={}){Notebook.seen('fish');this.bugs=FishLog.bugs();this.things=FishLog.things();this.gold=goldDex();this.read=null;this.page=0;delete UI._lists.fl;this.g={id:'th',x:20,y:94,cols:6,rows:3,cw:70,ch:76,gap:4,n:this.things.length};this.open(a.tab||0);},
  open(i){this.tab=(i+2)%2;this.page=0;this._was='';UI.items=[];   // the buttons of the other tab are gone before the next picture
    if(this.tab)UI.setFocus('th0','fishlog');else UI.select('fl',UI.sel('fl'),'fishlog');},
  /** Things you have, in the order of the page: what you leaf through once one of them is open */
  get got(){const t=Fish.log().things;return this.things.filter(id=>t[id]);},
  update(){if(this.read!==null)return this.reading();if(Page.busy(this))return;if(Input.pressed('b')){Sfx('back');Scenes.pop();return;}
    const go=d=>{this.open(this.tab+d);Sfx('paper');},sw=Page.swipe(),lr=Input.pressed('l')?-1:Input.pressed('r')?1:0,d=lr||sw;
    if(!this.tab){const q=d||(Input.pressed('right')?1:Input.pressed('left')?-1:0);if(q)go(q);return;}
    const n=Page.pages(this.g),k=/^th\d+$/.test(this._was||'')?+this._was.slice(2):0,col=k%6,end=col===5||this.page*18+k===this.g.n-1,q=d||(Input.pressed('left')&&!col?-1:Input.pressed('right')&&end?1:0);
    if(q&&(this.page+q<0||this.page+q>=n)){go(q);return;}if(lr){Page.flip(this,this.g,lr,0);return;}Page.turn(this,this.g);},
  reading(){const L=this.got,d=Page.swipe()||(Input.repeat('right')||Input.repeat('r')?1:Input.repeat('left')||Input.repeat('l')?-1:0);
    if(Input.pressed('b')||Input.pressed('a')){Sfx('close');Input.eat('a');const i=this.things.indexOf(L[this.read]);this.read=null;UI.items=[];this.page=Math.floor(i/18);UI.setFocus('th'+i%18,'fishlog');}else if(d&&L[this.read+d])this.leaf(this.read+d);},
  leaf(i){this.read=i;this.pt=this.t;UI.items=[];Sfx('paper');},
  /** To its page in the Bugdex, leafing through the ones you know */
  async look(id){const L=this.bugs.filter(b=>FishLog.had(b)),j=await Scenes.push('dexentry',{list:L,i:L.indexOf(id)});UI.select('fl',Math.max(0,this.bugs.indexOf(L[j])),'fishlog');},
  draw(){if(this.read!==null)return this.leafPage();const L=Fish.log(),kinds=this.bugs.filter(id=>L.got[id]).length,none=!Object.keys(L.got).length&&!this.got.length;let go=null;
    UI.backdrop('#22607a','#1e566e');UI.header('FISHING LOG',this.tab?`${this.got.length} of ${this.things.length} things`:`${kinds} of ${this.bugs.length} kinds`);
    this.TABS.forEach(([l,c],i)=>{const on=i===this.tab,x=10+i*132,y=on?46:51;cutRect(x,y,130,42,'#3b3040',4);cutRect(x+2,y+2,126,42,on?this.PAPER:mixHex(c,'#20384c',.3),3);if(on){X.fillStyle=c;X.fillRect(x+5,y+3,120,5);}T(l,x+65,y+(on?28:24),20,on?INK:'#fff','center',on?'bold':'body');if(UI.hit('tab'+i,x,44,130,38,{nofocus:true,sfx:'paper'}))go=i;});
    FishLog.drops([[290,54,1],[313,64],[281,69]]);{const t=L.casts===1?'1 cast':(L.casts||0).toLocaleString('en-US')+' casts',n=Fish.stars();T(t,462,70,20,'#d8f0f8','right');if(n&&!this.tab){const x=462-textW(t,20)-16;T(String(n),x,70,20,'#ffe890','right','bold');Fish.star(x-textW(String(n),20,'bold')-12,63,8,'#f8c830','#7a4a08');}}
    Page.sheet(8,82,464,318,{bg:this.PAPER});X.fillStyle='#cfe2e8';for(let y=112;y<394;y+=26)X.fillRect(12,y,456,1);X.fillStyle=this.PAPER;X.fillRect(12+this.tab*132,80,126,6);
    let open=null;if(this.tab)this.drawThings(L,none,i=>open=i);else this.drawBugs(L,none);
    if(go!==null&&go!==this.tab)this.open(go);else if(open!==null)this.leaf(open);Page.end(this);},
  PAPER:'#f1f5ea',
  drawBugs(L,none){let y=92,h=300;
    if(none){this.first(16,92);y=196;h=196;}
    const i=UI.list('fl',26,y,420,h,this.bugs.length,(i,x,y,w,h,on)=>{const id=this.bugs[i],g=L.got[id],b=BUGS[id];cutRect(x,y,w,h,on?'#2b3044':'#b4c8cc',4);if(on)cutRect(x+1,y+1,w-2,h-2,'#f8c838',4);cutRect(x+(on?3:1),y+(on?3:1),w-(on?6:2),h-(on?6:2),g?'#fffdf2':'#e2eae6',3);
      FishLog.water(x+5,y+5,70,h-10,!!g);X.save();X.beginPath();X.rect(x+5,y+4,70,h-9);X.clip();Page.bug({id},x+40,y+h-9,1,g?{hop:on?Math.max(0,Math.sin(UI.t*.13))*3:0}:{sil:'#2a4660',still:true});X.restore();
      if(g){if(this.gold[id])Page.star(x+8,y+8);if(G.caught[id]){const sx=x+56,sy=y+h-24;cutRect(sx,sy,18,17,'#fffaea',5);cutRect(sx+1,sy+1,16,15,this.gold[id]?'#e0a018':'#3c9850',5);Page.glyph('tick',sx+3,sy+4,'#fff',1.5);}const mm=Fish.mm(g.best).replace('.0 ',' '),mw=textW(mm,22,'bold'),bw=textW('biggest',18);T(mm,x+w-10,y+27,22,INK,'right','bold');T('biggest',x+w-16-mw,y+27,18,Page.PEN,'right');Page.fit(b.name,x+86,y+27,w-86-mw-bw-28,22,INK,'left','bold');
        {T(g.n===1?'once':g.n===2?'twice':`${g.n.toLocaleString('en-US')} times`,x+86,y+51,18,Page.PEN);for(let k=0;k<3;k++)Fish.star(x+176+k*20,y+46,8,k<(g.s||0)?'#f8c830':'#dcdccc',k<(g.s||0)?'#a86810':'#b4b4a4');}FishLog.ruler(id,g.best,x+w-178,y+39,168);}
      else{const seen=G.seen[id];T(seen?b.name:'Not on your line yet',x+86,y+27,20,seen?'#50606c':'#6c7c84');T('Try',x+86,y+51,18,Page.RED);T(FishLog.tryLine(id,w-128),x+114,y+51,18,'#3c5468');}
      if(on)UI.cursor(x-1,y+h/2);},{rowH:64});
    const cur=this.bugs[UI.sel('fl')],can=cur&&L.got[cur];if(i>=0&&L.got[this.bugs[i]])this.look(this.bugs[i]);UI.footer([...(can?[['a','Bugdex page']]:[]),['b','Back']]);},
  /** Nothing yet: how it is done */
  first(x,y){cutRect(x+4,y+2,78,92,'#3b3040',3);cutRect(x+6,y+4,74,88,'#fff',2);FishLog.water(x+9,y+7,68,82,true);Page.item('crumbrod',x+43,y+47+Math.round(Math.sin(UI.t*.06)*2),2.5);Page.tape(x+26,y-4);
    const touch=Input.mode==='touch',a=Input.label('a');T('Nothing on your line yet',x+96,y+24,22,INK,'left','bold');T(touch?'Tap any water.':`Face any water and press ${a}.`,x+96,y+52,20,Page.PEN);},
  drawThings(L,none,open){const g=this.g,has=this.got,cell=(i,x,y,w,h,on)=>{const id=this.things[i],n=L.things[id];cutRect(x,y,w,h,on?'#2b3044':'#b4c8cc',4);if(on)cutRect(x+1,y+1,w-2,h-2,'#f8c838',4);cutRect(x+(on?3:1),y+(on?3:1),w-(on?6:2),h-(on?6:2),n?'#fff0c8':'#e2eae6',3);
      const hop=on?Math.round(Math.sin(UI.t*.12)*2):0;if(n)Page.item('thing_'+id,x+w/2,y+h/2+hop,2.5);else X.drawImage(FishLog.splash(),x+w/2-24,y+h/2-24+hop,48,48);if(n>1)TO('×'+n,x+w-6,y+h-7,18,'#fff','right','body','#3b3040',1);};
    const act=Page.grid(this,g,cell),k=/^th\d+$/.test(UI.focus.fishlog||'')?this.page*18+ +UI.focus.fishlog.slice(2):0,id=this.things[k],n=id&&L.things[id],pg=Page.pages(g),w=pg>1?276:424;
    if(id){Page.fit(n?THINGS[id].name:none?'Nothing here yet':'A splash',24,362,w,22,INK,'left','bold');Page.fit(n?(n===1?'Pulled out once.':n===2?'Pulled out twice.':`Pulled out ${n} times.`):none?"Keep casting. It isn't always a bug.":'Not pulled out yet.',24,386,w,20,Page.PEN);}
    if(pg>1){if(Page.arrow('pp',310,346,'left',{w:60,h:48,s:9,reach:[4,4,6,8]}))Page.flip(this,g,-1,0);T(`${this.page+1} / ${pg}`,391,378,20,INK,'center');if(Page.arrow('pn',410,346,'right',{w:60,h:48,s:9,reach:[6,4,8,8]}))Page.flip(this,g,1,0);}
    if(act>=0&&L.things[this.things[act]]){Input.eat('a');open(has.indexOf(this.things[act]));}UI.footer([...(n?[['a','Look']]:[]),['b','Back']]);},
  /** One thing on a page of its own, with what you thought of it */
  leafPage(){const L=this.got,i=this.read,id=L[i],d=THINGS[id],n=Fish.log().things[id],k=ease.out((this.t-this.pt)/12);UI.backdrop('#22607a','#1e566e');X.globalAlpha=.35;cutRect(24,28,440,378,'#000',6);X.globalAlpha=1;cutRect(18,16,444,384,'#163e50',7);cutRect(24,20,432,374,'#c4dce0',5);cutRect(28,20,424,370,this.PAPER,5);
    X.fillStyle='#cfe2e8';for(let y=206;y<350;y+=26)X.fillRect(44,y,392,1);X.globalAlpha=k;
    let z=16;while(textW(d.name,z,'head')>388&&z>10)z--;H(d.name,GW/2,52,z,'#1c4458','center');T(n===1?'Pulled out once':n===2?'Pulled out twice':`Pulled out ${n} times`,GW/2,75,18,Page.PEN,'center');
    cutRect(GW/2-49,86,98,96,'#3b3040',3);cutRect(GW/2-47,88,94,92,'#fff',2);FishLog.water(GW/2-43,92,86,84,true);Page.item('thing_'+id,GW/2,134+Math.round(Math.sin(this.t*.06)*2),3);Page.tape(GW/2-18,80,36);FishLog.drops([[GW/2+68,108,1],[GW/2+92,126],[GW/2-84,156]]);
    const s=FishLog.text(id),f=[[22,26],[20,24],[18,21]].find(([z,h])=>200+wrap(s,384,z).length*h<=350)||[18,20];TW_(wrap(s,384,f[0]).slice(0,8),48,200+Math.round(f[0]*.1),f[1],f[0],'#3c3a50');X.globalAlpha=1;
    if(L[i-1]&&UI.btn('prev',34,352,92,40,'Previous',{nofocus:true}))this.leaf(i-1);if(L[i+1]&&UI.btn('next',354,352,92,40,'Next',{nofocus:true}))this.leaf(i+1);UI.footer([['b','Close']]);},
});
