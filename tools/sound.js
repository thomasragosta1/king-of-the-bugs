#!/usr/bin/env node
// node tools/sound.js [moment …] [-v]   one tune in front: plays the worst moments of real play through js/audio/audio.js with a pretend clock (no
//   browser, no sound card, a few seconds) and fails when
//     · more than one whole tune (song, jingle) is in front for longer than .25 seconds, or more than one tune of any kind (an effect with a melody counts) for longer than .8
//     · more than three effects are heard at once
//     · a song starts and is gone again within a second (one that is meant to be that short has `cut`)
//     · a note of a tune that a scene plays, or a signal, is left out, late, cut off or has another pitch
// The moments are recordings of what the game asked for (tools/sound.json: seconds, Music or Sfx, name, options), so they stay as bad as they were.
//   --engine FILE   another audio.js · --log FILE.json [FROM TO]   statistics over a recording · --list
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..'),args=process.argv.slice(2),opt=k=>{const i=args.indexOf(k);return i<0?null:args.splice(i,2)[1];},flag=k=>{const i=args.indexOf(k);return i>=0&&!!args.splice(i,1);};
const ENGINE=opt('--engine')||path.join(ROOT,'js/audio/audio.js'),SR=22050;

// ═════════════ a pretend Web Audio: nothing is heard, but every loudness can be read at any time ═════════════
class Param{constructor(v){this.d=v;this.ev=[];}
  get value(){return this.at(now);}set value(v){this.d=v;this.ev=[];}
  add(e){let i=this.ev.length;while(i&&this.ev[i-1].t>e.t)i--;this.ev.splice(i,0,e);return this;}
  setValueAtTime(v,t){return this.add({k:'set',v,t});}linearRampToValueAtTime(v,t){return this.add({k:'lin',v,t});}exponentialRampToValueAtTime(v,t){return this.add({k:'exp',v,t});}setTargetAtTime(v,t,c){return this.add({k:'to',v,t,c});}
  cancelScheduledValues(t){this.ev=this.ev.filter(e=>e.t<t);return this;}
  at(t){let v=this.d,t0=0,go=null;const cur=x=>go?go.v+(v-go.v)*Math.exp(-(x-t0)/go.c):v;
    for(const e of this.ev){if(e.k==='set'||e.k==='to'){if(e.t>t)break;v=cur(e.t);go=null;t0=e.t;if(e.k==='set')v=e.v;else go=e;}
      else{const a=cur(t0);if(e.t>t){const k=(t-t0)/(e.t-t0);return e.k==='lin'?a+(e.v-a)*k:a*Math.pow(e.v/a,k);}v=e.v;go=null;t0=e.t;}}
    return cur(t);}}
let now=0,sources=[];
const node=o=>Object.assign({connect(to){this.to=to;return to;},disconnect(){},start(t){this.t0=Math.max(now,t||0);if(this.buffer)sources.push(this);},stop(t){this.t1=t===undefined?now:Math.max(now,t);}},o);
class Ctx{constructor(){this.sampleRate=SR;this.state='running';this.destination=node({});}
  get currentTime(){return now;}
  createGain(){return node({gain:new Param(1)});}createOscillator(){return node({frequency:new Param(440),detune:new Param(0),setPeriodicWave(){}});}
  createDelay(){return node({delayTime:new Param(0)});}createBiquadFilter(){return node({frequency:new Param(350),Q:new Param(1)});}createStereoPanner(){return node({pan:new Param(0)});}
  createBufferSource(){return node({buffer:null,playbackRate:new Param(1)});}createConvolver(){return node({});}createWaveShaper(){return node({});}createPeriodicWave(){return{};}
  createBuffer(c,n,sr){const d=Array.from({length:c},()=>new Float32Array(n));return{length:n,sampleRate:sr,duration:n/sr,getChannelData:i=>d[i]};}
  resume(){return Promise.resolve();}suspend(){return Promise.resolve();}close(){return Promise.resolve();}}

