// node tools/snap.js out.png '{"map":"mosswick","x":5,"y":6}' ['js to run after start, async, has Test']  → screenshot of the game (480×432 ×2)
const {chromium}=require('playwright');const path=require('path');
(async()=>{const[,,out,start,js,scale]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:864},deviceScaleFactor:1});let bad=0;
p.on('pageerror',e=>{bad++;console.log('PAGEERROR',e.message)});p.on('console',m=>{if(m.type()!=='log'||!/^\s*$/.test(m.text()))console.log('['+m.type()+']',m.text())});
await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?test'+(process.env.TESTMAP?'&testmap':'')+(process.env.TOUCH?'&touch':''));await p.waitForFunction(()=>window.Test&&Test.manual);
const r=await p.evaluate(async([s,j])=>{if(s)await Test.start(JSON.parse(s));if(j){const f=new (Object.getPrototypeOf(async function(){}).constructor)(j);const v=await f();if(Test.manual)Main.draw();return v;}},[start,js]);
if(r!==undefined)console.log(JSON.stringify(r,null,1));if(out&&out!=='-')await p.screenshot({path:out});await b.close();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(2)});
