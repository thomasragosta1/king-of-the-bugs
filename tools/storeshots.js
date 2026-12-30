// node tools/storeshots.js [folder] [--only 2,5] [--large] [--sideways]  → the pictures for the App Store, into docs/store. About 20 s.
// The real game in Chromium, told that it is the app on an iPhone: touch controls, the safe areas of that phone, no status bar (the app hides it).
// Every picture is a moment that can really happen: the same map, bugs, levels and words. Nothing is painted over it or moved around afterwards.
// Chance is seeded and frames are counted, so the same game gives the same files, byte for byte.
//   (nothing)    1206×2622, 402×874 points: "iPhone with Dynamic Island (medium display)", the one size Apple insists on
//   --large      1320×2868, 440×956 points: the large display, into docs/store/large
//   --sideways   the same moments with the phone on its side, into docs/store/sideways (with --large: 2868×1320)
// Look at every picture at full size before it goes anywhere. Which moment is which: PICTURES, below. Nothing after chapter 8. The words for the store: docs/app-store.md.
const fs=require('fs'),path=require('path'),http=require('http'),zlib=require('zlib');const {chromium}=require('playwright');
const ROOT=path.resolve(__dirname,'..'),args=process.argv.slice(2),has=k=>args.includes(k),at=args.indexOf('--only');
const only=at<0?null:String(args[at+1]).split(','),large=has('--large'),side=has('--sideways');
const folder=args.find((a,i)=>!a.startsWith('--')&&!(at>=0&&i===at+1))||path.join(ROOT,'docs/store',large?'large':'',side?'sideways':'');
/** The phone: size in points, and how much of it is under the camera and the home bar */
const PHONE=large?{w:440,h:956,top:62,bottom:34,sides:62,low:20}:{w:402,h:874,top:62,bottom:34,sides:62,low:20};

/** Somebody who fishes well (tools/fishhands.js) */
const hands=require('./fishhands.js').page;