/** The game's sound engine with the songs, in a world of its own. */
function engine(file){let tick=null;now=0;sources=[];
  const c=vm.createContext({console,location:{search:'',protocol:'https:'},navigator:{},document:{hidden:false,addEventListener(){}},addEventListener(){},AudioContext:Ctx,OfflineAudioContext:Ctx,performance:{now:()=>now*1000},setTimeout:()=>0,clearTimeout(){},setInterval:f=>{tick=f;return 1;},clearInterval(){},localStorage:{getItem:()=>null}});
  c.window=c;const run=(f,s)=>vm.runInContext(s||fs.readFileSync(f,'utf8'),c,{filename:f});run(path.join(ROOT,'js/core/util.js'));
  run('opts','var Opts={music:.7,sfx:.8,onSilent:true},Main={frame:0};');
  let s=fs.readFileSync(file,'utf8');const k='return{music,sfx,';if(!s.includes(k))throw new Error('audio.js no longer has "'+k+'": this tool looks inside there');
  run(file,s.replace(k,'return{_:{get rig(){return rig;},get cur(){return cur;},get old(){return old;},Player,SONGS,SFX,compile,pitch},'+k.slice(7))+';this.Audio2=Audio2;this.defJingle=defJingle;');
  for(const f of['songs_a','songs_b'])run(path.join(ROOT,'js/audio',f+'.js'));
  // the instruments that scenes and minigames play: taken from their own files, so that they are what the game has
  const S=Object.assign(c.CH11_={},{}),grab=(f,a,b)=>{const t=fs.readFileSync(path.join(ROOT,'js',f),'utf8'),i=t.indexOf(a);if(i<0)throw new Error(f+': no longer has '+a);return t.slice(i,t.indexOf(b,i)+b.length);};
  run('ch11',grab('chapters/ch11.js',"['F5','C6','D6','A5','G5'].forEach(","\n"));run('ch13',grab('chapters/ch13.js',"const HN=","\n").replace('const','var'));run('ch14',grab('chapters/ch14.js',"defJingle('ch14_n5'","\n"));
  const band=/defJingle\(id,Object\.assign\(\{form:\['A'\]\},def\)(,\{[^)]*\})?\)/.exec(fs.readFileSync(path.join(ROOT,'js/mini/cicada.js'),'utf8'));if(!band)throw new Error('cicada.js: MiniFrame.tune has changed');
  c.band=(id,def)=>vm.runInContext(`(id,def)=>defJingle(id,Object.assign({form:['A']},def)${band[1]||''})`,c)(id,def);
  return{c,A:c.Audio2,I:c.Audio2._,band:c.band,tick:()=>tick&&tick()};}

/** Loudness of an effect every 20 milliseconds, as broadcasters count it. */
const curves=new Map();
function curve(buf){if(curves.has(buf))return curves.get(buf);const bi=(x,b,a)=>{const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=b[0]*x[i]+b[1]*x1+b[2]*x2-a[0]*y1-a[1]*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v;}return y;};
  const k=bi(bi(buf.getChannelData(0),[1.53,-2.65,1.17],[-1.664,.712]),[1,-2,1],[-1.99,.99]),W=Math.floor(buf.sampleRate*.02),out=[];for(let i=0;i<k.length;i+=W){let e=0;for(let j=i;j<i+W&&j<k.length;j++)e+=k[j]*k[j];out.push(-.691+10*Math.log10(2*e/W+1e-12));}curves.set(buf,out);return out;}
const db=x=>20*Math.log10(Math.max(1e-6,x));

/** Plays calls [[seconds,'M'|'S',name,options],…] and gives everything that sounded. */
function play(E,calls,sec){const{A,I}=E,notes=new Map(),P=I.Player.prototype,was=P.play,players=[],fx=[];let made=[];
  P.play=function(e,t){if(!notes.has(this)){notes.set(this,[]);players.push(this);this.born=now;}notes.get(this).push([t,e.d*this.c.spb,e.tr,e.n]);};
  const free=P.free;P.free=function(){if(this.freed===undefined)this.freed=now;return free.call(this);};now=.001;A.wake();const mine=()=>{const r=I.rig;for(const s of sources.splice(0)){if(!s.buffer||s.buffer.length<9)continue;const k=Object.keys(r.buffers).find(k=>r.buffers[k]===s.buffer);if(k&&k.startsWith('sfx:'))made.push({n:k.slice(4),t0:s.t0,g:s.to,s,len:s.buffer.duration/s.playbackRate.value,r:s.playbackRate.value,buf:s.buffer});}};
  // calls and the engine's own timer, in the order of time
  const ev=calls.map((c,i)=>[c[0]+.02,i,c]);for(let i=1;i*.06<sec;i++)ev.push([i*.06+.001,1e6,null]);ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const asked=[];
  for(const[t,,c]of ev){if(t>sec)break;now=t;E.c.Main.frame=Math.round(t*60);if(!c)E.tick();else if(c[1]==='M')A.music(c[2],c[3]||{});else{const n0=players.length,old=new Set(I.old);A.sfx(c[2],c[3]||{});made=[];mine();fx.push(...made);asked.push({c,t,fx:made[0],pl:I.old.find(p=>!old.has(p)&&I.SFX[c[2]]&&p.name===I.SFX[c[2]].song)});}mine();if(made.length&&!fx.includes(made[0]))fx.push(...made.splice(0));}
  P.play=was;P.free=free;const songs=players.filter(p=>p.name[0]!=='~'),jing=players.filter(p=>p.name[0]==='~');
  return{sec,notes,songs,jing,fx,asked,rig:I.rig,I};}
