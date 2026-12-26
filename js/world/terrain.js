'use strict';
// ─────────────────────────────────────────────────────────────
// terrain.js — turns a text map into painted ground.
// Maps are written as rows of characters (see LEGEND). Natural ground
// (paths, water, sand, cliffs) gets rounded, noisy pixel edges and shading;
// built ground (paving, planks, floors, walls) stays crisp.
// Ground is painted once per 16×16-tile chunk and cached.
// ─────────────────────────────────────────────────────────────
const TS=16;                       // world pixels per tile
/** Ground kinds. org=organic edges, solid=can't walk, raise=has a front face */
const KIND={
  void:{solid:1},grass:{},tall:{wild:1},flowers:{},
  path:{org:1},sand:{org:1},mud:{org:1},moss:{org:1},myc:{org:1},shallow:{org:1,liquid:1},water:{org:1,solid:1,liquid:1},goo:{org:1,solid:1,liquid:1},
  planks:{hard:1},pave:{hard:1},road:{hard:1},floor:{hard:1},floor2:{hard:1},rug:{hard:1},metal:{hard:1},
  cliff:{org:1,solid:1,raise:15},wall:{hard:1,solid:1,raise:26},ledge:{},
};
const KN=Object.keys(KIND),KI={};KN.forEach((k,i)=>{KI[k]=i;KIND[k].i=i;KIND[k].k=k;});
/** Default map characters. A map can add its own with legend:{'X':{t:'grass',obj:'well'}} */
const LEGEND={
  '.':{t:'grass'},',':{t:'tall'},'*':{t:'flowers'},'=':{t:'path'},'s':{t:'sand'},'m':{t:'mud'},'g':{t:'moss'},'i':{t:'myc'},
  '~':{t:'water'},':':{t:'shallow'},'%':{t:'goo'},'b':{t:'planks'},'-':{t:'pave'},'r':{t:'road'},'_':{t:'floor'},'"':{t:'floor2'},'c':{t:'rug'},'e':{t:'metal'},
  '^':{t:'cliff'},'#':{t:'wall'},'v':{t:'ledge'},' ':{t:'void'},
  'T':{t:'grass',obj:'tree'},'t':{t:'grass',obj:'bush'},'o':{t:'grass',obj:'rock'},'f':{t:'grass',obj:'fence'},'h':{t:'grass',obj:'hedge'},
};
/** Colour themes. Every value is a mid-tone; ramps are derived. */
const THEMES={
  meadow:{ground:['grass','#86cc5e'],tall:'#3f9f4c',path:'#e0c088',sand:'#ecd9a0',mud:'#a8794e',moss:'#5fae58',water:'#4c9ce8',cliff:['#96bf68','#ab7f56'],pave:'#cfc8b8',road:'#8a8a94',planks:'#c08a54',flower:['#f06070','#f8d048','#f8f8f0','#b080f0'],scatter:1},
  forest:{ground:['grass','#5fae54'],tall:'#2c7c42',path:'#c49f68',sand:'#d8c48c',mud:'#7d5b3e',moss:'#478c4a',water:'#3f86c4',cliff:['#6b9c54','#83644a'],pave:'#b0ab98',road:'#777',planks:'#a87848',flower:['#f8f8f0','#f8a0b8','#a0c0f8'],scatter:1.3},
  pond:{ground:['grass','#74bb68'],tall:'#3b8c56',path:'#cdb27c',sand:'#dccf9c',mud:'#86684a',moss:'#4e9a5a',water:'#3e92bc',cliff:['#7dae66','#8a765c'],pave:'#b8b8a8',road:'#808080',planks:'#b58558',flower:['#f8f8f0','#f0b0d8','#f8e070'],scatter:1.2},
  spore:{ground:['grass','#7f9a78'],tall:'#5b5c94',path:'#c8a890',sand:'#d8c4b0',mud:'#6d5468',moss:'#7a68a8',myc:'#e6dcf4',water:'#6a62c0',cliff:['#8b84a4','#6a5478'],pave:'#b4a8b8',road:'#77708a',planks:'#a77c78',flower:['#f0a0e0','#90f0d8','#f8f0a0'],scatter:1.4},
  sky:{ground:['cloud','#f4f4ff'],tall:'#8cdcb0',path:'#ffe4f0',sand:'#fff0c8',mud:'#d8c0f0',moss:'#a8f0c8',water:'#90c8ff',cliff:['#ffffff','#c4b8f0'],pave:'#f0e4ff',road:'#c0b8e0',planks:'#e8b088',flower:['#ff90c0','#ffd860','#80e0ff'],scatter:.8},
  honey:{ground:['comb','#f0b840'],tall:'#d08820',path:'#f8d070',sand:'#f8d880',mud:'#b87020',moss:'#d8a030',water:'#f8a818',goo:'#f0a010',cliff:['#f8cc58','#b06c18'],pave:'#f0c860',road:'#c08830',planks:'#c88838',floor:'#f4c454',wall:['#e8a830','#a86418'],flower:['#fff0a0','#f8f8f0'],scatter:.4},
  desert:{ground:['sand','#efcf8e'],tall:'#b9a04c',path:'#dfb06e',sand:'#f6e0a8',mud:'#b88450',moss:'#a8a858',water:'#48b0c8',cliff:['#e2ae72','#b86f48'],pave:'#d8bc90',road:'#a08c74',planks:'#b8844c',flower:['#f07070','#f8d060'],scatter:.8},
  city:{ground:['grass','#6cb866'],tall:'#38905a',path:'#d0c0a0',sand:'#d8d0b0',mud:'#7a6858',moss:'#58a060',water:'#4088d0',cliff:['#98a0b0','#68708a'],pave:'#c6c9d6',road:'#5b6078',planks:'#a88060',flower:['#f06070','#f8d048','#f8f8f0'],scatter:.6},
  neon:{ground:['pave','#4a4a6c'],tall:'#38805a',path:'#5c5880',sand:'#6a648c',mud:'#403c5c',moss:'#40706c',water:'#2c50a0',cliff:['#5c5880','#38345c'],pave:'#5a5a80',road:'#34344e',planks:'#6c587c',flower:['#ff60c0','#60f0ff'],scatter:.2},
  micro:{ground:['blade','#68b04c'],tall:'#2f8a3c',path:'#a87c50',sand:'#d0b080',mud:'#7a5438',moss:'#4c9448',myc:'#ece4d4',water:'#70c8f0',cliff:['#8a6a48','#5c4028'],pave:'#b0a898',road:'#706858',planks:'#c8b070',flower:['#f8f8f0','#f8e060'],scatter:1.4},
  ant:{ground:['dirt','#b5825a'],tall:'#7a9a48',path:'#d2a878',sand:'#e0c090',mud:'#8a5c3c',moss:'#7a8c48',myc:'#eae4d0',water:'#70b8d8',cliff:['#8a5a3a','#643c28'],pave:'#c8a07c',road:'#94694a',planks:'#c8a868',floor:'#c4966c',wall:['#94603c','#5c3822'],flower:['#f8f0d0'],scatter:.8},
  root:{ground:['dirt','#4a3f5e'],tall:'#3c7c78',path:'#665478',sand:'#786890',mud:'#3a3050',moss:'#3c8478',myc:'#b8f0e4',water:'#2c60b0',cliff:['#3a3150','#251f3a'],pave:'#5c5070',road:'#3c3450',planks:'#6c5470',flower:['#80ffe0','#f0a0ff','#fff0a0'],scatter:1.2},
  moon:{ground:['dust','#b4b6c8'],tall:'#7a80b0',path:'#cfd0de',sand:'#d8d8e4',mud:'#8c8ea4',moss:'#8088b0',water:'#4048a0',cliff:['#c2c4d4','#777a94'],pave:'#a8aabe',road:'#80829a',planks:'#908ca0',metal:'#98a0b8',flower:['#f8f8ff'],scatter:.8},
  ship:{ground:['plate','#5c6c8c'],tall:'#50a090',path:'#7484a4',sand:'#8494b4',mud:'#40506c',moss:'#409c88',water:'#40e0c0',goo:'#50f0a8',cliff:['#4c5c7c','#34405c'],pave:'#8494b0',road:'#485874',planks:'#6c7c98',floor:'#6c7c9c',floor2:'#54648a',rug:'#6048a0',metal:'#8c9cb8',wall:['#4c5a80','#2a3252'],wallstyle:'panel',flower:['#80ffe0'],scatter:0},
  lab:{ground:['tile','#e4ecf0'],path:'#d0dce4',water:'#60b8e0',floor:'#e6eef2',floor2:'#cfe2ea',rug:'#7cb8c8',metal:'#a8b4c0',pave:'#d0d8e0',road:'#a0a8b0',planks:'#c8a070',wall:['#c8dce4','#8ca8b8'],wallstyle:'lab',cliff:['#c8d4dc','#90a0b0'],tall:'#58a868',sand:'#e8e0c8',mud:'#b0a090',moss:'#80b890',flower:['#f8f8f0'],scatter:0},
  home:{ground:['wood','#d9a868'],path:'#c89858',water:'#60b8e0',floor:'#dcae70',floor2:'#e8d8b8',rug:'#c85450',metal:'#a8a8b0',pave:'#d8d0c0',road:'#a0a0a0',planks:'#c89058',wall:['#f0dcb0','#b88858'],wallstyle:'paper',cliff:['#d8b888','#a07850'],tall:'#58a868',sand:'#e8d8a8',mud:'#a07850',moss:'#80a860',flower:['#f8f8f0'],scatter:0},
  depot:{ground:['plate','#a8987c'],path:'#c4b494',water:'#40a0c8',floor:'#c8b898',floor2:'#b0a080',rug:'#8c3c48',metal:'#8c94a0',pave:'#d4c8ac',road:'#70685c',planks:'#b08850',wall:['#d8c8a0','#8c7450'],wallstyle:'office',cliff:['#a89878','#705c40'],tall:'#70a060',sand:'#d8c898',mud:'#80684c',moss:'#80906c',flower:['#f8f8f0'],scatter:0},
  tower:{ground:['tile','#c8ccd8'],path:'#b0b4c4',water:'#40c0a8',floor:'#cfd3de',floor2:'#a4aabc',rug:'#3c4864',metal:'#7c8498',pave:'#b8bcc8',road:'#606880',planks:'#8c7c70',wall:['#e8ecf2','#a0a8bc'],wallstyle:'office',cliff:['#9098ac','#606880'],tall:'#58a868',sand:'#d8d8d0',mud:'#808080',moss:'#90a8a0',flower:['#f8f8f0'],scatter:0},
};
Object.values(THEMES).forEach(t=>{t.floor=t.floor||t.pave;t.floor2=t.floor2||t.path;t.rug=t.rug||'#b84848';t.metal=t.metal||'#98a0b0';t.myc=t.myc||'#e8e0f0';t.goo=t.goo||'#60d060';t.wall=t.wall||[t.cliff[0],t.cliff[1]];});

