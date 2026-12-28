'use strict';
// ─────────────────────────────────────────────────────────────
// dialog.js — the text box. Typewriter text, portraits, choices.
// Inline style: *key words* ~dreamy wave~ ^shaking^  {name} = player's name  {he|she} = for the guy | for the girl (heShe in core/ui.js)
// ─────────────────────────────────────────────────────────────
/** Display names, portrait ids and voice pitch per speaker. Chapters may add their own. */
const CAST={
  marshall:{name:'DR. MARSHALL',sprite:'doctor',v:.8},fern:{name:'NURSE FERN',sprite:'nurse',v:1.15},jesse:{name:'JESSE',sprite:'jesse',v:1.05},pip:{name:'BUG KID PIP',sprite:'pip',v:1.6},margo:{name:'HIKER MARGO',sprite:'margo',v:.9},
  clyde:{name:'BOATMAN CLYDE',sprite:'clyde',v:.75},barb:{name:'BARB',sprite:'barb',v:1.1},sal:{name:'POND KING SAL',sprite:'sal',v:.85},tomi:{name:'SCOUT TOMI',sprite:'tomi',v:1.4},iris:{name:'MYCOLOGIST IRIS',sprite:'iris',v:1.2},pig:{name:'TRUFFLE PIG',sprite:'pig',v:.6},
  seventeen:{name:'OLD SEVENTEEN',sprite:'bug:cicada',v:.65},nora:{name:'BEEKEEPER NORA',sprite:'nora',v:1.15},august:{name:'BEEKEEPER AUGUST',sprite:'august',v:.85},queenbee:{name:'QUEEN BEE',sprite:'bug:queenbee',v:.9},
  cmd:{name:'CMD',sprite:'alien_cmd',v:.7},nav:{name:'NAV',sprite:'alien_nav',v:1.3},eng:{name:'ENG',sprite:'alien_eng',v:1},stranger:{name:'STRANGER',sprite:'alien_cmd',v:.55},rax:{name:'WANDERER RAX',sprite:'rax',v:.75},zara:{name:'DUNE SCOUT ZARA',sprite:'zara',v:1.2},
  joad:{name:'CAMEL MAN JOAD',sprite:'joad',v:.6},steinbeck:{name:'STEINBECK',sprite:'camel',v:.4},felix:{name:'DR. FELIX OKAFOR',sprite:'felix',v:1},deet:{name:'DEET',sprite:'deet',v:.8},nella:{name:'NELLA',sprite:'nella',v:1.3},winks:{name:'CORDELIA WINKS',sprite:'winks',v:.95},
  elrey:{name:'EL REY HÉRCULES',sprite:'elrey',v:.6},antqueen:{name:'HER MANYNESS',sprite:'bug:antqueen',v:.8},mother:{name:'mother',sprite:'mother',v:.5},auditor:{name:'THE AUDITOR',sprite:'auditor',v:.45},pettibone:{name:'MR. PETTIBONE',sprite:'pettibone',v:.9},doc:{name:'DOC',sprite:'doc',v:.8},king:{name:'KING',sprite:'bug:king',v:1.9},
  you:{name:'',sprite:'player',v:1},
};
const Dialog={
  active:null,PER:3,
  /** Letters per frame for the three text speeds in Options */
  SPEED:[.8,2,5],get speed(){return this.SPEED[Opts.textSpeed]||this.SPEED[1];},
  /** Frames since you took hold of A, B or the screen while somebody was talking. Holding hurries the text and turns the pages, but it never answers a question.
   *  What was already down when the talk began (a run button, a finger on the road) doesn't count. */
  grip:0,_touch:false,_seen:0,
  hold(){const f=!!Input.hold;if(!f&&!Input.held('a')&&!Input.held('b'))this.grip=0;else if(this.grip||Input.pressed('a')||Input.pressed('b')||(f&&!this._touch))this.grip++;this._touch=f;this._seen=UI.t;return this.grip;},
  /** Show pages from one speaker. Resolves when the last page is dismissed. */
  say(who,text,o={}){const e=typeof World!=='undefined'&&World.map&&typeof who==='string'?World.ent(who):null,c=CAST[who]||(e&&{name:(e.def&&e.def.name)||'',sprite:e.sprite,v:(e.def&&e.def.voice)||.9+hash2(who.length,who.charCodeAt(0))*.5})||{name:who||'',v:1};
    const nm=o.name!==undefined?o.name:who==='you'?G.name:c.name,pic=o.pic===undefined?(who?c.sprite:null):o.pic,big=o.big||null,w=pic&&!big?338:432,pages=[];
    for(const t of Array.isArray(text)?text:[text]){const ls=wrap(t,w,22);let open='';for(let i=0;i<ls.length;i+=this.PER){const pg=ls.slice(i,i+this.PER);if(open)pg[0]=open+pg[0];for(const ch of ls.slice(i,i+this.PER).join(''))if(ch==='*'||ch==='~'||ch==='^')open=open===ch?'':ch;pages.push(pg);}} // a *phrase* cut by the page turn stays coloured on the next page
    if(UI.t-this._seen>30){this.grip=0;this._touch=!!Input.hold;}return new Promise(res=>{this.active={k:'say',who:nm,pic:big?null:pic,big,mood:o.mood,pages,i:0,n:0,t:0,v:c.v||1,res,auto:o.auto,choices:o.choices||null,sel:o.sel||0,cancel:o.cancel,style:o.style,hold:0};});},
  /** o.sel: the answer that is marked at first. -1: none, for a question that is never asked again. A means nothing until somebody has moved to an answer; a finger goes straight to one. o.cancel: what B answers */
  choose(who,text,choices,o={}){return this.say(who,text||'',Object.assign({choices:choices.map(c=>typeof c==='string'?plain(c):c&&c.t?Object.assign({},c,{t:plain(c.t)}):c)},o));},
  len(a){return a.pages[a.i]?a.pages[a.i].join('').replace(/[*~^]/g,'').length:0;},
  finish(v){const a=this.active;this.active=null;if(a.big)Reveal.end(a);Input.edge={};a.res(v);},
  update(){const a=this.active,grip=this.hold();a.t++;if(Reveal.hold(a)){a.n=Math.min(this.len(a),a.n+1);Input.tap=null;return;}const L=this.len(a),last=a.i>=a.pages.length-1,fast=typeof Test!=='undefined'&&Test.fast;
    if(a.n<L){const o=Math.floor(a.n);a.n=Math.min(L,a.n+this.speed*(grip>12?4:1));if(Math.floor(a.n)>o&&a.t%4===0&&a.pages[a.i].join('').trim())Sfx('blip',{r:a.v});if(Input.pressed('a')||Input.pressed('b')||Input.tap||fast){a.n=L;Input.tap=null;if(!fast)return;}}
    if(a.n<L)return;
    if(a.choices&&last){const ch=a.choices;if(fast){this.finish(Test.pick(a));return;}a.up=(a.up||0)+1; // how long the answers have been up. Somebody hurrying through the talk hasn't chosen yet: no press counts for the first quarter of a second, and none after that until the presses stop coming
      const press=Input.pressed('a')||Input.pressed('b')||Input.tap,early=press&&(a.up<=15||a.up-(a.rush||-99)<=18);if(early)a.rush=a.up;
      if(a.up===1)a.late=!!Input.hold;else if(!Input.hold&&!Input.tap)a.late=false; // a finger that was down before the answers came doesn't choose one when it lets go
      for(const d of['up','down'])if(Input.repeat(d)){a.sel=a.sel<0?(d==='down'?0:ch.length-1):(a.sel+(d==='down'?1:-1)+ch.length)%ch.length;Sfx('tick');}
      if(Input.tap&&(early||a.late)){Input.tap=null;a.late=false;return;}
      if(Input.tap&&a.rects){const i=a.rects.findIndex(r=>Input.tap.x>=r[0]&&Input.tap.x<=r[0]+r[2]&&Input.tap.y>=r[1]&&Input.tap.y<=r[1]+r[3]);Input.tap=null;if(i>=0){Sfx('select');this.finish(i);return;}}
      if(Input.pressed('a')&&a.sel<0){if(!early)Sfx('deny');}else if(Input.pressed('a')&&!early){Sfx('select');this.finish(a.sel);return;}
      // B takes the way out if there is one. If not, it moves to the last answer, which is usually the no.
      if(Input.pressed('b')&&!early){if(a.cancel!==undefined){Sfx('back');this.finish(a.cancel);}else if(a.sel!==ch.length-1){a.sel=ch.length-1;Sfx('tick');}else Sfx('deny');}return;}
    a.hold++;if(Input.pressed('a')||Input.pressed('b')||Input.tap||fast||(a.auto&&a.hold>a.auto)||(grip>20&&a.hold>6)){Input.tap=null;if(last){if(!a.auto)Sfx('next');this.finish();}else{a.i++;a.n=0;a.hold=0;Sfx('next');}}},
  draw(){const a=this.active;if(a.big)Reveal.draw(a);const h=100,y=GH-h-8;let x=8,w=GW-16;if(a.pages.length&&(!a.choices||a.pages[0].length>1||a.pages[0][0]!=='')){   // no words: only the answers. Nobody waits for a press on an empty screen
      if(a.style==='card'){X.fillStyle='rgba(8,8,16,.75)';X.fillRect(0,0,GW,GH);}
      UI.panel(x,y,w,h,'box');let tx=x+22;if(a.pic){const px=x+12,py=y+10;cutRect(px,py,80,80,'#262a3c',4);cutRect(px+2,py+2,76,76,'#b8d0e8',3);this.pic(a.pic,px+2,py+2,a);tx=x+104;}
      if(a.who){const nw=textW(a.who,18,'bold')+24,nx=a.pic?x+100:x+14;cutRect(nx,y-13,nw,24,'#262a3c',4);cutRect(nx+2,y-11,nw-4,20,(FRAMES[Opts.frame]||FRAMES[0])[0],3);T(a.who,nx+nw/2,y+5,18,'#fff','center','bold');}
      this.rich(a.pages[a.i],tx,y+(a.who?36:33),Math.floor(a.n),a.t);
      if(a.n>=this.len(a)&&!(a.choices&&a.i>=a.pages.length-1)){const b=Math.sin(a.t*.16)*2;X.fillStyle='#e8483c';X.beginPath();X.moveTo(GW-34,y+h-20+b);X.lineTo(GW-20,y+h-20+b);X.lineTo(GW-27,y+h-11+b);X.fill();}}
    if(a.choices&&a.i>=a.pages.length-1&&a.n>=this.len(a)){const ch=a.choices,cw=Math.max(110,...ch.map(c=>textW(c,22)))+56,rh=Input.mode==='touch'?Math.min(50,Math.floor((GH-h-48)/ch.length)):32,chh=ch.length*rh+20,cx=GW-cw-10,cy=Math.max(8,GH-h-20-chh);UI.panel(cx,cy,cw,chh,'box');a.rects=ch.map((c,i)=>{const ry=cy+10+i*rh;if(i===a.sel){cutRect(cx+12,ry+1,cw-24,rh-2,'#f8d878',3);UI.cursor(cx+22,ry+rh/2);}T(c,cx+36,ry+(rh>>1)+7,22,INK);return[cx+8,ry,cw-16,rh];});}},
  /** Portrait: 'bug:ID' for bugs, 'item:ID', otherwise a character id */
  pic(id,x,y,a){id=id.replace(/^(mini|big):/,'bug:');X.save();X.beginPath();X.rect(x,y,76,76);X.clip();if(id.startsWith('bug:')){X.fillStyle='#cfe6b8';X.fillRect(x,y,76,76);const[bid,gd]=id.slice(4).split(':'),im=BugArt.get(bid,{frame:Math.floor(a.t/24)%2,gold:!!gd});X.drawImage(im,x+38-im.width/2*1.15,y+38-im.height/2*1.15,im.width*1.15,im.height*1.15);}else if(id.startsWith('item:')){const im=ItemArt.get(id.slice(5));X.drawImage(im,x+14,y+14,48,48);}else{const talking=a.n<this.len(a),im=Chars.portrait(id,{mood:a.mood,talk:talking&&Math.floor(a.t/5)%2,blink:a.t%150>144});if(im)X.drawImage(im,x,y,76,76);}X.restore();},
  rich(lines,x,y,n,t){let st='',c=0;X.textAlign='left';for(let li=0;li<lines.length;li++){let cx=x;for(const ch of lines[li]){if(ch==='*'||ch==='~'||ch==='^'){st=st===ch?'':ch;continue;}if(c++>=n)return;let dy=0,dx=0,col=INK;if(st==='*')col='#c8372c';else if(st==='~'){dy=Math.sin(t*.12+cx*.08)*2;col='#5a58b8';}else if(st==='^'){dx=rnd(-1,1);dy=rnd(-1,1);}T(ch,cx+dx,y+li*26+dy,22,col);cx+=X.measureText(ch).width;}}},
};
