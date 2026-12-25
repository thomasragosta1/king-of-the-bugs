'use strict';
// ── props that only exist here ──────────────────────────────
/** Stone steps: sits in a gap in a one-tile cliff. */
defObj('ch01_steps',{w:3,h:1,flat:true,solid:false,oy:3,size:[56,30],art(p){const s=ramp('#c8bca4'),g=ramp('#8ab860'),W=ramp('#a89a86');
  for(let i=0;i<5;i++){const y=1+i*5.2|0;p.rect(4,y,48,6,s[3]);p.rect(4,y,48,1,s[4]);p.rect(4,y+4,48,2,s[1]);for(let x=4;x<52;x++)if(hash2(x>>2,i,4)<.2)p.set(x,y+2,s[2]);p.line(8+i*9%40,y,8+i*9%40,y+3,s[2]);}
  for(const x of[0,50]){p.grect(x,0,6,28,W);p.rect(x,0,6,2,W[4]);for(let y=5;y<27;y+=6)p.rect(x,y,6,1,W[0]);p.ball(x+3,1,3,2,g);}p.outline();}});
/** A stalk-high tile of ripe barley. You wade through it. */
defObj('ch01_barley',{w:1,h:1,solid:false,variants:6,size:[20,25],art(p,o,s){const y=ramp('#e8bc50'),d=ramp('#b08838'),r=seeded(s*31+5);
  p.ell(10,22,8,2,'#6f5a2455');
  for(let i=0;i<11;i++){const x=1.5+i*1.7+r()*.8,h=12+r()*6,l=(r()-.5)*4,b=23-(i%3);p.line(x,b,x+l,b-h,i%3===0?d[2]:y[2]);const tx=x+l,ty=b-h;p.rect(tx,ty-3,1,4,y[4]);p.rect(tx+1,ty-2,1,4,y[3]);p.set(tx-1,ty-1,y[3]);p.set(tx-(l<0?1:-1),ty-5,y[4]);}
}});
/** THE BOARD. o.n is the number on it. */
defObj('ch01_days',{w:2,h:1,label:'Read',size:[46,42],art(p,o){const w=ramp('#a8703c'),b=ramp('#f4ecd4');
  p.rect(8,20,4,20,w[2]);p.rect(8,20,1,20,w[4]);p.rect(34,20,4,20,w[2]);p.rect(37,20,1,20,w[0]);p.rect(2,4,42,24,w[2]);p.rect(2,4,42,1,w[4]);p.rect(2,27,42,1,w[0]);p.rect(4,6,38,20,b[3]);p.rect(4,6,38,1,b[4]);p.rect(4,25,38,1,b[1]);
  p.poly([[0,5],[23,0],[46,5]],w[1]);p.line(0,5,23,0,w[3]);
  const D={0:'757777757'},F=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001001010010','111101111101111','111101111001111'];
  const n=String(o.n===undefined?3652:o.n),k=2,W=n.length*8-2;[...n].forEach((c,i)=>{[...F[+c]].forEach((v,j)=>{if(v==='1')p.rect(23-W/2+i*8+(j%3)*k,10+(j/3|0)*k,k,k,o.n===0?'#d8483c':'#3a4468');});});
  for(let x=9;x<38;x+=3)p.rect(x,22,2,1,'#9a8c70');if(o.n===0){p.line(9,9,12,12,'#d8483c');p.line(37,9,34,12,'#d8483c');}p.outline();}});
/** Two tins and ten years of string, from your window to Jesse's. */
defObj('ch01_string',{w:3,h:1,solid:false,size:[74,34],art(p){const t=ramp('#c8ccd8');p.curve(8,9,37,29,66,9,'#e8dcc0');p.curve(8,10,37,30,66,10,'#a8936c');
  for(const x of[3,64]){p.grect(x,4,8,10,t,{horiz:true});p.rect(x,4,8,1,t[4]);p.rect(x,8,8,3,x<9?'#d8483c':'#4878c8');p.rect(x,13,8,1,t[1]);}
  p.rect(36,18,4,5,'#f0b0c0');p.rect(37,17,2,1,'#fff');p.outline();}});