// ═════════ the moments ═════════
// Each one is a piece of code that runs in the page, with the helpers of TOOLS. It stops the game at the frame that gets its picture taken.
const TOOLS=`
/** A place in the game. The arrow of the guide is off (Options → Guide → Goals only): the goal stays, and nothing yellow stands in front of the people */
const place=async o=>{Test.fast=false;await Test.start(Object.assign({frames:3},o,{flags:Object.assign({woke:1,gotStarter:1,dressed:1,metPip:1,hasNet:1,firstCatch:1,c1_done:1,humTold:1,tipNet:1},o.flags),items:{bugnet:1,crumbrod:1}}));G.name='ROBIN';Input.mode='touch';Opts.arrows=false;await Test.run((o.frames||3)-3);};
const until=async(what,most=9000)=>{for(let i=0;i<most;i++){if(what())return;await Test.run(1);}throw new Error('waited in vain for '+what);};
/** Steps, one after the other, so that your bug walks behind you */
const walk=async(...way)=>{const p=World.player;for(const d of way){Input.press(d,'touch');await until(()=>p.moving);Input.release(d);await until(()=>!p.moving);}await Test.run(20);};
`;
const PICTURES={
  // Mossy Woods, chapter 1: wild bugs there are level 4 to 7, a chrysalis opens at 7. HUM 45: two perfect hits with FLYING on BEETLE (20 each), and one taken
  '1-battle':`await place({map:'mossywoods',x:28,y:27,party:[['monarch',9],['stag',9]]});
    const[me]=G.party;me.xp=Math.round(xpNext(9)*.55);G.stats.battles=9;G.seen.stag=3;Scenes.push('battle',{kind:'wild',hum:45,team:[['stag',7]],bg:'forest'});await until(()=>Scenes.top.menu);
    const B=Scenes.top;for(const[who,f,hp]of[['foe',B.F.d,.4],['mine',B.F.a,.8]]){f.hp=Math.round(f.max*hp);const h=f.hp/f.max;Object.assign(B.sp[who],{hp:h,hpTo:h,ghost:h});}await Test.run(40);`,
  // the first morning after chapter 1: on the green in Mosswick, on the way to the boardwalk
  '2-mosswick':`await place({map:'mosswick',x:30,y:25,dir:'left',quest:'c2',party:[['ladybug',9]],flags:{chapter:2},frames:240});await walk('left','left','left');`,
  // Way Up High, chapter 4: somebody very large is hiding
  '3-tulip':`await place({map:'high',x:11,y:36,dir:'left',quest:'c4_tiny',party:[['ladybug',18],['monarch',18]],flags:{chapter:4,c4_in:1,c4_hello:1,c4_thorns:1},frames:120});
    await Test.press('a');Input.mode='touch';await until(()=>Dialog.active&&Dialog.active.n>=Dialog.len(Dialog.active));await Test.run(20);`,
  // a dragonfly. The nymph is from the pond in chapter 2 and grows up at level 26: whoever has one had the other, so the page shows both
  '4-bugdex':`await place({map:'mosswick',x:27,y:25,party:[['ladybug',18]]});for(const id of['larva','dragonfly']){G.seen[id]=3;G.caught[id]=1;}Scenes.push('dexentry',{id:'dragonfly'});await Test.run(60);`,
  // Lilyport in the evening, chapter 2: under water, with half the harbor on the string, and somebody else is just about to grab hold
  '5-fishing':`await place({map:'lilyport',x:39,y:27,dir:'left',quest:'c2_ropes',party:[['ladybug',12]],flags:{chapter:2},frames:33});(${hands})();
    School.list=[['raft',36,27,.9],['bellspider',35,29,.7],['whirligig',34,26,.6]].map(([id,x,y,u])=>School.make({k:'bug',id,lv:9,u},x*TS+8,y*TS+8,{a:1,rest:1e9,life:1e9}));School._look=1e9;
    Object.assign(Fish.log(),{casts:9,dives:2});setFlag('big_next',99);for(let i=0;i<22;i++)Math.random();Fish.cast();await until(()=>Scenes.is('dive')&&Scenes.top.open>=16);
    // a thumb on the pad: round and round, and still when somebody has to make up its mind
    const pad=document.getElementById('pad'),r=pad.getBoundingClientRect(),d=Scenes.top.d,mind=Hands.make('good');let a=0,k='pointerdown';pad.setPointerCapture=()=>{};
    await until(()=>{const v=mind(d).v||0;a+=v/60*Math.PI*2;pad.dispatchEvent(new PointerEvent(k,{clientX:r.left+r.width*(.5+Math.cos(a)*.3),clientY:r.top+r.height*(.5+Math.sin(a)*.3),pointerId:5,pointerType:'touch',cancelable:true}));k='pointermove';if(d.st!=='dive')throw new Error('only '+d.chain.length+' on the string');return d.chain.length>3&&d.y>200&&d.t-d.last>30&&d.bugs.some(b=>(b.st==='go'||b.st==='see'||b.mind>.3)&&Math.abs(b.y-d.y)<80);});`,
  // the gig, chapter 4. Somebody plays it, and hits every note
  '6-gig':`await place({map:'high',x:11,y:36,party:[['ladybug',18]]});Scenes.push('cicada',{});await Test.run(30);await Test.tap(240,384);const g=Scenes.top.go,L=['left','down','up','right'];
    await until(()=>{const n=g.notes.find(n=>!n.st&&!n.auto&&n.f===g.f+1),e=g.notes.find(n=>n.st===1&&n.f+n.len+3===g.f);if(n)Input.press(L[n.lane],'touch');if(e)Input.release(L[e.lane]);return g.f>=11*112+60;});`,
  // chapter 8, the one night in Mushi City
  '7-mushicity':`await place({map:'mushicity',x:71,y:56,quest:'c8_lab',party:[['firefly',36],['monarch',35]],flags:{chapter:8}});await walk('left','left');await Test.run(144);`,
};

