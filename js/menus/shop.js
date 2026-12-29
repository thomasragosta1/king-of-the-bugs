'use strict';
// ─────────────────────────────────────────────────────────────
// shop.js — places with a counter.
//   'shop'   {stock:['berry',{id:'honey',price:90},{gear:['hat','straw']}], title, keeper, hi, thanks}
//            → {spent,earned}. keeper is a CAST or character id.
//   'hotel'  the Bug Hotel, where bugs that don't fit in the team live. Your team is on the left.
// ─────────────────────────────────────────────────────────────
Scenes.register('shop',{
  enter(a){this.stock=(a.stock||[]).map(e=>typeof e==='string'?{id:e}:e);this.title=(a.title||'SHOP').toUpperCase();const c=CAST[a.keeper];this.face=c?c.sprite:a.keeper;
    this.thanks=a.thanks||['Pleasure doing business.','That one is my favorite.','Come back when it runs out!'];this.sum={spent:0,earned:0};this.mode='buy';this.qty=null;this.hold=null;this.hush=70;this.say(a.hi||'You break it, you feed it.');UI.select('buy',0,'shop');UI.fresh(45,45,90);},   // A at the pace of the talk must not go on into the shelves
  say(t,hush){this.line={t,lines:wrap(t,this.face?344:432,22).slice(0,3),n:0};if(hush)this.hush=hush;},
  /** One thing on the shelf: {id|gear, name, price, have, icon} */
  look(e){if(e.gear){const[s,id]=e.gear,g=GEAR[s][id];return{gear:e.gear,name:g.name,price:e.price||g.price||0,mine:!!G.gearOwned[id],desc:g.perkText?`${g.perkText}!`:'Very you.'};}
    const it=ITEMS[e.id];return{id:e.id,name:it.name,price:this.mode==='sell'?it.sell||Math.floor((it.price||0)/2):e.price||it.price||0,have:G.bag[e.id]||0,desc:it.desc};},
  shelf(){return this.mode==='buy'?this.stock:Object.keys(ITEMS).filter(id=>G.bag[id]&&!/key|egg/.test(ITEMS[id].kind)&&(ITEMS[id].sell||ITEMS[id].price)).map(id=>({id}));},
  swap(m){if(m===this.mode)return;this.mode=m;Sfx('paper');UI.select(m,UI.sel(m),'shop');this.seen=null;if(m==='sell')this.say('So, what have you got for me?',45);},
  // ── how many? ──
  MINUS:[92,262,56,52],PLUS:[332,262,56,52],
  step(d){const q=this.qty,n=clamp(q.n+d,1,q.max);if(n!==q.n){q.n=n;Sfx('tick',{r:.8+n/60});}else if(Math.abs(d)===1)Sfx('deny');},
  /** Hold a direction, or a finger on − or +, and the number runs. */
  pickQty(){const q=this.qty,fast=b=>(Input.rep[b]||0)>70?5:1;q.t++;if(q.t>4&&Input.pressed('b')){Sfx('back');this.close();return;}
    if(Input.repeat('right'))this.step(fast('right'));if(Input.repeat('left'))this.step(-fast('left'));if(Input.repeat('up'))this.step(10);if(Input.repeat('down'))this.step(-10);
    const at=p=>{const on=r=>p.x>=r[0]&&p.x<=r[0]+r[2]&&p.y>=r[1]&&p.y<=r[1]+r[3];return on(this.MINUS)?-1:on(this.PLUS)?1:0;},f=Input.hold,tap=Input.tap;
    if(f){const d=at(f);if(d&&!this.hold){this.hold={d,t:0};this.step(d);}else if(this.hold&&d===this.hold.d){const t=++this.hold.t;if(t>18&&t%4===0)this.step(t>90?d*5:d);}}
    else{if(tap){const d=at(tap);if(d&&!this.hold)this.step(d);else if(!d&&q.t>4&&!(tap.x>70&&tap.x<410&&tap.y>116&&tap.y<382)){Sfx('back');this.close();}Input.tap=null;}this.hold=null;}},
  close(){this.qty=null;this.hold=null;UI.items=[];UI.fresh(26);UI.select(this.mode,UI.sel(this.mode),'shop');},
  update(){if(this.hush)this.hush--;this.line.n+=1.6;if(Page.busy(this))return;if(this.qty){this.pickQty();return;}
    if(Input.pressed('b')){Sfx('back');Scenes.pop(this.sum);return;}
    if(Page.swipe()||Input.repeat('left')||Input.repeat('right')||Input.repeat('l')||Input.repeat('r'))this.swap(this.mode==='buy'?'sell':'buy');},
  choose(e){const v=this.look(e),buy=this.mode==='buy';if(v.mine){this.say('You already have one. It suits you.',90);Sfx('deny');return;}
    if(buy&&v.price>G.money){this.say(`You're ${v.price-G.money} short.`,110);Sfx('deny');return;}
    const max=v.gear?1:buy?Math.min(99,Math.floor(G.money/Math.max(1,v.price))):v.have;UI.setFocus('ok','shop');UI.items=[];UI.fresh(26);Sfx('pop');this.qty={v,n:1,max,t:0};},
  async deal(){const{v,n}=this.qty,buy=this.mode==='buy',cost=v.price*n;this.close();Sfx('coin');
    if(!buy){addItem(v.id,-n);G.money+=cost;this.sum.earned+=cost;this.say(`Sold! ${cost} coins.`,120);return;}
    G.money-=cost;this.sum.spent+=cost;this.say(pick(this.thanks),120);if(!v.gear){const nw=Reveal.isNew(v.id);addItem(v.id,n);if(nw)await Reveal.first(v.id,n);return;}
    const[s,id]=v.gear;giveGear(s,id);Sfx('fanfare');if(await Dialog.choose(null,`You got the *${v.name}*!`,['Wear it','Later'],{big:{gear:v.gear,nw:true}})===0){G.gear[s]=id;Sfx('whoosh');}},
  /** What the thing looks like: an item, or you wearing it */
  picture(v,cx,cy,k){if(!v.gear){Page.item(v.id,cx,cy,k);return;}const[s,id]=v.gear;X.save();X.beginPath();X.rect(cx-20*k,cy-13*k,40*k,26*k);X.clip();X.translate(cx,cy+13*k);X.scale(k,k);Chars.draw(X,'player',0,0,s==='tool'?'left':'down',0,{t:0,gear:Object.assign({},G.gear,{[s]:id})});X.restore();},
  draw(){const buy=this.mode==='buy',list=this.shelf(),sel=clamp(UI.sel(this.mode),0,Math.max(0,list.length-1)),cur=list[sel]&&this.look(list[sel]);let act=-1;
    UI.backdrop('#34587a','#2e4f6e');UI.header(this.title,Page.coins(G.money));
    // the keeper talks about whatever you're looking at
    if(cur&&!this.hush&&!this.qty&&this.seen!==this.mode+cur.name){this.seen=this.mode+cur.name;this.say(buy?cur.desc:`${cur.price} for that. Final offer.`);}
    const l=this.line,len=l.lines.join('').length,x=this.face?104:16;if(this.face){cutRect(10,46,84,84,'#262a3c',4);cutRect(12,48,80,80,'#fff',3);cutRect(14,50,76,76,'#b8d0e8',2);Dialog.pic(this.face,14,50,{t:UI.t,pages:[['.']],i:0,n:l.n<len?0:1});}
    UI.panel(x-4,46,GW-x-6,87,'card');if(this.face){X.fillStyle='#2b3044';X.fillRect(x-10,84,8,10);X.fillStyle=PAPER;X.fillRect(x-7,86,8,6);}Dialog.rich(l.lines,x+10,l.lines.length>2?70:78,Math.floor(l.n),UI.t);
    [['buy','BUY','#80b860'],['sell','SELL','#e8a848']].forEach(([m,t,c],i)=>{const on=m===this.mode,q=20+i*114,y=on?138:143;cutRect(q,y,110,40,'#3b3040',4);cutRect(q+2,y+2,106,40,on?Page.SHEET:mixHex(c,'#3b3040',.3),3);if(on){X.fillStyle=c;X.fillRect(q+5,y+3,100,5);}T(t,q+55,y+(on?27:23),20,on?INK:'#fff','center',on?'bold':'body');if(UI.hit('tab'+m,q,136,110,36,{nofocus:true,sfx:'paper'}))this.swap(m);});
    Page.sheet(8,172,464,228);X.fillStyle=Page.SHEET;X.fillRect(buy?22:136,170,106,6);
    if(!list.length)T(buy?'Sold out!':'You have nothing I could sell on.',GW/2,290,22,Page.PEN,'center');
    act=UI.list(this.mode,26,182,428,208,list.length,(i,x,y,w,h,on)=>{const v=this.look(list[i]),ok=!v.mine&&(!buy||v.price<=G.money),m=y+h/2;cutRect(x,y,w,h,on?'#2b3044':'#d8ccaa',4);cutRect(x+1,y+1,w-2,h-2,on?(ok?'#fff3b8':'#f0d8c8'):'#fffaea',4);
      X.globalAlpha=ok?1:.45;this.picture(v,x+28,m,1.5);X.globalAlpha=1;Page.fit(v.name,x+56,m+7,170,22,ok?INK:'#8c8494');
      if(v.have)T(`you have ${v.have}`,x+w-104,m+7,18,Page.PEN,'right');if(v.mine){T('yours',x+w-14,m+7,22,Page.GREEN,'right','bold');}
      else{T(v.price,x+w-32,m+8,22,ok?INK:Page.RED,'right','bold');Page.coin(x+w-20,m+1);}if(on&&!this.qty)UI.cursor(x-1,m);},{rowH:46});
    UI.footer([...(list.length?[['a',buy?'Buy':'Sell']]:[]),['b','Leave']]);if(this.qty)this.counter();else if(act>=0){if(Page.again(this,this.mode+':'+act))this.choose(list[act]);}Page.end(this);},
  /** The "how many?" card, with the sum already done */
  counter(){const{v,n,max,t}=this.qty,buy=this.mode==='buy',cost=v.price*n,y=116+Math.round((1-ease.back(t/14))*20),many=max>1;UI.items=[];X.globalAlpha=.5*Math.min(1,t/8);X.fillStyle='#10121e';X.fillRect(0,0,GW,GH);X.globalAlpha=1;
    UI.panel(70,y,340,266,'box');cutRect(92,y+20,84,84,'#3b3040',4);cutRect(94,y+22,80,80,'#d8e8f4',3);this.picture(v,134,y+62,3);
    Page.fit(v.name,190,y+44,200,22,INK,'left','bold');T(v.gear?'fits you perfectly':`${v.price} each`,190,y+68,20,Page.PEN);if(!v.gear)T(`you have ${v.have}`,190,y+90,20,Page.PEN);
    if(many)[[this.MINUS,'left',n>1],[this.PLUS,'right',n<max]].forEach(([r,d,ok])=>{const on=this.hold&&this.hold.d===(d==='left'?-1:1),q=y-116+r[1]+(on?2:0);cutRect(r[0],q+3,r[2],r[3]-6,'#161a28',5);cutRect(r[0],q,r[2],r[3]-6,'#2b3044',5);cutRect(r[0]+2,q+2,r[2]-4,r[3]-10,ok?'#f8c838':'#c9c3b0',4);X.fillStyle=INK;X.fillRect(r[0]+18,q+21,20,5);if(d==='right')X.fillRect(r[0]+25,q+13,6,20);});
    if(many)T(`× ${n}`,GW/2,y+180,32,INK,'center','bold');T(buy?Page.coins(cost):`${Page.coins(cost)} for you`,GW/2,y+(many?134:158),20,buy?INK:Page.GREEN,'center');
    if(UI.btn('no',92,y+206,112,42,'No',{nofocus:true,size:22,sfx:'back'}))this.close();else if(UI.btn('ok',214,y+206,174,42,buy?(n>1?`Buy ${n}`:'Buy it'):(n>1?`Sell ${n}`:'Sell it'),{color:'#a8dc98',size:22}))this.deal();},
});

