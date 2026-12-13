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
        explored:coverage(floor.visited.length,POI_SIZE), ...floor.history });
    }
    sites.push({ key:siteKey, type:id, name:poi.name, position:coordinate(x,y),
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
  if (frame.visited.length === frame.width*frame.height)
    notices.push(frame.kind === 'overworld' ? 'Region fully charted!' : 'Floor fully charted!');
  return notices;
}

// Each page owns its cursor and scroll. A visit to the Atlas never changes game state.
export function atlasPage(world, attune, owner) {
  const regions = records(world);
  const stats = statistics(world,regions);
  const row = (name, subtitle, open, value) => ({name,subtitle,open,value});
  const page = (title,subtitle,items,note='ACT inspect · BACK return') =>
    ({id:'atlas',kind:'atlas',title,subtitle,items,note,cursor:0});
  const back = row('Back',null,() => null);
  const empty = (title,message) => page(title,'Field journal',[back],message);

  function sitePage(site) {
    const items = site.floors.map(f => row(f.name,visits(f),undefined,f.explored));
    const record = site.position+' · '+site.name;
    return page(record,visits(site),[...items,back],
      items.length ? 'Chart coverage by floor' : site.progress+' · '+visits(site));
  }
  function regionPage(region) {
    const sites = landmarks(world,region.key);
    const items = sites.map(site => row(site.name,site.progress,() => sitePage(site),site.position));
    if (attune) items.push({name:'Attune',subtitle:'Set the rings at the Gate',attune:region.key});
    items.push(back);
    return page(region.name,RUNE_DESTINATIONS.find(b => b.id === region.biome).name+' · '+count(region.visits,'expedition'),items,
      region.explored+' charted · '+(sites.length ? count(sites.length,'landmark') : 'No landmarks yet'));
  }
  function catalogPage(title,list,number=0) {
    if (!list.length) return empty(title,'Cross the Gate to begin a record.');
    const start = number*12;
    const items = list.slice(start,start+12).map(r => row(r.name,
      count(r.visits,'expedition')+(r.last === null ? ' · Earlier record' : ''),() => regionPage(r),r.explored));
    const move = offset => ({name:offset > 0 ? 'Next page' : 'Previous page',
      replace:() => catalogPage(title,list,number+offset)});
    if (start+12 < list.length) items.push(move(1));
    if (start) items.push(move(-1));
    return page(title,'Most recent first',items,
      (list.length > 12 ? 'Page '+(number+1)+' · ' : '')+'ACT record · BACK return');
  }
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
    row('Recent visits',null,() => catalogPage('Recent visits',regions)),
    ...stats.biomes.map(b => row(b.name,null,() => catalogPage(b.name,regions.filter(r => r.biome === b.id)),b.discovery)),
    row('Statistics',null,totals),
  ],'World discovery · '+stats.discovery);
}
