#!/usr/bin/env node
// node tools/sound.js [moment …]   one tune in front: plays the worst moments of real play through js/audio/audio.js with a pretend clock
//   (no browser, no sound card, a few seconds) and fails when
//     · two whole tunes (songs, jingles) are in front for longer than .25 seconds, or two tunes of any kind (an effect with a melody is one too) for longer than .8
//     · more than three effects are heard at once, or a sound that comes again and again gets louder
//     · a song comes up and is gone again within half a second, or a fight's song is late
//     · one of the great jingles isn't heard to its end, or nothing is heard for longer than a breath where a moment says so
//     · a note of a tune that a scene plays, or a signal, is left out, late, cut off or has another pitch
// The moments in tools/sound.json are recordings of what the game asked for (seconds, Music or Sfx, name, options) before anybody
// had manners. They stay as bad as they were; a few more are made up below.
//   --engine FILE   another audio.js   --log FILE.json [FROM TO]   numbers for a longer recording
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
  const grab=(f,a,b)=>{const t=fs.readFileSync(path.join(ROOT,'js',f),'utf8'),i=t.indexOf(a);if(i<0)throw new Error(f+': no longer has '+a);return t.slice(i,t.indexOf(b,i)+b.length);};
  run('ch11',grab('chapters/ch11.js',"['F5','C6','D6','A5','G5'].forEach(","\n"));run('ch13',grab('chapters/ch13.js',"const HN=","\n").replace('const','var'));run('ch14',grab('chapters/ch14.js',"defJingle('ch14_n5'","\n"));
  const band=/defJingle\(id,Object\.assign\(\{form:\['A'\]\},def\)(,\{[^)]*\})?\)/.exec(fs.readFileSync(path.join(ROOT,'js/mini/cicada.js'),'utf8'));if(!band)throw new Error('cicada.js: MiniFrame.tune has changed');
  c.band=(id,def)=>{vm.runInContext(`(id,def)=>defJingle(id,Object.assign({form:['A']},def)${band[1]||''})`,c)(id,def);return id;};
  run('frogs',"const NOTES=['C4','D4','E4','F4','G4','A4','B4','C5'];"+grab('chapters/finds_water.js',"NOTES.forEach((n,i)=>defJingle('fi_frog'","\n"));
  return{c,A:c.Audio2,I:c.Audio2._,band:c.band,tick:()=>tick&&tick()};}

/** Loudness of an effect every 20 milliseconds, as broadcasters count it. */
const curves=new Map();
function curve(buf){if(curves.has(buf))return curves.get(buf);const bi=(x,b,a)=>{const y=new Float32Array(x.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<x.length;i++){const v=b[0]*x[i]+b[1]*x1+b[2]*x2-a[0]*y1-a[1]*y2;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v;}return y;};
  const k=bi(bi(buf.getChannelData(0),[1.53,-2.65,1.17],[-1.664,.712]),[1,-2,1],[-1.99,.99]),W=Math.floor(buf.sampleRate*.02),out=[];for(let i=0;i<k.length;i+=W){let e=0;for(let j=i;j<i+W&&j<k.length;j++)e+=k[j]*k[j];out.push(-.691+10*Math.log10(2*e/W+1e-12));}curves.set(buf,out);return out;}
const db=x=>20*Math.log10(Math.max(1e-6,x));

