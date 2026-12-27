'use strict';
// ─────────────────────────────────────────────────────────────
// menu.js — the pause menu and everything it owns.
//   MenuKit     bits shared by the title, pause and save screens (icons, save cards, clouds)
//   'confirm'   push('confirm',{title,text,yes,no,danger}) → true | false
//   'saved'     push('saved',{slot})     "SAVED!" with the save's card, and the way to its save code
//   'menu'      the pause menu, opened from the world
//   'questlog'  the notebook: what to do, the odd things and the fishing log, and the story so far as a storybook
//   'travel'    the map; flies you to towns you know once the Queen has shown you the BEE LINE
// ─────────────────────────────────────────────────────────────
const MenuKit=(()=>{
  const cache={};
  // 24×24 pictures for the big tiles
  const ICONS={
    party(p){const r=ramp('#c8e4f0');p.rect(6,3,12,3,'#c0803c');p.rect(6,3,12,1,'#e8b060');p.ball(12,14,8,8,r);p.rect(5,7,14,12,r[2]);p.rect(6,7,3,13,r[4]);p.rect(17,8,2,12,r[1]);p.ball(13,15,4,3,'#c8483c');p.ball(9,16,2,2,'#33283c');p.line(13,13,13,17,'#33283c');p.set(11,14,'#33283c');p.set(15,15,'#33283c');for(const x of[10,13,16])p.line(x,18,x-1,20,'#33283c');},
    hotel(p){p.rect(4,9,16,13,'#f0dcb0');p.rect(17,9,3,13,'#d0b080');p.gpoly([[2,10],[12,1],[22,10]],'#c8544c',{from:[4,2],to:[18,12]});for(const[x,y]of[[6,12],[14,12],[6,17]]){p.rect(x,y,4,3,'#5a8ac8');p.set(x,y,'#d8f0ff');}p.rect(13,16,4,6,'#8a5030');p.set(16,19,'#f8d860');},
    bag(p){const r=ramp('#d88a3c');p.ring(12,5,4,3,r[1],2);p.ball(12,13,9,8.6,r);p.rect(4,12,16,9,r[2]);p.rect(4,12,3,9,r[3]);p.rect(17,12,3,9,r[1]);p.gpoly([[3,8],[21,8],[20,14],[4,14]],r,{from:[3,7],to:[8,18]});p.rect(10,12,4,4,'#f8e08c');p.rect(7,17,10,4,r[1]);p.rect(8,17,8,1,r[4]);},
    dex(p){const r=ramp('#d84444');p.rect(5,2,15,20,r[1]);p.rect(4,2,14,19,r[2]);p.rect(4,2,2,19,r[3]);p.rect(18,4,2,17,'#fff4dc');p.rect(7,5,9,9,'#fff4dc');p.ball(12,10,3,2.6,'#4a3850');p.set(8,9,'#4a3850');p.set(9,8,'#4a3850');p.line(12,8,12,12,'#8a7090');for(const x of[10,12,14]){p.set(x,13,'#4a3850');}p.rect(8,16,7,2,r[4]);},
    wardrobe(p){const r=ramp('#3f8ad0');p.gpoly([[8,4],[16,4],[22,8],[20,13],[17,11],[17,21],[7,21],[7,11],[4,13],[2,8]],r,{from:[5,3],to:[17,23]});p.ell(12,4,3,2,'#f8f0dc');p.rect(11,8,2,2,'#f8d860');p.rect(11,12,2,2,'#f8d860');p.rect(11,16,2,2,'#f8d860');},
    travel(p){p.gpoly([[2,5],[8,3],[8,20],[2,22]],'#e8dcae',{});p.gpoly([[8,3],[15,5],[15,22],[8,20]],'#c8e09c',{});p.gpoly([[15,5],[22,3],[22,20],[15,22]],'#a8d4e8',{});p.path([[4,17],[7,14],[10,15],[13,11],[16,11]],'#d8483c');p.poly([[17,3],[21,5],[19,11],[16,6]],'#e8483c');p.ell(18.5,6,2,2,'#e8483c');p.set(18,6,'#fff');},
    questlog(p){const r=ramp('#3f9a6c');p.rect(5,2,15,20,r[1]);p.rect(4,2,14,19,r[2]);p.rect(4,2,14,1,r[4]);p.rect(17,4,2,17,'#fff4dc');p.rect(4,20,14,1,r[1]);p.rect(7,6,8,7,'#fff4dc');p.line(8,8,13,8,'#7a6a8c');p.line(8,10,12,10,'#7a6a8c');for(const y of[4,8,12,16]){p.rect(2,y+1,4,2,'#c8d0e0');p.set(2,y+1,'#ffffff');}p.limb([[12,20],[20,10]],1.5,1.5,'#f0b030');p.poly([[10,22],[11,19],[13,21]],'#4a3850');p.rect(19,8,3,3,'#e87080');},
    save(p){const r=ramp('#8ad0e8');p.rect(7,2,11,4,'#e0a848');p.rect(7,2,11,1,'#fff0a8');p.rect(5,7,15,14,r[2]);p.rect(6,6,13,16,r[2]);p.rect(6,8,2,11,r[4]);p.rect(18,8,2,12,r[1]);p.sprite(9,10,['.##.##.','#######','#######','.#####.','..###..','...#...'],{'#':'#f05878'});p.set(10,11,'#ffd0d8');},
    options(p){const r=ramp('#98a4c0');for(let i=0;i<8;i++){const a=i*Math.PI/4;p.ball(12+Math.cos(a)*8,12+Math.sin(a)*8,2.4,2.4,r);}p.ball(12,12,7.6,7.6,r);p.ell(12,12,3,3,'#3a4258');},
    bin(p){const r=ramp('#8890a8');p.rect(5,5,14,2,r[3]);p.rect(10,3,4,2,r[2]);p.gpoly([[6,8],[18,8],[17,21],[7,21]],r,{from:[5,8],to:[18,12]});for(const x of[9,12,15])p.line(x,10,x,18,r[0]);},
    tick(p){p.path([[4,13],[9,18],[20,5]],'#48b858',4);},
  };
  const K={
    /** Cached canvas of a 24×24 icon */
    art(name){return cache[name]||(cache[name]=pxCanvas(24,24,p=>{ICONS[name](p);p.outline();}));},
    icon(name,x,y,k=1){X.drawImage(this.art(name),x,y,24*k,24*k);},
    /** 'TRUFFLE BAY' for a map id. Names may be functions of the story. */
    place(id){const n=MAPS[id]&&MAPS[id].name;return(typeof n==='function'?n():n)||'SOMEWHERE';},
    clock(sec){const m=Math.floor(sec/60),h=Math.floor(m/60);return h?h+'h '+String(m%60).padStart(2,'0')+'m':m+' min';},
    /** Largest size (down to min) at which str fits in w */
    fit(str,w,size,font='body',min=18){while(size>min&&textW(str,size,font)>w)size--;return size;},
    /** Eight small crest lights, n of them lit */
    pips(x,y,n){Object.values(CRESTS).forEach((c,i)=>{const px=x+i*16,on=i<n,col=on?c.col:'#a8a698';cutRect(px,y,13,13,on?'#2b3044':'#8a887c',4);cutRect(px+1,y+1,11,11,col,4);if(on){X.fillStyle='rgba(255,255,255,.6)';X.fillRect(px+3,y+3,3,2);}});},
    /** One save as a big button. s = Save.info() or null. o:{label,empty,disabled}. True when chosen. */
    saveCard(id,x,y,w,h,s,o={}){
      const on=UI.isFocus(id),dy=on?-1+Math.round(Math.sin(UI.t*.12)):0,by=y+dy;
      cutRect(x,y+4,w,h-1,'#161a28',5);cutRect(x,by,w,h,on?'#f8c838':'#2b3044',5);cutRect(x+3,by+3,w-6,h-6,s?PAPER:'#c4c2b4',4);
      const ix=x+88;
      if(s){
        cutRect(x+9,by+9,70,h-18,'#8cc8e8',4);cutRect(x+9,by+h-32,70,23,'#7cc060',4);
        X.save();X.beginPath();X.rect(x+11,by+7,66,h-18);X.clip();X.translate(x+44,by+h-16);X.scale(2,2);Chars.draw(X,'player',0,0,'down',on?[1,0,2,0][(UI.t>>3)%4]:0,{gear:s.gear});X.restore();
        const time=this.clock(s.time),tw=textW(time,20);T(time,x+w-14,by+27,20,'#6a6e80','right');
        const f=this.fit(s.name,w-120-tw,28,'bold');T(s.name,ix,by+29,f,INK,'left','bold');
        T(this.place(s.map),ix,by+49,18,'#5a6078');if(o.label){const lw=textW(o.label,18,'bold');cutRect(x+w-lw-26,by+35,lw+14,20,s.done?'#c89018':'#4a5a80',3);T(o.label,x+w-19,by+51,18,'#fff','right','bold');}
        const team=s.party.filter(b=>b&&BUGS[b.id]).slice(0,6);team.forEach((b,i)=>X.drawImage(BugArt.mini(b.id,'left',on?((UI.t>>4)+i)%2:0,{gold:b.gold}),ix+i*Math.min(32,(w-264)/(team.length-1||1)|0)-2,by+h-38,32,32));
        if(!team.length)T('No bugs yet',ix,by+h-14,18,'#8a887c');this.pips(x+w-142,by+h-24,s.crests);
      }else{T(o.empty||'Empty',x+w/2,by+h/2+8,24,'#6a6858','center');if(o.label)T(o.label,x+16,by+28,20,'#7a7868','left','bold');}
      if(on)UI.cursor(x-2,by+h/2);
      return UI.hit(id,x,y,w,h,o);},
    /** Flat-bottomed pixel cloud. tones: [top, upper, body, low, base] */
    cloud(w,h,seed,tones){
      const p=new Px(w,h),r=seeded(seed),m=new Uint8Array(w*h),n=Math.max(3,Math.round(w/h*2)),flat=h-2;
      // a row of round puffs sitting on a flat base: small, big, middling… A puff stands 1.7R tall, so R stays under h/1.7
      for(let i=0;i<n;i++){const u=(i+.5)/n,big=Math.sin(u*Math.PI),R=(h-3)/1.7*(.3+.7*big)*(i%2?.72+r()*.1:.92+r()*.08),cx=R+(w-1-2*R)*u,cy=flat-R*.7;
        for(let y=0;y<flat;y++)for(let x=0;x<w;x++)if((x-cx)**2+(y-cy)**2<R*R)m[y*w+x]=1;}
      for(let x=0;x<w;x++){let d=-1;for(let y=0;y<h;y++){if(!m[y*w+x]){d=-1;continue;}d++;const low=flat-y;p.set(x,y,low<2?tones[4]:low<4+((x>>1)&1)?tones[3]:d<2?tones[0]:d<5||(d<7&&(x+y)&1)?tones[1]:tones[2]);}}
      return p.canvas();},
    /** Freeze whatever is on screen as the background of the scene that is opening. Call it first thing in draw();
     *  give the scene `get modal(){return !this.shot;}` so the scene below is painted once more for the photograph. */
    freeze(scene){if(scene.shot)return;const c=scene.shot=makeCanvas(SCREEN.width,SCREEN.height);c.getContext('2d').drawImage(SCREEN,0,0);},
    photo(scene,dim){X.drawImage(scene.shot,0,0,GW,GH);X.globalAlpha=dim;X.fillStyle='#0c0e20';X.fillRect(0,0,GW,GH);X.globalAlpha=1;},
  };
  return K;
})();