/** SHHH TOURS. The engine is off. The engine has been off since they turned into the village. */
defObj('ch01_coach',{w:5,h:2,label:'Look',size:[98,66],art(p){const b=ramp('#58a8c8'),c=ramp('#f4ead0'),g=ramp('#a8d8e8'),k='#30323e';
  p.ell(49,60,46,4,'#10285050');
  for(const[x,w,h,q]of[[20,14,8,'#c87848'],[35,10,11,'#7a5a98'],[46,16,7,'#d8a848'],[63,9,9,'#c85858']]){p.grect(x,14-h,w,h,ramp(q));p.rect(x+w/2-2,13-h,4,1,'#30323e');p.rect(x,14-h+(h>>1),w,1,ramp(q)[1]);}
  p.rect(14,13,64,2,'#8a90a0');
  p.poly([[4,20],[8,15],[86,15],[93,22],[95,38],[95,55],[3,55],[3,24]],c[2]);p.rect(6,15,80,2,c[4]);p.poly([[3,37],[95,37],[95,55],[3,55]],b[2]);p.rect(3,37,92,1,b[4]);p.rect(3,40,92,1,c[4]);p.rect(3,53,92,2,b[0]);
  for(let i=0;i<5;i++){const x=8+i*13;p.rect(x,20,11,13,g[1]);p.rect(x+1,21,9,11,g[3]);p.line(x+2,29,x+7,22,g[4]);p.line(x+3,30,x+8,23,g[4]);if(i%2===0){p.ell(x+5,28,2.4,2.6,'#e8b890');p.rect(x+3,30,5,2,['#d86058','#58a068','#6878c8'][i/2]);p.rect(x+3,25,5,1,'#604030');}}
  p.rect(74,20,9,32,g[1]);p.rect(75,21,3,30,g[3]);p.rect(79,21,3,30,g[2]);p.poly([[86,20],[90,20],[93,33],[86,33]],g[3]);p.line(87,31,90,22,g[4]);
  p.rect(20,43,42,7,c[3]);for(const[i,l]of[...'SHHH'].entries())p.sprite(24+i*9,44,l==='S'?['###','#..','###','..#','###']:['#.#','#.#','###','#.#','#.#'],{'#':'#d8483c'});
  for(const x of[18,78]){p.ell(x,56,7,6.5,k);p.ell(x,56,3.4,3.2,'#b8bcc8');p.set(x-1,55,'#fff');}p.rect(93,44,3,4,'#f8e068');p.outline();}});
/** Hopscotch, five years faded and re-chalked every morning. */
defObj('ch01_chalk',{w:2,h:4,flat:true,solid:false,size:[34,66],art(p){const c='#ffffffd0',q=(x,y)=>{p.rect(x,y,13,1,c);p.rect(x,y+12,13,1,c);p.rect(x,y,1,13,c);p.rect(x+12,y,1,13,c);};
  q(10,51);q(3,38);q(17,38);q(10,25);q(3,12);q(17,12);p.ring(16,6,8,5,c);for(const[x,y]of[[15,56],[8,43],[23,43],[15,30],[8,17],[23,17]])p.rect(x,y,2,4,['#f8c0d8d0','#c0e8f8d0'][(x+y)%2]);p.sprite(13,4,['#.#.#','.....','#...#','.###.'],{'#':c});}});
/** Four kinds of vegetable that nobody has ever tidied. */
defObj('ch01_veg',{w:1,h:1,variants:4,size:[18,20],art(p,o,s){const L=ramp('#5fae48'),v=(o.v===undefined?s:o.v)%4;p.ell(9,17,7,2,'#5a402880');
  if(v===0){p.ball(9,13,6,5,ramp('#e88838'));for(const x of[6,9,12])p.curve(x,9,x+(x-9)*.6,13,x,17,'#b85c20');p.rect(8,6,2,3,L[1]);p.set(10,6,L[2]);}
  else if(v===1){p.ball(9,13,6,5,ramp('#88c860'));p.ball(9,11,4,3.4,ramp('#b0e080'));p.curve(4,12,7,16,9,17,L[1]);p.curve(14,12,11,16,9,17,L[1]);}
  else if(v===2){for(const x of[4,9,14]){p.rect(x-1,14,3,3,'#f08038');p.line(x,13,x-2,7,L[3]);p.line(x,13,x+2,6,L[2]);p.line(x,13,x,5,L[4]);}}
  else{for(const x of[4,9,14]){p.line(x,17,x,6,L[1]);p.ball(x-1,10,1.6,1.6,ramp('#d84838'));p.ball(x+1,13,1.6,1.6,ramp('#e85848'));p.line(x,8,x+2,6,L[3]);}}
  p.outline();}});
