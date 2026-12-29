'use strict';
// ─────────────────────────────────────────────────────────────
// rules.js — how a battle works. No drawing, no input, no waiting.
//
//   Rules    pure formulas: damage, catching, XP, how good a move is right now
//   Fighter  one bug while it is in a battle (stages, status, shield…)
//   Fight    the turn loop. It asks a `view` for decisions and tells it what
//            happened: const result = await new Fight(options).run(view)
//
// The view is js/battle/scene.js in the game and a silent stand-in in tools/sim.js,
// so balance is measured on exactly the code people play.
// ─────────────────────────────────────────────────────────────
const Rules={
  STAGES:[.5,.59,.74,1,1.35,1.7,2],                      // multiplier for stage −3…+3
  /** How many rounds a status lasts (sleep: how many turns are lost). */
  LASTS:{poison:()=>5,sleep:()=>rint(1,3),stun:()=>4,sticky:()=>4,dizzy:()=>3},
  /** Damage multipliers for a well-timed A: on the attack, and on the guard. */
  HIT:{good:1.15,perfect:1.3},GUARD:{good:.75,perfect:.5},
  CRIT:1/16,ALLY:.55,BREATHER:.15,
  /** Damage eases off as levels climb, so equals always trade four or five blows. */
  pace:lv=>clamp(1.08-lv*.004,.8,1),

  /** Damage before luck: average roll, no critical. */
  power(u,t,mv,scale=1){
    const base=((2*u.lv/5+2)*mv.p*u.stat('atk')/t.stat('def'))/50+2;
    return base*typeMult(mv.t,t.type)*(mv.t===u.type?1.15:1)*.95*Rules.pace(u.lv)*scale;
  },
  damage(u,t,mv,scale=1){
    const crit=chance((mv.fxt&&mv.fxt.crit||Rules.CRIT)+(u.side==='mine'&&hasPerk('crit')?.06:0));
    const d=Rules.power(u,t,mv,scale)*rnd(.95,1.05)*(crit?1.5:1);
    return{dmg:Math.max(1,Math.round(d)),mult:typeMult(mv.t,t.type),crit};
  },
  hits:mv=>mv.fxt.multi?(mv.fxt.multi[0]+mv.fxt.multi[1])/2:1,

  /** How good is this move right now, roughly 0…1.5? Used by foes, by the test bot and by the simulator. */
  score(u,t,mv){
    const f=mv.fxt,hurt=1-u.hp/u.max;let s=0;
    if(mv.p){
      const est=Rules.power(u,t,mv)*Rules.hits(mv),frac=Math.min(1,est/Math.max(1,t.hp)),acc=mv.acc/100;
      s=frac*acc;if(frac>=1)s+=.35*acc+(f.first?.25:0);
      if(f.charge)s*=.5;if(f.recharge)s*=frac>=1?1:.7;
      if(f.drain)s+=hurt*f.drain*.35;if(f.recoil)s-=hurt*.25;
      if(f.status&&!t.status)s+=.12*f.chance;
    }else{
      const healthy=t.hp/t.max;
      if(f.heal)s=Math.max(s,hurt>.5?hurt*f.heal*1.5/(1+u.heals*2):0);
      if(f.status&&!t.status&&!(f.status==='sleep'&&t.awake))s=Math.max(s,(f.status==='sleep'?.5:.42)*mv.acc/100*healthy);
      if(f.stage){const who=f.side==='self'?u:t,room=Object.keys(f.stage).some(k=>Math.abs(who.stage[k])<2);if(room&&hurt<.45)s=Math.max(s,.36*healthy*(f.stage.atk?1:.75));}
      if(f.shield)s=u.hid?0:Math.max(s,u.shield?0:.18);
    }
    return s;
  },
  /** The best move for u against t. */
  best(u,t){return u.moves.map(m=>[m,Rules.score(u,t,m)]).sort((a,b)=>b[1]-a[1])[0][0];},
  /** A foe's choice. skill = how often it plays its best move; otherwise something plausible at random. */
  pick(u,t,skill){
    if(chance(skill))return Rules.best(u,t);
    return wpick(u.moves.map(m=>[m,m.p?m.p*Rules.hits(m):(Rules.score(u,t,m)>0?30:3)]));
  },

  /** XP for one bug from beating a foe. Catches up bugs that are behind, slows down bugs that are ahead. */
  xp(foe,bug,o={}){
    const b=BUGS[foe.id].base,yieldOf=(.95+(b.hp+b.atk+b.def+b.spd)/300)*(1+foe.lv*.0075);
    return Math.max(1,Math.round(foe.lv*yieldOf*clamp(1+(foe.lv-bug.lv)*.2,.25,3)*(o.trainer?1.6:1)*(o.fought?1:.6)*(hasPerk('xp')?1.2:1)));
  },

  /** Chance of the net closing, 0…1. */
  catchChance(foe,o={}){
    const rare=BUGS[foe.id].rare||0,base=[.55,.26,.12,0][rare];if(!base)return 0;
    let p=base*(1.35-foe.hp/foe.max)*(o.net||1)*(foe.status?1.5:1)*(hasPerk('catch')?1.25:1)+(o.misses||0)*.08;
    if(foe.lv<=10)p*=1.3;                                  // the first few hours are generous
    if(foe.bug.gold)p=Math.max(p,(.25+.35*(1-foe.hp/foe.max))*(1+((o.net||1)-1)*.22)+(o.misses||0)*.08);   // a golden bug should never be heartbreak, but it does want to be tired first, and a better net shows (1, 1.15, 1.35)
    return clamp(p,.04,1);
  },
  odds:p=>p>=.95?'Certain':p>=.6?'Good':p>=.32?'Fair':'Tricky',

  /** Turn a bug into its next form: keeps how hurt it was, marks the dex. */
  evolve(bug,into){
    const k=bug.hp/statsOf(bug).hp;bug.id=into;bug.hp=Math.max(1,Math.round(statsOf(bug).hp*k));if(bug.giant)bug.giant=Math.max(bug.giant,Fish.size(into,1.1));   // a giant grows up to be a giant
    markSeen(into);G.caught[into]=(G.caught[into]||0)+1;
  },
  /** Moves the new form should be offered straight after evolving. */
  evoMoves(bug,from){const e=BUGS[from].evo,min=e?e[0]:1;return LEARN[bug.id].filter(([l,m])=>l>=min&&l<=bug.lv&&!bug.moves.includes(m)).map(l=>l[1]).slice(-2);},
};

