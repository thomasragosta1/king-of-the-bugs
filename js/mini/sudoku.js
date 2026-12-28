'use strict';
// ─────────────────────────────────────────────────────────────
// sudoku.js — 'sudoku' (chapter 6), THE CUSTOMS FORM.
// Three pages of alien paperwork: one of each symbol in every row, column
// and box. Pages are text (PAGES below); the solver finds the answer.
// A wrong stamp bounces off, leaves a red smudge and rips the page part of
// the way across. The third one tears it in two (the last page is thin: there
// the second does), and the same page comes out of the printer with the
// symbols swapped round. Nobody says why it was wrong:
// the stamp it clashes with trembles, if there is one. After a torn page NAV
// wanders by and stamps one box; when the same page has torn three times he
// offers to stamp all of it.
//   Scenes.push('sudoku',{must:true}) → {win,score,max}. With must, a finished page is remembered and saved (flag c6_page).
// Customs (the rules, no drawing) is global so tests can check the pages.
// ─────────────────────────────────────────────────────────────

const Customs=(()=>{
  /** Symbols by letter; the index in this list is the value used everywhere else. */
  const SYMS=[
    {ch:'m',name:'mushroom',col:'#e0483c'},{ch:'b',name:'bug',col:'#3aa04c'},{ch:'s',name:'star',col:'#f0b020'},
    {ch:'p',name:'parcel',col:'#c08048'},{ch:'o',name:'planet',col:'#7868e0'},{ch:'c',name:'coffee',col:'#3c9cc0'}];
  /** box:[wide,high] of one box. rips: how many wrong stamps tear it in two. open/done = what the crew says; at = after that many stamps.
   *  Page 1 is a warm-up (5 of 6 boxes are plain at first sight). On page 2 only 2 are, on page 3 none: there you look for where a stamp can still go (tools/minis_u2.js, U.pages). */
  const PAGES=[
    {title:'SECTION A: GOODS',box:[2,2],rips:3,rows:['m.bs','sb..','p..b','b.pm'],
      open:[['eng','Nobody *finishes* this form. It isn\'t that sort of form.']],
      at:{2:[['eng','Careful. That ink is older than your moon.']],4:[['cmd','It is… filling it in. With *answers*.']]},
      done:[['eng','Page one. The last crew got that far.']]},
    {title:'SECTION B: MORE GOODS',box:[2,2],rips:3,rows:['..s.','..mb','..pm','.mbs'],
      open:[['cmd','There is a page *two*?'],['eng','There is always a page two.']],
      at:{3:[['eng','I\'m not nervous. *You\'re* nervous.']],6:[['eng','We don\'t even know if there *is* a page three.']]},
      done:[['cmd','Nobody has *ever* got to page three.']]},
    {title:'SECTION C: DO NOT READ',box:[3,2],rips:2,rows:['..so..','.o.c.s','bscmpo','ompbsc','.p.so.','..op..'],
      open:[['eng','Page three. It\'s… beautiful. And very *thin*.'],['cmd','The *coffee* was DOC. We don\'t talk about DOC.']],
      at:{4:[['cmd','It smells of paper. *Fresh* paper. I feel faint.']],8:[['eng','CMD. It\'s doing it. It\'s actually *doing* it.']],11:[['cmd','Nobody breathe.'],['eng','We don\'t breathe.']],13:[['eng','One box. ^One box.^ One box. One box.']]},
      done:[['cmd','A finished form. I\'ve only ever seen *drawings*.']]},
  ];
  /** Rows, columns and boxes as lists of cell numbers: [{kind,cells}] */
  function unitsOf(n,[bw,bh]){const u=[],seq=[...Array(n).keys()],across=n/bw;
    for(const i of seq){const bx=(i%across)*bw,by=Math.floor(i/across)*bh;
      u.push({kind:'row',cells:seq.map(j=>i*n+j)},{kind:'column',cells:seq.map(j=>j*n+i)},{kind:'box',cells:seq.map(j=>(by+Math.floor(j/bw))*n+bx+j%bw)});}
    return u;}
  /** Values that could still go in cell i of grid g without a clash */
  function candidates(p,g,i){const used=new Set();for(const u of p.units)if(u.cells.includes(i))for(const c of u.cells)if(g[c]>=0)used.add(g[c]);return[...Array(p.n).keys()].filter(v=>!used.has(v));}
  /** The empty cell with the fewest possibilities: [cell,candidates], or [-1] when full. */
  function tightest(p,g){let b=-1,bc=null;g.forEach((v,i)=>{if(v>=0)return;const c=candidates(p,g,i);if(!bc||c.length<bc.length){b=i;bc=c;}});return[b,bc];}
  /** Backtracking solver. Returns up to `max` solutions, so exactly one from solve(p) means the page is unique. */
  function solve(p,max=2){const g=p.given.slice(),out=[];
    (function rec(){if(out.length>=max)return;const[b,c]=tightest(p,g);if(b<0){out.push(g.slice());return;}for(const v of c){g[b]=v;rec();}g[b]=-1;})();
    return out;}
  /** Page k. turn: every symbol becomes the one that many further on (a fresh print is the same puzzle in other stamps). */
  function load(k,turn=0){const d=PAGES[k],n=d.rows.length,p={d,n,box:d.box,units:unitsOf(n,d.box),given:[...d.rows.join('')].map(c=>{const v=SYMS.findIndex(s=>s.ch===c);return v<0?v:(v+turn)%n;})};
    p.g=p.given.slice();p.sol=solve(p,1)[0];p.blanks=p.given.filter(v=>v<0).length;return p;}
  /** What symbol v in cell i runs into: the cells that already hold it in the same row, column or box. [] = nothing yet, and still wrong. null = it is right. */
  function clash(p,i,v){return p.sol[i]===v?null:[...new Set(p.units.filter(u=>u.cells.includes(i)).flatMap(u=>u.cells.filter(c=>p.g[c]===v)))];}
  /** The empty cell that helps most: once it is filled, the most others are plain. */
  function kindest(p){let b=-1,m=-1;p.g.forEach((v,i)=>{if(v>=0)return;const g=p.g.slice();g[i]=p.sol[i];const n=g.filter((v,c)=>v<0&&candidates(p,g,c).length===1).length;if(n>m){m=n;b=i;}});return b;}
  return{SYMS,PAGES,load,solve,clash,kindest};
})();

