'use strict';
// ─────────────────────────────────────────────────────────────
// Chapter 1 · THE MIX-UP
// Wake up, get the wrong bug, find out your house is a museum about you,
// and meet the Quiet for the first time.
// Clues planted: the cracked "—ING" jar, the pillbug x-ray, the photo caption,
// Marshall's odd idea of humans, "why the ENTOMOLOGY department?"
// ─────────────────────────────────────────────────────────────
Object.assign(CAST,{
  hugo:{name:'HUGO',sprite:'kid2',v:1.5},birdie:{name:'CAMPER BIRDIE',sprite:'camper',v:1.2},dot:{name:'SHOPKEEPER DOT',sprite:'shopkeep',v:1.05},
  wendell:{name:'WENDELL',sprite:'old1',v:.7},agnes:{name:'AGNES',sprite:'old2',v:1},pipmum:{name:"PIP'S MUM",sprite:'woman2',v:1.1},
});

// ── quests ──────────────────────────────────────────────────
defQuest('c1',{text:'Talk to the doctor',map:'dept',at:'marshall'});
defQuest('c1_pick',{text:'Choose your bug from the tray',map:'dept',at:'tray'});
defQuest('c1_out',{text:'Step outside',map:'mosswick',at:'pip'});
defQuest('c1_home',{text:'Go home. Your house is to the east',map:'museum',at:'pettibone'});
defQuest('c1_tour',{text:()=>`Take the tour (${tourSeen()} of 3)`,map:'museum',at:()=>['ex_bed','ex_spoon','ex_photo'].find(k=>!flag(k))||'pettibone'});
defQuest('c1_north',{text:'Go north into Mossy Woods',map:'mossywoods',at:[27,43]});
defQuest('c1_margo',{text:'Find the warden, Hiker Margo',map:'mossywoods',at:'margo'});
defQuest('c1_shake',{text:()=>`Shake the fruit trees (${shaken()} of 3)`,map:'mossywoods',at:()=>['ft1','ft2','ft3'].find(k=>!flag(k))||'margo'});
defQuest('c1_signs',{text:()=>`Put up the trail signs (${signsUp()} of 3)`,map:'mossywoods',at:()=>['post1','post2','post3'].find(k=>!flag(k))||'post1'});
defQuest('c1_hatch',{text:'Keep walking until it hatches',map:'mossywoods',at:()=>World.player&&World.player.x<20?[23,30]:[14,31]});
defQuest('c1_quiet',{text:'Something is wrong to the north-west',map:'mossywoods',at:[11,13]});
defQuest('c1_crest',{text:"Battle Margo at her cabin",map:'mossywoods',at:'margo2'});
const tourSeen=()=>['ex_bed','ex_spoon','ex_photo'].filter(flag).length;
const shaken=()=>['ft1','ft2','ft3'].filter(flag).length;
const signsUp=()=>['post1','post2','post3'].filter(flag).length;

// ── the Entomology Department ───────────────────────────────
defMap('dept',{
  name:'ENTOMOLOGY DEPT.',theme:'lab',music:'dept',bg:'lab',nofollow:true,start:[4,6],startDir:'down',nohatch:true,
  gates:{door:[10,11],bed:[4,6]},
  rows:[
    '####################',
    '####################',
    '#__________________#',
    '#__________________#',
    '#__________________#',
    '#__________________#',
    '#______""""""""____#',
    '#______""""""""____#',
    '#______""""""""____#',
    '#__________________#',
    '#__________________#',
    '#__________________#',
    '#########cc#########',
  ],
  objects:[
    ['window',3,1,{}],['xray_lightbox',6,1,{text:['An x-ray of something small and round, with an awful lot of legs.','Somebody has drawn a tiny crown on it in pencil. Somebody has tried to rub it out.']}],['window',12,1,{}],['poster_bug',9,1,{text:['*KNOW YOUR PATIENTS!*','Egg. Larva. Pupa. Adult.','Somebody has added "Human?" next to pupa, in very neat handwriting.']}],
    ['bed_hospital',3,3,{cocoon:true,text:["Your bed. The sheets are covered in fine white threads, like silk.","They don't brush off."]}],['iv_stand',2,3,{}],['medical_curtain',6,2,{}],
    ['desk_doctor',9,3,{text:['Coffee, black, with a teaspoon of *soil* stirred in.','And a crossword. Seven letters, "home". He has written *?????* and pressed quite hard.']}],
    ['tray_bugs',9,7,{id:'tray',usable:()=>G.quest==='c1_pick',label:'Choose',talk:s=>chooseStarter(s)}],
    ['shelf_jars',13,2,{text:'Hundreds of empty jars, each with a little hand-written apology.'}],['shelf_jars',15,2,{}],['bookcase',17,2,{text:'"Humans: A Beginner\'s Guide." "What Is Blood For?" "Sleep: The Complete Works."'}],
    ['machine_heal',16,5,{id:'healer',label:'Rest',talk:s=>restHere(s)}],['bug_hotel',2,8,{label:'Open',usable:'gotStarter',talk:s=>s.scene('hotel')}],
    ['filing_cabinet',14,9,{text:'PATIENTS, A to Z. There is one file in it. It is very thick, and it is about you.'}],['plant_pot',1,11,{}],['plant_pot',18,11,{}],['chair',12,10,{}],['wheelchair',5,10,{}],['door_mat',9,12,{flat:true,solid:false}],
  ],
  npcs:[
    {id:'marshall',sprite:'doctor',x:11,y:5,dir:'down',if:()=>!flag('docGone'),talk:marshallTalk},
    {id:'fern',sprite:'nurse',x:15,y:7,dir:'left',move:'look',talk:fernTalk},
  ],
  exits:[{x:9,y:12,w:2,h:1,to:'mosswick',at:'dept',dir:'down',fixed:true,need:'gotStarter',who:'fern',no:"Not in your pyjamas, and not without a bug. We have *standards*. We have two."}],
  async onEnter(s){if(!flag('woke'))await wakeUp(s);},
});