class Fighter{
  /** o.scale: health multiplier (used to ease off after a loss) */
  constructor(bug,side,index,o={}){
    this.bug=bug;this.side=side;this.index=index;this.scale=o.scale||1;this.o=o;
    this.stage={atk:0,def:0,spd:0};this.status=null;this.left=0;this.awake=0;this.heals=0;
    this.shield=this.hid=this.rest=this.silent=this.out=this.fought=this.known=false;this.charge=null;this.refresh();
  }
  /** Re-read stats after a level up. */
  refresh(){this.base=statsOf(this.bug);this.max=Math.max(1,Math.floor(this.base.hp*this.scale));}
  get id(){return this.bug.id;}get lv(){return this.bug.lv;}get type(){return BUGS[this.bug.id].type;}
  get name(){return bugName(this.bug);}
  get hp(){return this.bug.hp;}set hp(v){this.bug.hp=clamp(Math.round(v),0,this.max);}
  get moves(){return this.bug.moves.map(n=>MOVES[n]).filter(Boolean);}
  get usable(){return this.hp>0&&!this.silent;}
  stat(k){let v=this.base[k]*Rules.STAGES[this.stage[k]+3];if(k==='spd')v*=this.status==='sticky'?.25:this.status==='stun'?.5:1;return Math.max(1,v);}
  /** Leaving the field shakes off everything that was about position. */
  leave(){this.stage={atk:0,def:0,spd:0};this.charge=null;this.rest=this.shield=this.hid=false;if(this.status==='dizzy'||this.status==='sticky')this.status=null;}
}