(()=>{
  const{SYMS,PAGES}=Customs,SCOPE='sudoku';
  const SHEET=[8,6,302,310],COL=318,COLW=154,RIP=63,LAST=3; // RIP: where the page rips, a line across it. LAST: how often the same page tears before NAV offers to do the rest of it
  const HM=[['It *bounced*.','*Hm.*','It didn\'t like that.'],['*Gently.*','It\'s hanging by a *corner*.','Stop. *Breathe.*']]; // ENG, at the first and the second rip
  const VOIDED=[['eng','We have *more*. We have *all* of them.'],['cmd','That page was older than *Saturn*.'],['eng','I liked that one.']];
  const LOST=['I\'m lost. Does this go *here?*','This isn\'t the *bathroom*.'];
  const INKY='#2c3a5c';

  // ── art ── symbols are 18×18, shown ×2
  const DRAW=[
    p=>{p.limb([[8.5,10],[8.5,15]],2.4,3,'#f4e6c8');for(let y=0;y<11;y++)for(let x=0;x<18;x++){const q=((x-8.5)/7.9)**2+((y-9.6)/8)**2;if(q<=1)p.set(x,y,q>.72&&(x>9||y>8)?'#a82838':x<7&&y<6&&q<.7?'#f87860':'#e0483c');}
      p.ell(6,6,1.5,1.4,'#fff4e8');p.ell(11.4,4.4,1.3,1.1,'#fff4e8');p.ell(13,8.6,1,.9,'#fff4e8');p.ell(8.8,9,.9,.6,'#fff4e8');p.set(7,13,'#5a3828');p.set(10,13,'#5a3828');p.outline('#5a1424');},
    p=>{for(const y of[6.5,10,13.5]){p.line(4,y,1.4,y+(y-10)*.4,'#1c5030');p.line(13,y,15.6,y+(y-10)*.4,'#1c5030');}p.line(7,3,5,1,'#1c5030');p.line(10,3,12,1,'#1c5030');p.ball(8.5,10.2,5.2,6,'#44b454',{spec:true});p.ball(8.5,4,2.8,2,'#2c6e44');p.line(8.5,6,8.5,16,'#1f6a38');for(const[x,y]of[[6,10],[11,10],[6.4,13.4],[10.6,13.4]])p.ell(x,y,.8,.8,'#1f6a38');p.outline('#0e3420');},
    p=>p.sprite(0,0,['........oo........','.......offo.......','.......offo.......','......offyyo......','......ofyyyo......','ooooooofyyyyoooooo','offfffffyyyyyyyyeo','.offfyyyyyyyyyyeo.','..offyyyyyyyyyeo..','...oyyyyyyyyyeo...','...oyyyyyyyyyeo...','..offyyyyyyyyyeo..','..offyyyyyyyyyeo..','..oyyyyyeeyyyyeo..','.offyyeeooeeyyeeo.','.oyeeeoo..ooeeeeo.','.oeoo........ooeo.','..o............o..'],{o:'#7a4408',f:'#fff0a0',y:'#f8c030',e:'#d88818'}),
    p=>{p.rect(2,7,14,9,'#d8a060');p.rect(13,7,3,9,'#b87c40');p.rect(2,14,14,2,'#b87c40');p.rect(1,4,16,4,'#f0c890');p.rect(1,7,16,1,'#a86c38');p.rect(7,4,4,12,'#4878d8');p.rect(7,4,1,12,'#88b0f8');p.rect(7,7,4,1,'#2c50a8');p.sprite(4,0,['.bb....bb.','b.cb..bc.b','bcccbbcccb','.bbb..bbb.'],{b:'#3464c4',c:'#88b0f8'});p.outline('#4a2a18');},
    p=>{p.limb([[1,13.4],[16,3.6]],1,1,'#f0a040');p.ball(8.5,9,5.6,5.6,'#7c6cec',{spec:true});p.clip();p.line(4,12,9,13.6,'#a99cf8');p.line(6,5,12,5,'#a99cf8');p.unclip();p.limb([[1,13.6],[6.5,12.4],[12.5,8.4],[16,4]],1,1,'#f8b850');p.outline('#2a1c60');},
    p=>{p.ring(14,10.6,2.6,2.8,'#d8ecf4',1.2);p.gpoly([[2,7],[14,7],[12.6,16],[3.6,16]],'#48a8cc',{from:[2,7],to:[14,16]});p.ell(8,7,5.6,1.7,'#e8f6fa');p.ell(8,7.2,4.4,1,'#5a3420');p.rect(4,11,8,1,'#8cd4ec');p.outline('#143c54');for(const x of[6,10])p.path([[x,4],[x-1,3],[x,2],[x-1,1]],'#7f9cac');},
  ];
  /** Symbol v centred on x,y */
  function drawSym(v,x,y,s=2){const w=18*s;X.drawImage(Arcade.art('form'+v,18,18,DRAW[v]),Math.round(x-w/2),Math.round(y-w/2),w,w);}
  const wallArt=()=>Arcade.art('formShip',240,216,p=>{const r=ramp('#46547c'),d=ramp('#2c3454');
    for(let y=0;y<216;y++)for(let x=0;x<240;x++){const u=x%40,v=(y+8)%36;p.set(x,y,u===0||v===0?d[1]:u===1||v===1?r[2]:(u===4||u===36)&&(v===4||v===32)?r[3]:mix32(r[1],d[2],y/300));}});
  const earthArt=()=>Arcade.art('formEarth',40,40,p=>{p.ball(20,20,18,18,'#3c88e0',{spec:true});p.clip();for(const[x,y,a,b]of[[13,13,7,5],[18,18,4,4],[29,24,6,7],[12,29,5,3]])p.ell(x,y,a,b,'#58b850');p.line(6,8,20,6,'#fff',2);p.line(16,24,30,20,'#e8f4ff',2);p.unclip();});
  /** What a wrong stamp leaves behind: a red smear */
  const blotArt=k=>Arcade.art('formBlot'+k,20,16,p=>{const c='#e0342c';p.limb(k>1?[[3,11],[16,5]]:[[4,5],[16,10]],3,4,c);p.ell(k>1?6:12,8,4,4,c);for(let i=0;i<7;i++)p.set(hash2(i,k)*20|0,hash2(i,k,3)*16|0,c);p.line(2,k>1?6:12,15,k>1?13:3,'#ff7a6c');});
  /** Alien small print: nonsense writing, the same every time */
  function smallPrint(x,y,n,seed){X.fillStyle='#a8b498';for(let i=0;i<n;i++)for(let k=0;k<4;k++){const h=hash2(i,k,seed);if(h>.35)X.fillRect(x+i*12+(k&1)*4,y+(k>>1)*4,h>.7?6:2,h>.5?2:4);}}

  Scenes.register('sudoku',{
    // mode: 'print' (page slides in) → ['nav' stamps] → 'play' ⇄ 'pick' (d-pad is on the stamps) → 'done' → 'tear' → 'print' …
    //       the third wrong stamp: 'void' (it tears in two) → 'print' with the same page in other stamps
    enter(a){const l=a.must&&flag('c6_page');this.must=!!a.must;Object.assign(this,{score:l?l.score:0,cap:null,queue:[],lastStamp:0,flash:null,hop:0,torn:0,wrongs:0,rip:0,hm:0,stamped:false,said:{}});
      this.load(l?l.k:0);this.setMode('print');Music('sudoku');},
    leave(){if(World.map)S.mapMusic();},
    /** again: the same page once more, after it tore */
    load(k,again){if(!again)this.mess=this.here=0;this.k=k;this.p=Customs.load(k,again?this.torn%(PAGES[k].rows.length-1)+1:0);this.born=this.p.g.map(()=>-99);this.blots={};this.filled=0;this.sel=this.p.g.indexOf(-1);this.wrong=this.rip=0;this.flash=null;},
    setMode(m){this.mode=m;this.mt=0;},
    get lastPage(){return this.k===PAGES.length-1;},
    get playing(){return this.mode==='play'||this.mode==='pick';},

    // ── what the crew says ──
    say(list){this.queue=list.slice();this.nextLine();},
    nextLine(){const q=this.queue.shift();if(q)this.cap={who:q[0],lines:wrap(q[1],346,22),n:0,t:0,len:q[1].replace(/[*~^]/g,'').length};},
    talk(){const c=this.cap;if(!c)return;c.t++;if(c.n<c.len){c.n=Math.min(c.len,c.n+1.1);if(c.t%5===0)Sfx('blip',{r:CAST[c.who].v});}else if(this.queue.length&&c.t>c.len/1.1+75)this.nextLine();},

    // ── play ──
    select(i){this.sel=i;UI.setFocus('c'+i,SCOPE);},
    /** From the grid to the stamps, for d-pad and A. Taps can use the stamps at any time. */
    toStamps(){if(this.p.g[this.sel]>=0){Sfx('deny');return;}this.setMode('pick');UI.setFocus('s'+this.lastStamp,SCOPE);Sfx('select');},
    /** Has stamp v been used as often as it can be? Then it is gray, and does nothing at all. */
    dry(v){return this.p.g.filter(q=>q===v).length>=this.p.n;},
    stamp(v){const p=this.p,i=this.sel,f=this.flash;if(p.g[i]>=0||this.dry(v)){Sfx('deny');return;}if(f&&f.i===i&&f.v===v)return; // a finger that taps twice makes one mistake, not two
      this.lastStamp=v;this.stamped=true;this.setMode('play');this.select(i);const no=Customs.clash(p,i,v);if(!no){this.place(i,v);return;}
      this.flash={i,v,cells:no,t:0};this.blots[i]=1+(this.wrongs++&1);this.mess+=5;Sfx('bounce',{r:.8});Sfx('paper',{r:.55});Input.buzz(30);Fx.shake(3,8);
      if(++this.wrong>=this.p.d.rips){this.torn++;this.here++;this.mess+=10;this.setMode('void');this.queue=[];}else this.say([['eng',HM[this.p.d.rips-this.wrong>1?0:1][this.hm++%3]]]);},
    place(i,v){const p=this.p,at=p.d.at[this.filled+1],nav=this.mode==='nav';p.g[i]=v;this.born[i]=this.t;this.filled++;delete this.blots[i];Sfx('stamp');Input.buzz(18);
      if(this.filled===p.blanks){this.setMode('done');this.hop=70;this.score+=Math.max(10,100-this.mess);this.say(nav?[['eng','He *finished* it. By being *lost*.']]:p.d.done);}
      else if(at&&!nav&&!this.said[at[0][1]]){this.said[at[0][1]]=1;this.say(at);}},
    async pause(){Sfx('open');if(await Dialog.choose(null,'The form will wait. It has waited *419 million years*.',['Keep going','Stop for now'],{cancel:0})===1)Scenes.pop({win:false,score:this.score,max:300});},

    /** Button presses are taken from UI.fire here rather than in draw(), so none is lost when two updates share a frame. */
    update(){
      if(Test.fast){if(this.t>2)Scenes.pop({win:true,score:1,max:300});return;}
      const hintA=UI.fire==='_f_a',id=hintA?UI.focus[SCOPE]:UI.fire,go=!!id||Input.pressed('a')||!!Input.tap,back=Input.pressed('b')||Input.pressed('start')||id==='_f_b';UI.fire=null; // _f_a, _f_b: the footer hints, tapped
      this.mt++;this.talk();if(this.hop>0)this.hop--;if(this.flash&&++this.flash.t>50)this.flash=null;this.rip+=clamp(this.wrong/this.p.d.rips-this.rip,0,.04);
      if(this.playing)this.updatePage(id,back,hintA||Input.held('a'));else this['update_'+this.mode](id==='go'||back,go);
    },
    update_print(){if(this.mt===1){Sfx('paper',{r:.7});if(!this.mess)this.say(this.p.d.open);}if(this.mt<(this.mess?32:44))return;
      if(!this.mess){this.setMode('play');this.select(this.sel);}else if(this.here>=LAST)this.ask();else this.letNav(false);},
    letNav(all){this.all=all;this.setMode('nav');this.say([['nav',all?'I took a wrong turn. I\'m *inside* the form.':LOST[(this.torn-1)%LOST.length]]]);},
    /** The third time the same page has torn he offers. Whoever only presses A says no. */
    async ask(){this.setMode('ask');const c=await Dialog.choose('nav','I think I can get out *through the form*. May I?',['I can do this','After you'],{cancel:0});if(Scenes.top===this)this.letNav(c===1);},
    update_ask(){},
    /** NAV wanders over the page. He leaves one stamp behind, or every single one. */
    update_nav(){const all=this.all,p=this.p,i=Customs.kindest(p);if(this.mt===20)this.sel=i;if(this.mt<(all?60:44)||(all&&this.mt%9))return;
      this.sel=i;this.place(i,p.sol[i]);if(!all&&this.mode==='nav'){this.setMode('play');this.select(p.g.indexOf(-1));}},
    /** The page tears in two: the rip runs through, VOID comes down on the lower half, and that drops out of the picture */
    update_void(){if(this.mt===1)Sfx('paper',{r:.4});if(this.mt===12){Sfx('slam');Fx.shake(5,12);this.say([VOIDED[Math.min(this.torn,VOIDED.length)-1]]);}if(this.mt===36)Sfx('fall',{v:.5});if(this.mt>=72){this.load(this.k,true);this.setMode('print');}},
    update_done(_,go){const last=this.lastPage;if(this.mt===26){Sfx('slam');Fx.shake(last?10:5,last?40:16);if(last)this.queue.push(['eng','What happens now?'],['cmd','I don\'t know. Nobody has EVER...']);}
      if(last&&this.mt>30&&this.mt%50===0)Sfx('alarm');
      if(this.mt>(last?480:170)||(go&&this.mt>(last?120:60))){if(last)Scenes.pop({win:true,score:this.score,max:300});else this.setMode('tear');}},
    update_tear(){if(this.mt===1)Sfx('paper');if(this.mt>=30){this.load(this.k+1);if(this.must){setFlag('c6_page',{k:this.k,score:this.score});S.save();}this.setMode('print');}},
    updatePage(id,back,withA){const f=UI.focus[SCOPE],pick=this.mode==='pick';if(!pick&&f&&f[0]==='c')this.sel=+f.slice(1);
      if(back){if(pick){Sfx('back');this.setMode('play');this.select(this.sel);}else this.pause();return;}
      if(id&&id[0]==='s')this.stamp(+id.slice(1));
      else if(id&&id[0]==='c'){if(withA)this.toStamps();else{this.setMode('play');this.select(+id.slice(1));Sfx('tick');}} // A opens the stamps, a tap only chooses the box
    },

    // ── drawing ──
    draw(){
      X.drawImage(wallArt(),0,0,GW,GH);this.drawCrew();
      const m=this.mode,t=this.mt,off=m==='print'?(1-ease.out(t/(this.mess?28:40)))*330:m==='tear'?-ease.in(t/28)*340:0;
      X.save();X.beginPath();X.rect(0,0,GW,318);X.clip();
      if(m==='void'&&this.rip>=.98){const[x,y,w,h]=SHEET,up=ease.in((t-52)/20)*90,d=Math.max(0,t-34);
        X.save();X.translate(x+20,RIP);X.rotate(d*d*.00045);X.translate(-x-20,-RIP+Math.round(d*d*.22));this.rippedAt(1,x,y,w,h);this.drawSheet();if(t>12)this.drawSeal(x+w/2,y+h/2+22,t-12,'VOID');X.restore(); // the lower half hangs by its left corner, then goes
        X.save();X.translate(0,-Math.round(up));this.rippedAt(0,x,y,w,h);this.drawSheet();X.restore();}
      else{X.translate(m==='tear'?t*2:0,Math.round(off));this.drawSheet();if(this.rip>0)this.drawRip();}
      X.restore();
      this.drawStamps();this.drawSpeech();
      UI.footer(m==='pick'?[['a','Stamp it'],['b','Back']]:m==='play'?this.stamped?[['b','Pause']]:[['a','Pick a stamp'],['b','Pause']]:m==='done'?[['a','Go on']]:[]);
      if(Dialog.active)UI.items=[]; // while the pause question is up, A and taps belong to it, not to the page underneath
    },
    /** Where cell i is: [x,y,size] */
    cellAt(i){const n=this.p.n,s=n===4?54:40;return[SHEET[0]+(SHEET[2]-s*n)/2+(i%n)*s,(n===4?92:71)+Math.floor(i/n)*s,s];},
    /** Where stamp v is: [x,y,w,h] */
    stampAt(v){const h=this.p.n===4?102:66;return[COL+(v%2)*79,104+Math.floor(v/2)*(h+6),75,h];},
    /** The rip is always the same line: its height at x */
    ripY(x){return RIP+Math.round((hash2(x>>3,5)-.5)*7);},
    /** Keep only one side of the rip: side 1 = below it */
    rippedAt(side,x,y,w,h){X.beginPath();X.moveTo(x-9,side?y+h+20:y-20);for(let i=0;i<=w+16;i+=8)X.lineTo(x-8+i,this.ripY(i)+(side?2:-1));X.lineTo(x+w+20,side?y+h+20:y-20);X.closePath();X.clip();},
    /** As far as the page has ripped: from the right-hand edge, wide open there and thin at the tip */
    drawRip(){const[x,,w]=SHEET,n=Math.round((w+4)*this.rip/2);for(const[c,e]of[['#fffef8',2],['#2a3252',0]]){X.fillStyle=c;for(let k=0;k<n;k++){const at=w+4-k*2,q=(at+8)/8,y=Math.round(lerp(this.ripY(Math.floor(q)*8),this.ripY(Math.floor(q)*8+8),q%1)),h=2+Math.round((n-k)/n*(2+this.rip*5));X.fillRect(x+at-2,y-e-(h>>1),2,h+e*2);}}},
    /** The window at the top right, with the three aliens watching */
    drawCrew(){const x=COL,y=6,w=COLW,h=92,end=this.mode==='done'&&this.lastPage&&this.mt>30;cutRect(x,y,w,h,'#161a30',6);cutRect(x+3,y+3,w-6,h-6,'#8c9cc4',5);cutRect(x+6,y+6,w-12,h-12,'#0c0e22',4);
      X.save();X.beginPath();X.rect(x+6,y+6,w-12,h-12);X.clip();
      for(let i=0;i<26;i++){const sx=x+w-((hash2(i,1)*w+this.t*(.1+hash2(i,2)*.3))%w),sy=y+8+hash2(i,3)*(h-16);X.globalAlpha=.4+.5*Math.abs(Math.sin(this.t*.03+i));X.fillStyle=i%5?'#fff':'#ffe0a0';X.fillRect(sx|0,sy|0,2,2);}
      X.globalAlpha=1;X.drawImage(earthArt(),x+w-78,y+16,80,80);X.scale(2,2);
      ['eng','cmd','nav'].forEach((id,i)=>{const jump=this.hop>0?Math.abs(Math.sin((this.hop+i*9)*.18))*7:0,talking=this.cap&&this.cap.who===id&&this.cap.n<this.cap.len;
        const dir=end?DIRN[Math.floor(this.t/9+i)%4]:id==='nav'&&!talking&&!jump?DIRN[Math.floor(this.t/70)%4]:'down'; // NAV is never quite sure which way to face
        Chars.draw(X,'alien_'+id,(x+30+i*47)/2,(y+h-6)/2-jump-(talking&&this.t%16<8?1:0),dir,jump||end?1+(this.t>>3)%2:0,{t:this.t});});
      X.restore();if(end&&Math.floor(this.mt/18)%2){X.globalAlpha=.28;X.fillStyle='#ff3030';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}},

    drawSheet(){const[x,y,w,h]=SHEET,p=this.p,n=p.n;
      if(!this.lastPage){X.fillStyle='#c0c6a8';X.fillRect(x+5,y+5,w,h-1);}else{X.fillStyle='rgba(8,10,30,.4)';X.fillRect(x+4,y+4,w,h);}
      X.fillStyle='#f6f7e6';X.fillRect(x,y,w,h);X.fillStyle='#e4f0d6';for(let i=0;i<h;i+=32)X.fillRect(x+16,y+i,w-32,Math.min(16,h-i)); // striped printer paper with holes down the sides
      X.fillStyle='#d4d8c0';X.fillRect(x+15,y,1,h);X.fillRect(x+w-16,y,1,h);for(let i=6;i<h-8;i+=16){cutRect(x+4,y+i,8,8,'#4a5474',2);cutRect(x+w-12,y+i,8,8,'#4a5474',2);}
      H('FORM 419-M',x+26,y+24,12,INKY);T(`Page ${this.k+1} of ${PAGES.length}`,x+w-26,y+25,20,INKY,'right');X.fillStyle=INKY;X.fillRect(x+26,y+31,w-52,2);
      T(p.d.title,x+26,y+50,20,'#7a4058');if(!this.k)T('One of each. Everywhere.',x+w/2,y+77,18,INKY,'center');else if(n===4)smallPrint(x+30,y+67,20,this.k+3);
      const[gx,gy,s]=this.cellAt(0),sel=this.sel,fl=this.flash;
      cutRect(gx-5,gy-5,s*n+10,s*n+10,INKY,3);
      for(let i=0;i<n*n;i++){const[cx,cy]=this.cellAt(i),mx=cx+s/2,my=cy+s/2,v=p.g[i],given=p.given[i]>=0,hot=fl&&fl.t<20&&fl.cells.includes(i);
        X.fillStyle=given?'#d6dcc8':'#fffef6';X.fillRect(cx+1,cy+1,s-2,s-2);if(this.blots[i]){X.globalAlpha=.5;X.drawImage(blotArt(this.blots[i]),mx-20,my-16,40,32);X.globalAlpha=1;}
        if(v>=0){const age=this.t-this.born[i],wave=this.mode==='done'?Math.sin(clamp((this.mt-8-(i%n+Math.floor(i/n))*4)/16,0,1)*Math.PI)*7:0,wig=hot?Math.sin(fl.t*1.3)*4*(1-fl.t/24):0;
          if(age<14){X.globalAlpha=1-age/14;X.strokeStyle=SYMS[v].col;X.lineWidth=2;X.strokeRect(mx-14-age,my-14-age,28+age*2,28+age*2);X.globalAlpha=1;}drawSym(v,mx+wig,my-wave,age<4?4:age<8?3:2);}
        else if(i!==sel||!this.playing){X.fillStyle='#c4c8b4';for(let k=0;k<3;k++)X.fillRect(mx-7+k*6,my-1,2,2);}
        if(this.mode!=='void')UI.hit('c'+i,cx,cy,s,s,{nofocus:this.mode!=='play'});}
      // thumbs are wider than boxes: an empty box also listens a little way into the filled boxes around it
      if(this.playing&&Input.mode==='touch')for(let i=0;i<n*n;i++)if(p.g[i]<0){const[cx,cy]=this.cellAt(i),c=i%n,q=Math.floor(i/n),e=(ok,j)=>ok&&p.g[j]<0?-3:9,l=e(c>0,i-1),u=e(q>0,i-n);
        UI.hit('c'+i,cx-l,cy-u,s+l+e(c<n-1,i+1),s+u+e(q<n-1,i+n),{nofocus:true});}
      X.fillStyle=INKY;for(let i=p.box[0];i<n;i+=p.box[0])X.fillRect(gx+i*s-2,gy,4,n*s);for(let i=p.box[1];i<n;i+=p.box[1])X.fillRect(gx,gy+i*s-2,n*s,4);
      if(this.playing)this.drawCursor();
      if(this.mode==='done'&&this.mt>18)this.drawSeal(x+w/2,y+h/2+14,this.mt-18);
    },
    drawCursor(){const[cx,cy,s]=this.cellAt(this.sel),mx=cx+s/2,my=cy+s/2,b=Math.round(Math.sin(this.t*.12)*1.5),fl=this.flash,f=UI.focus[SCOPE]||'';
      for(const[c,w]of[['#1c2030',6],[this.mode==='pick'||f[0]==='c'?'#f8b820':'#c8c0a0',3]]){X.strokeStyle=c;X.lineWidth=w;X.strokeRect(cx+1-b,cy+1-b,s-2+b*2,s-2+b*2);}
      if(fl&&fl.i===this.sel){X.globalAlpha=clamp(2-fl.t/20,0,1);drawSym(fl.v,mx+Math.sin(fl.t*.8)*5*(1-fl.t/50),my-Math.max(0,fl.t-22)*1.4);X.globalAlpha=1;} // the wrong stamp wiggles, then floats off
      else if(this.mode==='pick'&&f[0]==='s'){X.globalAlpha=.45;drawSym(+f.slice(1),mx,my);X.globalAlpha=1;}},
    /** The big red rubber stamp on a finished page, or on a torn one */
    drawSeal(cx,cy,t,txt=this.lastPage?'ACCEPTED':'CHECKED'){const w=textW(txt,24,'head')+40,k=t<8?3-ease.out(t/8)*2:1;X.save();X.translate(cx,cy);X.rotate(-.12);X.scale(k,k);X.globalAlpha=Math.min(1,t/5);
      for(const[o,c]of[[0,'#c8302c'],[4,'#fff4ea'],[7,'#c8302c'],[9,'#fff4ea']])cutRect(-w/2+o,-32+o,w-o*2,64-o*2,c,5);H(txt,0,12,24,'#c8302c','center');X.restore();},

    /** The stamps, down the right-hand side. One whose symbol is on the page as often as it can be has run dry. */
    drawStamps(){const p=this.p,pick=this.mode==='pick';
      for(let v=0;v<p.n;v++){const[x,y,w,h]=this.stampAt(v),dry=this.dry(v),on=pick&&UI.isFocus('s'+v),dy=on?-2:0;
        cutRect(x,y+3,w,h-1,'#12162a',5);cutRect(x,y+dy,w,h,on?'#f8c838':'#2b3044',5);cutRect(x+3,y+3+dy,w-6,h-6,dry?'#b8bccc':'#fffaf0',4);X.globalAlpha=dry?.35:1;drawSym(v,x+37,y+h/2+dy,p.n===4?3:2);X.globalAlpha=1;
        UI.hit('s'+v,x,y,w,h,{nofocus:!pick});}},
    drawSpeech(){const c=this.cap;if(!c)return;const who=CAST[c.who],n=c.lines.length;cutRect(6,320,84,84,'#262a3c',5);cutRect(10,324,76,76,'#5ab8b0',3);Dialog.pic(who.sprite,10,324,{t:this.t,n:c.n,pages:[c.lines],i:0});
      cutRect(10,382,76,18,'rgba(18,22,42,.85)',1);T(who.name,48,397,18,'#fff','center','bold');UI.panel(94,320,380,84,'box');Dialog.rich(c.lines,112,n>2?341:n>1?355:368,Math.floor(c.n),c.t);},

  });
})();
