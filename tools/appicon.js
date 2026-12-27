// node tools/appicon.js [outDir]  — paints the app's icon with the game's own brushes, into ios/App/Resources/Assets.xcassets.
// The picture is 64×64 big pixels, blown up 16 times to the 1024×1024 without see-through parts that Apple wants. Needs Playwright, like every tool here.
//   AppIcon.png  what everybody sees   AppIcon-dark.png  the same bug at night, for phones that keep dark icons   Cover.png  64×64, for the screen before the game is ready
const {chromium}=require('playwright');const path=require('path'),fs=require('fs'),zlib=require('zlib');
const ROOT=path.resolve(__dirname,'..'),OUT=path.resolve(process.argv[2]||path.join(ROOT,'ios/App/Resources/Assets.xcassets'));
// The brushes of js/art/bugs_a.js (loop, flow, oval, puff, within, over, leg, eye) are private to that file, so read them from there.
const src=fs.readFileSync(path.join(ROOT,'js/art/bugs_a.js'),'utf8'),kit=src.slice(src.indexOf('/** Smooth closed outline'),src.indexOf('/** Fur:'));
const paint=`(()=>{${kit}
return night=>{
  const W=64,p=new Px(W,W),C=night?{sky:['#14183c','#1c2250'],halo:'#2c3470',hill:['#4c9a58','#2c6a48','#1c4a3c','#143634']}:{sky:['#58c0ec','#7cd4f6'],halo:'#b4ecfc',hill:['#c4f07c','#84d44c','#5cb83c','#3f9434']};
  // ── the sky: rays from behind the crown ──
  const cx=22,cy=24,N=9;
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const a=Math.atan2(y-cy,x-cx)/Math.PI/2*N+20.18,d=Math.hypot(x-cx,y-cy);p.set(x,y,d<19.5?C.halo:C.sky[Math.floor((a%1)*2)]);}
  if(night)for(const[x,y]of[[6,7],[41,4],[57,9],[4,33],[50,2],[60,20]]){p.set(x,y,'#ffffff');if((x+y)%3===0)for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])p.set(x+i,y+j,'#5c68b0');}
  // ── the hill ──
  for(let x=0;x<W;x++){const top=Math.round(52.5-Math.sin(x/W*Math.PI)*2.2);for(let y=top;y<W;y++)p.set(x,y,C.hill[y===top?0:y<top+3?1:y<top+8?2:3]);if(x%7===3||x%11===5){p.set(x,top-1,C.hill[0]);p.set(x+1,top+4,C.hill[1]);p.set(x+1,top+5,C.hill[1]);}}
  // ── the bug, on its own layer so it gets one dark edge all around ──
  const q=new Px(W+12,W),red=ramp('#e8281c'),bk=['#17131f','#2a2438','#443b58','#6d6288','#a79cc0'],lg=['#17131f','#262034','#3c3450','#5e5478','#8c80a8'];
  leg(q,[[47,50],[46,55],[43,58]],lg,[2.4,2,1.3]);leg(q,[[29,50],[25,54],[23,58]],lg,[2.4,2,1.3]);
  q.ell(44,51,22,4,bk[0]);
  const dome=puff(q,loop([[21,43],[23.5,29],[33,17.4],[46.4,12.4],[60,16.4],[69,28],[71,44],[64,51],[46,53.5],[28,51]]),red,{depth:24,bias:.05});
  within(q,dome,()=>{
    q.curve(25,27,46,10.6,71,42,red[0]);q.curve(25,28,46,11.6,70,43,red[3]);     // the seam between the wing cases
    for(const[x,y,a,b]of[[45,32.5,6.6,6],[35.5,46,5,4.2],[58.5,44,5.4,5.4],[51,15,5.4,2.6],[31,22,3.2,3],[65,27,2.6,4.6]]){q.ell(x,y,a,b,bk[1]);q.ell(x-a*.3,y-b*.38,a*.36,b*.26,bk[2]);}
    q.ell(37,25.5,3,1.4,'#ffd8c8');q.line(36,25,39,25,'#ffffff');});
  over(q,l=>{leg(l,[[60,51],[63,55],[67,59]],lg,[2.6,2,1.3]);leg(l,[[36,52],[34,56],[31,60]],lg,[2.8,2.2,1.4]);leg(l,[[20,49],[14,54],[10,59]],lg,[2.8,2.2,1.4]);});
  // the shield with its white patches
  over(q,l=>{const m=puff(l,loop([[14,38],[18,27],[25,23.5],[30,29],[30,42],[25,51],[17,49]]),bk);within(l,m,()=>{l.ell(26,46.5,3.6,4.4,'#f6f0e4');l.ell(26.5,28,2.6,2.6,'#f6f0e4');});});
  q.at(3,0);
  // a feeler comes out from under the crown
  q.path(flow([[7,35],[2.6,33],[.4,28]]),bk[2],2);q.ell(.4,26.6,1.6,1.6,bk[3]);q.set(0,26,bk[4]);
  // the head: big, round and pleased
  over(q,l=>{puff(l,loop([[5,39],[7.5,31],[14,27],[21,29],[25,36],[24.5,44],[19,50.5],[11,50.5],[6,46]]),bk,{bias:.06});});
  q.ell(14.5,39.5,5.2,5.8,'#fbf6ea');q.ell(13.5,40,3.7,4.5,'#1c1626');q.ell(14.6,42.8,2,1.4,'#5a4a86');q.rect(11,36,3,3,'#ffffff');q.set(16,41,'#cfc4ee');
  q.path([[7,47],[9,48.4],[12,48.4]],'#f0a898');q.ell(20.4,45,1.6,1,'#e86a70');
  // ── the crown: gold, five points, a ruby ──
  const g=['#8a4a10','#d08a18','#fcc22c','#ffe066','#fff6b8'];
  over(q,l=>{l.poly([[6,31.6],[4.4,15],[9.4,21.6],[12.4,11.6],[16.6,20.4],[22,11.4],[23.2,21.4],[29.4,15.6],[26,31.6],[16,33.6]],g[2]);l.clip();
    for(let x=4;x<31;x++)for(let y=9;y<35;y++){const u=(x-5)/24;if(u<.16)l.set(x,y,g[3]);else if(u>.8)l.set(x,y,g[1]);}
    for(const[x,y]of[[9.4,22],[16.6,21],[23.2,22]]){l.line(x,y,x+.4,y+5,g[1]);l.line(x-1,y,x-.6,y+4,g[3]);}
    const band=flow([[4,27.6],[16,29.8],[28,27.6]]);for(const[k,c]of[[0,g[4]],[1,g[2]],[2,g[2]],[3,g[1]],[4,g[0]]])l.path(band.map(([x,y])=>[x,y+k]),c);l.unclip();
    for(const[x,y]of[[4.4,14],[12.4,10.6],[22,10.4],[29.4,14.6]]){l.ell(x,y,1.3,1.3,g[3]);l.set(x-1,y-1,'#ffffff');}
    l.ell(15.5,30,2.4,2,'#a8143c');l.ell(15,29.6,1.5,1.2,'#f04468');l.set(14,29,'#ffd0dc');l.rect(8,29,2,2,'#3c9ce8');l.rect(22,29,2,2,'#3c9ce8');l.set(8,29,'#c8ecff');l.set(22,29,'#c8ecff');},.3);
  q.at(0,0);q.outline('#17131f');
  for(let y=0;y<W;y++)for(let x=0;x<W;x++){const v=q.d[y*q.w+x];if(v>>>24)p.d[y*W+x]=v;}
  return Array.from(p.d);};})()`;
