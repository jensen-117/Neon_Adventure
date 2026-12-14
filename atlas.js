import {isMarsh,marshWall} from './marsh-sites.js';
import {isGrove} from './forest-sites.js';
import {objectAt} from './interactions.js';
import {isCamp} from './dressing.js';
import {isTree,submerged} from './cypress.js';
import { capacity,progress,survey,DIRECTION_VECTORS } from './passages.js';
import { readFinding } from './field-records.js';
import { siteName } from './journal.js';
// The journal is a projection of one snapshot. Never hand unexplored layout
// entries, raw grids or the generated number of floors to the menus.
import { parseAddress, catalog, worldSize } from './addresses.js';
import { getPoi, RUNE_DESTINATIONS, OVERWORLD_SIZE, POI_SIZE } from './engine.js';

export const coordinate = (x,y) => String.fromCharCode(65+x)+(y+1);
export const coverage = (cells,side) => Math.round(100*cells/(side*side))+'%';
const percent = (n,total) => (100*n/total).toFixed(2)+'%';
const recent = (a,b) => (b.last ?? 0)-(a.last ?? 0) || a.name.localeCompare(b.name);
const count = (n,label) => n+' '+label+(n === 1 ? '' : 's');
const visits = history => history?.visits ? count(history.visits,'visit') : 'Visit count unknown';

export function records(world) {
  return Object.entries(world.regions).map(([key, region]) => {
    const {name,biome} = parseAddress(key);
    const chart = world.charts[key];
    return { key, name, biome, visits:region.visits, first:region.first ?? null, last:region.last ?? null,
      explored:coverage(chart.visited.length,OVERWORLD_SIZE) };
  }).sort(recent);
}

export function landmarks(world, key) {
  const chart = world.charts[key];
  if (!chart) return [];
  const seen = new Set(chart.visited);
  const sites = [];
  for (const [x,y,id] of chart.layout) {
    const at = x+','+y;
    if (!id || !seen.has(at)) continue;
    const siteKey = key+'@'+at;
    const poi = getPoi(id);
    const floors = [];
    for (let page=1; world.charts[siteKey+'/'+page]; page++) {
      const floor = world.charts[siteKey+'/'+page];
      const label = {ascent:'Tier', depth:'Depth', sector:'Sector'}[poi.depthStyle];
      floors.push({ key:siteKey+'/'+page, name:label+' '+(['I','II','III'][page-1] ?? page),
        explored:progress({key:siteKey+'/'+page,poiId:id,layoutVersion:floor.layoutVersion,
          visited:floor.visited,width:POI_SIZE,height:POI_SIZE}), ...floor.history });
    }
    sites.push({ key:siteKey, type:id, name:siteName(world,siteKey,poi), position:coordinate(x,y),
      progress:floors.at(-1)?.name ?? (poi.kind === 'vignette' ? 'Visited' : 'Unentered'),
      floors, ...chart.sites?.[at] });
  }
  return sites.sort((a,b) => (a.first ?? Infinity)-(b.first ?? Infinity) || a.position.localeCompare(b.position));
}

export function statistics(world, regions = records(world)) {
  const biomes = RUNE_DESTINATIONS.map(({id,name}) => ({
    id, name, discovery:percent(regions.filter(r => r.biome === id).length,catalog[id].length),
  }));
  let sites = 0, floors = 0, expeditions = 0, complete = 0;
  for (const region of regions) {
    expeditions += region.visits;
    if (region.explored === '100%') complete++;
    for (const s of landmarks(world,region.key)) {
      sites++;
      floors += s.floors.length;
    }
  }
  return { discovery:percent(regions.length,worldSize), biomes, sites, floors, expeditions, complete };
}

export function discoveries(before, after) {
  const frame = after.stack.at(-1);
  if (!frame || before.world === after.world) return [];
  const old = before.world.charts[frame.key];
  const notices = [];
  if (!old) return [frame.kind === 'overworld' ? 'New region discovered.' : 'New floor recorded in your Atlas.'];
  if (frame.visited.length === old.visited.length) return [];
  if (frame.kind === 'overworld' && frame.grid[frame.y][frame.x].poiId)
    notices.push('New landmark recorded at '+coordinate(frame.x,frame.y)+'.');
  if (frame.visited.length === capacity(frame))
    notices.push(frame.kind === 'overworld' ? 'Region fully charted!' : 'Floor fully charted!');
  return notices;
}

