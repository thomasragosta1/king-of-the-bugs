'use strict';
// ─────────────────────────────────────────────────────────────
// dungball.js — 'dungball' (chapter 10), THE ROLLING EXAM.
// Push every ball into a hole. Five small rooms, unlimited undo.
//   Scenes.push('dungball',{must:true,level:1..5}) → {win,score,max}
//   level = room to start in; finishing the last room wins. With must, every room you finish is remembered and saved (flag c10_room), so nobody rolls a room twice.
// From room two on, the ball that lies closest to a hole has to go the other way first: whoever pushes straight for
// the holes gets through at most one try in four (node tools/minis_u3.js --only dungball, after any change to a board).
// Nobody says that a ball is lost, that slopes only go down or that dew is slippery: one push shows it.
// Rolling (the rules, no drawing) is global so tests can solve the rooms.
// ─────────────────────────────────────────────────────────────

const Rolling=(()=>{
  // # wall   . floor   @ beetle   o ball   u hole   ~ dew (balls keep going)
  // < > ^ v slope: a ball rolls that way until it is off the slope, and never goes up it. Beetles walk anywhere.
  const ROOMS=[
    {name:'THE EASY ONE',par:7,rows:['#######','#@....#','#.o...#','#.....#','#...u.#','#######'],
      open:'Room one. There will be *eleven million* witnesses.'},
    {name:'THE CROSSROADS',par:12,rows:['  ######','###.#u.#','###.o..#','#@o....#','#u....##','####..##','   ####'],
      open:'Two balls, one crossroads. *Somebody* has to go first.'},
    {name:'THE SLOPE',par:17,rows:['########','#...@.u#','#..<<..#','##...o.#','###..###','########'],
      open:'We built a *hill*. It took nine years. Please say something nice.'},
    {name:'MORNING DEW',par:20,rows:['########','#...@..#','#...~o.#','#..~~#.#','#..~~..#','###..u.#','########'],
      open:'It is *wet* in here. We mopped. That made it worse.'},
    {name:'THE FORK',par:26,rows:['########','##.#...#','#..@..~#','#u^^o~~#','#.^^~o.#','##..u~~#','#####.##','     ###'],
      open:'The ant who built this room is *still in it*. Somewhere.'},
  ];
  const SLOPE={'<':'left','>':'right','^':'up','v':'down'};
  function parse(rows){const L={w:Math.max(...rows.map(r=>r.length)),h:rows.length,holes:[],balls:[]};
    L.t=rows.map((r,y)=>[...r.padEnd(L.w)].map((c,x)=>{if(c==='@')L.start=[x,y];else if(c==='o')L.balls.push([x,y]);else if(c==='u')L.holes.push([x,y]);else return c;return'.';}));return L;}
  const tile=(L,x,y)=>L.t[y]&&L.t[y][x]||' ',solid=(L,x,y)=>'# '.includes(tile(L,x,y));
  /** A position: beetle x,y · b: balls [x,y,times rolled] or null once in a hole · full: which holes are filled */
  const start=L=>({x:L.start[0],y:L.start[1],b:L.balls.map(b=>[...b,0]),full:[]});
  const ballAt=(s,x,y)=>s.b.findIndex(b=>b&&b[0]===x&&b[1]===y);
  const holeAt=(L,s,x,y)=>{const i=L.holes.findIndex(h=>h[0]===x&&h[1]===y);return s.full.includes(i)?-1:i;};
  const canEnter=(L,s,x,y,d)=>!solid(L,x,y)&&ballAt(s,x,y)<0&&SLOPE[tile(L,x,y)]!==OPP[d];
  const won=(L,s)=>s.full.length===L.holes.length;
  /** One step of the beetle. null if blocked, else {s:new position, ball, path:[[x,y]…] the ball rolled along, fell}. */
  function move(L,s,d){const[dx,dy]=DIRS[d],x=s.x+dx,y=s.y+dy,i=ballAt(s,x,y);if(solid(L,x,y)||holeAt(L,s,x,y)>=0)return null;
    const n={x,y,b:s.b.slice(),full:s.full};if(i<0)return{s:n,ball:-1};
    let bx=x+dx,by=y+dy,dir=d;if(!canEnter(L,s,bx,by,d))return null;
    const path=[[x,y],[bx,by]];n.b[i]=null;
    for(;;){const h=holeAt(L,s,bx,by);if(h>=0){n.full=[...s.full,h].sort();return{s:n,ball:i,path,fell:true};}
      const t=tile(L,bx,by);if(SLOPE[t])dir=SLOPE[t];else if(t!=='~')break;
      const nx=bx+DIRS[dir][0],ny=by+DIRS[dir][1];if(!canEnter(L,n,nx,ny,dir)||path.length>40)break;path.push([bx=nx,by=ny]);}
    n.b[i]=[bx,by,s.b[i][2]+path.length-1];return{s:n,ball:i,path};}
  /** Shortest list of steps from position s to a finished room, or null when it can't be finished any more. */
  function solve(L,s,max=40000){const key=p=>p.x+p.y*16+'|'+p.b.map(b=>b?b[0]+b[1]*16:-1).sort().join()+'|'+p.full.join(),seen=new Set([key(s)]),q=[[s,null,null]];
    for(let h=0;h<q.length&&h<max;h++){const[p]=q[h];if(won(L,p)){const out=[];for(let e=q[h];e[2];e=e[1])out.unshift(e[2]);return out;}
      for(const d of DIRN){const r=move(L,p,d);if(!r)continue;const k=key(r.s);if(!seen.has(k)){seen.add(k);q.push([r.s,q[h],d]);}}}
    return null;}
  /** Steps for the beetle to walk to x,y without touching a ball, or null */
  function walk(L,s,x,y){const q=[[s.x,s.y,[]]],seen=new Set([s.x+','+s.y]);
    while(q.length){const[a,b,p]=q.shift();if(a===x&&b===y)return p;for(const d of DIRN){const nx=a+DIRS[d][0],ny=b+DIRS[d][1],k=nx+','+ny;if(seen.has(k)||solid(L,nx,ny)||ballAt(s,nx,ny)>=0||holeAt(L,s,nx,ny)>=0)continue;seen.add(k);q.push([nx,ny,[...p,d]]);}}
    return null;}
  return{ROOMS,SLOPE,parse,tile,solid,start,move,solve,walk,ballAt,won};
})();

