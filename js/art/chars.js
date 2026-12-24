'use strict';
// chars.js — people. (stand-in; the real one replaces this file)
const CHARS={};function defChar(id,d){CHARS[id]=d;}
const Chars={
  draw(g,id,x,y,dir,fr,o={}){const h=hash2(id.length,id.charCodeAt(0),id.charCodeAt(id.length-1)),c=hslHex(h*360,.6,.5);g.fillStyle='#302838';g.fillRect(x-6,y-21,12,21);g.fillStyle=c;g.fillRect(x-5,y-11,10,7);g.fillStyle='#f4c8a0';g.fillRect(x-5,y-19,10,8);g.fillStyle='#483020';g.fillRect(x-5,y-20,10,dir==='up'?9:4);g.fillStyle='#4060a0';g.fillRect(x-4,y-4,3,3+(fr===1?1:0));g.fillRect(x+1,y-4,3,3+(fr===2?1:0));},
  portrait(id){return null;},
};
