'use strict';
// ─────────────────────────────────────────────────────────────
// wardrobe.js — dress up in front of a mirror.
//   Scenes.push('wardrobe')
// Up/down picks a row, left/right (or A, or the arrows) flips through it. What you own goes on at once;
// what you don't is "???" with a hint, and you keep wearing the last thing.
// ─────────────────────────────────────────────────────────────
Scenes.register('wardrobe',{
  ROWS:[['hat','HAT','#e8705a'],['jacket','TOP','#e0a838'],['pants','LEGS','#58a0e8'],['tool','CARRY','#68b858']],
  /** Where to look for things that no shop sells */
  HINTS:{papercrown:'A king is wearing it at the moment.',capcap:'Ask where the houses are mushrooms.',antennae:'Someone will swap it for a favor.',beeveil:'The beekeepers might have a spare.',luchador:'Win it at the Bug Dome.',swathelm:'Standard issue at SWATCO Tower.',antcap:'They hand these out in Formica.',alien:'Part of a uniform. Not a local one.',crown:'Small, round and bent on one side.',bedhead:'The doctor is keeping it for a collector.',
    bee:'All the rage near the Hive.',poncho:'The desert gets cold at night.',courier:'Goes with the cap. Very far away.',ch05_brenda:'Sewn for somebody small, at the Hive.',royal:'For whoever ends up in charge.',pajama:'You wore these for ten years.',net:'Behind glass, in a museum.',rake:'Somebody in Lilyport has one.',guitar:'Belongs to a band. High, high up.'},
  /** A save can wear something this version doesn't have. It keeps it on until you choose something else */
  enter(){this.at={};for(const[s]of this.ROWS)this.at[s]=GEAR[s][G.gear[s]]?G.gear[s]:freshState().gear[s];this.puff=0;this.walk=0;UI.setFocus('r0','wardrobe');},
  owned:id=>!!G.gearOwned[id],
  flip(r,d){const s=this.ROWS[r][0],ids=Object.keys(GEAR[s]),id=this.at[s]=ids[(ids.indexOf(this.at[s])+d+ids.length)%ids.length];UI.setFocus('r'+r,'wardrobe');if(this.owned(id)){if(G.gear[s]!==id)this.puff=14;G.gear[s]=id;Sfx('whoosh');}else Sfx('tick');},
  shuffle(){for(const[s]of this.ROWS){const own=Object.keys(GEAR[s]).filter(this.owned);G.gear[s]=this.at[s]=pick(own);}this.puff=14;Sfx('whoosh');},
  update(){this.walk++;if(this.puff)this.puff--;if(Input.pressed('b')||Input.pressed('start')){Sfx('back');Scenes.pop();return;}
    const r=/^r\d$/.test(UI.focus.wardrobe)?+UI.focus.wardrobe[1]:-1;if(r<0)return;const d=Input.repeat('right')||Input.repeat('r')?1:Input.repeat('left')||Input.repeat('l')?-1:0;if(d)this.flip(r,d);},
  /** The mirror, and a small you wandering past underneath it */
  mirror(x,y,w,h){cutRect(x-4,y-4,w+8,h+8,'#3b2414',7);cutRect(x-2,y-2,w+4,h+4,'#a8683a',6);cutRect(x,y+1,w,h,'#d8945a',5);cutRect(x+6,y+6,w-12,h-96,'#3b2414',5);cutRect(x+8,y+8,w-16,h-100,'#c8dcec',4);
    X.save();X.beginPath();X.rect(x+8,y+8,w-16,h-100);X.clip();X.fillStyle='#dcecf6';for(const q of[0,34])for(let i=0;i<h;i+=2)X.fillRect(x+w-20-q-i,y+i,q?6:16,2);X.fillStyle='#a8bccc';X.fillRect(x,y+h-116,w,30);
    const cx=x+w/2,foot=y+h-96,me=Chars.preview(G.gear),k=Math.min(3,Math.floor((h-104)/me.height*2)/2);Page.oval(cx,foot-4,44,7,'#8ca4b8');X.drawImage(me,cx-me.width*k/2,foot-me.height*k-(this.puff?Math.round(Math.sin(this.puff/14*Math.PI)*6):0),me.width*k,me.height*k);
    if(this.puff)for(let i=0;i<10;i++){const a=i*.63+.3,q=(14-this.puff)*6+20;X.globalAlpha=this.puff/14;Page.oval(cx+Math.cos(a)*q,foot-110+Math.sin(a)*q*1.3,6,6,'#ffffff');}X.restore();
    // strolls to one side, looks back over its shoulder, strolls home again
    const t=this.walk%360,left=t<150,right=t>=180&&t<330,px=left?lerp(40,-40,t/150):right?lerp(-40,40,(t-180)/150):t<180?-40:40,dir=left?'left':right?'right':t<180?'down':'up';
    cutRect(x+6,y+h-84,w-12,80,'#7cc060',4);X.fillStyle='#94d474';X.fillRect(x+10,y+h-82,w-20,4);X.fillStyle='#60a84c';for(let i=0;i<9;i++)X.fillRect(x+16+Math.round(hash2(i,1)*(w-36)),y+h-72+Math.round(hash2(i,2)*56),4,2);
    X.globalAlpha=.25;Page.oval(cx+px,y+h-16,20,4,'#103018');X.globalAlpha=1;X.save();X.translate(Math.round(cx+px),y+h-14);X.scale(2.5,2.5);Chars.draw(X,'player',0,0,dir,left||right?[0,1,0,2][Math.floor(t/8)%4]:0,{t:UI.t});X.restore();},
  draw(){const f=+String(UI.focus.wardrobe)[1]||0;UI.backdrop('#5a3c6c','#523662');const own=this.ROWS.reduce((n,[s])=>n+Object.keys(GEAR[s]).filter(this.owned).length,0),all=this.ROWS.reduce((n,[s])=>n+Object.keys(GEAR[s]).length,0);UI.header('WARDROBE',`${own} of ${all}`);
    Page.sheet(8,46,464,354);this.mirror(24,60,164,326);
    this.ROWS.forEach(([s,l,c],r)=>{const ids=Object.keys(GEAR[s]),id=this.at[s],y=54+r*60,on=UI.isFocus('r'+r),have=this.owned(id);
      T(l,206,y+15,20,Page.RED);
      // one pip per garment: filled ones are yours
      ids.forEach((q,i)=>{const k=460-(ids.length-i)*Math.min(10,Math.floor(208/ids.length));cutRect(k,y+(q===id?4:6),q===id?8:6,q===id?10:6,q===id?INK:this.owned(q)?c:'#d8ccaa',2);});
      cutRect(238,y+20,190,36,on?'#2b3044':'#c8bc9c',4);cutRect(239+(on?1:0),y+21+(on?1:0),188-(on?2:0),34-(on?2:0),on?'#fff3b8':'#fffaea',4);
      if(have)Page.fit(GEAR[s][id].name,333,y+45,176,22,INK,'center','bold');else{Page.glyph('lock',300,y+31,'#a89868');T('???',340,y+45,22,'#a89868','center','bold');}
      if(UI.hit('r'+r,238,y+20,190,36,{sfx:'tick'}))this.flip(r,1);
      if(Page.arrow('l'+r,202,y+18,'left',{w:34,h:38,color:on?'#f8c838':'#e4d8b8'}))this.flip(r,-1);if(Page.arrow('g'+r,430,y+18,'right',{w:34,h:38,color:on?'#f8c838':'#e4d8b8'}))this.flip(r,1);});
    const[s]=this.ROWS[Math.min(f,3)],id=this.at[s],g=GEAR[s][id],perk=(GEAR.hat[G.gear.hat]||{}).perkText;let msg=perk?`Hat perk: ${perk}`:'Some hats come with a little perk.',col=perk?Page.GREEN:Page.PEN;
    if(!this.owned(id)){msg=g.price?`Some shop sells this for ${g.price} coins.`:this.HINTS[id]||'Out there somewhere.';col=Page.PEN;if(g.perkText)msg+=` (${g.perkText})`;}
    const ls=wrap(msg,258,20);ls.slice(0,2).forEach((l,i)=>T(l,333,(ls.length>1?312:322)+i*21,20,col,'center'));
    if(UI.btn('any',238,346,190,42,'Surprise me',{color:'#d8b8f0',size:22}))this.shuffle();
    UI.footer([...(f<4&&UI.focus.wardrobe!=='any'?[['a','Next']]:[['a','Dress me']]),['b','Done']]);Page.end(this);},
});
