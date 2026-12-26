'use strict';
// ─────────────────────────────────────────────────────────────
// dex.js — the Bugdex, a naturalist's notebook with a hundred pages to fill, and a few more later (dexSync in data/bugs.js).
//   Scenes.push('dex')                    the collection, 20 to a page
//   Scenes.push('dexentry',{id})          one species (from a battle, a chapter…)
//   Scenes.push('dexentry',{list,i})      …with left/right to leaf through a list. Pops the index you ended on.
// Unseen bugs are shadows with a hint of where to look. The fact is the reward for catching one.
// ─────────────────────────────────────────────────────────────
/** Species you've ever had in gold. Kept in the save: letting a golden bug go doesn't un-find it. */
function goldDex(){const g=G.goldDex||(G.goldDex={});for(const b of[...G.party,...G.box])if(b.gold)g[b.id]=1;return g;}

const DexInfo={
  /** Every stage of a species' life, youngest first */
  cycle(id){for(let p=id;p;p=DEX.find(o=>BUGS[o].evo&&BUGS[o].evo[1]===p))id=p;const out=[id];while(BUGS[id].evo)out.push(id=BUGS[id].evo[1]);return out;},
  weakTo:t=>Object.keys(TYPES).filter(o=>TYPES[o].strong.includes(t)),
  no:id=>'No. '+String(BUGS[id].no).padStart(3,'0'),
  /** The last page is a secret, so it doesn't even get a shadow. */
  secret:id=>BUGS[id].rare===3&&!G.seen[id],
  /** Species picture: colour if seen, a shadow if not, a question mark if it's a secret */
  pic(id,cx,foot,k,{hop=0,shade='#c4b48c'}={}){if(this.secret(id))H('?',cx+2*k,foot-14*k,Math.round(28*k),'#b8a880','center');else Page.bug({id},cx,foot,k,G.seen[id]?{hop}:{sil:shade,still:true});},
};