// Build only the charted part of a remote map. The inspection cursor lives in
// the viewer and never becomes a travel frame.
export function inspectChart(world,key) {
  const chart = world.charts[key];
  if (!chart) return null;
  const [region, interior] = key.split('@');
  const size = interior ? POI_SIZE : OVERWORLD_SIZE;
  const grid = Array.from({length:size},() => Array(size).fill(null));
  for (const cell of chart.visited) {
    const [x,y] = cell.split(',').map(Number);
    grid[y][x] = {x,y};
  }
  for (const [x,y,poiId,feature] of chart.layout) {
    if (!grid[y][x]) continue;
    grid[y][x] = {x,y,poiId,feature};
    if (!interior && poiId) grid[y][x].siteKey = region+'@'+x+','+y;
  }
  const address = parseAddress(region);
  const frame = {key,grid,kind:interior ? 'poi' : 'overworld',width:size,height:size,
    biomeId:address.biome,visited:chart.visited,address:address.name};
  if (interior) {
    const [at,tier] = interior.split('/');
    const siteKey = region+'@'+at;
    const site = landmarks(world,region).find(s => s.key === siteKey);
    const floor = site?.floors.find(f => f.key === key);
    if (!floor) return null;
    Object.assign(frame,{siteKey,changes:chart.changes,layoutVersion:chart.layoutVersion,poiId:site.type,heading:site.name+' · '+floor.name,page:Number(tier)});
  }
  return frame;
}

export function inspectCell(world,frame,x,y,look = false) {
  const tile = frame.grid[y]?.[x];
  const {clay,braces}=survey(frame);
  if(clay.has(x+','+y)) return isMarsh(frame)?marshWall(frame)+'.':isGrove(frame)?'Thick roots.':isCamp(frame)?'A pegged tent.':isTree(frame)?'Solid heartwood.':'Packed clay. No footing here.';
  if (!tile) return 'Uncharted territory.';
  if(submerged(frame,x,y)) return 'Under water. Lower the pool at the sluice.';
  const obj=objectAt(world,frame,x,y);
  if(obj) return obj.name+(look?' · '+obj.hint:'');
  const brace=braces.get(x+','+y);
  const barrier=brace ? ' · Timber brace to the '+DIRECTION_VECTORS[brace].label.toLowerCase()+'.' : '';
  if (tile.siteKey) {
    const poi = getPoi(tile.poiId);
    const detail = look && poi.lookText ? ' · '+poi.lookText : '';
    return siteName(world,tile.siteKey,poi,true)+' · ACT record'+detail;
  }
  if (tile.feature === 'return_gate') return 'Return Rune · Passage to Haven';
  if (tile.feature === 'poi_exit') return 'Threshold · Way back';
  if (tile.feature === 'poi_deeper')
    return getPoi(frame.poiId).depthStyle === 'ascent' ? 'Passage up'+barrier : 'Passage down'+barrier;
  return 'Charted ground.'+barrier;
}

