'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 7 · DUST
// A spaceship in bits, a camel with a year of vet school, a night market, one campfire story,
// and something very old at the bottom of a hole that has eaten the last part.
// Clues planted: the cushion marked DOC (and its crossword), the man in the hedge, the grey car,
// the kid with one hand over a shirt pocket, the hail that wasn't, the voice on the black box.
// ─────────────────────────────────────────────────────────────
(()=>{
Object.assign(CAST,{
  clove:{name:'MADAM CLOVE',sprite:'woman3',v:.9},abel:{name:'HONEST ABEL',sprite:'man4',v:1.1},judge:{name:'JUDGE PRIM',sprite:'old1',v:1.15},
  oom:{name:'MADAME OOM',sprite:'nomad2',v:.7},pearl:{name:'LUCKY PEARL',sprite:'woman4',v:1.2},safi:{name:'SAFI',sprite:'kid4',v:1.45},otis:{name:'OTIS',sprite:'old2',v:.75},
  gus7:{name:'NIGHT GUARD GUS',sprite:'nomad1',v:.8},dune_keep:{name:'SHOPKEEPER DUNE',sprite:'shopkeep',v:.95},tourist1:{name:'TOURIST',sprite:'man2',v:1},tourist2:{name:'TOURIST',sprite:'woman2',v:1.15},
  oldant:{name:'THE OLD ANTLION',sprite:'bug:antlion',v:.5},grand1:{name:'GRANDSON',sprite:'bug:antlion',v:1.4},grand2:{name:'OTHER GRANDSON',sprite:'bug:antlion',v:1.5},
  hedge:{name:'???',sprite:'doctor',v:.9},hailkid:{name:'???',sprite:'jesse_kid',v:1.4},trevor:{name:'TREVOR',sprite:'camel',v:1},
});
// Joad's Rest is greener than the desert around it; the tents are cloth walls on a sand floor.
THEMES.oasis=Object.assign({},THEMES.desert,{moss:'#7cb85c',tall:'#5ca050',path:'#dcae74',water:'#38a4c4',flower:['#f87890','#f8e070','#ffffff']});
THEMES.dust=Object.assign({},THEMES.desert,{tall:'#a4aa58'});
THEMES.tent=Object.assign({},THEMES.home,{ground:['sand','#e6c48c'],floor:'#e6c48c',floor2:'#d8b078',floorstyle:'sand',rug:'#b84a50',wall:['#d8685a','#7a3040'],wallstyle:'paper',path:'#d8b078'});
for(const k of['oasis','dust','tent'])delete THEMES[k]._r;
const R=id=>questReached(id),Q=id=>G.quest===id,DONE=()=>flag('c7_done');
/** dawn → day → night (the market) → gold (the pit and the truck) → after */
const phase=()=>DONE()?'after':R('c7_pit')?'gold':R('c7_rest')?'night':R('c7_dig')?'day':'dawn';
const near=(x,y)=>{const p=World.player;return Math.max(Math.abs(p.x-x),Math.abs(p.y-y));};
/** Two lines and a goodbye: before the campfire, the morning after, and once the whole story is over */
const chat=(a,b,g)=>async(s,e)=>{await s.say(e.id,flag('gameDone')&&g?g:(R('c7_pit')||DONE())&&b?b:a);};

// ── the main road ───────────────────────────────────────────
defQuest('c7',{text:'Talk to the man by the fire',map:'wreckage',at:'joad'});
defQuest('c7_wreck',{text:'See who is taking your ship apart',map:'wreckage',at:'rax'});
defQuest('c7_learn',{text:'Teach a bug to DIG',map:'wreckage',at:'rax'});
defQuest('c7_dig',{text:()=>`Dig up ship parts (${found()} of 4)`,map:'wreckage',at:()=>huntHint()});
defQuest('c7_dig2',{text:()=>`Dig up ship parts (${found()} of 12)`,map:'wreckage',at:()=>huntHint()});
defQuest('c7_rest',{text:"Go north to Joad's Rest for supper",map:'joadsrest',at:'joad'});
defQuest('c7_bring',{text:()=>needs()===NEED[2]&&flag('c7_abel')?"Find the one real thing at Abel's":`Bring three things for the fire (${brought()} of 3)`,map:()=>bringNext()[0],at:()=>bringNext()[1]});
defQuest('c7_fire',{text:"Sit down at Joad's fire",map:'joadsrest',at:'joad'});
defQuest('c7_white',{text:'Walk east along the path',map:'whitenight',at:()=>!flag('c7_w1')?[13,9]:!flag('c7_w2')?[20,9]:!flag('c7_w3')?[26,10]:!flag('c7_w4')?[31,9]:[44,10]});
defQuest('c7_bed',{text:"Sleep in Joad's big tent",map:'joadtent',at:'cushions'});
defQuest('c7_pit',{text:'Go to the pit, east of the wreck',map:'antlionpit',at:'zara'});
defQuest('c7_bottom',{text:'Get to the bottom of the pit',map:'antlionpit',at:()=>pitHint()});
defQuest('c7_truck',{text:"Meet Felix at his truck on the road",map:'wreckage',at:'felix'});

// ═════════════ the hunt ═════════════
// Eleven parts under the sand. The first four are close to the hull, the rest are all over the place.
const SPOTS=[[25,26],[41,24],[22,19],[30,31], [9,28],[24,11],[43,11],[51,21],[47,37],[25,35],[36,39]];
/** Where each one came down, the way somebody who watched it fall would put it. Same order as SPOTS */
const FELL=['just west of the ship','just east of the ship','by the broken engine, west of the ship','just south of the ship','far out west of the ship','by the big skull, northwest of the ship','northeast of the ship, past the north road','east of the ship, in the cactus garden','southeast of the ship, by the line of bones','halfway between the ship and the camp','south of the ship, near the big road'];
const NUM=['None','One','Two','Three','Four','Five','Six','Seven','Eight'],COMP=['east','southeast','south','southwest','west','northwest','north','northeast'];
const found=()=>SPOTS.filter((q,i)=>flag('c7_p'+i)).length;
const wave=()=>Q('c7_dig')?[0,1,2,3]:Q('c7_dig2')?[4,5,6,7,8,9,10]:[];
const left=()=>wave().filter(i=>!flag('c7_p'+i));
const Hunt={t:0,since:0,band:0,heat:0,ping:0,pulse:0,last:0};
/** Whoever you ask names the part nearest to you, the same one the camel is making a face about. Ask again and the answer is the same. */
const fell=()=>{const n=nearest();return n?FELL[n[0]]:'around here';},togo=()=>NUM[(Q('c7_dig')?4:12)-found()]||'Some';
/** The nearest part still in the ground: [index, distance in tiles] */
function nearest(){const p=World.player;let b=null,bd=1e9;for(const i of left()){const d=Math.hypot(p.x-SPOTS[i][0],p.y-SPOTS[i][1]);if(d<bd){bd=d;b=i;}}return b===null?null:[b,bd];}
/** No arrow at first: it's a game of hot and cold. Steinbeck gives in after a while (the test bot is told at once). */
function huntHint(){const n=World.map&&World.map.id==='wreckage'&&nearest();return n&&(Test.fast||Hunt.since>60*45)?SPOTS[n[0]]:null;}
const WORDS=['FREEZING','COLD','WARMER','HOT','BOILING'],HUES=['#5088e8','#58b8e0','#f0c040','#f08030','#f04838'];
function huntUpdate(){
  // if a scene was ever cut short, pick it up again instead of leaving you with nothing to dig
  if(!Script.running&&!Dialog.active&&World.map.id==='wreckage'){if(Q('c7_dig')&&found()>=4){Script.run(felixArrives);return;}if(Q('c7_dig2')&&found()>=11){Script.run(nightFalls);return;}}
  const on=(Q('c7_dig')||Q('c7_dig2'))&&!Script.running&&!Dialog.active,n=on&&nearest();Hunt.on=!!n;if(!n)return;
  const d=n[1];Hunt.since++;Hunt.t++;Hunt.heat=lerp(Hunt.heat,clamp(1-(d-1)/17,0,1),.12);
  const b=d<=1.5?4:d<=4.2?3:d<=8?2:d<=14?1:0;
  if(b!==Hunt.band){const up=b>Hunt.band,c=riding()?World.player:World.ent('camel')||World.ent('steinbeck');if(c)c.emote={k:up?['...','?','note','!','heart'][b]:['zzz','...','...','?','!'][b],t:44};
    if(b===4){Sfx('ding');if(c){c.vz=2.2;c.z=.01;}Input.buzz&&Input.buzz(20);}Hunt.band=b;Hunt.pop=10;}
  if(Hunt.pop)Hunt.pop--;
  const gap=[110,80,54,30,15][b];if(++Hunt.ping>=gap){Hunt.ping=0;Hunt.pulse=1;Sfx('blip',{pitch:.6+b*.22,v:.3+b*.08});}
  Hunt.pulse=Math.max(0,Hunt.pulse-.045);
}
/** The engine only draws thought bubbles for people on the map, not for whoever is walking behind you. Steinbeck has a lot of thoughts. */
const tailTalk=X=>{for(const e of World.tail||[])if(e.emote){if(!e.hidden)World.drawEmote(e);if(--e.emote.t<=0)e.emote=null;}};
/** Coloured rings round your feet, and Steinbeck's face next to five lamps. */
function huntDraw(X,cx,cy,t){
  if(!Hunt.on)return;const p=World.player,b=Hunt.band,c=HUES[b];
  if(Hunt.pulse>0){const k=1-Hunt.pulse;X.globalAlpha=Hunt.pulse*.8;X.strokeStyle=c;X.lineWidth=2;X.beginPath();X.ellipse(p.px+8,p.py+13,8+k*22,4+k*11,0,0,7);X.stroke();X.globalAlpha=1;}
  X.save();X.translate(cx,cy);X.scale(.5,.5);
  const w=262,h=62,x=(GW-w)/2,y=GH-h-8-(Hunt.pop?Math.sin(Hunt.pop/10*3.14)*5:0);
  UI.panel(x,y,w,h,'dark');X.imageSmoothingEnabled=false;
  const im=Chars.portrait('camel',[{mood:'sleepy',blink:1},{mood:'sad'},{mood:'worried'},{mood:'shock'},{mood:'happy',talk:(t>>3)&1}][b]),bob=b===4?Math.round(Math.abs(Math.sin(t*.3))*4):0;
  X.save();X.beginPath();X.rect(x+5,y+5,72,h-10);X.clip();X.fillStyle=mixHex(c,'#1c2030',.55);X.fillRect(x+5,y+5,72,h-10);X.drawImage(im,Math.round(x+1),Math.round(y+4-bob));X.restore();
  if(b===0){X.globalAlpha=.6+.4*Math.sin(t*.05);T('z',x+64,y+20-((t>>4)%3)*2,18,'#a8c0f0');X.globalAlpha=1;}
  for(let i=0;i<5;i++){const lx=x+96+i*32,on=i<=b;X.fillStyle='#0e101a';X.beginPath();X.arc(lx,y+20,10,0,7);X.fill();X.fillStyle=on?HUES[i]:'#343a50';X.beginPath();X.arc(lx,y+20,8,0,7);X.fill();if(on){X.fillStyle='rgba(255,255,255,.55)';X.fillRect(lx-4,y+14,4,3);}if(i===b&&(t>>3)&1){X.globalAlpha=.35;X.fillStyle=HUES[i];X.beginPath();X.arc(lx,y+20,14,0,7);X.fill();X.globalAlpha=1;}}
  T(WORDS[b],x+88,y+50,20,c,'left','bold');
  const w1=Q('c7_dig'),N=w1?4:8,m=w1?found():found()-4;for(let i=0;i<N;i++){const px=x+w-14-(N-i)*10,py=y+37;X.fillStyle='#0e101a';X.fillRect(px-1,py-1,9,13);X.fillStyle=i<m?'#f8d048':'#343a50';X.fillRect(px,py,7,11);if(i<m){X.fillStyle='#fff4b0';X.fillRect(px+1,py+1,2,4);}}
  X.restore();
}
// ── the twelve parts, as things you can look at: used for the big reveal, the text box and Felix's blanket ──
const BITS=['cup','horn','cushion','auto','wet','mirror','bell','map','plate','seat','blackbox'];
const bit=(id,fn)=>defItemArt('ch07_'+id,p=>{fn(p);p.at();p.outline();});
const tiny=(p,str,x,y,c)=>{const F={D:'110101101101110',O:'010101101101010',C:'011100100100011',Y:'101101010010010',E:'111100110100111',S:'011100010001110'};[...str].forEach((ch,k)=>{for(let i=0;i<15;i++)if(F[ch][i]==='1')p.set(x+k*4+i%3,y+(i/3|0),c);});};
bit('cup',p=>{p.rect(2,12,5,3,'#8c98b4');p.rect(1,9,2,9,'#c8d2e4');p.ring(13,15,8,4,'#c8d2e4',2);p.ring(13,16,8,4,'#7c88a4',1);p.poly([[8,8],[19,8],[17,21],[10,21]],'#f4ecdc');p.rect(16,9,2,11,'#d4c4ac');p.ell(13.5,8,5.4,2,'#fffaf0');p.ell(13.5,8.2,4,1.3,'#b86a34');p.rect(9,13,9,2,'#38a8b8');p.ring(20,12,2.4,2.4,'#f4ecdc',1);for(const[x,y]of[[11,1],[10,2],[11,3],[12,4],[16,0],[15,1],[16,2],[17,3]])p.set(x,y,'#ffffff');});
bit('horn',p=>{p.poly([[9,11],[20,4],[23,8],[23,15],[20,19],[9,14]],'#e8b038');p.poly([[10,11],[20,5],[22,8],[10,12]],'#fff0a0');p.ell(21.5,11.5,2.2,7,'#a86818');p.ell(21.5,11.5,1.2,5.4,'#5a3010');p.rect(7,11,4,4,'#c88820');p.ball(4.6,12.6,4.4,5,'#e04848',{spec:true});p.rect(11,16,5,1,'#8a5418');});
bit('cushion',p=>{p.ell(12,14,10.4,7.4,'#28407c');p.ell(12,12.4,10.4,7,'#4468b4');p.ell(11,11,8.6,5,'#6088d0');p.rect(3,17,18,1,'#e8c050');p.rect(5,9,14,8,'#f6ecd4');p.rect(5,16,14,1,'#c8b890');tiny(p,'DOC',6,10,'#283860');p.line(18,7,22,2,'#f0b830');p.set(22,1,'#e86878');p.set(18,7,'#2a2030');});
bit('auto',p=>{p.rect(2,5,20,16,'#7c88a0');p.rect(2,5,20,3,'#a8b4c8');p.rect(2,19,20,2,'#56607a');p.rect(5,9,14,9,'#3a4258');p.rect(6,9,12,8,'#38a058');p.rect(6,9,12,2,'#70e090');tiny(p,'YES',6.6,11,'#ffffff');for(const[x,y]of[[3,6],[20,6],[3,19],[20,19]])p.set(x,y,'#e0e8f4');p.rect(11,1,1,4,'#56607a');p.ell(11.5,1.4,1.4,1.4,'#f05848');});
bit('wet',p=>{p.poly([[8,2],[16,2],[21,22],[3,22]],'#f8c820');p.poly([[8,2],[10,2],[6,22],[3,22]],'#fff08c');p.poly([[15,2],[16,2],[21,22],[19,22]],'#c89010');p.rect(10,0,4,2,'#c89010');p.ell(12,6.6,2,1.8,'#2c2438');p.line(12,8,10,13,'#2c2438',2);p.line(11,10,16,8,'#2c2438');p.line(11,10,8,8,'#2c2438');p.line(10,13,15,14,'#2c2438',1.4);p.line(10,13,7,17,'#2c2438',1.4);p.line(15,14,18,12,'#2c2438');p.rect(6,19,12,1,'#2c2438');});
bit('mirror',p=>{p.line(12,17,6,22,'#7c88a4',3);p.rect(2,20,7,3,'#56607a');p.ell(13,9.5,10,8,'#c8d2e4');p.ell(13,9.5,8.2,6.4,'#58688c');p.ell(13,9.5,7.6,5.8,'#80d0e8');p.poly([[7,11],[13,4],[16,4],[9,13]],'#c8f4ff');p.poly([[12,15],[19,6],[20,7],[14,15]],'#a8e4f4');p.ell(15,11.4,2.8,2.4,'#e8b080');p.rect(12,8,6,2,'#d83c30');});
bit('parcel',p=>{p.poly([[2,8],[12,4],[22,8],[12,12]],'#d8a868');p.poly([[2,8],[12,12],[12,23],[2,18]],'#b07c44');p.poly([[22,8],[12,12],[12,23],[22,18]],'#8c5c30');p.line(7,6,17,10,'#f4e8c8');p.line(17,10,17,20,'#f4e8c8');p.line(17,6,7,10,'#f4e8c8');p.line(7,10,7,20,'#f4e8c8');p.rect(3,12,4,3,'#fff8e4');p.set(15,14,'#fff');p.set(19,12.6,'#fff');});
bit('bell',p=>{p.ell(12,19,10.4,3.4,'#5a3828');p.ell(12,18,10.4,3,'#8a5838');p.ell(12,16.4,9,2.4,'#c08820');p.ball(12,13,8.4,7,'#e8b838',{spec:true});p.rect(4,14,17,3,'#e0a828');p.rect(5,16,15,1,'#a87018');p.rect(11,3,2,4,'#c8d2e4');p.ell(12,3.2,2.6,1.6,'#e8eef8');});
bit('map',p=>{p.poly([[1,5],[8,3],[15,5],[23,3],[23,19],[15,21],[8,19],[1,21]],'#f4e4b8');p.poly([[8,3],[15,5],[15,21],[8,19]],'#e0cc98');p.ell(6,9,3.4,2.6,'#68b058');p.ell(18,10,3.6,3,'#68b058');p.ell(12,16,2.6,2,'#68b058');p.ring(17,15,3.4,3.4,'#a86a38',1.2);p.line(6,18,14,13,'#d83c30',1.4);p.line(14,13,10,13,'#d83c30');p.line(14,13,13,17,'#d83c30');});
bit('plate',p=>{p.poly([[3,2],[21,2],[22,4],[22,20],[20,22],[3,22],[2,20],[2,4]],'#a8b4c8');p.poly([[4,3],[20,3],[4,18]],'#d0dae8');for(const[x,y]of[[4,4],[19,4],[4,20],[19,20]])p.rect(x,y,1,1,'#56607a');for(let i=0;i<5;i++)p.rect(6,6+i*2.6,i===4?6:12-(i%2)*3,1,'#56607a');p.ell(17,17.4,3.4,3.4,'#e8b030');p.ell(16.6,17,1.8,1.8,'#fff0a0');p.poly([[15,20],[19,20],[19,23],[17,22],[15,23]],'#d83c48');});
bit('seat',p=>{p.poly([[5,1],[13,1],[14,12],[6,12]],'#d84848');p.poly([[6,1],[9,1],[10,12],[7,12]],'#f07868');p.rect(5,11,14,4,'#a83040');p.rect(5,11,14,1,'#f07868');p.line(6,3,14,11,'#2c2438',1.6);for(let i=0;i<3;i++){p.line(7,16+i*2,17,17+i*2,'#c8d2e4');p.line(17,17+i*2,7,18+i*2,'#7c88a4');}p.rect(4,22,16,2,'#56607a');p.rect(15,5,7,5,'#f8d020');p.rect(16,7,5,1,'#2c2438');});
bit('blackbox',p=>{p.rect(1,7,22,14,'#e87020');p.rect(1,7,22,3,'#ffa850');p.rect(1,18,22,3,'#b04810');p.rect(4,3,3,5,'#7c88a4');p.rect(17,3,3,5,'#7c88a4');p.rect(4,3,16,2,'#a8b4c8');p.rect(4,11,13,6,'#fff4dc');for(const[x,w]of[[5,3],[9,2],[12,4]])p.rect(x,12,w,1,'#2c2438');p.rect(5,14,8,1,'#2c2438');p.ell(19.6,14,1.8,1.8,'#58e078');});
const showBit=id=>{Show.id=id;Show.t=0;};
/** The part you have just dug up, turning in the light above its hole */
const Show={id:null,x:0,y:0,t:0};
function drawShow(X){
  if(!Show.id)return;const k=Show.t++,a=Math.min(1,k/14),x=Show.x*TS+8,y=Show.y*TS-4-ease.back(a)*30+Math.sin(k*.05)*1.5,im=ItemArt.get('ch07_'+Show.id);
  X.save();X.translate(Math.round(x*2)/2,Math.round(y*2)/2);X.globalAlpha=.5*a;for(let i=0;i<10;i++){const r=i/10*Math.PI*2+k*.012,q=r+.18,R=38+(i&1)*10;X.fillStyle=i&1?'#fff4b8':'#ffe070';X.beginPath();X.moveTo(0,0);X.lineTo(Math.cos(r)*R,Math.sin(r)*R*.9);X.lineTo(Math.cos(q)*R,Math.sin(q)*R*.9);X.fill();}
  X.globalAlpha=.35*a;X.fillStyle='#fffbe0';X.beginPath();X.arc(0,0,23,0,7);X.fill();X.globalAlpha=1;X.imageSmoothingEnabled=false;const s=1.5*a;X.drawImage(im,-12*s,-12*s,24*s,24*s);X.restore();
}
/** The whole ship on a trailer, with straps, cushions and a wet floor sign where the rear light should be */
defObj('ch07_load',{w:12,h:2,size:[208,146],frames:8,fps:5,light:[{x:18,y:-70,r:34,c:'#ff9040',a:.7,flicker:1}],art(p,o,seed,f){
  const h=new Px(178,164);OBJ.wreck_hull.art(h,{},0,f||0);for(let y=0;y<124;y++)for(let x=0;x<178;x++){const v=h.d[y*178+x];if(v>>>24&&!(y>116&&x<30))p.d[y*208+x]=v;}
  // straps go over her before the deck goes under her
  p.clip();for(const[a,b,c]of[[46,78,1],[92,4,0],[136,30,-1]]){p.curve(a-10,122,a-16+c*4,b+50,a+4,b,'#3a2438',4);p.curve(a-10,122,a-16+c*4,b+50,a+4,b,'#e0a030',2);}p.unclip();
  for(const[x,c]of[[26,'#d86048'],[42,'#3f9c94'],[58,'#e8b840'],[118,'#7a58b0'],[134,'#d86048'],[150,'#3f9c94']]){p.ell(x,117,9,5,mixHex(c,'#2a1c30',.35));p.ell(x,116,9,4.6,c);p.ell(x-2,114.6,5,2,mixHex(c,'#ffffff',.35));}
  p.rect(8,119,172,4,'#d8a060');p.rect(8,119,172,1,'#f4cc90');p.rect(8,123,172,7,'#a06c3c');p.rect(8,129,172,2,'#5a3828');for(let x=12;x<180;x+=14){p.rect(x,120,1,10,'#7a4c2c');p.set(x+3,125,'#f4cc90');}
  for(let x=10;x<178;x+=12){p.rect(x,124,6,4,x%24<12?'#d83c30':'#fff4dc');}
  p.rect(178,126,20,3,'#7c88a4');p.rect(178,126,20,1,'#c8d2e4');p.rect(196,122,6,7,'#56607a');p.rect(196,122,6,2,'#a8b4c8');
  for(const x of[34,54,128,148]){p.ell(x,136,8,8,'#241c2c');p.ell(x,136,6.6,6.6,'#3c3448');p.ell(x,136,3.6,3.6,'#c8d2e4');p.ell(x,136,1.6,1.6,'#56607a');p.set(x-2,131,'#6c6480');}
  p.poly([[2,108],[10,108],[14,126],[-1,126]],'#f8c820');p.poly([[2,108],[4,108],[2,126],[-1,126]],'#fff08c');p.rect(4,113,3,3,'#2c2438');p.line(5,116,8,122,'#2c2438',1.6);p.line(5,117,10,115,'#2c2438');
  p.outline();for(let x=14;x<196;x++)if(!(p.get(x,144)>>>24))for(let y=142;y<145;y++)p.set(x,y,'#1410324a');}});
/** What she left behind. People will pay to look at anything with a rope round it. */
defObj('ch07_dent',{w:11,h:5,size:[188,92],solid:false,flat:true,art(p){
  p.ell(94,47,92,43,'#e8bc78');p.ell(94,45,90,41,'#f6d898');p.ell(95,48,84,37,'#c88c50');p.ell(96,51,80,33,'#a86c3c');p.ell(97,54,73,28,'#8c5434');p.ell(98,57,62,22,'#744230');p.ell(99,60,46,15,'#603430');
  for(let i=0;i<70;i++){const a=i*2.4,r=.35+((i*29)%60)/95,x=Math.round(97+Math.cos(a)*78*r),y=Math.round(52+Math.sin(a)*32*r);p.rect(x,y,3+(i%3)*2,1,i%3?'#b87848':'#5a3030');}
  for(const[x,y,c]of[[52,58,'#c8d2e4'],[132,48,'#e8b038'],[88,68,'#c8d2e4'],[118,66,'#58c8e0'],[70,42,'#e8b038']]){p.rect(x,y,3,2,c);p.set(x+3,y+1,'#3a2030');}
  for(let i=0;i<16;i++){const a=i/16*Math.PI*2,x=Math.round(94+Math.cos(a)*89),y=Math.round(46+Math.sin(a)*41);p.rect(x-1,y-6,2,7,'#6a4028');p.set(x-1,y-6,'#f4cc90');const b=(i+1)/16*Math.PI*2,x2=Math.round(94+Math.cos(b)*89),y2=Math.round(46+Math.sin(b)*41);if(i!==4)p.curve(x,y-4,(x+x2)/2,(y+y2)/2,x2,y2-4,'#d83c30');}}});
/** Felix's picnic blanket. Every part you bring back gets laid out in rows, with a label. */
defObj('ch07_blanket',{w:5,h:3,size:[84,50],solid:false,flat:true,art(p){
  p.rect(3,4,78,44,'#8c5a34');p.rect(2,2,80,44,'#3f8c94');for(let x=2;x<82;x+=8)p.rect(x,2,4,44,'#58a8ac');for(let y=2;y<46;y+=8)for(let x=2;x<82;x++)for(let j=0;j<3;j++)p.set(x,y+j,(x>>2)&1?'#2f747c':'#7cc4c0');p.rect(2,2,80,1,'#a8e0d8');for(let x=2;x<82;x+=3){p.set(x,46,'#f4e8c8');p.set(x,47,'#f4e8c8');p.set(x+1,1,'#f4e8c8');}p.rect(2,2,1,44,'#a8e0d8');p.rect(81,2,1,44,'#286068');},
  draw(g,x,y,t,o){const d=this;if(!d._im){const p=new Px(84,50);d.art(p);d._im=p.canvas();}g.drawImage(d._im,x-2,y-49);
    const n=found();for(let i=0;i<12;i++){const c=i%4,r=i>>2,bx=x+3+c*19,by=y-48+r*14;if(i<n){g.fillStyle='rgba(20,40,50,.35)';g.beginPath();g.ellipse(bx+7,by+15,7,2,0,0,7);g.fill();g.drawImage(half(BITS[i]),bx-1,by);}else{g.globalAlpha=.4;g.strokeStyle='#fff8e0';g.lineWidth=1;g.setLineDash([2,2]);g.strokeRect(bx+1.5,by+5.5,11,8);g.setLineDash([]);g.globalAlpha=1;}}}});
/** A 16-pixel copy for the blanket, by dropping every third row and column: stays crisp */
const _half={};const half=id=>_half[id]||(_half[id]=(()=>{const im=ItemArt.get('ch07_'+id),c=makeCanvas(16,16),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,16,16);return c;})());
const blanketText=()=>{const n=found();return n<4?`Zara has put down a blanket. ${n?'There is a label for each part. She has very *firm* handwriting.':'Eleven empty spaces, marked in chalk, waiting.'}`:[`${n} on the blanket. Felix has labeled them all in *crayon*.`,['The cup holder just says "*WOW*".','The horn says "ME TOO!!"','The cushion says "whose?" He has drawn a little question mark with a *face*.'][n%3]];};
/** One invisible thing per buried part: lights up a patch of sand when you are close, and says Dig. */
defObj('ch07_buried',{w:1,h:1,solid:false,flat:true,size:[16,16],art(){},draw(g,x,y,t,o){
  if(!wave().includes(o.o.i))return;const d=near(o.x,o.y);if(d>2)return;const c=['#fff2b0','#ffd070','#f8a850'][d];
  g.fillStyle='rgba(120,70,40,.3)';g.beginPath();g.ellipse(x+8,y-5,8,4.4,0,0,7);g.fill();g.fillStyle='#f8dca0';g.beginPath();g.ellipse(x+8,y-6.4,7,3.6,0,0,7);g.fill();g.fillStyle='#fff0c4';g.beginPath();g.ellipse(x+6.5,y-7.4,3.6,1.6,0,0,7);g.fill();
  for(let i=0;i<3;i++){const k=((t*.02+i/3)%1);g.globalAlpha=1-k;g.fillStyle=c;g.fillRect(Math.round(x+4+i*4),Math.round(y-8-k*12),1,2);}g.globalAlpha=1;}});

/** The bug that does the digging: whoever knows Dig, else whoever is in front. */
const digger=()=>G.party.find(b=>b.moves.includes('Dig'))||G.party.find(b=>b.hp>0)||G.party[0];
async function digUp(s,o){
  const i=o.o.i;if(!wave().includes(i)||flag('c7_p'+i))return;const n=found();Hunt.since=0;
  const f=World.ent('follower'),b=digger();s.music(null);
  if(f){f.bug=b.id;await s.jump('follower',2);}
  for(let k=0;k<4;k++){s.sfx('dig');s.shake(2,6);s.burst([o.x,o.y],'dust',10,{c:pick(['#e8c078','#f8dca0','#c89050']),v:1.5});await s.wait(11-k);}
  s.sfx('clang');s.burst([o.x,o.y],'spark',8);await s.wait(10);Show.x=o.x;Show.y=o.y-(riding()&&near(o.x,o.y)===0?1.1:0);showBit(n===5?'parcel':BITS[n]);s.sfx('item');await s.wait(34);
  try{await PIECES[n](s,o);}finally{Show.id=null;}
  setFlag('c7_p'+i);World.refresh();s.mapMusic();Hunt.band=0;Hunt.heat=0;
  const m=found();if(m!==4&&m<11){s.toast(m<4?`${m} of 4 found`:`${m} of 12 found`);
    const q=SPOTS[nearest()[0]],p=World.player,d=COMP[(Math.round(Math.atan2(q[1]-p.y,q[0]-p.x)/(Math.PI/4))+8)%8];await s.read(`Steinbeck sniffs the air. He turns his long neck and looks *${d}*.`);}
  if(m===4){await felixArrives(s);return;}
  if(m===11){await nightFalls(s);return;}
}
const got=async(s,id,t)=>{s.give(id,1,{quiet:true});s.sfx('fanfare');await s.say(null,t,{pic:'item:ch07_'+(Show.id||'cup')});};

// Parts turn up in this order whatever you dig first, so the jokes land in the right place.
const PIECES=[
  async s=>{
    await s.read(['It is a *cup holder*.',"There's still a cup in it."]);
    const c=await s.choose(null,'The tea is still hot.',['Drink it','Leave it']);
    if(c===0){s.sfx('eat');await s.wait(20);s.heal();await s.read('It tastes like the future, with a little mint. Everybody feels *much* better.');}
    else await s.read('Your bug drinks it. Your bug hums for a minute.');
    await got(s,'metal','You got the *cup holder*! Zero-gravity steel. Dishwasher safe.');
  },
  async s=>{
    await s.read('It is the *horn*.');
    for(let k=0;k<3;k++){const c=await s.choose(null,k?'Again?':'It is a very big horn.',[k?'Again':'Press it','Leave it']);if(c===1)break;s.sfx('honk');s.shake(3,10);await s.wait(34);
      const cam=World.ent('camel');if(cam){await s.emote('camel',['!','anger','star'][k],20);s.sfx('honk',{pitch:.7+k*.1});cam.vz=2;cam.z=.01;await s.wait(36);}
      if(k===2){await s.wait(50);s.sfx('honk',{pitch:1.3,v:.25});await s.read(['...','From very, very far away, somebody honks *back*.']);}}
    await got(s,'orb','You got the *horn*! Steinbeck is not a fan of it.');
  },
  async s=>{
    await s.read(['A *seat cushion*. Seat four of four. Somebody has stitched a name on it.','*DOC*.',"There's a crossword stuffed down the side, and a pencil."]);
    await s.read('One clue: seven letters, "home". It has been filled in and erased so many times there is a hole.');
    await got(s,'wire','You got *seat four*! Nobody has sat on it in ten years, except a *spider*.');
  },
  async s=>{
    await s.read('The *autopilot*. It is a gray box with one button. The button says *YES*.');
    const c=await s.choose(null,'It seems to be waiting.',['YES','Not today']);
    if(c===0){s.sfx('type');await s.wait(20);await s.read(['*WHERE TO?*','*...YOU SAID "YES". THERE IS NO PLACE CALLED "YES".*','*GOING THERE ANYWAY.*']);s.sfx('engine');s.shake(2,20);await s.wait(30);await s.read('It drives eleven inches into a rock and stops, very pleased.');}
    else await s.read('The button goes dim. You feel like you let it down.');
    await got(s,'metal','You got the *autopilot*! It explains a lot about the landing.');
  },
  // ── after Felix ──
  async s=>{
    await s.read(["A yellow sign that unfolds, and unfolds, and unfolds.","*CAUTION: WET FLOOR.* In every language there is.",'One of the languages is a smell.']);
    await got(s,'wire','You got the *wet floor sign*! Felix will want to sniff every language.');
  },
  async s=>{
    await s.read(['A package! Brown paper, string, a nice neat label.','It is addressed to *you*.']);
    await s.wait(30);await s.emote('player','...',30);await s.read('It is *breathing*.');
    await s.wild('mimic',32,{must:true,noRun:true,nocatch:true,boss:true,bg:'desert',music:'battle',name:'PARCEL MIMIC'});
    s.mapMusic();s.music(null);
    await s.read(['The package folds itself up and hops away over the dunes. It does not say sorry.','It was sitting on the ship\'s *side mirror* the whole time.']);showBit('mirror');
    await got(s,'metal','You got the *side mirror*! "Objects in mirror are older than they appear."');
  },
  async s=>{
    await s.read('A *customer service bell*.');
    let c=0;for(let k=0;k<3&&c===0;k++){c=await s.choose(null,k?'Nobody comes.':'You could ring it.',[k?'Ring it again':'Ring it','Leave it']);if(c===0){s.sfx('ding');await s.wait(40);}}
    if(c===0){await comeOver(s,'rax');await s.say('rax','Yeah? How can I help?');await s.wait(40);await s.say('rax',['...','Sorry. I used to work in a *hotel*.']);await goHome(s,'rax');}
    await got(s,'orb','You got the *bell*! Try not to ring it near Rax.');
  },
  async s=>{
    await s.read(["The navigator's *map of Earth*. A big arrow says *YOU ARE HERE*.",'It is pointing at a coffee stain.']);
    await s.read('On the back, underlined four times: "Left at the big wet one. *LEFT.*"');
    await got(s,'wire',"You got the *star map*! It has never once been right.");
  },
  async s=>{
    if(!flag('c7_scorp')){
      await s.read(['A big flat plate. It has only been here since *last night*.','Somebody has already moved in under it. There is a tiny *doormat*.']);await s.wait(16);
      await s.wild('scorpion',32,{noRun:true,bg:'desert'});setFlag('c7_scorp');s.mapMusic();await s.read('The doormat says *GO AWAY* on both sides.');
    }
    await s.read(["The ship's *warranty*. It covers everything. Falling, exploding, deserts, camels.",'It ran out four hundred and eighteen million years ago.']);
    await s.read('You just missed it.');
    await got(s,'metal','You got the *warranty*! It is engraved on a solid plate. They must have been so sure.');
  },
  async s=>{
    await s.read('A chair with straps, a spring as big as your leg, and a sticker that says *DO NOT SIT*.');
    await comeOver(s,'felix');
    await s.say('felix',["An *ejection seat!* Oh, that's beautiful. May I?","It's perfectly safe. After a fall like that there's no chance it still w"],{});
    const f=World.ent('felix');s.sfx('bounce');s.shake(6,14);if(f){f.vz=9;f.z=.01;f.emote={k:'!',t:40};}
    await s.wait(24);if(f)f.hidden=true;await s.wait(100);await s.emote('camel','...',40);await s.wait(30);
    if(f){f.hidden=false;f.z=110;f.vz=0;}s.sfx('fall');await s.wait(28);while(f&&f.z>0&&!Test.fast)await s.wait(1);if(f){f.z=0;f.vz=0;}s.sfx('slam');s.shake(5,14);s.burst('felix','dust',20,{c:'#e8c078',v:2});await s.wait(40);
    await s.say('felix',['Still works.','I could see my *house!*']);await goHome(s,'felix');
    await got(s,'metal','You got the *ejection seat*! It is now marked DO NOT SIT, FELIX.');
  },
  async s=>{
    await s.read(['A box. Bright orange. Somebody has written *BLACK BOX* on it.','You press the green button.']);
    s.quiet(false);s.sfx('static');await s.wait(30);
    await s.say('cmd','Everybody rate your calm. One to five.',{pic:null});
    await s.say('nav','Is five good?',{pic:null});
    await s.say('eng','Who touched the bl',{pic:null});
    s.sfx('explode');s.shake(8,30);await s.wait(50);await s.read('...');
    await s.say('nav',["The core's rolling away.","It's rolling toward that hole. The one with the *teeth*."],{pic:null});
    s.sfx('crunch');await s.wait(30);await s.say('eng','It ate it.',{pic:null});await s.wait(40);
    await s.say('cmd','Leave it. Hats on. We find the *King*, he signs, we all go *home*.',{pic:null});await s.say('eng','And if *Returns* gets here first?',{pic:null});await s.wait(40);
    await s.say('cmd',['Walk *normally*.','People here walk normally. I have read about it.'],{pic:null});
    s.sfx('static');await s.wait(50);s.shake(2,20);
    await s.say(null,['*YOU ARE LATE RETURNING THIS PARCEL.*','*SOMEBODY IS COMING TO PICK IT UP.*','*PLEASE DO NOT GET UP.*']);
    s.sfx('click');await s.wait(50);await s.read('That last voice was not anybody from the ship.');
    await got(s,'orb','You got the *black box*! It is warm on one side.');
  },
];
/** Somebody jogs over from just off the screen, and jogs off again after. */
const HOME={rax:[31,26],zara:[35,26],felix:[28,22]};
async function comeOver(s,id){const p=World.player,e=World.ent(id);if(!e)return;const side=[[1,0],[-1,0],[0,1],[0,-1]].find(([a,b])=>World.free(p.x+a,p.y+b,e))||[1,0],tx=p.x+side[0],ty=p.y+side[1];
  let sx=tx,sy=ty;for(let k=1;k<=8;k++){const nx=tx+side[0]*k,ny=ty+side[1]*k;if(!World.free(nx,ny,e))break;sx=nx;sy=ny;}
  World.place(e,sx,sy);await s.walk(id,[tx,ty],{run:true});s.face(id,'player');s.face('player',id);}
async function goHome(s,id){const e=World.ent(id);if(!e)return;const p=World.player;await s.wait(6);const dx=Math.sign(e.x-p.x),dy=Math.sign(e.y-p.y),d=dx>0?'r':dx<0?'l':dy>0?'d':'u';let n=0;while(n<7&&World.free(e.x+dx*(n+1),e.y+dy*(n+1),e))n++;if(n)await s.walk(id,d+n,{run:true});World.place(e,...HOME[id]);}

// ── riding: Steinbeck has seen how fast you walk ──
/** Only on this map, while there are parts all over the desert, and again on the way to the pit. The player and the real camel are hidden; one object draws both of them. */
const riding=()=>(Q('c7_dig2')||Q('c7_pit')&&G.companion==='camel')&&flag('c7_ride')&&World.map&&World.map.id==='wreckage';
defObj('ch07_rider',{w:1,h:1,size:[8,8],solid:false,art(){},draw(g){
  if(!riding())return;const p=World.player,t=World.t,x=p.px+8,y=p.py+15-(p.z||0)-(p.arc||0),d=p.dir,fr=p.moving?[1,0,2,0][Math.floor(p.anim*2)%4]:0,b=fr?-1:0;
  g.fillStyle='rgba(20,16,50,.24)';g.beginPath();g.ellipse(x,p.py+14,d==='left'||d==='right'?12:8,3.2,0,0,7);g.fill();
  const you=(dx,dy,cut)=>{g.save();g.beginPath();g.rect(x-24,y-80,48,80-cut);g.clip();Chars.draw(g,G.sprite||'player',x+dx,y+dy,d,0,{t});g.restore();},cam=()=>Chars.draw(g,'camel',x,y,d,fr,{t});
  if(d==='down'){you(0,-17-b,17);cam();}else if(d==='up'){cam();you(0,-19-b,22);}else{cam();you(d==='left'?3:-3,-18-b,21);}}});
function rideUpdate(){
  const p=World.player,on=riding(),o=World.objs.find(o=>o.type==='ch07_rider');p.hidden=on;p.tall=on?14:0;
  if(o){o.x=p.x;o.y=p.y;o.o.z=(p.py+15.5)/TS;}
  const c=(World.tail||[]).find(e=>e.id==='companion');if(c&&!Knee.on)c.hidden=on;
  if(on&&p.moving&&p.dur>5&&!p.jump){p.step=Math.round(p.step*5/p.dur);p.dur=5;p.run=true;}
}
/** He does not kneel. He picks you up by the collar. */
/** You have a horn and a camel. Everybody within earshot has an opinion. */
const Honk={busy:0,cool:0,n:0};
function honkUpdate(){
  if(Script.running||Dialog.active)Honk.busy=12;else if(Honk.busy)Honk.busy--;if(Honk.cool)Honk.cool--;
  if(!riding()||Honk.busy||World.promptAt)return;World.prompt='Honk';if(!Input.pressed('a')||Honk.cool)return;
  Honk.cool=26;Honk.n++;const p=World.player;Sfx('honk',{pitch:.92+(Honk.n%3)*.08});Fx.shake(2,8);p.vz=1.8;p.z=.01;World.burst(p.px+8,p.py-22,'note',3);
  for(const e of World.ents){if(Math.hypot(e.x-p.x,e.y-p.y)>8)continue;if(e.kind==='bug'){e.mood='shy';e.vz=3;e.z=.01;}else if(!e.z){e.vz=2.4;e.z=.01;e.emote={k:{rax:'anger',zara:'!',felix:'heart'}[e.id]||'!',t:40};}}
}
async function mount(s){
  if(flag('c7_ride'))return;const p=World.player,c=World.ent('camel');s.face('player','right');
  if(c){const d=World.free(p.x-1,p.y,p)?-1:1;World.place(c,p.x+d*(World.free(p.x+d*2,p.y,p)?2:1),p.y);s.face('camel','player');s.face('player','camel');}
  await s.wait(20);await s.read('Steinbeck looks at the desert. He looks at your *legs*. He looks at the desert.');await s.emote('camel','...',50);
  s.sfx('chomp');s.shake(2,6);p.vz=5.4;p.z=.01;p.dir='down';await s.wait(26);setFlag('c7_ride');rideUpdate();p.z=0;p.vz=0;s.sfx('bounce');s.burst('player','dust',14,{c:'#f0d090',v:1.6});await s.wait(30);
  await s.read('He puts you on his back, like a bag of *groceries*.');await s.emote('player','!',30);s.toast(`He is FAST. Press ${Input.label('a')} to honk.`,{life:240});
}
// ── a camel, kneeling: the sprite sinks and its legs fold ──
const Knee={on:null,k:0,to:0,c:null};
function kneelDraw(X){
  if(!Knee.on)return;const e=Knee.on;Knee.k+=clamp(Knee.to-Knee.k,-.25,.25);if(Knee.to===0&&Knee.k<=0){e.hidden=false;Knee.on=null;return;}
  const W=56,H=56,d=Math.round(Knee.k);if(!Knee.c)Knee.c=makeCanvas(W,H);const g=Knee.c.getContext('2d');g.clearRect(0,0,W,H);g.imageSmoothingEnabled=false;Chars.draw(g,'camel',28,50,e.dir,0,{t:0});
  const x=Math.round(e.px+8-28),y=Math.round(e.py+15-50);X.fillStyle='rgba(20,16,50,.22)';X.beginPath();X.ellipse(e.px+8,e.py+14,13,3,0,0,7);X.fill();
  X.drawImage(Knee.c,0,0,W,50-d,x,y+d,W,50-d);if(d>3)for(const lx of[17,30]){for(const[c,a,b,w,h]of[['#3a1c18',0,1,12,3],['#3a1c18',1,0,10,5],['#b8481c',1,1,10,3],['#d87038',2,1,7,1],['#8a3014',1,3,8,1],['#4a2a24',9,1,2,3]]){X.fillStyle=c;X.fillRect(x+lx+a,y+46+b,w,h);}}
}
async function kneel(s,id){const e=World.ent(id);if(!e)return;Knee.on=e;Knee.k=0;Knee.to=8;e.hidden=true;await s.wait(40);}
async function getUp(s){Knee.to=0;await s.wait(36);if(Test.fast&&Knee.on){Knee.on.hidden=false;Knee.on=null;}}

// ═════════════ scenes at the wreck ═════════════
async function wake(s){
  setFlag('noTravel');s.rest('wreckage',14,43,'down');await s.fadeOut(0);s.bars(true);s.music(null);await s.wait(50);
  await s.read(['...','Something is chewing.','It is very close.']);await s.wait(30);await s.read('It is your *sleeve*.');
  await s.chapter(7,'DUST');
  s.place('player',14,43,'left');s.place('steinbeck',12,43,'right');s.face('joad','down');
  await s.pan(33,21,1);await s.fadeIn(90);s.sfx('wind');await s.wait(90);s.mapMusic();await s.pan(14,43,150);World.cam.follow=true;await s.wait(20);await s.emote('player','!');await s.emote('steinbeck','...');
  s.bars(false);setFlag('c7_woke');await s.say('joad','Hey. *North* of you. By the fire.');s.face('player','joad');
}
async function joadTalk(s){
  if(Q('c7')){
    s.face('joad','player');await s.say('joad','Morning.');await s.wait(30);await s.say('joad','You fell.');
    s.face('joad','up');await s.wait(50);s.face('joad','player');await s.say('joad','From up.');
    const c=await s.choose('joad',"Broke your arm. Camel fixed it.",['The CAMEL fixed it?','Where am I?','Where is the ship?']);
    if(c===0)await s.say('joad',['He did a year at vet school.','As the patient. He watched.']);
    if(c===1)await s.say('joad',['Desert.',"There's more of it that way."]);
    if(c===2)await s.say('joad',["You're standing on some of it."]);
    await s.read('There is a splint on your arm. It is tied with a very neat *bow*.');
    // the kneel
    s.music(null);const p=World.player;await s.wait(20);await s.walk('steinbeck',[p.x-2,p.y]);s.face('steinbeck','right');s.face('player','steinbeck');await s.emote('steinbeck','?',30);
    s.sfx('pop');const k=s.spawn({id:'kingbug',sprite:null,bugSprite:'pillbug',x:p.x-1,y:p.y,dir:'left'});k.vz=2;k.z=.01;await s.wait(40);
    await s.read(['The *pillbug* climbs out of your bag to see who keeps sniffing.','The camel looks at the pillbug. The pillbug looks at the camel.']);await s.wait(50);
    await kneel(s,'steinbeck');s.sfx('hum');await s.wait(80);await s.read('The camel *kneels*.');s.face('player','joad');await s.wait(40);await s.say('joad','Huh.');
    await s.say('joad',['*Steinbeck* never does that.','Not for me. Not for the mayor. Not for *soup*.']);
    await getUp(s);s.sfx('pop');s.despawn('kingbug');s.mapMusic();
    await s.say('joad',"Rest here anytime. Kettle's on.");s.heal();
    await s.say('joad',['Two people up at your big silver ship. Pulling pieces off it.','*Northeast*. Follow the path up.']);s.quest('c7_wreck');return;
  }
  if(Q('c7_wreck')||Q('c7_learn')){const c=await s.choose('joad',"Those two are still at your ship. *Northeast*, up the path. Tea first?",['Yes please','Not now']);if(c===0){s.sfx('eat');s.heal();await s.say('joad','Good for bugs too.');}else await s.say('joad','Hm.');return;}
  if(Q('c7_dig')||Q('c7_dig2')){const c=await s.choose('joad',`Saw one come down *${fell()}*. Camel's face tells you when you're close.`,['Rest a while','Back to it']);if(c===0){s.sfx('eat');s.heal();await s.say('joad','There.');}return;}
  if(flag('gameDone')){await s.say('joad',['Heard you were on the moon.','How was it?']);await s.say('joad','Hm. Quiet, I bet.');return;}
  if(Q('c7_truck'))return s.say('joad',['Felix is on the big road with his truck. It\'s *east* of here.','He waved. Both arms.']);
  await s.say('joad','Hm.');
}
const dentOpen=()=>DONE()&&(!R('c12')||flag('gameDone'));
async function wreckTalk(s,e){
  if(DONE())return dentTalk(s,e);
  if(Q('c7'))return s.say(e.id,e.id==='rax'?["Shh. I'm selling a *door*.","If you're lost, ask Joad. He's by the fire, *southwest* of here."]:["Kid, what happened to your *arm?*","Go see Joad. He's by the fire, *southwest* of here. We'll be here a while."]);
  if(Q('c7_wreck'))return raxZara(s);
  if(Q('c7_learn'))return e.id==='rax'?teachDig(s):s.say('zara',['Go on, tell Rax which bug should learn to dig.','Rax tried to learn it himself. It was a long week.']);
  if(e.id==='rax')return s.say('rax',[pick(["I found a spring! It's mine till you say it isn't.","If it's shiny it's yours. If it's shiny and *small*, let's talk.","That camel is better than any machine."]),"Walk around and watch the camel's face. *Red* lights mean dig!"]);
  await s.say('zara',`${togo()} to go. I saw one come down *${fell()}*.`);
  const c=await s.choose('zara','Your bugs look tired. Juice?',['Yes please','No thanks']);if(c===0){s.heal();await s.say('zara','There. No charge. You fell out of the *sky*.');}
}
async function dentTalk(s,e){
  if(e.id==='zara'){const c=await s.choose('zara',flag('gameDone')?["Rax opened a *second* dent. He dug it himself. It's not the same."]:["Forty people yesterday. To look at a *hole*.","Rax is unbearable. Juice?"],['Yes please','No thanks']);if(c===0){s.heal();await s.say('zara','On the house. We could *buy* a house.');}return;}
  if(flag('c7_dentseen'))return s.say('rax',pick(['No re-entry. That was a *premium* dent experience.',"I'm thinking of doing *mugs*."]));
  await s.say('rax','Step right up. *THE DENT.* Made by an actual spaceship. Five coins.');
  const c=await s.choose('rax','For you? Five coins.',['I MADE it','Five coins','No']);
  if(c===2)return s.say('rax',"Your loss. It's not getting any *deeper*.");
  if(c===0)await s.say('rax',['The *artist!* In person!','...Six coins.']);
  if(G.money<6)return s.say('rax',"You don't have it? Then look at it from over *there*. Squint.");
  await s.money(c===0?-6:-5);setFlag('c7_dentseen');s.face('player','up');await s.pan(33,20,40);await s.wait(60);await s.read('It is a very good dent.');await s.camBack();
  await s.say('rax','Gift shop.');await s.read("The gift shop is a *bucket*. You pick something from the bucket.");await s.give('shinyrock',2);
}
async function raxZara(s){
  if(!Q('c7_wreck'))return;s.music(null);s.face('rax','zara');s.face('zara','rax');
  if(!flag('c7_met')){
    await s.pan(33,24,40);
    await s.say('zara',"It's a *door*, Rax. You can't sell a door. Where's it a door *to*?");
    await s.say('rax',"It's a door to four hundred coins, Zara.");
    await s.camBack();await s.emote('rax','!');s.face('rax','player');s.face('zara','player');
    await s.say('rax',['Oh, look. A customer.']);
    await s.say('rax',["Finders keepers. That's the only law out here.",'We had one meeting. It was *short*.']);
    const c=await s.choose('zara','Can we help you?',['That is my ship.','I fell out of that.','I want the door.']);
    if(c===0)await s.say('zara','Got a receipt? Nobody ever has a receipt.');
    if(c===1)await s.say('rax','Then finders keepers, we found *you*.'),await s.say('zara',"No, Rax. We have nowhere to put a *kid*.");
    if(c===2)await s.say('rax','Four hundred and *ten*. It just got popular.');
    setFlag('c7_met');
  }
  if(!flag('c7_rax')){
    await s.say('rax','You want your ship back? Win it.');
    await s.battle({name:'WANDERER RAX',sprite:'rax',who:'rax',team:[['darkbeetle',29],['dlocust',29],['desertant',30]],bg:'desert',money:420,intro:'Finders keepers!',lose:'Losers... weepers.'});
    setFlag('c7_rax');await s.say('rax',"Huh. Zara, this kid's got *technique*.");
  }
  s.face('zara','player');await s.say('zara',['Time out, everybody. Your bugs look tired. *Juice*.',"I don't fight tired bugs. It's rude, and it's over too fast."]);s.heal();
  if(!flag('c7_zara')){
    await s.battle({name:'DUNE SCOUT ZARA',sprite:'zara',who:'zara',team:[['velvetant',30],['camelspider',30],['scorpion',30]],bg:'desert',money:460,intro:'Now we can do this right.',lose:'That was *beautiful*.'});
    setFlag('c7_zara');
  }
  s.heal();s.mapMusic();
  await s.say('zara',"All right. It's your ship. We'll put the door back.");s.face('rax','zara');await s.say('rax',"But I took it off so *nicely*.");s.face('rax','player');
  await s.say('zara',['Parts flew off it when it hit. They went in *deep*.','Twelve of them, we figure. A shovel is no good. The sand slides right back in.']);
  await s.say('rax','You need a bug that can really *dig*. Here. This scroll was wrapped around a sandwich.');
  if(!hasItem('digscroll'))await s.give('digscroll');
  s.quest('c7_learn');await teachDig(s);
}
async function teachDig(s){
  if(!Q('c7_learn'))return;const known=G.party.find(b=>b.moves.includes('Dig'));let b=known;
  if(!known){const i=await s.choose('rax','So. Which bug learns to *dig*?',G.party.map(b=>bugName(b)),{});b=G.party[Math.max(0,i)];
    if(await ItemUse.learn(b,'Dig'))await s.read(`*${bugName(b)}* learned *DIG*!`);
    else await s.read(`*${bugName(b)}* won't use *DIG* in a battle. But it will dig out here any time you ask.`);}
  setFlag('taughtDig');
  // a first go, right here
  await s.say('zara','Try it. Anywhere. Well. Not under *me*.');
  const f=World.ent('follower');if(f){f.bug=b.id;await s.jump('follower',2.4);}
  for(let k=0;k<4;k++){s.sfx('dig');s.shake(2,6);s.burst('player','dust',9,{c:'#e8c078',v:1.5});await s.wait(10);}
  s.sfx('coin');await s.wait(16);await s.read('A boot! A left boot.');await s.say('rax',['...',"I've been looking for that since *March*."]);
  // enter Steinbeck
  s.music(null);await s.wait(10);const p=World.player;s.hide('steinbeck');s.companion('camel');s.sfx('grass');const c=World.ent('camel');
  if(c){World.place(c,p.x-7,p.y);await s.walk('camel','r6',{speed:9});s.face('camel','player');}s.mapMusic();
  await s.say('zara',["That's *Steinbeck*, Joad's camel. He can smell metal through ten feet of sand.","Four parts fell close around the ship. Walk around it and *watch his face*."]);
  await s.say('rax',['Five lights, next to his face. *Blue* means you are cold. *Red* means you are hot.',"All five lit up, and his tongue out? You're standing right on it. *Dig!*"]);
  await s.read(`When all five lights are on, press *${Input.label('a')}* to dig.`);
  Hunt.since=0;s.quest('c7_dig');
}
async function felixArrives(s){
  s.music(null);await s.wait(30);await s.say('felix','...eeeeeEEEEE',{pic:null,name:'???'});
  const p=World.player,run=d=>{let n=0;while(n<8&&World.free(p.x+d*(n+1),p.y,p))n++;return n;},side=run(1)>=run(-1)?1:-1,far=Math.max(1,run(side));
  const cm=World.ent('camel');if(cm){const k=World.free(p.x-side,p.y,p)?World.free(p.x-side*2,p.y,p)?2:1:0;World.place(cm,p.x-side*k,p.y-(k?0:1));s.face('camel',side>0?'right':'left');}
  s.face('player',side>0?'right':'left');await s.emote('player','?',30);
  s.spawn({id:'felix',sprite:'felix',x:p.x+side*far,y:p.y,dir:side>0?'left':'right'});if(far>1)await s.walk('felix',(side>0?'l':'r')+(far-1),{speed:5});
  s.sfx('squeak');s.shake(2,8);await s.jump('felix',3);s.face('player','felix');
  await s.say('felix',['*I SAW IT!*','I saw it! I saw it come *down!*']);
  await s.say('felix',["I've pointed a telescope at the sky for eleven years. *Eleven.* Do you know what I saw?",'A trash bag.']);
  await s.wait(30);await s.say('felix','And last night, a *SPACESHIP!* I was brushing my TEETH!',{mood:'happy'});
  s.sfx('squeak');await s.emote('felix','sweat',40);await s.read('He is crying so hard his glasses have come off. He is *beaming*.');
  s.face('camel','felix');await s.emote('camel','heart',40);await s.read('Steinbeck licks his face, once, all the way up.');
  await s.say('felix',["Thank you. I'm Felix. *Dr.* Felix Okafor. I do physics. Mostly alone."]);
  const c=await s.choose('felix','Please, please tell me you were *in* it.',['I was driving. Sort of.','I have a horn. Look.','There were three aliens.']);
  if(c===0)await s.say('felix','*Sort of!* You SORT OF DROVE a SPACESHIP! I need to sit down. I am sitting down.');
  if(c===1){s.sfx('honk');await s.wait(20);await s.say('felix','I *heard* that! I honked back! I was so *lonely!*');}
  if(c===2)await s.say('felix',["*Three!* ...Where are they? Are they all right? Do they like *soup?*"]);
  await s.say('felix',["We're going to fix it. It'll fly. I've had the drawings done since I was nine."]);
  await s.read('He shows you the drawings. They are in *crayon*. They are, in fact, completely correct.');
  await s.say('felix',["Four parts! It needs twelve. The other eight are all over the *desert*.","Zara saw where they fell. Ask her! I'll be here, hugging the ship."]);
  s.despawn('felix');setFlag('c7_felix');s.quest('c7_dig2');World.place(World.ent('felix'),p.x+(World.free(p.x+1,p.y)?1:0),p.y+(World.free(p.x+1,p.y)?0:1));await goHome(s,'felix');await mount(s);
}
async function nightFalls(s){
  s.music(null);await comeOver(s,'felix');await s.say('felix',["Eleven! So the last one is the *core*. The anti-gravity part. It makes the ship go *up*."]);
  await s.say('felix',"And the black box said it's in... a hole. With *teeth*.");await s.wait(40);
  await s.fadeOut(60,'#1c1840');const fx=World.ent('felix'),fp=fx?[fx.x,fx.y]:[World.player.x+1,World.player.y];setFlag('c7_dusk');s.quest('c7_rest');World.refresh();s.spawn({id:'felix3',sprite:'felix',name:'DR. FELIX OKAFOR',x:fp[0],y:fp[1],dir:'left'});s.sfx('wind');await s.wait(50);await s.fadeIn(70);
  s.music('night');await s.wait(20);
  const p=World.player,e=World.ent('felix');s.spawn({id:'joad2',sprite:'joad',name:'CAMEL MAN JOAD',x:p.x,y:p.y});const j=World.ent('joad2');let k=1;while(k<6&&World.free(p.x-k-1,p.y,j))k++;World.place(j,p.x-k,p.y,'right');if(k>1)await s.walk('joad2','r'+(k-1),{speed:16});s.face('player','joad2');
  await s.say('joad','Supper.');await s.wait(30);
  await s.jump('felix3',2);await s.say('felix','But the hole! The core! The *teeth!*');await s.say('joad',['Nobody goes near that hole at night.','What lives in it wakes up *hungry*. Supper.']);
  s.face('joad2','up');await s.say('joad',["My place. Take the road *north*, behind your ship.","You'll hear it before you see it."]);
  await s.fadeOut(20);s.despawn('joad2');s.despawn('felix3');s.refresh();await s.fadeIn(20);
}

// ═════════════ the crash site ═════════════
const wildList=[['desertant',28,31,12],['dlocust',28,31,12],['darkbeetle',28,31,10],['velvetant',29,31,8],['camelspider',29,32,7],['scorpion',29,32,7],['scarab',29,32,6],['jewel',30,32,1]];
defMap('wreckage',{
  name:'THE WRECK',theme:'dust',music:()=>phase()==='night'?'night':'desert',bg:'desert',weather:()=>phase()==='night'?'stars':'dust',start:[14,43],startDir:'left',
  light:()=>({dawn:'#ffd6c8',day:'day',night:'night',gold:'#ffd2a4',after:'day'})[phase()],lantern:60,
  gates:{start:[14,43],camp:[16,43],truck:[50,47],north:[31,2],pit:[57,33]},
  rows:/*rows:wreckage*/[
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^.===.^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^.===.^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..===^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..===^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..===.^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^..===...^^^^^^^^..^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^.....^^^^...===.....^^^^^^...^^^^^^^^^^^^',
    '^^^^^^^^^^...^^^^^.............===........^.......^^^^^^^^^^',
    '^^^^^^^^^............,,,,,,,...===.................^^^^^^^^^',
    '^^^^^^^^^............,,,,,,,..===.........ssss......^^^^^^^^',
    '^^^^^^^......^^^^^^..,,,,,,,..===.......ssss,,,,,,......^^^^',
    '^^^^^^^ss...^^^^^^^...,,,,,...===......ssss,,,,,,,.....^^^^^',
    '^^^^^^sssss.^^^^^^^...........===......ssss,,,,,,,.....^^^^^',
    '^^^^^^ssssss.^^^^^............===.........s,,,,,,,,.....^^^^',
    '^^^^^^^ss.....^^..............===..............,,,,.....^^^^',
    '^^^^^^........................===..............,,,.....^^^^^',
    '^^.^^mmmmm.....................===.............,,,.....^^^^^',
    '^^...mmmmm.....................===.............,,,sss..^^^^^',
    '^^...mmmmm...mmm..............................ssssssss..^^^^',
    '^^^.........mmmmm..............mmmmmmmmmm.......sssssssss^^^',
    '^^^^.......mmmmmmm......m....mmmmmmmmmmmmm.....sssssssssss^^',
    '^^^^^^......mmmmm...mmmmmmmmmmmmmmmmmmmmmm.....sssssssssss^^',
    '^^^^^^.......mmm..mmmmmmmmmmmmmmmmmmmmmmmm.....ssssssssss^^^',
    '^^^^^^...........mmmmmmmmmmmmmmmssssmmmmmm.....ssss...,,^^^^',
    '^^^^^^.....,,,....mmmmmmmmmmmmmssssssmmmm..........,,,,,^^^^',
    '^^^^^^...,,,,,......mmmmmmmmmmmmssssmmmm...........,,,,,.^^^',
    '^^^^^^sss,,,,,............m.....mmmmmmmm...^^^^^^^^,,,,.^^^^',
    '^^^^^sssssssss..............==..==mmmm.....^^^^^^^^^,,..^^^^',
    '^^^^..ssssssss.............==....==.........^^^^^^^^....^^^^',
    '^^^^...ssssss............==......==..........^^^^^........^^',
    '^^^....ssss.............==........==......................^^',
    '^^^....,,........^^^^^^==.........==........................',
    '^^.....,,.,,,,...^^^^^^==^........==.............=======....',
    '^^.....,,,.,,,...^^^^^==^^.......===........================',
    '^^.....,,........^^^^^==^........================.......====',
    '^^^^^^................==........==..========................',
    '^^^^^^^..............==.........==.......................^^^',
    '^^^^^^^..............==.,,,...s==......^^^^^............^^^^',
    '^^^^^^^.............==.,,,,,ss==ss....^^^^^^^....ssss..^^^^^',
    '^^^^^^^............==..,,,,,,s==sss....^^^^^.....sssssssss^^',
    '^^^^^^...........==....,,,,,,==ssss......^.......sssssssss^^',
    '^^^^^...........==......,,,====ss.,,,,,..........ssssssss^^^',
    '^^^^^....................=======..,,,,,...........ssss.^^^^^',
    '...^.............==...=====...==....,,,................^^^..',
    '.................========.....==........................^^..',
    '============================================================',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    'rrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr',
    '============================================================',
    '............................................................',
    '............ssssss.....................sssss................',
    '^..........ssssssssss................sssssssss............^^',
    '^^^^...........sssss....^^^^^...........sss....^^^^......^^^',
    '^^^^^^^...............^^^^^^^^^^^...........^^^^^^^^^^..^^^^',
    '^^^^^^^^^^^^......^^^^^^^^^^^^^^^^^^^...^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],/*end*/
  objects:[
    ['wreck_hull',30,18,{id:'hull',door:{to:'wreckcabin',at:'door',dir:'up',need:()=>R('c7_learn'),no:'There is a price tag on the door. *400 COINS*. Two people are arguing about it.'},if:()=>!R('c7_truck')}],['ch07_dent',28,18,{if:()=>R('c7_truck')}],['wreck_engine',23,22,{if:()=>!R('c7_truck'),text:'One engine. It ticks as it cools, like a clock that has had a long day.'}],['wreck_fin',19,21,{if:()=>!R('c7_truck')}],['wreck_fin',10,17,{if:()=>!R('c7_truck')}],
    ['crater',6,15,{text:'The first bounce.'}],['crater',13,18,{text:'The second bounce. You can see where NAV steered *left*.'}],
    ['ch07_rider',1,1,{z:0}],['ch07_blanket',37,27,{id:'blanket',label:'Look',text:blanketText,if:()=>flag('taughtDig')&&!R('c7_truck')}],...[[27,25],[38,22],[20,25],[39,26]].map((q,v)=>['scrap_pile',q[0],q[1],{v,if:()=>!R('c7_truck')}]),['sign',29,23,{if:DONE,text:['*THE DENT.* Five coins.','Smaller, underneath: *looking away is free*.']}],
    // Joad's camp, tucked in under the rock
    ['tent_nomad',9,37,{}],['campfire',15,40,{id:'fire',label:'Rest',talk:s=>campRest(s)}],['camel_trough',8,42,{}],['pottery',14,38,{}],['log',17,41,{}],['palm',6,40,{}],['palm',5,43,{}],
    // the highway
    ['road_sign_desert',29,44,{text:['*NOWHERE* 0','*MUSHI CITY* 212','Somebody has drawn a camel on it. It looks just like him.']}],
    ['bus_stop',24,44,{text:['The bus comes on Thursday.',"It doesn't say *which* Thursday."]}],['billboard_swatco',51,44,{text:['*A QUIETER TOMORROW.*','Somebody paid to put this up in the quietest place you have ever seen.']}],
    ['ch07_load',32,46,{id:'load',if:()=>R('c7_truck')&&!DONE(),text:['The whole ship, on a trailer. Six straps, all tight. All tied in *bows*.',"Only one person here ties a bow like that. He's eating a bush."]}],
    ['truck_felix',44,46,{id:'truck',dir:'right',if:()=>flag('c7_felix')&&!DONE(),text:"Felix's truck. The back is full of blankets, wires and one very large net."}],
    // the big skull and its own small desert
    ['sand_skull',21,7,{text:'Something enormous had teeth like these once. It did not floss.'}],['bones',19,11,{}],['bones',27,9,{}],
    // the cactus garden
    ...[[47,20],[49,17],[53,18],[55,21],[50,23],[53,22]].map(q=>['cactus',q[0],q[1],{}]),['cactus_flower',51,18,{text:'It is flowering at eleven in the morning, just because it can.'}],['boulder',55,16,{}],
    // the way to the pit is lined with bones. It is not subtle.
    ...[[40,32],[45,32],[50,31],[55,32],[42,36],[48,36],[53,36]].map((q,i)=>['bones',q[0],q[1],{seed:i}]),
    ...[[6,31],[13,31],[29,37],[35,36],[44,42],[55,42],[28,12],[37,10],[40,15],[52,9],[20,16],[17,28],[26,30],[56,27]].map((q,i)=>['dune_grass',q[0],q[1],{seed:i}]),...[[4,51],[21,50],[33,52],[51,51]].map((q,i)=>['dune_grass',q[0],q[1],{seed:i}]),['cactus',9,52,{}],['cactus',31,52,{}],['bones',26,51,{seed:2}],['cactus',56,51,{seed:1}],['tumbleweed',14,51,{}],['rock',45,52,{}],['tumbleweed',36,30,{}],['tumbleweed',43,21,{}],['boulder',27,6,{}],['boulder',34,10,{}],['rock',9,24,{}],['rock',46,41,{}],
    ...SPOTS.map((q,i)=>['ch07_buried',q[0],q[1],{i,label:'Dig',usable:()=>wave().includes(i)&&near(q[0],q[1])<=1,talk:digUp}]),
    ...SPOTS.map((q,i)=>['dug_hole',q[0],q[1],{if:'c7_p'+i,solid:false,flat:true}]),
  ],
  npcs:[
    {id:'joad',sprite:'joad',x:14,y:41,dir:'down',if:()=>!R('c7_rest')||R('c7_truck')&&!DONE(),talk:joadTalk},
    {id:'steinbeck',sprite:'camel',x:11,y:44,dir:'right',if:()=>G.companion!=='camel'&&!R('c7_dig'),talk:s=>s.read(pick(['The camel chews. He thinks about you. He chews some more.','The camel smells like hay, and somehow like soap.']))},
    {id:'rax',x:()=>DONE()?31:31,y:()=>DONE()?24:26,dir:()=>DONE()?'down':'up',if:()=>!R('c7_rest')||dentOpen(),talk:wreckTalk},{id:'zara',x:35,y:()=>DONE()?24:26,dir:()=>DONE()?'left':'up',if:()=>!R('c7_rest')||dentOpen(),talk:wreckTalk},
    {id:'felix',x:()=>R('c7_truck')?49:28,y:()=>R('c7_truck')?47:22,dir:()=>R('c7_truck')?'left':'down',if:()=>flag('c7_felix')&&(!R('c7_rest')||Q('c7_truck')),talk:felixTalk},
    {id:'gus7',x:29,y:7,dir:'right',if:()=>R('c7_rest')||DONE(),trainer:{sight:5,bg:'desert',money:380,if:()=>R('c7_rest'),team:[['camelspider',31],['scorpion',31]],before:['I guard the *desert*. All of it.','I count it every morning. So far it\'s all *there*.'],won:'Pass, friend. You haven\'t *taken* any.'},talk:s=>s.say('gus7',Q('c7_rest')?["Looking for Joad's Rest? Keep going *north*, right up this road.",'Shake your shoes out first.']:Q('c7_pit')?['The pit? *East* of the ship. Follow the bones.',"Don't bring any of it back. It's been *counted*."]:Q('c7_truck')?["There's a truck running on the big road, way down *south*.","It's shaking my sand."]:['If there\'s sand in your shoes, I\'ll need it *back*.','There are a lot of us Guses. One guards mushrooms. One guards a *roof*. I got the desert.'])},
  ],
  exits:[
    {x:29,y:0,w:5,h:1,to:'joadsrest',at:'south',dir:'up',fixed:true,need:()=>R('c7_rest'),no:s=>s.read(Q('c7_dig')||Q('c7_dig2')?'Steinbeck sits down in the gap. He is not leaving with half a spaceship still in the sand.':Q('c7')?'It is a long way to anywhere. The man by the fire might know where you are.':'You are not going anywhere while two strangers take your ship apart.')},
    {x:59,y:31,w:1,h:5,to:'antlionpit',at:'top',dir:'right',fixed:true,need:()=>R('c7_pit'),no:s=>s.read(Q('c7_rest')?['It is too dark to see the edge. Something down there is *awake*.','Joad said supper first. His place is *north*, up the road behind the ship.']:["A hand-painted sign: *DO NOT.*",Q('c7_dig')||Q('c7_dig2')?'Steinbeck will not go past it. There are still parts to dig up on *this* side.':"It doesn't say do not *what*. Better find out about your ship first."])},
    {x:0,y:43,w:1,h:9,need:()=>false,no:s=>s.read(['You look down the road to *NOWHERE*.','There is nothing there. The sign did warn you.'])},
    {x:59,y:43,w:1,h:9,need:()=>false,no:s=>s.read(DONE()?'Two hundred and twelve miles to the city. Your legs say no.':['Two hundred and twelve miles to *Mushi City*.',Q('c7_truck')?'Much too far to walk. Felix has a *truck*. It is back west, on this road.':'You have one good arm and half a bottle of water.'])},
  ],
  triggers:[{x:27,y:27,w:12,h:2,if:()=>Q('c7_wreck'),run:raxZara}],
  wild:{n:5,terrain:'tall',list:wildList,if:()=>R('c7_learn')},
  update(){this.lantern=phase()==='night'?60:0;rideUpdate();huntUpdate();honkUpdate();},
  drawUnder(X,cx,cy){const y=47*TS+7;if(y<cy-4||y>cy+VH+4)return;for(let x=Math.floor(cx/40)*40;x<cx+VW;x+=40){X.fillStyle='#8c7a68';X.fillRect(x,y+1,20,3);X.fillStyle='#f4dc98';X.fillRect(x,y,20,3);}},
  drawOver(X,cx,cy,t){kneelDraw(X);huntDraw(X,cx,cy,t);drawShow(X);tailTalk(X);},
  async onEnter(s){if(!flag('c7_woke'))await wake(s);s.rest('wreckage',14,43,'down');
    if(Q('c7_pit')&&riding()&&!flag('c7_ride2')){setFlag('c7_ride2');await s.wait(16);await s.read('Steinbeck already has you by the collar. You have stopped *arguing*.');}},
});
async function campRest(s){s.sfx('heal');s.heal();await s.read('You sit by the fire for a while. Everybody feels better.');}
async function felixTalk(s){
  if(Q('c7_truck'))return driveOff(s);
  await s.say('felix',[pick(["I'm not hugging it. I'm *measuring* it. With my arms.",'It has cup holders! I never drew any *cup holders!*','Do you hear that hum? No? It is mostly me.']),`${togo()} parts to go! I did the math. One fell *${fell()}*.`]);
}
/** What's left of the inside: four seats, one of them missing its cushion */
/** The bridge, one crash later: sand coming in at one side, sky coming in at the top */
function cabinUnder(X,cx,cy,t){
  const sand=(x,y,w,h)=>{X.fillStyle='#b87c40';X.beginPath();X.ellipse(x,y+1,w,h,0,0,7);X.fill();X.fillStyle='#e8bc74';X.beginPath();X.ellipse(x,y,w,h,0,0,7);X.fill();X.fillStyle='#f6d898';X.beginPath();X.ellipse(x-w*.15,y-h*.3,w*.6,h*.4,0,0,7);X.fill();};
  X.save();X.beginPath();X.rect(16,32,176,112);X.clip();sand(22,120,40,30);sand(48,140,34,12);sand(188,46,26,16);sand(150,143,18,5);X.fillStyle='#d49c58';for(let i=0;i<9;i++)X.fillRect(22+(i*23)%60,104+(i*11)%34,5,1);
  X.fillStyle='#2c3450';for(const[x,y]of[[70,60],[132,96],[96,126],[150,70]]){X.fillRect(x,y,9,1);X.fillRect(x+4,y+1,1,5);X.fillRect(x+8,y-3,1,3);}X.restore();
}
function cabinOver(X,cx,cy,t){
  if(phase()!=='night'){X.save();X.globalAlpha=.15+.03*Math.sin(t*.02);X.fillStyle='#fff0c0';X.beginPath();X.moveTo(150,14);X.lineTo(166,14);X.lineTo(140,146);X.lineTo(92,146);X.fill();X.globalAlpha=.7;for(let i=0;i<14;i++){const k=((t*.18+i*37)%120)/120,x=154-k*36+Math.sin(t*.02+i)*9*(.4+k);X.fillRect(x,18+k*124,1,1);}X.restore();}
  if((t%190)<14&&t&2){X.fillStyle='#fff8c0';for(let i=0;i<5;i++)X.fillRect(74+(t*7+i*5)%14,34+(t*3+i*7)%12,1,2);}
}
defMap('wreckcabin',{name:'INSIDE THE WRECK',theme:'ship',music:'ship',bg:'ship',nocompanion:true,start:[6,8],gates:{door:[6,8]},light:()=>phase()==='night'?'ship':'#c8d0e8',drawUnder:cabinUnder,drawOver:cabinOver,
  rows:['#############','#############','#___________#','#___________#','#___________#','#___________#','#___________#','#___________#','#___________#','######c######'],
  objects:[['console',5,2,{label:'Look',talk:async s=>{await s.read(['*DELIVERY IN PROGRESS.*','*ESTIMATED ARRIVAL: YOU ARE LYING ON IT.*']);if(R('c7_truck')||found()<4)return;await s.wait(10);s.sfx('ding');await s.read('*HOW WAS YOUR LANDING?* One star, two stars, three stars.');const c=await s.choose(null,'It is waiting.',['One star','Two stars','Three stars']);s.sfx(c===0?'deny':'ding');await s.read(['*THANK YOU. YOUR PILOT HAS BEEN TOLD.*','*OH. HE IS CRYING.*','*THREE STARS! YOUR PILOT WOULD LIKE THAT IN WRITING.*'][c]);}}],
    ['chair_crew',2,4,{label:'NAV',text:['*NAV.* The chair has come off its bolts and turned around to face the back.','NAV always did look the wrong way.']}],
    ['chair_crew',4,5,{label:'CMD',text:'*CMD.* The cushion is still strapped in. Somebody strapped in the *cushion*.'}],
    ['chair_crew',8,5,{label:'DOC',dusty:true,text:()=>found()>2?'*DOC.* No cushion. You have the cushion.':'*DOC.* The cushion is missing. The dust has stayed.'}],
    ['chair_crew',10,4,{label:'ENG',text:"*ENG.* The seatbelt was fixed with three other *seatbelts*. It *held*."}],
    ['blue_thing',10,8,{id:'c7_blue',label:'Touch it',talk:async s=>{const c=await s.choose(null,'The blue thing. It rolled all this way.',["Don't touch it",'Touch it']);if(c===0)return s.read('You do not touch it. It looks almost *disappointed*.');s.sfx('pop');await s.wait(40);await s.read(['There is a click. A very small speaker.','*"I SAID DON\'T."*']);s.shake(2,8);await s.wait(20);await s.read('*"...Are you all right, though?"*');}}],
    ['parcel',9,2,{v:3,text:'*FRAGILE.* It is fine. It is the only thing on the ship that is.'}]],
  exits:[{x:6,y:9,to:'wreckage',at:[33,23],dir:'down',fixed:true}]});

// ═════════════ Joad's Rest ═════════════
const NEED=[['c7_hot','teatent','clove'],['c7_sweet','joadsrest','judge'],['c7_true','abeltent',()=>Test.fast||flag('c7_wrong')?'tablet':flag('c7_abel')?null:'abel']];
const needs=()=>NEED.find(n=>!flag(n[0]));
const brought=()=>NEED.filter(n=>flag(n[0])).length;
const bringNext=()=>{const n=needs();return n?[n[1],typeof n[2]==='function'?n[2]():n[2]]:['joadsrest','joad'];};
const awake=()=>phase()!=='gold';
/** Where the rest of supper is, from wherever you happen to be standing */
const NEXT={
  joad:["*Hot*: Clove's tea. Green tent, west side.",'*Sweet*: honeyed dates. First prize at the camel show, *east* of the lake.','*True*: Abel. Gold tent, west side.'],
  clove:['','Something *sweet* next? Win the honeyed dates at the camel show. It\'s *east*, across the lake.','Something *true*? Abel has the gold tent, just *southwest* of here.','That is all three. Take them to Joad. His fire is *southeast* of here.'],
  judge:["For something *hot*, dear, see Clove for tea. The green tent, *west* across the lake.",'','For something *true*, try Abel. The gold tent, over on the *west* side.',"That's all three, dear! Joad's fire is *southwest*, just past the lake."],
  abel:["Something *hot*? That's Clove's tea. The green tent, just *northeast* of mine.",'Something *sweet*? First prize at the camel show is honeyed dates. Go *east*, across the lake.','',"That's three for Joad! His fire is *east* of here, just south of the lake."]};
const lack=()=>NEED.map((n,i)=>flag(n[0])?-1:i).filter(i=>i>=0);
const whatsNext=async(s,who)=>{if(Q('c7_bring')||Q('c7_fire'))await s.say(who,lack().length?lack().map(i=>NEXT[who][i]):NEXT[who][3]);};
/** Trevor. He is a camel. There is no need to look at his feet. */
defObj('ch07_trevor',{w:2,h:1,size:[44,38],solid:true,art(p,o,seed,f){
  const c='#c89858',d='#9a6c3c',l='#e4bc80',b='#3a3040',y='#f4d020';
  // four boots, two pairs of trousers
  for(const[x,k]of[[10,0],[16,1],[27,1],[33,0]]){const u=k&&f?1:0;p.rect(x,28-u,4,6,k?'#d8b41c':y);p.rect(x-1,33-u,6,3,b);}
  p.ell(23,21,14,8,c);p.ell(16,13,5,5,c);p.ell(28,13,5,5,c);p.ell(22,25,11,4,d);p.ell(16,11,3,2,l);p.ell(28,11,3,2,l);
  p.rect(29,19,7,6,'#7c98c8');p.line(29,19,35,19,'#f4ecd8');p.line(29,24,35,24,'#f4ecd8');         // a patch
  p.rect(12,20,5,4,'#d86858');p.line(12,20,16,20,'#f4ecd8');
  p.poly([[34,18],[40,8],[43,11],[38,23]],c);p.ell(40,7,5,4,c);p.rect(37,3,2,3,d);p.rect(42,2,2,3,d);
  p.ell(39,6,2,2,'#ffffff');p.ell(43,6,1.6,2,'#ffffff');p.set(39,7,'#1c1420');p.set(43,5,'#1c1420');p.line(38,10,43,10,d);p.rect(41,10,1,1,'#fff');
  for(let i=0;i<7;i++)p.set(12+i*3,13+((i*7)%3)+(i===3?6:0),i&1?'#f8f0d0':'#8a90a0');                     // the zip
  p.line(8,19,5,26,d);p.ell(5,27,2,2,'#6a4028');p.outline('auto');},frames:2,fps:2});

/** The show ring: swept sand, a rope of little flags, and one good lamp over the middle */
defObj('ch07_ring',{w:8,h:7,solid:false,flat:true,size:[128,112],light:{x:64,y:-54,r:92,c:'#ffe8b8',flicker:0},art(p){
  p.ell(64,62,60,44,'#d8a058');p.ell(64,61,59,43,'#f0cc88');p.ell(64,60,50,35,'#f8dca4');for(let i=0;i<30;i++){const a=i*2.4,r=.3+((i*37)%60)/90;p.rect(Math.round(64+Math.cos(a)*46*r),Math.round(60+Math.sin(a)*32*r),4,1,'#e0b070');}
  for(let i=0;i<44;i++){const a=i/44*Math.PI*2,x=Math.round(64+Math.cos(a)*59),y=Math.round(61+Math.sin(a)*43);p.rect(x-1,y-1,3,3,i%2?'#d85848':'#fff4d0');}}});
defObj('ch07_glow',{w:1,h:1,flat:true,solid:false,size:[2,2],light:{x:8,y:0,r:78,c:'#ffdca0',a:.8,flicker:true},art(){}});
defObj('ch07_track',{w:14,h:3,solid:false,flat:true,size:[224,48],art(p){
  for(let i=1;i<3;i++)for(let x=0;x<224;x+=10)p.rect(x,i*16,6,1,'#fff4d0');p.rect(0,0,224,1,'#b87840');p.rect(0,47,224,1,'#b87840');for(let x=0;x<224;x+=8){p.rect(x,0,4,2,'#d85848');p.rect(x+4,0,4,2,'#fff4d0');p.rect(x,46,4,2,'#d85848');p.rect(x+4,46,4,2,'#fff4d0');}
  p.rect(30,2,2,44,'#fff4d0');for(let y=0;y<11;y++)for(let x=0;x<3;x++)p.rect(206+x*4,2+y*4,4,4,(x+y)&1?'#2c2438':'#fffdf0');for(let i=0;i<3;i++){p.rect(8,6+i*16,4,5,'#8a5a38');p.rect(8+(i===1?0:0),6+i*16,4,1,'#d8a060');}}});
defObj('ch07_moon',{w:1,h:1,flat:true,solid:false,size:[2,2],light:{x:8,y:0,r:46,c:'#dfe8ff',a:.95},art(){}});
/** At night the lake keeps a copy of the sky */
function lakeSky(X,cx,cy,t){
  if(phase()==='gold')return;const x0=Math.floor(cx/TS),y0=Math.floor(cy/TS);
  const wet=(x,y)=>World.inside(x,y)&&World.kind(x,y)==='water';
  for(let y=y0;y<=y0+14;y++)for(let x=x0;x<=x0+15;x++){if(!wet(x,y)||hash2(x,y)>.5)continue;const a=.45+.55*Math.sin(t*.03+hash2(y,x)*20);if(a<=0)continue;X.globalAlpha=a;X.fillStyle=hash2(x+9,y)>.8?'#ffe8a0':'#ffffff';const px=x*TS+3+Math.floor(hash2(x,y+3)*9),py=y*TS+4+Math.floor(hash2(x+5,y)*8);X.fillRect(px,py,hash2(x,y)<.1?2:1,1);if(hash2(x,y)<.1)X.fillRect(px,py-1,1,3);}
  // the moon, in slices
  const mx=31*TS,my=19*TS+8;if(mx>cx-40&&mx<cx+VW+40&&my>cy-60&&my<cy+VH+20)for(let i=0;i<11;i++){const w=Math.sqrt(1-Math.pow((i-5)/5.8,2))*13,dx=Math.sin(t*.05+i*.9)*(1+i*.18);X.globalAlpha=.9-i*.045;X.fillStyle=i<4?'#fffbe0':'#f8ecc0';X.fillRect(Math.round(mx-w+dx),my+i*3,Math.round(w*2),2);}
  X.globalAlpha=1;
}
defMap('joadsrest',{
  drawUnder:lakeSky,update(){this.lantern=phase()==='gold'?0:56;},
  name:"JOAD'S REST",theme:'oasis',music:()=>'desert',bg:'desert',weather:()=>phase()==='gold'?'motes':'stars',start:[27,47],startDir:'up',fastTravel:[27,45],
  light:()=>phase()==='gold'?'#ffd4a0':'#6a70c0',lantern:56,
  gates:{south:[27,47],tent:[18,13],tea:[12,21],abel:[6,28],oom:[12,28],shop:[6,21]},
  rows:/*rows:joadsrest*/[
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^*ggggggggggggggg*^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^*ggggggg~~~gggggggg^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^ggggggg~~~~~ggggggg^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^gggggggg~~~gg*ggggg^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^gggggggg~~gggggggg^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^==^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^==^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^........=^^^^^^^^^.............^^^^^^^^^^',
    '^^^^^^^^^^^^^^^........==gg~~~gg...ssssssssssssss^^^^^^^',
    '^^^^^^^^^^^^^^.........==gg~~~gg...ssssssssssssss^^^^.^^',
    '^^^^^^^^^^^^...........==gg~~~g*...ssssssssssssss.....^^',
    '^^.....................==gg~~~gg......................^^',
    '^^^.......================bbbbb================.......^^',
    '^^^......=================bbbbb=================.....^^^',
    '^^^.............==.....gggg~~~ggggggggg..==..........^^^',
    '^^^.............==..ggggg*g~~~ggggggg*ggg==..........^^^',
    '^^^.............==ggggggggg~~~~~~~~~ggggg==..........^^^',
    '^^^.............==gg*g~~~~~~~~~~~~~~~~ggg==.........^^^^',
    '^^^^............==*g~~~~~~~~~~~~~~~~~~~gg==..........^^^',
    '^^^^...........g==g~~~~~~~~~~~~~~~~~~~~gg==..sssssss.^^^',
    '^^^.==============~~~~~~~~~~~~~~~ggg~~~gg==.sssssssss^^^',
    '^^^.==============~~~~~~~~~~~~~~ggggg~~gg===sssssssss^^^',
    '^^^............g==g~~~~~~~~~~~~~~ggg~~ggg===sssssssss^^^',
    '^^^............g==g~~~~~~~~~~~~~~~~~~~g**==.sssssssss.^^',
    '^^^.............==g*~~~~~~bbbb~~~~~~~gggg==.sssssssss.^^',
    '^^^.............==gg:::~~~bbbb~~~~:::gggg==g.sssssss..^^',
    '^^^.............==gg:::::::bb:::::::ggggg==g..........^^',
    '^^..==============..gg:::::bb::::::gggggg==...........^^',
    '^^..==============...ggggggbb::::gggggg.g==...........^^',
    '^^..............==....gggg*bbgggg*gg*gg..==...........^^',
    '^^..............==.....*sssbbsssssgggg...==..........^^^',
    '^^..............==....sssssbbsssssss.....==.........^^^^',
    '^^..............==....sss==bb===ssss.....==..........^^^',
    '^^^.............==....=============......==..........^^^',
    '^^^^.===============================.....==..........^^^',
    '^^^^.======================================...........^^',
    '^^^^................=======================.ggggggg...^^',
    '^^^^^...............=================......ggggggggg..^^',
    '^^^^^................===============........ggggggg...^^',
    '^^^^..................=============...................^^',
    '^^^......................=======......................^^',
    '^^^........,,,............====.............,,,,,,,....^^',
    '^^.........,,,,,..........====.............,,,,,,,,...^^',
    '^^.........,,,,,..........====..............,,,..,,...^^',
    '^^............,,..........====...................^^...^^',
    '^^.^^^^^^^................====..................^^^^^^^^',
    '^^^^^^^^^^^...............====.................^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^.====.^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^.====.^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],/*end*/
  objects:[
    ['waterfall',27,7,{}],['ch07_moon',30,20,{if:()=>phase()!=='gold'}],
    ['tent_big',15,9,{door:{to:'joadtent',at:'door',dir:'up'}}],
    ['tent_nomad',4,18,{c:'#d86048',door:{to:'dunetent',at:'door',dir:'up'}}],['tent_nomad',10,18,{c:'#3f9c94',door:{to:'teatent',at:'door',dir:'up'}}],
    ['tent_nomad',4,25,{c:'#c8902c',door:{to:'abeltent',at:'door',dir:'up'}}],['tent_nomad',10,25,{c:'#7a58b0',door:{to:'oomtent',at:'door',dir:'up'}}],
    // the market
    ['spice_stall',4,33,{}],['market_stall',8,33,{}],['spice_stall',12,33,{seed:3}],['rug_market',4,30,{v:0}],['rug_market',10,30,{v:1}],['rug_market',13,30,{v:2}],['pottery',15,20,{}],['pottery',9,20,{v:1}],['pottery',9,27,{}],['pottery',3,25,{v:1}],
    ['lantern_string',4,23,{}],['lantern_string',10,23,{}],['lantern_string',4,31,{}],['lantern_string',11,31,{}],['lantern_string',18,34,{}],['lantern_string',32,34,{}],['lantern_string',19,41,{}],['lantern_string',31,41,{}],
    ...[[14,12],[22,12],[32,12],[18,17],[18,25],[40,17],[40,29],[43,20],[43,26],[25,44],[30,44],[25,47],[30,47],[33,40],[22,40]].map(q=>['lantern_post',q[0],q[1],{}]),
    // the fire everybody sits round
    ['firepit_big',27,36,{id:'pit'}],['log',24,37,{}],['log',30,37,{}],['log',27,39,{}],
    // palms and green
    ...[[19,17],[20,29],[38,17],[39,24],[34,21],[23,16],[33,15],[20,20],[37,30],[24,31],[21,1],[33,2],[37,3],[44,38],[49,38],[47,37],[7,41],[51,41],[19,44],[36,45],[51,28],[52,22]].map((q,i)=>['palm',q[0],q[1],{seed:i}]),
    ...[[24,18],[35,18],[36,29],[22,28]].map((q,i)=>['reeds',q[0],q[1],{seed:i}]),['lilyflower',24,22,{}],['lilypad',26,21,{}],['lilypad',31,25,{}],['lilyflower',36,24,{}],
    ...[[9,38],[13,45],[33,46],[44,31],[52,36],[41,44],[6,14],[12,16]].map((q,i)=>['dune_grass',q[0],q[1],{seed:i}]),
    // the Camel Pageant
    ['ch07_trevor',47,23,{id:'trevor',if:()=>!flag('c7_sweet')&&awake(),label:'Talk',talk:s=>s.say('trevor',['Moo.','...','*"Camels don\'t go moo, Deet."*'],{pic:null})}],
    ...[[52,21],[52,26]].map(q=>['lantern_post',q[0],q[1],{}]),['ch07_ring',45,20,{}],['banner_bunting',46,20,{}],['camel_trough',51,24,{if:()=>false}],['haystack',50,19,{}],['bench',46,28,{text:'Front row. Watch out for the *spit*.'}],['bench',49,28,{text:'Second row. Also spit.'}],['sign',44,20,{text:['*CAMEL PAGEANT* tonight, and every night.','Judging on: walk, talent, *personality*. No biting.']}],
    // the Scarab Derby
    ['ch07_track',35,9,{}],['ch07_glow',38,10,{}],['ch07_glow',45,10,{}],['lantern_post',40,12,{}],['lantern_post',48,12,{}],['lantern_string',37,8,{}],['lantern_string',43,8,{}],['sign',34,12,{text:['*SCARAB DERBY.*','No shouting at the beetles. Shouting *near* the beetles is fine.']}],
    ['well_desert',44,16,{text:'You drop a pebble in. After a while, very politely, somebody throws it back.'}],['tent_nomad',46,31,{c:'#e08a3c',text:["*SNAKE CHARMING SCHOOL.*",'Students only. The students are the *snakes*.']}],['pottery',45,33,{}],['cart',21,45,{text:'Umbrellas. Four hundred of them. All dry.'}],['crate',20,46,{}],['camel_trough',8,45,{}],
    ['signpost',23,47,{text:["*JOAD'S REST.*",'Population: *whoever stayed*.']}],
    // the end of the pier
    ['bench',27,25,{text:'You sit at the end of the pier. The stars are in the lake too. Every one of them.'}],
    // the terrace
    ['telescope_field',31,3,{id:'scope',text:"There is a light on the moon. It blinks on, and off, and on. It's very *neat*."}],['bench',25,2,{text:'From up here the whole market would fit in your hand. The air smells like mint, and a little like camel.'}],
    ['cactus_flower',22,3,{id:'bloomer',if:'c7_bloom',text:'The cactus flower is still open. It is not in a hurry anymore.'}],['cactus',22,3,{if:'!c7_bloom'}],
    ['pickup',6,46,{item:{id:'jelly',n:1,flag:'it7_r1'},if:'!it7_r1'}],['pickup',36,4,{item:{id:'nectar',n:2,flag:'it7_r2'},if:'!it7_r2'}],['pickup',50,45,{item:{id:'honeynet',n:3,flag:'it7_r3'},if:'!it7_r3'}],
  ],
  npcs:[
    {id:'joad',sprite:'joad',x:29,y:36,dir:'left',if:()=>!R('c7_truck')||DONE(),talk:restJoad,light:{r:30}},
    {id:'steinbeck',sprite:'camel',x:31,y:39,dir:'left',if:()=>G.companion!=='camel'&&(R('c7_bed')||DONE()),talk:s=>s.read(flag('gameDone')?'Steinbeck looks at the pillbug. He kneels. Then he goes back to his hay.':'Steinbeck chews. It sounds like a yes.')},
    {id:'judge',x:44,y:22,dir:'right',if:awake,talk:pageant},
    {id:'felix',x:32,y:3,dir:'left',if:()=>!R('c7_truck'),talk:s=>s.say('felix',R('c7_pit')?"I haven't slept. I drew a new fin. I drew it on my *arm*.":["There's so much *sky* here. They just leave it out all night, for *anybody!*",Q('c7_rest')?"Joad's at the big fire, just south of the lake. He's waiting for you!":Q('c7_bed')?"Get some *sleep!* Joad's big tent, on the north side of the lake.":Q('c7_fire')?"Is it supper? Joad's fire is just south of the lake. I'll follow the smell.":flag('c7_sweet')?"I saw the camel show from up here. I'm *still* crying.":"Go see the camel show! *East* side of the lake. I'd come, but I'm crying again."])},
    {id:'rax',x:24,y:36,dir:'right',if:()=>Q('c7_rest')||Q('c7_bring')||Q('c7_fire')||Q('c7_bed'),talk:s=>s.say('rax',Q('c7_rest')?["Smells good, huh? Joad's right there by the fire.",'Talk to him first. He has *rules* about supper.']:Q('c7_fire')?'You got all three? Tell *Joad!* I can hear my stomach.':Q('c7_bed')?["Bed's the big tent, on the *north* side of the lake.",'I call the good cushion.']:["I brought something true. It's a bill.","Joad won't take it."])},
    {id:'zara',x:25,y:39,dir:'up',if:()=>Q('c7_rest')||Q('c7_bring')||Q('c7_fire')||Q('c7_bed'),talk:s=>s.say('zara',Q('c7_rest')?"You made it! Go say hello to Joad. He's right by the fire.":Q('c7_fire')?'All three! Go tell Joad. *Then* we eat.':Q('c7_bed')?["Get some sleep. The big tent, *north* side of the lake.","We'll find that hole of yours in the morning."]:['Something hot, something sweet, something true.','I always bring soup. It\'s hot. Then I say "this is soup." That\'s *true*.'])},
    {id:'safi',x:7,y:29,dir:'up',talk:rugGirl},{id:'otis',x:23,y:4,dir:'left',talk:cactusMan},{id:'pearl',x:36,y:12,dir:'up',if:awake,talk:derby},
    {id:'tourist1',x:21,y:33,dir:'up',talk:chat(['The brochure said "ocean view".','The ocean left forty million years ago. They could have *updated* the brochure.'],"We're staying another week. The ocean could come back.",'We bought a tent. My wife named the lake. She named it *Ocean*.')},
    {id:'tourist2',x:22,y:33,dir:'up',talk:chat("I've had sand in this sandwich since Easter. It's pretty good now.","My sister's in Mushi City. She says nobody there has seen a butterfly in a *year*.",'My sister called. *Butterflies!* On the streetcar!')},
    {id:'rest_fan1',name:'PAGEANT FAN',sprite:'woman5',x:47,y:27,dir:'up',if:awake,talk:(s,e)=>chat(flag('c7_sweet')?'It was two *people* in there! I cried *anyway*.':["Every year I say it's the last time I cry at a camel."],"That newcomer had great *posture*. Both of him.",'They let me hold the cup. I *cried*.')(s,e)},
    {id:'rest_fan2',name:'CAMEL EXPERT',sprite:'nomad1',x:50,y:27,dir:'up',if:awake,talk:(s,e)=>chat(flag('c7_sweet')?'I knew it. No real camel ties a *double knot*.':["I have judged camels for thirty years. That Trevor has *laces*."],"I said nothing. You never point at a camel's *feet*.",'Trevor sent us a postcard. Two different handwritings.')(s,e)},
    {id:'rest_oud',name:'OLD MUSICIAN',sprite:'musician',x:31,y:36,dir:'down',if:awake,talk:chat(['I only know one tune. It has five notes.','My mother hummed it. Her mother hummed it. Nobody ever wrote it.'],"Funny. I tried to play it for a man in yellow. He put his *fingers* in his ears.",'Everybody knows my tune now. I am thinking of charging.')},
    {id:'rest_water',name:'WATER CARRIER',sprite:'woman1',x:17,y:33,dir:'right',move:'look',talk:chat('One man sat down here to empty his *boot*. Now there are four streets.',"We asked Joad to be mayor. He said 'Hm.' We took it as a no.",'Joad is mayor now. Nobody has told him.')},
    {id:'rest_kid',name:'LANTERN GIRL',sprite:'kid2',x:21,y:14,dir:'down',move:'wander',talk:chat("I light all the lanterns. Two hundred and six. I'm not allowed to use matches, so I use fireflies.","They're asleep in the lanterns. Don't slam anything.",'Two hundred and *seven*. I had a birthday.')},
    {id:'rest_nomad',name:'CARPET DEALER',sprite:'nomad2',x:8,y:30,dir:'down',move:'look',talk:chat("Feel that. Four hundred knots an inch. Now feel this one. *That one's a sheep.*","We're closed. Too much sun.",'I sold the sheep. He came *back*.')},
    {id:'rest_race',name:'DUNE RACER JO',sprite:'camper',x:43,y:30,dir:'left',trainer:{bg:'desert',money:520,team:[['dlocust',32],['hawkmoth',32],['jewel',32]],before:"I've raced everything out here. Camels. Beetles. A *shed*, once. Let's go!",won:'Beaten by somebody with a *splint*.',after:'It was a fast shed.',reward:async s=>{await s.give('thornoil',2);}}},
    {id:'rest_cook',name:'NIGHT COOK',sprite:'chef',x:9,y:35,dir:'up',if:awake,talk:async s=>{const c=await s.choose('rest_cook','Desert stew. Forty coins. Everybody in your bag gets a bowl.',['Yes please','Not today']);if(c===0){if(G.money<40){await s.say('rest_cook',"Short on coins? Sit. *Eat*. I can't stand a thin bug.");}else await s.money(-40);s.sfx('eat');s.heal();await s.say('rest_cook','Secret ingredient: sand. It gets in. I stopped fighting it.');}}},
  ],
  exits:[{x:25,y:49,w:6,h:1,to:'wreckage',at:'north',dir:'down',fixed:true,need:()=>!Q('c7_bring')&&!Q('c7_fire')&&!Q('c7_bed')&&!Q('c7_rest'),no:s=>s.read(Q('c7_bed')?"It is too dark to go anywhere. Joad said *bed*. That's the big tent, north of the lake.":'Steinbeck stands in the way. He can smell supper, and he is not leaving before it.')}],
  triggers:[],
  async onEnter(s){if(Q('c7_rest')&&!flag('c7_arrived')){setFlag('c7_arrived');s.rest('joadsrest',29,38,'up');s.bars(true);await s.wait(20);await s.pan(27,36,110);await s.wait(50);await s.pan(27,20,90);await s.wait(60);await s.camBack(50);s.bars(false);}},
});
async function restJoad(s){
  if(Q('c7_rest')){
    await s.say('joad','This is it.');
    const c=await s.choose('joad','Watch out for the camels.',['You built all this?','It is beautiful.','What is for supper?']);
    if(c===0)await s.say('joad',['No. I sat down to empty my boot.','People came and sold me things.']);
    if(c===1)await s.say('joad','Hm. Wait for the bill.');
    if(c===2)await s.say('joad','Depends what you bring.');
    await s.say('joad',["Rule of the fire. Everybody brings three things.",'Something *hot*. Something *sweet*. Something *true*.']);
    await s.say('joad',[NEXT.joad[0]+'\n'+NEXT.joad[1],"True's hard to find around here. Try *Abel*. Gold tent, west side. He sells it by the pound."]);
    s.quest('c7_bring');return;
  }
  if(Q('c7_bring')&&brought()===3)s.quest('c7_fire');
  if(Q('c7_bring')){const L=lack();await s.say('joad',[`Still need ${L.length===1?'one thing':L.length===2?'two things':'three things'} for the fire.`,...L.map(i=>NEXT.joad[i])]);return;}
  if(Q('c7_fire'))return campfire(s);
  if(Q('c7_bed'))return s.say('joad',['Bed. The big tent, *north* side of the lake.','The snoring is the camel. The *other* snoring is also the camel.']);
  if(flag('gameDone')){await s.say('joad',['They made me mayor.',"Don't tell them I know."]);return;}
  if(DONE()){const c=await s.choose('joad','Morning. Evening. One of them.',['Sit a while','Just passing']);if(c===0){s.heal();s.sfx('heal');await s.say('joad','Hm.');}return;}
  await s.say('joad',["Rax found your hole. *South* to the wreck, then *east*, past the bones.",'Take the camel. He likes to be asked.']);
}

// ── something hot ──
async function teaTalk(s){
  if(Q('c7_bring')&&!flag('c7_hot')){
    await s.say('clove',["For Joad's fire? Then *you* pour. I'm sixty-eight and I have a long *line*.",'The secret of tea is *height*.']);
    const r=await s.scene('ch07_tea');
    if(!r||!r.win){await s.say('clove','Rest your arm, then try again. Joad still needs something *hot*.');return;}
    await s.say('clove',r.helped?'There. We will tell Joad you did it.':'Not a drop on the rug. I have *cousins* who cannot do that.');
    setFlag('c7_hot');s.sfx('fanfare');await s.read([`You got *something hot*! (${brought()} of 3)`,'Clove pours a *saucer* for everybody in your bag.']);s.heal();if(brought()===3)s.quest('c7_fire');return whatsNext(s,'clove');
  }
  await whatsNext(s,'clove');
  const c=await s.choose('clove',flag('gameDone')?'I poured one from the *roof*. For the King. He fell in. He was delighted.':'Mint or very mint?',['Mint','Very mint','Can I pour again?']);
  if(c===2){const r=await s.scene('ch07_tea');await s.say('clove',r&&r.win?'Show-off.':'The rug forgives you.');return;}
  s.sfx('eat');s.heal();await s.say('clove',c?'Brave. You will taste numbers by midnight.':'Good. Now hold it with both hands and don\'t say anything. *That* is tea.');
}
// ── something sweet ──
async function pageant(s){
  if(flag('c7_sweet')||!Q('c7_bring')){
    if(flag('c7_sweet')){await s.say('judge',flag('gameDone')?'We have retired the cup. He *is* the cup.':'Ten times champion. He has started signing hoofprints.');return whatsNext(s,'judge');}
    return s.say('judge',['The Camel Pageant! Best in show gets the *honeyed dates*.','See Joad first, dear. He is by the big fire, *southwest*. He says "Hm" and we begin.']);
  }
  await s.say('judge',['Welcome to the *Camel Pageant*, forty-first year!','First prize, one jar of *honeyed dates*.']);
  await s.say('judge','Is that... oh, sand and stars. It is *Steinbeck*.');await s.emote('camel','...',30);
  await s.say('judge',['He has won nine times. We banned him so somebody else could win.','It was a *very* sad year. Come on in.']);
  s.music(null);await s.fadeOut(14);const p=World.player;s.place('player',45,27,'up');const cm=World.ent('camel');if(cm){World.place(cm,46,25);cm.dir='right';}s.face('judge','right');await s.fadeIn(14);
  s.music('sporeham');await s.say('judge','Tonight, just two entries. Steinbeck! And a newcomer, from... "Camel Town". *Trevor!*');
  await s.pan(47,24,30);await s.wait(20);s.sfx('crowd');await s.wait(30);
  await s.say('judge','Round one! The *walk*.');
  if(cm){await s.walk('camel','r4',{speed:18});await s.walk('camel','l4',{speed:18});cm.vz=1.5;cm.z=.01;await s.wait(14);s.face('camel','down');}s.sfx('applause');await s.wait(30);
  const tr=()=>World.objs.find(o=>o.o.id==='trevor');s.sfx('squeak');{const o=tr();if(o)o.hurt=1;await s.wait(50);if(o)o.hurt=0;}
  await s.read('The front half of Trevor goes left. The back half of Trevor goes *home*.');
  await s.say('judge','Round two! *Talent*.');
  const c=await s.choose(null,'Steinbeck looks at you. What should he do?',['Kneel','Honk','Fix something']);
  if(c===0)await s.read('He gives you a long look. He does not kneel for *dates*.');
  if(c===1){s.sfx('honk',{pitch:.8});await s.wait(30);await s.read('A dog barks in another *country*.');}
  if(c===2)await s.read("He fixes the judge's chair. It has wobbled since the day she bought it.");
  s.sfx('applause');await s.wait(20);
  await s.say('judge','And *Trevor?*');await s.wait(30);await s.say('trevor',["*\"You're on my foot.\"*","*\"That's MY foot.\"*"],{pic:null});
  await s.wait(30);await s.say('judge','An impression of two people arguing! *Marvelous!*');s.sfx('applause');await s.wait(20);
  await s.say('judge','Last round. The *interview*. Trevor, what do you wish for the world?');await s.wait(30);
  await s.say('trevor','*"A quieter tomorrow."*',{pic:null});s.music(null);await s.wait(80);
  if(cm){await s.walk('camel',[50,25],{speed:16});await s.walk('camel',[50,23],{speed:16});s.face('camel','left');await s.wait(24);}
  await s.read('Steinbeck has walked around behind Trevor. He takes something small in his *teeth*.');
  s.sfx('zap',{v:.5});await s.wait(20);s.shake(3,14);
  s.burst([48,23],'dust',24,{c:'#e4bc80',v:2});setFlag('c7_unzip');const o=tr();if(o)World.objs=World.objs.filter(q=>q!==o);
  s.spawn({id:'deet',sprite:'deet',x:47,y:24,dir:'down'});s.spawn({id:'nella',sprite:'nella',x:49,y:24,dir:'down'});await s.all(s.jump('deet',3),s.jump('nella',2.4));
  await s.read('*Zzzzip.*');await s.emote('judge','!',30);
  await s.say('judge','Trevor just had *twins!*');
  await s.say('deet','Nobody panic. We are still a camel.');await s.say('nella',["We've been a camel for *three days*, Deet. I was the BACK."]);
  await s.emote('deet','!',30);s.face('deet','player');await s.say('deet',"Wait a second. That's the kid! The one from... from *every time!*");
  await s.battle({name:'DEET',sprite:'deet',name2:'NELLA',sprite2:'nella',who:'deet',team:[['velvetant',30],['scorpion',31],['darkbeetle',31],['dlocust',32]],bg:'desert',money:600,intro:'We are professionals!',lose:'We are... camels.'});
  await s.say('nella',["Fine! We didn't even *want* dates!","We only came for the core!"]);await s.say('deet','*Nella.*');
  await s.say('nella',"The *floaty* core! The one Ms. Winks wants! At the tower in Mushi City!");await s.say('deet','*NELLA.*');
  await s.say('nella',"...Moo?");await s.wait(40);
  s.sfx('hop');await s.all(s.walk('deet','d2 r5',{speed:5}),s.walk('nella','d3 r4',{speed:5}));s.despawn('deet');s.despawn('nella');
  s.mapMusic();setFlag('c7_sweet');await s.camBack(30);
  await s.say('judge',['First prize, *Steinbeck!* Second prize, Trevor.','Trevor did have nice legs. All four, in matching *boots*.']);
  s.sfx('fanfare');await s.read(['The honeyed dates are yours. Steinbeck has already eaten one.',`You got *something sweet*! (${brought()} of 3)`]);
  if(brought()===3)s.quest('c7_fire');await whatsNext(s,'judge');
}
// ── something true ──
async function abelTalk(s){
  if(flag('c7_true')){await s.say('abel',flag('gameDone')?["That doorstop's in a *museum* now. They sent me a new brick.",'The brick is genuine. I checked.']:'A real one! In *my* shop! I feel faint. Do you want to buy a pyramid?');return whatsNext(s,'abel');}
  if(!Q('c7_bring')){await s.say('abel',"*HONEST ABEL'S.* Every piece as real as I am.");return;}
  if(flag('c7_abel')){setFlag('c7_wrong');return s.say('abel',["No luck? Your *pillbug* won't stop looking at the door.","There's nothing there but my old *doorstop*."]);}
  await s.say('abel',["Something *true?* From *my* shop?",'I can do old. I can do very old. I can do old by *Thursday*.']);
  await s.say('abel',["Tell you what. Between us? It's all fake. I make it in the back.","Look around. If you find one *real* thing in here, you can keep it."]);
  setFlag('c7_abel');
}
const fake=(t,j)=>async s=>{await s.read(t);if(!Q('c7_bring')||flag('c7_true')||!flag('c7_abel'))return;if(await s.yes(null,'Is this the real one?','This one','No')){await s.say('abel',j);await s.read('The *pillbug* is not looking at it. The pillbug is looking at the door.');setFlag('c7_wrong');}};
/** The stone, up close: the whole screen, sand sliding off it, and somebody very small sitting on top */
Scenes.register('ch07_stone',{
  enter(){this.t0=UI.t;this.clean=0;this.lines=0;},update(){},
  draw(){
    const t=UI.t-this.t0,y0=26+Math.max(0,1-t/24)*60;X.fillStyle='rgba(20,12,24,.82)';X.fillRect(0,0,GW,GH);
    const g=X.createRadialGradient(240,150,20,240,150,260);g.addColorStop(0,'rgba(255,214,130,.4)');g.addColorStop(1,'rgba(255,200,120,0)');X.fillStyle=g;X.fillRect(0,0,GW,GH);
    if(!this.im){const p=new Px(170,122),c=['#6c665e','#8c867c','#a8a094','#c4bcac','#dcd4c4'];p.poly([[8,14],[40,5],[96,8],[150,4],[163,20],[160,66],[166,104],[140,117],[70,114],[22,118],[5,96],[9,52]],c[2]);p.poly([[12,17],[41,9],[96,12],[148,8],[158,22],[155,64],[160,100],[138,111],[70,108],[25,112],[10,94],[13,52]],c[3]);for(let i=0;i<140;i++){const x=14+(i*53)%142,y=14+(i*29)%94;p.set(x,y,i%3?c[2]:c[4]);}
      for(const[a,b,d,e]of[[14,30,30,24],[30,24,38,30],[150,80,138,92],[138,92,142,104],[60,108,66,96]])p.line(a,b,d,e,c[1]);p.ell(136,34,9,7,c[2]);for(let i=0;i<6;i++)p.line(129+i*3,29,128+i*3,39,c[1]);p.outline('auto');this.im=p.canvas();}
    X.imageSmoothingEnabled=false;X.drawImage(this.im,70,y0,340,244);
    const cut=(str,x,y,sz,b)=>{T(str,x+1,y+2,sz,'#f0e8d8','left',b);T(str,x,y,sz,'#4c463e','left',b);};
    if(this.clean>.4){cut('SORRY WE',112,y0+66,30,'bold');cut('MISSED YOU',112,y0+98,30,'bold');X.fillStyle='#6c665e';X.fillRect(112,y0+110,230,3);X.fillStyle='#f0e8d8';X.fillRect(112,y0+113,230,1);
      if(this.lines>0)cut('WE CALLED ON: A WET TUESDAY',112,y0+138,17);if(this.lines>1){['OUT','ASLEEP','NOT EVOLVED YET'].forEach((q,i)=>{const y=y0+164+i*22;X.strokeStyle='#4c463e';X.lineWidth=2;X.strokeRect(113,y-12,13,13);if(i===2){X.beginPath();X.moveTo(114,y-11);X.lineTo(125,y);X.moveTo(125,y-11);X.lineTo(114,y);X.stroke();}cut(q,136,y,18);});}}
    const k=1-this.clean;if(k>0){X.fillStyle='#e2b46c';for(let i=0;i<260;i++){const x=84+hash2(i,3)*300,y=y0+20+hash2(i,7)*206;X.fillStyle=i%4?'#e2b46c':i%8?'#f2d090':'#c08a4c';if(hash2(i,11)<k*1.3)X.fillRect(Math.round(x+(1-k)*30),Math.round(y+(1-k)*70),12+(i%3)*5,6+(i&3));}}
    if(t>36){X.drawImage(BugArt.mini('pillbug','left',(t>>5)&1),250,y0-30-Math.abs(Math.sin(Math.min(1,(t-36)/20)*Math.PI))*24,48,48);}
  },
});
async function tablet(s){
  if(flag('c7_true'))return s.read('A clean square on the floor where a doorstop used to be.');
  await s.read(['A flat gray stone is holding the door open. It is Abel\'s old *doorstop*.','There are lines and boxes pressed into it, like a *form*.']);
  if(!Q('c7_bring'))return;setFlag('c7_abel');
  s.music(null);await s.wait(20);const done=Scenes.push('ch07_stone',{}),D=Scenes.top;await s.wait(50);await s.read('The *pillbug* climbs out of your bag, walks down your arm, and sits on the stone.');await s.wait(40);
  await s.say('abel',"That? That's not for sale. I dug it up when I put in the *toilet*.");
  for(let i=0;i<4;i++){s.sfx('dig',{v:.5});for(let k=0;k<12;k++){D.clean=Math.min(1,D.clean+1/48);await s.wait(1);}await s.wait(10);}D.clean=1;s.sfx('stamp');await s.wait(70);
  D.lines=1;s.sfx('stamp',{v:.5});await s.wait(60);D.lines=2;s.sfx('stamp');await s.wait(80);await s.say('abel',['...','One of the *boxes* is checked.']);await s.read('*NOT EVOLVED YET.*');await s.wait(30);
  if(Scenes.top===D)Scenes.pop();await done;
  await s.emote('abel','!',40);await s.say('abel',["It's a fake. Somebody *made* this. I would know. I make all the others.","...No. It's four hundred million years old. It's the only true thing I've ever *sold*."]);
  await s.say('abel',"I'm not even selling it.");await s.give('slip',1,{desc:false,text:'You got a "SORRY WE MISSED YOU", in stone!'});
  setFlag('c7_true');s.sfx('fanfare');await s.read(`You got *something true*! (${brought()} of 3)`);s.mapMusic();if(brought()===3)s.quest('c7_fire');await whatsNext(s,'abel');
}

// ── the tents ──
defObj('ch07_table',{w:1,h:1,size:[16,20],counter:true,art(p,o){const e=o.e;p.rect(0,5,16,5,'#b87848');p.rect(0,5,16,2,'#e0a868');p.rect(0,10,16,7,'#8a4a3c');for(let i=0;i<16;i+=4){p.rect(i,11,2,5,'#c86a50');p.set(i+2,16,'#f0c860');}if(e===0){p.rect(0,5,1,14,'#6a3428');p.ell(6,4,3,2.4,'#c8d2de');p.rect(5,1,2,1,'#e8b040');}if(e===2){p.rect(15,5,1,14,'#6a3428');p.ell(9,4,3,2,'#f0c050');}if(e===1){p.rect(4,3,3,3,'#e8f4ff');p.rect(4,4,3,2,'#c06030');p.rect(10,3,3,3,'#e8f4ff');p.rect(10,4,3,2,'#c06030');}}});
/** A glass lamp on a chain, hung from the tent wall */
const LAMP=['#f8c858','#f07858','#58c8b8','#b088e8'];
defObj('ch07_lamp',{w:1,h:1,size:[18,30],solid:false,oy:4,light:{x:8,y:-10,r:40,c:'#ffd090',a:.6,flicker:1},art(p,o){const c=LAMP[o.c||0];p.line(9,0,9,9,'#5a3828');p.rect(6,9,6,2,'#c89040');p.ell(8.5,17,6,6.5,mixHex(c,'#5a2838',.35));p.ell(8.5,17,5,5.5,c);p.ell(8,16,3,3.5,mixHex(c,'#fffbe0',.6));for(const x of[4,8,12])p.line(x,13,x,21,mixHex(c,'#5a2838',.45));p.rect(6,22,6,2,'#c89040');p.rect(8,24,1,4,'#d86048');p.outline('auto');}});
defObj('ch07_seat',{w:1,h:1,flat:true,solid:false,size:[18,14],art(p,o){const c=['#e0a838','#3f9c94','#7a58b0','#e8dcc8'][o.c||0];p.ell(8.5,8,8,5,mixHex(c,'#3a1c30',.4));p.ell(8.5,6.5,8,5,c);p.ell(7.5,5,5,2.4,mixHex(c,'#ffffff',.35));p.set(8,6,mixHex(c,'#3a1c30',.5));p.set(9,6,mixHex(c,'#3a1c30',.5));p.outline('auto');}});
const seats=[[4,5],[8,5],[4,6],[8,6]].map((q,i)=>['ch07_seat',q[0],q[1],{c:i}]),lamps=(...xs)=>xs.map((x,i)=>['ch07_lamp',x,2,{c:i%4}]);
const tent=(id,name,o)=>defMap(id,Object.assign({name,theme:'tent',music:'desert',bg:'desert',nocompanion:true,light:()=>'#e8c8a8',start:[6,8],startDir:'up',gates:{door:[6,8]},
  rows:['#############','#############','#___________#','#___________#','#___ccccc___#','#___ccccc___#','#___ccccc___#','#___________#','#_____c_____#','######c######'],exits:[{x:6,y:9,to:'joadsrest',at:o.back,dir:'down',fixed:true}]},o));
tent('teatent',"CLOVE'S TEA TENT",{back:[12,21],objects:[...seats,...lamps(3,5,7,9),...[4,5,6,7].map(x=>['ch07_table',x,3,{e:x===4?0:x===7?2:1}]),['pottery',1,2,{}],['pottery',11,2,{v:1}],['rug_market',2,7,{flat:true,solid:false}]],
  npcs:[{id:'clove',x:6,y:2,dir:'down',talk:teaTalk},{id:'tea_man',name:'REGULAR',sprite:'fisher',x:2,y:5,dir:'right',talk:chat("Forty years I have come here. I don't even *like* tea.","She smiled at me this morning. Or it was steam.",'We are getting married. I had to ask from the *roof*.')}]});
tent('abeltent',"HONEST ABEL'S",{back:[6,28],objects:[...lamps(3,9),['ch07_table',4,3,{e:1}],['ch07_table',8,3,{e:1}],
    ['pottery',1,2,{label:'Look',talk:fake('An urn. *2000 B.C.* is written on the bottom. In pen.','They knew it was B.C.! Very *organized* people.')}],
    ['ch07_parsnip',10,3,{label:'Look',talk:fake('Tooth of the *Terrible Lizard*. It is a parsnip.','It was a *vegetarian* lizard.')}],
    ['pottery',10,6,{v:2,label:'Look',talk:fake(['*CROWN OF THE KING OF THE BUGS.*',"It's a napkin ring. It is very small.","The pillbug tries it on. It nearly fits."],'Tiny king. Tiny crown. It all *adds up*.')}],
    ['ch07_cheese',9,8,{label:'Look',talk:fake('The *first wheel ever made*. It is a cheese.','And it still *rolls!*')}],
    ['painting',5,1,{v:1,label:'Look',talk:fake('A portrait of a very grand beetle, by an *old master*. The paint is wet.','He was a slow worker. *Very* slow.')}],['clock_wall',7,1,{label:'Look',talk:fake('A *Roman* wristwatch. It hangs on the wall because the strap is four feet long.','The Romans had big wrists. It was all that *pointing*.')}],
    ['globe',11,5,{label:'Look',talk:fake('The *oldest globe in the world*. There is a pencil sharpener in the bottom.','The ancients thought of *everything*.')}],['trophy',1,5,{label:'Look',talk:fake('The *first trophy ever awarded*. It says "BEST TROPHY".','No other entries. Still counts.')}],
    ['crate_stack',11,8,{text:'*GENUINE ANTIQUES.* Open this end. Allow two hours to dry.'}],['display_case',2,8,{label:'Look',talk:fake('*THE FIRST MICROPHONE.* It is two thousand years older than *electricity*.','Nobody heard a *word* he said. Tragic career.')}],
    ['ch07_tablet',7,8,{id:'tablet',label:'Look',talk:tablet,if:'!c7_true'}]],
  npcs:[{id:'abel',x:6,y:3,dir:'down',talk:abelTalk}]});
// two of Abel's treasures, on little cushions with little price tags
const plinth=p=>{p.rect(3,17,18,10,'#8a5838');p.rect(3,17,18,3,'#b07848');p.rect(3,25,18,2,'#5e3a26');p.rect(5,20,14,1,'#6e4430');p.ell(12,16.4,9,3.4,'#8a2c48');p.ell(12,15.6,8.4,2.8,'#c04868');p.ell(10.5,15,5,1.4,'#e07890');p.rect(9,21,6,4,'#f8f0d8');p.rect(10,22,4,1,'#8a7860');};
defObj('ch07_cheese',{w:1,h:1,size:[24,28],solid:true,art(p){plinth(p);p.ell(12,11.4,8,4.4,'#b87818');p.rect(4,7,16,5,'#d89828');p.rect(4,7,3,4,'#f0c048');p.ell(12,7,8,4,'#f8d860');p.ell(10.6,6.2,5,2,'#fff0a0');p.poly([[12,7],[19,8],[18,14],[12,13]],'#fff4c0');p.poly([[12,7],[12,13],[7.6,11.6],[7.6,9]],'#f0d878');for(const[x,y,r]of[[15.4,10.4,1.3],[17,12,.8],[9.6,10.6,1],[6,6.4,.9],[14.4,4.8,1]])p.ell(x,y,r,r*.8,'#c88820');p.outline('auto');}});
defObj('ch07_parsnip',{w:1,h:1,size:[24,28],solid:true,art(p){plinth(p);p.poly([[4,6],[8,3.6],[20,13],[19.6,14.4],[7,12]],'#f0e0b0');p.poly([[4,6],[8,3.6],[18,11.6],[8,7]],'#fff6d8');p.poly([[6,11],[19.6,14.4],[8,12.4]],'#c8a868');for(const[x,y]of[[8,8],[11,8.6],[13.6,11]])p.line(x,y,x+1.6,y+1.2,'#b89458');p.line(4.6,6,1,3,'#58a048');p.line(5,5,3,.6,'#78c058');p.line(6,4.4,6.4,.4,'#58a048');p.set(1,2,'#a0e070');p.outline('auto');}});
defObj('ch07_tablet',{w:1,h:1,size:[16,16],solid:false,art(p){p.rect(3,5,10,9,'#a8a094');p.rect(4,4,8,1,'#c8c0b0');p.rect(4,5,8,1,'#d8d0c0');for(let i=0;i<3;i++)p.rect(5,7+i*2,6-(i&1)*2,1,'#6c665e');p.set(10,11,'#6c665e');p.set(12,13,'#6c665e');p.outline('auto');}});
tent('oomtent',"MADAME OOM SEES",{back:[12,28],light:()=>'#9a88c8',objects:[...seats,...lamps(3,9).map(l=>['ch07_lamp',l[1],2,{c:3}]),['pottery',1,2,{v:1}],['pottery',11,2,{v:2}],['crystal',6,5,{label:'Look',text:'You look into the crystal. You see your own nose, looking worried.'}],['rug_market',2,7,{flat:true,solid:false,v:1}]],
  npcs:[{id:'oom',x:6,y:3,dir:'down',talk:fortune}]});
tent('dunetent','DUNE GENERAL',{back:[6,21],objects:[...lamps(4,8),['crate_stack',1,4,{}],['haystack',9,7,{}],['rug_market',2,7,{flat:true,solid:false,v:1}],...[4,5,6,7].map(x=>['ch07_table',x,3,{e:x===4?0:x===7?2:1}]),['shelf_shop',1,2,{}],['shelf_shop',9,2,{}],['pottery',1,6,{}]],
  npcs:[{id:'dune_keep',x:6,y:2,dir:'down',talk:async s=>{await s.say('dune_keep',flag('gameDone')?"I put sand on the shelf. As a *joke*. It outsells the hats.":'Hats, honey, hope. Everything but sand.');await s.shop(['honey','nectar','jelly','leafwrap','silknet','thornoil','waxcoat','citronella','sugarwater','coffee',{gear:['hat','safari']},{gear:['hat','straw']}],{title:'DUNE GENERAL',keeper:'dune_keep'});}}]});
tent('joadtent',"JOAD'S BIG TENT",{back:[18,13],objects:[...lamps(5,8),['ch07_seat',9,7,{c:1}],['ch07_seat',8,7,{c:0}],['pottery',1,5,{v:1}],['ch07_cushions',4,3,{id:'cushions',label:()=>'Sleep',talk:sleepHere}],['bug_hotel',1,2,{label:'Open',talk:s=>s.scene('hotel')}],['pottery',11,2,{}],['rug_market',2,7,{flat:true,solid:false,v:2}]],
  npcs:[{id:'inn_guest',name:'GUEST',sprite:'business',x:10,y:4,dir:'left',talk:chat('I came for one night. In the spring. I sell *umbrellas*.','I finally sold an *umbrella!* The lady is using it as a boat.','I live here now. I have never been so poor or so *tan*.')}]});
defObj('ch07_cushions',{w:3,h:2,size:[48,34],art(p){const cs=['#d86048','#3f9c94','#e8b840','#7a58b0','#e8e0d0'];p.ell(24,24,22,8,'#8a3c4c');p.ell(24,22,21,7,'#b85060');[[10,18,2],[20,13,0],[31,14,1],[39,19,3],[25,21,4]].forEach(([x,y,c])=>{p.ell(x,y,7,5,cs[c]);p.ell(x-1,y-2,4,1.6,mixHex(cs[c],'#ffffff',.35));p.set(x,y,mixHex(cs[c],'#000000',.35));});p.outline('auto');}});

async function sleepHere(s){
  if(!Q('c7_bed')){if(await s.yes(null,'A heap of cushions the size of a boat. Lie down for a while?','Yes','Not now')){await s.fadeOut(20);s.sfx('heal');s.heal();s.rest('joadtent',5,5,'down');await s.wait(40);await s.fadeIn(20);await s.read('Everybody slept like rocks.');}return;}
  await s.read('You lie down. Outside, somebody is telling a joke about a goat. It has been going on for an *hour*.');
  await s.fadeOut(50);s.music(null);s.heal();s.rest('joadtent',5,5,'down');await s.wait(40);s.sfx('hum');await s.wait(80);
  await s.read(['You dream about digging. It is all right. Somebody is digging from the *other side*.']);await s.wait(30);
  await s.read(['...','You sleep through the morning. Then you sleep through *lunch*.']);
  s.quest('c7_pit');World.refresh();s.spawn({id:'zara2',sprite:'zara',name:'DUNE SCOUT ZARA',x:5,y:6,dir:'up'});s.place('player',5,5,'down');await s.fadeIn(40);s.mapMusic();
  await s.say('zara',['Up! We found the hole! Rax fell *in* it. Only a little. He is fine. He is *mad*.',"Bring rope. Actually, don't. What's down there *eats* rope."]);
  await s.say('zara',"Go back *south* to the wreck, then *east*, past the bones. We'll be there!");
  await s.walk('zara2',[6,9],{run:true});s.sfx('door');s.despawn('zara2');
}
async function fortune(s){
  if(flag('gameDone'))return s.say('oom',['I saw *all* of it, you know.',"I didn't say because you had such a nice face."]);
  if(flag('c7_oom'))return s.say('oom','I have told you. It was very good. Do not wear it out.');
  const c=await s.choose('oom',"I see all. Twenty coins. I saw you'd ask.",['Okay, go ahead','No thanks']);if(c!==0||G.money<20)return s.say('oom',c===0?'You do not have twenty coins. I *did* see that.':'I saw that too.');
  await s.money(-20);s.music(null);await s.wait(40);s.sfx('hum');
  await s.say('oom',["Somebody very *neat* is going to make you a really good offer.","It'll have a dotted line."]);await s.wait(40);
  await s.say('oom',['When everything is gray, look for something *small*.','No. Smaller than that.']);await s.wait(30);await s.read('The pillbug waves at her. She waves back.');setFlag('c7_oom');s.mapMusic();await s.give('honey',2);
}
async function rugGirl(s){
  if(flag('gameDone')&&flag('c7_rug'))return s.say('safi',"It goes as high as the *tent* now. Mom says no higher. I've been higher.");
  if(flag('c7_rug'))return s.say('safi','Shh. It thinks it is a *bird*.');
  if(!hasItem('gravcore')&&!flag('gameDone')){await s.say('safi',["This is a *flying* carpet.","It's just not flying *yet*."]);return;}
  await s.say('safi',["What's that in your bag? It's making my *braids* go up."]);await s.read(hasItem('gravcore')?'You hold the anti-grav core over the rug.':'There\'s some fluff in there, off an old *anti-grav core*. It\'s trying to leave. You drop it on the rug.');s.sfx('hum');s.music(null);await s.wait(40);
  const e=World.ent('safi');if(e){for(let k=0;k<26;k++){e.z=k*.5;e.vz=0;await s.wait(2);}}await s.wait(40);await s.say('safi','...');await s.wait(30);await s.say('safi','*MOOOOOOOM!*');
  if(e){for(let k=26;k>4;k--){e.z=k*.5;await s.wait(2);}e.z=0;}setFlag('c7_rug');s.mapMusic();await s.say('safi',"Have my hat! I don't need a hat! I live *up* now!");await s.gear('hat','straw');
}
async function cactusMan(s){
  if(flag('c7_bloom'))return s.say('otis',flag('gameDone')?"Fifty-one years, and I've seen it *twice* now.":'Did you see it? I saw it. *I saw it.*');
  if(phase()==='gold'){await s.say('otis',["It's tonight. It is always tonight. I'll just close my ey",'zzz']);return;}
  await s.say('otis',['This cactus flowers one night a year. *One.*',"Forty-nine years I've sat up for it. Forty-nine years I have... I've..."]);await s.emote('otis','zzz',50);
  await s.read('He is asleep. Behind him, the bud *moves*.');
  const c=await s.choose(null,'Wake him! With what?',['The horn','The service bell','Let him sleep']);if(c===2)return s.read('He is smiling a little. You can always wake him up later.');
  s.sfx(c===0?'honk':'ding');s.shake(c===0?4:0,12);await s.wait(24);await s.jump('otis',3);await s.say('otis',c===0?"I'M UP! I'm up! Is the *ocean* back?":"Coming, ma'am! Table for... oh.");
  s.music(null);setFlag('c7_bloom');World.refresh();s.sfx('bloom');s.burst([22,3],'spark',26,{c:'#fff0ff',v:1.4});await s.wait(80);await s.read('It opens all at once, like somebody waving.');await s.wait(50);await s.say('otis','Oh.');await s.wait(50);await s.say('otis',"It's *pink*. I always told people white.");
  await s.read('Something big and soft comes down out of the dark for the flower.');await s.wild('hawkmoth',32,{bg:'desert'});s.mapMusic();await s.say('otis','Here. I was saving this for the day. This is the day.');await s.give('nectar',2);await s.give('growjelly',1);
}
// ── the Scarab Derby: three dung beetles, one Milky Way ──
const RACERS=[['ROLLING THUNDER','scarab'],['LITTLE WHEEL','scarab'],['GERALD','darkbeetle']];
async function derby(s){
  if(!flag('c7_derby')){await s.say('pearl',['The *Scarab Derby!* Three beetles, three balls of, ah, *mud*.','They steer by the Milky Way. If a cloud goes over, they go in circles. It is a *science*.']);setFlag('c7_derby');}
  const free=G.money<50,c=await s.choose('pearl',free?"First one's on the house, hon. Who's your pick?":"Fifty coins to play. A hundred and fifty if you win. Who's your pick?",[...RACERS.map(r=>r[0]),'Not tonight']);if(c<0||c===3)return;
  if(!free)G.money-=50;s.music(null);const xs=36,end=48;RACERS.forEach((r,i)=>{const e=s.spawn({id:'rc'+i,sprite:null,bugSprite:r[1],x:xs,y:9+i,dir:'right'});e.solid=false;});
  await s.pan(42,10,26);for(const w of['3','2','1']){s.sfx('tick');await s.wait(24);}s.sfx('whistle');s.music('sporeham');
  const pos=[0,0,0];let win=-1,cloud=90+rint(0,60),t=0;const cloudT=Test.fast?0:1;
  while(win<0){t++;for(let i=0;i<3;i++){const e=World.ent('rc'+i);if(!e||e.moving)continue;const lost=cloudT&&t>cloud&&t<cloud+70;if(lost){e.dir=DIRN[(t/6+i|0)%4];continue;}if(Math.random()<.1){continue;}pos[i]++;World.tryStep(e,'right',rint(11,20),true);if(xs+pos[i]>=end){win=i;break;}}
    if(cloudT&&t===cloud){UI.toast('A cloud goes over!');s.sfx('wind');}await s.wait(1);if(Test.fast&&t>30)win=0;}
  s.sfx('crowd');await s.emote('rc'+win,'star',50);await s.say('pearl',`*${RACERS[win][0]}* by a ball!`);
  if(win===c)await s.money(150);else await s.say('pearl',win===2?'Gerald! He has never won! He does not even know he is *in* it!':'Better luck next lap, hon.');
  for(let i=0;i<3;i++)s.despawn('rc'+i);await s.camBack();s.mapMusic();
}

// ═════════════ the campfire ═════════════
async function campfire(s){
  s.music(null);await s.fadeOut(30);s.place('player',27,40,'up');const cm=World.ent('camel');if(cm){World.place(cm,29,40);cm.dir='left';}
  s.place('joad',29,36,'left');s.spawn({id:'felix2',sprite:'felix',name:'DR. FELIX',x:30,y:38,dir:'left'});await s.wait(20);s.bars(true);await s.pan(27,37,1);await s.fadeIn(50);s.music('night');await s.wait(40);
  if(!flag('c7_supper')){
    await s.read('The tea goes around. The dates go around. The stone goes around, and nobody laughs at it.');
    await s.say('rax',"Four hundred million years ago somebody came to the door, and nobody was *home*.");await s.say('felix',"I'm not crying. It's the smoke. The smoke is *very moving*.");
    await s.say('zara',"Joad, it's your turn. Tell us something *true*.");await s.wait(70);await s.emote('joad','...',50);await s.say('joad','Hm.');await s.wait(60);
    await s.say('joad',['Ten years ago I walked a different road.','Up north. Past a place they call the *Hollow*.']);
    await s.wait(30);s.sfx('hum',{v:.4});await s.say('joad',['One night I was on it.',"I'll show you. You be me. Walk *east*."]);setFlag('c7_supper');
  }
  s.bars(false);await s.fadeOut(60,'#0c1030');s.quest('c7_white');await s.warp('whitenight','start','right',undefined,'none');
}
defMap('whitenight',{
  update(t){const k=World.ent('hailkid');if(k){k.vz=0;k.z=Math.abs(Math.sin(World.t*.16))*2;}},
  name:'TEN YEARS AGO',theme:'forest',music:()=>flag('c7_w1')?null:'night',bg:'night',weather:()=>flag('c7_w2')?'motes':'stars',light:()=>flag('c7_w2')?'#8c94c8':'#5058a0',lantern:70,nofollow:true,nohatch:true,norun:true,start:[4,9],startDir:'right',gates:{start:[4,9]},
  rows:/*rows:whitenight*/[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    '.T.T.T.TTT.TTTTTT..TTT.TTTTTT.T.T..TT.TTTTT.TTTTT.TT',
    '......*...*...............................gggggg..TT',
    '..................*.................*....gggggggg.TT',
    '........................................gggiiiiiigTT',
    '....*.................*.................gggiiiiiiiTT',
    '===========================================iiiiiiiTT',
    '===========================================iiiiiiiTT',
    '============================================iiiiigTT',
    '..................................*.....ggggggggggTT',
    '..*.......*........*...*...........*.....ggggggg..TT',
    'TTTT.TT..TTT..TTT.TT.T.T.TT..,T..T..T..TTTTTTTTTT.TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],/*end*/
  objects:[
    ['sign',10,7,{text:['*MUSHROOM HOLLOW*','No picnics after dark.']}],['campfire',7,6,{if:'!c7_w1'}],['lantern_post',16,7,{}],
    ['ch07_hedge',25,11,{id:'hedgebush'}],['bush',28,11,{}],['bush',24,11,{}],
    ['car',33,6,{if:()=>!flag('c7_w4'),color:'#8a90a4'}],
    ['myc_vein',42,6,{}],['mushroom_giant',46,5,{}],['mushroom_m',43,11,{}],['mushroom_m',48,11,{}],['glowshroom',45,11,{}],['glowshroom',41,5,{}],
    ['ch07_door',45,7,{id:'moss'}],
  ],
  npcs:[
    {id:'hedge',x:26,y:11,dir:'up',if:()=>flag('c7_w2'),talk:hedgeMan},
    {id:'winks',x:32,y:9,dir:'left',if:()=>flag('c7_w2')&&!flag('c7_w4'),talk:carWoman},
    {id:'hailkid',x:45,y:9,dir:'up',if:()=>flag('c7_w2'),talk:kidDigs},
  ],
  exits:[{x:0,y:8,w:1,h:3,need:()=>false,no:s=>s.say('joad','Not that way. I was headed *east*.')}],
  triggers:[
    {x:12,y:3,w:1,h:11,once:'c7_w1',run:async s=>{await s.emote('camel','!',40);s.music(null);await s.wait(60);await s.say('joad',['Steinbeck stopped.','He does not *stop*.']);await s.wait(20);await s.say('joad','Then the crickets did.');}},
    {x:19,y:3,w:1,h:11,once:'c7_w2',run:whiteSky},
    {x:26,y:3,w:1,h:11,once:'c7_w3',run:hedgeMan},{x:31,y:3,w:1,h:11,once:'c7_w4',run:carWoman},
    {x:41,y:3,w:1,h:11,if:'!c7_w5',run:kidDigs},
  ],
  async onEnter(s){s.playAs('joad');if(G.companion!=='camel')s.companion('camel');const cm=World.ent('camel');if(cm){World.place(cm,2,9);cm.dir='right';}for(const k of['w1','w2','w3','w3b','w4','w4b','w5','specs','mug'])setFlag('c7_'+k,false);World.refresh();await s.fadeOut(0);await s.wait(30);await s.fadeIn(70);},
});
async function whiteSky(s){
  const p=World.player;s.face('player','right');await s.wait(20);
  await s.say('hailkid','All ... !  All *hail* ... !',{pic:null});await s.wait(16);
  s.sfx('warp');s.shake(4,60);await s.fadeOut(8,'#ffffff');World.refresh();await s.wait(90);await s.say('joad',['The sky went *white*.','No bang. No wind. Just white, like somebody had opened a door on it.']);
  await s.wait(40);await s.say('joad',['A kid was shouting something about *hail*.','I put my hood up.']);await s.wait(30);await s.say('joad','There was no hail.');
  await s.fadeIn(120);await s.wait(20);
}
const sayH=(s,t)=>s.say('hedge',t,{pic:null});
async function hedgeMan(s){
  if(flag('c7_w3b'))return sayH(s,'What a good hedge. Is this all *yours*, down here? You are so lucky.');
  s.face('player','down');await s.emote('hedge','!',30);
  await sayH(s,['Good evening. I am an ordinary man.','I am in an ordinary hedge.']);
  await s.choose('joad','...',['Hm.','...']);
  await sayH(s,'How many legs do people like us have?');
  const c=await s.choose('joad','...',['Two.','Hm.']);
  await sayH(s,c===0?"*Two!* Of course. I was testing you. You passed.":'You are right. It is a personal question.');
  setFlag('c7_mug');await s.read('Joad holds out some coffee. A hand takes it into the hedge. The eyes look into the cup for a long time.');s.sfx('eat');await s.wait(30);
  await sayH(s,['Oh.','*Oh.* It\'s *hot*. Ours was never *hot*. How *long* does it stay hot?']);
  await s.wait(20);await sayH(s,["It's very bright here. Your... night."]);
  s.sfx('pop');setFlag('c7_specs');await s.read('Joad gives him his dark glasses, too.');await s.wait(50);
  await sayH(s,["There was a little one. Two little ones. I only pressed it *once*."]);await s.wait(50);await sayH(s,'Do you have such a thing as a *doctor?*');
  await s.wait(20);await s.say('joad','Never got those glasses back.');setFlag('c7_w3b');setFlag('c7_w3');
}
async function carWoman(s){
  if(flag('c7_w4b'))return;s.face('player','winks');s.sfx('engine',{v:.3});
  await s.read('A long gray car, with the door open. A woman with her hands pressed over her ears.');
  await s.say('winks',['Can you *hear* that?'],{name:'???'});const c=await s.choose('joad','...',['Hear what?','...']);
  await s.say('winks',c===0?'...':'You can. You *can*, can\'t you.',{name:'???'});await s.wait(40);
  await s.say('winks',"It's *humming*. Make it stop. I have a meeting at nine.",{name:'???'});s.sfx('door');await s.wait(20);s.sfx('engine');
  setFlag('c7_w4b');setFlag('c7_w4');World.refresh();const p=World.player;await s.wait(50);await s.say('joad',"I still think about her. Hope she got some *sleep*.");
}
/** A hedge. There is a man in it. All you ever see of him is his eyes, and after a while not even those. */
defObj('ch07_hedge',{w:3,h:1,size:[8,8],solid:true,light:{x:24,y:-18,r:34,c:'#a8c890',a:.8},art(){},draw(g,x,y,t){
  const b=this._b||(this._b=(()=>{const p=new Px(56,34),c=['#1c4c38','#2a6a44','#3c8450','#58a45c'];for(const[a,q,r]of[[10,20,9],[22,15,11],[35,15,11],[46,20,9],[16,24,9],[28,24,10],[40,24,9]]){p.ell(a,q,r,r*.86,c[1]);p.ell(a-1,q-2,r*.8,r*.62,c[2]);p.ell(a-3,q-4,r*.4,r*.28,c[3]);}for(let i=0;i<40;i++)p.set(4+(i*13)%48,8+(i*7)%22,i%3?c[0]:c[3]);p.outline('auto');return p.canvas();})());
  g.drawImage(b,x-4,y-33);if(!flag('c7_w2'))return;const X0=x+16,Y=y-20;
  if(flag('c7_specs')){g.fillStyle='#16121c';g.fillRect(X0,Y,7,6);g.fillRect(X0+9,Y,7,6);g.fillRect(X0+6,Y+1,4,2);g.fillStyle='#6c6880';g.fillRect(X0+1,Y+1,2,1);g.fillRect(X0+10,Y+1,2,1);return;}
  if(t%170<6)return;const look=World.player.x<26?-1:World.player.x>27?1:0;g.fillStyle='#0c2018';g.fillRect(X0-2,Y-2,20,10);g.fillStyle='#fbffe8';g.fillRect(X0-1,Y-1,7,7);g.fillRect(X0+10,Y-1,7,7);g.fillStyle='#143824';g.fillRect(X0+1+look,Y+1,3,4);g.fillRect(X0+12+look,Y+1,3,4);
  if(flag('c7_mug')){g.fillStyle='#e8e0d0';g.fillRect(X0+6,Y+9,5,5);g.fillStyle='#7a4a30';g.fillRect(X0+7,Y+9,3,1);if((t>>4)&1){g.fillStyle='#fff';g.fillRect(X0+7,Y+5,1,2);g.fillRect(X0+9,Y+4,1,2);}}}});
defObj('ch07_door',{w:3,h:1,size:[52,34],art(p){p.ell(26,24,24,10,'#4a3a5c');p.ell(26,22,21,9,'#6a5480');p.ell(20,19,9,5,'#8a74a8');p.ell(34,21,8,4,'#7c6698');for(let i=0;i<16;i++){const a=i*.4,x=26+Math.cos(a)*21,y=23+Math.sin(a)*8;p.line(26+(i%5-2)*2,20,Math.round(x),Math.round(y),i%2?'#d8c8f0':'#b8a4dc');}p.ell(26,18,3,2,'#f0e8ff');p.outline('auto');}});
async function kidDigs(s){
  if(flag('c7_w5'))return;s.music(null);const p=World.player;
  await s.walk('player',[44,10],{speed:16});s.face('player','hailkid');await s.wait(30);
  await s.read('A kid is on their knees in front of a wall of white roots. They are digging with one hand.');await s.wait(20);
  await s.read('The other hand is over their shirt pocket. They do not move it. Not once.');
  await s.say('hailkid',["Help me."],{pic:null});await s.wait(30);await s.say('hailkid',["They're in there. They're *in there*. Help me."],{pic:null});await s.wait(20);
  s.sfx('paper');await s.read('Joad looks through the saddlebags. One *good shovel*. One *frying pan*.');await s.wait(16);await s.read('He gives the kid the shovel.');
  for(let k=0;k<3;k++){const c=await s.choose('joad','...',['Dig','Dig']);for(let j=0;j<3;j++){s.sfx('dig');s.shake(1,5);s.burst([45,8],'dust',8,{c:'#8a74a8'});if(j&1)s.burst([44,8],'dust',4,{c:'#6a5480'});await s.wait(14);}
    if(k===0)await s.say('joad',['We dug till it got light.','It grew back as fast as we dug it.']);if(k===1)await s.say('joad',["What was in there wasn't angry. It was... *holding on*."]);}
  s.sfx('hum');await s.wait(60);
  await s.say('hailkid',"It's humming. It's just *humming*.",{pic:null});await s.wait(50);
  await s.say('joad',['The doctors came. A nurse. She carried the kid home.',"The man from the hedge rode up front. He asked what every *button* did."]);await s.wait(30);
  await s.say('joad','That kid never told me their name.');await s.wait(50);
  setFlag('c7_w5');await s.fadeOut(80,'#0c1030');s.playAs(null);await s.wait(40);s.quest('c7_bed');
  await s.warp('joadsrest',27,40,'up','none');const cm=World.ent('camel');if(cm){World.place(cm,29,40);cm.dir='left';}s.place('joad',29,36,'left');s.spawn({id:'felix2',sprite:'felix',name:'DR. FELIX',x:30,y:38,dir:'left'});
  s.bars(true);await s.pan(27,37,1);await s.fadeIn(60);s.music(null);await s.wait(70);await s.read('Nobody says anything. The fire does most of the talking.');await s.wait(40);
  const c=await s.choose(null,'...',["That was Jesse.",'They were digging for me.','...']);
  await s.wait(30);await s.emote('joad','...',50);
  if(c<2){await s.say('joad','Hm.');await s.wait(40);await s.say('joad',["Then tell 'em something from me.","They dig all right."]);}
  else{await s.wait(30);await s.say('joad','Yep.');}
  await s.wait(30);s.music('night');await s.say('rax',["...","Well, I can't top *that*. All I brought is a bill."]);s.bars(false);
  await s.say('joad',"Bed. The big tent, *north* side of the lake. We'll find your hole in the morning.");s.despawn('felix2');await s.camBack();s.mapMusic();
}

// ═════════════ the pit ═════════════
// A funnel: the rim (A), a ring cut in two (B west, C east), and the bowl (D), joined by slides of running sand.
// Stomping on a drum stone gives the Old Antlion hiccups, and every slide in the pit turns round.
const CH=[{x:12,y:9,w:2,h:4,d:'down'},{x:20,y:33,w:5,h:2,d:'left'},{x:28,y:17,w:2,h:6,d:'down'},{x:32,y:11,w:2,h:4,d:'down'}];
const inChute=(x,y)=>CH.find(c=>x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h);
const calm=()=>flag('c7_calm'),flow=c=>flag('c7_up')?OPP[c.d]:c.d;
const DRUM={A:[16,6],B:[17,33],C:[26,14],D:[17,26],E:[34,7]};
let SHELF=null;
/** Which shelf a tile belongs to: flood-filled once from the drum stones */
function shelf(x,y){if(!SHELF){SHELF={};const m=MAPS.antlionpit;for(const k in DRUM){const q=[DRUM[k]];SHELF[DRUM[k]]=k;while(q.length){const[a,b]=q.pop();for(const d of DIRN){const u=a+DIRS[d][0],v=b+DIRS[d][1],i=u+','+v;if(u<0||v<0||u>=m.w||v>=m.h||SHELF[i]||inChute(u,v)||KN[m.kind[v*m.w+u]]==='cliff')continue;SHELF[i]=k;q.push([u,v]);}}}}return SHELF[x+','+y]||'A';}
function pitHint(){const p=World.player;if(!p||World.map.id!=='antlionpit')return[22,3];const t=shelf(p.x,p.y),up=flag('c7_up'),drum='drum'+t;
  if(t==='C'&&!flag('c7_grand')&&!up&&p.y>24)return'grand1';return{A:up?drum:[12,9],B:up?[20,33]:drum,C:up?drum:[28,17],D:'oldant',E:up?drum:[32,11]}[t];}
defObj('ch07_drum',{w:1,h:1,size:[18,18],solid:true,art(p,o){p.ell(9,11,8,5,'#7a5038');p.ell(9,9,8,5,'#b88858');p.ell(9,8.6,6.4,3.6,'#e8c890');p.ell(9,8.6,3.4,1.8,'#c08850');p.set(6,8,'#fff0c8');p.set(7,7,'#fff0c8');for(const x of[3,9,15])p.set(x,14,'#e8c890');p.outline('auto');}});
/** The Old Antlion himself: hanging over the middle like a balloon somebody let go of, or (afterwards) home again */
defObj('ch07_float',{w:3,h:1,size:[8,8],solid:false,art(){},draw(g,x,y,t,o){
  const home=calm(),im=BugArt.get('antlion',{frame:Math.floor(t/26)%2}),up=home?0:30+Math.sin(t*.03)*5+(Hic.t>0?Math.sin(Hic.t*.5)*Hic.t*.4:0);if(Hic.t>0)Hic.t--;
  g.fillStyle='#4a2418';g.beginPath();g.ellipse(x+24,y-10,15,8,0,0,7);g.fill();g.fillStyle='#6a3824';g.beginPath();g.ellipse(x+24,y-8,11,5,0,0,7);g.fill();
  g.save();g.imageSmoothingEnabled=false;
  if(home){g.beginPath();g.rect(x-30,y-90,110,86);g.clip();g.drawImage(im,x-8,y-46+Math.round(Math.sin(t*.03)));g.restore();return;}
  g.fillStyle='rgba(60,30,20,.32)';g.beginPath();g.ellipse(x+24,y-6,20,7,0,0,7);g.fill();
  g.strokeStyle='#5a3428';g.lineWidth=2;g.beginPath();g.moveTo(x+24,y-6);g.quadraticCurveTo(x+34,y-22,x+26,y-up-6);g.stroke();
  g.translate(x+24,y-up-30);g.rotate(Math.sin(t*.02)*.16);g.drawImage(im,-32,-32);g.restore();}});
const Hic={t:0};
async function hiccup(s,first){Hic.t=60;s.sfx('pop',{pitch:.5});s.shake(4,16);await s.wait(16);setFlag('c7_up',!flag('c7_up'));s.sfx('wind');await s.wait(16);}
async function stamp(s){
  if(calm())return s.read('It is just a rock now. It looks a little proud of itself.');const p=World.player;
  for(let k=0;k<3;k++){await s.jump('player',1.6);s.sfx('drop',{pitch:.6+k*.1});await s.wait(4);}
  if(!flag('c7_stamped')){setFlag('c7_stamped');await s.wait(30);await s.pan(22,22,50);await hiccup(s);await s.wait(20);await s.read('*Hic.*');await s.wait(16);await s.camBack(40);await s.read(['The sand on all the slides stops. It thinks about it.','Then it starts running *backward*.']);}
  else{await hiccup(s);s.toast(flag('c7_up')?'Hic! The sand runs UP.':'Hic! The sand runs DOWN.');}
  await pitCall(s);
}
/** Zara can see the whole pit from the rim, so she yells down what comes next: whenever you land, and whenever the sand turns around. */
const pitWay=(x,y)=>COMP[(Math.round(Math.atan2(y-World.player.y,x-World.player.x)/(Math.PI/4))+8)%8];
async function pitCall(s){
  const p=World.player;if(!Q('c7_bottom')||calm()||inChute(p.x,p.y))return;const t=shelf(p.x,p.y),up=!!flag('c7_up'),yell=a=>s.say('zara',a,{name:'ZARA, YELLING'});
  if(t==='D')return s.say('oldant',`*Hic.* Over here. Just *${pitWay(22,24)}* of you.`,{name:'OLD ANTLION'});
  const q={A:[12,9],B:[20,33],C:[28,17],E:[32,11]}[t],to=pitWay(...q),stone=pitWay(...DRUM[t]),far=Math.hypot(p.x-DRUM[t][0],p.y-DRUM[t][1])>7;
  if(up===(t==='B'))return yell({A:`Now it runs *down!* The first slide is *${to}* of you!`,B:`Yes! They all turned around! Now take that slide, just *${to}* of you!`,C:`Now it runs *down!* The last slide is just *${to}* of you!`,E:`Now it runs *down!* Ride it back, just *${to}* of you!`}[t]);
  if(t==='E')return yell([`That slide only goes to a ledge! *Stomp* on the round stone, just *${stone}* of you.`,'Then ride the slide back *down!*']);
  if(far)return yell([`${t==='C'?'One more slide!':'The next slide is'} ${t==='C'?'Far':'far'} *${stone}* of you, next to a round stone!`,'It runs the *wrong way*. So *stomp* on the stone first!']);
  return yell(`That slide runs the wrong way! *Stomp* on the round stone, just *${stone}* of you!`);
}
async function slide(s){
  const p=World.player;let c=inChute(p.x,p.y);if(!c||calm())return;const d=flow(c);s.sfx('wind',{v:.6});let i=0;
  while(inChute(p.x,p.y)&&i<24){World.tryStep(p,d,i<2?7:4,true);p.dir=DIRN[i%4];if(i%2===0)World.burst(p.px+8,p.py+14,'dust',3,{c:'#f8dca0'});await s.wait(i<2?7:4);while(p.moving&&!Test.fast)await s.wait(1);if(Test.fast&&p.moving){p.moving=false;p.px=p.x*TS;p.py=p.y*TS;}i++;}
  p.dir=d;G.x=p.x;G.y=p.y;if(i>1){s.sfx('drop');World.burst(p.px+8,p.py+14,'dust',8,{c:'#f8dca0'});}
  else if(!flag('c7_pushed')){setFlag('c7_pushed');await s.read('The sand is running the wrong way. It carries you right back, very politely.');}
  if(!flag('c7_shade')&&Q('c7_bottom')&&!inChute(p.x,p.y)&&shelf(p.x,p.y)==='B')await shade(s);
  await pitCall(s);
}
/** Camel spiders really do this. They are not chasing you. They want the shade. */
async function shade(s){
  const p=World.player,d=World.free(p.x,p.y+1)?[0,1,'down','up']:World.free(p.x+1,p.y)?[1,0,'right','left']:[-1,0,'left','right'];
  await s.wait(20);const e=s.spawn({id:'shadeSpider',sprite:null,bugSprite:'camelspider',x:p.x+d[0],y:p.y+d[1],dir:d[3]});s.sfx('rustle');s.face('player',OPP[d[2]]);await s.wait(30);
  await s.read('Something is standing in your *shadow*.');s.face('player',d[2]);await s.emote('player','!',26);
  await s.read(['A *camel spider*. You take a step. It takes a step.','It does not want *you*. It wants the shade.']);
  await s.wild('camelspider',32,{noRun:true,bg:'pit'});setFlag('c7_shade');s.despawn('shadeSpider');s.mapMusic();
  await s.read('You make a very small hat out of a leaf and leave it there.');
}

defMap('antlionpit',{
  name:'THE PIT',theme:'dust',music:'desert',bg:'pit',weather:'dust',light:()=>phase()==='gold'?'#ffd0a4':'#ffdcb8',nocompanion:true,start:[22,2],startDir:'down',gates:{top:[22,2]},
  rows:/*rows:antlionpit*/[
    '^^^^^^^^^^^^^^^^^^^^s....^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^s....^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^.....^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^..s..s..^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^.....s..^^.^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^...............^^..^^^^^^^^^^^^^',
    '^^^^^^^^^^..................^^...^^^^^^^^^^^^',
    '^^^^^^^^^............s.^^^^^^^.....^^^^^^^^^^',
    '^^^^^^^^.......s..s.^^^^^^^^^^.....s^^^^^^^^^',
    '^^^^^^^.....ss^^^^^^^^^^^^^^^^^.....s^^^^^^^^',
    '^^^^^^....s^ss^^^^^^^^^^s...^^^^......^^^^^^^',
    '^^^^^^....^^ss^......^^^..s...^^ss.....^^^^^^',
    '^^^^^....s^^sss...s..^^^...s...^ss^....^^^^^^',
    '^^^^^....^^^.s..s....^^^..ss....ss^^....^^^^^',
    '^^^^.....^^^..s......^^^s..s....ss^^....^^^^^',
    '^^^^....^^^....s.....^^^^^.s.s...s^^^ss..^^^^',
    '^^^.s..s^^.......^^^^^^^^^^^ss....^^^....^^^^',
    '^^^..s.^^^.s...s^^^..s....^^ss...s.^^....^^^^',
    '^^^....^^......^^^........s^ss.....^^^.^^^^^^',
    '^^....^^^......^^...........ss....s^^^s^^^^^^',
    '^^....^^^...s.^^.........ss.ss^.....^^^^^^^^^',
    '^^....^^^.s...^^....s.....s.ss^.....^^^s...^^',
    '^^s...^^^s..,,^^............ss^....s.^^....^^',
    '^^^...^^^...,,^^ss.........s..^^.....^^^.s..^',
    '^^^s..^^^...,,^^..............^^...s.^^^.s..^',
    '^^^....^^...,,^^.s.s.........^^^.....^^^s...^',
    '^^^....^^.....^^.s.........s.^^.s...s^^^...s^',
    '^^^s...^^.....^^....s.......^^..,,,..^^^....^',
    '^^^s...^^.....s^^^s.......s^^...,,,.^^^....s^',
    '^^^....^^.......^^^^.....s^^.....,,^^^....s^^',
    '^^^....^^^..s.....^^^^^^^^^^.s....^^^.....^^^',
    '^^^....^^^..s.......^^^^^^.....s.^^^.....^^^^',
    '^^^....^^^^........s^^^^^......s^^^.....^^^^^',
    '^^^s....^^^^^.s....ssssss......s^^^....^^^^^^',
    '^^^^...s.^^^^^^.....sssss......^^^..s.^^^^^^^',
    '^^^^^....s..^^^^^...^^^^^...s.^^^..s..^^^^^^^',
    '^^^^^^.....s..^^^^^.^^^^^...^^^^s..s.^^^^^^^^',
    '^^^^^^^.........^^^^^^^^^^^^^^^.,,,.^^^^^^^^^',
    '^^^^^^^^^...s....^^^^^^^^^^^^^..,,,.^^^^^^^^^',
    '^^^^^^^^^^^^.......^^^^^^^......,,,^^^^^^^^^^',
    '^^^^^^^^^^^^^^...........s........^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^.....s.....s.s..s^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^.............^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^...ss..^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],/*end*/
  objects:[
    ...Object.keys(DRUM).map(k=>['ch07_drum',DRUM[k][0],DRUM[k][1],{id:'drum'+k,label:'Stomp',talk:stamp}]),
    ['antlion_pit',19,21,{}],['ch07_float',21,23,{id:'float',if:()=>!flag('gameDone')}],['dungball',22,23,{if:'gameDone',text:['A ball of sand and silk, the size of a soccer ball. It is snoring.','A note: *BACK IN SPRING. WITH WINGS.*']}],
    ['sand_skull',12,24,{text:'A skull. The Old Antlion keeps the ones he *liked*.'}],['bones',35,33,{}],['bones',25,26,{}],['bones',17,20,{seed:2}],['bones',7,27,{seed:1}],['bones',38,29,{seed:3}],['boulder',29,8,{}],['boulder',13,16,{}],['boulder',30,36,{}],['cactus',26,5,{}],['cactus',5,20,{}],['cactus',40,25,{}],['cactus_flower',10,28,{}],['cactus',35,20,{}],['tumbleweed',19,41,{}],['tumbleweed',27,18,{}],['rock',31,40,{}],['dune_grass',9,34,{}],['dune_grass',33,16,{}],['dune_grass',36,37,{}],
    ['sign',25,3,{text:['*PIT.*','Under it, in smaller writing: "TOLD YOU."']}],
    ['pickup',36,9,{item:{id:'growjelly',n:1,flag:'it7_p1'},if:'!it7_p1'}],['pickup',22,41,{item:{id:'honey',n:3,flag:'it7_p2'},if:'!it7_p2'}],['pickup',31,6,{item:{id:'shinyrock',n:2,flag:'it7_p3'},if:'!it7_p3'}],['pickup',34,30,{item:{id:'jelly',n:1,flag:'it7_p4'},if:'!it7_p4'}],
  ],
  npcs:[
    {id:'zara',x:20,y:6,dir:'down',if:()=>R('c7_pit')&&!R('c7_truck'),talk:pitTalk},{id:'rax',x:23,y:6,dir:'down',if:()=>R('c7_pit')&&!R('c7_truck'),talk:pitTalk},
    {id:'steinbeck',sprite:'camel',x:18,y:6,dir:'down',if:()=>R('c7_pit')&&!R('c7_truck'),talk:s=>s.read('Steinbeck looked down the hole. He has decided to help from *up here*.')},
    {id:'grand1',sprite:null,bugSprite:'antlion',x:34,y:24,dir:'down',if:()=>!R('c7_truck')&&!flag('c7_grand'),talk:grandsons},{id:'grand2',sprite:null,bugSprite:'antlion',x:35,y:24,dir:'down',if:()=>!R('c7_truck')&&!flag('c7_grand'),talk:grandsons},
    {id:'oldant',sprite:null,bugSprite:'antlion',x:22,y:24,dir:'down',if:()=>calm()&&!flag('gameDone')||Q('c7_bottom'),talk:oldAnt},
  ],
  lantern:0,exits:[{x:19,y:0,w:7,h:1,to:'wreckage',at:'pit',dir:'left',fixed:true}],
  triggers:[...CH.map(c=>({x:c.x,y:c.y,w:c.w,h:c.h,if:()=>!calm(),run:slide})),{x:30,y:26,w:9,h:1,if:()=>!flag('c7_grand')&&Q('c7_bottom'),run:grandsons},{x:14,y:5,w:16,h:1,if:()=>Q('c7_pit'),run:pitTalk}],
  wild:{n:3,terrain:'tall',list:wildList},
  drawUnder:chuteDraw,
  update(){for(const e of World.ents){if(e.def&&e.def.bugSprite)e.bugSprite=e.def.bugSprite;if(e.id==='oldant'){e.hidden=true;e.tall=calm()?42:74;}}},
});
/** The deeper you go the darker it gets; and running sand, with streaks that show which way each slide will take you */
function chuteDraw(X,cx,cy,t){
  const still=calm();X.fillStyle='#5a2850';X.globalAlpha=.042;for(let i=0;i<8;i++){X.beginPath();X.ellipse(22.5*TS,23*TS,(19-i*1.75)*TS,(17.5-i*1.6)*TS,0,0,7);X.fill();}X.globalAlpha=1;
  for(const c of CH){const x=c.x*TS,y=c.y*TS;if(x>cx+VW||x+c.w*TS<cx||y>cy+VH||y+c.h*TS<cy)continue;const side=c.d==='left',w=(side?c.h:c.w)*TS,h=(side?c.w:c.h)*TS,dir=flag('c7_up')?-1:1;
    X.save();if(side){X.translate(x+c.w*TS,y);X.rotate(Math.PI/2);}else X.translate(x,y);
    X.beginPath();X.rect(0,0,w,h);X.clip();X.fillStyle='#e2b068';X.fillRect(0,0,w,h);X.fillStyle='#f2d090';X.fillRect(4,0,w-8,h);X.fillStyle='#b87c40';X.fillRect(0,0,2,h);X.fillRect(w-2,0,2,h);
    const o=still?0:dir*t*1.4,W=h+32,wrap=v=>((v%W)+W)%W-16;
    for(let i=0;i<9;i++)for(let k=0;k*26<W;k++){X.fillStyle=i&1?'#fff4cc':'#cc9450';X.fillRect(3+(i*7)%(w-6),Math.round(wrap(k*26+i*11+o*(i%3+2)*.5)),1,5+i%3*2);}
    if(!still)for(let k=0;k*32<W;k++){const sy=Math.round(wrap(k*32+o));X.globalAlpha=.6;X.fillStyle='#a8642c';for(let j=0;j<4;j++){X.fillRect(w/2-1-j*2,sy-j*dir,2,2);X.fillRect(w/2-1+j*2,sy-j*dir,2,2);}X.globalAlpha=1;}
    X.restore();}
}
const WAYDOWN=['Three sand slides take you down. The first is just *southwest* of here.','The next is at the far *south*. The last is on the *east* side.','There is a round stone near each one. If a slide runs the wrong way, *stomp* on the stone.','The old antlion hiccups, and all the slides turn around.'];
async function pitTalk(s,e){
  if(Q('c7_pit')){
    s.rest('antlionpit',22,3,'down');await s.say('zara',"There's your hole. Don't lean.");await s.say('rax',"I *leaned*.");
    s.music(null);await s.pan(22,22,110);await s.wait(70);await s.say('zara',"That's the *Old Antlion*. He's nine hundred years old.");await s.wait(20);await s.say('rax',"He's also... *up in the air*.");await s.wait(30);await s.camBack(60);
    await s.say('zara',['He swallowed your floaty thing. Now he floats.',"He's been up there since the crash. He won't discuss it."]);
    const c=await s.choose('rax','Ask me something about antlions. I read half a *pamphlet*.',['Will he, um, poop it out?','What do they eat?','No thank you']);
    if(c===0)await s.say('rax',["That was in the pamphlet! An antlion never goes to the *bathroom*. Not till he's grown up.",'It is all *still in there*.']);
    if(c===1)await s.say('rax','People who lean.');
    if(c===2)await s.say('rax',"It's a good pamphlet. It has a *diagram*.");
    await s.say('zara',["Somebody has to go down and talk to him. *You're* the smallest.",...WAYDOWN]);s.mapMusic();s.quest('c7_bottom');return;
  }
  if(Q('c7_bottom'))await s.say(e?e.id:'zara',e&&e.id==='rax'?['The first slide is just *southwest* of here. It runs *down*. Hop on!','Sand going the wrong way? *Stomp* on the round stone near the slide. The old antlion hiccups, and all the slides turn around.']:WAYDOWN);
  const c=await s.choose(e?e.id:'zara','Juice?',['Yes please','Not now']);if(c===0){s.heal();await s.say(e?e.id:'zara','Watch the edge. It moves.');}
}
async function grandsons(s){
  if(flag('c7_grand')||!Q('c7_bottom'))return;s.face('player','grand1');await s.emote('grand1','!',26);
  await s.say('grand1',['Halt. Grandpa is not seeing visitors.']);await s.say('grand2','Grandpa is seeing *everything*. He is really high up.');await s.say('grand1','*Derek.*');
  await s.battle({name:'THE GRANDSONS',sprite:'bug:antlion',who:'grand1',team:[['antlion',32],['antlion',32]],bg:'pit',money:300,intro:'We will tell on you.',lose:'We will tell on you *slightly later*.'});
  await s.say('grand2',"Is it about the thing he ate? He *told* us not to eat things.");await s.say('grand1',['The slide down to him is *northwest* of here. Be nice. He is *sensitive*.','If it runs up, *stomp* on the round stone next to it.']);
  setFlag('c7_grand');World.refresh();
}
async function oldAnt(s){
  if(!Q('c7_bottom'))return s.say('oldant',['Ah. The one with the small friend.','Watch the edge. I made it myself.']);
  s.music(null);await s.wait(20);
  if(!flag('c7_metant')){
    await s.say('oldant','Visitor.');await s.wait(30);await s.say('oldant','You will forgive me if I do not come down.');
    const c=await s.choose('oldant','I have swallowed something. I am not *proud* of it.',['Was it round?','Can I have it back?','How is the view?']);
    if(c===0)await s.say('oldant','It was round. It was warm. It *rolled in*. What would you have done?');
    if(c===1)await s.say('oldant',['Gladly. How?','...No, do not tell me. I have had suggestions.']);
    if(c===2)await s.say('oldant',['Nine hundred years at the bottom of a hole.','There is a *town* over there. Nobody told me.']);
    await s.say('oldant',['There is only one cure for hiccups. A good *scare*.','Nobody has scared me since the *ice age*.']);setFlag('c7_metant');
  }
  if(!await s.yes('oldant','Would you try to scare me?','BOO','Give me a minute')){s.mapMusic();return;}
  await s.battle({name:'THE OLD ANTLION',sprite:'bug:antlion',who:'oldant',team:[['desertant',32],['camelspider',33],['antlion',35]],bg:'pit',music:'boss',boss:true,money:1200,intro:'Do your worst. *Hic.* Please.',lose:'Oh! Oh, there it g',
    events:[{when:'hp',index:2,below:.5,do:async ui=>{ui.sfx('pop',{pitch:.5});ui.shake(8,24);await ui.say('oldant','*Hic.*');await ui.msg('The whole pit turned upside down. Then it turned back.');await ui.heal('foe',.12);await ui.say('oldant','I do beg your pardon.');}}]});
  // up it comes
  s.music(null);await s.say('oldant',['Oh.','Oh, I think']);await s.wait(30);Hic.t=60;s.sfx('pop',{pitch:.4});s.shake(10,30);await s.wait(20);s.sfx('bounce');await s.wait(40);
  await s.fadeOut(12,'#fff8e0');setFlag('c7_up',false);setFlag('c7_calm');World.refresh();s.place('player',22,25,'up');await s.fadeIn(20);s.sfx('slam');s.shake(8,20);s.burst([22,23],'dust',30,{c:'#f8dca0',v:2.4});await s.wait(50);
  await s.say('oldant','*Down.*');await s.wait(40);await s.say('oldant',['Oh, that is so much better. I had forgotten about *down*.']);
  await s.pan(18,6,50);const st=World.ent('steinbeck');s.sfx('ding');await s.wait(16);if(st){await s.jump('steinbeck',4);}s.sfx('chomp');await s.read('Up on the rim, Steinbeck catches something bright in his *teeth*.');
  if(st){for(let k=0;k<24;k++){st.z=k*.8;st.vz=0;await s.wait(2);}}await s.wait(50);await s.read('He starts to float. He seems fine with it.');await s.wait(20);await s.camBack(50);
  await s.wait(20);await s.emote('oldant','?',40);await s.read('The Old Antlion has seen the *pillbug*.');await s.wait(50);
  await s.say('oldant','You are very small.');await s.wait(30);await s.read('The pillbug agrees.');await s.wait(30);
  await s.say('oldant',['My grandmother told me about a *vote*, once.','We all wore hats.']);
  await s.say('oldant',["Take this. It is the voice of the sand. *You* carry it.","The little one has no pockets."]);s.sfx('hum');await s.wait(40);
  await s.crest('dune');s.mapMusic();
  await s.say('oldant',['*Hic.*','Oh. And these. I think I ate them in the *spring*.']);await s.give('growjelly',2,{text:'You got 2 *Grow Jellies*! They are warm. Try not to think about it.'});
  await s.fadeOut(20);s.place('player',19,7,'up');await s.fadeIn(20);
  await s.say('rax','He *spat* you out? Lucky. I had to climb.');const z=World.ent('steinbeck');s.face('player','steinbeck');
  await s.read(['Steinbeck floats over at head height and puts the core in your hand.','Then he comes down, one leg at a time.']);if(z){for(let k=24;k>=0;k--){z.z=k*.8;z.vz=0;await s.wait(2);}z.z=0;}
  await s.give('gravcore');await s.read('*Twelve of twelve.* That is the whole ship.');
  await s.say('zara',["Felix has his truck running! He's been running it since *noon*.","The way out is just *north* of here. Back at the wreck, go *south*, down to the big road. Look for the truck."]);
  await s.fadeOut(14);s.quest('c7_truck');World.refresh();await s.wait(16);await s.fadeIn(14);
}

// ═════════════ the tea: pour from higher, and higher, and higher ═════════════
Scenes.register('ch07_tea',{
  enter(){this.round=0;this.miss=0;this.msg='';this.msgT=0;this.reset();if(Test.fast){this.auto=1;}},
  reset(){this.fill=0;this.drops=[];this.pouring=false;this.touched=false;this.state='wait';this.st=0;this.tilt=0;},
  H:[150,238,322],LO:.7,HI:.9,
  update(){
    if(this.auto){Scenes.pop({win:true});return;}
    this.st++;if(this.msgT>0)this.msgT--;
    if(Input.pressed('b')&&this.state!=='good'){Sfx('back');Scenes.pop({win:false,quit:true});return;}
    const h=this.H[this.round],hold=(Input.held?Input.held('a'):false)||!!Input.hold;
    if(this.state==='wait'){if(hold&&this.st>12){this.state='pour';Sfx('splash',{v:.4});}}
    if(this.state==='pour'){this.pouring=hold;if(hold)this.drops.push(0);else if(this.drops.length===0||this.touched)this.state='fall';else this.state='fall';}
    this.tilt=lerp(this.tilt,this.pouring?1:0,.25);
    for(let i=0;i<this.drops.length;i++)this.drops[i]+=6.4;
    while(this.drops.length&&this.drops[0]>=h){this.drops.shift();this.fill+=1/120;if(this.st%9===0)Sfx('drop',{v:.25,pitch:.7+this.fill});}
    if(this.fill>1.02&&this.state!=='over'){this.state='over';this.st=0;this.drops=[];this.pouring=false;Sfx('splash');Fx.shake(3,10);this.miss++;this.tell(pick(['That was the *rug*.','The table got some, too.','It is a cup. Not a *bath*.']));}
    if(this.state==='fall'&&!this.drops.length){this.st=0;if(this.fill>=this.LO&&this.fill<=this.HI){this.state='good';Sfx('ding');this.tell(['Good. Now from *higher*.','Good. Now from the *ladder*.','*Oh.*'][this.round]);}
      else{this.state='bad';this.miss++;Sfx('deny');this.tell(this.fill<this.LO?pick(['Is that a cup of tea or a *rumor*?','Joad will think we are *poor*.']):'Too much. Let go *sooner*. It is still in the air.');}}
    if((this.state==='over'||this.state==='bad')&&this.st>80){if(this.miss>=5){Scenes.pop({win:true,helped:true});return;}this.reset();}
    if(this.state==='good'&&this.st>80){if(++this.round>=3){Scenes.pop({win:true});return;}this.reset();}
  },
  tell(t){this.msg=t;this.msgT=150;},
  draw(){
    const t=UI.t,h=this.H[this.round],cx=250,cy=384,top=cy-h;
    // the inside of a tent, warm, and the queue
    X.fillStyle='#6c2c3c';X.fillRect(0,0,GW,GH);for(let i=-4;i<17;i++){X.fillStyle=i&1?'#8c3c44':'#a04c4c';X.beginPath();X.moveTo(240+(i-6.5)*12,-20);X.lineTo(240+(i-5.5)*12,-20);X.lineTo(240+(i-5.5)*52,GH);X.lineTo(240+(i-6.5)*52,GH);X.fill();}
    X.fillStyle='#6c2c3c';X.beginPath();X.moveTo(0,0);X.lineTo(162,0);X.lineTo(0,220);X.fill();X.beginPath();X.moveTo(GW,0);X.lineTo(318,0);X.lineTo(GW,220);X.fill();
    X.fillStyle='rgba(40,16,40,.3)';X.fillRect(0,0,GW,GH);
    for(let i=0;i<4;i++){const lx=50+i*126,ly=100+Math.sin(i*2)*12+Math.sin(t*.02+i)*3;X.fillStyle='#3a2030';X.fillRect(lx-1,0,2,ly-12);const g=X.createRadialGradient(lx,ly,2,lx,ly,90);g.addColorStop(0,'rgba(255,210,110,.6)');g.addColorStop(1,'rgba(255,180,80,0)');X.fillStyle=g;X.fillRect(lx-90,ly-90,180,180);const c=LAMP[i];X.fillStyle='#5a2838';X.fillRect(lx-11,ly-14,22,28);X.fillStyle=c;X.fillRect(lx-9,ly-12,18,24);X.fillStyle=mixHex(c,'#fffbe0',.6);X.fillRect(lx-5,ly-8,8,16);X.fillStyle='#c89040';X.fillRect(lx-7,ly-17,14,4);X.fillRect(lx-7,ly+13,14,4);}
    const who=(id,x,y,d,k=3)=>{X.save();X.imageSmoothingEnabled=false;X.translate(x,y);X.scale(k,k);Chars.draw(X,id,0,0,d,0,{t});X.restore();},hop=this.state==='good'?Math.abs(Math.sin(this.st*.2))*8:0;
    who('old1',30,cy+4-hop,'right');who('nomad2',74,cy+10-hop*.7,'right');who(CAST.clove.sprite,150,cy+2-hop*.4,'right',3.2);
    // you: on the floor, on the ladder, on the very top of the ladder
    const px=cx+96,py=top+62;
    if(this.round===0){X.fillStyle='#6a4028';X.fillRect(px-20,py+4,6,cy-py);X.fillRect(px+14,py+4,6,cy-py);X.fillRect(px-18,py+44,36,5);X.fillStyle='#a87048';X.fillRect(px-26,py-4,52,9);X.fillStyle='#c88a58';X.fillRect(px-26,py-4,52,3);}
    else{X.fillStyle='#6a4028';for(const a of[-26,20])X.fillRect(px+a,py-18,6,GH);for(let y=py;y<GH;y+=24){X.fillStyle='#a87048';X.fillRect(px-26,y,52,6);X.fillStyle='#6a4028';X.fillRect(px-26,y+6,52,2);}}
    who(G.sprite||'player',px,py+(this.round===2?Math.sin(t*.12)*1.5:0),'left',3.2);X.fillStyle='#e8b080';X.fillRect(cx+66,top+2,px-cx-78,6);X.fillStyle='#d03c34';X.fillRect(px-30,top,16,10);
    // the table
    X.fillStyle='#4a2430';X.fillRect(110,cy+6,262,60);X.fillStyle='#c88a50';X.fillRect(104,cy-2,274,14);X.fillStyle='#e8b070';X.fillRect(104,cy-2,274,4);
    // stream
    X.fillStyle='#c86830';if(this.drops.length){let a=0;for(let i=0;i<this.drops.length;i++){const y=top+this.drops[i];X.fillStyle=i&1?'#e08840':'#c86830';X.fillRect(cx-2+Math.round(Math.sin((y+t*3)*.09)*.8),y-7,4,8);}}
    // the glass
    const gw=50,gh=70,gx=cx-gw/2,gy=cy-gh;X.fillStyle='rgba(255,255,255,.14)';X.fillRect(gx,gy,gw,gh);
    const f=Math.min(1,this.fill)*(gh-6);X.fillStyle='#b85428';X.fillRect(gx+3,cy-3-f,gw-6,f);X.fillStyle='#e08c48';X.fillRect(gx+3,cy-3-f,gw-6,Math.min(f,5));if(f>4&&this.drops.length)for(let i=0;i<5;i++)X.fillRect(gx+6+((i*17+t)%(gw-14)),cy-6-f-((t+i*3)%5),4,3);
    const ly=v=>cy-3-v*(gh-6);X.fillStyle='#60d878';X.globalAlpha=.35+.15*Math.sin(t*.1);X.fillRect(gx+3,ly(this.HI),gw-6,ly(this.LO)-ly(this.HI));X.globalAlpha=1;X.fillStyle='#f8d048';X.fillRect(gx-8,ly(this.HI),8,3);X.fillRect(gx-8,ly(this.LO),8,3);X.fillRect(gx+gw,ly(this.HI),8,3);X.fillRect(gx+gw,ly(this.LO),8,3);
    if(this.miss>0&&this.drops.length){const v=Math.min(1.05,this.fill+this.drops.length/120);X.fillStyle=v>this.HI?'#f06050':v>=this.LO?'#80f090':'#fff';for(let i=0;i<gw;i+=8)X.fillRect(gx+i,ly(v),4,2);}
    X.strokeStyle='#e8f4ff';X.lineWidth=2;X.strokeRect(gx+1,gy,gw-2,gh);X.fillStyle='rgba(255,255,255,.7)';X.fillRect(gx+6,gy+6,3,gh-20);
    // the pot
    if(!this.pot){const p=new Px(46,34);p.ell(24,20,13,10,'#a8b4c4');p.ell(22,16,8,4,'#dce4ec');p.ell(24,28,9,3,'#707c90');p.poly([[13,18],[2,8],[1,12],[12,25]],'#a8b4c4');p.ell(24,10,7,3,'#c8d2de');p.ell(24,6,2,2,'#e8b040');p.line(36,14,42,18,'#8c98a8');p.line(42,18,40,25,'#8c98a8');p.line(40,25,35,26,'#8c98a8');p.line(18,20,30,20,'#e8b040');p.outline('auto');this.pot=p.canvas();}
    X.save();X.translate(cx+6,top-14);X.rotate(-.55*this.tilt);X.imageSmoothingEnabled=false;X.drawImage(this.pot,-4,-30,92,68);X.restore();
    // text
    UI.panel(10,10,218,72,'dark');T(['Cup one','Cup two','Cup three'][this.round],22,34,20,'#f8d048','left','bold');T(['from the stool','from the ladder','from the very top'][this.round],22,54,18,'#fff');for(let i=0;i<3;i++){X.fillStyle=i<this.round||(i===this.round&&this.state==='good')?'#60d878':'#4a5068';X.fillRect(22+i*20,62,14,10);}
    if(this.msgT>0){const m=this.msg.replace(/\*/g,''),w=textW(m,20)+28;UI.panel(12,250,w,34,'paper');T(m,12+w/2,273,20,INK,'center');}
    X.fillStyle='rgba(16,18,30,.85)';X.fillRect(0,GH-26,GW,26);UI.hint(12,GH-13,'a','Hold to pour, let go to stop');UI.hint(360,GH-13,'b','Leave');
  },
});

// ═════════════ the drive ═════════════
Scenes.register('ch07_drive',{
  enter(){this.signs=0;this.camel=0;this.night=0;this.city=0;this.k={n:0,c:0};this.sx=GW+40;this.cx=-120;this.honk=0;this.f=0;this.up=0;this.ut=UI.t;},
  update(){},
  /** One 60th of a second. Runs off the game clock, not off this scene's update, because the road keeps moving while people talk. */
  tick(){this.f++;if(this.honk>0)this.honk--;this.k.n=lerp(this.k.n,this.night,.008);this.k.c=lerp(this.k.c,this.city,.012);if(this.signs)this.sx-=2.4;if(this.camel===1)this.cx=Math.min(450,this.cx+3);else if(this.camel){this.up=Math.min(1,this.up+1/70);this.cx+=this.up<1?-1.1:-.16;}},
  draw(){
    for(let i=clamp(UI.t-this.ut,0,300);i>0;i--)this.tick();this.ut=UI.t;const t=this.f;
    if(!Dialog.active&&(Input.pressed('a')||Input.tap)){Input.tap=null;if(this.honk<=0){Sfx('honk');this.honk=24;}}
    const n=this.k.n;
    // sky in flat bands, sun going down
    const D=['#5a4a90','#8c5a98','#c86c88','#f08868','#f8b060','#fcd880'],N=['#101430','#181c44','#24285c','#343478','#4c4090','#6c4c98'];for(let i=0;i<6;i++){X.fillStyle=mixHex(D[i],N[i],n);X.fillRect(0,i*44,GW,45);for(let x=0;x<GW;x+=8){if((x/8)&1)X.fillRect(x,i*44-3,8,3);}}
    if(n>.1){X.fillStyle='#fff';for(let i=0;i<70;i++){const x=(i*137)%GW,y=(i*71)%190;X.globalAlpha=n*(.4+.6*Math.abs(Math.sin(t*.02+i)));X.fillRect(x,y,2,2);}X.globalAlpha=1;}
    const sy=176+n*130;X.fillStyle=mixHex('#fff0a8','#f8a070',n);X.beginPath();X.arc(330,sy,58,0,7);X.fill();X.fillStyle=mixHex(D[4],N[4],n);for(let i=0;i<5;i++)X.fillRect(260,sy+4+i*11,140,2+i*1.6);
    // the city, small and full of lights
    if(this.k.c>.01){X.save();X.translate(0,(1-this.k.c)*70);for(let i=0;i<26;i++){const w=10+(i*7)%13,h=24+((i*37)%60)*(1-Math.abs(i-15)/18),x=150+i*13;X.fillStyle='#1c1c48';X.fillRect(x,266-h,w,h+10);for(let a=0;a<h-6;a+=6)for(let b=2;b<w-2;b+=4)if((a*3+b*7+i*5)%4>1){X.fillStyle=['#f8d868','#70e0f0','#f880c0'][(a+b+i)%3];X.fillRect(x+b,268-h+a,2,2);}}X.fillStyle='#1c1c48';X.fillRect(338,160,16,120);X.fillStyle='#f4d020';X.fillRect(338,168,16,4);if((t>>5)&1){X.fillStyle='#ff5060';X.fillRect(344,154,4,4);}X.restore();}
    const col=(a,b)=>mixHex(a,b,n);
    // mesas, dunes, road
    const mesa=(sp,y,c,W,H)=>{X.fillStyle=c;const o=(t*sp)%W;for(let i=-1;i<GW/W+1;i++){const x=i*W-o,q=((i+Math.floor(t*sp/W))*53)%40;X.beginPath();X.moveTo(x,y+H);X.lineTo(x+14,y-q+6);X.lineTo(x+W*.42,y-q+6);X.lineTo(x+W*.5,y+H*.5);X.lineTo(x+W,y+H);X.fill();}};
    mesa(.25,232,col('#b86078','#2c2858'),150,60);mesa(.6,254,col('#a04c58','#241f4a'),210,60);
    const dune=(sp,y,a,W,c)=>{X.fillStyle=c;X.beginPath();X.moveTo(0,GH);for(let x=0;x<=GW;x+=8)X.lineTo(x,y+Math.sin((x+t*sp)/W)*a+Math.sin((x+t*sp)/W*2.3)*a*.4);X.lineTo(GW,GH);X.fill();};
    X.fillStyle=col('#c87848','#332a58');X.fillRect(0,262,GW,90);dune(1.3,284,8,70,col('#d88850','#3a3060'));dune(2.2,304,6,50,col('#e8a860','#463a6c'));
    X.fillStyle=col('#7a5868','#2c2848');X.fillRect(0,330,GW,54);X.fillStyle=col('#987080','#3c3660');X.fillRect(0,330,GW,4);X.fillStyle=col('#f8d890','#8078a8');for(let i=-1;i<7;i++)X.fillRect(i*90-(t*4)%90,356,44,4);X.fillStyle=col('#d89858','#3c3260');X.fillRect(0,384,GW,60);for(let i=0;i<14;i++){const x=GW-((t*5+i*97)%(GW+60));X.fillStyle=col('#f0b870','#544878');X.fillRect(x,394+(i*13)%34,14,3);}
    // the rhyme
    if(this.signs){const L=[['THE CHIRP OF BUGS','KEEPS YOU AWAKE?'],['JUST SIGN RIGHT HERE',''],["FOR GOODNESS' SAKE.",''],['SWATCO','A QUIETER TOMORROW']];L.forEach((q,i)=>{const x=this.sx+i*380;if(x<-190||x>GW+10)return;X.fillStyle=col('#6a4030','#1c1834');X.fillRect(x+30,96,6,238);X.fillRect(x+130,96,6,238);X.fillStyle='#2c2430';X.fillRect(x-3,51,172,50);X.fillStyle=i===3?'#f4d020':'#f6ecd4';X.fillRect(x,54,166,44);if(q[1]){T(q[0],x+83,73,18,INK,'center','bold');T(q[1],x+83,91,16,INK,'center');}else T(q[0],x+83,82,18,INK,'center','bold');});}
    // the truck, and the whole ship behind it
    const pic=(id,o,f)=>{const d=OBJ[id],z=typeof d.size==='function'?d.size(o):d.size,p=new Px(z[0],z[1]);d.art(p,o,0,f);return p.canvas();},im=this.im||(this.im=pic('truck_felix',{dir:'right'},0));
    const sf=Math.floor(t/12)%8,ship=(this.ship||(this.ship=[]))[sf]||(this.ship[sf]=pic('ch07_load',{},sf)),K=1.5,W=im.width*K,H=im.height*K,jolt=this.honk>0?Math.abs(Math.sin(this.honk*.4))*7:0;
    const bx=Math.round(306+Math.sin(t*.006)*22),by=370-H+(Math.floor(t/5)%2)*1.5-jolt,tx=bx-ship.width*K+14,ty=378-ship.height*K+(Math.floor(t/7+1)%2)*1.5-jolt*.6;X.imageSmoothingEnabled=false;
    // Steinbeck: past us on the near side, then small, on the last dune, going down on his knees
    const camel=()=>{const u=this.up,k=2.4-u*1.2;X.save();X.translate(this.cx+40,404-u*134-(1-u)*Math.abs(Math.sin(t*.25))*10);X.scale(k,k);if(u<1)Chars.draw(X,'camel',0,0,'right',[1,0,2,0][(t>>2)%4],{t});else{this.kn=Math.min(7,(this.kn||0)+.12);X.globalAlpha=clamp(1-n*1.1,0,1);X.beginPath();X.rect(-30,-50,60,50);X.clip();Chars.draw(X,'camel',0,Math.round(this.kn),'left',0,{t});}X.restore();};if(this.camel&&this.up>=.5)camel();
    X.fillStyle='rgba(20,10,40,.3)';X.fillRect(tx+20,366,bx+W-tx-30,8);X.drawImage(ship,tx,ty,ship.width*K,ship.height*K);X.drawImage(im,bx,by,W,H);
    // dusk settles on them too
    if(n>.05){const dark=(c,k)=>(this.dk||(this.dk={}))[k]||(this.dk[k]=(()=>{const q=makeCanvas(c.width,c.height),g=q.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#1c1850';g.fillRect(0,0,c.width,c.height);return q;})());X.globalAlpha=n*.5;X.drawImage(dark(ship,'s'+sf),tx,ty,ship.width*K,ship.height*K);X.globalAlpha=n*.3;X.drawImage(dark(im,'t'),bx,by,W,H);X.globalAlpha=1;}
    if(this.camel&&this.up<.5)camel();
    if(n>.2){const g=X.createLinearGradient(bx+W,0,GW,0);g.addColorStop(0,`rgba(255,240,170,${.5*n})`);g.addColorStop(1,'rgba(255,240,170,0)');X.fillStyle=g;X.beginPath();X.moveTo(bx+W-4,by+H*.62);X.lineTo(GW,336);X.lineTo(GW,384);X.lineTo(bx+W-4,by+H*.78);X.fill();}
    for(let i=0;i<5;i++){const a=(t*3+i*16)%80;X.globalAlpha=(1-a/80)*.5;X.fillStyle=col('#f8d8a0','#6a6090');X.beginPath();X.arc(tx+40-a,366-a*.12,5+a*.14,0,7);X.fill();}X.globalAlpha=1;
  },
});

// everybody above who has a face in the cast list gets it on the map too
for(const id of['wreckage','wreckcabin','joadsrest','teatent','abeltent','oomtent','dunetent','joadtent','whitenight','antlionpit'])for(const n of MAPS[id].npcs)if(!n.sprite&&!n.bugSprite&&CAST[n.id])n.sprite=CAST[n.id].sprite;

// ═════════════ the truck ═════════════
async function driveOff(s){
  await s.say('felix',['All twelve! Even the *core!* Can I hold it? I should not hold it. Can I?']);
  if(await s.yes('felix',"My workshop's in *Mushi City*. Two hundred and twelve miles. Ready to go?","Let's go",'Not yet'));else{await s.say('felix',"Take your time! I'll sit here and look at the *core*.");return;}
  s.music(null);await s.fadeOut(20);const p=World.player;s.place('player',40,49,'left');s.spawn({id:'j3',sprite:'joad',name:'CAMEL MAN JOAD',x:38,y:49,dir:'right'});s.spawn({id:'r3',sprite:'rax',name:'WANDERER RAX',x:34,y:49,dir:'right'});s.spawn({id:'z3',sprite:'zara',name:'DUNE SCOUT ZARA',x:35,y:50,dir:'right'});s.hide('joad');s.place('felix',45,48,'left');
  s.companion(null);s.spawn({id:'st3',sprite:'camel',name:'STEINBECK',x:42,y:50,dir:'left'});await s.fadeIn(20);s.music('night');
  if(!flag('c7_bye')){
    await s.say('rax',["I'm keeping the wet floor sign. It's *finders keepers*.","...All right. I'm *borrowing* it."]);
    await s.say('zara',"Come back when it flies. I want to see Rax's *face* when he realizes he could have sold it.");
    s.face('player','j3');await s.wait(30);await s.say('joad','Gets cold where you are going.');await s.gear('jacket','poncho',true);await s.wait(20);
    await s.say('joad','...');await s.wait(40);await s.say('joad',"Kettle's on. Whenever.");s.face('player','st3');await s.wait(30);
    await s.read('Steinbeck checks the knot on your splint. He undoes it. Your arm is *fine*.');await s.wait(20);await s.read('He keeps the bow.');setFlag('c7_bye');
  }
  await s.fadeOut(40);
  await theDrive(s);
  setFlag('c7_done');setFlag('noTravel',false);s.despawn('j3');s.despawn('r3');s.despawn('z3');s.despawn('st3');World.refresh();
  if(QUESTS.c8&&MAPS.mushicity){await s.warp('mushicity','truck',undefined,'down','fade');if(G.quest!=='c8')await s.quest('c8');}
  else{Fx.to(0,10);if(QUESTS.c8)await s.quest('c8');}
}
/** The long road: the picture moves by itself, the script just talks over it. */
async function theDrive(s){
  const done=Scenes.push('ch07_drive',{});const D=Scenes.top;await s.fadeIn(50);s.music('desert');await s.wait(120);
  await s.say('felix',["I packed sandwiches! I packed them *eleven years ago*.",'...I packed *new* ones.']);await s.wait(60);
  s.toast(`Press ${Input.label('a')} to honk`,{life:160});await s.wait(130);
  D.signs=1;await s.wait(Test.fast?2:760);
  await s.say('felix',["Those signs. They went up last year. All the way to the city.","I used to get *moths* on this windshield."]);await s.wait(80);
  D.camel=1;await s.wait(110);await s.say('felix',['Is that...',"Is that camel *passing* us? I'm doing *fifty!*"]);await s.wait(130);
  D.camel=2;await s.wait(110);await s.read(['At the top of the last dune, *Steinbeck* stops. He watches you go.','Then, very slowly, he *kneels*.']);await s.wait(60);
  D.night=1;await s.wait(200);
  const c=await s.choose('felix','Can I ask you something? What were you all delivering?',['A package. To the wrong planet.',"I don't know yet.",'Can I have a sandwich?']);
  if(c===0)await s.say('felix',["...Ha! They cross the whole *sky*, and it still goes to the wrong house!","*Sorry.* That's the best thing I have ever heard."]);
  if(c===1)await s.say('felix',"Good. *Good*. I'd hate for it to be over.");if(c===2)await s.say('felix','Egg or older egg?');
  D.city=1;await s.wait(240);await s.say('felix','There she is.');await s.wait(40);await s.read('*MUSHI CITY.* Eight million lights.');await s.wait(60);
  await s.say('felix',["Funny. Nine at night, and you can't hear a single *cricket*."]);await s.wait(110);
  await s.fadeOut(50);while(Scenes.top!==D&&Scenes.has('ch07_drive'))Scenes.pop();if(Scenes.top===D)Scenes.pop({win:true});await done;
}
})();