class Fight{
  /** o: see docs/BATTLE.md. Extra: sure (nets never fail), noCatch, snacks (how often a boss may heal). */
  constructor(o){
    this.o=o;this.trainer=o.kind!=='wild';this.boss=!!o.boss;this.turn=0;this.over=null;this.nets=0;this.done=new Set();
    this.mine=G.party.map((b,i)=>new Fighter(b,'mine',i));
    const scale=1-.1*Math.min(this.boss?7:3,o.tries||0);
    this.foes=o.team.map(([id,lv,p],i)=>{const b=newBug(id,lv,p||{});if(this.boss)b.iv={hp:9,atk:9,def:9,spd:9};const f=new Fighter(b,'foe',i,{scale,look:p||{}});f.hp=f.max;if(o.first)f.hp=Math.max(1,Math.round(f.max*(o.hp||.85)));return f;});
    this.a=this.mine.find(f=>f.hp>0)||this.mine[0];this.d=this.foes[0];this.a.fought=true;
    this.skipFoe=!!o.first;this.snacks=o.snacks!==undefined?o.snacks:this.boss?1:0;
    this.ally=o.ally?new Fighter(newBug(o.ally.bug[0],o.ally.bug[1],o.ally.bug[2]||{}),'ally',0):null;
    this.hum=o.hum||0;this.learned=[];this.evos=new Map();this.moulted=[];
  }
  label(f){return f.side==='foe'?(this.trainer?'Foe ':'Wild ')+f.name:f.side==='ally'?`${this.o.ally.name}'s ${f.name}`:f.name;}
  /** Note a foe down in the dex. `known` = you had met this species before, so its type is no secret. */
  meet(f){f.known=!!G.seen[f.id];markSeen(f.id);}
  other(f){return f===this.d?this.a:this.d;}
  get canRun(){return !this.trainer&&!this.o.noRun&&this.a.status!=='sticky';}
  get canSwitch(){return this.a.status!=='sticky';}
  get canCatch(){return !this.trainer&&!this.o.noCatch&&!this.o.nocatch;}
  get bench(){return this.mine.filter(f=>f!==this.a&&f.usable);}
  catchChance(net){return this.o.sure?1:Rules.catchChance(this.d,{net:net&&ITEMS[net]?ITEMS[net].rate:1,misses:this.nets});}
  /** Nobody has a HUM meter until Margo explains it (or, in older saves, once she has been beaten). */
  static get hums(){return!!(G.flags.humTold||G.flags.gameDone||questPast('c1_crest'));}
  addHum(n){if(!Fight.hums)return;this.hum=clamp(this.hum+n*(n>0&&hasPerk('hum')?1.4:1),0,100);}

  // ── the loop ──
  async run(view){
    this.v=view;G.stats.battles++;this.meet(this.d);
    await view.intro(this);
    await this.fire('start');await this.settle();
    while(!this.over)await this.round();
    if(this.over.win){G.stats.wins++;await this.fire('end');if(this.trainer)G.money+=this.prize=Math.round((this.o.money===undefined?this.foes[0].lv*12:this.o.money)*(hasPerk('money')?1.25:1));}
    // A breather for whoever is standing. If the last blow took everybody with it, the winner gets up again.
    const up=this.mine.some(f=>f.hp>0);for(const f of this.mine){f.bug.status=null;if(!this.over.lost&&(f.hp>0||!up&&f===this.a))f.hp+=f.max*Rules.BREATHER;}
    await view.outro(this);
    for(const[f,m]of this.learned)await this.teach(f,m);
    for(const[f,into]of this.evos)if(f.hp>0){const from=f.id;await view.evolve(f.bug,into);if(f.id===from)Rules.evolve(f.bug,into);for(const m of Rules.evoMoves(f.bug,from))await this.teach(f,m);}
    return this.over;
  }
  async teach(f,m){
    if(f.bug.moves.includes(m))return;
    if(f.bug.moves.length<4){f.bug.moves.push(m);await this.v.learned(f,m);return;}
    const i=await this.v.learn(f.bug,m);if(i>=0)f.bug.moves[i]=m;
  }
  async round(){
    this.turn++;await this.fire('turn');await this.settle();if(this.over)return;
    const a=this.a,d=this.d,act=a.charge?{k:'move',m:a.charge}:a.rest?{k:'rest'}:await this.v.choose(this);
    if(act.k==='win'){await this.autoWin();return;}
    const foeAct=this.skipFoe?{k:'none'}:this.foeAct();this.skipFoe=false;
    const queue=[{u:a,act,pri:this.priority(act)},{u:d,act:foeAct,pri:this.priority(foeAct)}]
      .sort((x,y)=>y.pri-x.pri||y.u.stat('spd')-x.u.stat('spd')||Math.random()-.5);
    for(const{u,act}of queue){
      // Whoever arrived or left this round doesn't get to act, except the bug that was switched in on purpose being attacked.
      if(this.over||u.hp<=0||(u.side==='foe'&&u!==this.d)||(u.side==='mine'&&u!==this.a))continue;
      await this.act(u,act);await this.settle();
      if(this.d!==d)return;                                 // the foe went down: a fresh round for the next one
    }
    if(this.over)return;
    if(this.ally&&this.d.hp>0){const m=Rules.best(this.ally,this.d);await this.strike(this.ally,this.d,m,{scale:Rules.ALLY});await this.settle();if(this.over||this.d!==d)return;}
    await this.endRound();
  }
  priority(act){return({switch:9,item:9,net:9,run:9,snack:9,burst:5}[act.k])||(act.k==='move'&&act.m.fxt.first?1:0);}
  /** What the foe does this round. */
  foeAct(){
    const u=this.d,t=this.a;if(u.charge)return{k:'move',m:u.charge};if(u.rest)return{k:'rest'};
    if(this.snacks>0&&u.hp<u.max*.3&&u.index===this.foes.length-1)return{k:'snack'};
    return{k:'move',m:Rules.pick(u,t,this.boss?.9:this.trainer?.7:.25)};
  }
  async act(u,act){
    switch(act.k){
      case'move':return this.useMove(u,act.m);
      case'burst':{const m=Fight.burstOf(u);this.hum=0;this.cure(u);await this.v.burst(u,this.other(u),m);return this.land(u,this.other(u),m,{grade:'good',burst:true});}
      case'rest':u.rest=false;return this.v.say(`${this.label(u)} is out of breath.`);
      case'snack':this.snacks--;await this.v.say(this.o.name?`${this.o.name} hands over a honey sandwich!`:`${this.label(u)} pulls itself back together.`);return this.heal(u,.45);
      case'switch':return this.switchTo(act.f);
      case'item':return this.useItem(act.item,act.f);
      case'net':return this.throwNet(act.item);
      case'run':this.over={ran:true};return this.v.ran();
    }
  }
  static burstOf(f){return f.id==='king'?BURSTS.king:BURSTS[f.type];}

