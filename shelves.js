// Local x runs from the bark out to the lip. The pale underside narrows
// into a short attachment. Use the same profile on both kinds of tree.
const shadow=[38,20,24], cream=[255,222,159], gills=[202,154,100];
const rust=[154,65,36], honey=[224,126,51], chestnut=[96,40,29];
const iron=[16,17,27], edge=[117,103,92], wax=[250,226,172], drip=[186,139,96];
const amber=[255,144,40], blue=[78,221,255], core=[255,255,221];

// Detail is the original surface site's fine-detail roll (0–12).
export function candleStyle(detail) {
  return ({3:'lit',4:'partial',5:'spent',6:'relay'})[detail] ?? 'wild';
}

export function wickLit(style,i,t) {
  if(style==='relay') return Math.floor(t/7)%3===i;
  return style==='lit' || (style==='partial' && i===0);
}

export function createShelves(dot,glow) {
  function fungus(x,y,dir,length) {
    const put=(u,v,c)=>dot(x+dir*u,y+v,c);
    for(let i=0;i<length;i++) {
      const f=i/(length-1);
      const top=f<.18 || f>.86 ? 0 : f<.38 || f>.68 ? -1 : -2;
      const lip=f>.8 ? 0 : 1;
      for(let j=top;j<=lip;j++) put(i,j,j===top ? chestnut : j===lip ? honey : rust);
      if(f>.2 && f<.65) put(i,top+1,honey);
      put(i,lip+1,cream);
      put(i,lip+2,f<.58 ? gills : shadow);
    }
    put(0,4,gills); put(1,4,cream); put(0,5,shadow);
    put(length,0,shadow);
  }

  function candles(x,y,dir,style,design,t) {
    const count=style==='spent' ? 1 : style==='partial' ? 2 : 3;
    const length=4*count+3;
    const put=(u,v,c)=>dot(x+dir*u,y+v,c);
    const color=style==='relay' ? blue : amber;
    // Iron backplate, nail heads and diagonal brace.
    for(let j=-3;j<=5;j++) {
      put(0,j,iron); put(1,j,j===-2 || j===4 ? gills : iron);
    }
    for(let i=0;i<length;i++) {
      put(i,0,edge); put(i,1,iron);
      if(i<6) put(i,6-i,iron);
    }
    put(length-1,-1,iron);
    for(let i=0;i<count;i++) {
      const u=3+i*4, h=style==='spent' ? 2 : 3+(design+i*2)%5;
      const lit=wickLit(style,i,t);
      const flicker=Math.sin(t*1.09+i*4)+Math.sin(t*.54+i);
      if(lit) glow(x+dir*u,y-h-3,color,5+flicker*.6);
      for(let j=1;j<=h;j++) {
        put(u,-j,wax); put(u+1,-j,drip);
      }
      put(u-1,-1,drip); put(u+1,-h,cream); put(u,-h-1,iron);
      if(lit) {
        put(u,-h-2,core); put(u+1,-h-2,color);
        put(u,-h-3,color);
        if(flicker>-.5) put(u+Math.round(flicker*.55),-h-4,color);
      }
    }
  }
  return {fungus,candles};
}