/** A garden gnome with his fishing rod in the grass. Remember him. */
defObj('ch01_gnome',{w:1,h:1,label:'Look',size:[24,28],art(p){p.ell(11,25,6,2,'#10285050');p.grect(7,14,9,10,ramp('#4878c0'));p.rect(7,19,9,2,'#6a4428');p.rect(11,19,2,2,'#f8d048');p.rect(7,23,4,3,'#5a3c28');p.rect(12,23,4,3,'#5a3c28');
  p.ball(11.5,12,4,3.6,ramp('#f0b890'));p.poly([[7,13],[16,13],[14,18],[11,21],[9,18]],'#f4f4f8');p.rect(9,11,1,1,'#30303c');p.rect(13,11,1,1,'#30303c');p.poly([[6,10],[11,0],[17,10]],ramp('#d8483c')[2]);p.line(8,8,11,1,ramp('#d8483c')[4]);p.line(17,18,22,5,'#a87848');p.line(22,5,22,16,'#e8e8f0');p.outline();}});
/** One small shoe, on its way underground. */
defObj('ch01_shoe',{w:1,h:1,label:'Look',size:[22,16],art(p){const r=ramp('#d85048');p.ell(11,13,9,2,'#6a4c30');p.poly([[4,13],[4,5],[9,4],[11,8],[18,10],[19,13]],r[2]);p.rect(4,4,5,2,r[4]);p.line(11,8,17,10,r[4]);p.rect(4,12,16,2,'#f4f0e8');p.rect(10,7,3,1,'#fff');p.rect(12,9,3,1,'#fff');for(const x of[2,6,15,19])p.line(x,14,x-1,10,'#5a9c48');p.outline();}});
/** An ant hole, with somebody taking notes. */
defObj('ch01_ants',{w:1,h:1,label:'Look',frames:2,fps:2,size:[20,16],art(p,o,s,f){p.ball(10,11,8,4,ramp('#b88858'));p.ell(10,9,3,1.6,'#3a2418');const a='#3a2020',x=f?1:0;p.rect(14+x,5,2,2,a);p.rect(16+x,6,2,2,a);p.set(13+x,4,a);p.rect(12+x,7,2,2,'#f8f8f0');for(const[u,v]of[[2,12],[5,14],[16,14]])p.rect(u+x,v,2,1,a);}});
/** Headquarters. */
defObj('ch01_hq',{w:3,h:2,label:'Look',size:[60,48],art(p){const w=ramp('#8a5c38'),c=ramp('#c85850'),L=ramp('#6ab04c');p.ell(30,43,27,4,'#10285050');
  p.poly([[6,43],[30,8],[54,43]],w[0]);for(const[a,b]of[[4,28],[10,29],[16,31],[56,32],[50,31],[44,30]])p.limb([[a,44],[b,6]],2,1.4,w);
  p.poly([[8,40],[26,10],[34,10],[40,24],[27,40]],c[2]);p.clip();for(let i=0;i<7;i++){p.line(6+i*6,42,22+i*6,8,c[3],2);p.line(4,16+i*5,48,14+i*5,'#f4d8a8');}p.unclip();
  p.poly([[34,43],[38,24],[46,43]],'#2a1c20');p.ball(28,8,9,4,L);p.ball(36,7,6,3.4,L);p.rect(44,28,13,8,w[3]);p.rect(44,28,13,1,w[4]);p.sprite(46,30,['#.#.##.','###.#.#','#.#.###','#.#..##'],{'#':'#fff'});p.outline();}});