// ─────────────────────────────────────────────────────────────
// 'hotel' — pick a bug up with A, then A on another bug, an empty bed or an empty room to move it there.
// A on the same bug again opens its page. Rules: somebody awake always stays with you, and
// story bugs (b.key) can never be let go.
// ─────────────────────────────────────────────────────────────
/** The order the guests had before Sort, as long as this game is open: {G, how, order}. Leaving doesn't lose it, moving a guest by hand does: then that is the order. */
let unsorted=null;
Scenes.register('hotel',{
  SORTS:{level:(a,b)=>b.lv-a.lv||a.uid-b.uid,type:(a,b)=>BUGS[a.id].type.localeCompare(BUGS[b.id].type)||b.lv-a.lv,number:(a,b)=>BUGS[a.id].no-BUGS[b.id].no||b.lv-a.lv,newest:(a,b)=>b.uid-a.uid},
  enter(){this.page=0;this.held=null;this.bye=null;if(unsorted&&unsorted.G!==G)unsorted=null;if(unsorted)G.box.sort(Object.values(this.SORTS)[unsorted.how]);goldDex();UI.setFocus(G.box.length?'g0':'t0','hotel');},
  get sort(){return unsorted?unsorted.how:-1;},
  get g(){return{id:'g',x:166,y:94,cols:4,rows:4,cw:73,ch:69,gap:2,n:G.box.length+1,blanks:true};},
  /** Would this team be able to look after you? */
  safe(team){return team.length>0&&(team.some(b=>b.hp>0)||!partyAlive());},
  list(w){return w==='t'?G.party:G.box;},
  update(){if(this.bye&&++this.bye.t>50)this.bye=null;if(Page.busy(this))return;const away=Input.tap&&this.held;
    if(Input.pressed('b')||away){Input.tap=null;Sfx('back');if(this.held)this.held=null;else Scenes.pop();return;}
    Page.turn(this,this.g,'rooms');},
  no(msg){Sfx('deny');UI.toast(msg);},
  /** Try a change on copies first, so the rules only need checking in one place. */
  move(fn){const t=G.party.slice(),g=G.box.slice();fn(t,g);if(!this.safe(t)){this.no('Somebody awake has to stay with you.');return false;}if(g.length===G.box.length&&g.every(b=>G.box.includes(b))&&g.some((b,i)=>b!==G.box[i]))unsorted=null;G.party=t;G.box=g;this.held=null;Sfx('drop');return true;},
  async choose(w,i){const h=this.held,b=this.list(w)[i];if(!h){if(b){this.held={w,i};Sfx('pop');}else if(w==='t')UI.toast('An empty bed.');return;}
    if(h.w===w&&h.i===i){this.held=null;const j=await Scenes.push('summary',{list:this.list(w),i});if(w==='g'){this.page=Math.floor(j/16);UI.setFocus('g'+j%16,'hotel');}else UI.setFocus('t'+j,'hotel');return;}
    this.move((t,g)=>{const from=h.w==='t'?t:g,to=w==='t'?t:g,me=from[h.i];if(b){from[h.i]=b;to[i]=me;}else{from.splice(h.i,1);to.push(me);}});},
  /** One press to the other side, wherever there's space */
  send(){const h=this.held;if(h.w==='g'&&G.party.length>=PARTY_MAX){this.no('Your team is full. Swap somebody.');return;}this.move((t,g)=>{if(h.w==='t')g.push(t.splice(h.i,1)[0]);else t.push(g.splice(h.i,1)[0]);});},
  async release(){const h=this.held,l=this.list(h.w),b=l[h.i],n=bugName(b);if(b.key){this.no(`${n} isn't going anywhere.`);return;}
    if(G.party.length+G.box.length<2||(h.w==='t'&&!this.safe(l.filter(o=>o!==b)))){this.no('Somebody awake has to stay with you.');return;}
    this.held=null;if(await Page.ask(this,b.gold?`${n} is GOLDEN! Really let it go for ever?`:`Let ${n} go for ever? It will be fine out there.`,['Let it go','Keep it'],{sel:1,colors:['#f0a898','#a8dc98']})!==0)return;
    const c=this.spot(h);l.splice(l.indexOf(b),1);addItem('berry');Sfx('hop');this.bye={b,t:0,x:c[0],y:c[1]};UI.toast(`${n} left you a ${ITEMS.berry.name}.`);},
  spot(h){return h.w==='t'?[45+(h.i%2)*74,140+(h.i>>1)*102]:[202+(h.i%4)*75,154+(Math.floor(h.i/4)%4)*71];},
  /** One bug in its place. Rooms are hollow logs, beds are leaves. */
  tenant(b,x,y,w,h,on,held){const up=held?5+Math.round(Math.sin(UI.t*.14)*2):on?Math.max(0,Math.sin(UI.t*.13))*3:0;Page.bug(b,x+w/2,y+h-9,b.giant?1.2:1,{hop:up});TO(b.lv,x+w-6,y+18,20,'#fff','right','body','#2a1c14',1);if(b.gold)Page.star(x+6,y+4);},
  draw(){const held=this.held,g=this.g,n=G.box.length;let act=null;UI.backdrop('#503a5c','#483452');UI.header('BUG HOTEL',n===1?'1 guest':`${n} guests`);
    // your team, on leaves
    UI.panel(6,44,152,336,'plain',{bg:'#2c4a34'});T('YOUR TEAM',82,65,20,'#c8e8c0','center','bold');
    for(let i=0;i<PARTY_MAX;i++){const b=G.party[i],x=10+(i%2)*73,y=72+(i>>1)*102,on=UI.isFocus('t'+i),up=!!held&&held.w==='t'&&held.i===i;cutRect(x,y,71,99,up?'#fff':on?'#f8c838':'#1c3424',5);cutRect(x+3,y+3,65,93,b?mixHex(TYPES[BUGS[b.id].type].col,'#f8f4e0',.62):'#3c6044',4);
      if(b){this.tenant(b,x,y,71,85,on,up);UI.hp(x+8,y+86,55,b.hp/statsOf(b).hp,5);}else T('empty',x+36,y+55,20,'#84ac88','center');if(UI.hit('t'+i,x,y,71,99,{sfx:'tick'}))act=['t',i];}
    // the hotel: a stack of little wooden rooms
    cutRect(162,90,312,292,'#3b2414',5);cutRect(164,92,308,288,'#a8683a',4);
    const at=Page.grid(this,g,(i,x,y,w,h,on)=>{const b=G.box[i],up=!!held&&held.w==='g'&&held.i===i;cutRect(x,y,w,h,up?'#fff':on?'#f8c838':'#5c3418',6);cutRect(x+3,y+3,w-6,h-6,b?mixHex(TYPES[BUGS[b.id].type].col,'#f0dcb0',.6):'#7a4a28',5);X.fillStyle=b?'#d8a848':'#8c5a34';for(let q=0;q<7;q++)X.fillRect(x+8+q*8,y+h-9+(q%3),7,2);if(b)this.tenant(b,x,y,w,h,on,up);});if(at>=0)act=['g',Math.min(at,n)];
    if(!n){UI.panel(198,176,240,104,'card',{bg:'#fff3d0'});H('VACANCIES',318,204,14,Page.RED,'center');wrap('New bugs stay here when your team is full.',210,20).forEach((l,i)=>T(l,318,230+i*22,20,INK,'center'));}
    if(n<2)T('ROOMS',318,71,20,'#e8c8a8','center','bold');else if(UI.btn('sort',166,43,98,42,this.sort<0?'Sort':'Sorted by',{size:20,sub:this.sort<0?'':Object.keys(this.SORTS)[this.sort]})){const how=Object.values(this.SORTS);if(!unsorted)unsorted={G,how:-1,order:G.box.slice()};   // the press after the last way puts everybody back where they were
      if(++unsorted.how<how.length)G.box.sort(how[unsorted.how]);else{const l=unsorted.order.filter(b=>G.box.includes(b));G.box.splice(0,G.box.length,...l,...G.box.filter(b=>!l.includes(b)));unsorted=null;}this.held=null;this.page=0;Sfx('paper');}
    const pages=Page.pages(g);if(pages>1){if(Page.arrow('pp',276,43,'left',{w:70,h:42,s:9,focus:true,reach:[4,8,6,5]}))Page.flip(this,g,-1);TO(`${this.page+1} / ${pages}`,372,71,20,'#fff','center');if(Page.arrow('pn',400,43,'right',{w:70,h:42,s:9,focus:true,reach:[6,8,4,5]}))Page.flip(this,g,1);}
    if(this.bye){const{b,t,x,y}=this.bye;X.globalAlpha=1-t/50;Page.bug(b,x-t*t*.08,y,1,{hop:t*t*.09});X.globalAlpha=1;}
    if(held){const go=(id,x,w,l,o)=>UI.btn(id,x,386,w,40,l,o);if(go('see',10,92,'Look'))act=[held.w,held.i];if(go('send',114,136,held.w==='t'?'Check in':'Join team'))this.send();else if(go('free',262,96,'Let go',{color:'#f0b8a8'}))this.release();else if(go('put',370,100,'Put back'))this.held=null;}
    else{const f=String(UI.focus.hotel),b=f[0]==='t'?G.party[+f.slice(1)]:/^g\d/.test(f)?G.box[this.page*16+ +f.slice(1)]:null;TO(b?`${bugName(b)}  Lv ${b.lv}${b.hp<=0?'  (worn out)':''}`:'Pick a bug up. Put it anywhere.',GW/2,398,20,b&&b.gold?'#f8d860':'#f8f6e8','center','body','#2c1c34',1);UI.footer([['a','Choose'],['b','Back']]);}
    if(act)this.choose(...act);Page.end(this);},
});
