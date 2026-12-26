'use strict';
// ─────────────────────────────────────────────────────────────
// fishing_things.js — what else comes out of the water: boots, letters, treasure. See world/fishing.js.
// They belong together, whatever order they come in:
//   boot_left + boot_right   a pair, and Margo's. They go back in the boot pile in her cabin (and there is lunch in it for you)
//   bottle_letter 1 to 5     Ida and Percy, who both think the pond is a sea. After the fifth they have lunch at Murky Pond,
//   glasses, tooth_mug       and would like these back (honey from Ida, silk nets from Percy)
//   key_rusty + chest        the chest you and Jesse sank when you were eight. It opens without the key, too
//   spoon                    your real one. The one in the museum is somebody else's
//   coin_wish 1 to 6         wishes of people you know. Some of them have come true
// Things marked `once` never come up twice. Text that is a function gets how often you have had it (the log always asks for the first time).
// ─────────────────────────────────────────────────────────────
(()=>{
// ── drawing ─────────────────────────────────────────────────
/** Outline, then a few drops of water: everything here has just come out of a pond. */
const wet=(p,...at)=>{p.at();p.outline();for(const[x,y]of at){p.set(x,y,'#d8f6ff');p.rect(x,y+1,1,2,'#58b8ec');}};
/** A strand of pond weed: pts from where it hangs to where it ends */
const weed=(p,pts,k=2)=>{p.path(pts,'#2c7c44',k);p.path(pts.map(([x,y])=>[x-(k>1?1:0),y]),'#68c060');};
/** One hiking boot, toe to the left, red laces */
function boot(p){
  const r=ramp('#b0703c'),c=ramp('#f0d8a8');
  p.poly([[9,5],[20,5],[21,19],[2,19],[2,15],[5,12],[9,11]],r[2]);
  p.clip();p.rect(17,5,5,15,r[1]);p.rect(9,5,2,7,r[3]);p.ell(5.5,14,3,1.8,r[3]);p.rect(4,13,2,1,r[4]);p.curve(8,19,9,14,12,13,r[1]);p.rect(17,14,5,5,r[0]);p.rect(18,14,4,4,r[1]);p.unclip();
  p.rect(8,2,13,4,c[2]);p.rect(8,2,13,1,c[4]);p.rect(18,3,3,3,c[1]);p.rect(10,2,9,1,'#3a2430');for(const x of[10,13,16])p.rect(x,4,1,2,c[1]);
  for(const[x,y]of[[9,7],[8,9.6],[7,12]]){p.line(x,y,x+5,y+1,'#e84838');p.set(x+5,y+1,'#ffb0a0');}
  p.rect(1,19,21,2,'#54404c');p.rect(1,19,21,1,'#7c6470');for(const x of[4,8,12,18])p.rect(x,21,2,1,'#54404c');p.rect(16,21,6,1,'#54404c');
}
const flipped=(p,fn)=>{const q=new Px(24,24);fn(q);p.stamp(q,0,0,{flip:true});};
const ART={
  boot_left(p){boot(p);weed(p,[[19,3],[20,7],[18,11],[20,15]]);p.ell(17,8,1.6,1,'#68c060');p.ell(21,12,1.4,1,'#48a050');wet(p,[3,21],[5,8]);},
  boot_right(p){flipped(p,boot);const s=ramp('#a898ec');p.limb([[14,12],[20,12]],1,.8,'#f8e4c0');p.set(21,10,'#f8e4c0');p.set(21,11,'#f8e4c0');p.set(19,10,'#f8e4c0');p.ball(16,9.4,2.9,2.7,s);p.path([[15,10],[15,8],[17,8],[17,10],[16,10]],s[0]);p.set(15,7,'#ffffff');wet(p,[1,7],[20,21]);},
  can(p){const m=ramp('#a8b4c8'),l=ramp('#e04c40');
    for(let i=0;i<14;i++){const a=i/14*6.283;p.ell(13+Math.cos(a)*6.6,5.4+Math.sin(a)*3.3,1,1,m[i<7?1:3]);}p.ell(13,5.4,6.4,3.2,m[3]);p.ring(13,5.4,4.6,2,m[1],.9);p.line(9,4,13,3,m[4]);
    p.ell(12,19.6,8.4,2.4,m[1]);p.rect(4,10,17,10,m[2]);p.rect(5,10,2,10,m[4]);p.rect(17,10,4,10,m[1]);
    p.rect(4,12,17,7,l[2]);p.rect(5,12,2,7,l[4]);p.rect(17,12,4,7,l[1]);p.rect(4,12,17,1,'#fff0d0');p.rect(4,18,17,1,'#fff0d0');
    p.poly([[8,15],[16,15],[15,18],[9,18]],'#fff8e8');p.rect(9,14,6,1,'#f8c040');
    p.ell(12,10,8.4,2,m[4]);p.ell(12,10.2,7,1.3,'#34384c');p.rect(8,10,8,1,'#5c6478');wet(p,[2,16],[22,20]);},
  bottle_letter(p){const k='#2c7c70',m='#74ccac',l='#a8e8cc';
    p.limb([[7,17],[13,11]],5.8,5.4,[k,k,m,m,l]);p.limb([[14,10],[19,5]],3.2,2,[k,m,m,l,l]);
    p.limb([[7.4,16.8],[13.6,10.6]],2.7,2.7,['#d8b880','#f0d8a0','#fff4d4','#fffbea','#ffffff']);p.poly([[9,11.6],[11,10.4],[14,13.4],[13,15.4]],'#e04848');p.line(9,12,10,11,'#ff9890');p.ell(6.4,17.8,1.2,1.2,'#d8b880');
    p.line(3,14,9,8,'#ffffff');p.set(3,16,'#ffffff');p.line(15,8,18,5,'#ffffff');
    p.limb([[19.4,4.6],[21.4,2.6]],2.2,2.1,'#c88850');p.line(18,3,19.6,1.4,'#f0c890');wet(p,[4,3],[19,17]);},
  crown_paper(p){const y=ramp('#f8cc38');
    p.poly([[2,20],[1,9],[4,7],[7,13],[9,5],[12,3],[15,5],[16,12],[18,13],[21,11],[22,20]],y[2]);p.poly([[16,12],[18,13],[21,11],[22,20],[15,20]],y[1]);p.line(2,10,3,19,y[4]);p.line(9,6,8,14,y[4]);
    p.poly([[17,12],[21,9],[23,13],[20,15]],y[3]);p.line(17,13,20,15,y[0]);
    p.rect(2,17,20,3,y[3]);p.rect(2,17,20,1,y[4]);p.rect(3,20,18,1,y[0]);
    p.poly([[12,8],[14,11],[12,14],[10,11]],'#e84838');p.set(11,10,'#ffb0a0');for(const[x,c]of[[5,'#4890e0'],[12,'#58b858'],[18,'#4890e0']]){p.rect(x,17,2,2,c);p.set(x,17,'#e8f8ff');}
    p.ball(3,7,1.7,1.7,'#e84838');p.ball(12,3,1.8,1.8,'#e84838');p.ell(7,15,1.2,.8,y[1]);wet(p,[8,21],[15,21],[20,3]);},
  spoon(p){const s=ramp('#b0c0d8');
    p.limb([[11,11],[20,21]],1.2,2,s);p.line(11,10,20,20,s[4]);
    p.ball(7,7,6.2,4.8,[s[2],s[3],s[3],s[4],s[4]],{rot:.785});p.ball(6.9,6.9,4.6,3.2,[s[1],s[1],s[1],s[1],s[1]],{rot:.785});p.ball(7.9,7.7,3.8,2.5,[s[2],s[2],s[2],s[2],s[2]],{rot:.785});p.line(9,8,10,10,'#ffffff');p.set(8,10,'#ffffff');p.set(3,4,'#ffffff');p.set(4,3,'#ffffff');
    p.set(17,19,s[0]);p.set(18,18,s[0]);p.set(18,20,s[0]);p.set(19,19,s[0]);wet(p,[4,14],[14,20]);},
  glasses(p){const f=ramp('#e0a030');
    p.path([[1,13],[2,8],[5,4],[7,4],[8,6]],f[2]);p.path([[22,13],[21,8],[18,4],[16,4],[15,6]],f[2]);p.path([[3,6],[5,4],[7,4]],f[4]);p.path([[20,6],[18,4],[16,4]],f[4]);
    for(const x of[6,17]){p.ell(x,14,4.6,4.8,'#9ce0f4');p.clip();p.poly([[x-4,16],[x+1,9],[x+3,9],[x-3,19]],'#f4feff');p.unclip();p.ring(x,14,5,5.2,f[1],1.6);p.ring(x-.3,13.7,4.8,5,f[3],1);}
    p.rect(10,12,3,1,f[4]);p.rect(10,13,3,1,f[1]);p.path([[20,11],[18,13],[19,15],[16,17]],'#3c6c88');p.set(17,13,'#3c6c88');
    p.path([[10,14],[9,17],[10,20],[8,22]],'#2c7c44',2);p.path([[9,14],[8,17],[9,20],[7,22]],'#68c060');p.ell(11.6,18,1.4,1,'#48a050');wet(p,[14,20],[2,20]);},
  tooth_mug(p){const m=ramp('#58a8e0'),g=ramp('#f07890');
    p.ring(18,15,3.8,4,m[1],2);p.ring(17.6,14.6,3.6,3.8,m[3],1);
    p.poly([[4,11],[4,5],[7,2],[13,2],[16,5],[16,11]],g[2]);p.rect(5,3,3,1,g[4]);p.rect(4,5,1,5,g[4]);p.rect(5,5,11,3,'#ffffff');p.rect(5,8,11,1,'#8c2c48');p.rect(5,9,11,2,'#f4f0e4');for(const x of[7,10,13]){p.rect(x,5,1,3,'#c0c8d8');p.rect(x,9,1,2,'#c0c8d8');}p.rect(5,4,11,1,g[1]);
    p.rect(3,11,14,10,m[2]);p.rect(3,11,14,1,m[4]);p.rect(3,12,2,9,m[3]);p.rect(14,12,3,9,m[1]);p.rect(4,21,12,1,m[0]);p.rect(3,14,14,4,'#ffffff');p.rect(14,14,3,4,'#d0d8e8');for(const[x,h]of[[5,2],[7,1],[9,2],[11,1]])p.rect(x,15,1,h,'#5878b8');p.rect(5,15,7,1,'#5878b8');wet(p,[2,17],[21,20]);},
  phone_old(p){const b=ramp('#6880c0');
    p.rect(17,1,2,4,'#3c4468');p.rect(17,0,2,2,b[3]);
    p.poly([[5,3],[19,3],[19,12],[5,12]],b[2]);p.rect(5,3,14,1,b[4]);p.rect(5,3,1,9,b[3]);p.rect(18,4,1,8,b[1]);p.rect(7,5,10,6,'#2c3c40');p.rect(8,5,9,5,'#b4e890');p.rect(8,5,9,1,'#e0ffc0');p.rect(9,7,5,1,'#3c6440');p.rect(9,9,3,1,'#3c6440');p.rect(15,7,1,2,'#3c6440');
    p.rect(4,12,16,2,b[0]);p.rect(5,12,3,1,b[3]);p.rect(16,12,3,1,b[3]);
    p.poly([[5,14],[19,14],[20,22],[4,22]],b[2]);p.rect(5,14,14,1,b[3]);p.rect(4,21,16,1,b[0]);p.rect(18,15,1,6,b[1]);p.rect(10,15,4,1,'#f0f4ff');for(let y=0;y<3;y++)for(let x=0;x<3;x++)p.rect(7+x*4,16+y*2,2,1,y===0&&x!==1?(x?'#f06050':'#68d070'):'#e8eeff');
    weed(p,[[6,2],[4,5],[5,9],[3,13]]);p.ell(3,8,1.5,1,'#68c060');wet(p,[21,8],[2,20]);},
  umbrella(p){const r=ramp('#e84858'),rib=[1,5.5,9.5,13.5,17.5,22];p.rect(11,1,1,2,'#c8ccd8');
    p.poly([[1,14],[1,10],[4,6],[8,3],[11.5,2],[15,3],[19,6],[22,10],[23,14]],r[2]);p.clip();p.poly([[11.5,2],[7,6],[5.5,15],[9.5,15],[10.4,6]],'#fff4dc');p.poly([[11.5,2],[12.6,6],[13.5,15],[17.5,15],[16,6]],'#e8d0b0');p.poly([[11.5,2],[16,6],[17.5,15],[24,15],[24,8]],r[1]);p.poly([[9,3],[3,7],[1,12],[3,12],[6,6]],r[3]);p.line(4,8,7,5,'#ffffff');p.unclip();
    for(let i=0;i<5;i++){const a=rib[i],b=rib[i+1];p.ell((a+b)/2,14.6,(b-a)/2-1.1,1.4,null);}
    p.behind=true;p.path([[11,11],[11,20],[12,21],[15,21],[16,20],[16,18]],'#c88848');p.path([[12,11],[12,20],[15,20]],'#7a4a28');p.behind=false;
    wet(p,[4,15],[8,17],[20,16]);},
  swatter(p){const w=ramp('#c8d8e8'),h=ramp('#e05048');
    p.path([[10,13],[7,12],[5,14],[7,17],[5,19]],'#8c98b0',1.8);p.path([[10,12],[7,11],[4,14],[6,17],[4,19]],'#e0e8f4');p.limb([[5.4,18.6],[2.4,21.4]],1.7,1.9,h);p.line(1,20,4,17.4,h[4]);
    p.poly([[9,11],[9,4],[11,2],[20,1],[22,3],[22,11],[20,13],[12,14]],w[2]);p.path([[9,10],[9,4],[11,2],[20,1]],w[4]);p.path([[21,3],[21,11],[19,12],[12,13]],w[1]);
    for(let y=4;y<12;y+=2)for(let x=11;x<20;x+=2)p.set(x,y,'#4c5c78');
    p.poly([[16,4.6],[20,3],[24,4],[24,10],[18,9.4]],null);for(const[x,y]of[[16,4],[17,8],[18,10],[19,2]])p.set(x,y,w[4]);p.line(17,5,16,7,w[1]);p.rect(20,2,2,1,w[4]);wet(p,[12,17],[18,16]);},
  sock(p){const b=ramp('#4c90e0'),c=ramp('#fff0d8');
    p.poly([[7,2],[16,2],[16,12],[21,16],[21,20],[18,22],[11,22],[6,17]],b[2]);p.clip();
    for(const y of[7,11])p.rect(5,y,13,2,c[2]);p.poly([[6,14],[10,13],[12,17],[8,20],[5,17]],'#e85848');p.poly([[17,12],[23,15],[23,23],[16,23],[17,18]],'#e85848');p.rect(7,2,2,14,b[3]);p.rect(7,7,2,2,c[4]);p.rect(7,11,2,2,c[4]);p.rect(14,3,2,9,b[1]);p.rect(14,7,2,2,c[1]);p.rect(14,11,2,2,c[1]);p.curve(10,22,14,22,20,21,b[1]);p.line(17,14,20,16,'#ff9080');p.unclip();
    p.rect(6,1,11,4,c[2]);p.rect(6,1,11,1,c[4]);p.rect(14,2,3,3,c[1]);for(const x of[8,10,12])p.rect(x,2,1,3,c[1]);p.rect(13,18,2,1,'#24304c');p.rect(12,19,4,1,'#24304c');wet(p,[4,16],[9,21],[21,9]);},
  key_rusty(p){const k=ramp('#c8783c');
    p.ring(7,7,5.6,5.6,k[1],2.8);p.ring(6.7,6.7,5.4,5.4,k[3],1.4);p.limb([[11,11],[20,20]],1.5,1.5,k);p.line(10,10,19,19,k[4]);p.poly([[16,18],[18,20],[15,23],[13,21]],k[1]);p.poly([[16,18],[17,19],[14,22],[13,21]],k[3]);p.poly([[19,15],[20,14],[23,17],[21,18]],k[1]);
    for(const[x,y]of[[4,10],[11,5],[13,13],[17,17],[9,12]]){p.set(x,y,'#7c3c24');p.set(x+1,y,'#e8a868');}p.line(4,3,6,2,'#ffe0b0');wet(p,[3,14],[10,19]);},
  hook(p){const s=ramp('#a8a4b0');
    p.ring(15,4,2.6,2.6,s[1],1.6);p.ring(14.8,3.8,2.4,2.4,s[3],.9);p.path([[15,7],[15,15]],s[1],3);p.curve(15,15,14,21,9,21,s[1],3);p.curve(9,21,4,20,5,13,s[1],3);p.path([[14,7],[14,15]],s[3]);p.curve(14,15,13,20,9,20,s[3]);p.curve(8,20,4,19,4,13,s[3]);
    p.poly([[5,8],[7,13],[4,14],[3,12]],s[3]);p.line(7,13,10,16,s[2],2);p.line(5,8,4,12,s[4]);
    for(const[x,y]of[[15,9],[14,13],[12,19],[7,20],[5,16]]){p.rect(x,y,2,2,'#b86030');p.set(x,y,'#e09858');}wet(p,[9,23],[2,17]);p.curve(16,3,21,3,20,8,'#e4ecf4');p.curve(20,8,19,13,22,17,'#e4ecf4');},
  coin_wish(p){const g=ramp('#f0b830');
    p.ell(10,11,8.8,8.8,g[1]);p.ell(9.5,10.5,8.4,8.4,g[3]);p.ell(10,11,6.6,6.6,g[2]);p.ring(10,11,6.8,6.8,g[1],.9);p.poly([[10,5],[11.6,9],[16,9.4],[12.8,12],[14,16],[10,13.8],[6,16],[7.2,12],[4,9.4],[8.4,9]],g[4]);p.line(10,14,14,16,g[1]);p.line(3,8,6,4,'#ffffff');
    p.poly([[9,14],[22,12],[23,20],[11,22]],'#fff8e4');p.line(11,21,22,19.4,'#d8c8a8');p.line(12,16,20,14.8,'#7088b0');p.line(12,18,18,17,'#7088b0');p.poly([[13,12],[18,11],[18.6,14],[14,14.8]],'#a8e0d8');p.line(14,12.4,17,12,'#e8fffa');wet(p,[2,18],[20,3]);p.rect(6,21,1,1,'#58b8ec');},
  chest(p){const w=ramp('#b06c38'),g=ramp('#f0b830');
    p.poly([[2,10],[3,5],[6,3],[18,3],[21,5],[22,10]],w[3]);p.rect(2,8,21,2,w[2]);p.line(6,3,18,3,w[4]);p.rect(2,11,21,10,w[2]);p.rect(2,15,21,1,w[1]);p.rect(2,20,21,1,w[0]);p.rect(3,6,19,1,w[2]);p.rect(19,11,4,9,w[1]);
    for(const x of[4,18]){p.rect(x,3,3,18,g[2]);p.rect(x,3,1,18,g[4]);p.rect(x+2,4,1,17,g[1]);}p.rect(1,10,23,2,g[1]);p.rect(1,10,23,1,g[3]);
    p.rect(9,8,6,7,g[1]);p.rect(9,8,5,6,g[3]);p.rect(9,8,5,1,g[4]);p.rect(11,10,2,2,'#3a2430');p.rect(11,12,1,1,'#3a2430');p.sprite(9,3,['.aaa.','ababa','aaaaa','.a.a.'],{a:'#fff8e8',b:'#5a3020'});
    weed(p,[[20,2],[19,6],[21,10],[20,15]]);p.ell(17.6,8,1.6,1,'#68c060');wet(p,[2,21],[14,21]);},
};

for(const id in ART)defItemArt('thing_'+id,ART[id]);

/** How often you have had something on the line */
const got=id=>Fish.log().things[id]||0;
/** The log shows the first words about a thing. For a pile of letters it should show the pile. */
const inLog=()=>!!Scenes.top&&Scenes.top.name==='fishlog';

// ── Margo's boots ───────────────────────────────────────────
const cabinOpen=()=>hasCrest('moss')||questReached('c1_crest');
const bootText=(side,other,first)=>()=>[first,`Inside it says *"M. ${side}."* ${got('boot_left')&&got('boot_right')?inLog()&&!flag('fish_bootsHome')?'It goes on the boot pile in *Margo\'s cabin*.':'':`There must be a *${other}* one somewhere.`}`.trim()];
async function pair(s){
  if(!got('boot_left')||!got('boot_right')||flag('fish_boots'))return;setFlag('fish_boots');
  await s.read('Now you have a *left* one and a *right* one. That makes a *pair!*');await s.wait(20);s.sfx('rumble',{v:.5});s.shake(3,16);await s.emote('player','!',30);
  const e=World.ent('margo2')||World.ent('margo'),p=World.player,near=!!e&&Math.abs(e.x-p.x)+Math.abs(e.y-p.y)<10,M=near?{}:{pic:'margo',name:'MARGO, FROM FAR AWAY'};
  await s.say('margo',['ARE THOSE MY *BOOTS?!*','I took \'em off so they wouldn\'t get *WET!* Then I *dropped* \'em in!'],M);
  await s.say('margo',cabinOpen()?[`Put 'em back on the *boot pile!* It's in my *CABIN*, ${near?'right over there':'up in *Mossy Woods*'}!`,'And look *IN* the pile! There\'s something in there for you!']:['Hang on to \'em! My *CABIN\'s* locked! When it\'s open, go in and put \'em on the *boot pile!*','And look *IN* the pile! There\'s something in there for you!'],M);
}
defThing('boot_left',{name:'A LEFT BOOT',once:true,text:bootText('LEFT','right','A big old hiking boot. It\'s full to the top with *water*, so at least it doesn\'t leak.'),then:pair});
defThing('boot_right',{name:'A RIGHT BOOT',once:true,text:bootText('RIGHT','left','A big old hiking boot. A *snail* has moved in. You help it move out.'),then:pair});
async function bootPile(s){
  if(!flag('fish_boots'))return s.read(['Margo\'s boots, all in a heap.','There\'s an empty spot in front. It\'s just big enough for one more *pair*.']);
  if(flag('fish_bootsHome'))return s.read(['Margo\'s boots. The two in front are still dripping.','They look happy to be home.']);
  const p=World.player;if(p.x===1&&p.y===8){await s.walk('player','r1');s.face('player','up');}
  await s.read('You put Margo\'s boots back in the empty spot.');setFlag('fish_bootsHome');s.refresh();s.sfx('squeak');s.burst([1,8],'drop',8,{c:'#a8e0ff'});await s.wait(30);
  await s.read(['*Squelch.*','One of the *dry* boots has a lunch in it. The napkin says: *"FOR WHOEVER FINDS MY BOOTS! - M."*']);await s.give('picnic',1);
}
defObj('fish_boots',{w:1,h:1,size:[24,18],art(p){const c=pxCanvas,b=(x,flip)=>{const r=ramp('#b0703c'),X=(a,w)=>flip?x-a-w+1:x+a;p.rect(X(0,5),2,5,9,r[2]);p.rect(X(flip?4:0,1),2,1,9,r[3]);p.rect(X(0,8),9,8,5,r[2]);p.rect(X(5,3),9,3,1,r[4]);p.rect(X(0,5),1,5,3,'#f0d8a8');p.rect(X(1,3),1,3,1,'#3a2430');p.rect(X(0,9),13,9,2,'#54404c');for(const y of[5,7,9])p.rect(X(2,3),y,3,1,'#e84838');};
  p.ell(12,15,11,2.4,'#58a8d8');p.ell(10,14.6,7,1.2,'#a8e0f8');b(11,true);b(13,false);}});
extendMap('margocabin',{objects:[['fish_boots',1,8,{if:'fish_bootsHome',label:'Look',talk:bootPile}]]});
{const o=MAPS.margocabin.objects.find(o=>o[0]==='boots_pile');if(o)o[3]=Object.assign({},o[3],{label:'Look',talk:bootPile});}
// Ask her about them and she says where they go. Afterwards she thanks you, once.
{const n=MAPS.mossywoods.npcs.find(n=>n.id==='margo2'),old=n&&n.talk;if(old)n.talk=async(s,e)=>{
  if(flag('fish_boots')&&cabinOpen()&&G.quest!=='c1_crest'){
    if(!flag('fish_bootsHome'))await s.say('margo','My *BOOTS!* Put \'em in my *cabin!* They go on the *boot pile!* The door\'s *open!*');
    else if(!flag('fish_bootsTold')){setFlag('fish_bootsTold');await s.say('margo',['You brought my boots *HOME!* I had to walk back that day in my *socks!*','The *next* time I jump in a pond, I\'m keeping \'em *ON!*']);}}
  return old(s,e);};}

// ── Ida and Percy ───────────────────────────────────────────
const LETTERS=[
  ['"Hello, stranger across the *sea!* It\'s raining here. How\'s the weather in *your* country? - Ida"','Somebody has already read this, and then thrown it *back in*. So you do that, too.'],
  ['"Dear Ida, it\'s raining here, *too!* What a small world."','"I\'d shout hello, but I dropped my *teeth* in the sea. - Percy"'],
  ['"Dear Percy, I can\'t see your country from here. I dropped my *glasses* in the sea."','"And on Sunday, a *goose* flew off with my cheese sandwich. - Ida"'],
  ['"Dear Ida, on Sunday, a *goose* dropped a sandwich on my porch. It was *cheese*. It was very good."','"How *big* is your sea, exactly? - Percy"'],
  ['"Dear Percy, I got new *glasses* today, and I can read the sign. It\'s not a sea. It\'s *Murky Pond*."','"There\'s a man on the other side, throwing in a bottle. I\'m *waving* at him."','"Come over for lunch, on the *east* side! It\'s *soup*. You won\'t need your teeth. - Ida"'],
],MORE=[
  ['"To anybody: we have too much *soup*. We\'re at Murky Pond, on the *east* side. Come and sit down! - Ida and Percy"'],
  ['"To anybody: please *don\'t* feed the goose. - Percy"','"Please *do*. - Ida"'],
  ['"Dear Percy, please pass the *salt*. - Ida"','"Dear Ida, here it comes. - Percy"','They still do it this way. They like it.'],
],SHORT=['Ida: "It\'s raining here."','Percy: "Here, too!"','Ida: "A goose took my sandwich."','Percy: "A goose brought me one."','Ida: "It\'s not a sea. It\'s a pond!"'];
defThing('bottle_letter',{name:'A LETTER IN A BOTTLE',
  text:n=>{if(inLog()){const k=got('bottle_letter');return['Letters between *Ida* and *Percy*:',...SHORT.slice(0,k),...(k>4?['They have lunch at Murky Pond now, on the east side.']:[])].join('\n');}return LETTERS[n-1]||MORE[(n-LETTERS.length-1)%MORE.length];},
  then:async(s,n)=>{if(n!==LETTERS.length)return;await s.read('You throw this one back in *fast*. Percy has to read it!');s.sfx('splash');const p=World.player;s.burst('player','drop',8,{c:'#a8e0ff'});await s.wait(20);if(World.map.id!=='murkypond'||Math.abs(p.x-TABLE[0])>11||Math.abs(p.y-TABLE[1])>10)setFlag('fish_lunch');}});
defThing('glasses',{name:'A PAIR OF GLASSES',once:true,text:()=>['There\'s a name on the frame: *IDA*.',flag('fish_specs')?'You gave them back to her.':flag('fish_lunch')?'She\'s having lunch at *Murky Pond*, on the *east* side. She might like these back.':got('bottle_letter')>2?'So *that\'s* why she thinks the pond is a sea.':'Ida can\'t be seeing very much right now.']});
defThing('tooth_mug',{name:'A MUG FULL OF TEETH',once:true,text:()=>['Don\'t worry. They\'re *false* teeth.',`There's a name on the mug: *PERCY*. ${teethBack()?'You gave them back to him.':got('bottle_letter')>1?'So *that\'s* why he can\'t shout.':'He must be eating a lot of *soup*.'}`,...(flag('fish_lunch')&&!teethBack()?['He\'s having lunch with Ida at *Murky Pond*, on the *east* side. He might like these back.']:[])]});

const TABLE=[47,34],teethBack=()=>!!flag('fish_teeth');
async function idaTalk(s){
  const I='fish_ida';if(!flag('fish_idaMet')){setFlag('fish_idaMet');await s.say(I,['You\'re the one who kept throwing our bottles *back in!* Thank you, dear.','I\'ve lived across from Percy for *thirty years*. I thought he was a *tree*.']);if(!got('glasses'))return;}
  if(got('glasses')&&!flag('fish_specs')){setFlag('fish_specs');await s.read('You give Ida her old *glasses*. She puts them on, on top of her new ones.');await s.emote(I,'heart',40);await s.say(I,['Oh! Now I can see *everything!* Percy, there\'s *soup* in your beard.','Here, dear. This is for you. It\'s from my own bees.']);await s.give('honey',2);return;}
  await s.say(I,pick(['Now that I can see him, he\'s very handsome. For a *tree*.','We still send each other letters. He throws them in over *there*, and they wash up over *here*.','Sit down, dear. There\'s *plenty* of soup.']));
}
async function percyTalk(s){
  const P='fish_percy';if(got('tooth_mug')&&!flag('fish_teeth')){
    await s.say(P,'Thit down! Have thome *thoup!*');await s.read('You give Percy his *mug*. He turns around for a moment. Then he turns back, with a very big smile.');setFlag('fish_teeth');s.sfx('ding');await s.emote(P,'star',40);await s.say(P,['*HELLO, IDA!*','I\'ve wanted to shout that for *thirty years*.']);await s.say('fish_ida','I\'m right *here*, Percy.');await s.say(P,'And this is for *you*. I made it to catch my teeth.');await s.give('silknet',2);return;}
  await s.say(P,teethBack()?pick(['*Sit down! Have some soup!* Ah. It feels so good to say an *S*.','I dropped my teeth in the pond when I sneezed. It was a very *big* sneeze.','That goose brought us together. We don\'t tell him that. He\'d want *more sandwiches*.']):['Thit down! Have thome *thoup!*','(He means *soup*. His teeth are still in the water somewhere.)']);
}
defObj('fish_goose',{w:1,h:1,size:[26,24],frames:2,fps:.8,art(p,o,v,f){const b=ramp('#a08468'),w=ramp('#f4ecdc'),k='#2c2838';
  p.ball(15,15,7.4,5,b);p.poly([[18,11],[25,9],[23,15],[19,17]],b[1]);p.clip();p.curve(12,13,17,18,23,12,b[1]);p.curve(12,16,16,20,22,15,b[3]);p.unclip();p.ball(11,17,4,2.8,w);
  const y=f?1:0;p.limb([[10,14],[7,10],[7,5+y]],2.2,1.6,k);p.ball(6.6,4.4+y,2.6,2.3,'#403c50');p.rect(5,6+y,3,1,'#ffffff');p.rect(7,5+y,2,2,'#ffffff');p.rect(1,4+y,4,2,'#e89030');p.rect(1,4+y,4,1,'#f8c060');p.set(5,3+y,'#ffffff');
  for(const x of[13,17]){p.rect(x,20,1,3,'#e08028');p.rect(x-2,22,3,1,'#e08028');}}});
defObj('fish_lunch',{w:2,h:1,size:[36,32],frames:2,fps:1.6,art(p,o,v,f){const w=ramp('#f4ecdc'),r='#e05848',m=ramp('#5078b0');
  for(const x of[4,29]){p.rect(x,22,3,9,'#8a5a34');p.rect(x,22,1,9,'#b88050');}
  p.poly([[1,14],[35,14],[36,25],[31,23],[26,26],[21,23],[15,26],[10,23],[5,26],[0,24]],w[1]);p.clip();for(let x=0;x<36;x+=6)p.rect(x,14,3,12,r);p.rect(0,18,36,2,'#f8b0a0');p.rect(0,23,36,2,'#c84038');p.unclip();
  p.poly([[3,9],[33,9],[35,16],[1,16]],w[3]);p.clip();for(let x=2;x<36;x+=6)p.rect(x,9,3,7,'#f0988c');p.rect(0,11,36,2,'#f0988c');for(let x=2;x<36;x+=6)p.rect(x,11,3,2,r);p.unclip();
  for(const x of[7,29]){p.ell(x,12.5,3.6,1.7,'#ffffff');p.rect(x-3,12,7,2,'#dce4f0');p.ell(x,12,2.7,1,'#f0a030');}
  p.rect(13,5,11,9,m[2]);p.rect(13,5,2,9,m[4]);p.rect(21,5,3,9,m[1]);p.rect(14,14,9,1,m[0]);p.rect(11,7,2,2,m[0]);p.rect(24,7,2,2,m[0]);p.ell(18,5,5.6,1.7,m[3]);p.ell(18,5,4.5,1,'#f0a030');p.line(20,5,24,1,'#c8d0dc');p.outline();
  p.path(f?[[16,3],[15,2],[16,1],[15,0]]:[[15,3],[16,2],[15,1],[16,0]],'#ffffff');}});
Object.assign(CAST,{fish_ida:{name:'IDA',sprite:'old1',v:1.2},fish_percy:{name:'PERCY',sprite:'old2',v:.75}});
extendMap('murkypond',{
  enter:{if:()=>got('bottle_letter')>=LETTERS.length&&!flag('fish_lunch'),run:async s=>{setFlag('fish_lunch');s.refresh();}},
  objects:[['fish_lunch',TABLE[0],TABLE[1],{if:'fish_lunch',label:'Look',text:'A big pot of *soup* and two bowls. There used to be a sandwich, too. The *goose* knows about that.'}],
    ['fish_goose',TABLE[0]+1,TABLE[1]+2,{if:'fish_lunch',label:'Talk',text:()=>null,talk:async s=>{s.sfx('honk',{r:1.3});await s.read(['The *goose*. It looks at your pockets.','You don\'t have a sandwich. It keeps looking, just in case.']);}}]],
  npcs:[{id:'fish_ida',sprite:'old1',name:'IDA',x:TABLE[0]-1,y:TABLE[1],dir:'right',if:'fish_lunch',talk:idaTalk},{id:'fish_percy',sprite:'old2',name:'PERCY',x:TABLE[0]+2,y:TABLE[1],dir:'left',if:'fish_lunch',talk:percyTalk}]});

// ── your own things ─────────────────────────────────────────
defThing('key_rusty',{name:'A RUSTY KEY',once:true,text:()=>got('chest')?[flag('fish_key')?'It opened the *treasure chest*. Good key.':'It fits the *treasure chest*. You got into that without it.']:['It\'s the right size for a small *treasure chest*.','You keep it, just in case there *is* one.']});
defThing('chest',{name:'A TREASURE CHEST',heavy:true,once:true,
  text:()=>[(inLog()?flag('fish_key'):got('key_rusty'))?'It\'s locked. You try the *rusty key*. *Click!*':'It\'s locked. Then the lock falls off. It was mostly *rust*.','There\'s crayon on the lid: *"TREASURE! KEEP OUT! {name} + JESSE. Guard: K."*','You two sank it when you were *eight*, so that nobody would ever find it. Then *you* couldn\'t find it, either.'],
  then:async s=>{if(got('chest')>1)return;if(got('key_rusty'))setFlag('fish_key');s.sfx('open');await s.read('Inside is a jar, with a note on it: *"For when we want to be TALLER."*');await s.give('growjelly',1);await s.give('shinyrock',2,{text:'And the two *best rocks* you ever found! You got 2× *SHINY ROCK*!'});}});
defThing('spoon',{name:'A SPOON',once:true,text:['There\'s a name scratched on the handle: *{name}*. This is *your* spoon!','So whose spoon is in the *museum?* You decide not to tell Mr. Pettibone.']});
{const o=MAPS.museum.objects.find(o=>o[3]&&o[3].id==='ex_spoon'),old=o&&o[3].talk;if(old)o[3].talk=async(s,e)=>{await old(s,e);if(got('spoon'))await s.read('You know where your *real* spoon is. You say nothing.');};}

// ── wishes ──────────────────────────────────────────────────
const WISHES=[
  {w:'"I wish for a *pony*. A small one is fine."',s:'A pony. A small one is fine.'},
  {w:'"I WISH I WAS *LOUDER!* - PIP"',s:'To be LOUDER. (Pip)',yes:()=>'This one came *true*. The whole village knows.'},
  {w:'"I wish somebody would come and *visit* me. - Sal"',s:'Visitors. (Sal)',yes:()=>flag('c2_done')&&'This one came *true*. There were *sandwiches*.'},
  {w:['"I wish *{name}* would wake up. - J."','It says *"No. 10"* in the corner. So there are *nine* more of these down there.'],s:'For {name} to wake up. (J.)',yes:()=>'This one came *true*. It just took a while.'},
  {w:'"I wish for *badge number forty-two*. - Scout Tomi"',s:'Badge number forty-two. (Tomi)'},
  {w:'"I wish I knew who keeps *taking my coins*."',s:'To know who takes the coins.',keep:'You put it in your pocket, very *quietly*.'},
],LAST={w:'"I wish for *more wishes*."',s:'More wishes.'},wish=n=>WISHES[n-1]||LAST;
defThing('coin_wish',{name:'A WISHING COIN',
  text:n=>{if(inLog()){const k=got('coin_wish');return['Wishes so far:',...[...WISHES,LAST].slice(0,k).map(q=>q.s+(q.yes&&q.yes()?' It came true!':''))].join('\n');}return[n===1?'Somebody threw it in and made a *wish*. The wish is taped to the coin, so there\'s no mistake.':'There\'s a *wish* taped to this one, too.',...[].concat(wish(n).w)];},
  then:async(s,n)=>{const q=wish(n),yes=q.yes&&q.yes();
    if(yes){await s.read([yes,'The wish is all used up, so you can keep the *coin*.']);await s.money(50);return;}
    if(await s.choose(null,'This one hasn\'t come true *yet*.',['Throw it back in','Keep the coin'],{pic:'item:thing_coin_wish'})){if(q.keep)await s.read(q.keep);await s.money(50);return;}
    s.sfx('drip');s.burst('player','drop',5,{c:'#e0f8ff'});await s.wait(20);await s.read('*Plop.* Now the wish still counts.');await s.give('berry',2,{text:'Something floats up to your feet. It\'s a thank-you! You got 2× *WILD BERRY*!'});}});

// ── and the rest ────────────────────────────────────────────
const crownNote=['Too small.','Too big. It\'s a *boat* now.','The frog says it\'s *better*.','Almost!','The *wind* took it.','Too *pointy*. Ow.'];
defThing('crown_paper',{name:'A PAPER CROWN',text:n=>[n>1?'Another one. This one has writing inside, too:':'It\'s very soggy. There\'s writing inside:',`"Practice crown *number ${n}*. ${crownNote[n<4?n-1:3+(n-4)%3]}"`,...(n>1?[]:[flag('c2_done')?'It\'s one of *King Sal\'s*. He got better at them.':'Somebody around here is practicing to be a *king*.'])]});
defThing('phone_old',{name:'AN OLD PHONE',once:true,text:()=>['It has been under water for *years*. The battery is still at *94 percent*.','There\'s a reminder: *"TUESDAY: ANNIVERSARY! Do NOT drop this phone in the water."*',...(flag('c2_dinnerDone')?['So *that\'s* why Clyde forgot.']:[])]});
defThing('can',{name:'AN EMPTY CAN',text:'It used to be *soup*. Now it\'s *scrap metal*, and somebody will buy that.',again:'Another soup can. Somebody didn\'t clean up after lunch. *You* do.',then:s=>s.give('scrap',1)});
defThing('swatter',{name:'A BENT FLYSWATTER',text:['The handle says: *SWATCO. A QUIETER TOMORROW.*','Somebody tried to swat something down there. The something *won*.'],again:'Another flyswatter from *SWATCO*. Something took a *bite* out of this one, too.'});
defThing('hook',{name:'A FISHING HOOK',text:['Rusty. Nobody has ever caught *anything* with it.','You wrap it in a leaf, so that nobody steps on it.'],again:n=>[`Rusty. Nobody has ever caught anything with this one, either. That makes *${n} hooks*.`,...(Fish.kinds()>1?[`You've had *${Fish.kinds()} kinds* of bug on a *cookie crumb*.`]:[])]});
defThing('umbrella',{name:'AN UMBRELLA',text:['It\'s soaking wet. On the *inside*.','It only had *one* job.'],again:'Another umbrella. This one is wet on the inside, too.'});
defThing('sock',{name:'ONE SOCK',text:'Just the one. So *this* is where the other ones go.',again:'Another sock. It doesn\'t match the first one. Of *course* it doesn\'t.'});
})();