/** A PNG with three colours per pixel and no fourth channel: Apple refuses an icon that has one, even if it is solid. */
function png(px,n,k){const s=n*k,raw=Buffer.alloc((s*3+1)*s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){const v=px[(y/k|0)*n+(x/k|0)],i=y*(s*3+1)+1+x*3;raw[i]=v&255;raw[i+1]=v>>>8&255;raw[i+2]=v>>>16&255;}
  const T=[];for(let i=0;i<256;i++){let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^c>>>1:c>>>1;T[i]=c>>>0;}const crc=b=>{let c=~0;for(const v of b)c=T[(c^v)&255]^c>>>8;return~c>>>0;};
  const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(b.length+8);o.writeUInt32BE(d.length,0);b.copy(o,4);o.writeUInt32BE(crc(b),b.length+4);return o;};
  const h=Buffer.alloc(13);h.writeUInt32BE(s,0);h.writeUInt32BE(s,4);h[8]=8;h[9]=2;return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',h),chunk('sRGB',Buffer.from([0])),chunk('IDAT',zlib.deflateSync(raw,{level:9})),chunk('IEND',Buffer.alloc(0))]);}
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>{console.log('PAGEERROR',e.message);process.exitCode=1;});
  await p.goto('file://'+path.join(ROOT,'index.html')+'?test');await p.waitForFunction(()=>window.Test&&Test.manual);
  for(const[name,night,k]of[['AppIcon.appiconset/AppIcon',false,16],['AppIcon.appiconset/AppIcon-dark',true,16],['Cover.imageset/Cover',false,1]]){
    const px=await p.evaluate(([code,n])=>(0,eval)(code)(n),[paint,night]);if(px.some(v=>v>>>24!==255))throw new Error(name+' has holes');
    const f=path.join(OUT,name+'.png');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,png(px,64,k));console.log(f,fs.statSync(f).size,'bytes');}
  await b.close();})().catch(e=>{console.error(e);process.exit(1);});
