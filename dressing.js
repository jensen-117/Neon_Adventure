// A site keeps the same inhabitants and activity across visits and players.
// Never use the terrain roll, current step or visit count to cast a scene.
import {seedFor} from './world.js';
import {parseAddress} from './addresses.js';
import {peculiarity} from './peculiarities.js';

export function activity(site) {
  const n=seedFor(site,'wildlife')%100;
  return n<50?'simple':n<85?'involved':'memorable';
}
export const regional=site=>peculiarity(parseAddress(site.split('@')[0]))?.id;
export const isCamp=f=>f?.layoutVersion===4 && f.poiId==='wild_camp';
export const isBurrow=f=>f?.layoutVersion===4 && f.poiId==='warrens';
export const depth=f=>Number(f.key.at(-1));
export const siteOf=f=>f.key.slice(0,-2);
