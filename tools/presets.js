// State at the start of each chapter, for tools/story.js --from cN (keep in step with docs/CHAPTERS.md "State at the seams").
const F=(...a)=>Object.fromEntries(a.map(k=>[k,1]));
const base=F('woke','gotStarter','dressed','metPip','hasNet','museumDone','woodsBack','firstCatch','enteredQuiet','ex_bed','ex_spoon','ex_photo','ft1','ft2','ft3','post1','post2','post3','hatched_monarch','c1_done','sawHush','fernToast','pipNets','starter');base.starter='firefly';
const upto=n=>{const f=Object.assign({},base,{chapter:n-1});for(let i=2;i<n;i++)f['c'+i+'_done']=1;if(n>3)Object.assign(f,F('gotPillbug','metJesse'));if(n>4)f.sawHum=1;if(n>5)Object.assign(f,F('fastTravel','c5_open'));if(n>8)f.c9_open=0;return f;};
module.exports={
  c2:{map:'mossywoods',at:'cabin',crests:1,flags:upto(2),party:[['firefly',8],['monarch',7],['ladylarva',7]],items:{bugnet:1,crumbrod:1,silknet:5,berry:5,slip:1}},
  c3:{map:'murkypond',at:'north',crests:2,flags:upto(3),party:[['firefly',14],['monarch',13],['stag',13],['strider',13]],items:{bugnet:1,crumbrod:1,silknet:6,berry:6,lakerake:1,lakeweed:1,slip:1}},
  c4:{map:'hollow',at:'clearing',crests:3,flags:Object.assign(upto(4),F('c3_in','c3_seen','c3_parted','c3_phoned')),party:[['firefly',19],['monarch',18],['pillbug',18,{key:'king'}],['stag',18],['strider',17]],items:{bugnet:1,crumbrod:1,silknet:6,berry:6,slip:1}},
  safari:{map:'safarilodge',at:'door',crests:4,flags:Object.assign(upto(5),{c5_open:1}),party:[['firefly',23],['monarch',22],['pillbug',22,{key:'king'}],['stag',22],['strider',21]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:6,slip:1}},
  c5:{map:'dept',at:'bed',crests:4,flags:upto(5),party:[['firefly',22],['monarch',21],['pillbug',21,{key:'king'}],['stag',21],['strider',20]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:6,slip:1}},
  c6:{map:'ship',at:'start',crests:5,flags:upto(6),party:[['firefly',26],['monarch',25],['pillbug',25,{key:'king'}],['stag',25],['bee',24]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:6,slip:1}},
  c7:{map:'wreckage',at:'start',crests:5,flags:upto(7),party:[['firefly',29],['monarch',28],['pillbug',28,{key:'king'}],['stag',28],['bee',27]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:6,slip:1}},
  c8:{map:'mushicity',at:'truck',crests:6,flags:upto(8),party:[['firefly',33],['monarch',32],['pillbug',32,{key:'king'}],['stag',32],['bee',31],['scorpion',31]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:8,slip:1}},
  c8_dome:{map:'mushicity',at:'dome',crests:6,flags:upto(8),party:[['firefly',36],['monarch',35],['pillbug',35,{key:'king'}],['stag',35],['bee',34],['scorpion',34]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:8,slip:1}},
  c9:{map:'mushicity',at:'tower',crests:7,flags:Object.assign(upto(9),{kingBug:'pillbug:36',c8_robbed:1}),party:[['firefly',38],['monarch',37],['stag',37],['bee',36],['scorpion',36]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:8}},
  c10:{map:'mosswick',at:'green',crests:7,flags:upto(10),party:[['firefly',42],['monarch',41],['pillbug',41,{key:'king'}],['stag',41],['bee',40],['scorpion',40]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:8,gravcore:1}},
  c11:{map:'underroot',at:'top',crests:8,flags:upto(11),party:[['firefly',46],['monarch',45],['pillbug',45,{key:'king'}],['stag',45],['bee',44],['scorpion',44]],items:{bugnet:1,crumbrod:1,honeynet:6,honey:8}},
  c12:{map:'mosswick',at:'green',crests:8,flags:upto(12),party:[['firefly',49],['monarch',48],['pillbug',49,{key:'king'}],['stag',48],['bee',47],['scorpion',47]],items:{bugnet:1,crumbrod:1,honeynet:8,honey:10}},
  c13:{map:'quietward',at:'bed',crests:8,flags:upto(13),party:[['firefly',53],['monarch',52],['pillbug',53,{key:'king'}],['stag',52],['bee',51],['scorpion',51]],items:{bugnet:1,crumbrod:1,honeynet:8,honey:10}},
  c14:{map:'courtroom',at:'start',crests:8,flags:upto(14),party:[['firefly',54],['monarch',53],['pillbug',54,{key:'king'}],['stag',53],['bee',52],['scorpion',52]],items:{bugnet:1,crumbrod:1,honeynet:8,honey:10}},
  post:{map:'mosswick',at:'green',crests:8,flags:Object.assign(upto(15),{gameDone:1}),party:[['firefly',56],['monarch',55],['king',57,{key:'king'}],['stag',55],['bee',54],['scorpion',54]],items:{bugnet:1,crumbrod:1,honeynet:8,honey:10}},
};