  // ── moves ──
  async useMove(u,mv){
    const t=this.other(u),me=this.label(u);
    if(u.status==='sleep'){if(u.left-->0)return this.v.idle(u,'sleep',`${me} is fast asleep.`);this.cure(u);u.awake=3;await this.v.say(`${me} woke up!`);}
    if(u.status==='stun'&&chance(.3)){u.charge=null;return this.v.idle(u,'stun',`${me} is stunned and can't move!`);}
    if(u.status==='dizzy'&&chance(.3)){u.charge=null;await this.v.idle(u,'dizzy',`${me} is so dizzy it walks into itself!`);const o=Rules.damage(u,u,{t:null,p:40,fxt:{}});return this.hurt(u,o.dmg,{self:true});}
    if(mv.fxt.charge&&!u.charge){u.charge=mv;await this.v.charge(u,mv,`${me} is winding up ${mv.name}…`);return this.shift(u,{def:1});}
    u.charge=null;if(mv.fxt.recharge)u.rest=true;
    // Hiding only works if you come out in between, or nobody could ever lose.
    if(mv.fxt.shield&&u.hid){u.hid=false;return this.v.say(`${me} can't hide twice in a row!`);}u.hid=!!mv.fxt.shield;
    return mv.p?this.strike(u,t,mv):this.effect(u,t,mv);
  }
  /** A damaging move: animate, take the timing grade, then land it or miss. */
  async strike(u,t,mv,o={}){
    const grade=await this.v.strike({u,t,mv,ally:u.side==='ally'});
    // A PERFECT never misses: skill beats the dice.
    if(!t.shield&&!chance(mv.acc/100)&&!(u.side==='mine'&&grade==='perfect')){u.rest=false;return this.v.miss(u,t,`${this.label(t)} dodged it!`);}
    return this.land(u,t,mv,Object.assign({grade},o));
  }
  async land(u,t,mv,o){
    const mine=u.side==='mine',guard=t.side==='mine'&&o.grade,k=(o.scale||1)*(mine?Rules.HIT[o.grade]||1:guard?Rules.GUARD[o.grade]:1);
    if(mine&&o.grade==='perfect')G.stats.perfect++;
    if(t.shield&&!o.burst){t.shield=false;return this.v.blocked(u,t,`${this.label(t)} was protected!`);}
    const f=mv.fxt||{},n=f.multi?rint(...f.multi):1;let total=0,i=0,last=null;
    const venomproof=t.side==='mine'&&mv.t==='VENOM'&&hasPerk('def')?.85:1;
    for(;i<n&&t.hp>0;i++){
      last=Rules.damage(u,t,mv,k*venomproof);const dealt=await this.hurt(t,last.dmg,{u,mv,out:last,i,n,grade:o.grade,burst:o.burst});total+=dealt;
    }
    if(t.side==='foe')t.known=true;
    if(!o.burst){
      if(mine)this.addHum(({good:8,perfect:14}[o.grade]||5)+(last.mult>1?6:0)+(last.crit?5:0));
      else if(t.side==='mine')this.addHum(24*total/t.max+(guard?4:0));
    }
    await this.v.landed({u,t,mv,out:last,n:i,total});
    if(f.drain&&u.hp<u.max&&u.side!=='ally')await this.heal(u,total*f.drain/u.max,{small:true});
    if(f.recoil&&u.side!=='ally'){await this.v.say(`${this.label(u)} felt that too.`);await this.hurt(u,Math.max(1,Math.round(total*f.recoil)),{self:true});}
    if(u.side!=='ally')await this.side(u,t,mv);
  }
  /** Take HP away. A blow that would skip a scripted "hp" moment leaves 1 HP so that moment always happens. */
  async hurt(t,dmg,info={}){
    if(t.hp-dmg<=0&&t.hp>1&&this.pending(t))dmg=t.hp-1;
    dmg=Math.min(dmg,t.hp);const from=t.hp;t.hp-=dmg;await this.v.hurt(t,from,dmg,info);return dmg;
  }
  async heal(t,frac,o={}){const from=t.hp;t.hp+=Math.max(1,t.max*frac);if(t.hp>from)await this.v.heal(t,from,o);}
  /** Pure-effect moves. */
  async effect(u,t,mv){
    const f=mv.fxt,atFoe=(f.status||f.side==='foe');await this.v.effect({u,t:atFoe?t:u,mv});
    if(atFoe&&t.shield){t.shield=false;return this.v.blocked(u,t,`${this.label(t)} was protected!`);}
    if(atFoe&&!chance(mv.acc/100))return this.v.miss(u,t,`${this.label(t)} dodged it!`);
    if(f.heal){if(u.hp>=u.max&&!f.shield)await this.v.say(`${this.label(u)} is already full.`);else await this.heal(u,f.heal/(1<<Math.min(3,u.heals)));u.heals++;}
    if(f.shield){u.shield=true;await this.v.shield(u,`${this.label(u)} is ready for anything!`);}
    await this.side(u,t,mv,true);
  }
  /** Status and stage side effects. */
  async side(u,t,mv,sure){
    const f=mv.fxt||{},roll=f.chance===undefined?1:f.chance;
    if(f.status&&t.hp>0&&(sure||chance(roll)))await this.afflict(t,f.status,sure);
    if(f.stage){const who=f.side==='self'?u:t;if(who.hp>0&&chance(roll))await this.shift(who,f.stage);}
  }
  async afflict(t,s,tell){
    if(t.status||(s==='sleep'&&t.awake)){if(tell)await this.v.say(t.status===s?`${this.label(t)} is already like that.`:`It didn't work on ${this.label(t)}.`);return;}
    t.status=s;t.left=Rules.LASTS[s]();if(s==='sleep'||s==='stun')t.charge=null;
    await this.v.status(t,s,this.label(t)+({poison:' was poisoned!',sleep:' fell asleep!',stun:' is stunned!',sticky:' is stuck to the spot!',dizzy:' is seeing stars!'})[s]);
  }
  cure(t){t.status=null;t.left=0;}
  async shift(t,stage){
    for(const k in stage){const was=t.stage[k];t.stage[k]=clamp(was+stage[k],-3,3);const d=t.stage[k]-was,word={atk:'Attack',def:'Defense',spd:'Speed'}[k];
      await this.v.shift(t,k,d,d?`${this.label(t)}'s ${word} ${d>0?(d>1?'shot up!':'went up!'):(d<-1?'plummeted!':'went down!')}`:`${this.label(t)}'s ${word} won't go any ${stage[k]>0?'higher':'lower'}.`);}
  }
  async endRound(){
    for(const f of[this.a,this.d]){
      if(f.hp<=0||this.over)continue;if(f.awake)f.awake--;
      if(f.status==='poison'){await this.v.idle(f,'poison',`${this.label(f)} is hurt by poison.`);await this.hurt(f,Math.max(1,Math.round(f.max/10)),{self:true,poison:true});}
      if(f.status&&f.status!=='sleep'&&--f.left<=0&&f.hp>0){const s=f.status;this.cure(f);await this.v.cured(f,s,this.label(f)+({poison:' shook off the poison.',stun:' can feel its legs again.',sticky:' got unstuck.',dizzy:' found its balance.'})[s]);}
    }
    await this.settle();
  }