/** WHAT BEATS WHAT, in six colours of chalk. Hangs on the wall for ever. */
defObj('ch01_chart',{w:5,h:1,label:'Read',size:[86,34],art(p){const w=ramp('#b88450'),b=ramp('#3c6858');p.rect(1,1,84,30,w[2]);p.rect(1,1,84,1,w[4]);p.rect(1,30,84,1,w[0]);p.rect(3,3,80,25,b[2]);for(let i=0;i<60;i++)p.set(4+hash2(i,1)*78,4+hash2(i,2)*23,b[3]);
  const K=['BEETLE','AQUATIC','FLYING','BEETLE','MOLD','COSMIC'],T=['BEETLE','FLYING','COSMIC','VENOM','MOLD','AQUATIC'];T.forEach((t,i)=>{const x=12+i*12.4,y=i%2?20:10;p.ell(x,y,4,4,TYPES[t].col);p.ring(x,y,4,4,'#ffffffb0');if(i<5){const v=i%2?10:20;p.line(x+4,y+(v>y?3:-3),x+8,v+(v>y?-3:3),'#f8f8f0');p.set(x+8,v+(v>y?-5:5),'#f8f8f0');p.set(x+6,v+(v>y?-3:3),'#f8f8f0');}});
  p.rect(3,28,80,2,w[3]);p.rect(20,27,6,1,'#fff');p.rect(30,27,5,1,'#f8d048');p.rect(60,27,7,2,'#a85848');p.outline();}});
