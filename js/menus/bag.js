'use strict';
// ─────────────────────────────────────────────────────────────
// bag.js — your team and your things.
//   Page      the naturalist's-notebook look shared by bag, dex, wardrobe, shop and hotel
//   ItemUse   what an item does outside battle (battle/rules.js has its own turn-based version)
//   scenes    'party' 'summary' 'bag'
// ─────────────────────────────────────────────────────────────
const Page={
  PEN:'#5f566c',SHEET:'#f8f1dc',LINE:'#e3dabd',RED:'#c8372c',GREEN:'#2c7a3c',GOLD:'#e0a018',

  // ── paper ──
  /** A sheet of paper. o:{bg, lines:n (ruled every n units), margin:x} */
  sheet(x,y,w,h,o={}){
    X.globalAlpha=.3;cutRect(x+3,y+5,w,h,'#0c0e18',4);X.globalAlpha=1;
    cutRect(x,y,w,h,'#3b3040',4);cutRect(x+2,y+2,w-4,h-4,o.bg||this.SHEET,3);
    X.fillStyle=this.LINE;if(o.lines)for(let q=y+o.lines;q<y+h-8;q+=o.lines)X.fillRect(x+6,q,w-12,1);
    if(o.margin){X.fillStyle='#eab0a4';X.fillRect(x+o.margin,y+3,1,h-6);}
  },
  tape(x,y,w=34){X.globalAlpha=.8;X.fillStyle='#f0d888';X.fillRect(x,y,w,11);X.fillStyle='#fff4c8';X.fillRect(x,y+2,w,3);X.globalAlpha=1;X.fillStyle='#d8b860';for(let i=0;i<11;i+=4){X.fillRect(x,y+i,2,2);X.fillRect(x+w-2,y+i,2,2);}},
  /** Filled ellipse in 2-unit steps, so its edge matches the pixel art */
  oval(cx,cy,rx,ry,c){X.fillStyle=c;for(let j=-ry;j<=ry;j+=2){const w=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry+1)))/2)*2;if(w>0)X.fillRect(Math.round(cx-w),Math.round(cy+j),w*2,2);}},

  // ── words ──
  /** One line that shrinks (never below 18) and finally trims itself to stay inside w. Returns the width used. */
  fit(str,x,y,w,size=20,col=INK,align='left',font='body'){str=String(str);while(size>18&&textW(str,size,font)>w)size--;let s=str;while(s.length>2&&textW(s,size,font)>w)s=s.slice(0,-2).trimEnd()+'…';T(s,x,y,size,col,align,font);return textW(s,size,font);},
  /** Coloured label, 20 tall. Returns its width. */
  tag(str,x,y,col){const w=Math.ceil(textW(str,18))+12;cutRect(x,y,w,20,mixHex(col,'#101020',.5),3);cutRect(x+1,y+1,w-2,18,mixHex(col,'#101020',.14),2);T(str,x+w/2,y+15,18,'#fff','center');return w;},
  type(t,x,y){return this.tag(t,x,y,TYPES[t].col);},
  STATUS:{poison:['POISON','#8a48b0'],sleep:['ASLEEP','#5868a8'],stun:['STUN','#c08010'],sticky:['STICKY','#b07028'],dizzy:['DIZZY','#c05890'],faint:['WORN OUT','#6a6470']},
  /** Status label, or nothing when the bug is well. Returns its width. */
  status(b,x,y){const s=b.hp<=0?'faint':b.status;return s&&this.STATUS[s]?this.tag(this.STATUS[s][0],x,y,this.STATUS[s][1]):0;},
  coins:n=>`${Math.round(n).toLocaleString('en-GB')} coins`,

  // ── small pixel drawings (the fonts have no symbols) ──
  GLYPH:{star:['...#...','...#...','#######','.#####.','..###..','.##.##.','.#...#.'],tick:['......##','.....##.','#...##..','##.##...','.###....','..#.....'],heart:['.##.##.','#######','#######','.#####.','..###..','...#...'],pencil:['.....##.','....#.##','...#..#.','..#..#..','.#..#...','##.#....','###.....'],arrow:['....#..','....##.','#######','....##.','....#..'],lock:['..###..','.#...#.','.#...#.','#######','###.###','###.###','#######']},
  /** Draw a glyph with its top-left at x,y; k units per pixel */
  glyph(id,x,y,c,k=2){X.fillStyle=c;this.GLYPH[id].forEach((r,j)=>{for(let i=0;i<r.length;i++)if(r[i]==='#')X.fillRect(x+i*k,y+j*k,k,k);});},
  /** The golden bug's star. Nothing else uses a star. */
  star(x,y){for(const[i,j]of[[-2,0],[2,0],[0,-2],[0,2]])this.glyph('star',x+i,y+j,'#5a3408');this.glyph('star',x,y,'#ffd83c');},
  coin(cx,cy){cutRect(cx-7,cy-7,14,14,'#7a4a10',4);cutRect(cx-6,cy-6,12,12,'#f0b428',4);X.fillStyle='#fff0a0';X.fillRect(cx-3,cy-5,5,2);X.fillStyle='#b87818';X.fillRect(cx-1,cy-2,2,6);},
  /** Page-turn button for taps; with a d-pad you press the direction instead. A thumb needs about 54 each way, so what you see may be
   *  smaller than what you can hit: o.reach:[left,up,right,down] is how much further it goes. o.focus: the cursor can go there too. */
  arrow(id,x,y,dir,o={}){const w=o.w||34,h=o.h||44,cy=y+h/2,s=o.s||6,[l,u,r,d]=o.reach||[0,0,0,0],on=o.focus&&UI.isFocus(id);cutRect(x,y+3,w,h,'#161a28',5);cutRect(x,y,w,h,on?'#fff':'#2b3044',5);cutRect(x+2,y+2,w-4,h-4,o.color||'#f8c838',4);X.fillStyle='rgba(255,255,255,.4)';X.fillRect(x+6,y+3,w-12,3);
    X.fillStyle=INK;for(let i=0;i<=s;i++)X.fillRect(dir==='left'?x+w/2-s+i*2-1:x+w/2+s-i*2-1,cy-i-1,2,i*2+2);if(on)UI.cursor(x-3,cy);return UI.hit(id,x-l,y-u,w+l+r,h+u+d,{nofocus:!o.focus,sfx:'paper'});},

  // ── bugs and things ──
  /** Animated sprite standing on `foot`. b:{id,gold,uid,hp}. o:{sil,flip,hop,still}. Fainted bugs lie on their backs. */
  bug(b,cx,foot,k=1,o={}){const w=64*k,out=b.hp===0,im=BugArt.get(b.id,{frame:out||o.still?0:Math.floor((UI.t+(b.uid||0)*11)/26)%2,gold:b.gold,flip:o.flip,sil:o.sil}),x=Math.round(cx-w/2),hop=Math.round(o.hop||0);
    X.save();X.globalAlpha*=.2;this.oval(cx,foot,Math.round(20*k*(1-hop/160)),Math.max(2,Math.round(3*k)),'#201830');X.restore();
    if(out){X.save();X.globalAlpha*=.6;X.translate(0,Math.round(foot+this.headroom(b.id)*k));X.scale(1,-1);X.drawImage(im,x,0,w,w);X.restore();}
    else X.drawImage(im,x,Math.round(foot-58*k)-hop,w,w);
    if(b.gold&&!o.sil)for(let i=0;i<4;i++){const p=((UI.t+i*37)%148)/40;if(p>1)continue;const s=Math.round(Math.sin(p*Math.PI)*3*Math.max(1,k*.7)),gx=Math.round(cx+(hash2(i,3)-.5)*46*k),gy=Math.round(foot-(12+hash2(i,8)*40)*k);X.fillStyle='#fffbe0';X.fillRect(gx-s,gy,s*2+1,1);X.fillRect(gx,gy-s,1,s*2+1);X.fillRect(gx-1,gy-1,3,3);}},
  /** Empty rows above a sprite, so it can be laid on its back */
  headroom(id){const m=this._room||(this._room={});if(m[id]===undefined){const d=BugArt.get(id).getContext('2d').getImageData(0,0,64,64).data;let i=3;while(i<d.length&&!d[i])i+=4;m[id]=Math.floor(i/256);}return m[id];},
  item(id,cx,cy,k=1){const w=24*k;X.drawImage(ItemArt.get(id),Math.round(cx-w/2),Math.round(cy-w/2),w,w);},
  /** Where a species lives, as the name of a painted battle backdrop. Grown-up bugs live where they grew up. */
  HOMES:[[/Woods|Fruit/,'forest'],[/Pond|Lily|sea/i,'pond'],[/Hollow/,'hollow'],[/High/,'sky'],[/The Hive/,'hive'],[/Wreck|Joad/,'desert'],[/Pit/,'pit'],[/Mushi/,'city'],[/Neon/,'neon'],[/SWATCO/,'tower'],[/Dome/,'dome'],[/Formica/,'ant'],[/Undergrass/,'grass'],[/Underroot|Fungus Farm/,'root'],[/Ship|I\.G\./,'ship'],[/Quiet/,'quiet'],[/Depot/,'depot'],[/Moon/,'moon'],[/Returns/,'hearing']],
  homeOf(id){if(/on a line/.test(BUGS[id].home)&&BUGS[id].type==='AQUATIC')return'pond';const h=this.HOMES.find(r=>r[0].test(BUGS[id].home));if(h)return h[1];const from=DEX.find(o=>BUGS[o].evo&&BUGS[o].evo[1]===id);return from?this.homeOf(from):'meadow';},
  /** A window onto where the species lives, with `foot` as ground level in the middle. */
  view(id,x,y,w,h,foot){X.save();X.beginPath();X.rect(x,y,w,h);X.clip();
    // centred on the wild bug's patch of ground, but never past the edge of the painting
    X.translate(clamp(Math.round(x+w/2-352),x+w-480,x),clamp(foot-176,y+h-300,y));Backdrop.draw(X,this.homeOf(id),UI.t);X.restore();},
  /** One move as a ticket: type, name, five power pips, accuracy. */
  move(m,x,y,w,h,on){const d=MOVES[m]||{t:'BEETLE',p:0,acc:100},c=TYPES[d.t].col,q=y+Math.round(h/2)+6;
    cutRect(x,y,w,h,on?'#2b3044':'#a99f88',3);cutRect(x+1,y+1,w-2,h-2,on?'#fff3b8':'#fffaea',3);cutRect(x+1,y+1,66,h-2,mixHex(c,'#101020',.14),3);T(d.t,x+34,q,18,'#fff','center');
    this.fit(m,x+76,q+1,w-254,22,INK,'left','bold');
    if(d.p){for(let i=0;i<5;i++)cutRect(x+w-172+i*13,q-12,11,12,i<Math.ceil(d.p/25)?'#e8583c':'#ddd3bb',2);T(d.p,x+w-102,q,20);}else T('no damage',x+w-172,q,20,this.PEN);
    T(`${d.acc||100}% hit`,x+w-10,q,18,this.PEN,'right');},

  // ── behaviour every page shares ──
  /** Ask something over the current scene. Resolves to the option's index, or -1 for B or a tap outside. */
  ask(s,text,opts,o={}){const back=UI.focus[s.name];UI.setFocus('ask'+(o.sel||0),s.name);UI.items=[];Sfx('pop');return new Promise(res=>{s._ask={lines:wrap(text,300,22),opts,colors:o.colors||[],t:0,done:i=>{s._ask=null;UI.setFocus(back,s.name);UI.items=[];res(i);}};});},
  /** Call at the top of update(). True while a question is up: the scene should do nothing. */
  busy(s){const a=s._ask;if(!a)return false;if(a.t++>4&&(Input.eat('b')||Input.tap)){Input.tap=null;Sfx('back');a.done(-1);}return true;},
  /** Call last in draw(). Shows the question, and keeps buttons quiet underneath a talking character. */
  end(s){s._was=UI.focus[s.name];const a=s._ask;if(Dialog.active)UI.items=[];if(!a||Dialog.active)return;
    UI.items=[];X.globalAlpha=.5*Math.min(1,a.t/8);X.fillStyle='#10121e';X.fillRect(0,0,GW,GH);X.globalAlpha=1;
    const tall=a.opts.length>2,bh=tall?a.opts.length*50:52,h=a.lines.length*26+bh+34,y=Math.round((GH-h)/2+(1-ease.back(a.t/14))*24);
    UI.panel(70,y,340,h,'box');a.lines.forEach((l,i)=>T(l,GW/2,y+36+i*26,22,INK,'center'));
    a.opts.forEach((o,i)=>{const w=tall?280:Math.floor(300/a.opts.length)-6;if(UI.btn('ask'+i,tall?100:90+i*(w+12),y+h-12-bh+(tall?i*50:0),w,44,o,{color:a.colors[i],size:22}))a.done(i);});},
  /** True when an activation is a second press: A on, or a tap on, what was already highlighted. A first tap only looks. */
  again:(s,id)=>s._was===id,
  /** Paged grid of focusable cells '<id>0','<id>1'…  g:{id,x,y,cols,rows,cw,ch,gap,n,blanks}; s.page is the page.
   *  cell(i,x,y,w,h,on) draws item i. Returns the index activated this frame, or -1. */
  grid(s,g,cell){const per=g.cols*g.rows,gap=g.gap||0;let out=-1;s.page=clamp(s.page||0,0,this.pages(g)-1);
    for(let k=0;k<per;k++){const i=s.page*per+k,x=g.x+(k%g.cols)*(g.cw+gap),y=g.y+Math.floor(k/g.cols)*(g.ch+gap);if(i>=g.n&&!g.blanks)continue;cell(i,x,y,g.cw,g.ch,UI.isFocus(g.id+k));if(UI.hit(g.id+k,x,y,g.cw,g.ch,{sfx:'tick'}))out=i;}return out;},
  pages:g=>Math.max(1,Math.ceil(g.n/(g.cols*g.rows))),
  /** D-pad inside grid() goes strictly cell by cell. Pages turn when you walk off an edge, with the shoulder buttons, or a swipe. Call from update().
   *  axis 'rooms': only on, off the right and the bottom. Left and up lead to what stands there: the team, and the arrows with o.focus. */
  turn(s,g,axis='x'){const per=g.cols*g.rows,pages=this.pages(g),was=String(s._was||''),k=was.startsWith(g.id)&&/^\d+$/.test(was.slice(g.id.length))?+was.slice(g.id.length):-1,col=k%g.cols,row=Math.floor(k/g.cols),have=g.blanks?per:Math.min(per,g.n-s.page*per);let d=0,to=k;
    if(k>=0&&axis==='x'){if(Input.repeat('left')&&col===0){d=-1;to=row*g.cols+g.cols-1;}else if(Input.repeat('right')&&(col===g.cols-1||k===have-1)){d=1;to=row*g.cols;}}
    if(k>=0&&axis==='rooms'&&s.page<pages-1){if(Input.repeat('down')&&(row===g.rows-1||k+g.cols>=have)){d=1;to=col;}else if(Input.repeat('right')&&col===g.cols-1){d=1;to=row*g.cols;}}
    if(k>=0&&!d)for(const[b,ok,q]of[['left',col>0,k-1],['right',col<g.cols-1&&k+1<have,k+1],['up',row>0,k-g.cols],['down',k+g.cols<have,k+g.cols]])if(ok&&Input.repeat(b))UI.setFocus(g.id+q,s.name);
    if(Input.repeat('l'))d=-1;else if(Input.repeat('r'))d=1;else if(this.swipe(g.x,g.y,g.cols*(g.cw+(g.gap||0)),g.rows*(g.ch+(g.gap||0))))d=this.swipe();
    if(d)this.flip(s,g,d,to);},
  /** Turn d pages, keeping the cursor on a real cell (slot k if there is one there) */
  flip(s,g,d,k=-1){const per=g.cols*g.rows,pages=this.pages(g);s.page=(s.page+d+pages)%pages;if(pages>1)Sfx('paper');if(k>=0)UI.setFocus(g.id+clamp(k,0,g.blanks?per-1:Math.max(0,Math.min(per,g.n-s.page*per)-1)),s.name);},
  /** A finished sideways swipe that began in this box: 1 = towards the next page, -1 = back, 0 = none */
  swipe(x=0,y=0,w=GW,h=GH){const q=Input.drag;if(!q||!q.done||q.x0<x||q.x0>x+w||q.y0<y||q.y0>y+h)return 0;const dx=q.x-q.x0;return Math.abs(dx)>50&&Math.abs(dx)>Math.abs(q.y-q.y0)?(dx<0?1:-1):0;},
};