(()=>{
  const{ROOMS,SLOPE}=Rolling,SCOPE='dungball';
  const Q=20,YARD=[8,8,336,328],SIDE=350,SIDEW=122,LOOK_AWAY=240*60,GAVE_UP=3; // Q: art pixels per tile (shown ×2). The examiner looks away after that long in one room, or that many fresh starts in it. The second time it takes him twice as much of either, and so on
  const EARTH=ramp('#8c5c3e'),FACE=ramp('#5e3a2a'),DIRT=ramp('#d9b284'),DUNG=ramp('#a06c3c'),SHELL=ramp('#343c62'),ANT=ramp('#b4583a');
  const REMARK={
    push:['Mm.','Good diameter.','It is getting bigger. So is our respect.','(writes something down)','Smooth. Nobody spilled anything.','We are leaning forward. All of us.'],
    fell:['In. We *saw* it go in.','A clean drop. The Farm sends its thanks.'],
    undo:['We did not see that.','Time is a wheel. So is that ball.','We looked away. All eleven million of us.','A true roller always goes back.'],
    again:['Again? Of course. We have forty thousand more balls.','A fresh start. We have sharpened the pencil.'],
    pass:['*PASS.* We felt something. All of us.','*PASS.* Somebody at the back is crying.','*PASS.* You may tell your children about this.','*PASS.* We have run out of ink. *Good* ink.','*PASS.* That was the last room. We have nothing left to teach.'],
  };

  // ── art ──
  /** The dung beetle from above. dir = the way his head points; f = walking frame. */
  const beetleArt=(dir,f)=>Arcade.art('dungbeetle'+dir+f,Q+2,Q+2,p=>{const[fx,fy]=DIRS[dir],at=(a,s)=>[10.5+fx*a-fy*s,10.5+fy*a+fx*s]; // a: forward, s: sideways
    const blob=(a,ra,rs,c,o)=>{const[x,y]=at(a,0);p.ball(x,y,fx?ra:rs,fx?rs:ra,c,o);};
    for(const s of[-1,1])for(const[a,reach,sw]of[[4,7,1],[0,8,-1],[-4,7.4,1]])p.limb([at(a,s*3),at(a+(a||.6)*.35,s*(reach-2)),at(a+(a||-1)*.6+sw*s*(f?1:-1),s*reach)],1.1,.7,SHELL);
    blob(-3,5.4,5.6,SHELL,{dither:.3});blob(2.6,3.4,5.2,ramp('#46508a'),{spec:true});blob(6.6,2,3.6,SHELL);
    p.clip();p.line(...at(-.6,0),...at(-8.4,0),SHELL[0]);p.line(...at(-1,2.6),...at(-6.6,2.6),SHELL[1]);p.line(...at(-1,-2.6),...at(-6.6,-2.6),SHELL[1]);p.unclip();
    for(const s of[-1,1]){const[x,y]=at(6,s*2.6),[u,v]=at(8.8,s*4);p.rect(Math.round(x)-1,Math.round(y)-1,2,2,'#fff');p.set(...at(7,s*2.6),'#10121c');p.line(...at(7,s*3.4),u,v,'#5a3018');p.ell(u,v,1,1,'#f08a30');}
    p.outline('#0e1024');});
  /** The yard: earth walls with a carved-out floor. Painted once per room, 168×164, shown ×2. */
  const yardArt=(k,L,ox,oy)=>Arcade.art('dungyard'+k,YARD[2]/2,YARD[3]/2,p=>{
    const open=(x,y)=>{const j=(vnoise(x/4,y/4,k)-.5)*2.4;return!Rolling.solid(L,Math.floor((x-ox+j)/Q),Math.floor((y-oy+j)/Q));};
    for(let y=0;y<p.h;y++)for(let x=0;x<p.w;x++){
      if(open(x,y)){const c=(Math.floor((x-ox)/Q)+Math.floor((y-oy)/Q))&1;let s=TEX.dirt(x,y,DIRT);if(c)s=mix32(s,DIRT[1],.22);let d=1;while(d<=5&&open(x,y-d))d++;if(d<=5)s=mix32(s,'#3a1c30',d<4?.42:.2);else if(!open(x-2,y))s=mix32(s,'#3a1c30',.2);p.set(x,y,s);continue;}
      let d=1;while(d<=9&&!open(x,y+d))d++; // d: how far down to the floor → the front face of the wall
      if(d<=9)p.set(x,y,d===9?EARTH[4]:d===8?EARTH[3]:FACE[d<2?0:vnoise(x/3,y/6,5)>.56?3:vnoise(x/3,y/6,5)<.3?1:2]);
      else p.set(x,y,!open(x,y-1)&&!open(x-1,y)&&!open(x+1,y)?TEX.dirt(x,y,EARTH):EARTH[3]);}
    for(let y=ROW-1;y<p.h;y+=ROW)for(let x=0;x<p.w;x++)if(![[-4,0],[4,0],[0,-3],[0,3],[0,12]].some(([a,b])=>open(x+a,y+b))){p.set(x,y,EARTH[4]);p.set(x,y+1,EARTH[1]);p.set(x,y+2,EARTH[2]);} // benches, carved out of the earth
    for(let i=0;i<18;i++){const x=Math.floor(hash2(i,k,3)*p.w),y=Math.floor(hash2(k,i,8)*p.h);if([[0,0],[5,0],[-3,0],[0,-4],[0,13],[4,12]].some(([a,b])=>open(x+a,y+b)))continue; // odds and ends on top of the walls
      const h=hash2(i,k,11);if(h<.35)p.ball(x,y,2.4,1.8,'#a89c94');else if(h<.6){p.line(x,y,x,y-2,'#f0e4d0');p.ell(x,y-3,2,1,'#e89048');}else if(h<.8)p.curve(x-5,y,x,y-4,x+6,y+1,EARTH[1]);else p.ell(x,y,2,1,EARTH[1]);}
    for(let ty=0;ty<L.h;ty++)for(let tx=0;tx<L.w;tx++){const t=Rolling.tile(L,tx,ty),x=ox+tx*Q,y=oy+ty*Q;
      if(t==='~'){const wet=(a,b)=>Rolling.tile(L,tx+a,ty+b)==='~';for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const e=[wet(-1,0)?9:i,wet(1,0)?9:Q-1-i,wet(0,-1)?9:j,wet(0,1)?9:Q-1-j],m=Math.min(...e),cn=Math.min(e[0],e[1])+Math.min(e[2],e[3]);if(m<1||cn<5)continue;p.set(x+i,y+j,m<2||cn<6?'#4c9cc8':m<3?'#d8f6ff':vnoise((x+i)/7,(y+j)/5,2)>.62?'#a8e4f8':'#84cfee');}}
      else if(SLOPE[t]){const[dx,dy]=DIRS[SLOPE[t]];for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const a=dx?i:j,side=dx?j:i,u=(dx+dy>0?a:Q-1-a)/Q;p.set(x+i,y+j,side<2?'#6a4428':side>Q-3?'#4a2c20':mix32('#f0d8a8','#b08452',Math.floor(u*5)/5));}}}});
  const holeArt=done=>Arcade.art('dunghole'+done,Q,Q,p=>{p.ell(9.5,10.5,8.4,7.4,DIRT[3]);p.ell(9.5,11,7.4,6.2,DIRT[1]);p.ell(9.5,11,6.4,5.2,'#2c1622');if(done){p.ball(9.5,11.4,6,4.6,DUNG);p.ell(9.5,11,2,1,DUNG[4]);}else p.ell(9.5,12.4,4.6,3,'#180a16');});
  const flagArt=()=>Arcade.art('dungflag',12,16,p=>{p.rect(2,2,1,13,'#f0e4d0');p.poly([[3,2],[11,4.6],[3,8]],'#58c050');p.path([[4,5],[5,6],[8,3]],'#fff');p.outline();});
  /** One witness, 13×13, front view. c: colour · pose 0/1 antennae, 2 arms up · lx,ly: which way the pupils point, so that all of them follow him */
  const crowdArt=(c,pose,lx,ly)=>Arcade.art('dungcrowd'+c+pose+lx+ly,13,13,p=>{const r=[ANT,ramp('#8c3c34'),ramp('#cc8440'),ramp('#6a4a5c')][c],a=pose===1?1:0;
    p.ball(6,10,2.6,2,r);p.line(4,3,2+a,1,r[0]);p.line(8,3,10-a,1,r[0]);p.ball(6,6,3.9,3.2,r);
    if(pose===2){p.line(3,10,1,5,r[1]);p.line(9,10,11,5,r[1]);}
    for(const x of[3,7]){p.rect(x,5,3,3,'#fff');p.rect(x+1+(lx?1:-1),6+(ly?1:-1)*(ly===2?0:1),1,1,'#1c1420');p.rect(x+1,6,1,1,'#1c1420');}p.outline('#3a1420');});
  const ROW=12; // pixels between two benches
  /** The examiner. pose: 'write' | 'talk' | 'away' (he turns round and studies the ceiling) */
  const examinerArt=(pose,f)=>Arcade.art('examiner'+pose+f,58,72,p=>{const r=ANT,dark=ramp('#7c3426'),away=pose==='away';
    for(const s of[-1,1]){p.limb([[29+s*5,45],[29+s*15,50],[29+s*13,64]],2,1.4,dark);p.limb([[29+s*4,48],[29+s*9,56],[29+s*7,69]],2,1.5,dark);}
    p.ball(29,57,9,9.5,dark,{dither:.4});p.ball(29,42,6.4,7,r);
    for(const s of[-1,1]){const w=(f?1:0)*s;p.limb([[29+s*5,13],[29+s*11,6],[29+s*17,5+w]],1.1,1,dark);p.ell(29+s*18,5+w,1.6,1.6,r[3]);}
    p.ball(29,23,14,12.4,r,{spec:!away});
    if(!away){for(const s of[-1,1]){p.ell(29+s*6,22,4.6,5,'#fff');p.ell(29+s*5.4,23+(pose==='write'?1:0),1.9,2.4,'#1c1420');p.set(28.6+s*5.4,22,'#fff');p.ring(29+s*6,22,5.6,6,'#e8c050',1.1);}p.line(28,21,30,21,'#e8c050');
      const o=pose==='talk'&&f?2:0;p.limb([[24,32],[26,35+o]],1.4,.8,dark);p.limb([[34,32],[32,35+o]],1.4,.8,dark);if(o)p.rect(27,33,5,2,'#4a1420');}
    p.poly([[29,37],[26,40],[29,50],[32,40]],'#3858a8');p.rect(27,36,5,3,'#4870c8'); // his tie
    p.rect(19,8,20,3,'#22283c');p.rect(22,1,14,8,'#2e3650');p.rect(22,7,14,2,'#c84838');p.rect(23,2,3,4,'#48527a'); // his hat
    if(away){p.limb([[24,44],[29,50],[34,44]],1.8,1.4,dark);}
    else{p.limb([[24,40],[17,45],[17,52]],1.8,1.4,dark);p.rect(5,42,17,21,'#8a5a30');p.rect(6,44,15,18,'#fffdf0');p.rect(10,41,7,3,'#b8c0d0');for(let i=0;i<4;i++)p.rect(8,47+i*4,i===3?5:11,1,'#8890a8');p.rect(8,47,2,2,'#58c050');
      const w=pose==='write'&&f?2:0;p.limb([[34,40],[41,46],[32-w,50]],1.8,1.4,dark);p.line(32-w,50,24-w,54,'#f0b830',1.6);p.set(23-w,55,'#2b3044');}
    p.outline();});

  // ── a ball you can see rolling: a texture on a sphere, turned by a 3×3 matrix ──
  const UNIT=[1,0,0,0,1,0,0,0,1];
  /** Turn matrix m by angle a as the ball moves along dx,dy */
  function turn(m,dx,dy,a){const c=Math.cos(a),s=Math.sin(a)*(dx+dy),r=dx?[c,0,s,0,1,0,-s,0,c]:[1,0,0,0,c,s,0,-s,c],o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(r[i*3]*m[j]+r[i*3+1]*m[3+j]+r[i*3+2]*m[6+j]);return o;}
  const radius=rolls=>6.2+Math.min(3,rolls*.42);
  function ballArt(m,r){const p=new Px(22,22);
    for(let y=0;y<22;y++)for(let x=0;x<22;x++){const nx=(x-10.5)/r,ny=(y-10.5)/r,q=nx*nx+ny*ny;if(q>1)continue;const nz=Math.sqrt(1-q),u=m[0]*nx+m[3]*ny+m[6]*nz,v=m[1]*nx+m[4]*ny+m[7]*nz,w=m[2]*nx+m[5]*ny+m[8]*nz;
      const n=vnoise(u*2.3+7,v*2.3+w*1.7+7,4),straw=Math.abs(Math.sin(u*5+w*3)-v*1.4)<.13;let t=clamp((-nx*.5-ny*.7+nz*.5)*.5+.42,0,.99)*5;t+=n>.62?.9:n<.34?-1:0;p.set(x,y,straw?'#e8c878':DUNG[clamp(Math.floor(t),0,4)]);}
    p.outline('#3a1c14');return p.canvas();}

  Scenes.register('dungball',{
    // mode: 'howto' → 'play' → 'pass' (room finished) → 'play' … → 'licence'
    enter(a){const l=a.must&&flag('c10_room');this.must=!!a.must;Object.assign(this,{stars:l?l.stars:0,nudged:l?l.nudged:0,cap:null,parts:[],cheer:0,said:{},drag:null,swiped:0});this.load(l?l.k:clamp((a.level||1)-1,0,ROOMS.length-1));this.setMode('howto');UI.setFocus('go',SCOPE);Music('dungball');},
    leave(){if(World.map)S.mapMusic();},
    /** The exam that has to be passed goes on from here, today or tomorrow */
    keep(k){if(this.must)setFlag('c10_room',{k,stars:this.stars,nudged:this.nudged});},
    setMode(m){this.mode=m;this.mt=0;},
    load(k){const L=this.L=Rolling.parse(ROOMS[k].rows);this.k=k;this.ox=Math.floor((YARD[2]/2-L.w*Q)/2);this.oy=Math.floor((YARD[3]/2-L.h*Q)/2);this.clock=0;this.again=0;this.asked=false;this.reset();this.setMode('play');
      // eleven million seats, most of them taken
      const free=(x,y)=>[-1,6,13].every(a=>[-1,6,12,21].every(b=>Rolling.solid(L,Math.floor((x+a-this.ox)/Q),Math.floor((y+b-this.oy)/Q))));this.crowd=[];
      for(let row=0;row*ROW<YARD[3]/2;row++)for(let i=0;i<14;i++){const h=hash2(i,row,k+21),x=Math.round(i*13-(row&1?7:1)+h*3),y=row*ROW-1;if(h<.84&&free(x,y))this.crowd.push({x,y,s:i*7+row*3,c:[0,0,1,0,2,0,3][Math.floor(hash2(row,i,5)*7)]});}},
    reset(){this.s=Rolling.start(this.L);this.past=[];this.moves=0;this.mv=null;this.oops=false;this.face='down';this.queue=[];this.gaze=null;this.fallen=[];this.skin=this.s.b.map((b,i)=>{const m=turn(UNIT,1,0,i*2+.6);return{m,r:radius(0),im:ballArt(m,radius(0))};});},
    say(text){const s=text.replace(/[*~^]/g,'');this.cap={lines:wrap(text,424,22),n:0,t:0,len:s.length};},
    /** Next remark of a kind, in order, so he never repeats himself back to back */
    remark(kind){const i=this.said[kind]=(this.said[kind]===undefined?0:this.said[kind]+1);this.say(REMARK[kind][i%REMARK[kind].length]);},
    get lookingAway(){const n=this.nudged+1;return this.clock>=LOOK_AWAY*n||this.again>=GAVE_UP*n;},

    // ── moving ──
    step(d){const r=Rolling.move(this.L,this.s,d);
      if(!r){this.face=d;this.queue=[];if(!this.bump){this.bump={d,t:0};Sfx('bump');if((this.said.bumps=(this.said.bumps||0)+1)===4)this.say('That is a wall. We built it. It is very good.');}return;}
      this.past.push(this.s);this.moves++;const push=r.ball>=0;if(push)this.gaze=null;
      this.mv={t:0,n:push?12:8,from:this.s,d,ball:r.ball,path:r.path,fell:r.fell,push};this.s=r.s;this.face=push?OPP[d]:d; // dung beetles really do push backwards
      Sfx(push?'roll':'step');if(push){this.said.rolls=(this.said.rolls||0)+1;if(this.said.rolls===2)this.say('He rolls it *backwards*. That is the correct way.');else if(this.said.rolls%6===0&&!r.fell)this.remark('push');}},
    /** Frames the ball needs after the beetle's own step: 5 for each further tile it runs, 16 to drop */
    settle(mv){return mv.path?(mv.path.length-2)*5+(mv.fell?16:0):0;},
    /** Where along its path the moving ball is, in tiles from the start */
    along(mv){return Math.min(mv.path.length-1,mv.t<=mv.n?mv.t/mv.n:1+(mv.t-mv.n)/5);},
    animate(){const mv=this.mv;mv.t++;
      if(mv.push){const a=this.along(mv),i=Math.min(mv.path.length-2,Math.floor(a)),[x0,y0]=mv.path[i],[x1,y1]=mv.path[i+1],sk=this.skin[mv.ball],da=a-(mv.a||0);mv.a=a;
        sk.r=radius(mv.from.b[mv.ball][2]+a);if(da>0){sk.m=turn(sk.m,x1-x0,y1-y0,da*Q/sk.r);sk.im=ballArt(sk.m,sk.r);if(mv.t%4===0)this.puff(x0+(x1-x0)*(a-i),y0+(y1-y0)*(a-i)+.35,1);}
        const drop=mv.n+(mv.path.length-2)*5;if(mv.fell&&mv.t===drop+8){const[x,y]=mv.path[mv.path.length-1];Sfx('drop');Fx.shake(3,8);this.puff(x,y,12);this.fallen.push([x,y,this.t]);this.cheer=50;}}
      if(mv.t<mv.n+this.settle(mv))return;
      this.mv=null;if(!mv.push)return;if(mv.fell)this.remark('fell');
      if(Rolling.won(this.L,this.s)){this.pass(this.moves<=ROOMS[this.k].par+3?3:this.moves<=ROOMS[this.k].par*1.8?2:1);}},
    puff(x,y,n){for(let i=0;i<n;i++)this.parts.push({x:(x+.5)*Q+rnd(-5,5),y:(y+.5)*Q+rnd(-3,3),vx:rnd(-.5,.5),vy:rnd(-.5,.1),t:0,n:rint(14,26),c:pick(DIRT)});},
    undo(){if(this.mv)return;if(!this.past.length){Sfx('deny');return;}this.s=this.past.pop();this.moves--;this.queue=[];this.gaze=null;Sfx('back');
      this.s.b.forEach((b,i)=>{if(!b)return;const sk=this.skin[i];sk.r=radius(b[2]);sk.im=ballArt(sk.m,sk.r);});this.fallen=this.fallen.slice(0,this.s.full.length);
      if((this.said.back=(this.said.back||0)+1)%5===1)this.remark('undo');},
    pass(stars){this.stars+=stars;this.got=stars;this.setMode('pass');this.cheer=110;this.queue=[];this.gaze=null;Sfx('fanfare');this.say(stars?REMARK.pass[this.k]:'Oh! In it went, while we weren\'t looking. *PASS.* We saw nothing.');
      for(let i=0;i<46;i++)this.parts.push({x:rnd(0,this.L.w*Q),y:rnd(-30,20),vx:rnd(-.4,.4),vy:rnd(.2,1),t:0,n:rint(60,110),c:pick(['#f8d048','#f06080','#70d0f8','#90e060','#fff']),flat:true});},
    /** A tap: next to him = one step, anywhere he can walk = go there, otherwise one step that way (which pushes). */
    tapAt(p){const x=Math.floor((p.x-YARD[0])/2/Q-this.ox/Q),y=Math.floor((p.y-YARD[1])/2/Q-this.oy/Q),dx=x-this.s.x,dy=y-this.s.y;if(p.x>YARD[0]+YARD[2]||p.y>YARD[1]+YARD[3]||(!dx&&!dy))return;
      this.typed=false;this.queue=(Math.abs(dx)+Math.abs(dy)>1&&Rolling.walk(this.L,this.s,x,y))||[dirTo(this.s.x,this.s.y,x,y)];},
    /** A swipe moves one tile for every tile's length the finger travels; a short flick is one step. */
    swipe(){const g=Input.drag;if(!g||g.x0>YARD[0]+YARD[2]||g.y0>YARD[1]+YARD[3])return;if(this.drag!==g){this.drag=g;this.gx=g.x0;this.gy=g.y0;this.swiped=0;this.queue=[];}
      const dx=g.x-this.gx,dy=g.y-this.gy,far=Math.max(Math.abs(dx),Math.abs(dy)),d=dirTo(0,0,dx,dy);if(far<(this.swiped?Q*2:20)&&!(g.done&&!this.swiped&&far>9))return;
      this.swiped++;this.gx=g.x;this.gy=g.y;if(this.queue.length<3)this.queue.push(d);},

    // ── the examiner's desk ──
    async options(){Sfx('open');const o=['Keep rolling',...(this.asked?[]:['Ask the crowd']),'Start this room again','Leave the exam'];if(this.lookingAway)o.splice(1,0,'Nudge it in (he isn\'t looking)');
      const c=o[await Dialog.choose(null,this.lookingAway?'The examiner is studying the ceiling. *Very* politely.':'The examiner lowers the pencil. "Yes?"',o,{cancel:0})];
      if(c===o[0])return;if(c==='Ask the crowd')this.askCrowd();else if(c==='Start this room again'){const was=this.lookingAway;this.reset();Sfx('back');this.again++;if(this.lookingAway&&!was)this.away();else this.remark('again');}else if(c==='Leave the exam'){this.keep(this.k);Scenes.pop({win:false,score:this.stars,max:ROOMS.length*3});}else this.nudge();},
    away(){this.say('The examiner looks away. *Politely*.');},
    nudge(){this.nudged++;this.s.full=this.L.holes.map((_,i)=>i);this.fallen=this.L.holes.map(h=>[...h,this.t]);this.s.b=this.s.b.map(()=>null);this.pass(0);},
    /** Once in a room, eleven million ants all look at the ball that has to go next. They don't say where to. If it can't be done any more, they look at their feet. */
    askCrowd(){this.asked=true;const path=Rolling.solve(this.L,this.s);this.cheer=30;if(!path){this.gaze='feet';this.say('Eleven million ants look at their *feet*.');return;}
      let s=this.s;for(const d of path){const r=Rolling.move(this.L,s,d);if(r.ball>=0){this.gaze=r.path[0];break;}s=r.s;}this.say('Nobody says a *word*. Eleven million ants just *look*.');},

    // ── every frame ──  UI.fire is read here rather than in draw(), so no press is lost when two updates share a frame
    update(){
      if(Test.fast){if(this.t>2)Scenes.pop({win:true,score:1,max:ROOMS.length*3});return;}
      const id=UI.fire,go=id==='go'||id==='_f_a'||Input.pressed('a')||!!Input.tap;UI.fire=null;this.mt++;if(this.cheer>0)this.cheer--;
      const c=this.cap;if(c){c.t++;if(c.n<c.len){c.n=Math.min(c.len,c.n+1.2);if(c.t%5===0)Sfx('blip',{r:.7});}}
      for(const q of this.parts){q.t++;q.x+=q.vx;q.y+=q.vy;}this.parts=this.parts.filter(q=>q.t<q.n);if(this.bump&&++this.bump.t>9)this.bump=null;
      if(this.mode==='howto'){if(id==='go'||Input.pressed('b')){Sfx('select');this.setMode('play');this.say(ROOMS[this.k].open);}}
      else if(this.mode==='pass'){if(this.mt>190||(this.mt>50&&go))this.onward();}
      else if(this.mode==='licence'){if(this.mt===20)Sfx('slam');if(this.mt>50&&go){if(this.must)setFlag('c10_room',0);Scenes.pop({win:true,score:this.stars,max:ROOMS.length*3});}}
      else this.play(id);
    },
    onward(){Input.tap=null;if(this.leaving)return;if(this.k===ROOMS.length-1){this.setMode('licence');Sfx('fanfare');return;}
      this.leaving=true;this.keep(this.k+1);if(this.must)S.save();Fx.irisAt(YARD[0]+YARD[2]/2,YARD[1]+YARD[3]/2);Fx.to(1,14,'#1c0e18','iris').then(()=>{this.leaving=false;this.load(this.k+1);this.say(ROOMS[this.k].open);Fx.to(0,18,'#1c0e18','iris');});},
    play(id){
      const was=this.lookingAway;this.clock++;if(this.lookingAway&&!was)this.away();else if(this.clock===1500)this.say('Take your time. We brought snacks.');
      for(const d of DIRN)if(Input.pressed(d)){this.queue=this.mv&&this.queue.length===1?[this.queue[0],d]:[d];this.heldFrom=this.clock;}   // a ball takes its time to drop: two quick presses are still two steps
      this.swipe();if(Input.tap){this.tapAt(Input.tap);Input.tap=null;}
      if(this.mv){if(id==='undo'||id==='_f_b'||Input.pressed('b'))this.oops=true;this.animate();return;}   // whoever sees it go wrong takes it back before it has stopped rolling
      if(this.oops){this.oops=false;this.undo();return;}
      if(!this.past.length&&(id==='_f_b'||Input.pressed('b'))){this.options();return;} // nothing to take back yet, so B asks what you'd like
      if(id==='undo'||id==='_f_b'||Input.repeat('b')){this.undo();return;}
      if(id==='nudge'){this.nudge();return;}
      if(id==='opts'||id==='_f_a'||Input.pressed('a')||Input.pressed('start')){this.options();return;}
      if(this.bump)return;
      const held=Input.dir();if(this.queue.length)this.step(this.queue.shift());else if(held&&this.clock-this.heldFrom>14)this.step(held); // a quick press is always exactly one tile
    },

    // ── drawing ── the yard is in art pixels (×2), everything else in screen units
    draw(){X.fillStyle='#2a1826';X.fillRect(0,0,GW,GH);const m=this.mode;
      cutRect(YARD[0]-4,YARD[1]-4,YARD[2]+8,YARD[3]+8,'#160c18',4);X.save();X.beginPath();X.rect(...YARD);X.clip();X.translate(YARD[0],YARD[1]);X.scale(2,2);this.drawYard();X.restore();
      this.drawSide();if(this.cap){UI.panel(4,340,472,64,'box');Dialog.rich(this.cap.lines,24,this.cap.lines.length>1?366:379,Math.floor(this.cap.n),this.cap.t);}
      if(m==='play'&&this.mt<130&&this.k+1)this.drawBanner(`ROOM ${this.k+1}`,ROOMS[this.k].name,this.mt/130);
      if(m==='pass')this.drawPass();
      UI.footer(m==='play'?[['a','Options'],...(this.past.length?[['b','Undo']]:[])]:[['a',m==='howto'?'Start':'Go on']]);
      if(m==='howto')this.drawHowto();else if(m==='licence')this.drawLicence();
      if(Dialog.active)UI.items=[]; // the options question owns A and taps while it is up
    },
    drawYard(){const L=this.L,s=this.s,mv=this.mv,t=this.t,{ox,oy}=this;X.drawImage(yardArt(this.k,L,ox,oy),0,0);
      const hx=ox+(mv&&mv.t<mv.n?lerp(mv.from.x,s.x,mv.t/mv.n):s.x)*Q+10,hy=oy+s.y*Q+10,won=this.mode==='pass'||this.mode==='licence',at=this.gaze,feet=at==='feet',gx=at&&!feet?ox+at[0]*Q+10:hx,gy=at&&!feet?oy+at[1]*Q+10:hy; // everybody watches him, unless there is something better to look at
      for(const c of this.crowd){const wave=won?Math.sin(t*.13-c.x*.045+c.y*.01):0,hop=won?Math.max(0,wave)*6:this.cheer>0?Math.abs(Math.sin((this.cheer+c.s*7)*.25))*4:(t+c.s*37)%190<8?1:0,up=won?wave>.2:this.cheer>0&&hop>2,cx=c.x+6,cy=c.y+6;
        X.drawImage(crowdArt(c.c,up?2:at?0:Math.floor((t+c.s*9)/24)%2,gx>cx?1:0,feet?1:Math.abs(gy-cy)<14?2:gy>cy?1:0),c.x,c.y-Math.round(hop));}
      X.translate(ox,oy);
      for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const c=Rolling.tile(L,x,y),px=x*Q,py=y*Q;
        if(c==='~'){const g=(t+x*23+y*41)%110;if(g<18){X.fillStyle='#fff';const u=px+5+hash2(x,y)*8|0,v=py+5+hash2(y,x)*8|0,k=g>5&&g<13?1:0;X.fillRect(u-k,v,1+k*2,1);X.fillRect(u,v-k,1,1+k*2);}}
        else if(SLOPE[c]){const[dx,dy]=DIRS[SLOPE[c]];for(let i=0;i<2;i++){const u=((t*.2+i*10)%Q)-Q/2,cx=px+9.5+dx*u,cy=py+9.5+dy*u;X.globalAlpha=.85*(1-Math.abs(u)/10);X.fillStyle='#8a5a34';for(let k=-3;k<=3;k++)X.fillRect(Math.round(cx+(dx?-dx*Math.abs(k):k)),Math.round(cy+(dy?-dy*Math.abs(k):k)),dx?2:1,dy?2:1);}X.globalAlpha=1;}}
      for(const[x,y]of L.holes){const f=this.fallen.find(f=>f[0]===x&&f[1]===y);X.drawImage(holeArt(!!f),x*Q,y*Q);}
      const list=[];s.b.forEach((b,i)=>{if(mv&&mv.ball===i)return;if(b)list.push([b[1],()=>this.drawBall(i,b[0],b[1])]);});
      if(mv&&mv.push){const a=this.along(mv),i=Math.min(mv.path.length-2,Math.floor(a)),[x0,y0]=mv.path[i],[x1,y1]=mv.path[i+1],k=a-i,sink=mv.fell?clamp((mv.t-mv.n-(mv.path.length-2)*5)/8,0,1):0,y=y0+(y1-y0)*k;if(sink<1)list.push([y+(y1<y0?-.01:.01),()=>this.drawBall(mv.ball,x0+(x1-x0)*k,y,sink)]);}
      let bx=s.x,by=s.y,walking=false;if(mv&&mv.t<mv.n){const k=mv.t/mv.n;bx=lerp(mv.from.x,s.x,k);by=lerp(mv.from.y,s.y,k);walking=true;}
      let nx=0,ny=0;if(this.bump){const k=Math.sin(this.bump.t/9*Math.PI)*3;nx=DIRS[this.bump.d][0]*k;ny=DIRS[this.bump.d][1]*k;}
      list.push([by,()=>{const x=bx*Q+nx,y=by*Q+ny,f=walking?Math.floor(mv.t/3)%2:0;X.globalAlpha=.25;X.fillStyle='#2a1020';X.beginPath();X.ellipse(x+10,y+13,8,6,0,0,7);X.fill();X.globalAlpha=1;X.drawImage(beetleArt(this.face,f),Math.round(x-1),Math.round(y-1-(this.mode==='pass'?Math.abs(Math.sin(this.mt*.2))*5:0)));}]);
      list.sort((a,b)=>a[0]-b[0]).forEach(e=>e[1]());
      for(const[x,y,t0]of this.fallen){const k=ease.back(clamp((t-t0-6)/16,0,1));if(k>0)X.drawImage(flagArt(),x*Q+7,Math.round(y*Q+8-14*k));}
      for(const q of this.parts){X.globalAlpha=Math.min(1,(1-q.t/q.n)*2);X.fillStyle=q.c;const f=q.flat&&Math.sin(q.t*.3+q.x)>0;X.fillRect(Math.round(q.x),Math.round(q.y),f?1:2,2);}X.globalAlpha=1;
    },
    drawBall(i,x,y,sink=0){const sk=this.skin[i],px=x*Q-1,py=y*Q-1;if(!sink){X.globalAlpha=.28;X.fillStyle='#2a1020';X.beginPath();X.ellipse(px+11,py+11+sk.r*.7,sk.r,sk.r*.5,0,0,7);X.fill();X.globalAlpha=1;}
      const w=22*(1-sink*.35);X.globalAlpha=1-sink*.5;X.drawImage(sk.im,Math.round(px+11-w/2),Math.round(py+11-w/2-(sink?0:1)+sink*3),w,w);X.globalAlpha=1;},
    drawSide(){const x=SIDE,w=SIDEW,play=this.mode==='play',away=this.lookingAway&&play,c=this.cap;
      UI.panel(x,4,w,52,'dark');H(`ROOM ${this.k+1}/${ROOMS.length}`,x+w/2,25,12,'#f8d048','center');T(`Moves ${this.moves}`,x+w/2,46,20,'#f8f6e8','center');
      const talking=c&&c.n<c.len,pose=away&&!talking?'away':talking?'talk':'write',f=Math.floor(this.t/(talking?7:18))%2;X.drawImage(examinerArt(pose,f),x+3,62-(this.cheer>0?Math.abs(Math.sin(this.cheer*.2))*6:0),116,144);
      if(pose==='away')TO('♪',x+88+Math.sin(this.t*.05)*6,84-(this.t%60)*.3,24,'#fff');
      const o={nofocus:true,size:22};UI.btn('undo',x,210,w,away?38:56,'Undo',{...o,color:'#b8d8f0',disabled:!play||!this.past.length});UI.btn('opts',x,away?252:274,w,away?38:56,'Options',{...o,disabled:!play});
      if(away)UI.btn('nudge',x,294,w,40,'Nudge it',{...o,color:Math.floor(this.t/20)%2?'#f8d048':'#f8e8a0'});},
    drawBanner(small,big,k){const a=k<.12?ease.out(k/.12):k>.85?1-ease.in((k-.85)/.15):1,y=YARD[1]+20,w=Math.max(200,textW(big,14,'head')+48),x=YARD[0]+(YARD[2]-w)/2;X.globalAlpha=a;UI.panel(x,y-(1-a)*30,w,56,'dark');T(small,x+w/2,y+23-(1-a)*30,20,'#f8d048','center');H(big,x+w/2,y+44-(1-a)*30,14,'#fff','center');X.globalAlpha=1;},
    drawPass(){const t=this.mt,cx=YARD[0]+YARD[2]/2,cy=YARD[1]+92;if(t<12)return;const k=t<20?3-ease.out((t-12)/8)*2:1;X.save();X.translate(cx,cy);X.rotate(-.1);X.scale(k,k);cutRect(-76,-34,152,68,'#2f7a3c',6);cutRect(-72,-30,144,60,'#f2fbe8',5);cutRect(-69,-27,138,54,'#2f7a3c',4);cutRect(-67,-25,134,50,'#f2fbe8',4);H('PASS',2,16,28,'#2f7a3c','center');X.restore();
      if(this.got)for(let i=0;i<3;i++){const s=clamp((t-30-i*9)/12,0,1);if(s>0)drawStar(cx-52+i*52,cy+64,i<this.got,ease.back(s));}},

    drawHowto(){X.fillStyle='rgba(20,8,20,.72)';X.fillRect(0,0,GW,GH);const x=26,y=24,w=428,h=378;UI.panel(x,y,w,h,'box');H('THE ROLLING EXAM',GW/2,y+38,16,'#6a3a1c','center');
      // a little loop: walk up, push, plop
      const t=this.t%210,bx=x+44,by=y+58,k=clamp((t-20)/120,0,1),ball=2+k*3,gone=t>146;cutRect(bx-4,by-4,348,88,'#6a4428',4);X.save();X.beginPath();X.rect(bx,by,340,80);X.clip();X.translate(bx,by);X.scale(2,2);
      for(let j=0;j<2;j++)for(let i=0;i<9;i++){X.fillStyle=(i+j)&1?DIRT[2]:DIRT[3];X.fillRect(i*Q,j*Q,Q,Q);}X.translate(6,10);X.drawImage(holeArt(gone),5*Q+Q,0);if(gone)X.drawImage(flagArt(),6*Q+7,-6);
      this.demo=this.demo||{m:UNIT};if(t===0)this.demo.m=UNIT;if(!gone){const at=2+k*4;if(t>20&&t<140)this.demo.m=turn(this.demo.m,1,0,.1);X.drawImage(ballArt(this.demo.m,radius(ball)),Math.round(at*Q)-1,t>140?1:-1);}
      X.drawImage(beetleArt(t<20?'right':'left',t<140?Math.floor(t/4)%2:0),Math.round((t<20?t/20:1+k*4)*Q)-1,-1);X.restore();
      T('Every ball wants a hole.',GW/2,y+184,24,'#c8372c','center');
      const ty=y+240;if(Input.mode==='touch')T('Swipe or tap.',GW/2,ty,22,INK,'center');
      else{let hx=x+104;for(const d of['up','down','left','right'])hx+=Arcade.cap(hx,ty-6,d);T('push',hx+4,ty,22,INK);hx+=textW('push',22)+28;hx+=Arcade.cap(hx,ty-6,'b');T('undo',hx+4,ty,22,INK);}
      UI.btn('go',GW/2-80,y+h-66,160,46,'Start',{color:'#a8e0a0',size:24});},
    drawLicence(){const t=this.mt,k=ease.back(t/18),max=ROOMS.length*3,grade=this.stars>=max-2?'DISTINCTION':this.stars>=max*.55?'MERIT':'WOBBLY BUT TRUE';X.fillStyle='rgba(20,8,20,.6)';X.fillRect(0,0,GW,GH);X.save();X.translate(GW/2,196);X.scale(k,k);X.translate(-GW/2,-196);
      const x=50,y=52,w=380,h=288;cutRect(x-4,y,w+8,h+8,'#160c18',6);cutRect(x,y,w,h,'#c89040',6);cutRect(x+5,y+5,w-10,h-10,'#fff4d8',5);for(const[a,b,c,d]of[[x+12,y+12,w-24,2],[x+12,y+h-14,w-24,2],[x+12,y+12,2,h-24],[x+w-14,y+12,2,h-24]]){X.fillStyle='#d8a858';X.fillRect(a,b,c,d);}
      H('ROLLING LICENSE',GW/2,y+48,16,'#6a3a1c','center');T('The City of Formica permits',GW/2,y+80,20,'#6a5a50','center');T(G.name||'YOU',GW/2,y+112,30,'#c8372c','center','bold');T('to roll dung in a public place.',GW/2,y+138,20,'#6a5a50','center');
      X.drawImage(beetleArt('left',Math.floor(t/12)%2),x+52,y+158,44,44);X.drawImage(this.licenceBall||(this.licenceBall=ballArt(turn(UNIT,1,0,1),9)),x+94,y+156,44,44);
      T('Grade',x+246,y+170,20,'#6a5a50','center');T(grade,x+246,y+198,24,'#2f7a3c','center','bold');for(let i=0;i<3;i++)drawStar(x+206+i*40,y+226,this.stars>=[1,max*.55,max-2][i],1);
      X.restore();if(t>20){const s=t<28?3-ease.out((t-20)/8)*2:1;X.save();X.translate(x+92,y+246);X.rotate(-.16);X.scale(s,s);cutRect(-60,-17,120,34,'#c8302c',4);cutRect(-57,-14,114,28,'#fff4d8',3);H('LEGAL',0,8,16,'#c8302c','center');X.restore();}},
  });
  /** One star of a rating, centred on x,y; k = size 0..1 */
  function drawStar(x,y,on,k){const im=Arcade.art('dungstar'+on,17,17,p=>{const q=[];for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?3.4:7.4;q.push([8+Math.cos(a)*r,8.6+Math.sin(a)*r]);}p.poly(q,on?'#f8c830':'#6a5a68');if(on){p.set(7,5,'#fffbe0');p.set(6,7,'#fffbe0');}p.outline(on?'#7a4408':'#3a2a38');}),w=34*k;X.drawImage(im,Math.round(x-w/2),Math.round(y-w/2),w,w);}
})();