// ═════════ a small PNG ═════════
const CRC=Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^i>>>1:i>>>1;return i>>>0;}),crc=b=>{let c=~0;for(const v of b)c=CRC[(c^v)&255]^c>>>8;return~c>>>0;};
/** A PNG of 8 bits a channel → {w,h,px} with three bytes per pixel */
function unpack(b){let i=8,w=0,h=0,n=0;const data=[];while(i<b.length){const len=b.readUInt32BE(i),t=b.toString('latin1',i+4,i+8),d=b.subarray(i+8,i+8+len);if(t==='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);n={2:3,6:4}[d[9]];if(d[8]!==8||!n||d[12])throw new Error('not a PNG this can read');}else if(t==='IDAT')data.push(d);i+=len+12;}
  const raw=zlib.inflateSync(Buffer.concat(data)),s=w*n,px=Buffer.alloc(w*h*3);let up=Buffer.alloc(s);
  for(let y=0;y<h;y++){const f=raw[y*(s+1)],row=raw.subarray(y*(s+1)+1,(y+1)*(s+1));for(let x=0;x<s;x++){const a=x<n?0:row[x-n],u=up[x],c=x<n?0:up[x-n];let p=0;if(f===1)p=a;else if(f===2)p=u;else if(f===3)p=a+u>>1;else if(f===4){const A=Math.abs(u-c),U=Math.abs(a-c),C=Math.abs(a+u-2*c);p=A<=U&&A<=C?a:U<=C?u:c;}row[x]=row[x]+p;}
    for(let x=0;x<w;x++){if(n===4&&row[x*4+3]!==255)throw new Error('a see-through pixel at '+x+','+y);row.copy(px,(y*w+x)*3,x*n,x*n+3);}up=row;}
  return{w,h,px};}
/** Three colors a pixel and no fourth channel: Apple takes no picture that has one, even if it is solid. Not a single pixel changes. Every line gets the filter that leaves the smallest numbers */
function pack({w,h,px}){const s=w*3,out=Buffer.alloc((s+1)*h),tries=[0,1,2,3,4].map(()=>Buffer.alloc(s)),zero=Buffer.alloc(s);
  for(let y=0;y<h;y++){const row=px.subarray(y*s,y*s+s),up=y?px.subarray((y-1)*s,y*s):zero;let best=0,least=Infinity;
    for(let f=0;f<5;f++){const t=tries[f];let sum=0;for(let x=0;x<s;x++){const a=x<3?0:row[x-3],u=up[x],c=x<3?0:up[x-3];let p=0;if(f===1)p=a;else if(f===2)p=u;else if(f===3)p=a+u>>1;else if(f===4){const A=Math.abs(u-c),U=Math.abs(a-c),C=Math.abs(a+u-2*c);p=A<=U&&A<=C?a:U<=C?u:c;}const v=row[x]-p&255;t[x]=v;sum+=v<128?v:256-v;}if(sum<least){least=sum;best=f;}}
    out[y*(s+1)]=best;tries[best].copy(out,y*(s+1)+1);}
  const chunk=(t,d)=>{const b=Buffer.concat([Buffer.from(t),d]),o=Buffer.alloc(b.length+8);o.writeUInt32BE(d.length,0);b.copy(o,4);o.writeUInt32BE(crc(b),b.length+4);return o;},head=Buffer.alloc(13);head.writeUInt32BE(w,0);head.writeUInt32BE(h,4);head[8]=8;head[9]=2;
  return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',head),chunk('sRGB',Buffer.from([0])),chunk('IDAT',zlib.deflateSync(out,{level:9,memLevel:9})),chunk('IEND',Buffer.alloc(0))]);}

// ═════════ taking them ═════════
const TYPES={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2'};
/** Before the page starts: chance that always comes out the same, and an app to talk to (docs/APP.md) */
const APP=`{let a=12345;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};window.__APP__={pretend:true,v:1,version:'1.0',build:'1',store:{},cloud:{}};window.webkit={messageHandlers:{app:{postMessage:async()=>true}}};}`;
(async()=>{
  const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u.endsWith('/')?u+'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);});
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const browser=await chromium.launch(),D=PHONE,[w,h]=side?[D.h,D.w]:[D.w,D.h];let bad=0;fs.mkdirSync(folder,{recursive:true});
  for(const name in PICTURES){if(only&&!only.includes(name[0]))continue;
    const c=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:3,isMobile:true,hasTouch:true}),p=await c.newPage(),wrong=m=>{bad++;console.log('  '+name+': '+m);};
    p.on('pageerror',e=>wrong(e.message));p.on('console',m=>{if(m.type()==='error')wrong(m.text());});
    await(await c.newCDPSession(p)).send('Emulation.setSafeAreaInsetsOverride',{insets:side?{top:0,left:D.sides,right:D.sides,bottom:D.low}:{top:D.top,left:0,right:0,bottom:D.bottom}});
    await p.addInitScript(APP);await p.goto(`http://127.0.0.1:${srv.address().port}/?test`);await p.waitForFunction(()=>window.Test&&Test.manual&&document.fonts.status==='loaded');
    try{await p.evaluate(`(async()=>{${TOOLS}${PICTURES[name]}\nTouch.sync();Main.draw();})()`);
      const im=unpack(await p.screenshot()),f=path.join(folder,name+'.png');if(im.w!==w*3||im.h!==h*3)wrong(`${im.w}×${im.h} instead of ${w*3}×${h*3}`);fs.writeFileSync(f,pack(im));console.log(`${f}  ${im.w}×${im.h}  ${Math.round(fs.statSync(f).size/1024)} KB`);}
    catch(e){wrong(e.message);}
    await c.close();}
  await browser.close();srv.close();process.exitCode=bad?1:0;})().catch(e=>{console.error(e);process.exit(2);});