// ─────────────────────────────────────────────────────────────
// ItemUse: rules only, no drawing.
//   why(id,bug)      '' if it would do something, else a short reason to show
//   can(id,bug)      true/false
//   preview(id,bug)  the hp the bug would have
//   apply(id,bug)    does it and uses one up → {ok,msg,healed,learn:[],evo}
//   settle(bug,r)    then: asks about new moves, plays the evolution
// ─────────────────────────────────────────────────────────────
const ItemUse={
  power(id){const n=ITEMS[id].heal||0;return id==='berry'&&hasPerk('berry')?Math.round(n*1.5):n;},
  preview(id,b){const it=ITEMS[id];return it.heal&&(b.hp>0||it.revive||it.party)?Math.min(statsOf(b).hp,b.hp+this.power(id)):b.hp;},
  why(id,b){const it=ITEMS[id];if(!it||!hasItem(id))return'You have none left.';
    if(it.kind==='net')return'Swing it at a wild bug in battle.';
    if(it.kind==='boost')return'Save it for a battle.';
    if(it.sell)return`Shops pay ${it.sell} coins for it.`;
    if(it.repel)return G.repel>0?`Still working: ${G.repel} steps left.`:'';
    if(it.lure)return G.lure>0?`Still working: ${G.lure} steps left.`:'';
    if(it.party)return G.party.some(p=>p.status||p.hp<statsOf(p).hp)?'':'Everybody is already full.';
    if(it.kind==='key'&&!it.teach)return'Keep it safe.';
    if(!b)return'';
    const full=b.hp>=statsOf(b).hp;
    if(it.teach)return b.moves.includes(it.teach)?'Knows it already.':'';
    if(it.level)return b.lv>=MAX_LV?'Already as big as bugs get.':b.hp<=0?'Too worn out to grow.':'';
    if(it.revive)return b.hp<=0?'':'Wide awake already.';
    if(b.hp<=0)return`Worn out. Only ${ITEMS.jelly.name} helps.`;
    if(it.cure||it.heal>=9999)return b.status||!full?'':'Feeling fine already.';
    return full?'Already at full health.':'';},
  can(id,b){return !this.why(id,b);},
  apply(id,b){const no=this.why(id,b);if(no)return{ok:false,msg:no};const it=ITEMS[id],r={ok:true,msg:'',healed:0,learn:[],evo:null};
    if(!it.teach)addItem(id,-1);const n=b?bugName(b):'';                       // a scroll can be read again, so nobody gets stuck without the move
    if(it.repel){G.repel=it.repel;r.msg=`You smell terrible. ${it.repel} steps of peace.`;}
    else if(it.lure){G.lure=it.lure;r.msg='You smell delicious. Golden bugs approve.';}
    else if(it.party){healParty();r.msg='A feast! Everybody is up.';}
    else if(it.teach)r.learn=[it.teach];
    else if(it.level){const x=giveXP(b,xpNext(b.lv)-b.xp);r.learn=x.learned;r.evo=x.evo;r.msg=`${n} is level ${b.lv} now!`;}
    else{const was=b.hp,ill=b.status;b.hp=this.preview(id,b);if(it.cure||it.heal>=9999)b.status=null;r.healed=b.hp-was;r.msg=was<=0?`${n} is back on its feet!`:ill&&!b.status?`${n} feels much better.`:`${n} got back ${r.healed} HP.`;}
    return r;},
  /** Teach a move. With four already, 'learnmove' (battle/scene.js) asks which to forget and announces it. Resolves true if it was learned. */
  async learn(b,m){if(b.moves.includes(m))return true;
    if(b.moves.length>=4){const i=await Scenes.push('learnmove',{bug:b,move:m});if(!(i>=0))return false;b.moves[i]=m;return true;}
    b.moves.push(m);Sfx('fanfare');UI.toast(`${bugName(b)} learned ${m}!`);return true;},
  async settle(b,r){for(const m of r.learn)if(await this.learn(b,m)&&m===ITEMS.digscroll.teach)setFlag('taughtDig');
    if(r.evo){const from=b.id;await Scenes.push('evolve',{bug:b,into:r.evo});if(b.id===from)Rules.evolve(b,r.evo);for(const m of Rules.evoMoves(b,from))await this.learn(b,m);}},
};