(function(){

// ═════════ SCENE: CONFIRM ═════════
Scenes.register('confirm',{
  get modal(){return !this.shot;},
  enter(a){this.a=a;this.lines=wrap(a.text,370,22);UI.setFocus(a.danger?'no':'yes','confirm');Sfx('open');},
  update(){if(Input.pressed('b')){Sfx('back');Scenes.pop(false);}},
  draw(){MenuKit.freeze(this);const a=this.a,k=ease.back(this.t/12),h=128+this.lines.length*26,y=Math.round((GH-h)/2+(1-k)*40);MenuKit.photo(this,.6*Math.min(1,this.t/8));
    UI.panel(30,y,420,h,'box');H(a.title,GW/2,y+38,textW(a.title,14,'head')>380?12:14,a.danger?'#c8372c':INK,'center');Dialog.rich(this.lines,55,y+68,999,this.t);
    const by=y+h-64;if(UI.btn('no',50,by,184,46,a.no||'No',{size:24}))Scenes.pop(false);else if(UI.btn('yes',246,by,184,46,a.yes||'Yes',{size:24,color:a.danger?'#f0a8a0':'#a8e0a0'}))Scenes.pop(true);},
});

// ═════════ SCENE: SAVED ═════════
/** iPhones and iPads clear a website's saves after seven days without a visit, unless it sits on the Home Screen */
const FORGETS=(/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))&&!navigator.standalone&&!App.on;   // the app keeps them in files
Scenes.register('saved',{
  get modal(){return !this.shot;},
  enter(a){this.info=Save.info(a.slot);this.slot=a.slot;Sfx('save');UI.setFocus('ok','saved');Pack.warm();},   // the save code is one button away
  update(){if(Input.pressed('b'))Scenes.pop();},
  draw(){MenuKit.freeze(this);MenuKit.photo(this,.6*Math.min(1,this.t/8));const k=ease.back(this.t/14),y=Math.round(84+(1-k)*60),t=this.t;
    UI.panel(24,y,432,258,'box');const w=textW('SAVED!',24,'head');H('SAVED!',GW/2+18,y+52,24,'#2f8a48','center');MenuKit.icon('tick',GW/2-w/2-28,y+20,1.6*Math.min(1,k));
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=ease.out(t/40)*150;if(t<40){X.globalAlpha=1-t/40;X.fillStyle=['#f8d048','#f06080','#70d0f8','#90e060'][i%4];X.fillRect(Math.round(GW/2+Math.cos(a)*r)-3,Math.round(y+44+Math.sin(a)*r*.6)-3,6,6);X.globalAlpha=1;}}
    MenuKit.saveCard('card',40,y+72,400,96,this.info,{label:'SLOT '+(this.slot+1),nofocus:true});
    if(FORGETS){UI.panel(24,y+266,432,62,'dark');const l="Your browser can delete a game you don't open for a week.";T(l,GW/2,y+291,MenuKit.fit(l,408,20),'#f8f6e8','center');T('A new save code in your notes brings it back.',GW/2,y+314,20,'#f8d048','center');}
    if(App.on){const l=wrap(Cloud.where(this.slot),408,20);UI.panel(24,y+266,432,20+l.length*22,'dark');l.forEach((s,i)=>T(s,GW/2,y+293+i*22,20,'#f8f6e8','center'));}
    if(UI.btn('code',44,y+188,216,46,'Get a save code',{size:24,color:'#a8d0f0'}))Scenes.push('savecode',{n:this.slot});else if(UI.btn('ok',276,y+188,160,46,'Great',{size:24,color:'#a8e0a0'}))Scenes.pop();},
});

