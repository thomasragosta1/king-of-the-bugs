'use strict';
// ─────────────────────────────────────────────────────────────
// scenes.js — a stack of screens.
// A scene is {enter(args),update(),draw(),leave(),modal?:bool}.
//   const result = await Scenes.push('battle',{...});  // resolves when it pops
//   Scenes.pop(result)
// modal:true draws the scene underneath too.
// ─────────────────────────────────────────────────────────────
const Scenes={
  defs:{},stack:[],
  register(name,def){def.name=name;this.defs[name]=def;},
  get top(){return this.stack[this.stack.length-1];},
  is(name){return !!this.top&&this.top.name===name;},
  has(name){return this.stack.some(s=>s.name===name);},
  push(name,args){const d=this.defs[name];if(!d)throw new Error('No scene '+name);return new Promise(res=>{const s=Object.create(d);s._res=res;s._args=args;s.t=0;this.stack.push(s);Input.edge={};UI.fire=null;UI.fresh();
    // a screen that can't open steps aside again, so nobody is left standing in front of it
    try{if(s.enter)s.enter(args||{});}catch(e){Main.errs++;console.error(e);this.stack=this.stack.filter(q=>q!==s);UI.toast('That screen would not open.');res(null);}});},
  /** Phones keep only so much picture memory and are slow to take it back: hand a menu's frozen background in at once. */
  _tidy(s){if(s.shot&&s.shot.getContext){s.shot.width=s.shot.height=0;s.shot=null;}},
  pop(result){const s=this.stack.pop();if(!s)return;Input.edge={};UI.fire=null;UI.items=[];UI.fresh();if(s.leave)s.leave();this._tidy(s);s._res(result);},
  /** Replace the whole stack */
  reset(name,args){while(this.stack.length){const s=this.stack.pop();if(s.leave)s.leave();this._tidy(s);}return this.push(name,args);},
};
