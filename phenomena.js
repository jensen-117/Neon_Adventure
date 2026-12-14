// Paint on the same 144-pixel ring as the terrain. Accents above the
// biome's indexed palette keep a red leaf red under any woodland light.
const {round,floor,sin,cos}=Math;
const colors=[
  [64,16,31],[151,28,35],[228,52,40],[255,126,63],[255,194,98],
  [27,59,80],[82,165,198],[158,227,239],[244,255,252],
  [23,18,27],[111,54,22],[255,134,24],[255,205,75],[255,253,184],
  [133,66,33],[214,127,49],[255,217,108],[25,87,91],[87,210,185],
];
export const visualIds=new Set(['second_sun','procession','returning_leaf','hanging_rain','wandering_lights','upstream']);

export function addAccents(palette) {
  const extended=palette.slice();
  colors.forEach((c,i)=>extended[16+i]=c);
  return extended;
}

// Use the primary sun's coordinates, including the lower Golden sun.
export function companion({dot},sx,sy,radius,t) {
  const x=sx-12, y=sy+(sy<10 ? 6 : -7);
  const r=radius===2 ? 1 : 2;
  for(let j=-4;j<=4;j++) for(let i=-4;i<=4;i++) {
    const d=i*i+j*j;
    if(d<=r*r) dot(x+i,y+j,d===r*r ? 28 : 29);
    else if(d<(r+1)**2) dot(x+i,y+j,31);
    else if(d<=(r+2)**2 && (i+j)%2===0) dot(x+i,y+j,12);
  }
  if(sin(t*.24)>.3) for(const sign of [-1,1]) dot(x+sign*(r+2),y,29);
}

// Water travels left in the Swamp. Draw the floating matter before the
// banks so that the small leaves can disappear behind a reed or island.
export function counterflow({dot,line},t) {
  for(let i=0;i<13;i++) {
    const x=i*11-floor(t*1.6);
    line(x,28+(i*7)%10,2+i%4,6);
  }
  for(let i=0;i<9;i++) {
    const x=13+i*16+floor(t*.82), y=30+(i*5)%9;
    const tilt=round(sin(t*.3+i));
    line(x-2,y+1,5,1);
    line(x-2,y,4,30);
    line(x-1,y-1,3,31);
    dot(x+2,y-1+tilt,32);
    dot(x,y-1,32);
    dot(x-3,y,7);
  }
}

function leaf({dot},t) {
  // Leave a crescent of the underlying forest visible through the blade.
  const x=round(47+16*sin(t*.085)+4*sin(t*.24));
  const y=round(21+11*sin(t*.056)+3*sin(t*.19));
  const swing=sin(t*.18);
  const shape=['        a','     aaca','  aaacdda',' abcdccba','abc  dcca','ab  dccba','ab dccba ',' abcbba  ','  daa    ',' d       ','e        '];
  for(let j=0;j<shape.length;j++) for(let i=0;i<9;i++) {
    const c='abcde'.indexOf(shape[j][i]);
    if(c>=0) dot(x+i-4+round((j-5)*swing*.43),y+j-5,16+c);
  }
}

function rain({dot,noise},t) {
  for(let i=0;i<35;i++) {
    const x=i*13%144, y=3+floor(noise(i,8)*35);
    const shine=sin(t*.28+i*7);
    if(i%3) {
      dot(x,y,shine>.7 ? 24 : 23);
      dot(x,y+1,21);
      continue;
    }
    dot(x,y-1,23);
    dot(x-1,y,22);
    dot(x+1,y,21);
    dot(x,y+1,23);
    dot(x,y,shine>.1 ? 24 : 22);
    if(shine>.94) {
      dot(x-2,y,24);
      dot(x,y-2,24);
    }
  }
}

function procession({dot,line},t) {
  for(let i=0;i<12;i++) {
    const x=i*12+floor(t*.85);
    const y=43+round(2*sin(x*Math.PI/24)+sin(x*Math.PI/12));
    const foot=(t+i)%2;
    line(x-3,y,7,25);
    line(x-2,y-1,5,25);
    line(x-1,y-2,3,25);
    line(x-1,y-1,3,33);
    dot(x-1,y-1,34);
    dot(x,y-2,24);
    dot(x+3,y-1,25);
    dot(x+4,y-2,25);
    dot(x-2+foot,y+1,25);
    dot(x+1+foot,y+1,25);
  }
}

function lights({dot,line},t,reflect=true) {
  for(const i of [0,1]) {
    const x=round(36+i*23+11*sin(t*.074+i*.8)+4*cos(t*.21+i));
    const y=round(22+4*sin(t*.18+2*i)+2*cos(t*.09));
    const bright=sin(t*.4+i*3)>0;
    for(let j=-3;j<=3;j++) for(let k=-3;k<=3;k++) {
      const d=j*j+k*k;
      if(d<=1) dot(x+j,y+k,d && !bright ? 28 : 29);
      else if(d<5) dot(x+j,y+k,27);
      else if(d<=10 && (j+k)%2===0) dot(x+j,y+k,bright ? 28 : 27);
    }
    if(reflect) for(let j=0;j<3;j++) {
      const shift=round(sin(t*.45+j+i)*2);
      line(x-1+shift,31+j*2,3-j,bright && !j ? 28 : 31);
    }
  }
}

export function foregroundSign(tools,id,t) {
  if(id==='returning_leaf') leaf(tools,t);
  if(id==='hanging_rain') rain(tools,t);
  if(id==='procession') procession(tools,t);
  if(id==='wandering_lights') lights(tools,t);
}

// Interior stories use the portrait's border and light. Keep the column
// of beetles a few pixels above the frame and omit open-water reflections.
export function portraitSign(dot,noise,id,t) {
  const pixel=(x,y,c)=>dot(x,y-(id==='procession' ? 6 : 0),colors[c-16]);
  const line=(x,y,n,c)=>{ for(let i=0;i<n;i++) pixel(x+i,y,c); };
  const tools={dot:pixel,line,noise};
  if(id==='wandering_lights') lights(tools,t,false);
  else foregroundSign(tools,id,t);
}