/** Plays calls [[seconds,'M'|'S',name,options],…] and gives everything that sounded. */
function play(E,calls,sec){const{A,I}=E,notes=new Map(),P=I.Player.prototype,was=P.play,players=[],fx=[];let made=[];
  P.play=function(e,t){if(!notes.has(this)){notes.set(this,[]);players.push(this);this.born=now;}notes.get(this).push([t,e.d*this.c.spb,e.tr,e.n]);};
  const free=P.free;P.free=function(){if(this.freed===undefined)this.freed=now;return free.call(this);};now=.001;A.wake();const bus=.8*Math.pow(.8,1.6);const mine=()=>{const r=I.rig;for(const s of sources.splice(0)){if(!s.buffer||s.buffer.length<9)continue;const k=Object.keys(r.buffers).find(k=>r.buffers[k]===s.buffer);if(k&&k.startsWith('sfx:'))made.push({n:k.slice(4),t0:s.t0,g:s.to,s,len:s.buffer.duration/s.playbackRate.value,r:s.playbackRate.value,buf:s.buffer});}};
  // calls and the engine's own timer, in the order of time
  const ev=calls.map((c,i)=>[c[0]+.02,i,c]);for(let i=1;i*.06<sec;i++)ev.push([i*.06+.001,1e6,null]);ev.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const asked=[];
  for(const[t,,c]of ev){if(t>sec)break;now=t;E.c.Main.frame=Math.round(t*60);if(!c)E.tick();else if(c[1]==='M')A.music(c[2],c[3]||{});else{const n0=players.length,old=new Set(I.old);A.sfx(c[2],c[3]||{});made=[];mine();fx.push(...made);asked.push({c,t,fx:made[0],pl:I.old.find(p=>!old.has(p)&&I.SFX[c[2]]&&p.name===I.SFX[c[2]].song)});}mine();if(made.length&&!fx.includes(made[0]))fx.push(...made.splice(0));}
  P.play=was;P.free=free;const songs=players.filter(p=>p.name[0]!=='~'),jing=players.filter(p=>p.name[0]==='~');
  return{sec,notes,songs,jing,fx,asked,rig:I.rig,I,bus};}
const FLOOR=-36,FRONT=9;
/** What is heard at time t: whole tunes and effects with their loudness. */
function heard(R,t){const{I,rig}=R,tunes=[],fx=[],bus=db(rig.sfx.gain.at(t)/R.bus);
  for(const p of R.songs.concat(R.jing)){const N=R.notes.get(p),on=N.some(q=>q[3]&&q[0]<=t&&q[0]+Math.min(q[1],1.2)+.05>t);if(!on||t>(p.gone===undefined?1e9:p.gone)||t>=(p.freed===undefined?1e9:p.freed))continue;const jin=p.name[0]==='~',d=jin&&I.SFX[p.name.slice(1)],own=jin&&(d.tune||d.band||!d.duck);
    const g=p.dry.gain.at(t)/(I.SONGS[p.name].vol||1)*(jin?1:rig.duck.gain.at(t)*(p.top&&p.top!==p.dry?p.top.gain.at(t):1));tunes.push({n:p.name,kind:jin?own?'note':'jingle':'song',L:(jin?-11+bus:-17)+db(g*(jin&&d.band&&rig.band?rig.band.gain.at(t):1))});}
  for(const f of R.fx){if(f.t0>t||f.s.t1!==undefined&&f.s.t1<=t)continue;const c=curve(f.buf),i=Math.floor((t-f.t0)*f.r/.02);if(i>=c.length)continue;const L=c[i]+bus+db(f.g.gain.at(t));if(L>FLOOR)fx.push({n:f.n,L,f});}
  return{tunes:tunes.filter(q=>q.L>FLOOR),fx};}
const melodic=new Map();const tuneful=(I,n)=>{if(!melodic.has(n)){let k=0;for(const L of I.SFX[n].l||[])if(L.n&&L.w!=='noise')k=Math.max(k,new Set(L.n.split(/\s+/).filter(p=>p!=='.')).size);melodic.set(n,k>=3);}return melodic.get(n);};