async function wakeUp(s){
  setFlag('woke');G.gear={hat:'none',jacket:'red',pants:'pajama',tool:'backpack'};s.rest('dept',10,10,'up');
  await s.fadeOut(0);s.bars(true);s.music('dept');
  await s.say('fern','Doctor? The pupa in bed one is moving.',{pic:null});
  await s.say('marshall','*Patient*, Nurse Fern. We say "patient".',{pic:null});
  await s.say('fern','You say "pupa". You say it every day.',{pic:null});
  await s.chapter(1,'THE MIX-UP','ACT ONE - THE MIX-UP');
  s.face('marshall','left');s.place('marshall',6,5,'left');
  await s.fadeIn(50);await s.wait(30);await s.emote('marshall','!');
  await s.say('marshall',['Good morning! Do not be alarmed. How many fingers do you have?']);
  await s.say('fern','How many are you *holding up*, Doctor.');
  await s.say('marshall','Yes. That one also.');
  const c=await s.choose('marshall','You will have questions. People like us always do.',['How long was I asleep?','Who are you?','Is there breakfast?']);
  if(c===1)await s.say('marshall',['I am Dr. Marshall. I am an ordinary doctor from here.','I enjoy walking, and having two arms.']);
  if(c===2)await s.say('fern',"There's toast. There's been toast every morning, just in case. I've eaten a lot of toast.");
  await s.say('marshall','You have been asleep for... a little while.');
  await s.say('fern','Ten years.');
  await s.wait(40);
  await s.say('marshall','Ten years! Yes. Perfectly normal. For a cicada.');
  await s.walk('marshall','r5');s.face('marshall','down');
  await s.say('marshall',['When they carried you out of *Mushroom Hollow* you were holding a bug. Rather tightly.','We kept it with your belongings. Naturally, we kept it alive. This is a very good department.']);
  s.sfx('type');await s.wait(20);
  await s.say('marshall','There has been... a small mix-up with your belongings.');
  s.bars(false);s.quest('c1');
}

async function marshallTalk(s){
  if(G.quest==='c1'){
    await s.say('marshall',["Three bugs. One is yours. I'm almost completely sure.",'It *is* one of the three. Definitely. Look at the tray and not at me.']);
    if(!flag('sawJar')){
      setFlag('sawJar');await s.pan(12,4,24);await s.wait(20);
      await s.read(["There's a fourth jar behind him on the desk. It's cracked. It's empty.",'Half the label has peeled away. All it says is *"-ING"*.']);
      await s.camBack(16);await s.emote('marshall','sweat');
      await s.say('marshall','That is a jar for pens.');
    }
    s.quest('c1_pick');return;
  }
  if(G.quest==='c1_pick'){await s.say('marshall','Take your time. Though not another ten years. Ha! That was a joke. I read about them.');return;}
  if(flag('gameDone')){await s.say('marshall','I live here now. It says so on a form. I cried on the form, so they had to print another.');return;}
  const c=await s.choose('marshall','Ah! My favourite patient. My only patient.',['Why was I in the ENTOMOLOGY department?','How are you, Doctor?','Bye'],{cancel:2});
  if(c===0){await s.emote('marshall','...');await s.say('marshall',pick(['Oh look. A window.','It was the only department with a bed. That is not a lie. It is the only department.','A clerical matter. Do you like clerks?']));}
  if(c===1)await s.say('marshall',pick(["I am very well. My skeleton is still on the inside.",'I had a coffee this morning. I believe I am supposed to say "but first".','It rained today. Did you see? All that water, just falling out, for *free*.']));
}
async function fernTalk(s){
  if(!flag('gotStarter')){await s.say('fern','Welcome back. Ignore about half of what he says. I have never worked out which half.');return;}
  if(!flag('fernToast')){setFlag('fernToast');await s.say('fern',["Toast. For the road. It's technically fruit, there's jam on it."]);await s.give('berry',3);return;}
  await s.say('fern',flag('gameDone')?["Nine years I told that man to take his sunglasses off indoors.",'Nine *years*.']:hasCrest('cloud')?"You came back in through the *roof*. I'm not going to ask. I'm going to write it down, though.":pick(["If your bugs are tired, use the machine. If you're tired, tough. You've had your turn.","He's a good doctor. He once sat up four nights with a poorly woodlouse. He just doesn't know what elbows are for."]));
}
async function restHere(s){
  if(!G.party.length){await s.read('A machine for resting bugs. It hums in a friendly way.');return;}
  s.heal();s.rest('dept',15,6,'up');await s.wait(30);await s.read('Your bugs had a nap, a snack and a tiny warm towel. *All better!*');
}

/** The three jars: a proper look at each before you decide. */
async function chooseStarter(s){
  const id=await s.scene('starter');if(!id)return;
  const b=newBug(id,5,{met:'The mix-up'});setFlag('starter',id);setFlag('gotStarter');gainBug(b);markSeen('firefly');markSeen('ambush');markSeen('strider');
  s.sfx('fanfare');await s.say(null,`You picked the *${BUGS[id].name}*!`,{pic:'bug:'+id});
  await s.say('marshall','Yes. That one. I remember it well. It was exactly that shape.');
  await s.emote('marshall','sweat',30);
  const c=await s.choose('marshall',"You're quite certain? You don't remember any... *other* bug?",["I don't remember anything","There was something small..."]);
  if(c===0)await s.say('marshall','Good! I mean, how sad. How sad, and good.');
  else{await s.say('marshall','No there was not.');await s.say('fern','Doctor, your coffee is shaking.');}
  await s.say('fern',["Here. Your trousers, and a jacket. The jacket's new. You've grown."]);
  s.sfx('item');G.gear.pants='jeans';G.gearOwned.pajama=1;setFlag('dressed');s.burst('player','star',10);await s.wait(30);
  await s.say('fern',['Your house is over on the east side.',"It's still there. I'll say that much for it. It is still *there*."]);
  s.quest('c1_out');
}
Scenes.register('starter',{
  ids:['ambush','firefly','strider'],line:['Hides in flowers. Hits like a truck. Holds grudges.','Glows when happy. Glows when cross. Fast.','Walks on water, and wants you to notice.'],
  enter(){this.i=0;this.sure=false;UI.setFocus('s0','starter');},
  update(){if(Input.pressed('b')){if(this.sure){this.sure=false;UI.setFocus('s'+this.i,'starter');}}if(Test.fast&&this.t>5)Scenes.pop(Test.starter||'firefly');},
  draw(){
    UI.backdrop('#3c5a78','#365270');H('WHICH ONE WAS YOURS?',GW/2,40,14,'#fff','center');
    this.ids.forEach((id,i)=>{const x=16+i*152,y=64,on=this.i===i,b=BUGS[id];if(UI.isFocus('s'+i)&&!this.sure)this.i=i;
      UI.panel(x,y,144,214,'card',{bg:on?'#fffdf0':'#d8dccf',line:on?'#f8c838':'#2b3044'});
      X.fillStyle=on?'#cfeac0':'#b8c4b4';cutRect(x+12,y+12,120,120,on?'#cfeac0':'#b8c4b4',6);
      const im=BugArt.get(id,{frame:on?Math.floor(this.t/18)%2:0}),k=1.75;X.drawImage(im,x+72-32*k,y+72-34*k+(on?Math.sin(this.t*.12)*2:0),64*k,64*k);
      X.globalAlpha=.35;X.fillStyle='#fff';X.fillRect(x+20,y+20,6,70);X.fillRect(x+30,y+20,3,40);X.globalAlpha=1;
      T(b.name,x+72,y+158,textW(b.name,24)>128?20:24,INK,'center');cutRect(x+32,y+170,80,24,TYPES[b.type].col,3);T(b.type,x+72,y+188,18,'#fff','center');
      if(!this.sure&&UI.hit('s'+i,x,y,144,214)){this.i=i;this.sure=true;UI.setFocus('yes','starter');}});
    const id=this.ids[this.i];UI.panel(16,292,GW-32,108,'box');TW_(wrap(this.sure?`The *${BUGS[id].name}* is looking at you. Is this the one?`.replace(/\*/g,''):this.line[this.i],410,22),36,326,26,22);
    if(this.sure){if(UI.btn('yes',190,346,130,42,"That's the one",{color:'#b8e8a0'})){Scenes.pop(id);return;}if(UI.btn('no',330,346,110,42,'Hmm, no')){this.sure=false;UI.setFocus('s'+this.i,'starter');}}
    UI.footer(this.sure?[['a','Choose'],['b','Back']]:[['a','Look closer']]);
  }});

