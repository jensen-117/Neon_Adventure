import { addAccents, foregroundSign } from './phenomena.js';
// Indexed scenery wraps at four quarter turns. Crop last so every moving detail
// follows the same horizon as the camera.
const W=144, H=48;
const wrap=x=>((x%W)+W)%W;
// One position on the full circle. A half-turn repeat would put two
// vanishing points inside the 96-pixel view when looking across a feature.
export const offsetFrom=(x,center)=>wrap(x-center+W/2)-W/2;
export function panorama(setPx,hash,paint) {
  const ink = new Uint8Array(W*H);
  const grain = Float32Array.from(ink,(_,i)=>hash(i%W,Math.floor(i/W)));
  function dot(x,y,c) {
    if (y>=0 && y<H) ink[y*W+wrap(x)]=c;
  }
  function line(x,y,n,c) {
    for (let i=0;i<n;i++) dot(x+i,y,c);
  }
  const tools={dot,line,ink,wrap,hash,offsetFrom,noise:(x,y)=>grain[wrap(x)+(y%H)*W]};
  return (pan,step,t,scene)=>{
    const light=scene.atmosphere.light;
    paint(tools,light,scene.cell?.phase ?? step,t,scene);
    let colors=light.sky ? light.palette.concat(light.sky) : light.palette;
    if(scene.phenomenon) {
      colors=addAccents(colors);
      foregroundSign(tools,scene.phenomenon,t);
    }
    const start=Math.round(pan);
    for (let y=0;y<H;y++) for (let x=0;x<96;x++) setPx(x,y,colors[ink[y*W+wrap(start+x)]]);
  };
}