// ═════════ SCENE: MENU ═════════
const TILES=[
  ['party','BUGS','#f4c8a8',()=>G.party.length+' of '+PARTY_MAX],['hotel','HOTEL','#e4c8ec',()=>G.box.length+(G.box.length===1?' guest':' guests')],['bag','BAG','#f4dc98',()=>{const n=Object.values(G.bag).reduce((a,b)=>a+b,0);return n.toLocaleString('en')+(n===1?' thing':' things');}],
  ['dex','BUGDEX','#f4b0a8',()=>DEX.filter(id=>G.caught[id]).length+' of '+DEX.length],['wardrobe','WARDROBE','#a8d8f4',()=>(GEAR.hat[G.gear.hat]||{}).perk?'Lucky hat!':'Get changed'],['travel','MAP','#b8e4a0',()=>flag('noTravel')?'No flights':flag('fastTravel')?'Bee Line':'Where am I?'],
  ['questlog','NOTEBOOK','#f8e4b4',()=>'Chapter '+chapterNow()],['save','SAVE','#b4d0f8',()=>currentSlot===null?'Pick a slot':'Slot '+(currentSlot+1)],['options','OPTIONS','#d4d8e4',()=>'Your way'],
];
const money=n=>n.toLocaleString('en-US')+' coins';
const objective=()=>{const q=QUESTS[G.quest];return q?plain(typeof q.text==='function'?q.text():q.text):G.flags.gameDone?'Go wherever you like. You have earned it.':'See what happens next.';};
Scenes.register('menu',{
  get modal(){return !this.shot;},
  enter(){dexSync();this.busy=false;UI.setFocus(UI.focus.menu||'party','menu');},
  update(){if(this.busy)return;if(Input.pressed('b')||Input.pressed('start')){Sfx('back');Scenes.pop();}},
  async choose(id,args={}){
    if(id==='save')return this.save();if(id==='quit')return this.quit();
    this.busy=true;await Scenes.push(id,args);this.busy=false;},
  async save(){this.busy=true;let n=currentSlot;if(n===null)n=await Scenes.push('slots',{mode:'save'});
    else if(Save.outdated(n)&&!await Scenes.push('confirm',{title:'SAVE OVER IT?',text:'This adventure went on in *another tab*, and that save is newer. Saving here replaces it.',yes:'Replace it',no:'Keep it',danger:true}))n=null;
    if(n!==null&&Save.write(n,true)&&(!App.on||await App.stored()))await Scenes.push('saved',{slot:n});this.busy=false;},   // in the app: once the file is really there
  async quit(){this.busy=true;
    if(await Scenes.push('confirm',{title:'BACK TO THE TITLE?',text:'Your adventure will be saved first.',yes:'Save and quit',no:'Keep playing'})&&
      ((Save.write()&&(!App.on||await App.stored()))||await Scenes.push('confirm',{title:'COULD NOT SAVE',text:'If you leave now, everything since your last save is lost.',yes:'Leave anyway',no:'Stay',danger:true}))){await Fx.to(1,18);Scenes.reset('title',{menu:true});Fx.to(0,18);return;}
    this.busy=false;},
  draw(){
    MenuKit.freeze(this);const k=ease.out(this.t/11);
    // the world slides up out of the way
    if(k<1){X.drawImage(this.shot,0,0,GW,GH);X.beginPath();X.rect(0,Math.round(GH*(1-k)),GW,GH);X.clip();X.translate(0,Math.round(40*(1-k)));}
    UI.backdrop();const info=money(G.money)+'   '+MenuKit.clock(G.stats.time);let name=MenuKit.place(G.map);const room=GW-40-textW(info,20),sz=name.length*14>room?12:14;while(name.length*sz>room)name=name.slice(0,-2)+'…';
    UI.header('',info);H(name,14,26,sz,'#fff');
    // objective
    const on=UI.isFocus('goal'),lines=wrap(Opts.guide==='off'&&!G.flags.gameDone?ASK_AROUND:objective(),382,22);if(lines.length>2)lines.splice(1,9,lines[1].replace(/ ?\S*$/,'…'));cutRect(12,49,456,52,'#161a28',5);cutRect(12,46,456,52,on?'#f8c838':'#12141f',5);cutRect(14,48,452,48,'#34466c',4);cutRect(20,54,36,36,'#f8d048',5);X.fillStyle='#7a4a08';X.fillRect(35,60,6,15);X.fillRect(35,79,6,6);
    lines.forEach((l,i)=>T(l,68,(lines.length>1?68:79)+i*21,22,'#fff'));if(UI.hit('goal',12,46,456,52))this.choose(flag('gameDone')&&flag('po_on')?'po_list':'questlog');
    TILES.forEach(([id,label,color,sub],i)=>{const x=12+(i%3)*154,y=108+(i/3|0)*76,f=UI.isFocus(id),dy=f?-1+Math.round(Math.sin(UI.t*.12)):0;
      cutRect(x,y+4,148,67,'#161a28',5);cutRect(x,y+dy,148,68,f?'#f8c838':'#2b3044',5);cutRect(x+2,y+2+dy,144,64,color,4);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(x+6,y+4+dy,136,3);
      const hop=f?-Math.abs(Math.round(Math.sin(UI.t*.12)*3)):0;
      if(id==='party'&&G.party.length){const b=G.party[0];X.drawImage(BugArt.mini(b.id,'left',f?(UI.t>>4)&1:0,{gold:b.gold}),x+8,y+10+dy+hop,48,48);}else MenuKit.icon(id,x+8,y+10+dy+hop,2);
      T(label,x+60,y+31+dy,MenuKit.fit(label,84,22,'bold'),INK,'left','bold');const s=sub();T(s,x+60,y+52+dy,18,'#5a5a68');if(id==='questlog'&&(Notebook.fresh('odd')||Notebook.fresh('fish')))this.badge(x+148,y-3+dy);
      if(f)UI.cursor(x-1,y+34+dy);if(UI.hit(id,x,y,148,68))this.choose(id);});
    // crests
    const lit=UI.isFocus('crests'),last=Math.max(0,Object.keys(CRESTS).indexOf(G.crests[G.crests.length-1]));let look=UI.hit('crests',12,340,304,58)?last:null;
    cutRect(12,340,304,58,lit?'#f8c838':'#12141f',5);cutRect(14,342,300,54,'#23283a',4);Object.keys(CRESTS).forEach((c,i)=>{const x=20+i*36.5|0;cutRect(x,352,34,34,'#161a28',5);if(hasCrest(c)){X.drawImage(CrestArt.get(c),x+1,353+(lit?-1+Math.round(Math.sin(UI.t*.12)):0));}else cutRect(x+12,364,10,10,'#343b54',3);if(UI.hit('crest'+i,x-1,340,37,58,{nofocus:true}))look=i;});
    if(lit)UI.cursor(11,369);if(look!==null)this.choose('crests',{i:look});
    if(UI.btn('quit',326,346,142,46,'Quit to title',{size:20,color:'#d8d4c8'}))this.choose('quit');
    UI.footer([['a','Choose'],['b','Back to the game']]);
  },
  /** NEW, on the corner of a tile that ends at x */
  badge(x,y){const w=40;cutRect(x-w+4,y,w,21,'#2b3044',4);cutRect(x-w+6,y+2,w-4,17,'#d8402c',3);T('NEW',x-w/2+4,y+16,18,'#fff','center','bold');},
});