const FLOOR=-36,FRONT=9;
/** What is heard at time t: whole tunes and effects with their loudness. */
function heard(R,t){const{I,rig}=R,tunes=[],fx=[];
  for(const p of R.songs.concat(R.jing)){const N=R.notes.get(p),on=N.some(q=>q[3]&&q[0]<=t&&q[0]+q[1]+.05>t);if(!on||t>(p.gone===undefined?1e9:p.gone)||t>=(p.freed===undefined?1e9:p.freed))continue;const jin=p.name[0]==='~',d=jin&&I.SFX[p.name.slice(1)],own=jin&&(d.tune||d.band||!d.duck);
    const g=p.dry.gain.at(t)/(I.SONGS[p.name].vol||1)*(jin?1:rig.duck.gain.at(t)*(p.top&&p.top!==p.dry?p.top.gain.at(t):1));tunes.push({n:p.name,kind:jin?own?'note':'jingle':'song',L:(jin?-11:-17)+db(g)});}
  for(const f of R.fx){if(f.t0>t||f.s.t1!==undefined&&f.s.t1<=t)continue;const c=curve(f.buf),i=Math.floor((t-f.t0)*f.r/.02);if(i>=c.length)continue;const L=c[i]+db(f.g.gain.at(t));if(L>FLOOR)fx.push({n:f.n,L,f});}
  return{tunes:tunes.filter(q=>q.L>FLOOR),fx};}
const melodic=new Map();const tuneful=(I,n)=>{if(!melodic.has(n)){let k=0;for(const L of I.SFX[n].l||[])if(L.n&&L.w!=='noise')k=Math.max(k,new Set(L.n.split(/\s+/).filter(p=>p!=='.')).size);melodic.set(n,k>=3);}return melodic.get(n);};