// ── Mosswick Village ────────────────────────────────────────
defMap('mosswick',{
  name:'MOSSWICK VILLAGE',theme:'meadow',music:'mosswick',bg:'meadow',weather:'pollen clouds',fastTravel:[22,24],start:[10,12],
  gates:{dept:[10,11],north:[22,1],west:[2,20],green:[22,20],museum:[34,11],jesse:[39,18],shop:[6,18],pip:[10,33]},
  rows:[
    'TTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTT',
    'TTT.TT..T......TT..T.===T.......TT.TTT.T....TT',
    'TTT..................===...................TTT',
    'TT...................===....................TT',
    'TT.tt................===...................TTT',
    'TT...................===...................TTT',
    'TTT..................===...............***.TTT',
    'TT..............**...===..**...........***..TT',
    'TT..............**...===..**...........***.TTT',
    'TT..............**...===..**...............TTT',
    'TTT.......==.........===..........==........TT',
    'TTT.......==.........===..........==........TT',
    'TT........==========================.......TTT',
    'TT........==========================........TT',
    'TT..........***===============***...........TT',
    'TT............======.....======.............TT',
    '..............===...........===............TTT',
    '================..**.....**..==============TTT',
    '================.............==============TTT',
    '================.............==============TTT',
    '..............===...........===............TTT',
    'TT............======.....======.............TT',
    'TTT............===============.t............TT',
    'TTT..............===========*****...........TT',
    'TTT.********......t.=====...........,,,,,..TTT',
    'TT..********.........===......~~~~..,,,,,..TTT',
    'TT........t.........t===.t...~~~~~~~,,,,,..TTT',
    'TT............,,,,,..===....~~~~~~~~~~~~....TT',
    'TTTt..........,,,,,..===...~~~~~~~~~~~~~~...TT',
    'TT..t.........,,,,,..===bbbb~~~~~~~~~~~~~...TT',
    'TT...................===bbbb~~~~~~~~~~~~~...TT',
    'TT...................===...~~~~~~~~~~~~~...TTT',
    'TTT.......==============.....~~~~~~~~~~....TTT',
    'TTT.......==============......~~~~.........TTT',
    'TT.T...T.TT.T.T...T.T...TTT.T....TT.T..T....TT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  objects:[
    ['hospital_dept',6,7,{door:{to:'dept',at:'door',dir:'up'}}],['museum',31,7,{door:{to:'museum',at:'door',dir:'up',need:'metPip',who:'pip',no:"WAIT! You can't go in yet, you haven't met ME yet!"}}],
    ['shop_general',4,15,{door:{to:'shop_moss',at:'door',dir:'up'}}],['house',37,15,{roof:'#5878c8',door:{to:'jessehouse',at:'door',dir:'up'}}],['house_small',8,30,{roof:'#e0a038',door:{to:'piphouse',at:'door',dir:'up'}}],
    ['windmill',3,21,{}],['picketfence',4,27,{}],['picketfence',5,27,{}],['picketfence',6,27,{}],['picketfence',7,27,{}],['picketfence',8,27,{}],['picketfence',9,27,{}],['picketfence',10,27,{}],['picketfence',11,27,{}],
    ['statue_kid',21,16,{text:['*THE SLEEPER*','A statue of you, asleep, holding a net. The nose is very generous.','"Erected by the Mosswick Tourist Board."']}],
    ['bench',18,20,{text:'You sit for a moment. The whole village hums, very faintly. Or maybe that\'s you.'}],['bench',25,20,{}],['lamp',13,17,{}],['lamp',31,17,{}],['lamp',19,14,{}],['lamp',25,14,{}],['lamp',19,28,{}],
    ['noticeboard',18,12,{text:()=>null,talk:noticeboard}],['signpost',24,11,{text:['*NORTH* Mossy Woods','*EAST* The Museum','*WEST* The Hive (road closed)','*SOUTH* Pond. Do not feed it.']}],
    ['well',29,21,{text:['You shout into the well.','A moment later, very far down, something hums back.']}],['fruittree',38,24,{fruit:'#e85040'}],['mailbox',36,18,{text:'JESSE. It\'s stuffed with ten years of letters. All of them are addressed to *you*.'}],['mailbox',30,11,{text:"Your old mailbox. There's a slot for donations in it now."}],
    ['flowerbed',29,12,{}],['flowerbed',37,12,{}],['rowboat',28,29,{}],['reeds',40,28,{}],['reeds',27,33,{}],['barrel',9,17,{}],['crate',10,17,{}],['clothesline',14,31,{}],['scarecrow',8,25,{text:"It's wearing your old school jumper."}],
    ['pickup',2,29,{item:{id:'berry',n:2,flag:'it_m1'},if:'!it_m1'}],
    ['sign',2,17,{if:'!c5_open',text:['*ROAD CLOSED*','No honey, no humming, no idea why.','- The Beekeepers']}],['fence',1,18,{v:true,if:'!c5_open'}],['fence',1,19,{v:true,if:'!c5_open'}],['fence',1,20,{v:true,if:'!c5_open'}],
  ],
  npcs:[
    {id:'pip',x:()=>flag('metPip')?20:10,y:()=>flag('metPip')?24:16,dir:'up',move:'look',talk:pipTalk},
    {id:'wendell',x:28,y:23,dir:'left',move:'look',talk:async s=>{await s.say('wendell',flag('museumDone')?['You used to be shorter.','And asleep.']:"You've got a look of that statue about you. It's the nose.");if(hasCrest('moss'))await s.say('wendell',"Saw one of those circles again last night. In the barley. Flat as a plate. Third this *month*.");}},
    {id:'agnes',x:14,y:21,dir:'right',move:'wander',talk:async s=>s.say('agnes',hasCrest('moss')?"Did you hear the woods come back? I had my window open. It was like somebody taking a pillow off a radio.":["Quiet lately, isn't it?","No, I mean it. I used to have crickets. I didn't *like* them. But I had them."])},
    {id:'villager_a',name:'TOURIST',sprite:'man3',x:33,y:13,dir:'up',talk:async s=>{await s.say('villager_a',flag('museumDone')?"You're the... You're REAL? They told me you were animatronic.":['We drove four hours for this museum.','The gift shop has a *mug*.']);}},
    {id:'villager_b',name:'BAKER',sprite:'chef',x:15,y:13,dir:'down',move:'wander',talk:async s=>{await s.say('villager_b',["I named a bun after you. The Napper. It's mostly pillow."]);if(!flag('napperBun')){setFlag('napperBun');await s.give('honey',1,{text:'He gives you a bun. Inside the bun is a whole *HONEY JAR*.'});}}},
    {id:'moss_cat',name:'CAT',sprite:'cat',x:34,y:22,move:'wander',talk:async s=>{s.sfx('blip',{r:2});await s.emote('moss_cat','heart');await s.read('The cat has decided you are furniture.');}},
  ],
  exits:[
    {x:21,y:0,w:3,h:1,to:'mossywoods',at:'south',dir:'up',fixed:true,need:'hasNet',who:'pip',no:'STOP! You can\'t go in the WOODS without a NET! What if you see a BUG?'},
    {x:0,y:18,w:1,h:3,to:'hivemeadow',at:'east',dir:'left',need:'c5_open',no:'The road to the Hive is closed. Behind the fence, not one single thing is buzzing.'},
  ],
  triggers:[
    {x:8,y:12,w:6,h:2,once:'metPip',if:'gotStarter',run:meetPip},
    {x:20,y:2,w:5,h:1,once:'wellWishes',if:'hasNet',run:async s=>{await s.say('pip','GOOD LUUUUCK!',{pic:'pip'});}},
  ],
});
async function meetPip(s){
  s.bars(true);s.place('pip',10,18,'up');await s.wait(10);
  await s.read('Ten years. The air smells the same.');
  await s.emote('pip','!');await s.walk('pip',[World.player.x,World.player.y+1],{run:true,face:'player'});s.face('player','down');
  await s.say('pip',['YOU\'RE AWAKE! ^YOU\'RE AWAKE!^ You\'re the SLEEPER! I did my school project on you!','I got a C. They said there "wasn\'t enough happening".']);
  await s.say('pip',["I'm PIP! I'm EIGHT! Is that your BUG? Is it STRONG? I've got a bug too!",'We should make them FIGHT! In a FRIENDLY way! They LOVE it! Ready? GO!']);
  await s.battle({name:'BUG KID PIP',sprite:'pip',who:'pip',team:[['worm',4]],bg:'meadow',money:60,tutorial:true,lose:'BEST! DAY! EVER!'});
  await s.say('pip',["You're SO good! And you were ASLEEP! Imagine if you'd been AWAKE!"]);
  await s.say('pip',["Are you going to see your house? It's the BEST one. It's got a rope. I've been eleven times.","They let me touch your spoon once."]);
  await s.emote('player','?',40);s.bars(false);s.quest('c1_home');
}
async function pipTalk(s){
  if(flag('gameDone'))return s.say('pip',"I'm doing my school project on you AGAIN. This time there's enough happening.");
  if(G.quest==='c1_home')return s.say('pip',"Your house is THAT way! East! The one with the ROPE!");
  if(hasCrest('moss')){await s.say('pip',["You've got a CREST! That's a real one! There's EIGHT!","Nobody's ever had all eight. My mum says that's because it's *for* something, and nobody remembers what."]);return;}
  if(flag('hasNet')){await s.say('pip',['THE NET! You got it BACK! It\'s got your actual old DRIBBLE on it!','Swing it at a bug in the long grass, and you get to go FIRST!']);if(!flag('pipNets')){setFlag('pipNets');await s.give('silknet',3);}return;}
  await s.say('pip','HI AGAIN!');
}
async function noticeboard(s){
  const p=['*LOST:* one cricket. Then all the crickets. Answers to nothing, now.','*TIRED OF BUZZING?* SWATCO is coming to a home near you. *A QUIETER TOMORROW.*'];
  if(flag('gameDone'))p.splice(0,2,'*FOUND:* all the crickets. Please collect them. Please.');else if(hasCrest('moss'))p[0]="*FOUND:* one cricket. He won't shut up. Marvellous.";
  p.push('*MUSEUM NEWS:* The World\'s Second-Longest Nap is open daily. (The longest is a cicada. Seventeen years. We have written to him.)');await s.read(p);
}