  // ── the bag ──
  async useItem(id,f){
    const it=ITEMS[id];addItem(id,-1);await this.v.item(id,f);
    if(it.kind==='boost'){f.stage[it.boost]=clamp(f.stage[it.boost],0,3);return this.shift(f,{[it.boost]:2});}
    for(const t of it.party?this.mine:[f]){
      if(t.hp<=0&&!it.revive&&!it.party)continue;if(it.cure||it.heal>=9999)this.cure(t);
      const amt=it.heal*(id==='berry'&&hasPerk('berry')?1.5:1),was=t.hp;t.out=false;
      if(t===this.a)await this.heal(t,amt/t.max);else t.hp+=amt;
      if(t!==this.a&&!it.party)await this.v.say(`${t.name} ${was<=0?'is back on its feet!':'feels better.'}`);
    }
    if(it.party)await this.v.say('Everybody had seconds.');
  }
  async throwNet(item){
    const d=this.d,p=this.catchChance(item),ok=chance(p);if(item&&item!=='bugnet')addItem(item,-1);
    // A near miss wobbles longer, so the third wobble always means hope.
    const wobbles=ok?3:chance(p)?2:chance(.6)?1:0;await this.v.net({item,ok,wobbles,f:d});
    if(!ok){this.nets++;return;}
    this.over={caught:true,bug:d.bug};d.out=true;d.bug.met=d.bug.met||(typeof World!=='undefined'&&World.map?World.map.name:'');d.bug.hp=Math.min(d.hp,statsOf(d.bug).hp);
    const isNew=!G.caught[d.id];G.stats.catches++;const where=gainBug(d.bug);await this.v.caught({f:d,where,isNew});await this.awardXP(d);
  }