/** The longest time between a and b in which ok(what is heard) is not true: [seconds, from when]. */
function gap(R,a,b,ok){let best=[0,a],from=null;for(let t=a;t<b;t+=.02){if(ok(heard(R,t)))from=null;else{if(from===null)from=t;if(t-from>best[0])best=[t-from,from];}}return best;}
/** Everything that is wrong with a moment. */
function judge(R,o={}){const S={sec:R.sec,whole:0,all:0,three:0,fx4:0,longWhole:0,longAll:0,most:0,mostFx:0,at:0},out=[];let w=0,a=0;const D=.02,said=[];
  for(let t=.5;t<R.sec;t+=D){const h=heard(R,t),I=R.I,top=Math.max(-99,...h.tunes.map(q=>q.L),...h.fx.filter(f=>tuneful(I,f.n)).map(f=>f.L)),whole=h.tunes.filter(q=>q.kind!=='note'&&q.L>top-FRONT),notes=h.tunes.some(q=>q.kind==='note'&&q.L>top-FRONT)?1:0,tuned=new Set(h.fx.filter(f=>tuneful(I,f.n)&&f.L>top-FRONT).map(f=>f.n)),n=whole.length,all=n+notes+tuned.size;
    const loud=Math.max(-99,...h.fx.map(f=>f.L)),many=h.fx.filter(f=>f.L>loud-12&&f.L>-30).length;S.most=Math.max(S.most,all);S.mostFx=Math.max(S.mostFx,many);if(many>3)S.fx4+=D;if(all>=3)S.three+=D;
    if(n>1){S.whole+=D;w+=D;if(w>S.longWhole){S.longWhole=w;S.wNames=whole.map(q=>q.n).join(' + ');S.wAt=t;}}else w=0;if(all>1){S.all+=D;a+=D;if(a>S.longAll){S.longAll=a;S.aNames=[...whole.map(q=>q.n),...notes?['notes']:[],...tuned].join(' + ');S.aAt=t;}}else a=0;}
  // songs that start and die
  S.short=[];for(const p of R.songs){const N=R.notes.get(p).filter(q=>q[3]),t0=Math.min(...N.map(q=>q[0])),end=Math.min(p.gone===undefined?1e9:p.gone,p.freed===undefined?1e9:p.freed);if(!N.length||t0>=end-.05||t0>R.sec)continue;let up=null,life=0;for(let t=t0;t<Math.min(end,t0+3);t+=.02){const g=p.dry.gain.at(t)/(R.I.SONGS[p.name].vol||1);if(g>.7){if(up===null)up=t;life=t-up;}else if(up!==null)break;}if(up!==null&&life>=.08&&life<.5)S.short.push(`${p.name} at ${t0.toFixed(2)} for ${life.toFixed(2)}`);}
  // what must be there
  S.lost=[];for(const q of R.asked){const[,,n,x={}]=q.c,d=R.I.SFX[n];if(!d){S.lost.push('no such sound '+n);continue;}const own=x.tune||d.tune||d.band||o.own&&o.own.test(n),sig=o.signals&&o.signals.has(n);if(!own&&!sig)continue;const at=q.t+(x.in||0),dt=R.asked.find(p=>p!==q&&p.t===q.t&&p.c[2]===n&&((p.c[3]||{}).in||0)===(x.in||0)&&(p.c[3]||{}).r===x.r);
    if(d.song){if(!q.pl)S.lost.push(`${n} at ${q.t.toFixed(2)} left out`);else if(Math.abs(q.pl.at-at-.02)>.03)S.lost.push(`${n} late`);else if(q.pl.gone!==undefined&&q.pl.gone<q.pl.at+.6)S.lost.push(`${n} cut off`);}
    else if(!q.fx){if(!dt)S.lost.push(`${n} at ${q.t.toFixed(2)} left out`);}else if(q.fx.t0-at>.01)S.lost.push(`${n} late`);else if(q.fx.s.t1!==undefined&&q.fx.s.t1<q.fx.t0+Math.min(.3,q.fx.len*.6))S.lost.push(`${n} cut off`);else if(own&&Math.abs(q.fx.r-(x.r||1))>.001)S.lost.push(`${n} has another pitch`);}
  return S;}
module.exports={engine,play,judge,heard};