// ─────────────────────────────────────────────────────────────
// 'party' — six big cards.
//   Scenes.push('party')                               look, reorder, use things
//   Scenes.push('party',{pick:b=>b.hp>0,title,must})   → index, or undefined for B (must: no way out)
//   Scenes.push('party',{item:'berry'})                keeps using that item until you've had enough
// Pick a bug up with A. A on another bug swaps them, A on the same bug opens its page.
// ─────────────────────────────────────────────────────────────
Scenes.register('party',{
  enter(a){this.pick=a.pick;this.item=a.item;this.must=a.must;this.title=a.title||(a.item?ITEMS[a.item].name:'YOUR TEAM');this.held=-1;this.pos={};this.hp={};this.hop={};if(a.item)UI.fresh(26);
    const first=this.item||this.pick?G.party.findIndex(b=>this.ok(b)):0;UI.setFocus('c'+(a.at||Math.max(0,first)),'party');},
  slot:i=>[6+(i%2)*236,44+Math.floor(i/2)*113],
  ok(b){return this.item?ItemUse.can(this.item,b):!this.pick||!!this.pick(b);},
  update(){for(const b of G.party){const u=b.uid;this.hp[u]=this.hp[u]===undefined||Math.abs(this.hp[u]-b.hp)<.6?b.hp:lerp(this.hp[u],b.hp,.12);if(this.hop[u])this.hop[u]--;}
    if(Page.busy(this)||this.working)return;const away=Input.tap&&this.held>=0;
    if(Input.pressed('b')||away){Input.tap=null;if(this.held>=0){this.held=-1;Sfx('back');}else if(this.must)Sfx('deny');else{Sfx('back');Scenes.pop();}}},
  async choose(i){const b=G.party[i],h=this.held;
    if(this.item)return this.useOn(b);
    if(this.pick){if(this.pick(b))Scenes.pop(i);return;}
    if(h<0){this.held=i;Sfx('pop');return;}
    this.held=-1;if(h===i){UI.setFocus('c'+await Scenes.push('summary',{i}),'party');return;}
    [G.party[h],G.party[i]]=[G.party[i],G.party[h]];Sfx('drop');},
  async useOn(b){const it=ITEMS[this.item],r=ItemUse.apply(this.item,b);if(!r.ok)return;this.working=true;
    if(!it.teach){for(const p of it.party?G.party:[b])this.hop[p.uid]=24;Sfx(it.level?'grow':it.party?'heal':'mend');UI.toast(r.msg);await Script.wait(44);}
    await ItemUse.settle(b,r);this.working=false;UI.fresh(it.level?26:14);
    if(!G.party.some(p=>ItemUse.can(this.item,p))){this.working=true;await Script.wait(24);if(Scenes.top===this)Scenes.pop();}},
  card(b,i){const[tx,ty]=this.slot(i),held=this.held===i,on=UI.isFocus('c'+i),ok=this.ok(b),out=b.hp<=0,w=232,h=108;
    // cards glide to their slot, so every swap explains itself
    const p=this.pos[b.uid]||(this.pos[b.uid]={x:tx,y:ty});p.x=lerp(p.x,tx,.3);p.y=lerp(p.y,ty,.3);if(Math.hypot(p.x-tx,p.y-ty)<.6){p.x=tx;p.y=ty;}
    const x=Math.round(p.x),y=Math.round(p.y)-(held?4+Math.round(Math.sin(UI.t*.14)*2):0),c=out?'#77727c':TYPES[BUGS[b.id].type].col,s=statsOf(b),tx2=x+104,bw=122;
    X.globalAlpha=.35;cutRect(x+2,y+(held?9:4),w,h,'#0c0e18',5);X.globalAlpha=1;
    cutRect(x,y,w,h,'#2a2030',5);if(on||held)cutRect(x+1,y+1,w-2,h-2,held?'#ffffff':'#f8c838',5);cutRect(x+4,y+4,w-8,h-8,out?'#d9d3c6':Page.SHEET,3);
    cutRect(x+4,y+4,96,h-8,mixHex(c,'#ffffff',.6),3);X.fillStyle=mixHex(c,'#ffffff',.42);X.fillRect(x+4,y+84,96,20);
    Page.bug(b,x+52,y+96,b.giant?1.72:1.5,{hop:Math.abs(Math.sin((this.hop[b.uid]||0)*.26))*12+(on&&!out?Math.max(0,Math.sin(UI.t*.13))*3:0)});if(b.gold)Page.star(x+80,y+10);if(b.giant){cutRect(x+4,y+h-24,48,20,'#2a2030',3);T('Giant',x+28,y+h-8,18,'#ffe89c','center');}if(!i){cutRect(x+4,y+4,34,20,'#2a2030',3);T('1st',x+21,y+20,18,'#ffe89c','center');}
    Page.fit(bugName(b),tx2,y+24,bw,20);Page.type(BUGS[b.id].type,tx2,y+30);T('Lv '+b.lv,x+w-8,y+45,20,INK,'right');
    if(ok&&this.item&&ITEMS[this.item].level)T(`Lv ${b.lv+1}?`,x+w-8,y+69,22,Page.GREEN,'right','bold');else Page.status(b,tx2,y+52);
    const hp=this.hp[b.uid]===undefined?b.hp:this.hp[b.uid],to=this.item&&ok?ItemUse.preview(this.item,b):b.hp;UI.hp(tx2+2,y+76,bw-4,hp/s.hp,7);
    if(to>b.hp&&!this.working){const a=Math.round((bw-4)*b.hp/s.hp),lw=textW(String(b.hp),20);X.globalAlpha=.55+Math.sin(UI.t*.12)*.35;X.fillStyle='#9cf088';X.fillRect(tx2+2+a,y+76,Math.round((bw-4)*to/s.hp)-a,7);X.globalAlpha=1;
      T(b.hp,tx2,y+99,20,Page.PEN);Page.glyph('arrow',tx2+lw+4,y+87,Page.GREEN);T(to,tx2+lw+22,y+99,20,Page.GREEN);T('/'+s.hp,tx2+bw,y+99,20,Page.PEN,'right');}
    else T(`${Math.round(hp)} / ${s.hp}`,tx2+bw,y+99,20,out?Page.RED:INK,'right');
    if(!ok){X.globalAlpha=.55;cutRect(x+4,y+4,w-8,h-8,'#8c8894',3);X.globalAlpha=1;}},
  draw(){const n=G.party.length,at=/^c\d$/.test(UI.focus.party)?G.party[+UI.focus.party[1]]:null;let act=-1;
    UI.backdrop('#3c5a48','#365240');UI.header(this.title,this.item?(ITEMS[this.item].teach?'':`×${G.bag[this.item]||0} left`):`${n} of ${PARTY_MAX}`);
    if(!n){UI.panel(GW/2-170,86,340,240,'card',{bg:'#dcebc8'});Page.bug({id:'pillbug'},GW/2,242,2);['This one is just passing through.'].forEach((l,i)=>T(l,GW/2,278+i*25,22,INK,'center'));}
    for(let i=n;n&&i<PARTY_MAX;i++){const[x,y]=this.slot(i);X.globalAlpha=.25;cutRect(x,y,232,108,'#10201a',5);X.globalAlpha=1;if(i===n)T('room for one more',x+116,y+60,20,'#a8c8b0','center');}
    // whatever is held is drawn last, so it floats over the others
    G.party.map((b,i)=>i).sort((a,b)=>(a===this.held)-(b===this.held)).forEach(i=>this.card(G.party[i],i));
    G.party.forEach((b,i)=>{const[x,y]=this.slot(i);if(UI.hit('c'+i,x,y,232,108,{sfx:this.ok(b)?'select':'deny'})&&!this.working&&this.ok(b))act=i;});
    if(this.held>=0){const i=this.held,b=G.party[i],go=(id,x,w,l,o)=>UI.btn(id,x,386,w,40,l,o),drop=()=>{this.held=-1;UI.setFocus('c'+i,'party');};
      if(go('see',12,106,'Look'))this.choose(i);
      if(go('first',128,108,'To front',{disabled:!i})){G.party.unshift(G.party.splice(i,1)[0]);drop();UI.setFocus('c0','party');Sfx('drop');}
      if(go('use',246,108,'Use item')){drop();Scenes.push('bag',{bug:b});}
      if(go('put',364,104,'Put back'))drop();
    }else{
      let msg='Pick two to swap them.';if(n===1)msg='Just the two of you, then.';if(!n)msg='No bugs yet. The world is full of them.';
      if(this.item)msg=(at&&ItemUse.why(this.item,at))||ITEMS[this.item].desc;else if(this.pick)msg=at&&!this.ok(at)?'Not this one.':'Which bug?';
      TO(msg,GW/2,398,20,'#f8f6e8','center','body','#1c3024',1);
      UI.footer([...(n?[['a',this.item?'Use':this.pick?'This one':'Choose']]:[]),...(this.must?[]:[['b',this.item?'Done':'Back']])]);}
    if(act>=0)this.choose(act);Page.end(this);},
});

