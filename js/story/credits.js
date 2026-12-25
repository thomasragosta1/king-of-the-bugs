'use strict';
// ─────────────────────────────────────────────────────────────
// credits.js — scene 'credits', in two versions.
//   Scenes.push('credits',{fake:true}) → {broke:true}
//     Ch 13. A grey, tidy THE END. A very small king walks along the bottom of
//     it, and when somebody presses A (or taps him) he rolls through the word END.
//     He gets round to it by himself if nobody does.
//   Scenes.push('credits') → {}
//     The real ones: every bug you caught walks home past every place you went.
//     A held = faster. B held = skip, once they have been seen to the end.
// The places (Views) are drawn with the same terrain colours, props and people
// as the game itself, 240×216 art pixels shown ×2.
// ─────────────────────────────────────────────────────────────
(()=>{
  const PW=GW/2,PH=GH/2,BASE=146,PAN=270,STRIP=PW+PAN; // BASE: where the ground starts · PAN: how far a view scrolls, art pixels
  const FAR=480,FARH=130;

  // ── the places ──
  // sky: colours top→down · far: [silhouette,back colour,front colour] · props/cast: [id,x,dy,options|emote] with feet at BASE+8+dy
  // cards: the two credits shown there, as [label,NAME,label,NAME]; {me} is the player
  // x runs 0…STRIP and the camera moves left, so high numbers are seen first. Anything whose art is missing is left out.
  const VIEWS=[
    {theme:'meadow',sky:['#4aa4ec','#94d4f8','#e4f8ff'],far:['hills','#a4d8a8','#78c080'],clouds:.9,wx:'pollen',
      props:[['hospital_dept',420],['tree',325],['flowerbed',300,8],['museum',240],['sunflower',165,4],['tulip',152,8],['house',88],['tree',18],['tulip',30,8]],
      cast:[['nurse',352,4],['doctor',334,6],['pip',282,10,'!'],['pettibone',186,6],['old1',140,8],['old2',124,6,'note']],
      cards:[[null,'KING OF THE BUGS','The end. The real one.'],['Nurse','FERN','Everything else','ALSO FERN']]},
    {theme:'forest',sky:['#1c5648','#4c9c5c','#c4e890'],far:['pines','#3c8c58','#246848'],wx:'rays leaves',
      props:[['bigtree',470],['pine',425,-2],['log_cabin',345],['pine',285],['campfire',245,12],['bigtree',165],['log_mossy',105,6],['mushroom_s',70,8],['bigtree',20]],
      cast:[['margo',268,6,'note'],['tomi',222,8],['bug:cicada',125,-6,'zzz'],['bug:stag',62,10]],
      cards:[['Shouting with boots','MARGO','Shouting without boots','PIP'],['Longest nap','OLD SEVENTEEN','Second-longest nap','{me}']]},
    {theme:'pond',sky:['#74bcd4','#c4ecec','#fcf4dc'],far:['hills','#a4d4cc','#74b4a8'],water:1,clouds:.6,wx:'mist',
      props:[['stilt_shop',440],['reeds',375,12],['cattail',384,13],['palace_sal',285],['lilypad',205,2],['lilyflower',186,4],['rowboat',170,6],['stilt_house',90],['reeds',28,12],['cattail',18,13]],
      cast:[['clyde',398,14],['barb',414,14,'heart'],['sal',222,14,'!'],['bug:waterbug',352,14],['bug:dragonfly',146,-24]],
      cards:[['Boats','CLYDE','Giant Water Bugs','BARB'],['Royalty, self-appointed','POND KING SAL','Royalty, other','FIVE MORE. IT GOT SILLY.']]},
    {theme:'spore',sky:['#241c50','#64489c','#e098c8'],far:['shrooms','#5c4890','#443474'],stars:.5,wx:'spores',
      props:[['shroom_house',440],['shroom_lamp',375,4],['shroom_inn',290],['shroom_lamp',208,4],['mushroom_telephone',175],['pigsty',95],['glowshroom',30,6]],
      cast:[['iris',192,8,'heart'],['pig',128,10,'note'],['spore1',362,8],['spore2',220,10],['bug:springtail',52,12]],
      cards:[['Truffle consultant','THE TRUFFLE PIG'],['Holding your hand','IRIS']]},
    {theme:'sky',sky:['#5c94ff','#c8b8ff','#ffd8ec'],far:['puffs','#e4d8ff','#fff4ff'],clouds:1.3,wx:'petals',
      props:[['string_lights',450,-34],['bandstand',400],['bigflower',340,6],['tulip',318,8],['tree',250],['bigflower',205,8],['flowerbed',150,8],['tree',90],['bigflower',40,8]],
      cast:[['bug:cicada',420,-8,'note'],['bug:tentcat',384,-8,'note'],['bug:elephant',402,-9,'note'],['bug:monarch',280,-20],['bug:luna',120,-26]],
      cards:[['Drums','ELEPHANT BEETLE','Bass, once unrolled','TENT CATERPILLAR'],['Humming','EVERYBODY']]},
    {theme:'honey',sky:['#f09c28','#ffcc60','#fff4c4'],far:['hills','#f0b850','#d89428'],wx:'pollen',
      props:[['beekeeper_house',420],['hive_skep',340,2],['honey_stall',275],['beehive_tree',195],['hive_box',140,4],['hive_box',118,4],['hive_box',96,4],['sunflower',40,6],['sunflower',24,8]],
      cast:[['nora',376,8,'...'],['august',360,8,'!'],['bug:queenbee',235,8,'heart'],['bug:honeybee',220,-10],['bug:honeybee',250,-14],['bug:honeybee',128,-16],['bug:honeybee',300,-20]],
      cards:[["Finishing each other's",'NORA','sentences','AUGUST'],['Queen, dear','THE QUEEN BEE']]},
    {theme:'ship',sky:['#04040c','#0c1030','#28285c'],far:['deck','#34405c','#50608c'],stars:1,planet:[70,62,40],wx:'stars',
      props:[['pipes',455,-2],['crate_stack',420],['crate_stack',404,4],['pipes',300,-2],['crate_stack',130],['pipes',60,-2]],
      cast:[['alien_cmd',345,6],['alien_nav',262,8,'?'],['alien_eng',215,6,'anger'],['bug:tardigrade',165,8]],
      cards:[['Navigation','NAV','Finding NAV','ENG'],['The blue thing','DO NOT TOUCH IT']]},
    {theme:'desert',sky:['#e05c40','#f8a458','#ffe4a4'],far:['dunes','#f0a868','#d8804c'],sun:[150,84,22,'#fff4c8'],wx:'dust',
      props:[['cactus',485,4],['palm',440],['truck_felix',345,4],['bones',280,10],['palm',205],['cactus_flower',180,8],['campfire',110,12],['palm',30],['cactus',60,4]],
      cast:[['felix',385,8,'!'],['joad',145,8,'...'],['camel',128,8],['rax',90,10],['zara',74,8],['bug:scorpion',300,12],['bug:antlion',235,12]],
      cards:[['Physics, and crying about physics','DR. FELIX OKAFOR'],['Camel','STEINBECK',"Camel's assistant",'JOAD']]},
    {theme:'neon',sky:['#0c0824','#34186c','#b03c94'],far:['city','#28144c','#1c1038'],stars:.4,wx:'neonrain',
      props:[['noodle_bar',450],['vending',392,2],['tower_a',320],['neon_sign',255,2],['taxi',215,12],['arcade_hall',120],['street_lamp_city',188,6],['street_lamp_city',52,6],['vending',20,2]],
      cast:[['deet',410,10,'?'],['nella',376,10,'anger'],['elrey',290,10,'star'],['nav_taxi',238,12],['cmd_post',170,10],['punk',74,10,'note'],['bug:cockroach',30,12]],
      cards:[['Getting it wrong','DEET',"Saying it was DEET's fault",'NELLA'],['Third person','EL REY HÉRCULES']]},
    {theme:'city',sky:['#7ca4e4','#f4bcc4','#fff0cc'],far:['city','#d8b4c4','#b890ac'],clouds:.8,wx:'petals',
      props:[['swatco_tower',420],['tree_city',320],['planter_city',290,6],['bench_city',240,8],['tree_city',195],['statue_beetle',120,4],['tree_city',50],['planter_city',20,6]],
      cast:[['guard',345,8],['winks',240,7,'zzz'],['bug:monarch',222,-14],['bug:luna',262,-18],['bug:monarch',250,-34],['bookish',90,10]],
      cards:[['Finally asleep','CORDELIA WINKS','Please','KEEP IT DOWN'],['No bugs were harmed.','ONE WAS TICKLED']]},
    {theme:'micro',sky:['#388c3c','#98d860','#f4fcbc'],far:['blades','#6cb850','#3c8c40'],wx:'motes',
      props:[['garden_gnome',430],['grassblade_giant',370,-2],['clover_giant',345,-2],['lost_shoe',265],['grassblade_giant',195,-2],['dandelion_giant',165,-2],['bottlecap',115,6],['clover_giant',50,-2],['grassblade_giant',18,-2]],
      cast:[['bug:leafcutter',385,12],['bug:leafcutter',366,12],['bug:leafcutter',347,12],['bug:antqueen',208,10,'heart'],['bug:armyant',188,12],['bug:scarab',82,12]],
      cards:[['Rolling, fully licensed','THE DUNG BEETLE','Crowd of eleven million','WE'],['Technically a crustacean','KING','Technically','NOBODY MINDS']]},
    {theme:'root',sky:['#080618','#181040','#2c4470'],far:['roots','#241c48','#302860'],wx:'motes fireflies',
      props:[['mushroom_giant',440],['crystal',385,6],['glowshroom',350,8],['stalagmite',320],['mushroom_giant',235],['glowshroom',180,8],['crystal',150,6],['stalagmite',110],['glowshroom',70,8],['mushroom_giant',20]],
      cast:[['mother',290,6,'heart'],['player_kid',205,10],['jesse_kid',190,10,'heart'],['bug:pillbug',197,13],['bug:millipede',130,12],['bug:glowworm',90,12]],
      cards:[['Letting go','MOTHER'],['Best friend','JESSE','Ten years of potato peel','ALSO JESSE']]},
    {theme:'moon',sky:['#020208','#080a1c','#141838'],far:['craters','#5c6078','#787c94'],stars:1,planet:[96,54,26],wx:'stars',
      props:[['crater',455,10],['crate_stack',380],['crate_stack',364,4],['crate_stack',396,4],['boulder',300],['crater',215,12],['rock',160,6],['crate_stack',90],['boulder',30]],
      cast:[['doc',340,8],['auditor',278,8,'...'],['clerk',410,8],['alien_eng',130,8,'heart'],['bug:tardigrade',245,8],['bug:tardigrade',185,10],['bug:tardigrade',60,10]],
      cards:[['Sunglasses','DR. MARSHALL','Coffee, incorrectly','DR. MARSHALL'],['Regretting the inconvenience','THE AUDITOR']]},
    {theme:'meadow',sky:['#34286c','#d45c84','#ffb464','#ffeaa8'],far:['hills','#c47c78','#8c5c74'],sun:[96,116,18,'#fff8d8'],tint:'#ffb890',wx:'fireflies',
      props:[['house_small',455],['tree',400],['sunflower',375,4],['fence',350,2],['fence',334,2],['fence',318,2],['bigtree',210],['flowerbed',150,10],['tulip',50,8]],
      cast:[['margo',432,8],['iris',414,10],['sal',385,8],['nora',362,10],['august',346,10],['felix',322,10],['joad',300,8],['winks',282,10,'heart'],['doc',262,8],['pip',246,12,'!'],['nurse',184,8],['jesse',132,8,'heart'],['player',112,8]],
      cards:[['stats'],['And thank you,','{me}','You got up. That was the hard part.']]},
  ];
  const SUNSET=VIEWS.length-1;

  const art=(key,w,h,fn)=>Arcade.art('credits_'+key,w,h,fn);
  /** Run fn as if we were standing on a map with this theme: props recolour themselves by World.map.theme. */
  function onMap(theme,fn){const m=World.map;World.map={theme};try{return fn();}finally{World.map=m;}}
  const wave=(x,s)=>Math.sin(x*Math.PI/FAR*4+s)*.5+Math.sin(x*Math.PI/FAR*10+s*2)*.3+Math.sin(x*Math.PI/FAR*18+s*3)*.2; // −1…1, seamless every FAR

  const skyArt=k=>art('sky'+k,PW,BASE+4,p=>{const c=VIEWS[k].sky,n=(c.length-1)*6,step=[];for(let i=0;i<=n;i++)step.push(mixHex(c[Math.min(c.length-2,Math.floor(i/6))],c[Math.min(c.length-1,Math.floor(i/6)+1)],(i%6)/6));step[n]=c[c.length-1];
    for(let y=0;y<p.h;y++){const v=y/(p.h-1)*n,i=Math.floor(v);for(let x=0;x<PW;x++)p.set(x,y,step[Math.min(n,i+(v-i>BAYER[((y&3)<<2)|(x&3)]?1:0))]);}});
  const planetArt=r=>art('earth'+r,r*2+2,r*2+2,p=>{p.ball(r,r,r,r,'#3a80d8');p.clip();for(const[x,y,a,b]of[[.6,.5,.34,.26],[.9,.8,.2,.34],[1.4,.62,.3,.2],[1.5,1.2,.36,.3],[.5,1.35,.26,.16]])p.ell(x*r,y*r,a*r,b*r,'#58b060');for(const[x,y,a]of[[.8,.34,.4],[1.3,.94,.46],[.6,1.1,.36],[1.1,1.6,.4]])p.ell(x*r,y*r,a*r,r*.06,'#e8f8ff');
    for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++)if(Math.hypot(x-r*.72,y-r*.66)>r*1.06)p.set(x,y,'#0408208c');p.unclip();});
  const cloudArt=i=>art('cloud'+i,72,30,p=>{const q=[[20,20,14,8],[36,15,16,11],[52,20,14,8],[36,22,28,6]];for(const[x,y,a,b]of q)p.ell(x+i*2-2,y+2,a,b,'#c8dcf0');for(const[x,y,a,b]of q)p.ell(x+i*2-2,y,a-1,b-1,'#ffffff');});
  /** Far-away shapes, FAR wide and seamless, standing on BASE */
  const farArt=k=>art('far'+k,FAR,FARH,p=>{const[kind,back,front]=VIEWS[k].far,wrap2=(x,fn)=>{fn(x);fn(x-FAR);};
    const land=(c,a,b,s,lit)=>{for(let x=0;x<FAR;x++){const y0=Math.round(FARH-a-wave(x,s)*b);for(let y=y0;y<FARH;y++)p.set(x,y,y<y0+2&&lit?mixHex(c,'#ffffff',lit):c);}};
    if(kind==='hills'){land(back,46,14,1,.2);land(front,22,10,4,.2);for(let i=0;i<40;i++){const x=Math.floor(hash2(i,k,5)*FAR),y=FARH-22-wave(x,4)*10,r=3+hash2(k,i,6)*4;wrap2(x,u=>{p.ell(u,y,r,r,mixHex(front,'#102030',.16));p.ell(u-1,y-1,r-2,r-2,mixHex(front,'#ffffff',.08));});}}
    else if(kind==='pines'){for(const[c,n,h,s]of[[back,34,96,1],[front,26,66,2]])for(let i=0;i<n;i++){const x=(i+hash2(i,s,3)*.7)*FAR/n,H0=h*(.7+hash2(s,i,4)*.5);wrap2(x,u=>{for(let j=0;j<4;j++){const a=Math.floor(FARH-H0+j*H0*.2),b=FARH-H0+(j+1.7)*H0*.22;for(let y=a;y<b;y++){const w=(7+j*3.4)*(y-a)/(b-a);p.rect(Math.round(u-w),y,Math.round(w*2)+1,1,c);}}p.rect(Math.round(u)-1,FARH-H0*.2,3,H0*.2+1,c);});}}
    else if(kind==='shrooms'){for(const[c,n,h,s]of[[back,13,84,1],[front,11,54,2]])for(let i=0;i<n;i++){const x=(i+hash2(i,s,3)*.6)*FAR/n,H0=h*(.55+hash2(s,i,4)*.6),r=H0*.36;wrap2(x,u=>{p.poly([[u-r*.18,FARH-H0],[u+r*.18,FARH-H0],[u+r*.3,FARH],[u-r*.3,FARH]],mixHex(c,'#ffffff',.08));for(let y=0;y<r*.8;y++){const w=Math.sqrt(1-(1-y/(r*.8))**2)*r;p.rect(Math.round(u-w),Math.round(FARH-H0-r*.4+y),Math.round(w*2),1,c);}
        for(let j=0;j<4;j++)p.ell(u-r*.6+j*r*.4,FARH-H0-r*.02+(j%2)*3,1.4,1,mixHex(c,'#f0c0ff',.5));});}}
    else if(kind==='puffs'){for(const[c,n,h,s]of[[back,16,70,1],[front,18,34,2]])for(let i=0;i<n;i++){const x=(i+hash2(i,s,3)*.7)*FAR/n,r=14+hash2(s,i,4)*18;wrap2(x,u=>{p.ell(u,FARH-h*.4-hash2(i,s,9)*h*.5,r,r*.8,c);p.rect(Math.round(u-r),FARH-Math.round(h*.4),Math.round(r*2),Math.round(h*.4)+1,c);});}}
    else if(kind==='deck'){for(let x=0;x<FAR;x++)for(let y=0;y<FARH;y++){const u=x%120,frame=u<8,top=y<8,low=y>FARH-34;if(frame||top||low)p.set(x,y,(frame&&(u<1||u>6))||(low&&y===FARH-33)||(top&&y===7)?front:back);}
      for(let i=0;i<4;i++)for(let j=0;j<6;j++)p.rect(i*120+20+j*16,FARH-20,6,3,['#60f0b0','#f8d048','#60c8f8'][(i+j*2)%3]);}
    else if(kind==='dunes'){for(const[c,a,b,s]of[[back,40,16,1],[front,18,12,3]])for(let x=0;x<FAR;x++){const y0=Math.round(FARH-a-Math.abs(wave(x,s))*b*1.6),down=Math.abs(wave(x+1,s))<Math.abs(wave(x,s));for(let y=y0;y<FARH;y++)p.set(x,y,down&&y<y0+14-((x*7)%5)?mixHex(c,'#803020',.18):c);}}
    else if(kind==='city'){for(const[c,n,h,s]of[[back,20,112,1],[front,17,70,2]])for(let i=0;i<n;i++){const x=Math.floor(i*FAR/n),w=Math.floor(FAR/n-2+hash2(i,s,3)*9),H0=Math.floor(h*(.45+hash2(s,i,4)*.55));wrap2(x,u=>{p.rect(u,FARH-H0,w,H0,c);if(hash2(i,s,7)>.6)p.rect(u+(w>>1),FARH-H0-9,1,9,c);
        for(let a=2;a<w-2;a+=4)for(let b=4;b<H0-3;b+=6){const z=hash2(i*31+a,b+s*7,2);if(z>.62)p.rect(u+a,FARH-H0+b,2,3,k===SUNSET?c:mixHex(c,z>.9?'#ff70d0':z>.82?'#70e8ff':'#ffe890',VIEWS[k].theme==='neon'?.75:.4));}});}}
    else if(kind==='blades'){for(const[c,n,h,s]of[[back,46,120,1],[front,34,84,2]])for(let i=0;i<n;i++){const x=(i+hash2(i,s,3))*FAR/n,H0=h*(.6+hash2(s,i,4)*.4),lean=(hash2(i,s,8)-.5)*50;wrap2(x,u=>{for(let y=0;y<H0;y++){const t=y/H0,w=5*(1-t*t);p.rect(Math.round(u+lean*t*t-w),Math.round(FARH-y),Math.max(1,Math.round(w*2)),1,c);}});}}
    else if(kind==='roots'){for(const[c,n,s]of[[back,20,1],[front,12,2]])for(let i=0;i<n;i++){const x=(i+hash2(i,s,3)*.7)*FAR/n,l=50+hash2(s,i,4)*80,w=4+hash2(i,s,5)*6;wrap2(x,u=>{for(let y=0;y<l;y++){const t=y/l;p.ell(u+Math.sin(y*.07+i)*9,y,Math.max(.6,w*(1-t)),1,c);}p.ell(u+Math.sin(l*.07+i)*9,l+2,1.6,1.6,'#80ffe0');});}land(back,14,6,2,.15);}
    else{land(back,30,9,2,.22);land(front,14,6,5,.25);for(let i=0;i<14;i++){const x=hash2(i,2,3)*FAR,y=FARH-4-hash2(2,i,4)*14,r=5+hash2(i,i,5)*8;wrap2(x,u=>{p.ell(u,y,r,r*.35,mixHex(front,'#000000',.25));p.ell(u,y+1,r-1,r*.3,mixHex(front,'#ffffff',.1));});}}}); // craters
  /** The ground they all walk on: grass, a road for the parade, grass */
  const ROAD=[172,206];
  const groundArt=k=>art('ground'+k,STRIP,PH-BASE,p=>{const v=VIEWS[k],th=THEMES[v.theme],g=ramp(th.ground[1]),r=ramp(v.theme==='neon'?th.road:th.path),w=ramp(th.water),soft=v.theme!=='ship'&&v.theme!=='neon'&&v.theme!=='city',rt=v.theme==='ship'?TEX.plate:v.theme==='neon'?TEX.road:v.theme==='city'?TEX.pave:TEX.dirt;
    for(let x=0;x<STRIP;x++){const j=soft?(vnoise(x/7,3,k)-.5)*7:0,j2=soft?(vnoise(x/9,9,k)-.5)*6:0;for(let y=0;y<p.h;y++){const Y=y+BASE;let c;
      if(v.water&&Y<166+j*.6){const n=vnoise(x/13,y/2.4,7);c=Y>164+j*.6?'#e8fcff':n>.68?w[3]:n<.25?w[1]:w[2];}
      else if(Y>ROAD[0]+j&&Y<ROAD[1]+j2){c=rt(x,Y,r);if(Y<ROAD[0]+j+1.5)c=mix32(c,r[0],.5);else if(Y>ROAD[1]+j2-1.5)c=r[3];}
      else{c=TEX[th.ground[0]](x,Y,g);if(y<2)c=g[3];}
      p.set(x,y,c);}}
    if(th.scatter)for(let i=0;i<46*th.scatter;i++){const x=Math.floor(hash2(i,k,41)*STRIP),y=hash2(k,i,42)<.35?Math.floor(56+hash2(i,i,k)*12)+4:Math.floor(10+hash2(i,k,43)*12);if(v.water&&y<24)continue;const c=th.flower[i%th.flower.length];if(i%3)p.rect(x,y,2,2,c);else{p.set(x,y-2,g[1]);p.set(x+1,y-3,g[3]);p.set(x+2,y-2,g[1]);p.rect(x,y-1,3,1,g[1]);}}});

  /** Paint view k onto g (240×216), camera at 0…1 of its pan. hop: how excited the audience is. */
  function drawView(g,k,at,t,hop=1){const v=VIEWS[k],cam=Math.round((1-at)*PAN);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.imageSmoothingEnabled=false;
    g.drawImage(skyArt(k),0,0);
    if(v.stars){g.fillStyle='#fff';for(let i=0;i<70*v.stars;i++){g.globalAlpha=.35+.45*Math.sin(t*.04+i*2.1)**2;g.fillRect(hash2(i,k,71)*PW|0,hash2(k,i,72)*120|0,1,1);}g.globalAlpha=1;}
    if(v.sun){const[x,y,r,c]=v.sun;g.fillStyle=c;for(const[q,a]of[[2.6,.1],[1.9,.14],[1.4,.22],[1,1]]){g.globalAlpha=a;g.beginPath();g.arc(x,y,r*q+Math.sin(t*.03)*(a<1?1.5:0),0,7);g.fill();}g.globalAlpha=1;}
    if(v.planet){const[x,y,r]=v.planet;g.drawImage(planetArt(r),Math.round(x+at*12),y-r);}
    if(v.clouds)for(let i=0;i<5;i++){const x=((i*83+hash2(i,k,9)*50+t*.06*(1+i*.2)-cam*.12)%(PW+90)+PW+90)%(PW+90)-76;g.globalAlpha=Math.min(1,v.clouds)*.9;g.drawImage(cloudArt(i%3),Math.round(x),Math.round(8+hash2(k,i,4)*62));}g.globalAlpha=1;
    const fx=-Math.round(cam*.35)%FAR;g.drawImage(farArt(k),fx,BASE-FARH+2);g.drawImage(farArt(k),fx+FAR,BASE-FARH+2);
    g.drawImage(groundArt(k),-cam,BASE);
    onMap(v.theme,()=>{const list=[];
      for(const[id,x,dy=0]of v.props){const d=OBJ[id];if(!d||!d.art||x-cam<-110||x-cam>PW+110)continue;list.push([dy,()=>{const im=objArt(d,propOf(d,id,x),t);g.drawImage(im,Math.round(x-cam-im.width/2+(d.ox||0)),Math.round(BASE+8+dy-im.height+(d.oy||0)));}]);}
      v.cast.forEach(([id,x,dy,emote],i)=>{const u=x-cam;if(u<-24||u>PW+24)return;const bug=id.startsWith('bug:');if(!bug&&!Chars.has(id))return;
        list.push([dy+.5,()=>{const c=(t+i*37)%150,up=emote!=='zzz'&&c<32?Math.abs(Math.sin(c/16*Math.PI))*5*hop:0,air=bug&&dy<-9,y=BASE+8+dy-(air?Math.sin(t*.06+i)*4:up);
          if(!air){g.globalAlpha=.22;g.fillStyle='#101428';g.beginPath();g.ellipse(u,BASE+8+dy,6,2,0,0,7);g.fill();g.globalAlpha=1;}
          if(bug)g.drawImage(BugArt.mini(id.slice(4),'left',Math.floor((t+i*9)/(air?4:14))%2),Math.round(u-8),Math.round(y-15));else Chars.draw(g,id,Math.round(u),Math.round(y),'down',0,{t});
          if(emote&&(t+i*61)%260<130)drawBubble(g,u+1,y-(bug?21:27),emote,t);}]);});
      list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());});
    if(v.tint){g.globalCompositeOperation='multiply';g.fillStyle=v.tint;g.fillRect(0,0,PW,PH);g.globalCompositeOperation='source-over';}}
  /** objArt wants a placed object; one per prop is enough */
  const placed=new Map(),propOf=(d,id,x)=>{const key=id+x;let o=placed.get(key);if(!o)placed.set(key,o={def:d,o:{},seed:x%97,w:d.w,h:d.h});return o;};
  /** Everything view k needs painting, as a list of small jobs */
  const viewJobs=k=>[()=>skyArt(k),()=>farArt(k),()=>groundArt(k),...VIEWS[k].props.filter(([id])=>OBJ[id]&&OBJ[id].art).map(([id,x])=>()=>onMap(VIEWS[k].theme,()=>objArt(OBJ[id],propOf(OBJ[id],id,x),0)))];
  const mainSky=makeCanvas(PW,PH),nextSky=makeCanvas(PW,PH),mg=mainSky.getContext('2d'),ng=nextSky.getContext('2d');

  /** King, curled up: striped plates round a dark middle. a = how far he has rolled, in radians. */
  const ballArt=a=>{const n=(((Math.round(a/(Math.PI*2)*12))%12)+12)%12;return art('ball'+n,18,18,p=>{const r=ramp('#5078c0'),spin=n/12*Math.PI*2;
    for(let y=0;y<18;y++)for(let x=0;x<18;x++){const dx=x-8.5,dy=y-8.5,d=Math.hypot(dx,dy);if(d>7.6)continue;const seg=((Math.atan2(dy,dx)-spin)/(Math.PI*2)*7+14)%1,lit=clamp((-dx*.5-dy*.7)/7.6*.5+.55,0,.99);p.set(x,y,d<1.6?r[0]:seg<.14?'#f8c838':seg<.24?r[0]:r[Math.floor(lit*r.length)]);}
    p.outline('#141a34');});};

  // ─────────────────────────── the fake ending ───────────────────────────
  const GREY={paper:'#d3d6db',low:'#bcc0c8',line:'#aeb3bc',ink:'#62666f',pale:'#8b9099'};
  const BLAND=[['Directed by','A PERSON'],['Written by','ANOTHER PERSON'],['Weather','FINE'],['Grass','SHORT'],['Music','NOT REQUIRED'],['Bugs','WHAT IS A BUG?'],['Flowers','REMOVED FOR TIDINESS'],['Best friend','NOT APPLICABLE'],['Chocolate','UNDER REVIEW'],['Dreams','NONE REPORTED'],['Catering','WATER, ROOM TEMPERATURE'],['Any questions?','NO'],['Form 1-A','PAGE 2 OF 2'],['A production of','A QUIETER TOMORROW']];
  const POLITE=['There is nothing to press.','Please remain comfortable.','Everything is fine.','This is the end. It says so.','You may close your eyes.'];
  const END=[['E',168],['N',240],['D',312]],FLOOR=412,KING_IN=460,KING_ACTS=1680; // frames: when he wanders in, when he stops waiting
  const HIT=[62,122,176],SHATTER=212,WHITE=296,GONE=344; // frames after somebody presses A
  const bez=(a,b,c,t)=>[0,1].map(i=>(1-t)*(1-t)*a[i]+2*(1-t)*t*b[i]+t*t*c[i]);

  const Fake={
    enter(){Object.assign(this,{f:0,act:0,kx:-30,dir:1,note:null,notes:0,jolt:[0,0,0],cracks:[],sparks:[],shards:null});this.jobs=viewJobs(0);for(let i=0;i<12;i++)this.jobs.push(()=>ballArt(i/12*Math.PI*2));this.jobs.push(()=>drawView(mg,0,.5,0));if(Fx.cover>0)Fx.to(0,40,Fx.coverC);Music('quiet');},
    update(){this.f++;
      if(Test.fast){if(this.f>3)this.finish();return;}
      if(this.f>70&&this.f%6===0&&this.jobs.length)this.jobs.shift()(); // the world behind the page, one piece at a time, long before it is needed
      if(this.note&&++this.note.t>150)this.note=null;
      if(this.act){this.act++;this.perform(this.act);return;}
      const seen=this.f>KING_IN&&this.kx>14;if(this.f>KING_IN)this.wander();
      const tapKing=Input.tap&&seen&&Input.tap.y>300,press=Input.pressed('a')||tapKing;
      if((seen&&press)||this.f>KING_ACTS){this.act=1;this.note=null;Sfx('roll');Music(null);}
      else if(press||Input.tap||Input.pressed('b')||Input.pressed('start')){if(!this.note||this.note.t>30){this.note={s:POLITE[this.notes++%POLITE.length],t:0};Sfx('tick',{v:.4});}}
    },
    /** He strolls, stops, looks at you, strolls on. Turns round at the far side so he is never gone for long. */
    wander(){const c=(this.f-KING_IN)%260;this.still=c>170;if(!this.still)this.kx+=.62*this.dir;if(this.kx>430)this.dir=-1;if(this.kx<50&&this.dir<0)this.dir=1;if(this.f%40===0&&!this.still)Sfx('step',{v:.3});},
    /** Where he is, f frames into the act: along the floor, up into the D, down and across into the E, up and over onto the N. */
    path(f){const k=(a,b)=>clamp((f-a)/(b-a),0,1);
      if(f<20)return[this.kx,FLOOR-14];
      if(f<46)return[lerp(this.kx,440,ease.in(k(20,46))),FLOOR-14];
      if(f<HIT[0])return bez([440,FLOOR-14],[486,250],[352,146],k(46,HIT[0]));
      if(f<100)return bez([352,146],[320,430],[44,FLOOR-14],k(HIT[0],100));
      if(f<HIT[1])return bez([44,FLOOR-14],[-8,240],[128,146],k(100,HIT[1]));
      if(f<HIT[2])return bez([128,146],[176,-190],[240,112],k(HIT[1],HIT[2]));
      if(f<SHATTER)return[240,112];
      return[240,lerp(112,356,ease.in(k(SHATTER,SHATTER+26)))-Math.abs(Math.sin(k(SHATTER+26,SHATTER+44)*Math.PI))*24];},
    perform(f){const h=HIT.indexOf(f);
      if(h>=0){const[x,y]=this.path(f);this.jolt[[2,0,1][h]]=1;Fx.shake(4+h*3,16+h*6);Sfx('slam',{r:1.2-h*.15});Sfx('glass',{r:.6,v:.6});this.crackAt(x+[-12,12,0][h],y+[0,0,26][h],h);for(let i=0;i<14+h*10;i++)this.sparks.push(spark(x,y,1.5+h));}
      this.jolt=this.jolt.map(j=>j&&Math.min(40,j+1));
      if(f>HIT[0]&&f<SHATTER&&f%(f>HIT[2]?1:4)===0){const c=pick(this.cracks),q=pick(c.pts);if(f-c.t0>10)this.sparks.push(spark(q[0],q[1],.9));}
      for(const s of this.sparks){s.t++;s.x+=s.vx;s.y+=s.vy;s.vy-=.012;}this.sparks=this.sparks.filter(s=>s.t<s.n);
      if(f===SHATTER){this.snap=true;Sfx('glass');Sfx('bloom');Music('credits');Fx.flash('#fff',10);}
      if(f===SHATTER+4)Fx.shake(9,24); // only once the picture for the shards has been taken
      if(this.shards)for(const s of this.shards){s.vy+=.2;s.x+=s.vx;s.y+=s.vy;s.a+=s.va;s.flip+=s.vf;}
      if(f===SHATTER+46)Sfx('pop');
      if(f>=GONE)this.finish();},
    finish(){if(this.done)return;this.done=true;if(!Test.fast){Fx.cover=1;Fx.to(0,40,'#fff');}Scenes.pop({broke:true});},
    /** Jagged lines out from a point: short at first, right across the screen on the last hit */
    crackAt(x,y,h){const n=[6,7,13][h],len=[84,96,420][h],spin=rnd(0,1);
      const grow=(px,py,ang,L,w,t0,fork)=>{const pts=[[px,py]];let left=L;while(left>0){const s=rnd(12,30);ang+=rnd(-.55,.55);px+=Math.cos(ang)*s;py+=Math.sin(ang)*s;left-=s;pts.push([px,py]);if(fork&&pts.length>2&&Math.random()<.34)grow(px,py,ang+pick([-1,1])*rnd(.5,1),L*.32,w*.55,t0+pts.length*2,false);}this.cracks.push({pts,w,t0});};
      for(let i=0;i<n;i++)grow(x,y,(i+spin+rnd(-.2,.2))/n*Math.PI*2,len*rnd(.7,1.15),[4,4.5,6][h],this.act,true);},

    draw(){const f=this.act;
      if(this.shards||this.snap){drawView(mg,0,.5,this.f);if(this.snap){this.drawPage();this.breakUp();this.snap=false;}X.drawImage(mainSky,-16,-14,GW+32,GH+28);X.drawImage(mainSky,0,0,GW,GH);this.drawKing();for(const s of this.shards)drawShard(s);this.drawSparks();}
      else{this.drawPage();if(this.cracks.length){drawView(mg,0,.5,this.f);this.drawCracks();}this.drawSparks();this.drawKing();}
      if(f>WHITE){X.globalAlpha=clamp((f-WHITE)/(GONE-WHITE-6),0,1);X.fillStyle='#fff';X.fillRect(0,0,GW,GH);X.globalAlpha=1;}
    },
    /** The grey page itself, without him */
    drawPage(){const g=X.createLinearGradient(0,0,0,GH);g.addColorStop(0,GREY.paper);g.addColorStop(1,GREY.low);X.fillStyle=g;X.fillRect(-20,-20,GW+40,GH+40);X.fillStyle=GREY.line;for(const[x,y,w,h]of[[14,14,452,2],[14,14,2,404],[464,14,2,404],[14,416,452,2]])X.fillRect(x,y,w,h);
      const a=clamp((this.f-20)/60,0,1);X.globalAlpha=a;H('THE',GW/2+4,76,20,GREY.pale,'center');X.fillStyle=GREY.line;X.fillRect(120,68,64,2);X.fillRect(296,68,64,2);
      END.forEach(([c,x],i)=>{const j=this.jolt[i],k=j?1-Math.pow(1-Math.min(1,j/12),2):0;X.save();X.translate(x,144+k*[8,14,5][i]);X.rotate(k*[-.13,.04,.16][i]);H(c,4,36,72,GREY.ink,'center');X.restore();});
      X.save();X.beginPath();X.rect(20,200,440,180);X.clip();const top=this.f*.5+20,H0=74;for(let i=0;i<60;i++){const y=250+i*H0-top;if(y<206||y>344)continue;const[l,n]=BLAND[i%BLAND.length];X.globalAlpha=a*clamp(Math.min(y-206,344-y)/30,0,1);T(l,GW/2,y,20,GREY.pale,'center');T(n,GW/2,y+26,26,GREY.ink,'center');}X.restore();
      if(this.note){const t=this.note.t;X.globalAlpha=clamp(Math.min(t/14,(150-t)/20),0,1);T(this.note.s,GW/2,390,20,GREY.ink,'center');}X.globalAlpha=1;},
    drawCracks(){const f=this.act,quads=[];for(const c of this.cracks){const n=(c.pts.length-1)*clamp((f-c.t0)/16,0,1),L=[],R=[];if(n<=0)continue;for(let i=0;i<=Math.ceil(n);i++){const p=c.pts[i],q=c.pts[Math.max(0,i-1)],k=i>n?1-(i-n):1,x=lerp(q[0],p[0],k),y=lerp(q[1],p[1],k),o=c.pts[Math.min(c.pts.length-1,i+1)],a=Math.atan2(o[1]-q[1],o[0]-q[0]),w=c.w*(1-i/c.pts.length)*(f>HIT[2]?1+(f-HIT[2])/60:1)+.6;L.push([x+Math.sin(a)*w,y-Math.cos(a)*w]);R.unshift([x-Math.sin(a)*w,y+Math.cos(a)*w]);}quads.push([...L,...R]);}
      const trace=()=>{X.beginPath();for(const q of quads)q.forEach(([x,y],i)=>i?X.lineTo(x,y):X.moveTo(x,y));};
      for(const[h,c]of[[0,'255,150,90'],[1,'90,200,255'],[2,'255,225,110']])if(f>HIT[h]){const[x,y]=[[340,146],[140,146],[240,138]][h],r=(60+h*70)*clamp((f-HIT[h])/20,0,1);X.fillStyle=`rgb(${c})`;X.globalAlpha=.15;for(let q=5;q;q--)disc(x,y,r*q/5+Math.sin(f*.2+q)*2);X.globalAlpha=1;}
      X.lineWidth=3;X.strokeStyle='#ffffff';trace();X.stroke();X.save();trace();X.clip();X.drawImage(mainSky,0,0,GW,GH);X.restore();},
    drawSparks(){for(const s of this.sparks){X.globalAlpha=clamp((1-s.t/s.n)*2,0,1);X.fillStyle=s.c;X.fillRect(Math.round(s.x/2)*2,Math.round(s.y/2)*2,s.s,s.s);}X.globalAlpha=1;},
    drawKing(){if(this.f<KING_IN)return;const f=this.act,x=this.kx,back=f>SHATTER+44;X.save();X.scale(2,2);
      if(!f||f<12||back){const px=back?240:x,y=back?356+14:FLOOR,k=f&&!back?1-f/40:1,fr=this.still||f?0:Math.floor(this.f/9)%2;X.globalAlpha=.25;X.fillStyle='#202430';X.beginPath();X.ellipse(px/2,y/2,7,2,0,0,7);X.fill();X.globalAlpha=1;X.drawImage(BugArt.mini('king',back||this.dir<0?'left':'right',fr),Math.round(px/2-8),Math.round(y/2-15*k),16,Math.round(16*k));
        if((!f&&x>14)||back)drawBubble(X,Math.round(px/2)+1,Math.round(y/2-21+Math.sin(this.f*.12)*1.5),back?'heart':'!',this.f);}
      else{const[px,py]=this.path(f),r=f<20?0:(f-20)*.42,wob=f<20?Math.sin(f*1.4)*1.5:0,smear=f>24&&f<SHATTER&&f!==HIT[2];if(smear)for(let i=3;i>0;i--){const[qx,qy]=this.path(f-i*2);X.globalAlpha=.16*(4-i);X.drawImage(ballArt(r-i*.4),Math.round(qx/2-9),Math.round(qy/2-9));}X.globalAlpha=1;X.drawImage(ballArt(f>HIT[2]&&f<SHATTER?0:r),Math.round(px/2-9+wob),Math.round(py/2-9));}
      X.restore();},
    /** Cut a picture of the cracked page into pieces, one small canvas each */
    breakUp(){this.drawCracks();const k=Math.min(2,SCREEN.width/GW),pic=makeCanvas(GW*k,GH*k);pic.getContext('2d').drawImage(SCREEN,0,0,GW*k,GH*k);
      const NX=7,NY=6,pt=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)pt.push([i/NX*GW+(i%NX?rnd(-22,22):0),j/NY*GH+(j%NY?rnd(-22,22):0)]);this.shards=[];
      for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,q=[pt[a],pt[a+1],pt[a+NX+2],pt[a+NX+1]];for(const tri of(i+j)%2?[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]:[[q[0],q[1],q[3]],[q[1],q[2],q[3]]]){
        const xs=tri.map(p=>p[0]),ys=tri.map(p=>p[1]),x0=Math.floor(Math.min(...xs)),y0=Math.floor(Math.min(...ys)),w=Math.ceil(Math.max(...xs))-x0,h=Math.ceil(Math.max(...ys))-y0,c=makeCanvas(w*k,h*k),g=c.getContext('2d');
        g.scale(k,k);g.translate(-x0,-y0);g.beginPath();tri.forEach(([x,y],n)=>n?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.save();g.clip();g.drawImage(pic,0,0,GW,GH);g.restore();g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=1.5;g.stroke();
        const x=x0+w/2,y=y0+h/2,d=Math.hypot(x-240,y-138)||1,v=3.4*Math.max(.25,1-d/420);this.shards.push({im:c,w,h,x,y,vx:(x-240)/d*v+rnd(-.4,.4),vy:(y-138)/d*v-rnd(.4,2),a:0,va:rnd(-.05,.05),flip:0,vf:rnd(-.09,.09)});}}},
  };
  /** A filled circle with 2-unit steps, like the rest of the picture */
  const disc=(cx,cy,r)=>{for(let j=-Math.ceil(r/2)*2;j<=r;j+=2){const w=Math.round(Math.sqrt(Math.max(0,r*r-j*j))/2)*2;if(w>0)X.fillRect(Math.round(cx/2)*2-w,Math.round(cy/2)*2+j,w*2,2);}};
  const drawShard=s=>{if(s.y>GH+90)return;X.save();X.translate(s.x,s.y);X.rotate(s.a);X.scale(Math.cos(s.flip),1);X.drawImage(s.im,-s.w/2,-s.h/2,s.w,s.h);X.restore();};
  const spark=(x,y,v)=>{const a=rnd(0,7);return{x,y,vx:Math.cos(a)*rnd(.3,v),vy:Math.sin(a)*rnd(.3,v)-.3,t:0,n:rint(40,90),s:pick([2,4,4,6]),c:pick(['#ff6078','#ffc838','#58c8f8','#78e068','#c078f8','#ff90d0'])};};

  // ─────────────────────────── the real credits ───────────────────────────
  const FEET=394,SPEED=1.45,KING_STOPS=236; // units; units per frame; where King halts

  const Real={
    enter(){Object.assign(this,{f:0,out:0,held:0,press:0,fast:false,hint:260});
      const nick={};for(const b of[...G.box,...G.party])if(b.nick&&!nick[b.id])nick[b.id]=b.nick;const gold=new Set([...G.box,...G.party].filter(b=>b.gold).map(b=>b.id));
      const line=Object.keys(G.caught).filter(id=>BUGS[id]&&id!=='king').map(id=>({id,name:nick[id]||BUGS[id].name,gold:gold.has(id),fly:BUGS[id].type==='FLYING'}));
      line.push({id:'king',name:'KING',king:true});
      // Everyone needs room for their name; if there are only a few of them, they spread out until the cards are done
      let need=0;for(const b of line){b.w=Math.max(136,textW(b.name,22)+26);need+=b.w;}
      const roomy=Math.max(1,VIEWS.length*440*SPEED/need);this.speed=Math.max(SPEED,need/9000);
      let x=GW+260;for(const b of line){b.x=x+b.w*roomy/2;x+=b.w*roomy;}this.line=line;
      const king=line[line.length-1];king.x=Math.max(king.x,VIEWS.length*440*this.speed+KING_STOPS);
      this.total=Math.ceil((king.x-KING_STOPS)/this.speed); // the frame King reaches his mark
      this.each=this.total/VIEWS.length;
      // Painting everything takes a few seconds, so the first place is done before we start and the rest behind the title
      this.jobs=[];for(let k=0;k<VIEWS.length;k++){this.jobs.push(...viewJobs(k));if(k===0)this.paint(1e4);}
      this.bugJobs=line.flatMap(b=>[0,1].map(frame=>()=>BugArt.get(b.id,{frame,gold:b.gold,flip:false})));
      if(Fx.cover>0)Fx.to(0,50,Fx.coverC);Music('credits');},
    /** Do some of the painting that is still to come, for about ms milliseconds */
    paint(ms){const t=performance.now();while(this.jobs.length&&performance.now()-t<ms)this.jobs.shift()();},
    get again(){return!!G.flags.sawCredits;},
    /** Frames since King reached the middle, or −1 */
    get after(){return this.f>=this.total?this.f-this.total:-1;},
    update(){
      if(Test.fast){if(this.t>3)this.finish();return;}
      this.paint(5);if(this.t%24===0&&this.bugJobs.length)this.bugJobs.shift()(); // well ahead of the parade, never two at once
      if(this.out){if(++this.out>46)this.finish();return;}
      const id=UI.fire,k=this.after;UI.fire=null;if(this.hint>0)this.hint--;if(Input.pressed('a')||Input.pressed('b')||Input.pressed('start')||Input.tap)this.hint=200;
      this.held=this.again&&Input.held('b')?this.held+1:0;if(this.held>45||id==='skip'){this.leaveNow();return;}
      this.press=Input.hold||(Input.drag&&!Input.drag.done)?this.press+1:0;this.fast=k<0&&(Input.held('a')||this.press>14); // holding a finger on the picture hurries it too
      this.f=k<0?Math.min(this.total,this.f+(this.fast?4:1)):this.f+1;
      if(k===30)Sfx('blip');if(k===96)Sfx('hop');if(k>=100&&k<170&&k%8===0)Sfx('step',{v:.4});
      if(k>250&&(Input.pressed('a')||Input.pressed('b')||Input.tap||k>1100))this.leaveNow();},
    leaveNow(){if(this.out)return;this.out=1;Fx.to(1,44,'#000');Music(null);},
    finish(){if(this.done)return;this.done=true;G.flags.sawCredits=1;Scenes.pop({});if(!Test.fast)Fx.to(0,40,'#000');},

    draw(){const at=this.f/this.each,k=Math.min(VIEWS.length-1,Math.floor(at)),into=k===SUNSET?Math.min(1,at-k):at-k,mix=k<SUNSET?clamp((into-.88)/.12,0,1):0,hop=this.after>=0&&this.after<200?1.6:1;
      drawView(mg,k,into,this.f,hop);X.drawImage(mainSky,0,0,GW,GH);
      if(mix>0){drawView(ng,k+1,0,this.f);X.globalAlpha=mix;X.drawImage(nextSky,0,0,GW,GH);X.globalAlpha=1;}
      X.save();X.globalAlpha=1;for(const w of(mix>.5?VIEWS[k+1]:VIEWS[k]).wx.split(' '))if(Weather[w])Weather[w](0,0,this.f);X.restore();X.globalAlpha=1;
      this.drawParade();
      const g=X.createLinearGradient(0,0,0,170);g.addColorStop(0,'rgba(12,14,34,.62)');g.addColorStop(.6,'rgba(12,14,34,.34)');g.addColorStop(1,'rgba(12,14,34,0)');X.fillStyle=g;X.fillRect(0,0,GW,170);
      if(this.after<0)this.drawCard();else this.drawLast(this.after);
      this.drawHint();},
    drawParade(){const s=this.f*this.speed,k=this.after;
      for(const b of this.line){let x=b.x-Math.min(s,this.total*this.speed),y=FEET,flip=false,fr=Math.floor((this.f+b.x)/11)%2;if(x>GW+110||x<-110)continue;
        if(k>=0&&!b.king)x-=k*this.speed; // the others walk on when he stops
        if(b.king&&k>=0){fr=0;if(k>100){flip=true;x+=(k-100)**1.5*.35;y-=Math.abs(Math.sin(k*.3))*8;fr=Math.floor(k/4)%2;}if(x>GW+100)continue;}
        else y-=Math.abs(Math.sin((this.f+b.x)*.12))*4;
        const up=b.fly?16+Math.sin(this.f*.07+b.x)*6:0;X.globalAlpha=.26;X.fillStyle='#101428';X.beginPath();X.ellipse(x,FEET,b.fly?30:44,b.fly?6:9,0,0,7);X.fill();X.globalAlpha=1;
        X.drawImage(BugArt.get(b.id,{frame:fr,gold:b.gold,flip}),Math.round(x-64),Math.round(y-118-up),128,128);
        if(!b.king||k<100)TO(b.name,x,FEET+27,22,b.gold||b.king?'#ffe068':'#fff','center');
        if(b.king&&k>24&&k<100){X.save();X.scale(2,2);drawBubble(X,x/2,FEET/2-66,'!',this.f);X.restore();}}},
    drawCard(){const len=this.each/2,i=Math.min(VIEWS.length*2-1,Math.floor(this.f/len)),c=VIEWS[i>>1].cards[i&1],t=this.f-i*len,a=clamp(Math.min((t-6)/24,(len-t)/20),0,1),name=G.name||'YOU';X.globalAlpha=a;
      if(c[0]==='stats')this.drawStats();
      else if(!c[0]){H(c[1],GW/2+3,75,24,'#1a1c2c','center');H(c[1],GW/2,72,24,'#ffe068','center');TO(c[2],GW/2,106,24,'#fff','center');}
      else if(c[1]==='{me}'){TO(c[0],GW/2,40,24,'#ffe9b0','center');TO(name,GW/2,80,40,'#fff','center','bold');TO(c[2],GW/2,112,24,'#ffe9b0','center');}
      else{let y=c.length>2?32:56;for(let j=0;j<c.length;j+=2){const s=c[j+1].replace('{me}',name);TO(c[j],GW/2,y,22,'#ffe9b0','center');TO(s,GW/2,y+30,Math.min(32,Math.floor(32*440/textW(s,32,'bold'))),'#fff','center','bold');y+=62;}}
      X.globalAlpha=1;},
    drawStats(){const n=Object.keys(G.caught).length,s=G.stats,big=v=>String(v).replace(/\B(?=(\d{3})+$)/g,',');UI.panel(90,10,300,144,'dark');
      [['Steps',big(s.steps)],['Kinds of bug met',`${n} of ${DEX.length}`],['Battles won',big(s.wins)],['Perfect hits',big(s.perfect)],['Naps','1 (ten years)']].forEach(([l,v],i)=>{const y=38+i*25;T(l,108,y,22,'#c8d0e8');T(v,372,y,22,i===4?'#ffe068':'#fff','right');});},
    drawLast(k){const a=clamp((k-190)/40,0,1);if(!a)return;X.globalAlpha=a;const y=(1-ease.out(a))*14;for(const[s,b]of[['THE KING OF THE BUGS',58],['WILL RETURN',88]]){H(s,GW/2+2,b+2+y,20,'#1a1c2c','center');H(s,GW/2,b+y,20,'#ffe068','center');}
      X.globalAlpha=clamp((k-250)/30,0,1);TO("(he's just gone to get a snack)",GW/2,124,24,'#fff','center');X.globalAlpha=1;},
    /** Small, and only for a moment after a button is touched */
    drawHint(){if(this.after>250){if(this.after%60<40)UI.hint(GW-46,20,'a','');return;}if(this.hint<=0||this.after>=0)return;X.globalAlpha=clamp(this.hint/30,0,1);
      if(this.again){const w=150,x=GW-w-8;cutRect(x,184,w,28,'rgba(16,18,30,.7)',4);if(this.held){X.fillStyle='#f8d048';X.fillRect(x+4,206,(w-8)*Math.min(1,this.held/45),3);}UI.hint(x+8,198,'b','Hold to skip');UI.hit('skip',x,176,w,44,{nofocus:true});}
      else{const w=158,x=GW-w-8;cutRect(x,184,w,28,'rgba(16,18,30,.7)',4);UI.hint(x+8,198,'a','Hold to hurry');}
      X.globalAlpha=1;},
  };

  Scenes.register('credits',{
    enter(a){this.show=Object.create(a&&a.fake?Fake:Real);this.show.t=0;this.show.enter();},
    update(){this.show.t=this.t;this.show.update();},
    draw(){this.show.draw();},
    leave(){if(World.map)S.mapMusic();},
  });
})();