// ── your house, the museum ──────────────────────────────────
defMap('museum',{
  name:'YOUR HOUSE (ADULTS 5 COINS)',theme:'home',music:'mosswick',bg:'lab',start:[8,10],startDir:'up',gates:{door:[8,10]},
  rows:[
    '##################','##################','#________________#','#________________#','#__cccccccccc____#','#__cccccccccc____#','#__cccccccccc____#','#________________#','#________________#','#________________#','#________________#','########cc########',
  ],
  objects:[
    ['exhibit_bed',3,4,{id:'ex_bed',label:'Look',talk:s=>exhibit(s,'ex_bed',['*EXHIBIT A: THE BED*','A shop dummy with your haircut. It is drooling. Somebody has to top up the drool.','"The Sleeper went to bed at 7pm on a school night and *simply overdid it*."','That isn\'t what happened. You weren\'t even in the house. You were in the Hollow, with... with...'])}],
    ['display_case',9,4,{id:'ex_spoon',label:'Look',talk:s=>exhibit(s,'ex_spoon',['*EXHIBIT B: A SPOON*','"Believed to have been used by the Sleeper."','You have never seen this spoon in your life.'])}],
    ['exhibit_photo',13,1,{id:'ex_photo',label:'Look',talk:s=>exhibit(s,'ex_photo',['*EXHIBIT C: PHOTOGRAPH*','Two kids, one jar. One of them is you. The other is *JESSE*, pulling a face.','You can nearly see what\'s in the jar. The caption says: *"The Sleeper, a friend, and an unidentified crustacean."*','...Crustacean?'])}],
    ['velvet_rope',2,7,{}],['velvet_rope',4,7,{}],['velvet_rope',6,7,{}],['ticket_booth',12,7,{}],['gift_rack',15,4,{label:'Browse',talk:async s=>{await s.read(['Mugs. Pencils. A tea towel of your sleeping face.','You feel something you will never have a word for.']);}}],
    ['window',3,1,{}],['window',8,1,{}],['fireplace',5,1,{}],['clock_wall',11,1,{text:'Stopped at 7:04. "The Time Of The Nap."'}],['plant_pot',1,10,{}],['plant_pot',16,10,{}],['donation_box',10,10,{text:'"Help us keep the Sleeper asleep." Awkward.'}],
    ['display_case',14,9,{item_shown:'bugnet',id:'netcase',text:()=>null,talk:async s=>s.read(flag('hasNet')?'An empty case. "ON LOAN TO ITS OWNER."':['*EXHIBIT D: THE NET*','That\'s your *net*. That is actually your net.'])}],
  ],
  npcs:[{id:'pettibone',x:12,y:9,dir:'down',talk:pettiboneTalk}],
  exits:[{x:8,y:11,w:2,h:1,to:'mosswick',at:'museum',dir:'down',fixed:true}],
});
async function exhibit(s,id,text){await s.read(text);if(G.quest!=='c1_tour'||flag(id))return;setFlag(id);s.sfx('next');if(tourSeen()===3){s.toast('That\'s the whole tour. Speak to the curator.');}}
async function pettiboneTalk(s){
  if(G.quest==='c1_home'){
    await s.say('pettibone','Welcome to *THE WORLD\'S SECOND-LONGEST NAP*. One adult, five coins.');
    const c=await s.choose('pettibone','No flash photography. It frightens the dummy.',['This is my house','I am the Sleeper',"What's the longest nap?"]);
    if(c===2)await s.say('pettibone','A cicada. Seventeen years. We don\'t *discuss* the cicada.');
    await s.say('pettibone',['Ha! Of course you are. You\'re the ninth this week.','Take the tour. The *real* Sleeper would spot the mistake.']);s.quest('c1_tour');return;
  }
  if(G.quest==='c1_tour'){
    if(tourSeen()<3){await s.say('pettibone',"Three exhibits. No running. No lying down.");return;}
    const c=await s.choose('pettibone','Well then, "Sleeper". One thing in this museum is *wrong*. What is it?',['The bed','The spoon','The photograph']);
    if(c!==2){await s.say('pettibone',c===0?'The bed is accurate to the *crumb*. Look again.':'How DARE you. That spoon has been *authenticated*.');return;}
    await s.choose('pettibone','The photograph? I wrote that caption myself.',["It wasn't a crustacean",'He had a name'],{});
    await s.wait(30);await s.emote('player','...',50);
    await s.read('He had a name. It\'s right there. It\'s on the tip of your...','');
    await s.say('pettibone',['Nobody has *ever* questioned the crustacean.','...Prove it. The real Sleeper was the best bug catcher in Mosswick. I have moths in here that nobody can shift. *En garde.*']);
    await s.battle({name:'CURATOR PETTIBONE',sprite:'pettibone',who:'pettibone',team:[['clothesmoth',5],['clothesmoth',6]],bg:'lab',money:80,lose:'My word. That was a *professional* swing.'});
    await s.say('pettibone',['You\'re you. You\'re actually you. Ten years I\'ve been doing your voice.','(clears throat, in your voice) "Five more minutes." ...It\'s not even close, is it.']);
    await s.walk('pettibone','r1 u0');s.sfx('glass');await s.say('pettibone','You had better have this back.');
    G.gear.tool='net';G.gearOwned.net=1;await s.give('bugnet');setFlag('hasNet');
    G.gear.hat='cap';s.sfx('item');await s.read('He takes the *red cap* off the dummy, too. It still fits.');
    await s.say('pettibone',['The nets in the shop are all right. That one *knows* things.','If you want bugs, Mossy Woods is north. Though they say it\'s gone a bit... quiet in there.']);
    setFlag('museumDone');s.quest('c1_north');return;
  }
  await s.say('pettibone',flag('gameDone')?["I've repainted the sign. *FORMERLY ASLEEP: THE MUSEUM.*",'Admission is free to monarchs. He has been in four times. He mostly looks at the spoon.']:["I'll keep the bed made up. Not as a threat."]);
}