// ─────────────────────────────────────────────────────────────
// 'summary' {i, list} — one bug as a collector's card. A turns it over, left/right goes to the next bug.
// Pops the index you ended on.
// ─────────────────────────────────────────────────────────────
Scenes.register('summary',{
  FRIEND:['just met','warming up to you','likes your hat','would share a leaf','rides in your pocket','kin'],
  enter(a){this.list=a.list||G.party;this.i=clamp(a.i||0,0,this.list.length-1);this.back=false;this.flip=0;this.slide=0;UI.setFocus('m0','summary');},
  go(d){const n=this.list.length;if(n<2)return;this.i=(this.i+d+n)%n;this.slide=d*14;Sfx('paper');UI.setFocus('m0','summary');},
  turn(){this.flip=16;Sfx('paper');},
  async rename(b){if(b.key&&b.nick==='KING'){Sfx('deny');UI.toast('He already knows his name.');return;}const v=await Scenes.push('naming',{bug:b,value:b.nick||'',max:12});if(v!==null)b.nick=v&&v!==BUGS[b.id].name?v:null;},
  update(){if(this.slide)this.slide-=Math.sign(this.slide);if(this.flip&&--this.flip===8)this.back=!this.back;
    if(Input.pressed('b')){Sfx('back');Scenes.pop(this.i);return;}
    const d=Page.swipe()||(Input.repeat('right')||Input.repeat('r')?1:Input.repeat('left')||Input.repeat('l')?-1:0);if(d)this.go(d);},
  draw(){const b=this.list[this.i],n=this.list.length;UI.backdrop('#4a4468','#423c5e');UI.header(this.back?'FIELD NOTES':'BUG CARD',n>1?`${this.i+1} of ${n}`:'');
    X.save();X.translate(GW/2+this.slide*Math.abs(this.slide),0);X.scale(this.flip?Math.max(.03,Math.abs(this.flip-8)/8):1,1);X.translate(-GW/2,0);
    Page.sheet(8,46,464,354);if(this.back)this.notes(b);else this.front(b);X.restore();
    if(this.back){if(UI.hit('m0',40,56,400,336,{sfx:'tick'}))this.turn();}
    else{if(UI.hit('nick',420,54,44,44))this.rename(b);b.moves.forEach((m,i)=>{if(UI.hit('m'+i,18,238+i*33,444,32,{sfx:'tick'})&&Page.again(this,'m'+i))this.turn();});}
    if(n>1){if(Page.arrow('prev',2,104,'left',{h:72,s:8,reach:[2,5,10,30]}))this.go(-1);if(Page.arrow('next',GW-36,104,'right',{h:72,s:8,reach:[10,5,2,30]}))this.go(1);}
    UI.footer([['a',UI.isFocus('nick')?'Give a nickname':'Turn over'],['b','Back']]);Page.end(this);},
  front(b){const s=statsOf(b),sp=BUGS[b.id],x=232,f=/^m\d$/.test(UI.focus.summary)?+UI.focus.summary[1]:0;
    cutRect(44,56,176,174,'#3b3040',3);cutRect(46,58,172,170,'#fff',2);Page.view(b.id,50,62,164,162,200);X.save();X.beginPath();X.rect(50,62,164,162);X.clip();Page.bug(b,132,202,b.giant?2.9:2.5);X.restore();if(b.giant){const t='Giant, '+Fish.mm(b.giant).replace('.0 ',' ');cutRect(50,204,textW(t,18)+16,20,'#2a2030',3);T(t,58,220,18,'#ffe89c');}Page.tape(112,50,40);
    Page.fit(bugName(b),x,78,182,24,INK,'left','bold');const pen=UI.isFocus('nick');cutRect(424,60,30,28,pen?'#2b3044':'#c8bc9c',4);cutRect(425,61,28,26,pen?'#f8c838':'#fffaea',4);Page.glyph('pencil',431,67,INK);if(b.gold)Page.star(56,68);
    const w=Page.type(sp.type,x,86);T('Lv '+b.lv,x+w+10,102,22,INK,'left','bold');if(!Page.status(b,x,110)&&b.nick)T(sp.name.toLowerCase(),x,124,20,Page.PEN);
    // each bar is measured against the strongest bug alive at this level, so a full bar always means "wow"
    const best=k=>Math.max(...DEX.filter(id=>id!=='king').map(id=>BUGS[id].base[k]))*2*b.lv/100+5,row=(l,y,v,c,t)=>{T(l,x,y+8,20,Page.PEN);UI.bar(x+38,y-3,82,9,v,c);T(t,x+204,y+8,20,INK,'right');},hp=b.hp/s.hp,top=b.lv>=MAX_LV,need=xpNext(b.lv);
    row('HP',142,hp,hp>.5?'#4cc850':hp>.22?'#f0b828':'#e8483c',`${b.hp}/${s.hp}`);row('ATK',161,s.atk/best('atk'),'#e8705a',s.atk);row('DEF',180,s.def/best('def'),'#e0a838',s.def);row('SPD',199,s.spd/best('spd'),'#58a0e8',s.spd);row('XP',218,top?1:b.xp/need,'#70c8f0',top?'max':`${need-b.xp} to go`);
    b.moves.forEach((m,i)=>Page.move(m,18,238+i*33,444,32,f===i));Page.fit((MOVES[b.moves[f]]||{}).desc||'',24,388,432,20,INK);},
  notes(b){const sp=BUGS[b.id],a=BUGART[b.id]||{},st=instar(b);
    Page.view(b.id,44,58,392,96,142);X.fillStyle='#3b3040';X.fillRect(44,154,392,2);
    // one picture per moult so far, each a bit bigger
    for(let i=0;i<=st;i++)Page.bug(b,240+(i-st/2)*110,146,1.5-(st-i)*.25);
    Page.fit(bugName(b),44,182,200,24,INK,'left','bold');if(a.latin)T(a.latin,436,181,20,Page.PEN,'right');
    const line=(l,v,y)=>{T(l,44,y,20,Page.RED);T(v,124,y,20);X.fillStyle=Page.LINE;X.fillRect(44,y+5,392,1);};
    line('Met',b.met?`at ${b.met}`:'somewhere along the way',208);
    line('Moults',st>1?'both done. Fully grown!':`${st} of 2. Next at level ${st?40:20}.`,232);
    line('Friend',this.FRIEND[clamp(Math.floor((b.kin||0)/20),0,5)],256);
    line('To grow',b.lv>=MAX_LV?'nothing left to learn':`${xpNext(b.lv)-b.xp} XP to level ${b.lv+1}`,280);
    T(a.fact?'In real life':'Lives',44,308,20,Page.RED);TW_(wrap(a.fact||sp.home,392,20).slice(0,3),44,332,22);},
});