Scenes.register('dex',{
  FILTERS:['ALL','MISSING',...Object.keys(TYPES)],
  enter(){dexSync();this.f=0;this.page=0;this.gold=goldDex();this.sift();UI.setFocus('b0','dex');},
  sift(){const f=this.FILTERS[this.f];this.list=DEX.filter(id=>f==='ALL'||(f==='MISSING'?!G.caught[id]:BUGS[id].type===f));this.g={id:'b',x:21,y:83,cols:5,rows:4,cw:86,ch:70,gap:2,n:this.list.length};},
  update(){if(Input.pressed('b')){Sfx('back');Scenes.pop();return;}Page.turn(this,this.g);},
  async open(i){const j=await Scenes.push('dexentry',{list:this.list,i}),per=20;this.page=Math.floor(j/per);UI.setFocus('b'+j%per,'dex');},
  cell(i,x,y,w,h,on){const id=this.list[i],seen=G.seen[id],got=G.caught[id],c=TYPES[BUGS[id].type].col;
    cutRect(x,y,w,h,on?'#2b3044':'#d8ccaa',4);if(on)cutRect(x+1,y+1,w-2,h-2,'#f8c838',4);cutRect(x+(on?3:1),y+(on?3:1),w-(on?6:2),h-(on?6:2),seen?mixHex(c,'#fffaea',got?.66:.86):'#eee4c8',3);
    DexInfo.pic(id,x+w/2+2,y+h-6,1,{hop:on&&seen?Math.max(0,Math.sin(UI.t*.13))*3:0});TO(BUGS[id].no,x+6,y+17,18,seen?INK:'#a89868','left','body',seen?mixHex(c,'#fffaea',got?.66:.86):'#eee4c8',1);
    if(got){const sx=x+w-23,sy=y+h-22;cutRect(sx,sy,18,17,'#fffaea',5);cutRect(sx+1,sy+1,16,15,this.gold[id]?'#e0a018':'#3c9850',5);Page.glyph('tick',sx+3,sy+4,'#fff',1.5);}},
  draw(){const n=DEX.filter(id=>G.caught[id]).length,foc=UI.focus.dex||'',cur=foc[0]==='b'?this.list[this.page*20+ +foc.slice(1)]:null;let act=-1,go=-1;
    UI.backdrop('#7a3c3c','#703434');UI.header('BUGDEX',n===DEX.length?'COMPLETE! Every last one.':`${n} caught · ${Math.floor(n/DEX.length*100)}%`);
    this.FILTERS.forEach((f,i)=>{const x=8+i*58,on=this.f===i,foc=UI.isFocus('f'+i),c=TYPES[f]?TYPES[f].col:'#5a6078';cutRect(x,44,56,32,foc?'#f8c838':'#2b1c20',4);cutRect(x+2,46,52,28,on?'#fffaea':mixHex(c,'#101020',.14),3);if(on){X.fillStyle=c;X.fillRect(x+5,69,46,3);}T(f,x+28,65,18,on?INK:'#fff','center');if(UI.hit('f'+i,x,42,56,35,{sfx:'tick'}))go=i;});
    Page.sheet(8,78,464,322);if(!this.list.length)T('Nothing missing. Nothing at all. Go outside!',GW/2,220,22,Page.PEN,'center');
    act=Page.grid(this,this.g,(...a)=>this.cell(...a));
    // the line at the bottom describes whatever is highlighted
    let l='',r='';if(cur){l=DexInfo.secret(cur)?'???':G.seen[cur]?BUGS[cur].name:'Not seen yet';r=G.caught[cur]?`caught ${G.caught[cur]}`:G.seen[cur]?'not caught':'';}
    else if(foc[0]==='f'){const f=this.FILTERS[+foc.slice(1)];l=TYPES[f]?`${f} beats ${TYPES[f].strong.join(' and ')}`:f==='ALL'?DEX.length===100?'All one hundred':`All ${DEX.length} of them`:'The ones you still have to catch';}
    const w=Page.fit(l,24,391,236,22,INK,'left','bold');T(r,34+w,391,20,Page.PEN);
    if(Page.pages(this.g)>1){if(Page.arrow('pp',332,371,'left',{w:50,h:27}))Page.flip(this,this.g,-1,0);T(`${this.page+1} / ${Page.pages(this.g)}`,401,391,20,INK,'center');if(Page.arrow('pn',420,371,'right',{w:50,h:27}))Page.flip(this,this.g,1,0);}
    UI.footer([['a',foc[0]==='f'?'Show these':'Open'],['b','Back']]);
    if(go>=0){this.f=go;this.page=0;this.sift();}else if(act>=0)this.open(act);Page.end(this);},
});