  // ── coming and going ──
  async switchTo(f,why='switch'){
    const old=this.a;if(old===f)return;await this.v.recall(old,f,why);old.leave();this.a=f;f.fought=true;await this.v.send(f,why);
  }
  async sendFoe(f){this.d.leave();this.d=f;this.meet(f);await this.v.send(f,'next');}
  /** Bring the field up to date: fainted bugs leave, the next ones arrive, silenced bugs step back. */
  async settle(){
    for(;;){
      if(this.over)return;
      await this.fireHp(this.d);await this.fireHp(this.a);if(this.over)return;
      const d=this.d,a=this.a;
      if(d.hp<=0&&!d.out){
        d.out=true;await this.v.faint(d);await this.fire('faint',d);await this.awardXP(d);if(this.over)return;
        const next=this.foes.find(f=>f.hp>0&&!f.out);if(!next){if(a.hp<=0&&!a.out){a.out=true;await this.v.faint(a);await this.fire('faint',a);}this.over={win:true};return;}   // both down at once is still a win
        if(this.a.usable&&this.bench.length){const i=await this.v.offer(this,next);if(i)await this.switchTo(i,'free');}
        await this.sendFoe(next);continue;
      }
      if(a.hp<=0&&!a.out){
        a.out=true;await this.v.faint(a);await this.fire('faint',a);if(this.over)return;
        if(!this.a.usable){
          if(!this.bench.length){                            // silence alone never loses a fight: whoever can still stand remembers enough
            const quiet=this.mine.filter(f=>f.hp>0);if(!quiet.length){this.over={lost:true};return;}for(const f of quiet)f.silent=false;
          }
          await this.switchTo(await this.v.next(this),'next');
        }continue;
      }
      if(a.silent&&this.bench.length){await this.v.say(`${a.name} has forgotten how to fight.`);await this.switchTo(await this.v.next(this),'next');continue;}
      return;
    }
  }
  /** Everyone gets something: full XP for bugs that fought, most of it for the rest. */
  async awardXP(foe){
    if(this.o.vanish)return;   // nobody was there to learn anything from
    const list=[];
    for(const f of this.mine){if(!G.party.includes(f.bug))continue;const n=Rules.xp(foe,f.bug,{trainer:this.trainer,fought:f.fought&&f.hp>0}),before={lv:f.lv,xp:f.bug.xp},r=giveXP(f.bug,n);
      if(r.levels)f.refresh();for(const m of r.learned)this.learned.push([f,m]);if(r.evo)this.evos.set(f,r.evo);if(r.moult)this.moulted.push(f);list.push({f,n,before,r});}
    await this.v.xp(list,this.a);
  }