// ═════════════ moments that are made up ═════════════
const some=(n,f)=>Array.from({length:n},(_,i)=>f(i)),EXTRA=E=>({
  doors:{what:'Running through four doors in three seconds',sec:9,calls:[[0,'M','mosswick'],[1,'S','door'],[1.2,'M','shop'],[1.5,'S','door'],[1.7,'M','mosswick'],[2.1,'S','door'],[2.3,'M','lab'],[2.6,'S','door'],[2.8,'M','mosswick']]},
  onthespot:{what:'Three songs asked for in a tenth of a second, then a fight',sec:7,calls:[[0,'M','woods'],[2,'M','pond'],[2.03,'M',null],[2.08,'M','sad'],[4,'M','battle']],only:['woods','sad','battle']},
  flood:{what:'Twelve effects in a second, and signals among them',sec:4,calls:[[0,'M','trainer'],...['slash','hit','spores','explode','bite','splash','thunder','crit','whoosh','super','clang','faint'].map((n,i)=>[1+i*.08,'S',n]),[1.3,'S','spot'],[1.62,'S','alarm'],[1.7,'S','tick',{must:1}]]},
  hammer:{what:'The same sound twelve times a second',sec:4,calls:[[0,'M','trainer'],...some(24,i=>[1+i*.083,'S','bell'])],same:'bell'},
  gig:{what:'A band that a minigame plays beat by beat, with a catch and a chapter on top',sec:12,calls:[...some(20,i=>[1+i*.5,'S',E.band('gig beat '+i%4,{bpm:120,key:'G',beats:1,tracks:{d:{kit:1,vol:.6},b:{inst:'bass',at:'E1',vol:.5}},A:{bars:1,ch:'G',d:{K:'X...',H:'x.x.'},b:'b b'}})]),...some(38,i=>[1.02+i*.25,'S',E.band('gig lead '+i%5,{bpm:120,key:'G',beats:1,tracks:{l:{inst:'saw',vol:.6}},A:{bars:1,ch:'G',l:['G4','B4','D5','E5','D5'][i%5]+' .'}}),{v:.9}]),[3,'S','caught'],[7,'S','quest'],[7.5,'S','chapter']]},
  bells:{what:'Eight bells, all asked for at once, over a song and a fight',sec:7,calls:[[0,'M','desert'],...some(8,i=>[1.5,'S','bell',{v:.55,r:Math.pow(2,[0,4,7,12,7,4,2,0][i]/12),in:i*.3,tune:1}]),[1.6,'S','fanfare'],[2,'S','explode'],[2.2,'S','hit'],[2.4,'S','crit'],[2.6,'S','slash']]},
  frogs:{what:'Eight frogs, played fast',sec:7,calls:[[0,'M','lilyport'],...some(16,i=>[1+i*.18,'S','fi_frog'+[0,2,4,5,7,5,4,2][i%8]])]},
  behind:{what:'A heal that waits behind a level-up, and then a fight',sec:4,calls:[[0,'M','woods'],[1,'S','levelup'],[1.84,'S','heal'],[1.87,'M','battle']]},
  behind2:{what:'Caught, a present that waits, and a chapter',sec:10,calls:[[0,'M','woods'],[1.5,'S','caught'],[4.3,'S','fanfare'],[4.4,'S','chapter']],whole:['chapter']},
  behind3:{what:'A level-up, a heal that waits, and the next level-up',sec:6,calls:[[0,'M','woods'],[1.5,'S','levelup'],[2.34,'S','heal'],[2.45,'S','levelup']],gap:.7},
  back:{what:'A note cuts a long jingle short: the song comes back after the note, not after the jingle',sec:7,calls:[[0,'M','woods'],[1,'S','evolve'],[2,'S','ch11_n0']],gap:.7},
  king:{what:'King lands: his bloom, asked for together with the song of the last fight, and again a moment later',sec:9,calls:[[0,'M',null],[1,'S','bloom'],[1,'M','finalking'],[1.01,'S','bloom'],[2.5,'S','coin']],whole:['bloom'],late:1,gap:.7},
  winks:{what:'The sound comes back into the world, and with it her song',sec:9,calls:[[0,'M','winks'],[1,'M',null],[2,'S','bloom'],[2.35,'M','winks']],whole:['bloom'],late:1},
  ahead:{what:'Four of the same, asked for all at once: each has its turn',sec:3,calls:[[0,'M','woods'],...some(4,i=>[1,'S','open',{v:.4,in:i*.07,r:1+i*.12}])],each:4},
  soft:{what:'The sounds turned down to .2: the song plays on',sec:5,opts:{sfx:.2},calls:[[0,'M','woods'],[1,'S','fanfare'],[3.2,'S','ch11_n0']],gap:.1},
  inout:{what:'In and out of the same door every 1.3 seconds: no scrap of a song at full loudness',sec:14,calls:some(10,i=>[i*1.3,'M',i%2?'shop':'mosswick'])},
  chimes:{what:'A tune on a chime while things happen',sec:7,calls:[[0,'M','night'],...some(12,i=>[1+i*.27,'S','chime',{r:Math.pow(2,[0,4,7,9,7,5,4,0,2,4,2,0][i]/12),tune:1}]),[2,'S','grass'],[2.1,'S','splash'],[2.3,'S','thud'],[3,'S','door']]}});