// ── Jesse's house: nobody's home ────────────────────────────
defMap('jessehouse',{
  name:"JESSE'S HOUSE",theme:'home',music:'sad',start:[6,8],startDir:'up',gates:{door:[6,8]},
  rows:['##############','##############','#____________#','#____________#','#____cccc____#','#____cccc____#','#____________#','#____________#','#____________#','######cc######'],
  objects:[
    ['bed',2,2,{text:['Made. Tight as a drum.','Nobody has slept in this for a long while.']}],['window',5,1,{}],['desk',9,2,{label:'Read',text:()=>null,talk:jesseDesk}],['terrarium',11,5,{label:'Look',talk:async s=>{await s.read(['An empty glass tank with a soft light over it. Fresh soil. A slice of *potato*. A tiny ramp.','There\'s a bottlecap in there, polished until it shines.','Somebody looks after something very, very small.']);}}],
    ['shelf_books',7,2,{text:'"Mycelium and Memory." "Coma: What Families Ask." "Coma" again. And again. There are eleven.'}],['table',5,5,{}],['chair',4,5,{}],['plant_pot',12,8,{}],['painting',11,1,{text:'A drawing in crayon. Two stick kids and one round grey dot. The dot is wearing something yellow.'}],['lamp_floor',1,7,{}],['door_mat',6,9,{flat:true,solid:false}],
  ],
  exits:[{x:6,y:9,w:2,h:1,to:'mosswick',at:'jesse',dir:'down',fixed:true}],
});
async function jesseDesk(s){await s.read(flag('metJesse')?'The top page just says "I should have told you" and then nothing, for a whole notebook.':["Jesse's desk. Your best friend. There's a calendar, with every day crossed off for *ten years*.",'Under today it says: *"visit, 4pm"*. Under tomorrow it says the same thing. And the day after that.']);setFlag('sawDesk');}

