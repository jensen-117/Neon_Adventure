import {marshSite} from './marsh-sites.js';
// Each landmark describes its objects and resolves choices into effects.
// Only the engine commits those effects to a chart or navigation stack.
import {cypress} from './cypress.js';
import {camp} from './camp.js';
import {warrens} from './warrens.js';

import {forestSite} from './forest-sites.js';
const sites=[cypress,camp,warrens,forestSite,marshSite];
const definition=f=>sites.find(s=>s.matches(f));
export function objectAt(world,f,x=f.x,y=f.y) {
  return definition(f)?.objectAt(world,f,x,y);
}
export function arrivalFor(state) {
  const f=state.stack.at(-1);
  return definition(f)?.arrival(f,state);
}

// Menus are transient. Recompute offered verbs on commit so a stale or
// repeated action cannot change a different room.
export function interaction(state) {
  const f=state.stack.at(-1);
  if(!f) return null;
  const obj=objectAt(state.world,f);
  if(!obj) return null;
  const verbs=definition(f).verbs(obj,state,f);
  if(!verbs) return null;
  return {id:'interaction',kind:'interaction',title:obj.name,subtitle:'ACT choose · BACK cancel',
    note:obj.prompt??obj.hint.split(' ACT')[0],cursor:0,
    items:[...verbs,['cancel','Leave it be']].map(([id,name])=>({id,name}))};
}

export function resolve(state,id) {
  if(id==='cancel'||!interaction(state)?.items.some(i=>i.id===id)) return null;
  const f=state.stack.at(-1);
  return definition(f).resolve(state,f,id);
}