/** Everything that is wrong with a moment. */
function judge(R,o={}){const S={sec:R.sec,whole:0,all:0,three:0,fx4:0,longWhole:0,longAll:0,most:0,mostFx:0,at:0},out=[];let w=0,a=0;const D=.02,said=[];
  for(let t=.5;t<R.sec;t+=D){const h=heard(R,t),I=R.I,top=Math.max(-99,...h.tunes.map(q=>q.L),...h.fx.filter(f=>tuneful(I,f.n)).map(f=>f.L)),whole=h.tunes.filter(q=>q.kind!=='note'&&q.L>top-FRONT),notes=h.tunes.some(q=>q.kind==='note'&&q.L>top-FRONT)?1:0,tuned=new Set(h.fx.filter(f=>tuneful(I,f.n)&&f.L>top-FRONT).map(f=>f.n)),n=whole.length,all=n+notes+tuned.size;
    const loud=Math.max(-99,...h.fx.map(f=>f.L)),many=h.fx.filter(f=>f.L>loud-12&&f.L>-30).length;S.most=Math.max(S.most,all);S.mostFx=Math.max(S.mostFx,many);if(many>3)S.fx4+=D;if(all>=3)S.three+=D;
    if(n>1){S.whole+=D;w+=D;if(w>S.longWhole){S.longWhole=w;S.wNames=whole.map(q=>q.n).join(' + ');S.wAt=t;}}else w=0;if(all>1){S.all+=D;a+=D;if(a>S.longAll){S.longAll=a;S.aNames=[...whole.map(q=>q.n),...notes?['notes']:[],...tuned].join(' + ');S.aAt=t;}}else a=0;}
  // songs that start and die
  S.short=[];for(const p of R.songs){const N=R.notes.get(p).filter(q=>q[3]),t0=Math.min(...N.map(q=>q[0])),end=Math.min(p.gone===undefined?1e9:p.gone,p.freed===undefined?1e9:p.freed);if(!N.length||t0>=end-.05||t0>R.sec)continue;const life=end-t0,s=R.I.SONGS[p.name];if(life<1&&!(s.cut&&!s.waits&&p.name==='spotted'))S.short.push(p.name+' '+life.toFixed(2));}
  // what must be there
  S.lost=[];for(const q of R.asked){const[,,n,x={}]=q.c,d=R.I.SFX[n];if(!d){S.lost.push('no such sound '+n);continue;}const own=x.tune||d.tune||d.band||o.own&&o.own.test(n),sig=o.signals&&o.signals.has(n);if(!own&&!sig)continue;const at=q.t+(x.in||0),dt=R.asked.find(p=>p!==q&&p.t===q.t&&p.c[2]===n);
    if(d.song){if(!q.pl)S.lost.push(`${n} at ${q.t.toFixed(2)} left out`);else if(Math.abs(q.pl.at-at-.02)>.03)S.lost.push(`${n} late`);else if(q.pl.gone!==undefined&&q.pl.gone<q.pl.at+.6)S.lost.push(`${n} cut off`);}
    else if(!q.fx){if(!dt)S.lost.push(`${n} at ${q.t.toFixed(2)} left out`);}else if(q.fx.t0-at>.01)S.lost.push(`${n} late`);else if(q.fx.s.t1!==undefined&&q.fx.s.t1<q.fx.t0+Math.min(.3,q.fx.len*.6))S.lost.push(`${n} cut off`);else if(own&&Math.abs(q.fx.r-(x.r||1))>.001)S.lost.push(`${n} has another pitch`);}
  return S;}
module.exports={engine,play,judge,heard};

if(require.main===module){
  const SIGNALS=new Set(['spot','alarm','siren','snore','count','go','horn','deny','phone','whistle']),OWN=/^(ch11_n|c13_h|ch14_n|fi_frog|gig |race |muzak|sorting hum)/;
  const log=opt('--log'),v=flag('-v'),bad=[];
  if(log){const from=+(args[0]||0),to=+(args[1]||1e9),sum={};for(const r of JSON.parse(fs.readFileSync(log))){const E=engine(ENGINE),t0=r.f0/60,calls=[];for(const i of r.items){const t=i.f/60-t0;if(t>=from&&t<to&&!(i.k==='song'&&0))calls.push([t-from,i.k==='song'?'M':'S',i.n,i.k==='song'?undefined:{v:i.v,r:i.r,in:+(i.a-i.f/60-(i.k==='jingle'?.02:0)).toFixed(3)||undefined}]);}
      for(const c of r.calls)if(c.c==='M'&&c.n===null&&!c.same&&c.f/60-t0>=from&&c.f/60-t0<to)calls.push([c.f/60-t0-from,'M',null]);calls.sort((a,b)=>a[0]-b[0]);const sec=Math.min(to-from,(r.f1-r.f0)/60-from);const R=play(E,calls.map(c=>[c[0],c[1],c[2],c[3]]),sec),S=judge(R,{own:OWN,signals:SIGNALS});
      for(const k of['sec','whole','all','three','fx4'])sum[k]=(sum[k]||0)+S[k];sum.longWhole=Math.max(sum.longWhole||0,S.longWhole);sum.longAll=Math.max(sum.longAll||0,S.longAll);sum.most=Math.max(sum.most||0,S.most);sum.mostFx=Math.max(sum.mostFx||0,S.mostFx);sum.short=(sum.short||[]).concat(S.short);sum.lost=(sum.lost||[]).concat(S.lost);if(S.longAll===sum.longAll)sum.worst=[S.aNames,(S.aAt+from).toFixed(1)];if(S.longWhole===sum.longWhole)sum.worstWhole=[S.wNames,((S.wAt||0)+from).toFixed(1)];}
    for(const k in sum)if(typeof sum[k]==='number')sum[k]=+sum[k].toFixed(2);sum.shortN=sum.short.length;sum.lostN=sum.lost.length;sum.short=sum.short.slice(0,v?99:6);sum.lost=sum.lost.slice(0,v?99:6);console.log(JSON.stringify(sum));process.exit(0);}
}