defMap('piphouse',{
  name:"PIP'S HOUSE",theme:'home',music:'mosswick',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#___""""___#','#___""""___#','#__________#','#__________#','#####cc#####'],
  objects:[['stove',2,2,{}],['kitchen_counter',3,2,{}],['fridge',5,2,{text:'A drawing of you asleep. It says "MY HERO". You\'re dribbling in it.'}],['window',7,1,{}],['bed',9,2,{}],['table',5,4,{}],['tv',1,4,{text:'"...and in other news, *SWATCO* shares are up again, as sales of silence..." Click.'}],['plant_pot',10,7,{}],['poster_bug',9,1,{text:'"BUGS OF THE WORLD". Pip has written BEST next to every single one.'}]],
  npcs:[{id:'pipmum',x:7,y:6,dir:'left',talk:async s=>{await s.say('pipmum',flag('gameDone')?'Pip asked for a pillbug for their birthday. I said, love, they\'re in the *garden*. They\'re just *in* the garden.':['Pip talks about you all day. I feel like I know your sleeping face better than my own.','Go on, sit. Your little ones look tired.']);s.heal();s.rest('piphouse',5,6,'up');}}],
  exits:[{x:5,y:8,w:2,h:1,to:'mosswick',at:'pip',dir:'down',fixed:true}],
});
defMap('shop_moss',{
  name:'DOT\'S GENERAL',theme:'home',music:'shop',start:[5,7],startDir:'up',gates:{door:[5,7]},
  rows:['############','############','#__________#','#__________#','#__________#','#__________#','#__________#','#__________#','#####cc#####'],
  objects:[['shelf_shop',1,2,{}],['shelf_shop',3,2,{}],['shelf_shop',9,2,{}],['counter',5,4,{}],['counter',6,4,{}],['counter',7,4,{}],['cash_register',7,4,{solid:false}],['barrel',10,5,{}],['crate',1,6,{}],['rug_round',4,5,{flat:true}],['window',6,1,{}]],
  npcs:[{id:'dot',x:6,y:3,dir:'down',noturn:true,talk:async s=>{await s.say('dot',flag('dotHi')?pick(["Nets, berries, and silence. The silence is free, there's a lot of it about.",'Back again! And upright!']):"You're the Sleeper! I sell your *mug*! You get nothing for that, legally. But have a berry.");if(!flag('dotHi')){setFlag('dotHi');await s.give('berry',2);}await s.shop(['berry','silknet','leafwrap','citronella',...(hasCrest('moss')?['honey','honeynet','coffee']:[]),{gear:['hat','straw']},{gear:['pants','khaki']},{gear:['tool','jar']}],{title:"DOT'S GENERAL",keeper:'shopkeep'});}}],
  exits:[{x:5,y:8,w:2,h:1,to:'mosswick',at:'shop',dir:'down',fixed:true}],
});

// ── Mossy Woods ─────────────────────────────────────────────
defMap('mossywoods',{
  name:'MOSSY WOODS',theme:'forest',music:'woods',bg:'forest',weather:'rays leaves',start:[27,47],startDir:'up',
  gates:{south:[27,48],east:[54,30],cabin:[38,11]},
  quietZone:(x,y)=>!flag('woodsBack')&&x<18&&y<17?1:0,
  rows:[
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTT.............TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTT............*.TTTTT..t.TTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTT*.........*...............TTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TT..............*............TTTT...*........TTTTTTTTTTT',
    'TT...*............T..........T...*...........TTTTTTTTTTT',
    'Tt................T*.........................~~~TTTTTTTT',
    'To...............tT.....==....o......===...~~~~~~TTTTTTT',
    'TT................T.....==.........*.===..~~~~~~~~TTTTTT',
    'TT.*..............TTT..t================...~~~~~~~~TTTTT',
    'TTTT......==....*TTTTTTT================...~~~~~~~~TTTTT',
    'TTTT......==.....TTTTTTTTT.......t...===...~~~~~~~~TTTTT',
    'TTTT......==.....TTTTTTTTT...........===...~~~~~~~TTTTTT',
    'TTTTTTT...==....TTTTTTTTTTT*........*===...~~~~~~TTTTTTT',
    'TTTTTT,,,,==...TTTTT.................===....~~~~TTTTTTTT',
    'TTTTTT,,,,,,.........===================..TTTTTTTTTTTTTT',
    'TTTTTT,,,,,,*t.t.*...===================.TTTTTTTTTTTTTTT',
    'TTTTTT,,,,,,t........===================.TTTTTTTTTTTTTTT',
    'TTTTTT,,,,==*...,,,,.===.............===.TTTTTTTTTTTTTTT',
    'TTTTTT....==..,,,,,,.===.....TT,,,,..===.vvvvv,.TTTTTTTT',
    'TTTTTT....====,,,,,,.===......T,,,,,.===..,,,,,,,.TTTTTT',
    'TTTTTT..t.====,,,,,,.===*.....,,,,,,,===..,,,,,,,,.TTTTT',
    'TTTTTT.t........,,,,.===.......,,,,,,===.,,,,,,,,,.TTTTT',
    'TTTTTTT..............===...,t...,,...===...,,,....TTTTTT',
    'TTTTTTTT.............===..,,,,,,T.*..===................',
    'TTTTTTTTT....===========.,,,,,,,TT...===================',
    'TTTTTTTTTT...===========.,,,,,,,TTT..===================',
    'TTTTTTTTT....===========..,,,,,TTTTT.===================',
    'TTTTTTTTT...*===..........,,,,,TTTTT.......,,,,.........',
    'TTTTTT,,.t...===vvvvv......,,,.TTTTTT.....,,,,,,,,TTTTTT',
    'TTTTT,,,,,.*.===.......TT.....TTTTTTTT....,,,,,,,,TTTTTT',
    'TTTTT,,,,,,..===..,,,..TTTTT.TTTTTTTTTTTTT,,,,,,,,TTTTTT',
    'TTTT,,,,,,,..===.,,,,,.TTTTTTTTTTTTTTTTTTTT,,,,,TTTTTTTT',
    'TTTT,,,,,,,..===,,,,,,,TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTT,,,,,,..===,,,,,,,......TTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTT,,T*....===..,,.,.......TT.~~~TTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTT....================..~~~~~TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTT..*.================.~~~~~~~TTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTT...================..~~~~~TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTT.*TTTTTTTT.....===..*~~~.TTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTT.....===......TTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTT*..===......TTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTT.===....TTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT===.TTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTT===TTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  objects:[
    ['log_cabin',36,8,{door:{to:'margocabin',at:'door',dir:'up',need:()=>hasCrest('moss')||questReached('c1_crest'),no:'A note on the door: *"Out being outdoors. - M."*'}}],
    ...[['ft1',22,8],['ft2',25,6],['ft3',26,10]].map(([id,x,y])=>['fruittree',x,y,{id,fruit:'#f0a030',cocoon:id==='ft3',label:'Shake',usable:()=>questReached('c1_shake'),talk:(s,o)=>shakeTree(s,o,id)}]),
    ...[['post1',36,24],['post2',19,32],['post3',12,42]].map(([id,x,y])=>['signpost',x,y,{id,label:'Fix',if:()=>questReached('c1_signs'),fallen:true,talk:s=>fixSign(s,id)}]),
    ['sign',29,46,{text:['*MOSSY WOODS*','Stay on the path. Or don\'t. The path is mostly a suggestion.','- Warden M.']}],['sign',51,28,{text:'*EAST:* Murky Pond. "It\'s not that murky." - The Pond'}],
    ['log',30,43,{}],['log',9,28,{}],['stump',19,42,{}],['bigtree',30,14,{}],['mushroom_m',33,38,{}],['mushroom_s',29,39,{}],['campfire',42,12,{}],['bench',40,15,{text:'A log bench. Someone has carved *J + ? + K* into it, small and long ago. The middle letter is you.'}],
    ['fairyring',9,9,{flat:true,solid:false,if:()=>!flag('woodsBack')}],['web',47,20,{solid:false}],['rock',3,28,{}],
    ['pickup',8,37,{item:{id:'berry',n:2,flag:'it_w1'},if:'!it_w1'}],['pickup',47,35,{item:{id:'silknet',n:2,flag:'it_w2'},if:'!it_w2'}],['pickup',48,24,{item:{id:'thornoil',n:1,flag:'it_w3'},if:'!it_w3'}],['pickup',7,21,{item:{id:'honey',n:1,flag:'it_w4'},if:'!it_w4'}],
  ],
  npcs:[
    {id:'margo',x:38,y:18,dir:'down',if:()=>!questReached('c1_quiet'),talk:margoTalk},
    {id:'margo2',sprite:'margo',name:'HIKER MARGO',x:39,y:13,dir:'down',if:()=>questReached('c1_quiet'),talk:margoCrest},
    {id:'hugo',x:29,y:41,dir:'left',trainer:{sight:3,team:[['ladylarva',5],['cricket',4]],bg:'forest',money:60,before:['Halt! This path is guarded by *HUGO*!','I am seven and three quarters.'],won:'I would have won if I was eight.',after:"There's a spot past here where the crickets just... stop. I don't go there. I'm brave, but I'm not *stupid*."}},
    {id:'birdie',x:18,y:30,dir:'left',trainer:{sight:4,team:[['stinkbug',6],['bee',6]],bg:'forest',money:80,before:'Shh! I\'m listening for owls. Oh, it\'s a person. Do you *battle*, person?',won:'Hoo.',after:"Usually I can't sleep out here for the noise. Last night I couldn't sleep because there *wasn't* any."}},
    {id:'tomi',x:38,y:27,dir:'up',trainer:{sight:4,team:[['ladylarva',7],['worm',7],['stag',7]],bg:'forest',money:120,before:['Scout Tomi. Badges: forty-one. Losses: zero.','I am required to inform you that this is about to be *very* organised.'],won:'Badges: forty-one. Losses: ...I\'ll need a new column.',after:["Margo's crest isn't like my badges. I've checked. It isn't in *any* handbook.","The oldest book in the Scout hut has a drawing of eight of them in a ring. With a little empty chair in the middle."]}},
  ],
  exits:[
    {x:26,y:49,w:3,h:1,to:'mosswick',at:'north',dir:'down',fixed:true},
    {x:55,y:29,w:1,h:3,to:'murkypond',at:'west',dir:'right',need:()=>hasCrest('moss'),no:async s=>{await s.read(['A rope across the path, and a sign.','*"WARDEN\'S PERMISSION REQUIRED. Yes, you. - M."*']);}},
  ],
  triggers:[
    {x:26,y:43,w:3,h:1,once:'firstCatch',if:'hasNet',run:firstCatch},
    {x:9,y:15,w:4,h:2,once:'enteredQuiet',if:()=>questReached('c1_quiet'),run:enterQuiet},
    {x:9,y:11,w:4,h:2,if:()=>G.quest==='c1_quiet'&&!flag('woodsBack'),run:quietFight},
    {x:9,y:16,w:4,h:1,if:()=>!questReached('c1_quiet'),run:async s=>{await s.read('Up ahead it goes grey. It isn\'t dark, just grey. Your bug won\'t take another step.');await s.walk('player','d2');}},
  ],
  wild:{n:7,if:()=>flag('firstCatch'),list:[['stag',4,7,5],['bee',4,7,8],['stinkbug',4,6,9],['worm',3,6,9],['cricket',3,6,9],['ladylarva',4,6,10],['ladybug',7,9,3,()=>hasCrest('moss')],['ambush',5,7,2],['firefly',5,7,2],['silkworm',4,6,2,()=>flag('hatched_monarch')]]},
});