// ═════════ SCENE: QUESTLOG ═════════
// The story so far, one page a chapter. A page appears once its chapter is over (flag cN_done).
const STORY=[
  {title:'THE MIX-UP',crest:'moss',bugs:['firefly','monarch','stag'],text:"You slept for ten years and woke up in the Entomology Department, of all places. They gave you somebody else's bug. Your house is a museum about your nap. Then the Quiet came to Mossy Woods, and you sent it packing."},
  {title:'WEEDS',crest:'ripple',bugs:['strider','waterbug','whirligig'],text:'A man in a paper crown had chained up the boardwalk. You raced water striders for his royal permission, found another card that says SORRY WE MISSED YOU, and learned that being king is mostly lonely.'},
  {title:'SOMETHING IN THE MUSHROOMS',crest:'spore',bugs:['slug','pillbug','fungus'],text:'A village inside mushrooms, where everybody dreams of the same circle of light. A pig with excellent manners dug up a truffle. Jesse handed you a pillbug and would not say why.'},
  {title:'HIGH, HIGH, HIGH',crest:'cloud',bugs:['tentcat','cicada','elephant'],text:'You ate the truffle and climbed to a country in the treetops, where you played a show with Old Seventeen, the best napper in the world. For one second, in the last chorus, you heard everything hum.'},
  {title:'LONG LIVE THE QUEEN',crest:'honey',bugs:['honeybee','hornet','honeybee'],text:'Five bees were missing and you found them all, even the dramatic one. The Queen told you an old story about a parcel and a bargain. You ate Mad Honey. Something with very large eyes came down to say hello.'},
  {title:'SORRY WE MISSED YOU',bugs:['radiocockroach','cyberant','fruitfly'],text:'They were not gods. They were couriers, 419 million years late, and they need a signature from whoever is in charge of Earth. You filled in the form. The ship was so surprised that it fell out of the sky.'},
  {title:'DUST',crest:'dune',bugs:['scorpion','antlion','velvetant'],text:'A camel fixed your arm. You dug a spaceship out of the sand, piece by piece, argued with an Old Antlion about the last one, and drove into the sunset with a very happy scientist.'},
  {title:'MUSHI CITY',crest:'neon',bugs:['cockroach','rhino','jumper'],text:'A great big city without one butterfly in it. You found the crew hiding in plain sight, beat El Rey in the Bug Dome, and came back to a missing door. They took the core. They took the pillbug, too.'},
  {title:'FORTY WINKS',bugs:['bedbug','dragonfly','centipede'],text:'You tiptoed up SWATCO Tower and opened every jar on the way. At the top was a woman who had not slept for ten years. A very small friend hummed her to sleep, and you flew home on a dragonfly.'},
  {title:'SMALL',crest:'colony',bugs:['leafcutter','scarab','armyant'],text:'One nibble of mushroom and the village green was a jungle. You passed an exam in dung, held a bridge against an army, and the Ant Queen gave you the last of the eight crests.'},
  {title:'THE HEART',bugs:['glowworm','pillbug','velvetworm'],text:'You went down to the heart of everything, and she knew you at once. You saw that night again, all of it. Jesse came to say sorry. And the pillbug has a name. His name is King.'},
  {title:'DELIVERY DAY',bugs:['cometfly','tardigrade','stamptick'],text:'You touched the blue thing. You flew to the Moon, took a ticket, and found your parcel among everything that was ever lost. The doctor took off his glasses. Then the lights went out.'},
  {title:'WAKE UP',bugs:['quietmite','pillbug','nullmoth'],text:'Everything was tidy and nobody hummed. They asked you, very kindly, to stay. Something small went walking along the bottom of the credits, and would not hear of it.'},
  {title:'KING OF THE BUGS',bugs:['bee','king','monarch'],text:'The Courts of all the bugs stood up, one by one, for a crustacean in a bottlecap. The parcel was signed for. The whole world came back in color. Long live the King.'},
];
const chapterNow=()=>clamp(flag('chapter')||1,1,STORY.length);
const isDone=n=>!!(flag('c'+n+'_done')||flag('gameDone'));
/** With the guide off the menu keeps the goal to itself, until you ask for it in the notebook. */
const ASK_AROUND='Talk to people. Somebody will know what to do.';
/** One friendly line about where to go for the current objective */
function whereTo(){const q=QUESTS[G.quest];if(!q)return '';if(q.hint)return typeof q.hint==='function'?q.hint():q.hint;
  const map=typeof q.map==='function'?q.map():q.map;if(!map||!MAPS[map])return '';const arrow=Opts.help&&Opts.arrows?' Follow the yellow arrow.':'';if(map===G.map)return "It's right here."+arrow;
  const g=World.guideTarget(),next=g&&g.exit&&g.exit.to,there=MenuKit.place(map);return next&&next!==map?`That's in ${there}. Head for ${MenuKit.place(next)} first.`.replace('..','.'):`That's in ${there}.`.replace('..','.')+arrow;}
