// One first identification per region. Retain the exact setting, never a
// copy of the prose or a nickname that can become stale.
import { parseAddress } from './addresses.js';
import { peculiarity,setting } from './peculiarities.js';

export function recordFinding(state,found) {
  const {world,address}=state;
  const region=world.regions[address.key];
  if(region.finding) return state;
  const frame=state.stack.at(-1);
  const place=frame.kind==='poi' ? frame.key : frame.grid[frame.y][frame.x].siteKey ?? address.key;
  const finding={id:found.id,place};
  if(!readFinding(world,address.key,finding)) throw new Error('Invalid observation');
  const regions={...world.regions,[address.key]:{...region,finding}};
  return {...state,world:{...world,regions}};
}

export function readFinding(world,key,finding=world.regions[key]?.finding) {
  if(!finding || typeof finding.place!=='string') return null;
  const story=peculiarity(parseAddress(key));
  if(!story || story.id!==finding.id) return null;
  const {place}=finding;
  if(place===key) return {story,text:story.look};
  if(!place.startsWith(key+'@')) return null;
  const [at,floor,...extra]=place.slice(key.length+1).split('/');
  const chart=world.charts[key];
  if(extra.length || !chart.visited.includes(at)) return null;
  const id=chart.layout.find(([x,y])=>x+','+y===at)?.[2];
  if(!id) return null;
  const siteKey=key+'@'+at;
  if(floor===undefined) return {story,text:story.look,siteKey};
  if(!Object.hasOwn(world.charts,place)) return null;
  const text=setting(story,{kind:'poi',poiId:id,page:Number(floor)})?.look;
  return text ? {story,text,siteKey,place} : null;
}