async function firstCatch(s){
  s.spawn({id:'demo',bugSprite:'ladylarva',x:27,y:39,dir:'down'});
  await s.emote('player','!');await s.say('pip','THERE! Right THERE! A *LADYBUG LARVA!* Oh my GOSH!',{name:'PIP, FROM THE VILLAGE',pic:'pip'});
  await s.read(['Somehow you can hear Pip from here.','Bugs you can see in the long grass are fair game. Weaken it a little, then throw the *net*.']);
  await s.walk('demo','d2',{speed:16});s.despawn('demo');
  const r=await s.wild('ladylarva',3,{must:true,sure:true,tutorial:'catch',bg:'forest'});
  if(r==='caught')await s.say('pip','YOU GOT IT! YOU GOT IT! I felt it from HERE!',{name:'PIP, FROM THE VILLAGE',pic:'pip'});
  else await s.read("It got away, but there are always more. Try the long grass.");
  s.quest('c1_margo');
}
async function margoTalk(s){
  if(!questReached('c1_shake')){
    await s.say('margo',['HA! So *you\'re* the one who slept through three elections and a flood!','Margo. Warden of the Woods. These are my trees. That\'s my moss. That\'s my *other* moss.']);
    await s.say('margo',["You'll be wanting east, to the pond. Everyone wants east. Well, nobody goes east till I've seen what they're made of.","Start easy. My fruit trees, just left of here. Give 'em a shake. See what falls out."]);
    s.quest('c1_shake');return;
  }
  if(G.quest==='c1_shake'){await s.say('margo','The fruit trees! West along the path. Shake \'em like they owe you money!');return;}
  if(G.quest==='c1_signs'){await s.say('margo',"Three signs, all down the path you came in by. And keep that chrysalis *warm*. It hatches while you walk.");return;}
  if(G.quest==='c1_hatch'){await s.say('margo',"Signs look grand. Nearly there with that chrysalis. Go on, keep walking. It likes the wobble.");return;}
}
async function shakeTree(s,o,id){
  if(flag(id)){o.hurt=true;s.sfx('grass');await s.wait(20);o.hurt=false;await s.read('Nothing left but leaves, and one very cross ant.');return;}
  o.hurt=true;s.sfx('grass');World.burst(o.x*TS+16,o.y*TS-14,'leaf',14,{c:'#6ab04c'});await s.wait(40);o.hurt=false;setFlag(id);
  if(id==='ft1')await s.give('berry',3);
  else if(id==='ft2'){await s.read('*Thunk.* Something falls out, and it is not fruit.');await s.wild('stinkbug',6,{must:true,bg:'forest'});await s.read('It left a *THORN OIL* behind. Rude, but generous.');addItem('thornoil');}
  else{await s.read(['Something small and green is hanging from the last branch, like a lantern.','You cup your hands under it, and it lets go.']);await s.give('chrysalis');}
  if(shaken()===3){
    await s.say('margo',['WHAT\'D YOU GET? OH! *Oh*, that\'s a beauty!',"Monarch. Eats nothing but poison, and grows up *gorgeous*. There's a lesson there, and I'll not be learning it."],{pic:'margo'});
    await s.say('margo',"Carry it about, and it'll hatch. While you're at it, the wind's had my trail signs down. *Three of 'em*, back the way you came. Pop 'em up for me?",{pic:'margo'});
    s.quest('c1_signs');
  }
}
async function fixSign(s,id){
  if(flag(id)){await s.read({post1:'*THIS WAY* (it points both ways)',post2:'*YOU ARE HERE.* Probably.',post3:'*VILLAGE:* that way. *HOLLOW:* not since the accident.'}[id]);return;}
  s.sfx('hit');await s.wait(16);s.sfx('hit');setFlag(id);await s.read(`You bash the sign back in. (${signsUp()} of 3)`);
  if(id==='post2')await s.read(['Something is tucked behind the post: a glossy little card.','*SORRY WE MISSED YOU!* We tried to deliver your item *last Tuesday*. Please have a RULER ready to sign.','A ruler? Like... for measuring?']).then(()=>s.give('slip',1,{desc:false}));
  if(signsUp()===3)s.quest(flag('hatched_monarch')?'c1_quiet':'c1_hatch');
  if(G.quest==='c1_quiet')await quietBegins(s);
}
async function quietBegins(s){
  await s.wait(20);s.music(null);await s.emote('player','...',60);
  await s.read(['Then, all at once, every bird stops.','Up in the north-west, a patch of the woods has gone the colour of ash.']);
}
async function enterQuiet(s){
  await s.wait(30);await s.read(['No birds. No leaves. Your own footsteps don\'t make a sound.','There\'s a cricket on a stone. It rubs its legs together, over and over. Nothing comes out.']);
}
async function quietFight(s){
  s.bars(true);await s.pan(9,8,50);s.shake(3,30);s.sfx('rumble');await s.wait(40);
  await s.read(['The grey bunches up, like paper in a fist.','And then it has legs.']);await s.camBack(20);
  await s.wild('quietmite',8,{must:true,noRun:true,nocatch:true,boss:true,bg:'quiet',music:'boss'});
  setFlag('woodsBack');s.bars(false);World.quiet=1;await s.wait(20);await s.bloom();
  await s.read(['Colour floods back in from the edges, and the noise comes with it. Crickets. Bees. *Everything.*','The cricket on the stone looks astonished. Then it starts up, and it won\'t stop.']);
  await s.emote('player','note');
  await s.say('margo','OI! Was that YOU? Get over to my CABIN! *North-east!* I want to shake your hand, and then I want to *fight you!*',{pic:'margo'});
  s.quest('c1_crest');
}
async function margoCrest(s){
  if(hasCrest('moss')){await s.say('margo',flag('gameDone')?['I shouted for him, you know. At that hearing. Loudest one there.','They asked me to stop. I did *not* stop.']:pick(['East gate\'s open! Mind the pond. It\'s *full* of water.','Eight courts, eight crests. My gran had stories. Can\'t remember a word of \'em. Nobody can. Funny, that.']));return;}
  if(G.quest!=='c1_crest'){await s.say('margo',"It's gone all wrong up in the north-west clearing. The *colour's* come off. I've been a warden thirty years, and I don't know what to do about a colour.");return;}
  await s.say('margo',['I\'ve walked that clearing every day for thirty years. This morning I couldn\'t make my legs go in.','And you just *strolled* up and thumped it. Fresh out of bed!']);
  await s.say('margo',"Right then. The *Moss Crest* isn't a badge. You don't earn it. The woods say yes to you, or they don't. Let's ask 'em. *LOUDLY!*");
  await s.battle({name:'HIKER MARGO',sprite:'margo',who:'margo2',team:[['worm',8],['ladybug',9],['stag',10]],bg:'forest',music:'champion',money:400,boss:true,lose:'HAAA! Oh, that was *lovely!*',
    events:[{when:'hp',index:2,below:.5,once:true,do:async ui=>{await ui.say('margo','OH, NOW HE\'S CROSS! I love it when he\'s cross!');ui.shake(4,20);await ui.stage?.('foe',{atk:1});}}]});
  await s.crest('moss');
  await s.say('margo',['There\'s *eight*, kid. Eight courts of bugs, eight crests. Nobody has had the full set since...','...Huh. Since *anybody*, I don\'t think.']);
  await s.say('margo',"East gate's open. There's a fella at the pond who says he's a *king*. He's not. But don't tell him, he'll only cry.");
  setFlag('c1_done');s.rest('margocabin',5,7,'up');s.quest('c2');
}
defMap('margocabin',{
  name:"MARGO'S CABIN",theme:'home',music:'woods',start:[5,8],startDir:'up',gates:{door:[5,8]},
  rows:['############','############','#__________#','#__________#','#___cccc___#','#___cccc___#','#__________#','#__________#','#__________#','#####cc#####'],
  objects:[['stove_wood',1,2,{}],['bed_double',8,2,{label:'Rest',talk:async s=>{s.heal();s.rest('margocabin',5,7,'up');await s.read('You and your bugs lie down for a minute. *All better!*');}}],['antlers',5,1,{text:'Antlers. On closer inspection, a stick. "He put up a hell of a fight," says the plaque.'}],['map_table',5,4,{text:'A map of the woods, with every tree given a name. This one\'s Gerald. They are *all* Gerald.'}],['boots_pile',1,7,{}],['window',3,1,{}],['shelf_books',3,2,{text:'"Moss." "Moss II." "Moss: The Reckoning."'}],['bug_hotel',9,6,{label:'Open',talk:s=>s.scene('hotel')}]],
  exits:[{x:5,y:9,w:2,h:1,to:'mossywoods',at:'cabin',dir:'down',fixed:true}],
});
// The chrysalis can hatch at any point on the way round; carry on from there.
Object.assign(MAPS.mossywoods,{update(){if(!Script.running&&G.quest==='c1_hatch'&&flag('hatched_monarch')){Script.run(async s=>{await s.say('margo',"THERE she goes! I'd know that flap anywhere!",{pic:'margo'});s.quest('c1_quiet');await quietBegins(s);});}}});
