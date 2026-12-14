import { atmosphere } from './atmosphere.js';
import { seedFor, createRng } from './world.js';

// Pure scenery. Never consult a chart, roll against the layout stream, or
// store cosmetic state. The workshop uses this same entry point.
export function landscape(key,x,y) {
  const region=atmosphere(key);
  const random=createRng(seedFor(key,'scenery/'+x+','+y));
  // Keep the original starting silhouette. Adjacent cells use opposite
  // phase parity, so even two similar plants shift as the player walks.
  const phase=2*Math.floor(random()*12)+(x+y)%2;
  const cell={
    x,y,
    phase:x===5 && y===5 ? 0 : phase,
    accent:Math.floor(random()*5),
    anchor:Math.floor(random()*72),
    height:Math.floor(random()*4)
  };
  return {sceneId:region.biome,atmosphere:region,cell};
}

// A portrait follows the surface site through its floors. Workshop samples
// supply a fixed design number and never need a region layout or discoveries.
export const portraitTypes=['merchant_train','great_cypress','blight_mire','wisp_fen','warrens','wild_camp','old_growth','enchanted_copse'];
export const sampleCount=6;
export function portrait(key,sceneId,siteKey,level=0,sample=null) {
  const seed=sample===null ? seedFor(siteKey,'portrait') : sample+(sample+1)*sampleCount;
  const design=seed%sampleCount;
  return {sceneId,framing:'cinched',atmosphere:atmosphere(key),
    portrait:{design,level,side:design%2 ? -1 : 1,detail:Math.floor(seed/sampleCount)%13}};
}