  // ── scripted moments ──
  matches(e,f){return(e.side||'foe')===f.side&&(e.index===undefined||e.index===f.index);}
  pending(f){return(this.o.events||[]).some(e=>e.when==='hp'&&!this.done.has(e)&&this.matches(e,f));}
  async fireHp(f){if(f&&f.hp>0)for(const e of this.o.events||[])if(e.when==='hp'&&!this.done.has(e)&&this.matches(e,f)&&f.hp/f.max<=(e.below===undefined?.5:e.below))await this.runEvent(e);}
  /** 'start' and 'end' run once. 'turn' and 'faint' repeat unless they name a turn/index or say once:true. */
  async fire(when,f){
    for(const e of this.o.events||[]){
      if(e.when!==when||this.done.has(e))continue;
      if(when==='turn'&&e.turn!==undefined&&e.turn!==this.turn)continue;if(when==='faint'&&!this.matches(e,f))continue;
      await this.runEvent(e);
    }
  }
  async runEvent(e){
    const repeats=(e.when==='turn'&&e.turn===undefined||e.when==='faint'&&e.index===undefined)&&!e.once;if(!repeats)this.done.add(e);
    await e.do(this.api());
  }
  /** What a scripted moment can do to the fight. The view adds talking, shaking, music and so on. */
  api(){
    const F=this,at=s=>s==='mine'?F.a:F.d;if(this._api)return this._api;
    const api={
      get foe(){return F.d;},get mine(){return F.a;},get turn(){return F.turn;},fight:F,
      heal:(s,frac=1)=>F.heal(at(s),frac),
      /** Never knocks a bug out unless frac is 1 or more. */
      damage:(s,frac)=>F.hurt(at(s),frac>=1?at(s).hp:Math.min(at(s).hp-1,Math.round(at(s).max*frac)),{self:true}),
      status:(s,st)=>st?F.afflict(at(s),st):F.cure(at(s)),
      stage:(s,st)=>F.shift(at(s),st),
      hum:n=>{F.addHum(n);if(n>=100)F.humSaid=true;},   // a story that fills it says so itself
      endWin:()=>{F.over={win:true};},
      /** i = place in the party (default: whoever is out). Silent bugs can't be sent. */
      async silence(i){const f=i===undefined?F.a:F.mine[i];if(f&&!f.silent){f.silent=true;await F.v.silence(f);}return f;},
      async unsilence(i){for(const f of F.mine)if(f.silent&&(i===undefined||f.index===i)){f.silent=false;f.woken=true;}await F.v.unsilence();},
      /** Replace the bug on a side. id may also be an existing bug instance (say, one from the party). */
      async swap(s,id,lv,o={}){
        const list=s==='mine'?F.mine:F.foes,old=at(s),known=typeof id==='object'&&list.find(f=>f.bug===id);
        const f=known||new Fighter(typeof id==='object'?id:newBug(id,lv||old.lv,o),s==='mine'?'mine':'foe',old.index,{look:o});if(!known){f.hp=f.max;list[old.index]=f;}
        f.silent=false;f.out=false;if(f.hp<=0)f.hp=f.max;f.fought=true;await F.v.recall(old,f,'swap');old.leave();if(s==='mine')F.a=f;else{F.d=f;F.meet(f);}await F.v.send(f,'swap');return f;},
    };
    // defineProperties rather than assign, so the live getters survive.
    return this._api=Object.defineProperties(api,Object.getOwnPropertyDescriptors(this.v.api?this.v.api(this):{}));
  }

  /** Test.winAll: knock everything out at once, but let every scripted moment have its turn. */
  async autoWin(){
    while(!this.over){
      if(this.d.index===this.foes.length-1)for(const e of this.o.events||[])if(e.when==='turn'&&e.turn>this.turn&&!this.done.has(e))await this.runEvent(e);
      if(this.over)return;await this.hurt(this.d,this.d.hp,{self:true});await this.settle();
    }
  }
}