if(require.main===module){
  const SIGNALS=new Set(['spot','alarm','siren','snore','count','go','horn','deny','phone','whistle']),OWN=/^(ch11_n|c13_h|ch14_n|fi_frog|gig |race |muzak|sorting hum)/,log=opt('--log'),v=flag('-v');
  if(log){const from=+(args[0]||0),to=+(args[1]||1e9),sum={};for(const r of JSON.parse(fs.readFileSync(log))){const E=engine(ENGINE),t0=r.f0/60,calls=[];for(const i of r.items){const t=i.f/60-t0;if(t>=from&&t<to&&!(i.k==='song'&&0))calls.push([t-from,i.k==='song'?'M':'S',i.n,i.k==='song'?undefined:{v:i.v,r:i.r,in:+(i.a-i.f/60-(i.k==='jingle'?.02:0)).toFixed(3)||undefined}]);}
      for(const c of r.calls)if(c.c==='M'&&c.n===null&&!c.same&&c.f/60-t0>=from&&c.f/60-t0<to)calls.push([c.f/60-t0-from,'M',null]);calls.sort((a,b)=>a[0]-b[0]);const sec=Math.min(to-from,(r.f1-r.f0)/60-from);const R=play(E,calls.map(c=>[c[0],c[1],c[2],c[3]]),sec),S=judge(R,{own:OWN,signals:SIGNALS});
      for(const k of['sec','whole','all','three','fx4'])sum[k]=(sum[k]||0)+S[k];sum.longWhole=Math.max(sum.longWhole||0,S.longWhole);sum.longAll=Math.max(sum.longAll||0,S.longAll);sum.most=Math.max(sum.most||0,S.most);sum.mostFx=Math.max(sum.mostFx||0,S.mostFx);sum.short=(sum.short||[]).concat(S.short);sum.lost=(sum.lost||[]).concat(S.lost);if(S.longAll===sum.longAll)sum.worst=[S.aNames,(S.aAt+from).toFixed(1)];if(S.longWhole===sum.longWhole)sum.worstWhole=[S.wNames,((S.wAt||0)+from).toFixed(1)];}
    for(const k in sum)if(typeof sum[k]==='number')sum[k]=+sum[k].toFixed(2);sum.shortN=sum.short.length;sum.lostN=sum.lost.length;sum.short=sum.short.slice(0,v?99:6);sum.lost=sum.lost.slice(0,v?99:6);console.log(JSON.stringify(sum));process.exit(0);}

  const t0=Date.now(),names=Object.keys(Object.assign({},JSON.parse(fs.readFileSync(path.join(__dirname,'sound.json'),'utf8')),EXTRA({band:x=>x}))).filter(n=>!args.length||args.includes(n));let bad=0;
  const say=(ok,name,what,why)=>{if(!ok)bad++;console.log(`  ${ok?'ok    ':'FAILED'} ${name.padEnd(11)}${what}${why?'\n                      '+why:''}`);};
  for(const n of names){const E=engine(ENGINE),m=JSON.parse(fs.readFileSync(path.join(__dirname,'sound.json'),'utf8'))[n]||EXTRA(E)[n];Object.assign(E.c.Opts,m.opts);const R=play(E,m.calls,m.sec),S=judge(R,{own:OWN,signals:SIGNALS}),why=[];
    for(const w of m.whole||[]){const p=R.jing.find(p=>p.name==='~'+w),N=p&&R.notes.get(p).filter(q=>q[3]),last=p&&Math.max(...E.I.compile(p.name).ev.map(e=>p.at+e.t*p.c.spb));if(!p)why.push(w+' never came');else if(!(N.length&&(p.gone===undefined||p.gone>last)))why.push(`${w} was cut off after ${(p.gone-p.at).toFixed(2)} of ${(last-p.at).toFixed(2)} s`);}
    if(m.gap){const t0=m.calls.find(c=>c[1]==='S')[0]+.05,g=gap(R,t0,m.sec,h=>m.opts?h.tunes.some(q=>q.kind==='song'):h.tunes.length);if(g[0]>m.gap)why.push(`${m.opts?'no song':'nothing is heard'} for ${g[0].toFixed(2)} s from ${g[1].toFixed(2)}`);}
    if(m.each&&R.fx.filter(f=>f.n==='open'&&!(f.s.t1<f.t0+.06)).length!==m.each)why.push('not every one of them is heard');
    if(!m.opts&&S.longWhole>.25)why.push(`two whole tunes for ${S.longWhole.toFixed(2)} s: ${S.wNames}`);if(!m.opts&&S.longAll>.8)why.push(`two tunes for ${S.longAll.toFixed(2)} s: ${S.aNames}`);
    if(S.fx4>.1)why.push(`${S.mostFx} effects at once, more than three for ${S.fx4.toFixed(2)} s`);if(S.short.length)why.push('came and died: '+S.short.join(', '));
    if(S.lost.length)why.push(`${S.lost.length} notes or signals wrong: ${S.lost.slice(0,3).join(', ')}`);
    for(const c of m.calls)if(c[1]==='M'&&c[2]&&R.I.SONGS[c[2]].cut&&!R.I.SONGS[c[2]].waits&&!m.late&&!m.calls.some(q=>q[1]==='M'&&q!==c&&q[0]>=c[0]&&q[0]<c[0]+.3)&&c[0]>0){const p=R.songs.find(p=>p.name===c[2]&&p.at>=c[0]);if(!p||p.at>c[0]+.15)why.push(`${c[2]} is late`);}
    if(m.only){const other=R.songs.filter(p=>!m.only.includes(p.name)&&heard(R,p.at+.1).tunes.some(q=>q.n===p.name));if(other.length)why.push('should never have started: '+other.map(p=>p.name).join(', '));}
    if(m.same){const lev=t=>10*Math.log10(heard(R,t).fx.reduce((a,f)=>a+Math.pow(10,f.L/10),1e-9)),top=(a,b)=>{let x=-99;for(let t=a;t<b;t+=.01)x=Math.max(x,lev(t));return x;},one=top(1,1.08),all=top(1.5,3.1);if(all>one)why.push(`gets louder and louder: ${(all-one).toFixed(1)} dB`);}
    say(!why.length,n,m.what,why.join('\n                      '));}
  // a game that listens to the song's beat: a jingle silences the song, but it goes on in time
  if(!args.length){const E=engine(ENGINE),R=play(E,[[0,'M','mosswick']],1),A=E.A,go=t=>{for(let x=Math.ceil((now+.001)/.06)*.06;x<t;x+=.06){now=x;E.tick();}now=t;};
    const b0=A.beat(),n0=now;A.sfx('fanfare');go(n0+1);const quiet=E.I.cur.player?E.I.cur.player.dry.gain.at(now)<.01:false;go(n0+6);const b1=A.beat(),spb=E.I.compile('mosswick').spb,off=Math.abs(b1-b0-6/spb)*spb;
    say(quiet&&off<.001,'beat','Whoever plays along with a song stays in time through a jingle',[!quiet&&'the song sounds on under the jingle',off>=.001&&`off by ${off.toFixed(3)} s`].filter(Boolean).join(', '));
    A.music('woods',{restart:true});const w=E.I.cur&&E.I.cur.player;say(!!w&&w.at-now<.1,'restart','A song that is started with restart starts at once','');}
  console.log(bad?`\n${bad} of ${names.length+(args.length?0:2)} moments are a mess.`:`\nOne tune at a time (${((Date.now()-t0)/1000).toFixed(1)} s).`);process.exit(bad?1:0);
}
