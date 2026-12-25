'use strict';
// ─────────────────────────────────────────────────────────────
// menu.js — the pause menu and everything it owns.
//   MenuKit     bits shared by the title, pause and save screens (icons, save cards, clouds)
//   'confirm'   push('confirm',{title,text,yes,no,danger}) → true | false
//   'saved'     push('saved',{slot})     "SAVED!" with the save's card
//   'menu'      the pause menu, opened from the world
//   'questlog'  the current objective, and the story so far as a storybook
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
    questlog(p){const r=ramp('#f0dca4');p.rect(5,4,14,17,r[3]);p.rect(16,5,3,16,r[1]);p.ball(5,4,3,2.4,r);p.rect(5,2,14,4,r[4]);p.ball(19,4,3,2.4,r);p.rect(4,19,13,3,r[2]);p.ball(4,20,2.4,2,r);p.rect(10,8,3,6,'#d8483c');p.rect(10,16,3,2,'#d8483c');},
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
        s.party.slice(0,6).forEach((b,i)=>X.drawImage(BugArt.mini(b.id,'left',on?((UI.t>>4)+i)%2:0,{gold:b.gold}),ix+i*(w<420?29:32)-2,by+h-38,32,32));
        if(!s.party.length)T('No bugs yet',ix,by+h-14,18,'#8a887c');this.pips(x+w-142,by+h-24,s.crests);
      }else{T(o.empty||'Empty',x+w/2,by+h/2+8,24,'#6a6858','center');if(o.label)T(o.label,x+16,by+28,20,'#7a7868','left','bold');}
      if(on)UI.cursor(x-2,by+h/2);
      return UI.hit(id,x,y,w,h,o);},
    /** Flat-bottomed pixel cloud. tones: [top, upper, body, low, base] */
    cloud(w,h,seed,tones){
      const p=new Px(w,h),r=seeded(seed),m=new Uint8Array(w*h),n=Math.round(w/11);
      for(let i=0;i<n;i++){const u=(i+.5)/n,R=h*(.32+.5*Math.sin(u*Math.PI))*(.8+r()*.3),cx=R+(w-2*R)*u,cy=h-2-R*.55;for(let y=0;y<h-1;y++)for(let x=0;x<w;x++)if((x-cx)**2+((y-cy)*1.12)**2<R*R)m[y*w+x]=1;}
      for(let x=0;x<w;x++){let d=-1;for(let y=0;y<h;y++){if(!m[y*w+x]){d=-1;continue;}d++;const low=h-2-y;p.set(x,y,low<2?tones[4]:low<4+((x>>1)&1)?tones[3]:d<2?tones[0]:d<5||(d<7&&(x+y)&1)?tones[1]:tones[2]);}}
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
Scenes.register('saved',{
  get modal(){return !this.shot;},
  enter(a){this.info=Save.info(a.slot);this.slot=a.slot;Sfx('save');UI.setFocus('ok','saved');},
  update(){if(Input.pressed('b'))Scenes.pop();},
  draw(){MenuKit.freeze(this);MenuKit.photo(this,.6*Math.min(1,this.t/8));const k=ease.back(this.t/14),y=Math.round(84+(1-k)*60),t=this.t;
    UI.panel(24,y,432,258,'box');const w=textW('SAVED!',24,'head');H('SAVED!',GW/2+18,y+52,24,'#2f8a48','center');MenuKit.icon('tick',GW/2-w/2-28,y+20,1.6*Math.min(1,k));
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2,r=ease.out(t/40)*150;if(t<40){X.globalAlpha=1-t/40;X.fillStyle=['#f8d048','#f06080','#70d0f8','#90e060'][i%4];X.fillRect(Math.round(GW/2+Math.cos(a)*r)-3,Math.round(y+44+Math.sin(a)*r*.6)-3,6,6);X.globalAlpha=1;}}
    MenuKit.saveCard('card',40,y+72,400,96,this.info,{label:'SLOT '+(this.slot+1),nofocus:true});
    if(UI.btn('ok',GW/2-80,y+188,160,46,'Lovely',{size:24,color:'#a8e0a0'}))Scenes.pop();},
});

