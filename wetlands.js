// The horizon and three ranks of cypresses belong to the whole region.
// No land or water drawn here is a collision surface.
export const shorelines={
  bayou:{horizon:16,far:[3,23,38,70,84,101,127,139],middle:[11,31,77,115],near:[[15,21],[88,24],[123,19]]},
  marsh:{horizon:21,far:[12,83,94,123],middle:[],near:[]},
  fen:{horizon:19,far:[3,9,39,66,103,108,138],middle:[22,81,121],near:[]},
  slough:{horizon:14,far:[2,17,35,67,85,96,125],middle:[11,26,76,115,130],near:[[5,23],[29,17],[81,22],[101,19],[132,24]]},
  bog:{horizon:17,far:[6,13,29,76,111,119,140],middle:[34,97,130],near:[[9,15],[106,16]]},
  mire:{horizon:20,far:[7,22,79,83,103,124],middle:[16,117],near:[]},
  quagmire:{horizon:18,far:[17,46,87,106,111,137],middle:[10,74,96,127],near:[[31,17],[135,20]]},
  morass:{horizon:13,far:[1,12,18,34,42,62,77,80,96,117,131],middle:[16,27,60,73,97,109,123],near:[[3,22],[22,18],[70,25],[93,21],[128,19]]}
};
const {round,sin,abs,cos}=Math;

function reeds({dot},x,y,h,t) {
  const bend=sin(t*.26+x*.12)*h*.12;
  for(let j=0;j<h;j++) {
    const dx=x+round(bend*(j/h)**2);
    dot(dx,y-j,j<h*.64 ? 1 : 3);
    if(j>h*.6 && j<h*.92) dot(dx+round((j-h*.6)*.55),y-j+1,2);
  }
  if(h>7) {
    dot(x+round(bend),y-h,6);
    dot(x+round(bend),y-h+1,5);
  }
}

export function wetlands(tools,geo,t) {
  const {dot,line,noise}=tools;
  function island(x,y,w,h,c) {
    for(let j=-w;j<=w;j++) {
      const r=round(h*(1-(j/w)**2)+noise(x+j,y)*.9);
      for(let k=0;k<=r;k++) dot(x+j,y-k,k===0 ? 1 : k===r ? c : c-1);
      if(noise(x+j,4)>.7) dot(x+j,y-r-1,c);
    }
  }
  switch(geo) {
    case 'marsh':
      for(let x=0;x<144;x++) {
        const rise=sin(x*.15)+sin(x*.32);
        reeds(tools,x,28,round(4+rise+noise(x,2)*5),t);
        if(rise>.5) reeds(tools,x,34,round(3+noise(x,1)*8),t);
      }
      break;
    case 'fen':
      for(const [x,y,w] of [[6,28,14],[51,30,13],[82,29,8],[26,35,15],[101,37,19],[132,31,12],[63,39,9]]) {
        island(x,y,w,3,5);
        for(let j=-3;j<=3;j++) reeds(tools,x+j,y-3,2+round(noise(x+j,y)*4),t);
      }
      break;
    case 'slough':
      for(let j=0;j<21;j++) {
        const center=50+round(sin(j*.35)*13);
        const width=6+j*1.3;
        for(let x=0;x<144;x++) {
          // One winding channel. Behind it a shallow pool stops short of
          // the treeline, so there is no second channel disappearing south.
          const channel=abs(tools.offsetFrom(x,center))-width;
          const pool=abs(tools.offsetFrom(x,116))+1.8*abs(j-11)-15+2*sin(x*.5);
          const bank=Math.min(channel,pool);
          if(bank>0) dot(x,27+j,bank<2 ? 5 : bank<5 ? 3 : noise(x,27+j)>.6 ? 2 : 1);
        }
      }
      for(const x of [98,104,107,128,130,135]) {
        for(let i=0;i<3;i++) reeds(tools,x+i,32+i,3+round(noise(x,i)*6),t);
      }
      break;
    case 'bog':
      for(let i=0;i<16;i++) {
        const y=29+i*7%13;
        const x=i*41+round(sin(t*.16+i)*2);
        island(x,y,5+i%9,1,4);
        line(x-3,y-2,3,6);
      }
      break;
    case 'mire':
      for(let x=0;x<144;x++) for(let y=27;y<48;y++) {
        const ridge=sin(x*.13+y*.8)+cos(x*.25-y*.5);
        if(ridge>-.55) dot(x,y,ridge<-.29 ? 5 : noise(x,y)>.8 ? 3 : 2);
      }
      for(let x=2;x<144;x+=17) for(let i=0;i<3;i++) reeds(tools,x+i*2,32+x%5,3+i*2,t);
      break;
    case 'quagmire':
      for(let i=0;i<34;i++) {
        const x=i*31, y=29+i*5%15+round(noise(x,5)*3);
        const w=3+i%5;
        line(x,y,w+2,1);
        line(x+1,y-1,w,4);
        line(x+2,y-2,w-1,5);
        dot(x+w+3,y+1,4);
      }
      break;
    case 'morass':
      for(let i=0;i<27;i++) {
        const x=i*19, y=29+i*7%12;
        island(x,y,3+i%5,2,3);
        for(let j=0;j<4;j++) reeds(tools,x+j,y-1,2+round(noise(x+j,2)*10),t);
      }
      break;
    // Bayou keeps the broad, open reflection from W6.1.
  }
}