/** One loaf-coloured bun with a dent in it, on a doorstep. */
defObj('ch01_bun',{w:1,h:1,solid:false,size:[18,14],art(p){p.ell(9,11,8,2.4,'#f4f4f8');p.ball(9,7.5,6,4.4,ramp('#e0a050'));p.ell(9,5,3.4,1.3,'#fff4d8');p.outline();}});
// ── Mosswick Village ────────────────────────────────────────
defMap('mosswick',{
  name:'MOSSWICK VILLAGE',theme:'meadow',music:()=>flag('metPip')?'mosswick':null,bg:'meadow',weather:'pollen clouds',fastTravel:[28,25],start:[14,10],
  gates:{dept:[14,9],north:[28,1],west:[2,21],green:[28,25],museum:[48,19],jesse:[56,19],shop:[5,20],pip:[20,16],school:[35,10],bakery:[10,20]},
  legend:{w:{t:'grass',obj:'ch01_barley'}},
  rows:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTT~~~TTTTTTTTTTTTTTTTT',
    'TTTTTTTTT...........TTTTTTT===..TT..T..T..~~~TTTTTTTTTTTTTTTTT',
    'TTTTTTTTT...........TTTTTT.===.T..T...T...~~~.TTTTTTTTTTTTTTTT',
    'TTTTTTT.................T..===..T...T....~~~~.TTTTTTTTTTTTTTTT',
    'TTTTTTT.................^.T===..........T~~~~.TTTTTTTTTTTTTTTT',
    'TTTTT...................^..===.T.........~~~~.TTTTTTTTTTTTTTTT',
    'TTTTT...................^..===.........T.~~~~.............TTTT',
    'TTTTT...................^T.===..........T~~~.T...........TTTTT',
    'TTTTT........===........^..===..........~~~...T...........TTTT',
    'TTTTT....============...^..===....======~~~...............TTTT',
    'TTTTT....***.===.***....^T.===....===...~~~...............TTTT',
    'TTTT^^^^^^^^^===^^^^^^^^^..==========...~~~...............TTTT',
    'TTTTTT.......===..........T==========...~~~.........==....TTTT',
    'TTTTTT.......===.......T.T.===....===...~~~~........==.....TTT',
    'TTTTTT.......===.........=======..===....~~~T.......==......TT',
    'TTTT.........======================...T..~~~........==.....TTT',
    'TTT..........===....=================..T.~~~T.......==......TT',
    'TT...........===...======.......======T..~~~........==.....TTT',
    'TT...........===..=====...........=====..~~~...===..==.===.TTT',
    '=====================....*....*.....====bbbbb==============.TT',
    '====================.....*....*......===bbbbb==============TTT',
    '====================.................===bbbbb==============TTT',
    'TT...............===.................===.~~~..***.......==..TT',
    'TTT...............=T=...............===..~~~............==.TTT',
    'TTT...............T====...*****...=====..~~~............==.TTT',
    'TTTT...............======.......=====T...~~~......***...==TTTT',
    'TTTT................===T=============.T..~~~......***...==TTTT',
    'TTTT..................==T==========......~~~~~~~........==TTTT',
    'TTTT.....................=======......T~~~~~~~~~~~......==TTTT',
    'TTTT..========================......T.~~~~~~~~~~~~~~~~~.==TTTT',
    'TTTT..========================...T....~~~~~~~~~~~~~T~~~===TTTT',
    'TTT........................===.T......~~~~~~~~~~~~~~~~~===TTTT',
    'TT...wwwwwwwwwwwwwwwwww....===........~~~~~~~~~~~~~~~~~==.TTTT',
    'TTT.wwwwww.......wwwwwww...=======bbbbbbb~~~~~~~~~~~~~~==.TTTT',
    'TTT.wwwwww.......wwwwwww...=======bbbbbbb~~~~~~~~~~~~~~~..TTTT',
    'TTT.wwwwww.......wwwwwww...............~~~~~~~~~~~~~~~~....TTT',
    'TTT.wwwwww.......wwwwwww...............~~~~~~~~~~~~~~~......TT',
    'TT..wwwwww.......wwwwwww..T.......T.....~~~~~~~~~~~~........TT',
    'TT..wwwwww.......wwwwwww.......T........~~~~~~~~~~~...T....TTT',
    'TT..wwwwww.......wwwwwww......T..T..T....~~~~~~~~..T...TTTTTTT',
    'TTT..wwwwwwwwwwwwwwwwww..T..T.........T..T..T.......T.TTTTTTTT',
    'TT...T..T....T.TT.TT..TT...TTTT.......T..T...T...TTT...TTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  objects:[
    // the Department on its terrace
    ['hospital_dept',10,5,{door:{to:'dept',at:'door',dir:'up'}}],['ch01_steps',13,12,{}],
    ['bench',19,9,{label:'Sit',talk:benchView}],['lamp',12,11,{}],['lamp',16,11,{}],['wheelchair',9,9,{text:'Yours. It has a cushion embroidered with *"DO NOT WAKE"*.'}],['flowerbed',7,8,{}],['flowerbed',20,7,{}],['planter',7,11,{}],['planter',21,11,{}],
    ['ch01_days',17,13,{n:3652,if:'!metPip',text:'*NIGHTS SINCE THE SLEEPER STIRRED: 3652.* Please keep your voice in your pocket.'}],['ch01_days',17,13,{n:0,if:'metPip',text:['*NIGHTS SINCE THE SLEEPER STIRRED: 0.*','Somebody has drawn a very small party hat on the nought.']}],
    // High Street
    ['shop_general',3,17,{door:{to:'shop_moss',at:'door',dir:'up'}}],['shop_bakery',8,17,{door:{to:'ch01_bakery',at:'door',dir:'up'}}],['house_small',18,13,{roof:'#e0a038',door:{to:'piphouse',at:'door',dir:'up'}}],
    ['barrel',2,19,{}],['bike',11,23,{text:'The bakery bike. The bell has been wrapped in a sock.'}],['lamp',17,19,{}],['banner_bunting',12,21,{}],['noticeboard',16,18,{text:()=>null,talk:noticeboard}],
    // the green
    ['bandstand',21,19,{text:'The Mosswick Silver Band. Ten years of Tuesday rehearsals, every one of them in mime.'}],['bigtree',32,20,{text:'The Green Oak. Someone has tied a tiny scarf round every branch that used to creak.'}],
    ['statue_kid',27,21,{label:'Rub nose',talk:rubNose}],['bench',24,24,{}],['bench',31,24,{}],['lamp',20,24,{}],['lamp',36,24,{}],['lamp',26,17,{}],['lamp',30,17,{}],
    ['signpost',31,15,{left:true,right:true,up:true,text:['*NORTH* Mossy Woods','*EAST* The Museum','*WEST* The Hive (road closed)','*SOUTH* Pond. Do not feed it.']}],
    // school
    ['school',32,7,{door:{to:'school',at:'door',dir:'up',need:'metPip',no:'Through the window, a whole class is holding its breath.'}}],['ch01_chalk',37,11,{}],...[31,32,33].map(x=>['ch01_veg',x,11,{}]),['ch01_veg',31,10,{v:2}],['picketfence',30,10,{v:1}],
    // your house, and next door
    ['museum',45,15,{door:{to:'museum',at:'door',dir:'up',need:'metPip',who:'pip',no:"WAIT! You can't go in yet, you haven't met ME yet!"}}],['house',54,16,{roof:'#5878c8',door:{to:'jessehouse',at:'door',dir:'up'}}],['ch01_string',52,17,{z:40}],
    ['mailbox',46,19,{text:"Your old mailbox. There's a slot for donations in it now."}],['mailbox',58,19,{text:'JESSE. It\'s stuffed with ten years of letters. All of them are addressed to *you*.'}],
    ['ch01_coach',47,24,{text:['*SHHH TOURS.* The engine is off. It has been off since the top of the hill. They pushed it.','Three passengers are still aboard. They paid for the *scenic* seats.']}],['bus_stop',53,24,{text:'*COACHES: SUNDAYS.* Under it: *AND TUESDAYS. AND, FINE, THURSDAYS.*'}],
    ['ch01_hq',47,9,{talk:hqTalk}],['stump',51,10,{}],['log',53,9,{text:'Three kids could sit on this, if one of them was very small and sat on the end.'}],
    // south: windmill, garden, Agnes
    ['windmill',6,27,{text:'It turns with a sock on every sail. Not one creak in ten years.'}],['cottage_thatch',17,27,{text:'AGNES: "I\'m *out here*, love!"'}],
    ['scarecrow',12,26,{text:"It's wearing your old school jumper."}],...[10,11,12,13,14].flatMap(x=>[['ch01_veg',x,27,{v:x%4}],['ch01_veg',x,25,{v:(x+2)%4}]]),
    ['haystack',4,31,{}],['well',22,24,{label:'Look',talk:wellTalk}],
    ['cropcircle',10,34,{fill:false}],
    // the pond
    ['gazebo',56,34,{text:'A sign: *"Built by the village, for the view. The view is of a pond."*'}],['rowboat',38,36,{}],['reeds',40,31,{}],['reeds',38,38,{}],['cattail',52,37,{}],['lilypad',44,33,{}],['lilyflower',46,36,{}],['lilypad',49,31,{}],['bench',35,33,{}],
    // things a passing ant would write down
    ['ch01_ants',33,26,{talk:antTalk}],['ch01_gnome',36,31,{text:'A garden gnome, fishing in the grass. He has the look of a man who has *seen* things. From above.'}],['ch01_shoe',30,31,{text:'One small shoe, half swallowed by the lawn. Size: seven and a half. Age: about ten years.'}],
    ['pickup',2,38,{item:{id:'berry',n:2,flag:'it_m1'},if:'!it_m1'}],['pickup',57,12,{item:{id:'honey',n:1,flag:'it_m2'},if:'!it_m2'}],['pickup',13,37,{item:{id:'shinyrock',n:1,flag:'it_m3'},if:'!it_m3'}],['pickup',22,3,{item:{id:'leafwrap',n:1,flag:'it_m4'},if:'!it_m4'}],
    ['sign',3,19,{if:'!c5_open',text:['*ROAD CLOSED*','No honey, no humming, no idea why.','- The Beekeepers']}],['fence',1,20,{v:true,if:'!c5_open'}],['fence',1,21,{v:true,if:'!c5_open'}],['fence',1,22,{v:true,if:'!c5_open'}],
  ],
  npcs:[],
  exits:[
    {x:27,y:0,w:3,h:1,to:'mossywoods',at:'south',dir:'up',fixed:true,need:'hasNet',who:'pip',no:'STOP! You can\'t go in the WOODS without a NET! What if you see a BUG?'},
    {x:0,y:20,w:1,h:3,to:'hivemeadow',at:'east',dir:'left',need:'c5_open',no:'The road to the Hive is closed. Behind the fence, not one single thing is buzzing.'},
  ],
  triggers:[],
});
async function benchView(s){}async function rubNose(s){}async function hqTalk(s){}async function wellTalk(s){}async function antTalk(s){}async function noticeboard(s){}