// Rebuild only a stale page on return from an edit, keeping its selection.
export function atlasPage(world, attune, owner, route = {}) {
  const regions = records(world);
  const row = (name, subtitle, open, value) => ({name,subtitle,open,value});
  const page = (title,subtitle,items,note='ACT inspect · BACK return',path={}) =>
    ({id:'atlas',kind:'atlas',title,subtitle,items,note,cursor:0,route:path,world});
  const back = row('Back',null,() => null);
  const entry = key => world.journal?.[key] ?? {};
  const mark = key => (entry(key).favorite ? '★ ' : '')+(entry(key).note ? '✎ ' : '');
  const edit = (key,field,name) => ({name,edit:{key,field},subtitle:
    field === 'note' ? entry(key).note?.replace(/\s+/g,' ').slice(0,42) : null});

  const nameOf=r=>entry(r.key).nickname || r.name;
  const collection=new Map();
  for(const r of regions) {
    const found=readFinding(world,r.key);
    if(!found) continue;
    const {id,name}=found.story;
    if(!collection.has(id)) collection.set(id,{id,name,places:[]});
    collection.get(id).places.push({region:r,found});
  }
  function indexPage() {
    const items=[...collection.values()].sort((a,b)=>a.name.localeCompare(b.name))
      .map(group=>row(group.name,count(group.places.length,'region'),()=>storyPage(group.id)));
    return page('Peculiarities',count(items.length,'observation'),[...items,back],
      'ACT read · BACK Atlas',{collection:true});
  }
  function storyPage(id) {
    const group=collection.get(id);
    const items=group.places.map(({region:r,found})=>{
      const labels=[];
      if(entry(r.key).nickname) labels.push(r.name);
      if(found.siteKey) {
        const site=landmarks(world,r.key).find(s=>s.key===found.siteKey);
        labels.push(site.name,site.position);
        if(found.place) labels.push(site.floors.find(f=>f.key===found.place).name);
      }
      labels.push(found.text);
      return {...row(mark(r.key)+nameOf(r),labels.join(' · '),()=>regionPage(r)),bookmark:r.key};
    });
    return page(group.name,count(items.length,'region'),[...items,back],
      'ACT open region · BACK return',{story:id});
  }
  function sitePage(site) {
    const items = site.floors.map(f => ({name:f.name,subtitle:visits(f)+' · View chart',
      chart:f.key,value:f.explored}));
    const key = site.key;
    const type = getPoi(site.type).name;
    items.push(edit(key,'note',mark(key)+'Landmark notes'),edit(key,'nickname','Rename landmark'));
    if (entry(key).nickname) items.push({name:'Remove nickname',remove:key});
    return page(site.position+' · '+site.name,visits(site),[...items,back],
      type+' · '+site.progress,{site:key});
  }
  function regionPage(region) {
    const key = region.key;
    const sites = landmarks(world,key);
    const items = [{name:'View chart',chart:key,value:region.explored}];
    if (attune) items.push({name:'Attune',subtitle:'Set the rings at the Gate',attune:key});
    items.push({name:entry(key).favorite ? '★ Remove favorite' : '☆ Add favorite',favorite:key},
      edit(key,'note',(entry(key).note ? '✎ ' : '')+'Field notes'));
    for (const site of sites) {
      const type = entry(site.key).nickname ? getPoi(site.type).name+' · ' : '';
      items.push(row(mark(site.key)+site.name,type+site.progress,() => sitePage(site),site.position));
    }
    const found=readFinding(world,key);
    if(found) items.push(row(found.story.name,found.text,null));
    items.push(edit(key,'nickname','Rename region'));
    if(entry(key).nickname) items.push({name:'Remove nickname',remove:key});
    items.push(back);
    return page(nameOf(region),(entry(key).nickname ? region.name : RUNE_DESTINATIONS.find(b => b.id === region.biome).name)+' · '+count(region.visits,'expedition'),items,
      count(region.visits,'expedition')+' · '+count(sites.length,'landmark'),{region:key});
  }
  function catalogPage(category,number=0) {
    const favorites = category === 'favorites';
    const title = favorites ? 'Favorites' : category === 'recent' ? 'Recent visits' :
      RUNE_DESTINATIONS.find(b => b.id === category).name;
    const list = regions.filter(r => favorites ? entry(r.key).favorite : category === 'recent' || r.biome === category);
    const lastPage = Math.max(0,Math.ceil(list.length/12)-1);
    number = Math.min(number,lastPage);
    const path = {category,number};
    if (!list.length) return page(title,'Field journal',[back],favorites ?
      'Press USE on a region to add it here.' : 'Cross the Gate to begin a record.',path);
    const start = number*12;
    const items = list.slice(start,start+12).map(r => ({
      ...row(mark(r.key)+nameOf(r),(entry(r.key).nickname ? r.name+' · ' : '')+count(r.visits,'expedition')+(r.last === null ? ' · Earlier record' : ''),
        () => regionPage(r),r.explored),bookmark:r.key}));
    const move = offset => ({name:offset > 0 ? 'Next page' : 'Previous page',
      replace:() => catalogPage(category,number+offset)});
    if (number < lastPage) items.push(move(1));
    if (number) items.push(move(-1));
    return page(title,'Most recent first',items,(lastPage ? 'Page '+(number+1)+' · ' : '')+'USE ★ · ACT record',path);
  }
  if (route.collection) return indexPage();
  if (route.story) return storyPage(route.story);
  if (route.site) return sitePage(landmarks(world,route.site.split('@')[0]).find(s => s.key === route.site));
  if (route.region) return regionPage(regions.find(r => r.key === route.region));
  if (route.category) return catalogPage(route.category,route.number);
  const stats = statistics(world,regions);
  function totals() {
    return page('Exploration record','Your adventure',[
      row('World discovery',null,null,stats.discovery),
      ...stats.biomes.map(b => row(b.name,null,null,b.discovery)),
      row('Expeditions',null,null,stats.expeditions),
      row('Landmarks',null,null,stats.sites),
      row('Floors visited',null,null,stats.floors),
      row('Regions charted','Every surface cell visited',null,stats.complete),back,
    ],'↑ ↓ scroll · BACK return');
  }
  return page('Adventurer’s Atlas',owner ? owner+' · Field journal' : 'Field journal',[
    row('Recent visits',null,() => catalogPage('recent')),
    row('★ Favorites',null,() => catalogPage('favorites')),
    ...stats.biomes.map(b => row(b.name,null,() => catalogPage(b.id),b.discovery)),
    row('Statistics',null,totals),
    ...(collection.size ? [row('Peculiarities','Field observations',indexPage,collection.size)] : []),
  ],'World discovery · '+stats.discovery);
}