function detail({line,dot},x,y,kind) {
  line(x-5,y,12,0);
  switch(kind) {
    case 0: // Broken limb
      for(let i=-6;i<=6;i++) dot(x+i,y-2-round(i*.25),3);
      line(x+4,y-5,3,5);
      dot(x+2,y-4,4);
      dot(x+1,y-5,4);
      break;
    case 1: // A little shelf of mushrooms
      for(const [dx,h] of [[-3,3],[1,5],[4,2]]) {
        for(let j=1;j<h;j++) dot(x+dx,y-j,5);
        line(x+dx-1,y-h,3,6);
        dot(x+dx,y-h-1,8);
      }
      break;
    case 2:
      line(x-4,y-1,8,2);
      line(x-3,y-2,6,3);
      line(x-2,y-3,3,5);
      dot(x+4,y-1,4);
      break;
    case 3: // Water lily
      line(x-4,y-1,9,3);
      line(x-2,y-2,4,6);
      for(const dx of [-2,0,2]) dot(x+dx,y-3,8);
      break;
    case 4:
      for(let i=0;i<6;i++) {
        dot(x-i,y-i,4);
        dot(x+i,y-i,3);
        if(i%2) { dot(x-i-1,y-i+1,6); dot(x+i+1,y-i+1,5); }
      }
      break;
  }
}

export function foreground(tools,terrain,cell,t) {
  const {dot,line,noise}=tools;
  const {phase,anchor,accent,height}=cell;
  for(let n=0;n<4;n++) {
    const x=n*36+phase+round(noise(phase,n)*10), y=46-round(noise(phase,n+4)*5);
    switch(terrain) {
      case 'boggy': {
        const bob=round(sin(t*.36+n));
        for(let j=-12;j<=12;j++) {
          const h=round(4*(1-(j/12)**2)+noise(x+j,1)+bob);
          for(let k=0;k<h;k++) dot(x+j,y-k,k===h-1 ? 5 : 2);
        }
        break;
      }
      case 'sodden':
        for(let j=0;j<3;j++) {
          const dx=x+j*4, dy=y-6+j*4;
          line(dx,dy,8,1);
          line(dx+1,dy-1,6,4);
          line(dx+2+round(sin(t*.43+j)),dy-1,3,7);
          line(dx+2,dy-2,4,2);
        }
        break;
      case 'peaty':
        for(let j=-14;j<14;j++) {
          const depth=round(noise(x+j,1)*2+2*sin(j*.3));
          for(let k=0;k<6;k++) dot(x+j,y-depth+k,k===0 ? 3 : noise(x+j,k)>.8 ? 2 : 0);
        }
        break;
      case 'brackish':
        for(let j=-10;j<10;j++) {
          if(noise(x+j,8)<.18) continue;
          const dy=y+round(sin(j*.42)*1.6+noise(x+j,3)*2);
          dot(x+j,dy,6);
          if(noise(x+j,3)<.55) dot(x+j,dy-1,7);
          if(j%4===0) dot(x+j,dy-2,8);
        }
        break;
      case 'mossy':
      case 'sunken':
        for(let i=0;i<3;i++) {
          const dx=x+i*6, h=3+round(noise(dx,4)*7);
          for(let j=0;j<h;j++) {
            const w=j<2 ? 3 : 1;
            line(dx-w,y-j,2*w+1,0);
            dot(dx+1,y-j,2);
          }
          line(dx-1,y-h,3,4);
          if(terrain==='mossy') {
            line(dx-2,y-h-1,5,5);
            line(dx-2,y-h,5,4);
            for(let j=0;j<3;j++) dot(dx-2,y-h+j,3);
          } else {
            line(dx-4,y-2,8,3);
            line(dx-2,y-1,4,5);
          }
        }
        break;
      case 'tangled':
        for(let j=-5;j<34;j++) for(const dir of [-1,1]) {
          const dx=x+j;
          const dy=y+round(2*sin(dx*.35+dir)+dir*3*cos(dx*.14)+sin(j*.62));
          dot(dx,dy-1,dir===1 ? 4 : 2);
          dot(dx,dy,0);
          dot(dx,dy+1,1);
          if(j%8===0) for(let k=0;k<6;k++) {
            dot(dx+k,dy+k,1);
            dot(dx+k,dy+k+1,0);
          }
        }
        break;
      case 'overgrown':
        for(let j=0;j<14;j++) reeds(tools,x+j,47,12+round(noise(x+j,4)*14),t);
        break;
      case 'humid': {
        const age=(t+n*17+phase)%39;
        const dy=age<9 ? 5+age*3 : 30;
        if(age<9) { dot(x,dy,7); dot(x,dy-1,5); }
        else if(age<14) { dot(x-age+9,dy,5); dot(x+age-9,dy,5); }
        break;
      }
    }
  }
  // Two small accents per cylinder keep a recognizable detail in every view.
  detail(tools,anchor,46-height,accent);
  detail(tools,anchor+72,43+height,(accent+2)%5);
}