/** Ground textures: (x,y,ramp,seed) → colour. x,y are world pixels. */
const TEX={
  grass(x,y,r){const n=vnoise(x/46,y/46,3);const b=n>.62?1:0;const cx=Math.floor(x/8),cy=Math.floor(y/8),h=hash2(cx,cy,7);
    if(h<.2){const lx=x-cx*8,ly=y-cy*8;const T=h<.1?["1.1","212"]:["2.2",".1."];const u=lx-2,v=ly-3;if(v>=0&&v<2&&u>=0&&u<3){const c=T[v][u];if(c==='1')return r[1];if(c==='2')return r[3];}}
    if(b&&hash2(x,y,9)<.05)return r[3];return b?mix32(r[2],r[3],.22):r[2];},
  sand(x,y,r){const w=Math.sin((y+Math.sin(x/19)*4+vnoise(x/30,y/30)*22)/4.2);if(w>.9)return r[3];if(w<-.965)return mix32(r[2],r[1],.35);return hash2(x,y,2)<.018?r[1]:r[2];},
  cloud(x,y,r){const n=vnoise(x/20,y/14,5)+vnoise(x/8,y/6,6)*.35;return n>.92?r[4]:n>.62?r[3]:n>.36?r[2]:mix32(r[2],'#c8d0ff',.4);},
  comb(x,y,r){const s=9,h=s*1.732;let q=((x%(s*3))+(s*3))%(s*3),w=((y%h)+h)%h;const d=hexEdge(q,w,s);return d<.9?r[1]:d<1.9?r[3]:r[2];},
  dirt(x,y,r){const h=hash2(x>>1,y>>1,4),n=vnoise(x/22,y/22,8);if(h<.02)return mix32(r[2],r[1],.5);if(h>.985)return r[3];return n>.6?mix32(r[2],r[3],.3):n<.3?mix32(r[2],r[1],.12):r[2];},
  dust(x,y,r){const cx=Math.floor(x/26),cy=Math.floor(y/22),h=hash2(cx,cy,3);if(h<.3){const dx=x-cx*26-13,dy=(y-cy*22-11)*1.5,R=4+h*18,d=Math.hypot(dx,dy);if(d<R-1.4)return mix32(r[2],r[1],dy<0?.6:.25);if(d<R)return dy<0?r[1]:r[4];}return hash2(x,y,4)<.02?r[3]:r[2];},
  blade(x,y,r){const n=vnoise(x/5,y/16,2);return n>.72?r[3]:n<.24?r[1]:hash2(x,y>>2,3)<.05?r[3]:r[2];},
  plate(x,y,r){const u=((x%32)+32)%32,v=((y%32)+32)%32;if(u===0||v===0)return r[1];if(u===1||v===1)return r[3];if((u===4||u===28)&&(v===4||v===28))return r[1];return r[2];},
  tile(x,y,r){const u=((x%16)+16)%16,v=((y%16)+16)%16;if(u===0||v===0)return r[1];if(u===1||v===1)return r[4];return((x>>4)+(y>>4))&1?r[3]:r[2];},
  wood(x,y,r){const v=((y%8)+8)%8,row=Math.floor(y/8),u=(x+row*23)%48;if(v===0)return r[1];if(u===0)return r[1];if(v===1)return r[3];return hash2(x>>3,y,5)<.1?mix32(r[2],r[1],.4):r[2];},
  pave(x,y,r){const v=((y%16)+16)%16,row=Math.floor(y/16),u=(((x+(row&1)*8)%16)+16)%16;if(u===0||v===0)return r[1];if(v===1||u===1)return r[3];const h=hash2(Math.floor((x+(row&1)*8)/16),row,5);return h<.18?mix32(r[2],r[1],.25):h>.85?mix32(r[2],r[3],.4):r[2];},
  road(x,y,r){const h=hash2(x,y,6);return h<.03?r[1]:h>.97?r[3]:r[2];},
  planks(x,y,r){const u=((x%6)+6)%6;if(u===0)return r[0];const row=Math.floor(x/6),j=(y+Math.floor(hash2(row,1)*40))%40;if(j===0)return r[1];if(u===1)return r[3];return hash2(row,y>>2,3)<.14?r[1]:r[2];},
  leaf(x,y,r){return TEX.dirt(x,y,r);},
};
function hexEdge(x,y,s){// distance-ish to nearest hexagon border
  const h=s*1.732;let best=1e9,b2=1e9;for(const[a,b]of[[0,0],[s*1.5,h/2],[s*3,0],[0,h],[s*3,h],[s*1.5,-h/2],[s*1.5,h*1.5]]){const d=Math.hypot(x-a,y-b);if(d<best){b2=best;best=d;}else if(d<b2)b2=d;}return(b2-best)/1.6;}
