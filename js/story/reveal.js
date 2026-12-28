'use strict';
// ─────────────────────────────────────────────────────────────
// reveal.js — whatever you just got, big, in the middle of the screen.
// Dialog draws it above its box for as long as that talk is up:
//   Dialog.say(null,'You got a *BERRY*!',{big:{item:'berry',n:3,nw:true}})
// big: {item: an icon id from defItemArt} or {gear:[slot,id]} (you, wearing it)
//   n = how many · nw = you never had one before: a ribbon and beams of light
// Scripts use s.give, s.gear and s.show. They work all of this out.
// ─────────────────────────────────────────────────────────────
const Reveal={
  CX:240,CY:174,GLOW:{heal:'#f07890',net:'#68b8f0',boost:'#f8a840',field:'#88d068',egg:'#f0dca0',key:'#f8d048',gear:'#78c8f0'},
  bye:null,
  /** True until you have had one of these */
  isNew:id=>!(G.had&&G.had[id])&&!G.bag[id],
  /** The first of its kind, with what it does. For places that hand things out without s.give (ask isNew before you add it) */
  first(id,n=1){const it=ITEMS[id];Sfx('fanfare');return Dialog.say(null,`You got ${n>1?n+'× ':''}*${it.name}*! ${it.desc}`,{big:{item:id,n,nw:true}});},
  /** Too early to put it away: somebody tapping through the talk should still see it */
  hold:a=>!!a.big&&a.t<12&&!(typeof Test!=='undefined'&&Test.fast),
  end(a){this.bye={a,k:9};},
  /** The last few frames after the box has closed */
  after(){const b=this.bye;if(!b)return;if(Dialog.active&&Dialog.active.big)Dialog.active.dim=1;if(--b.k<=0||Dialog.active&&Dialog.active.big){this.bye=null;return;}this.draw(b.a,b.k/9);},
  /** Four-pointed star made of squares */
  star(x,y,r,c){X.fillStyle=c;x=Math.round(x/2)*2;y=Math.round(y/2)*2;for(let i=0;i<=r;i++){const w=i===0?r:Math.max(0,Math.floor((r-i)/3));X.fillRect(x-w*2,y-i*2,w*4+2,2);X.fillRect(x-w*2,y+i*2,w*4+2,2);}},
  draw(a,k=1){const b=a.big,t=a.t,cx=this.CX,cy=this.CY,col=this.GLOW[b.gear?'gear':(ITEMS[b.item]||{}).kind]||this.GLOW.key,o=k*Math.min(1,t/9),pop=ease.back(clamp(t/16,0,1))*(.7+.3*k);
    X.save();X.globalAlpha=(a.dim?k:o)*.74;   // dim: one thing right after another, the light stays down
    X.fillStyle='#10122a';X.fillRect(0,0,GW,GH);
    if(b.nw){X.fillStyle=col;const R=320*ease.out(t/22);for(let i=0;i<12;i++){const q=i/12*Math.PI*2+t*.005,w=i&1?.075:.13;X.globalAlpha=o*(i&1?.13:.2);X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(q-w)*R,cy+Math.sin(q-w)*R);X.lineTo(cx+Math.cos(q+w)*R,cy+Math.sin(q+w)*R);X.fill();}}
    for(const[r,al]of[[128,.16],[106,.2],[84,.24]]){X.globalAlpha=o*al;X.fillStyle=r===84?'#fff8e0':col;X.beginPath();X.arc(cx,cy,Math.max(0,r*pop+Math.sin(t*.05+r)*3),0,7);X.fill();}
    X.globalAlpha=o;X.imageSmoothingEnabled=false;this.thing(b,cx,cy+Math.round(Math.sin(Math.max(0,t-16)*.055)*2)*2,Math.max(.05,pop));
    // sparks fly out as it lands, then a twinkle now and then
    if(t>5&&t<44)for(let i=0;i<14;i++){const q=i/14*Math.PI*2+hash2(i,3),e=ease.out((t-5)/39),d=60+e*(70+hash2(i,7)*50);X.globalAlpha=o*(1-e);this.star(cx+Math.cos(q)*d,cy+Math.sin(q)*d*.9,2+i%3,i%2?'#ffffff':col);}
    for(let i=0;i<4;i++){const s=t-30+i*17,n=Math.floor(s/68),u=(s%68)/22;if(t<34||s<0||u>1)continue;X.globalAlpha=o;this.star(cx+(hash2(n,i+11)-.5)*220,cy+(hash2(n,i+23)-.5)*190,Math.round(Math.sin(u*Math.PI)*4),'#ffffff');}
    X.globalAlpha=o;
    if(b.n>1){const s='×'+b.n,w=textW(s,36,'bold');if(t>10)TO(s,Math.min(GW-16-w,cx+72),cy+92,36,'#fff','left','bold','#1a1c2c',3);}
    if(b.nw){const s='NEW!',w=textW(s,28,'bold')+56,y=Math.round(14-(1-ease.back(clamp((t-8)/12,0,1)))*60),x=Math.round(cx-w/2);
      for(const d of[-1,1]){const x0=d<0?x-18:x+w-14;X.fillStyle='#8c2430';X.fillRect(x0,y+8,32,32);X.fillStyle='#10122a';X.beginPath();X.moveTo(d<0?x0:x0+32,y+16);X.lineTo(d<0?x0+10:x0+22,y+24);X.lineTo(d<0?x0:x0+32,y+32);X.fill();}
      cutRect(x,y,w,38,'#5c1420',3);cutRect(x+2,y+2,w-4,34,'#e0483c',3);X.fillStyle='#f88070';X.fillRect(x+5,y+3,w-10,3);T(s,cx,y+29,28,'#fff','center','bold');}
    X.restore();},
  /** The thing itself: an icon eight times its size, or you with the new clothes on */
  thing(b,cx,cy,k){const art=b.item||(b.gear[0]==='tool'&&ITEMART['gift_'+b.gear[1]]?'gift_'+b.gear[1]:null);if(art){const z=Math.round(24*8*k/2)*2;X.drawImage(ItemArt.get(art),Math.round(cx-z/2),Math.round(cy-z/2),z,z);return;}
    // clothes: a round picture of you wearing them, close enough to see
    const[slot,id]=b.gear,g=Object.assign({},G.gear,{[slot]:id});if(slot==='pants'&&/poncho|raincoat|field|royal/.test(g.jacket))g.jacket='red';   // a long coat would hide them
    const im=Chars.preview(g),[mid,z]={hat:/^(saf_|ant)/.test(id)?[14,5]:[19,6],jacket:[34,5],pants:[56,5]}[slot]||[38,3],R=108*k;
    X.save();X.fillStyle='#1a1c2c';X.beginPath();X.arc(cx,cy,R+7,0,7);X.fill();X.fillStyle='#fff8e0';X.beginPath();X.arc(cx,cy,R+4,0,7);X.fill();X.beginPath();X.arc(cx,cy,R,0,7);X.clip();X.fillStyle='#8cc4e8';X.fillRect(cx-R,cy-R,R*2,R*2);X.fillStyle='#a8d8f4';X.beginPath();X.arc(cx,cy-20*k,R*.8,0,7);X.fill();
    X.drawImage(im,Math.round(cx-im.width*z*k/2),Math.round(cy-mid*z*k),Math.round(im.width*z*k),Math.round(im.height*z*k));X.restore();},
};