Scenes.register('questlog',{
  enter(){const now=chapterNow();this.page=null;this.hide=Opts.guide==='off'&&!G.flags.gameDone;this.rows=[];for(let n=now;n>=1;n--)this.rows.push(n);delete UI._lists.story;
    this.books=[foundAll().length&&['odd','Odd things',foundAll().length,'#cfe0c4','notebook'],Fish.has()&&['fish','Fishing log',Fish.kinds()||'','#c4dfe8','fishlog'],flag('gameDone')&&flag('po_on')&&['king',"King's list",'','#f8ecc8','po_list']].filter(Boolean);
    const f=this.books.find(b=>Notebook.fresh(b[0]));UI.setFocus(this.hide?'tell':f?f[0]:'story:0','questlog');},
  /** Chapters that can be opened, oldest first */
  get told(){return this.rows.filter(isDone).reverse();},
  update(){const L=this.told;
    if(this.page!==null){const i=L.indexOf(this.page);if(Input.pressed('b')||Input.pressed('a')){Sfx('close');Input.eat('a');this.page=null;}else for(const[d,b]of[[-1,'left'],[1,'right']])if(Input.repeat(b)&&L[i+d])this.turn(L[i+d]);return;}
    if(Input.pressed('b')){Sfx('back');Scenes.pop();}},
  turn(n){this.page=n;this.pt=this.t;Sfx('paper');},
  draw(){
    if(this.page!==null)return this.drawPage(this.page);
    UI.backdrop('#5a4630','#523f2b');UI.header('NOTEBOOK');
    let sz=28,ls;while((ls=wrap(this.hide?ASK_AROUND:objective(),400,sz)).length>2&&sz>20)sz--;const low=(ls.length-1)*28,foot=this.hide?8:0;UI.panel(12,48,456,120+low+foot,'box');T('What to do',34,82,20,'#c8372c','left','bold');ls.forEach((l,i)=>T(l,34,110+i*28,sz,INK));
    if(this.hide){if(UI.btn('tell',34,120+low,270,42,"I'm stuck. Tell me the goal.",{size:20,color:'#f8e0a0',sfx:'paper'})){this.hide=false;UI.setFocus('story:0','questlog');}}
    else wrap(whereTo(),410,20).slice(0,2).forEach((l,i)=>T(l,34,136+low+i*20,20,'#5a6078'));
    // the other pages: odd things, fishing, and the King's list once there is one
    let y=178+low+foot;const B=this.books,w=(456-(B.length-1)*8)/Math.max(1,B.length)|0;let open=null;
    B.forEach(([id,label,n,c,scene],i)=>{const x=12+i*(w+8),f=UI.isFocus(id);cutRect(x,y+3,w,45,'#161a28',4);cutRect(x,y,w,46,f?'#f8c838':'#2b2018',4);cutRect(x+2,y+2,w-4,42,c,3);cutRect(x+8,y+8,30,30,'#3b4a4c',3);
      if(id==='odd')T('?',x+23,y+31,22,'#fff','center','bold');else if(id==='fish')Page.item('crumbrod',x+23,y+23,1);else T('!',x+23,y+31,22,'#fff','center','bold');
      const nw=n===''?0:textW(String(n),20,'bold')+8;T(label,x+46,y+30,MenuKit.fit(label,w-58-nw,24),INK);if(nw)T(String(n),x+w-10,y+30,20,'#4a5a58','right','bold');if(Notebook.fresh(id))Scenes.defs.menu.badge(x+w,y-7);if(f)UI.cursor(x-1,y+23);if(UI.hit(id,x,y,w,46,{sfx:'open'}))open=scene;});
    if(open){Scenes.push(open);return;}
    if(B.length)y+=56;T('The story so far',16,y+18,22,'#f8e8c8','left','bold');y+=28;
    const i=UI.list('story',18,y,432,398-y,this.rows.length,(i,x,y,w,h,f)=>{const n=this.rows[i],s=STORY[n-1],d=isDone(n);cutRect(x,y,w,h,f?'#f8c838':'#2b2018',4);cutRect(x+2,y+2,w-4,h-4,d?'#f4e4bc':'#d8c8a0',3);
      cutRect(x+8,y+7,30,h-14,d?'#b8583c':'#8a7a5c',3);T(n,x+23,y+29,22,'#fff','center','bold');T(s.title,x+48,y+29,MenuKit.fit(s.title,w-190,24),INK);if(d&&s.crest)X.drawImage(CrestArt.get(s.crest),x+w-120,y+5);T(d?'Read':'Now',x+w-14,y+28,20,d?'#8a5a28':'#c8372c','right','bold');if(f)UI.cursor(x-1,y+h/2);},{rowH:42,gap:5});
    if(i>=0){if(isDone(this.rows[i]))this.turn(this.rows[i]);else UI.toast("You're still in the middle of that one.");}
    const f=UI.focus.questlog||'',can=B.some(b=>b[0]===f)?'Open':f==='tell'?'Tell me':f.startsWith('story:')&&isDone(this.rows[UI.sel('story')])?'Read':'';UI.footer([...(can?[['a',can]]:[]),['b','Back']]);},
  drawPage(n){const s=STORY[n-1],L=this.told,i=L.indexOf(n),k=ease.out((this.t-this.pt)/12),off=Math.round((1-k)*24);
    UI.backdrop('#5a4630','#523f2b');X.globalAlpha=.35;cutRect(24,28,440,378,'#000',6);X.globalAlpha=1;cutRect(18,16,444,384,'#6a3a24',7);cutRect(24,20,432,374,'#e0c890',5);cutRect(28,20,424,370,'#f8ecc8',5);
    X.globalAlpha=k;H('CHAPTER '+n,GW/2,54,12,'#a8623c','center');H(s.title,GW/2,80,textW(s.title,16,'head')>390?12:16,'#4a2c20','center');
    // the picture: three bugs on a little stage
    cutRect(56,94,368,104,'#4a2c20',4);cutRect(59,97,362,98,['#a8dcf0','#f8d0a0','#c8b8f0','#f8c8dc'][n%4],3);cutRect(59,160,362,35,['#88c868','#d8a860','#8a78b8','#b0d078'][n%4],3);
    s.bugs.forEach((b,j)=>{const x=GW/2-32+(j-1)*112,y=112+(j===1?14:6);X.globalAlpha=k*.25;X.fillStyle='#202040';X.beginPath();X.ellipse(x+32,y+61,24,5,0,0,7);X.fill();X.globalAlpha=k;X.drawImage(BugArt.get(b,{frame:((this.t>>4)+j)&1,flip:j===0}),x,y+2);});
    if(s.crest)X.drawImage(CrestArt.get(s.crest),GW/2-16,184);
    TW_(wrap(s.text,376,22),52,238+off,25,22,'#3c2a20');X.globalAlpha=1;
    if(L[i-1]&&UI.btn('prev',34,352,92,40,'Earlier',{nofocus:true}))this.turn(L[i-1]);if(L[i+1]&&UI.btn('next',354,352,92,40,'Later',{nofocus:true}))this.turn(L[i+1]);
    UI.footer([['b','Close the book']]);},
});

