'use strict';
// ─────────────────────────────────────────────────────────────
// crests.js — a close look at the crests.
//   Scenes.push('crests',{i})   opened at crest number i, 0..7. Reached by tapping one in the menu.
// Who gave it to you, what it is, which bugs belong to that court, and the team you won it with (G.crestTeam, kept by
// s.crest since 2.3; for a crest won before that the court gets the room). One you haven't won yet is only a shadow.
// ─────────────────────────────────────────────────────────────
Scenes.register('crests',{
  SPIN:54,
  enter(a={}){this.ids=Object.keys(CRESTS);this.i=clamp(a.i||0,0,this.ids.length-1);this.from=0;this.rounds=1;},
  get id(){return this.ids[this.i];},
  go(i){i=(i+this.ids.length)%this.ids.length;if(i===this.i)return;this.i=i;this.from=this.t;this.rounds=1;Sfx('paper');},
  spin(){if(!hasCrest(this.id)){Sfx('deny');return;}this.from=this.t;this.rounds=3;Sfx('chime');Input.buzz();},
  update(){if(Input.pressed('b')){Sfx('back');Scenes.pop();return;}
    const d=Page.swipe()||(Input.repeat('right')?1:Input.repeat('left')?-1:0);if(d)this.go(this.i+d);else if(Input.pressed('a'))this.spin();},
  draw(){const id=this.id,c=CRESTS[id],have=hasCrest(id),n=this.ids.filter(hasCrest).length;
    UI.backdrop();UI.header('CRESTS',`${n} of ${this.ids.length}`);
    this.stage(id,c,have);UI.panel(200,44,268,204,'box');if(have)this.giver(id,c);else{T('Not won yet',334,132,26,INK,'center','bold');T('Win it to find out more.',334,160,20,'#5a6078','center');}
    UI.panel(12,253,456,101,'box');T(have?c.name:'???',28,277,22,'#c8372c','left','bold');if(have)T(c.court,452,277,20,'#5a6078','right');
    wrap(have?c.text:'There are eight crests, one from each royal bug family. You get one by winning a big battle.',424,22).slice(0,3).forEach((l,i)=>T(l,28,300+i*20,22,INK));
    // all eight, to tap
    let to=null;this.ids.forEach((q,i)=>{const x=12+i*57.5|0,on=i===this.i;cutRect(x,362,54,42,'#161a28',4);cutRect(x,360,54,42,on?'#f8c838':'#2b3044',4);cutRect(x+2,362,50,38,on?'#3c4a70':'#23283a',3);X.drawImage(hasCrest(q)?CrestArt.get(q):CrestArt.tint(q,on?'#6a78a4':'#3c4460'),x+11,365);if(UI.hit('c'+i,x,358,54,46,{nofocus:true,sfx:'paper'}))to=i;});
    if(UI.hit('spin',12,44,180,204,{nofocus:true,sfx:'tick'}))this.spin();if(to!==null)this.go(to);
    UI.footer([...(have?[['a','Spin it']]:[]),['b','Back']]);T('< >',GW-40,GH-8,20,'#c8d0e8');},
  /** The crest itself, five times its size, turning slowly in its own light */
  stage(id,c,have){const P=ramp(have?c.col:'#48506c'),t=this.t,x=12,y=44,w=180,h=204,cx=x+w/2,cy=y+96;
    cutRect(x,y+4,w,h,'#161a28',5);cutRect(x,y,w,h,'#2b3044',5);X.save();X.beginPath();X.rect(x+4,y+4,w-8,h-8);X.clip();X.fillStyle=mixHex(P[0],'#141830',.45);X.fillRect(x,y,w,h);
    if(have){X.fillStyle=mixHex(P[1],P[0],.35);X.globalAlpha=.6;for(let i=0;i<10;i++){const a=t*.004+i*Math.PI/5;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(a)*180,cy+Math.sin(a)*180);X.lineTo(cx+Math.cos(a+.3)*180,cy+Math.sin(a+.3)*180);X.fill();}X.globalAlpha=1;}
    Page.oval(cx,y+h-20,64,10,mixHex(P[0],'#0c0e1c',.6));if(have)Page.oval(cx,y+h-21,48,6,mixHex(P[1],P[0],.3));X.restore();
    const u=clamp((t-this.from)/(this.rounds>1?this.SPIN*1.6:this.SPIN*.6),0,1),foot=y+h-22+Math.round(Math.sin(t*.05)*3);
    if(!have){X.drawImage(CrestArt.tint(id,'#3a4468'),cx-80,foot-160,160,160);T('?',cx,foot-54,72,'#8a96c0','center','bold');return;}
    CrestArt.coin(X,id,cx,foot,160,160,(1-u)**2*Math.PI*2*this.rounds,8,u<1?1:(t%170)/26);
    if(this.rounds>1&&u<1)for(let i=0;i<8;i++){const a=i*Math.PI/4+u*2,r=60+u*70;X.globalAlpha=1-u;Page.glyph('star',Math.round(cx+Math.cos(a)*r*.62)-7,Math.round(cy+Math.sin(a)*r*.62)-7,i%2?P[4]:'#fff');X.globalAlpha=1;}},
  giver(id,c){const t=this.t,team=(G.crestTeam&&G.crestTeam[id]||[]).filter(b=>b&&BUGS[b.id]).slice(0,6),bugs=[...new Set(c.bugs)];
    cutRect(212,56,80,80,'#262a3c',4);cutRect(214,58,76,76,'#b8d0e8',3);Dialog.pic(c.pic,214,58,{t,n:0,pages:[],i:0});
    T('You got it from',302,76,18,'#5a6078');Page.fit(c.from,302,101,154,26,INK,'left','bold');Page.fit(FishLog.name(c.at),302,124,154,20,'#5a6078');
    const mini=(q,x,y,z,k,o)=>X.drawImage(BugArt.mini(q,'left',((t>>4)+k)&1,o),Math.round(x),y,z,z),known=q=>G.seen[q]||G.caught[q],
      row=(L,y,z,pitch)=>L.forEach((q,k)=>mini(q,334-L.length*pitch/2+k*pitch+(pitch-z)/2,y,z,k,known(q)?{}:{sil:k&1?'#c4beac':'#989280'}));
    T('Bugs of this court',212,156,18,'#5a6078');
    if(!team.length){row(bugs.slice(0,4),158,40,58);row(bugs.slice(4),200,40,58);return;}
    row(bugs,158,32,32);T('The team you won it with',212,206,18,'#5a6078');team.forEach((b,k)=>mini(b.id,212+k*41,208,32,k,{gold:b.gold}));},
});