Scenes.register('dexentry',{
  enter(a){this.list=a.list||[a.id];this.i=a.i||0;this.hop=0;this.slide=0;this.gold=goldDex();},
  go(d){const n=this.list.length;if(n<2)return;this.i=(this.i+d+n)%n;this.slide=d*14;this.hop=0;Sfx('paper');},
  update(){if(this.hop)this.hop--;if(this.slide)this.slide-=Math.sign(this.slide);if(Input.pressed('b')){Sfx('back');Scenes.pop(this.i);return;}
    const d=Page.swipe()||(Input.repeat('right')||Input.repeat('r')||Input.repeat('down')?1:Input.repeat('left')||Input.repeat('l')||Input.repeat('up')?-1:0);if(d)this.go(d);},
  draw(){const id=this.list[this.i],n=this.list.length,seen=!!G.seen[id];UI.backdrop('#7a3c3c','#703434');UI.header('BUGDEX',DexInfo.no(id));
    X.save();X.translate(this.slide*Math.abs(this.slide),0);Page.sheet(8,46,464,354);this.entry(id,seen);X.restore();
    if(UI.hit('poke',46,58,176,176,{sfx:'pop'})&&seen&&!this.hop){this.hop=36;Sfx('chirp',{r:.7+BUGS[id].base.spd/120});}
    if(n>1){if(Page.arrow('prev',2,124,'left'))this.go(-1);if(Page.arrow('next',GW-36,124,'right'))this.go(1);}
    UI.footer([...(seen?[['a','Poke it']]:[]),['b','Back']]);Page.end(this);},
  entry(id,seen){const b=BUGS[id],a=BUGART[id]||{},got=G.caught[id]||0,x=238,secret=DexInfo.secret(id);
    // the photograph
    cutRect(42,56,188,180,'#3b3040',3);cutRect(44,58,184,176,'#fff',2);if(seen)Page.view(id,48,62,176,168,206);else{X.fillStyle='#ddd0ac';X.fillRect(48,62,176,168);}
    DexInfo.pic(id,136,208,2.5,{shade:'#a89868',hop:Math.abs(Math.sin(this.hop*.262))*this.hop*.7});Page.tape(116,50,40);
    if(got){const c=this.gold[id]?Page.GOLD:'#c8372c';X.save();X.translate(194,212);X.rotate(-.2);X.strokeStyle='#fffaea';X.lineWidth=5;X.strokeRect(-32,-13,64,26);X.fillStyle='#fffaea';X.fillRect(-32,-13,64,26);X.strokeStyle=c;X.lineWidth=2;X.strokeRect(-32,-13,64,26);T(this.gold[id]?'GOLD':'CAUGHT',0,7,20,c,'center','bold');X.restore();}
    // who it is
    Page.fit(seen?b.name:'???',x,82,200,24,INK,'left','bold');if(seen&&a.latin)Page.fit(a.latin,x,105,200,20,Page.PEN);
    const row=(l,v,y)=>{const ls=wrap(textW(v,20)>144?v.replace(', on a line',',\non a line'):v,144,20).slice(0,2);T(l,x,y,20,Page.RED);ls.forEach((t,i)=>Page.fit(t,x+58,y+i*20,146,20));return ls.length;};
    if(seen){Page.type(b.type,x,114);if(b.rare)T('rare',x+72,130,20,Page.GOLD);const two=row('Size',a.size||'unmeasured',156)>1;row('Home',b.home,two?198:180);const on=(G.fish&&G.fish.got||{})[id];row('Caught',(got?String(got):'not yet')+(on&&got?` · best ${Fish.mm(on.best).replace('.0 ',' ')}`:''),two?238:224);}
    else{TW_(wrap(secret?'Nobody knows. Nobody has even asked.':'Nobody has written this page yet. That would be your job.',200,20),x,110,22);if(!secret)row(/^Grows/.test(b.home)?'Hint':'Look in',b.home,190);}
    X.fillStyle=Page.LINE;X.fillRect(24,246,432,2);if(!seen){const line=/on a line/.test(b.home);Page.item(line?'crumbrod':'bugnet',240,316,3);T(line?'Dangle a crumb and see!':'Go and find it!',240,380,22,Page.PEN,'center');return;}
    // what it beats, what beats it, and how it grows up (or how it's built, if it never changes)
    const tags=(l,ts,y)=>{T(l,24,y+15,20,Page.PEN);let q=78;for(const t of ts)q+=Page.type(t,q,y)+4;};tags('Beats',TYPES[b.type].strong,260);tags('Fears',DexInfo.weakTo(b.type),286);
    const cy=DexInfo.cycle(id);if(cy.length>1){const step=cy.length>2?98:120,x0=337-(cy.length-1)*step/2;cy.forEach((s,i)=>{const cx=x0+i*step;DexInfo.pic(s,cx,311,1);if(s===id){X.fillStyle='#e8583c';X.fillRect(cx-14,317,28,3);}if(i){Page.glyph('arrow',cx-step/2-4,284,Page.PEN,1.5);T('Lv '+BUGS[cy[i-1]].evo[0],cx-step/2+1,278,18,Page.PEN,'center');}});}
    else[['Health','hp'],['Bite','atk'],['Shell','def'],['Speed','spd']].forEach(([l,k],i)=>{const q=236+(i%2)*116,y=263+(i>>1)*26;T(l,q,y+12,20,Page.PEN);for(let p=0;p<5;p++)cutRect(q+48+p*11,y,9,12,p<Math.round(b.base[k]/24)?'#e8a030':'#ddd3bb',2);});
    for(let i=0;i<3;i++){X.fillStyle=Page.LINE;X.fillRect(24,349+i*22,432,1);}
    if(got)TW_(wrap(a.fact||`${b.type.toLowerCase()} type: ${TYPES[b.type].blurb}.`,432,20).slice(0,3),24,344,22);else T('Catch one to finish this page.',24,344,20,Page.PEN);},
});