// ═════════ SCENE: TRAVEL ═════════
// Region map, 240×164 picture pixels at 2×. at = pin, r = how much cloud hides it until you have been there.
const PLACES={
  mosswick:{at:[88,88],r:0,text:'Home. There is a museum about you.'},mossywoods:{at:[86,56],r:15,text:'Trees, and Margo laughing somewhere.'},
  murkypond:{at:[124,66],r:14,text:'Weeds. Ripples. A king, he says.'},lilyport:{at:[128,98],r:14,text:'A town on stilts. Mind the gaps.'},
  hollow:{at:[134,38],r:14,text:'Where they found you.'},sporeham:{at:[108,28],r:13,text:'Everybody lives in a mushroom.'},
  high:{at:[42,22],r:0,sky:true,text:'Up past the top of the last tree.'},hivemeadow:{at:[44,78],r:20,text:'Flowers, and somebody humming.'},safaripark:{at:[58,94],r:0,text:'One park, one jar, one very proud duck.'},hive:{at:[24,62],r:0,text:"The Queen's front door."},
  wreckage:{at:[176,100],r:17,text:'Sand, and quite a lot of spaceship.'},joadsrest:{at:[198,122],r:16,text:'Lanterns, soup, one excellent camel.'},antlionpit:{at:[166,126],r:13,text:'Do not lean over.'},
  mushicity:{at:[206,62],r:20,text:'Nine million people and a neon beetle.'},swatlobby:{at:[222,44],r:0,text:'A quieter tomorrow. Shh.'},
  undergrass:{at:[66,108],r:0,text:'The village green, from ankle height.'},formica:{at:[84,124],r:15,text:'Population: eleven million. One of them says hi.'},underroot:{at:[112,130],r:14,text:'Down, and down, and glowing.'},
  moon:{at:[208,16],r:0,sky:true,text:'It is quiet up here. The good kind.'},ship:{at:[160,16],r:0,sky:true,text:'Do not touch the blue thing.'},
};
const been=id=>!!G.visited[id];
let chart=null;                     // the painted map (kept; the clouds and sky places are drawn on top)
function paintMap(){
  const W=240,H=164,p=new Px(W,H),r=seeded(14);
  // land: overlapping blobs with a wobbly coast; each pixel takes the ground of the nearest region
  const BLOBS=[[84,86,54,40],[44,76,34,28],[120,50,42,32],[126,98,38,34],[176,108,48,32],[204,64,30,30],[92,120,38,24],[160,74,40,26]];
  const GROUNDS=[[88,88,'grass'],[86,56,'wood'],[124,66,'wood'],[128,98,'grass'],[134,38,'spore'],[108,28,'spore'],[44,78,'flower'],[24,62,'flower'],[176,100,'sand'],[198,122,'sand'],[166,126,'sand'],[206,62,'city'],[84,124,'grass'],[156,62,'grass']];
  const TONE={grass:['#a4dc70','#80c858'],wood:['#6cb860','#52a052'],spore:['#a88cc8','#8c70b4'],flower:['#d0e074','#b0cc5c'],sand:['#f4d890','#e4c078'],city:['#c0c8d8','#a4aec4']};
  const height=(x,y)=>{let b=-9;for(const[cx,cy,rx,ry]of BLOBS)b=Math.max(b,1-Math.hypot((x-cx)/rx,(y-cy)/ry));return b*20+(vnoise(x/9,y/9,3)-.5)*7+(vnoise(x/4,y/4,8)-.5)*2.5;};
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const h=height(x,y);
    if(h<0){const up=height(x,y-3);p.set(x,y,up>=0?(height(x,y-2)>=0?'#8a6248':'#a87c58'):h>-2.4?'#a8ecf4':h>-5||(h>-6.5&&(x+y)&1)?'#64c0ec':'#46a0dc');continue;}
    let best=1e9,g='grass';for(const[cx,cy,k]of GROUNDS){const d=Math.hypot(x-cx,y-cy)+(vnoise(x/7,y/7,21)-.5)*16;if(d<best){best=d;g=k;}}
    p.set(x,y,h<1.6?'#fbeab4':TONE[g][vnoise(x/11,y/8,5)>.5?0:1]);}
  for(let i=0;i<34;i++){const x=r()*W|0,y=r()*H|0;if(height(x,y)<-9&&height(x+8,y)<-9){p.line(x,y,x+3,y,'#8cd4f4');p.line(x+4,y+1,x+6,y+1,'#8cd4f4');}}
  // ponds and roads
  p.ell(124,72,11,6,'#3c8cc8');p.ell(124,72,10,5,'#5cb4e4');p.ell(136,110,15,7,'#3c8cc8');p.ell(136,110,14,6,'#5cb4e4');p.line(118,71,122,71,'#b8e8fc');p.line(130,110,136,110,'#b8e8fc');
  const road=(...q)=>p.path(q,'#f4e4b8',2);road([44,82],[66,86],[88,90],[92,74],[88,60],[104,58],[114,62]);road([124,64],[128,48],[132,42],[120,32],[110,30]);road([126,80],[126,96]);road([176,102],[192,100],[204,84],[206,70]);road([178,104],[196,120]);
  // things standing on it, back to front
  const q=new Px(W,H),list=[],put=(y,fn)=>list.push([y,fn]);
  const trunk=(x,y,s,c)=>put(y,()=>{q.rect(x,y-2,1,3,'#6a4630');q.ball(x,y-s*1.2,s,s*1.1,c);});
  const house=(x,y,c)=>put(y,()=>{q.rect(x-4,y-5,9,6,'#f8ecd0');q.rect(x+3,y-5,2,6,'#d8c4a0');q.gpoly([[x-6,y-5],[x,y-11],[x+7,y-5]],c);q.rect(x-1,y-2,2,3,'#7a4a30');q.set(x+2,y-3,'#58a0d8');});
  const cap=(x,y,s,c)=>put(y,()=>{q.limb([[x,y],[x,y-s]],s*.28,s*.2,'#f0e4d4');q.ball(x,y-s*1.15,s*.85,s*.55,c);q.rect(x-s*.9,y-s*.95,s*1.8,1,mixHex(c,'#201838',.4));q.set(x-s*.3,y-s*1.4,'#fff');q.set(x+s*.35,y-s*1.25,'#fff');q.set(x,y-s*1.2,'#fff');});
  for(const[x,y]of[[66,50],[74,46],[80,52],[94,46],[100,52],[70,58],[78,64],[98,64],[106,48],[64,64],[110,72],[140,62],[138,76],[108,78],[152,84],[148,58],[160,64],[168,76],[156,72],[104,104],[100,112],[150,100]])trunk(x,y,3.6+r()*1.6,r()>.4?'#3c9450':'#58ac50');
  for(const[x,y]of[[116,40],[124,30],[142,34],[146,44],[126,46],[96,34],[140,26]])cap(x,y,5+r()*4,pick2(r,['#d85c78','#8a5cc0','#4a90b8']));
  cap(104,32,10,'#c84c60');cap(113,34,8,'#e09040');
  house(82,88,'#d85040');house(95,90,'#4878c8');house(88,98,'#e0a040');house(76,97,'#58a858');house(122,98,'#48a8a0');house(134,100,'#d87850');for(const x of[118,125,131,138])q.line(x,99,x,103,'#6a4a34');
  for(let i=0;i<34;i++){const x=22+r()*46,y=62+r()*34;if(height(x,y)>3)flowerDot(q,x|0,y|0,['#f87090','#fff','#f8a838','#b088f0'][i%4]);}
  put(66,()=>{q.limb([[24,68],[24,52]],2.4,1.6,'#8a5c38');q.ball(24,48,11,8,'#5cac50');q.ball(27,57,4,5,'#f0b030');q.line(24,56,30,56,'#c07818');q.line(24,59,30,59,'#c07818');q.set(27,60,'#5a3010');});
  // the ship, nose down in the sand
  put(102,()=>{q.ball(178,98,9,4,'#a8b4c8',{rot:-.4});q.ball(181,94,4,3.4,'#70e0d0');q.limb([[168,88],[164,82],[168,77]],1.6,3,'#8890a0');q.ell(174,103,8,1.4,'#c89c58');});
  put(124,()=>{for(const[x,c]of[[190,'#c85048'],[202,'#4a80b8'],[197,'#e0a040']]){q.gpoly([[x-6,124],[x,115],[x+6,124]],c);q.rect(x-1,120,2,4,'#4a3028');}q.limb([[210,124],[209,113]],1.2,1,'#a8783c');for(const s of[-1,1]){q.curve(209,113,209+s*3,109,209+s*6,113,'#48a048',2);}q.ell(198,128,7,2,'#58b8e0');});
  put(128,()=>{q.ell(166,125,9,5,'#c8985c');q.ell(166,126,6,3,'#9a6c3c');q.ell(166,127,3,1.4,'#4a2c20');});for(const[x,y]of[[186,88],[158,112],[184,134]])put(y,()=>{q.limb([[x,y],[x,y-7]],1.4,1.2,'#58a058');q.limb([[x,y-3],[x+3,y-4],[x+3,y-6]],1,.8,'#58a058');});
  // the city
  for(const[x,y,w,h,c]of[[194,58,7,20,'#5868a0'],[203,56,8,30,'#6a5aa8'],[213,58,7,22,'#4a78a8'],[222,58,9,38,'#3c4260'],[198,68,8,15,'#7a88b8'],[209,70,9,19,'#8a6ab0'],[219,70,7,13,'#5a80b0']])put(y,()=>{q.rect(x-(w>>1),y-h,w,h,c);q.rect(x-(w>>1),y-h,2,h,mixHex(c,'#ffffff',.3));q.rect(x+(w>>1)-1,y-h,1,h,mixHex(c,'#101030',.4));for(let j=3;j<h-2;j+=3)for(let i=3;i<w-1;i+=2)if(hash2(x+i,j,4)>.35)q.set(x-(w>>1)+i,y-h+j,hash2(x+i,j,9)>.7?'#ff80c0':'#ffe890');});
  // an ant hill and a hole that glows
  put(126,()=>{q.ball(84,124,8,5,'#b88050');q.ball(84,120,4,3,'#c89060');q.ell(84,119,1.4,1,'#3a2018');for(let i=0;i<7;i++)q.set(70+i*3,128+(i&1),'#3a2018');});
  put(134,()=>{q.ell(112,131,7,3.4,'#4a3860');q.ell(112,132,5,2.2,'#50e0c8');q.ell(112,132,2.6,1,'#e0fff4');cap2(q,104,132);cap2(q,121,133);});
  put(112,()=>{for(let i=0;i<9;i++)q.line(59+i*2,112,58+i*2+(i%3),104-(i%4),'#3c9450');});
  list.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());q.outline('auto',{k:.4});p.stamp(q,0,0);
  const sky=new Px(60,40);sky.limb([[30,40],[29,26]],2,2.4,'#8a5c38');sky.ball(30,22,20,7,'#fff4fa',{amb:.25});sky.ball(18,20,9,6,'#ffe4f0');sky.ball(42,20,9,6,'#ffe4f0');sky.ball(30,12,10,8,'#78c868');sky.ball(24,15,6,5,'#8cd878');sky.ball(37,15,6,5,'#8cd878');sky.set(26,10,'#f87090');sky.set(33,8,'#f8d048');sky.outline('auto',{k:.45});
  const moon=new Px(30,30);moon.ball(15,15,12,12,'#f0ecd0');for(const[x,y,a]of[[10,10,3],[19,14,2.4],[13,20,2]])moon.ell(x,y,a,a*.8,'#cfc8a8');moon.rect(17,20,6,3,'#5880c0');moon.rect(18,19,4,1,'#f8d048');moon.outline('auto',{k:.4});
  const tone=['#ffffff','#f4f8ff','#e0e8f8','#c4d0ea','#a8b6da'];
  return{land:p.canvas(),high:sky.canvas(),moon:moon.canvas(),clouds:[[46,20,2],[36,16,5],[54,22,9]].map(([w,h,s])=>MenuKit.cloud(w,h,s,tone))};
}
const pick2=(r,a)=>a[Math.floor(r()*a.length)];
const flowerDot=(p,x,y,c)=>{p.set(x,y,c);p.set(x-1,y,c);p.set(x+1,y,c);p.set(x,y-1,c);p.set(x,y+1,c);p.set(x,y,'#fff4a0');};
const cap2=(p,x,y)=>{p.rect(x,y-3,1,4,'#e8dcf0');p.ball(x,y-4,3,2,'#58b8d0');};

