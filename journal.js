// Personal writing belongs to a snapshot. Keys use canonical addresses and site coordinates.
export function limitFor(key,field) {
  return field === 'nickname' ? 24 : key.includes('@') ? 250 : 500;
}

function validEntry(world,key,entry) {
  const [address,at] = key.split('@');
  if (!Object.hasOwn(world.regions,address) || !entry || typeof entry !== 'object' || Array.isArray(entry)) return false;
  if (at !== undefined) {
    const chart = world.charts[address];
    if (key !== address+'@'+at || !chart.visited.includes(at) ||
        !chart.layout.some(([x,y,id]) => id && x+','+y === at)) return false;
  }
  return Object.entries(entry).every(([field,value]) => {
    if (field === 'favorite') return at === undefined && typeof value === 'boolean';
    if (typeof value !== 'string' || value.length > limitFor(key,field)) return false;
    return field === 'note' || (field === 'nickname' && at !== undefined &&
      value.trim() && !/[\r\n]/.test(value));
  });
}

export function validJournal(world) {
  const data = world.journal;
  return data === undefined || (data && typeof data === 'object' && !Array.isArray(data) &&
    Object.entries(data).every(([key,entry]) => validEntry(world,key,entry)));
}

export function annotate(state,key,field,value) {
  const {world} = state;
  const journal = { ...world.journal };
  const entry = { ...journal[key], [field]:value };
  if (value === '' || value === false) delete entry[field];
  if (!validEntry(world,key,entry)) throw new Error('Invalid journal entry');
  if (Object.keys(entry).length) journal[key] = entry;
  else delete journal[key];
  return { ...state, world:{ ...world,journal } };
}

export function siteName(world,key,poi,includeType = false) {
  const nickname = world?.journal?.[key]?.nickname;
  return nickname ? nickname + (includeType ? ' ('+poi.name+')' : '') : poi.name;
}