// ═════════ SCENE: MENU ═════════
const TILES=[
  ['party','BUGS','#f4c8a8',()=>G.party.length+' of '+PARTY_MAX],['hotel','HOTEL','#e4c8ec',()=>G.box.length+(G.box.length===1?' guest':' guests')],['bag','BAG','#f4dc98',()=>money(G.money)],
  ['dex','BUGDEX','#f4b0a8',()=>Object.keys(G.caught).length+' of '+DEX.length],['wardrobe','WARDROBE','#a8d8f4',()=>(GEAR.hat[G.gear.hat]||{}).perk?'Lucky hat!':'Get changed'],['travel','MAP','#b8e4a0',()=>flag('noTravel')?'No flights':flag('fastTravel')?'Bee Line open':'Where am I?'],
  ['questlog','QUEST','#f8e4b4',()=>'Chapter '+chapterNow()],['save','SAVE','#b4d0f8',()=>currentSlot===null?'Pick a slot':'Slot '+(currentSlot+1)],['options','OPTIONS','#d4d8e4',()=>'Make it yours'],
];
const money=n=>n.toLocaleString('en-US')+' coins';
const objective=()=>{const q=QUESTS[G.quest];return q?(typeof q.text==='function'?q.text():q.text):G.flags.gameDone?'Go wherever you like. You have earned it.':'See what happens next.';};
Scenes.register('menu',{
  get modal(){return !this.shot;},
  enter(){this.busy=false;UI.setFocus(UI.focus.menu||'party','menu');},
  update(){if(this.busy)return;if(Input.pressed('b')||Input.pressed('start')){Sfx('back');Scenes.pop();}},
  async choose(id){
    if(id==='save')return this.save();if(id==='quit')return this.quit();
    this.busy=true;await Scenes.push(id,{});this.busy=false;},
  async save(){this.busy=true;let n=currentSlot;if(n===null)n=await Scenes.push('slots',{mode:'save'});if(n!==null&&Save.write(n))await Scenes.push('saved',{slot:n});this.busy=false;},
  async quit(){this.busy=true;
    if(await Scenes.push('confirm',{title:'BACK TO THE TITLE?',text:'Your adventure will be saved first.',yes:'Save and quit',no:'Keep playing'})&&
      (Save.write()||await Scenes.push('confirm',{title:'COULD NOT SAVE',text:'If you leave now, everything since your last save is lost.',yes:'Leave anyway',no:'Stay',danger:true}))){await Fx.to(1,18);Scenes.reset('title',{menu:true});Fx.to(0,18);return;}
    this.busy=false;},
  draw(){
    MenuKit.freeze(this);const k=ease.out(this.t/11);
    // the world slides up out of the way
    if(k<1){X.drawImage(this.shot,0,0,GW,GH);X.beginPath();X.rect(0,Math.round(GH*(1-k)),GW,GH);X.clip();X.translate(0,Math.round(40*(1-k)));}
    UI.backdrop();const info=money(G.money)+'   '+MenuKit.clock(G.stats.time);let name=MenuKit.place(G.map);const room=GW-40-textW(info,20),sz=name.length*14>room?12:14;while(name.length*sz>room)name=name.slice(0,-2)+'…';
    UI.header('',info);H(name,14,26,sz,'#fff');
    // objective
    const on=UI.isFocus('goal'),lines=wrap(objective(),382,22).slice(0,2);cutRect(12,49,456,52,'#161a28',5);cutRect(12,46,456,52,on?'#f8c838':'#12141f',5);cutRect(14,48,452,48,'#34466c',4);cutRect(20,54,36,36,'#f8d048',5);X.fillStyle='#7a4a08';X.fillRect(35,60,6,15);X.fillRect(35,79,6,6);
    lines.forEach((l,i)=>T(l,68,(lines.length>1?68:79)+i*21,22,'#fff'));if(UI.hit('goal',12,46,456,52))this.choose('questlog');
    TILES.forEach(([id,label,color,sub],i)=>{const x=12+(i%3)*154,y=108+(i/3|0)*76,f=UI.isFocus(id),dy=f?-1+Math.round(Math.sin(UI.t*.12)):0;
      cutRect(x,y+4,148,67,'#161a28',5);cutRect(x,y+dy,148,68,f?'#f8c838':'#2b3044',5);cutRect(x+2,y+2+dy,144,64,color,4);X.fillStyle='rgba(255,255,255,.35)';X.fillRect(x+6,y+4+dy,136,3);
      const hop=f?-Math.abs(Math.round(Math.sin(UI.t*.12)*3)):0;
      if(id==='party'&&G.party.length){const b=G.party[0];X.drawImage(BugArt.mini(b.id,'left',f?(UI.t>>4)&1:0,{gold:b.gold}),x+8,y+10+dy+hop,48,48);}else MenuKit.icon(id,x+8,y+10+dy+hop,2);
      T(label,x+60,y+31+dy,MenuKit.fit(label,84,22,'bold'),INK,'left','bold');const s=sub();T(s,x+60,y+52+dy,18,'#5a5a68');
      if(f)UI.cursor(x-1,y+34+dy);if(UI.hit(id,x,y,148,68))this.choose(id);});
    // crests
    cutRect(12,340,304,58,'#12141f',5);cutRect(14,342,300,54,'#23283a',4);Object.keys(CRESTS).forEach((c,i)=>{const x=20+i*36.5|0;cutRect(x,352,34,34,'#161a28',5);if(hasCrest(c))X.drawImage(CrestArt.get(c),x+1,353);else cutRect(x+12,364,10,10,'#343b54',3);});
    if(UI.btn('quit',326,346,142,46,'Quit to title',{size:20,color:'#d8d4c8'}))this.choose('quit');
    UI.footer([['a','Choose'],['b','Back to the game']]);
  },
});
})();
