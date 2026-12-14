// File version is independent of cartridge and terrain versions.
// CRC-32 detects accidental corruption. Always validate the contents too.
import { supported, validate } from './cartridge.js';
import { VERSION } from './world.js';

const kind = 'Neon Adventure';
const fileVersion = 1;
export const maxBytes = 64 * 1024 * 1024;
const table = Uint32Array.from({length:256}, (_, n) => {
  for (let i=0; i<8; i++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n;
});
function checksum(text) {
  let crc = -1;
  for (const byte of new TextEncoder().encode(text)) crc = (crc >>> 8) ^ table[(crc ^ byte) & 255];
  return ((~crc) >>> 0).toString(16).padStart(8,'0');
}

export function pack(book, date = new Date()) {
  validate(book);
  const name = book.name.replace(/[^\p{L}\p{N}_-]+/gu,'_').replace(/^_+|_+$/g,'') || 'Adventurer';
  const timestamp = date.toISOString();
  const filename = 'NeonAdventure_'+name+'_'+timestamp.slice(0,19).replace(/[T:]/g,'-')+'Z.json';
  const data = JSON.stringify(book);
  const header = JSON.stringify({kind,fileVersion,exported:timestamp,crc32:checksum(data)});
  const blob = new Blob([header.slice(0,-1),',"adventure":',data,'}'],{type:'application/json'});
  if (blob.size > maxBytes) throw new Error('Adventure exceeds the 64 MiB transfer limit.');
  return { filename, blob };
}

export async function unpack(file) {
  if (file.size > maxBytes) throw new Error('Choose a file under 64 MiB.');
  let data;
  try { data = JSON.parse(await file.text()); }
  catch { throw new Error('Cannot read this file. Choose an exported JSON file.'); }
  if (data?.kind !== kind || !data.adventure) throw new Error('Choose a Neon Adventure export.');
  const book = data.adventure;
  if (data.fileVersion !== fileVersion || !supported(book.format) ||
      book.current?.state?.world?.version !== VERSION)
    throw new Error('Incompatible adventure version. Keep the original file.');
  try {
    if (checksum(JSON.stringify(book)) !== data.crc32) throw new Error();
    return validate(book);
  } catch {
    throw new Error('Damaged or incomplete adventure. No changes made.');
  }
}

export function download(book) {
  const { filename, blob } = pack(book);
  const link = document.createElement('a');
  link.download = filename;
  link.href = URL.createObjectURL(blob);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}