const _mx=new Map();
function mix32(a,b,t){let A=_mx.get(a);if(!A)_mx.set(a,A=new Map());let B=A.get(b);if(!B)A.set(b,B=new Map());let v=B.get(t);if(!v)B.set(t,v=mixHex(a,b,t));return v;}

const Terrain={
  CT:16,M:30,
  /** Parse rows into the grid. Called by defMap. */
  build(map){
    const rows=map.rows,h=rows.length,w=Math.max(...rows.map(r=>r.length));map.w=w;map.h=h;map.kind=new Uint8Array(w*h);map.auto=[];const L=Object.assign({},LEGEND,map.legend||{});
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ch=rows[y][x]===undefined?' ':rows[y][x];let e=L[ch];if(!e){console.warn(`map ${map.id}: unknown char "${ch}" at ${x},${y}`);e=L['.'];}
      map.kind[y*w+x]=KI[e.t];if(e.obj)map.auto.push([e.obj,x,y,Object.assign({auto:true},e.o)]);if(e.solid)(map.xsolid||(map.xsolid=new Set())).add(x+','+y);}
    map.chunks=new Map();
  },
  kindAt(m,x,y){if((x<0||y<0||x>=m.w||y>=m.h)&&(THEMES[m.theme]||0).wallstyle)return KI.wall;x=clamp(x,0,m.w-1);y=clamp(y,0,m.h-1);return m.kind[y*m.w+x];},
  /** Change one tile at runtime (bridges appearing, walls opening…) */
  set(m,x,y,kind){m.kind[y*m.w+x]=KI[kind];const c=this.CT;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)m.chunks.delete(Math.floor((x+i*2)/c)+','+Math.floor((y+j*2)/c));m.job=null;},
  ORDER:['path','sand','mud','moss','myc','shallow','water','goo','cliff'],
  chunk(m,cx,cy){const k=cx+','+cy;let c=m.chunks.get(k);if(!c){const j=m.job;if(j&&j.k===k){while(!j.step());c=j.out;m.job=null;}else c=this.paint(m,cx,cy);m.chunks.set(k,c);}return c;},
  /** Work on a piece just out of sight for a few milliseconds, so that it is ready when you get there */
  ahead(m,cx,cy,ms=4){const k=cx+','+cy;let j=m.job;if(!j||j.k!==k){j=m.job=this.job(m,cx,cy);j.k=k;}const t=performance.now();do{if(j.step()){m.chunks.set(k,j.out);m.job=null;return;}}while(performance.now()-t<ms);},
  has(m,cx,cy){return m.chunks.has(cx+','+cy);},
  /** Forget a map's pictures. Shrinking them first gives the memory back now; iPhones otherwise wait until they run out. */
  free(m){for(const c of m.chunks.values())for(const k of[c.c,...(c.foam||[])])k.width=k.height=0;m.chunks.clear();m.job=null;},
  _ramps(th){if(th._r)return th._r;const R={};for(const k of['tall','path','sand','mud','moss','myc','water','goo','pave','road','planks','floor','floor2','rug','metal'])if(th[k])R[k]=ramp(th[k]);R.ground=ramp(th.ground[1]);R.shallow=ramp(mixHex(mixHex(th.water,'#b8fff4',.4),th.sand||'#e8d8a8',.06));R.ctop=ramp(th.cliff[0]);R.cface=ramp(th.cliff[1]);R.wtop=ramp(th.wall[1]);R.wface=ramp(th.wall[0]);th._r=R;return R;},
  paint(m,cx,cy){const j=this.job(m,cx,cy);while(!j.step());return j.out;},
  /** One piece of ground as a list of short steps. Every pixel looks at its neighbours, so this is the slowest drawing in the game:
   *  numbers instead of names, flat arrays, and nothing worked out twice. M is wide enough that no look-up can leave the array. */
  job(m,cx,cy){
    const CT=this.CT,M=this.M,P=CT*TS,S=P+2*M,x0=cx*P-M,y0=cy*P-M,th=THEMES[m.theme]||THEMES.meadow,R=this._ramps(th);
    const L=new Uint8Array(S*S),self=this,K=KI,base=K.grass,ORD=this.ORDER.map(k=>K[k]);
    // (deep water lies on top of the shallows, so there is never a gap between the two)
    const isK=(k,tx,ty)=>{const v=self.kindAt(m,tx,ty);if(v===k)return 1;if(v===K.planks&&(k===K.water||k===K.shallow||k===K.goo)){for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(self.kindAt(m,tx+i,ty+j)===k)return 1;}if(k===K.shallow&&v===K.water)return 1;return 0;};
    const t0x=Math.floor(x0/TS)-1,t1x=Math.floor((x0+S)/TS)+1,t0y=Math.floor(y0/TS)-1,t1y=Math.floor((y0+S)/TS)+1;
    // pass 1: which kind owns each pixel (with rounded organic edges), one row of tiles at a time
    const own=ty=>{const py0=Math.max(ty*TS,y0),py1=Math.min((ty+1)*TS,y0+S);if(py0>=py1)return;
      for(let tx=t0x;tx<=t1x;tx++){const px0=Math.max(tx*TS,x0),px1=Math.min((tx+1)*TS,x0+S);if(px0>=px1)continue;
        const here=self.kindAt(m,tx,ty),hk=KIND[KN[here]];let flat=-1,orgs=null,tab=null;
        if(hk.hard||here===K.void)flat=here;
        else{const near=new Set();for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const v=self.kindAt(m,tx+i,ty+j);near.add(v);if(v===K.planks)for(const q of['water','shallow','goo'])if(isK(K[q],tx+i,ty+j))near.add(K[q]);}
          if(near.size===1)flat=hk.org?here:base;
          else{orgs=ORD.filter(k=>near.has(k));tab=new Float64Array(orgs.length*9);for(let q=0;q<orgs.length;q++)for(let j=0;j<3;j++)for(let i=0;i<3;i++)tab[q*9+j*3+i]=isK(orgs[q],tx+i-1,ty+j-1);if(!orgs.length)flat=base;}}
        if(flat>=0){for(let py=py0;py<py1;py++){const r=(py-y0)*S-x0;L.fill(flat,r+px0,r+px1);}continue;}
        for(let py=py0;py<py1;py++){const fy=(py+.5)/TS-.5,iy=Math.floor(fy),v=fy-iy,jy=(iy-ty+1)*3,r=(py-y0)*S-x0;
          for(let px=px0;px<px1;px++){const fx=(px+.5)/TS-.5,ix=Math.floor(fx),u=fx-ix,n=(vnoise(px/5,py/5,11)-.5)*.2,at=jy+ix-tx+1;let k=base;
            for(let q=0;q<orgs.length;q++){const a=q*9+at,o=orgs[q],c=(tab[a]*(1-u)+tab[a+1]*u)*(1-v)+(tab[a+3]*(1-u)+tab[a+4]*u)*v;if(c+(o===K.cliff?n*.6:n)>.5)k=o;}
            L[r+px]=k;}}}};
    // between the passes: what is about, in blocks of 16 pixels, so that most pixels can skip the long looks around them
    const LIQ=new Uint8Array(256),UP=new Uint8Array(256);LIQ[K.water]=LIQ[K.shallow]=LIQ[K.goo]=1;UP[K.cliff]=UP[K.wall]=1;
    const BW=(S>>4)+1,dry=new Uint8Array(BW*BW),high=new Uint8Array(BW*BW);let run=null,wet=false,foam=null;
    const survey=()=>{let anyUp=false,anyWet=false;for(let y=0;y<S;y++){const b=(y>>4)*BW,r=y*S;for(let x=0;x<S;x++){const k=L[r+x];if(LIQ[k])anyWet=true;else{if(k!==K.void&&k!==K.planks)dry[b+(x>>4)]=1;if(UP[k]){high[b+(x>>4)]=1;anyUp=true;}}}}
      if(anyUp){run=new Uint8Array(S*S);for(let y=S-1;y>=0;y--){const r=y*S;for(let x=0;x<S;x++){const i=r+x,k=L[i];if(UP[k])run[i]=y<S-1&&L[i+S]===k?Math.min(99,run[i+S]+1):1;}}}
      if(anyWet)foam=[new Px(P,P),new Px(P,P),new Px(P,P)];};
    // pass 2: shade
    const out=new Px(P,P),D=out.d,at=(x,y)=>L[y*S+x],gtex=TEX[th.ground[0]]||TEX.grass,G=R.ground,dark='#201838';
    const ftex=TEX[th.floorstyle||(th.wallstyle==='paper'?'wood':th.ground[0]==='plate'?'plate':th.ground[0]==='comb'?'comb':th.ground[0]==='dirt'?'dirt':'tile')];
    const shade=y=>{const ly=y+M,wy=y+cy*P,b0=((ly-5)>>4)*BW,b1=(ly>>4)*BW;for(let x=0;x<P;x++){
      const lx=x+M,wx=x+cx*P,i=ly*S+lx,k=L[i];let c=null;
      if(k===K.void){if(!m.backdrop)c=m.voidColor||'#12121c';}
      else if(UP[k])c=self._raised(at,k,lx,ly,wx,wy,th,R,m,run[i]);
      else if(LIQ[k]){wet=true;const ya=((ly-7)>>4)*BW,yb=((ly+7)>>4)*BW,xa=(lx-7)>>4,xb=(lx+7)>>4;c=self._liquid(L,S,i,k,wx,wy,R,foam,y*P+x,LIQ,!(dry[ya+xa]|dry[ya+xb]|dry[yb+xa]|dry[yb+xb]));}
      else{
        if(k===base)c=gtex(wx,wy,G);
        else if(k===K.path){c=TEX.dirt(wx,wy,R.path);if(L[i-S]===base)c=mix32(R.path[1],G[0],.35);else if(L[i-2*S]===base||L[i-3*S]===base)c=mix32(R.path[2],R.path[1],.55);else if(L[i+S]===base)c=R.path[3];else if(L[i-1]===base||L[i+1]===base)c=mix32(R.path[2],R.path[1],.5);}
        else if(k===K.sand){c=TEX.sand(wx,wy,R.sand);if(L[i-S]===base)c=R.sand[1];else if(L[i+S]===base)c=R.sand[4];}
        else if(k===K.mud){c=TEX.dirt(wx,wy,R.mud);if(L[i-S]!==k)c=R.mud[0];else if(L[i-2*S]!==k)c=R.mud[1];else if(hash2(wx>>2,wy>>1,5)<.04)c=R.mud[4];}
        else if(k===K.moss){c=TEX.grass(wx,wy,R.moss);if(L[i+S]!==k)c=R.moss[1];else if(L[i-S]!==k)c=R.moss[3];}
        else if(k===K.myc){const n=vnoise(wx/7,wy/7,2);c=n>.46&&n<.56?R.myc[4]:n>.4&&n<.62?R.myc[2]:mix32(G[2],R.myc[1],.45);}
        else if(k===K.planks){c=TEX.planks(wx,wy,R.planks);if(L[i-S]!==k)c=R.planks[4];else if(L[i+S]!==k)c=R.planks[0];}
        else if(k===K.pave){c=TEX.pave(wx,wy,R.pave);if(L[i+S]===K.road)c=R.pave[1];else if(L[i+2*S]===K.road)c=R.pave[4];else if(L[i+S]===base||L[i-S]===base||L[i+1]===base||L[i-1]===base)c=R.pave[1];}
        else if(k===K.road){c=TEX.road(wx,wy,R.road);if(L[i-S]===K.pave||L[i-2*S]===K.pave)c=R.road[1];}
        else if(k===K.rug){const u=((wx%8)+8)%8,v=((wy%8)+8)%8;c=(u===3&&v===3)?R.rug[4]:((wx+wy)&7)===0?R.rug[1]:R.rug[2];if(L[i-S]!==k||L[i+S]!==k||L[i-1]!==k||L[i+1]!==k)c=R.rug[0];else if(L[i-3*S]!==k||L[i+3*S]!==k||L[i-3]!==k||L[i+3]!==k)c='#f0d070';}
        else if(k===K.metal)c=TEX.plate(wx,wy,R.metal);
        else if(k===K.floor)c=ftex(wx,wy,R.floor);
        else if(k===K.floor2)c=TEX.tile(wx,wy,R.floor2);
        // soft shadow under raised things and buildings' walls
        const xa=(lx-3)>>4,xb=lx>>4;if(high[b0+xa]|high[b0+xb]|high[b1+xa]|high[b1+xb]){for(let d=1;d<=5;d++)if(UP[L[i-d*S]]){c=mix32(c,dark,d<4?.3:.16);break;}if(UP[L[i-3]])c=mix32(c,dark,.14);}
      }
      if(c)D[y*P+x]=c32(c);}};
    const J={out:null};let stage=0,row=t0y;
    J.step=()=>{
      if(stage===0){own(row);if(++row>t1y){stage=1;row=0;}}
      else if(stage===1){survey();stage=2;}
      else if(stage===2){for(let n=0;n<8&&row<P;n++)shade(row++);if(row>=P)stage=3;}
      else if(stage===3){const o={c:null,foam:null,flw:[]};self._plants(m,cx,cy,out,th,R,o);o.c=out.canvas();if(wet)o.foam=foam.map(f=>f.canvas());J.out=o;stage=4;}
      return stage===4;};
    return J;
  },
  /** down = how many pixels of the same kind there are from here down, this one included */
  _raised(at,k,lx,ly,wx,wy,th,R,m,down){
    const wall=k===KI.wall,H=wall?26:15,j=Math.min(H+1,down),face=j<=H,F=wall?R.wface:R.cface,Tp=wall?R.wtop:R.ctop;
    if(face){const d=H-j; // d: pixels below the lip
      if(wall)return this._wall(th,F,Tp,wx,wy,d,j,H);
      if(d<=1)return F[4];const s=vnoise(wx/4,wy/11,6),g=hash2(wx>>2,wy>>3,8);let v=s>.66?3:s<.3?1:2;if(j<=2)v=0;else if(j<=5)v=Math.max(0,v-1);if(g<.08)v=0;return F[v];}
    // wall tops: a lit rim round the room, then darkness, like looking into a doll's house
    if(wall){for(let q=1;q<=3;q++)if(at(lx,ly+H+q)!==k)return Tp[3];let near=9;for(let q=1;q<=4&&near===9;q++)if(at(lx,ly-q)!==k||at(lx-q,ly)!==k||at(lx+q,ly)!==k||at(lx-q,ly-q)!==k||at(lx+q,ly-q)!==k||at(lx-q,ly+H)!==k||at(lx+q,ly+H)!==k)near=q;if(near===1)return mix32(Tp[2],'#14101c',.45);if(near<=3)return Tp[2];if(near===4)return mix32(Tp[2],'#14101c',.45);return th.wallstyle?(m.voidColor||'#12121c'):mix32(Tp[1],'#14101c',.5);}
    if(at(lx,ly+H+1)!==k)return Tp[4];
    if(at(lx,ly-1)!==k)return Tp[1];if(at(lx-1,ly)!==k)return Tp[3];if(at(lx+1,ly)!==k)return Tp[1];
    const st=th.ground[0];return(st==='grass'||st==='blade'?TEX.grass:st==='sand'?TEX.sand:st==='dust'?TEX.dust:st==='cloud'?TEX.cloud:TEX.dirt)(wx,wy,Tp);
  },
  /** d = pixels down from the top of the wall face, j = pixels up from the floor */
  _wall(th,F,Tp,x,y,d,j,H){const st=th.wallstyle;
    if(d<=0)return F[4];if(j<=1)return Tp[0];
    if(st==='paper'){if(j<=4)return j===4?Tp[3]:Tp[1];if(j<=9)return j===9?Tp[2]:((x%12)===0?Tp[1]:Tp[2]);const u=((x%10)+10)%10;return u<5?F[3]:(u===7&&d%6===3?F[1]:F[2]);}
    if(st==='lab'){if(j<=3)return Tp[1];if(j===10||j===11)return'#58b8c8';const u=((x%32)+32)%32;return u===0?F[1]:u===1?F[4]:F[3];}
    if(st==='panel'){const u=((x%24)+24)%24;if(j<=3)return Tp[0];if(u===0)return F[0];if(u===1)return F[3];if(j===13&&u>5&&u<19)return'#50f0d0';if(j===14&&u>5&&u<19)return'#2a8a88';return d<4?F[3]:F[2];}
    if(st==='office'){if(j<=4)return j===4?Tp[3]:Tp[1];const u=((x%40)+40)%40;return u===0?F[1]:F[d<3?3:2];}
    const n=vnoise(x/4,y/9,6);return j<=4?F[0]:n>.62?F[3]:n<.34?F[1]:F[2];
  },
  /** calm = nothing dry anywhere near */
  _liquid(L,S,i,k,wx,wy,R,foam,p,LIQ,calm){
    const r=k===KI.goo?R.goo:k===KI.shallow?R.shallow:R.water,K=KI;
    // the bank: a few pixels of earth where land drops to water
    if(k!==K.shallow)for(let d=1;d<=4;d++){const q=L[i-d*S];if(!LIQ[q]){if(q===K.planks)return d<4?r[0]:r[1];if(q===K.void)break;const e=q===K.sand?R.sand:q===K.cliff?R.cface:R.mud||R.path;return d===1?e[1]:d<4?e[0]:r[0];}}
    else{const over=L[i-S];if(!LIQ[over]&&over!==K.void)return r[1];}
    let near=99;if(!calm){const dry=q=>!LIQ[q]&&q!==K.void&&q!==K.planks;for(let d=1;d<=7;d++){const e=d*.7|0,f=e*S,g=d*S;if(dry(L[i+d])||dry(L[i-d])||dry(L[i+g])||dry(L[i-g])||dry(L[i+e+f])||dry(L[i-e+f])||dry(L[i+e-f])||dry(L[i-e-f])){near=d;break;}}
      for(let f=0;f<3;f++)if((near===2+f||(near===5&&f===1))&&vnoise(wx/6+f*3,wy/6,12)>.42)foam[f].d[p]=c32(k===K.goo?r[4]:'#f0fbff');}
    if(near<=1)return r[3];if(near<=6)return mix32(r[2],r[3],.5);
    if(k===K.water&&(L[i-1]===K.shallow||L[i+1]===K.shallow||L[i-S]===K.shallow||L[i+S]===K.shallow||L[i-2]===K.shallow||L[i-2*S]===K.shallow))return mix32(r[2],r[1],.7);   // where it gets deep
    if(k===K.shallow){const v=vnoise(wx/9,wy/5,15);if(v>.7)return mix32(r[2],R.sand?R.sand[2]:r[3],.2);if(v>.47&&v<.5)return mix32(r[2],r[4],.45);}   // the sandy bottom, and the light on it
    const n=vnoise(wx/34,wy/20,4),q=((wy%16)+16)%16,row=Math.floor(wy/16);const u=(wx+row*13+Math.floor(hash2(row,Math.floor((wx+row*13)/32),3)*14))%32;
    if(q===5&&u>=4&&u<10)return r[3];if(q===6&&(u===3||u===10))return r[3];return n>.6?mix32(r[2],r[1],.3):r[2];
  },
  // tall grass, flowers, ledges and small free decorations
  _plants(m,cx,cy,out,th,R,o){const CT=this.CT,P=CT*TS,K=KI,tall=R.tall||R.ground;
    for(let ty=cy*CT-1;ty<=(cy+1)*CT;ty++)for(let tx=cx*CT-1;tx<=(cx+1)*CT;tx++){if(tx<0||ty<0||tx>=m.w||ty>=m.h)continue;const k=m.kind[ty*m.w+tx],px=tx*TS-cx*P,py=ty*TS-cy*P;out.at(px,py);
      if(k===K.tall){const is=(x,y)=>x<0||y<0||x>=m.w||y>=m.h||m.kind[y*m.w+x]===K.tall;this.tuft(out,0,0,tall,tx,ty,{l:is(tx-1,ty),r:is(tx+1,ty),u:is(tx,ty-1),d:is(tx,ty+1),dry:/sand|dust/.test(th.ground[0])});}
      else if(k===K.shallow)this.shoal(out,tx,ty,R,tall,(x,y)=>{const q=m.kind[(ty+y)*m.w+tx+x];return q===K.shallow||q===K.water;});
      else if(k===K.flowers)for(let i=0;i<4;i++){const h=hash2(tx,ty,20+i),fx=2+(i&1)*8+Math.floor(h*4),fy=2+(i>>1)*8+Math.floor(hash2(ty,tx,i)*4),c=th.flower[Math.floor(hash2(tx,ty,40+i)*th.flower.length)];this.flower(out,fx,fy,c,R.ground);}
      else if(k===K.ledge){const g=R.ground,e=R.cface;for(let x=0;x<16;x++){const w=vnoise((tx*16+x)/5,1,3)>.5?1:0;out.set(x,6+w,g[4]);out.set(x,7+w,g[3]);out.set(x,8+w,g[1]);for(let y=9+w;y<13;y++)out.set(x,y,y<11?e[2]:e[1]);out.set(x,13,e[0]);out.set(x,14,mix32(g[2],'#201838',.3));}}
      else if(k===K.grass&&th.scatter&&!(m.plain)){const h=hash2(tx,ty,77);if(h<.03*th.scatter)this.flower(out,4+Math.floor(h*200)%8,5+Math.floor(h*900)%7,th.flower[Math.floor(hash2(ty,tx,5)*th.flower.length)],R.ground);else if(h>1-.02*th.scatter){const e=R.cface||R.mud;out.rect(6,9,4,2,e[3]);out.rect(5,10,6,2,e[2]);out.rect(5,12,6,1,e[0]);out.set(7,9,e[4]);}}
    }out.at(0,0);},
  /** What stands and lies about in shallow water: that is how you can tell that you can walk in it */
  shoal(p,tx,ty,R,tall,wet){const h=hash2(tx,ty,61),u=hash2(ty,tx,62),x=2+Math.floor(u*9),y=4+Math.floor(hash2(tx,ty,63)*8),s=R.shallow;
    if(h<.3){p.rect(x-1,y+2,6,1,s[3]);p.set(x-2,y+1,s[4]);p.set(x+5,y+1,s[4]);for(const[i,n,c]of[[0,4,2],[1,7,3],[2,5,1],[3,8,3],[4,5,2]])for(let j=0;j<n;j++)p.set(x+i+(i===0&&j>2?-1:i===4&&j>3?1:0),y+1-j,j===n-1?tall[4]:j<1?tall[0]:tall[c]);}
    else if(h<.5){const e=R.mud||R.path;for(const[i,j,w]of[[0,0,3],[5,2,2],[2,4,2]]){p.rect(x+i,y+j,w,1,mix32(e[3],s[2],.35));p.rect(x+i,y+j+1,w,1,mix32(e[1],s[2],.45));}}
    else if(h<.6&&wet(-1,0)&&wet(1,0)&&wet(0,-1)&&wet(0,1)){p.rect(x,y,5,1,tall[3]);p.rect(x-1,y+1,7,2,tall[2]);p.rect(x,y+3,5,1,tall[1]);p.set(x+3,y+1,s[2]);p.set(x+4,y,s[2]);p.rect(x-1,y+4,7,1,s[1]);}},
  flower(p,x,y,c,g){const r=ramp(c);p.set(x+1,y+3,g[0]);p.set(x+1,y+4,g[1]);p.set(x+2,y+4,g[1]);p.set(x+1,y,r[3]);p.set(x,y+1,r[2]);p.set(x+2,y+1,r[2]);p.set(x+1,y+2,r[1]);p.set(x+1,y+1,c==='#f8d048'||c==='#f8e060'?'#e08030':'#f8d048');},
  /** Dry country: tall grass grows as fans of blades with bare ground between them. */
  clumps(p,x,y,r,tx,ty){for(let c=0;c<4;c++){const h=hash2(tx*2+(c&1),ty*2+(c>>1),13),cx=x+4+(c&1)*8+(c>1?-2:1)+Math.floor(h*3)-1,by=y+7+(c>>1)*8+Math.floor(h*10)%2,b=h>.5?1:0;
      for(let i=-3;i<=3;i++)p.set(cx+i,by+1,i*i>4?'#3a243028':'#3a243050');
      const L=[[-3,4,1],[3,4,1],[-2,5+b,2],[2,6-b,2],[-1,6,3],[1,5+b,2],[0,7,3]];
      for(const[lean,len,tone]of L)for(let k=0;k<len;k++){const px=cx+Math.round(lean*(k/len)*(k/len)*1.15+lean*.3),py=by-k;p.set(px,py,k===len-1?r[4]:k<2?r[Math.max(0,tone-2)]:r[tone]);}}},
  /** One 16×16 tile of tall grass. `n` says which neighbours are tall too: open sides get a ragged edge, and on sand it grows in separate clumps. */
  tuft(p,x,y,r,tx=0,ty=0,n={l:1,r:1,u:1,d:1}){if(n.dry)return this.clumps(p,x,y,r,tx,ty);const wob=(k,s)=>Math.floor(vnoise(k/2.3,s,9)*3.4);
    for(let j=0;j<16;j++)for(let i=0;i<16;i++){const gx=tx*16+i,gy=ty*16+j;
      if(!n.l&&i<wob(gy,1)||!n.r&&15-i<wob(gy,2)||!n.u&&j<1+wob(gx,3)||!n.d&&15-j<wob(gx,4))continue;
      p.set(x+i,y+j,j>12||(!n.d&&j>11)?r[0]:r[1]);}
    for(let row=0;row<2;row++)for(let i=0;i<4;i++){if(row&&i===3&&!n.r)continue;const bx=x+i*4+(row?2:0),by=y+row*8,h=Math.floor(hash2(tx*4+i,ty*2+row,3)*3);const B=[[1,0,4],[1,1,3],[0,2,3],[1,2,3],[2,2,2],[0,3,2],[1,3,3],[2,3,2],[0,4,2],[1,4,2],[2,4,1],[3,3,2],[3,4,2],[0,5,2],[1,5,2],[2,5,1],[3,5,1],[0,6,1],[1,6,2],[2,6,1]];for(const[a,b,c]of B)if(bx+a<x+16)p.set(bx+a,by+b+(h>1?1:0)+1,r[c]);}},
};