// ─────────────────────────────────────────────────────────────
// 'bag' {bug} — five pockets. Left/right (or l/r, a swipe, or a tap) changes pocket.
// With `bug` set, things are used straight on that bug.
// ─────────────────────────────────────────────────────────────
Scenes.register('bag',{
  TABS:[['heal','HEAL','#e87878','No snacks left. Somebody has been snacking.'],['net','NETS','#70a8e8','Bare hands it is, then.'],['boost','BOOSTS','#e8a848','Nothing here but a coffee ring.'],['stuff','STUFF','#80b860','Pocket lint. Quite nice lint, though.'],['key','KEY','#a880d0','Nothing important yet. Give it a minute.']],
  enter(a){this.bug=a.bug;this.fizz=0;this.open(0);},
  open(i){this.tab=(i+this.TABS.length)%this.TABS.length;this.lid='it'+this.tab;UI.select(this.lid,UI.sel(this.lid),'bag');},
  /** What's in a pocket: {id} normally, {id,hatch} for something warm that you're carrying around */
  things(k){const has=f=>Object.keys(ITEMS).filter(id=>G.bag[id]&&f(ITEMS[id])).map(id=>({id})),net=i=>i.id==='bugnet';
    if(k==='stuff')return[...G.hatching.map(h=>({id:h.item,hatch:h})),...has(i=>i.kind==='field'||i.kind==='egg')];
    return has(i=>k==='net'?net(i)||i.kind===k:i.kind===k&&!net(i)).sort((a,b)=>net(b)-net(a));},
  update(){if(this.fizz)this.fizz--;if(Page.busy(this)||this.working)return;if(Input.pressed('b')){Sfx('back');Scenes.pop();return;}
    const d=Page.swipe()||(Input.repeat('right')||Input.repeat('r')?1:Input.repeat('left')||Input.repeat('l')?-1:0);if(d){this.open(this.tab+d);Sfx('paper');}},
  /** '' when Use would do something here and now */
  why(e){return e.id==='crumbrod'?'':e.hatch?'Keep walking and it will hatch.':e.id==='bugnet'?'Free, and it never runs out.':e.id==='goldcrumb'?'It works by itself whenever you fish.':ItemUse.why(e.id,this.bug);},
  async use(e){if(this.working)return;const it=ITEMS[e.id],here=it.repel||it.lure;if(this.why(e)){Sfx('deny');return;}if(e.id==='crumbrod'){await Scenes.push('fishlog');return;}
    if(!here&&!this.bug){await Scenes.push('party',{item:e.id});return;}
    const r=ItemUse.apply(e.id,this.bug);this.fizz=60;Sfx('mend');if(r.msg)UI.toast(r.msg,{life:180});if(here)return;
    this.working=true;await Script.wait(30);await ItemUse.settle(this.bug,r);this.working=false;UI.fresh(it.level?26:14);},   // a thumb still tapping has to rest before the next one is used up
  draw(){const[k,,tint,none]=this.TABS[this.tab],list=this.things(k),sel=clamp(UI.sel(this.lid),0,Math.max(0,list.length-1));let go=null;
    UI.backdrop('#7a4a34','#70422e');UI.header(this.bug?'FOR '+bugName(this.bug):'YOUR BAG',Page.coins(G.money));
    this.TABS.forEach(([,l,c],i)=>{const on=i===this.tab,x=10+i*92,y=on?46:51;cutRect(x,y,90,42,'#3b3040',4);cutRect(x+2,y+2,86,42,on?Page.SHEET:mixHex(c,'#3b3040',.3),3);if(on){X.fillStyle=c;X.fillRect(x+5,y+3,80,5);}T(l,x+45,y+(on?28:24),20,on?INK:'#fff','center',on?'bold':'body');if(UI.hit('tab'+i,x,44,90,38,{nofocus:true,sfx:'paper'}))go=i;});
    Page.sheet(8,82,464,318);X.fillStyle=Page.SHEET;X.fillRect(12+this.tab*92,80,86,6);       // the open pocket joins the page below
    if(list.length){X.fillStyle=Page.LINE;X.fillRect(280,94,1,294);}else{Page.bug({id:'pillbug'},240,230,2);wrap(none,300,22).forEach((l,i)=>T(l,240,274+i*26,22,Page.PEN,'center'));}
    const hit=UI.list(this.lid,26,92,240,300,list.length,(i,x,y,w,h,on)=>{const e=list[i],it=ITEMS[e.id],m=y+h/2;cutRect(x,y,w,h,on?'#2b3044':'#d8ccaa',4);cutRect(x+1,y+1,w-2,h-2,on?mixHex(tint,'#fff8d8',.6):'#fffaea',4);
      Page.item(e.id,x+26,m+(on?Math.round(Math.sin(UI.t*.12)*2):0),1.5);
      let right='×'+(G.bag[e.id]||0);if(k==='key')right='';if(e.id==='bugnet')right='free';if(e.hatch){right='';UI.bar(x+w-58,m-4,46,8,e.hatch.steps/e.hatch.need,'#f0b030');}
      T(right,x+w-10,m+7,22,INK,'right','bold');Page.fit(it.name,x+50,m+7,w-(e.hatch?118:right?64+textW(right,22,'bold'):60),20);if(on)UI.cursor(x-1,m);},{rowH:44});
    if(list.length){const e=list[sel];if(this.detail(e,tint)||(hit>=0&&Page.again(this,this.lid+':'+hit)))this.use(list[hit>=0?hit:sel]);UI.footer([...(this.why(e)?[]:[['a',e.id==='crumbrod'?'Fishing log':'Use']]),['b','Back']]);}else UI.footer([['b','Back']]);
    if(go!==null)this.open(go);Page.end(this);},
  /** Right-hand page: the thing itself, what it does, and a Use button or the reason there isn't one. */
  detail(e,tint){const it=ITEMS[e.id],cx=376,why=this.why(e);cutRect(cx-48,98,96,92,'#3b3040',4);cutRect(cx-46,100,92,88,mixHex(tint,'#ffffff',.6),3);Page.tape(cx-18,92);
    const wig=e.hatch&&UI.t%90<16?Math.round(Math.sin(UI.t*1.2)*3):0;Page.item(e.id,cx+wig,144+Math.round(Math.sin(UI.t*.06)*2),3);
    if(this.fizz)for(let i=0;i<9;i++){const p=((this.fizz+i*8)%60)/60;X.globalAlpha=p;Page.oval(cx+(hash2(i,2)-.5)*80,180-(1-p)*70,3,2,'#fff');X.globalAlpha=1;}
    const nm=wrap(it.name,176,20,'bold');nm.forEach((l,i)=>T(l,cx,214+i*21,20,INK,'center','bold'));let y=214+nm.length*21+4;for(const l of wrap(it.desc,176,20)){T(l,cx,y,20,INK,'center');y+=21;}
    if(e.id==='berry'&&hasPerk('berry'))T(`Straw hat: heals ${ItemUse.power(e.id)}!`,cx,y,20,Page.GREEN,'center');
    if(e.hatch)T(`${e.hatch.need-e.hatch.steps} steps to go`,cx,346,20,Page.RED,'center');
    if(!why)return UI.btn('use',cx-80,346,160,42,e.id==='crumbrod'?'Fishing log':'Use',{color:'#a8dc98',size:22,nofocus:true});
    const ls=wrap(why,176,20);ls.forEach((l,i)=>T(l,cx,388-(ls.length-1-i)*21,20,Page.PEN,'center'));return false;},
});