/** Which place on the chart a map belongs to: itself, or the nearest one through its doors */
function nearestPlace(id){if(PLACES[id])return id;let best=null,n=99;for(const p in PLACES){if(!MAPS[p])continue;const r=routeMaps(id,p,true);if(r&&r.length<n){n=r.length;best=p;}}return best;}
Scenes.register('travel',{
  enter(){chart=chart||paintMap();this.here=nearestPlace(G.map);this.fly=null;
    this.stops=Object.keys(PLACES).filter(id=>MAPS[id]&&MAPS[id].fastTravel&&been(id));
    this.why=flag('noTravel')?'No Bee Line from here. Finish this first.':flag('fastTravel')?'':'You can\'t fly yet. For now, you walk.';
    this.sel=this.stops.includes(this.here)?this.here:this.stops[0]||null;if(this.sel)UI.setFocus('pin_'+this.sel,'travel');},
  update(){
    if(this.fly){if(++this.fly.t>=64)this.land();return;}
    if(Input.pressed('b')){Sfx('back');Scenes.pop();}},
  go(id){if(this.why){Sfx('deny');UI.toast(this.why);return;}if(id===this.here&&G.map===id){Sfx('deny');UI.toast("You're already here.");return;}
    Sfx('roll');const a=PLACES[this.here]?PLACES[this.here].at:[120,164];this.fly={id,t:0,a,b:PLACES[id].at};},
  /** Close every menu and arrive */
  land(){const id=this.fly.id,[x,y]=arrival(id,MAPS[id].fastTravel);while(Scenes.top&&!Scenes.is('world'))Scenes.pop();Script.run(s=>s.warp(id,x,y,'down','fade'));},
  draw(){
    const t=this.t,oy=40;X.fillStyle='#46a0dc';X.fillRect(0,0,GW,GH);X.save();X.translate(0,oy);X.scale(2,2);X.drawImage(chart.land,0,0);
    // high places float over the sea and only exist once you've been
    if(been('high')){X.globalAlpha=.2;X.fillStyle='#104060';X.beginPath();X.ellipse(44,54,18,4,0,0,7);X.fill();X.globalAlpha=1;X.drawImage(chart.high,12,Math.round(2+Math.sin(t*.03)*1.5));}
    if(been('moon'))X.drawImage(chart.moon,193,Math.round(3+Math.sin(t*.02)));
    if(been('swatlobby')&&(t>>5)&1){X.fillStyle='#ff5060';X.fillRect(221,18,2,2);}
    // clouds hide what you haven't seen
    for(const id in PLACES){const p=PLACES[id];if(!p.r||been(id))continue;for(let i=0;i<3;i++){const im=chart.clouds[(i+p.at[0])%3],a=i*2.1+p.at[1],x=p.at[0]+Math.cos(a)*p.r*.7+Math.sin(t*.008+i+p.at[0])*2,y=p.at[1]-3+Math.sin(a)*p.r*.55;X.drawImage(im,Math.round((x-im.width/2)*2)/2,Math.round(y-im.height/2));}}
    X.restore();
    UI.header(flag('fastTravel')?'THE BEE LINE':'MAP');
    // pins
    const P=(id)=>[PLACES[id].at[0]*2,PLACES[id].at[1]*2+oy];
    for(const id of this.stops){const[x,y]=P(id),on=this.sel===id,b=on?Math.round(Math.abs(Math.sin(t*.1))*-6):0;X.globalAlpha=.3;X.fillStyle='#102040';X.beginPath();X.ellipse(x,y+1,on?9:7,3,0,0,7);X.fill();X.globalAlpha=1;
      const c=this.why?'#a8a8b8':on?'#f8c838':'#e8483c',k=on?1.25:1;X.fillStyle='#1c2030';X.beginPath();X.arc(x,y-20*k+b,11*k,0,7);X.moveTo(x-8*k,y-14*k+b);X.lineTo(x,y+b);X.lineTo(x+8*k,y-14*k+b);X.fill();X.fillStyle=c;X.beginPath();X.arc(x,y-20*k+b,8.5*k,0,7);X.moveTo(x-6*k,y-14*k+b);X.lineTo(x,y-4+b);X.lineTo(x+6*k,y-14*k+b);X.fill();X.fillStyle='#fff';X.beginPath();X.arc(x,y-20*k+b,3.6*k,0,7);X.fill();
      if(!this.fly&&UI.hit('pin_'+id,x-24,y-38,48,46,{sfx:'tick'})){if(this.sel===id)this.go(id);else this.sel=id;}}
    const f=String(UI.focus.travel||'');if(!this.fly&&f.startsWith('pin_')&&this.stops.includes(f.slice(4)))this.sel=f.slice(4);
    // you
    if(this.here&&!this.fly){const[x,y]=P(this.here);X.save();X.translate(x+(this.stops.includes(this.here)?26:0),y+8);X.scale(2,2);Chars.draw(X,G.sprite||'player',0,0,'down',0);X.restore();}
    if(this.fly){const{a,b,t:n}=this.fly,k=ease.inOut(clamp((n-4)/54,0,1)),x=lerp(a[0],b[0],k)*2,y=lerp(a[1],b[1],k)*2+oy-Math.sin(k*Math.PI)*70;for(let i=1;i<9;i++){const q=ease.inOut(clamp((n-4-i*2.4)/54,0,1));if(q>=k)continue;X.fillStyle='#fff8d0';X.globalAlpha=1-i/10;X.fillRect(Math.round(lerp(a[0],b[0],q)*2)-2,Math.round(lerp(a[1],b[1],q)*2+oy-Math.sin(q*Math.PI)*70)-2,4,4);}X.globalAlpha=1;
      X.save();X.translate(Math.round(x),Math.round(y));X.scale(2,2);Chars.draw(X,G.sprite||'player',0,2,b[0]>=a[0]?'right':'left',0);X.drawImage(BugArt.mini('honeybee',b[0]>=a[0]?'right':'left',(n>>2)&1),-12,-32+(n>>1)%2,24,24);X.restore();}
    // caption
    const id=this.sel,here=this.here;UI.panel(8,330,464,70,'box');
    if(id){const nm=MenuKit.place(id);T(nm,28,359,26,INK,'left','bold');const can=!this.why&&!(id===here&&G.map===id);T(this.why||PLACES[id].text,28,382,MenuKit.fit(this.why||PLACES[id].text,can?320:420,20),'#5a6078');
      if(can&&!this.fly&&UI.btn('go',362,341,96,46,'Fly!',{color:'#f8d868',size:24,nofocus:true}))this.go(id);}
    else{T(here?'You are near '+MenuKit.place(here)+'.':'Nobody is quite sure where you are.',28,359,22,INK);T(this.why||'Visit a town and it will show up here.',28,382,20,'#5a6078');}
    UI.footer(this.why||!id?[['b','Back']]:[['a','Fly there'],['b','Back']]);
  },
});
})();
