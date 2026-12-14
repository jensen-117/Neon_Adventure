// A disposable walk using the same movement, survey and interaction rules as MAP.
import {defaults,parseAddress} from './addresses.js';
import {createInitialState,deployToBiome,moveForward,turnRight,turnLeft,enterPoiOrDeeper} from './engine.js';

export function practiceWalk(inside=false) {
  let s=deployToBiome(createInitialState(),parseAddress(defaults.swamp)).state;
  // Walk an actual loop past H4, then arrive facing north at the tree in F3.
  for(const key of 'FRFFLFLFFRF') {
    s=({F:moveForward,R:turnRight,L:turnLeft})[key](s).state;
  }
  if(inside) {
    s=enterPoiOrDeeper(s).state;
    s=moveForward(s).state;
  }
  return s;
}

export function practiceItems(northUp) {
  return [
    {id:'orient',name:northUp?'Face the trail':'Keep north up',subtitle:northUp?'Now north up':'Now facing forward'},
    {id:'outside',name:'Restart · Bayou',subtitle:'5×5 · Great Cypress'},
    {id:'inside',name:'Restart · Roots',subtitle:'3×3 · Inside the tree'}
  ];
}
