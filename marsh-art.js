// Landmark close-ups have their own horizon. The address supplies light and
// ground cover, while the same snag or willow follows the site into its depths.
const {round,floor,sin,cos,abs,hypot,PI}=Math;
const pitch=[6,8,12], ash=[34,29,32], peat=[73,54,38], crust=[131,102,60];
const sulfur=[[40,64,34],[74,119,37],[139,190,45],[201,243,86],[250,255,176]];
const midnight=[6,10,22], pool=[13,28,40], jade=[27,76,82];
const fire=[[56,209,191],[96,188,255],[143,236,192],[140,184,255],[73,244,220],[188,173,255]];
const ice=[230,255,250];

export function createMarshArt({dot,bar,disc,strand,noise,dither}) {
  function backdrop(site,region,t,fen) {
    const {level,detail,design}=site;
    const p=region.light.palette;
    const horizon=fen ? 25 : 23;
    const base=fen ? midnight : ash;
    const haze=fen ? jade : sulfur[0];
    for(let x=0;x<96;x++) {
      const trees=horizon-6+round(2*sin(x*.23+design)+3*noise(x,detail));
      for(let y=0;y<48;y++) {
        let color;
        if(y<horizon) {
          color=dither(x,y,y/22,p[1],p[5]);
          if(y>=trees) color=p[2];
          if(level) color=dither(x,y,.22*level,color,y>14 ? haze : base);
          if(level>=2 && y<4+level*2+round(sin(x*.25)*2)) color=base;
        } else {
          color=fen ? midnight : peat;
          if(fen && sin(x*.25+y*1.64+t*.25*region.light.flow)>.47) color=pool;
          if(!fen && noise(x,y)>.71) color=ash;
        }
        dot(x,y,color);
      }
    }
    // Wisps of low fog break up the far bank.
    for(let i=0;i<14;i++) {
      const x=5+(i*23+floor(t*.42*region.light.flow))%82;
      bar(x,horizon-4+i%5,3+i%8,i%3 ? haze : p[3]);
    }
  }

  function snag({side,design,detail},fen,t) {
    const root=48+side*(21+detail%6);
    const dark=fen ? midnight : pitch;
    const edge=fen ? jade : peat;
    const height=18+design%3*3;
    const trunk=j=>root+side*round(2*sin(j*.31)+j*.23);
    for(let j=0;j<height;j++) {
      const x=trunk(j),y=29-j;
      const w=j<4 ? 6-j : j<13 ? 3 : 2;
      bar(x-w,y,2*w+1,dark);
      dot(x-side*w,y,edge);
      if(j%6<3) dot(x,y,edge);
    }
    for(let i=0;i<2+design%3;i++) {
      const direction=i%2 ? side : -side;
      const start=8+i*3;
      const len=8+((detail+i*3)%7);
      for(let j=0;j<len;j++) {
        const x=trunk(start)+direction*j;
        const y=29-start-round(j*.49+sin(j*.5+i));
        bar(x,y,2,dark);
        if(j<6) bar(x,y+1,2,dark);
        if(j===5) for(let k=0;k<4;k++) dot(x,y-k,dark);
        if(fen && j%3===1) strand(x,y+1,3+(j+i)%6,edge,t);
        if(!fen && j===len-1) dot(x,y,crust);
      }
    }
    if(fen) {
      for(let i=-2;i<=2;i++) {
        const x=trunk(height-1)+i*5, y=6+round(noise(i,detail)*3);
        disc(x,y,5,dark);
        strand(x,y+4,4+round(noise(i,design)*9),edge,t);
      }
    }
  }

  function reeds(site,region,t,fen) {
    for(const side of [-1,1]) for(let i=0;i<10+site.level;i++) {
      const x=48+side*(38-i*2);
      const h=round(4+noise(x,site.detail)*14)-floor(i*.5);
      const y=42-i%4, bend=sin(x+t*.2*region.light.flow);
      for(let j=0;j<h;j++) {
        const dx=x+round((bend-side)*j*.17);
        dot(dx,y-j,fen ? midnight : pitch);
        if(j===h-1) bar(dx,y-j,2,fen ? jade : crust);
        if(j===5) bar(dx-1,y-j,3,fen ? pool : ash);
      }
    }
  }

  function basin(cx,cy,w,h,deep) {
    for(let j=-h;j<=h;j++) {
      const span=round(w*Math.sqrt(1-(j/h)**2)+sin(j*1.65+cx));
      const x=cx-span,y=cy+j;
      bar(x-2,y,2*span+5,j<0 ? crust : ash);
      bar(x,y,2*span+1,pitch);
      if(deep && j%2) {
        bar(x,y,2,sulfur[1]);
        bar(cx+span-2,y,2,sulfur[2]);
      }
    }
  }

  function vent(x,y,size,phase) {
    for(let j=0;j<size;j++) {
      const strength=1-j/size;
      const cx=x+round(sin(j*.48-phase*.32)*2+sin(j*.19+phase*.16)*2);
      for(let dx=-4;dx<=4;dx++) {
        const a=strength*(1-abs(dx)*.19);
        if(a>.13) dot(cx+dx,y-j,dither(cx+dx,y-j,a,sulfur[0],sulfur[2]));
      }
    }
    const age=phase%17;
    if(age<6) {
      const r=1+floor(age*.5);
      disc(x,y,r,sulfur[3]);
      disc(x,y+1,r-1,sulfur[0]);
      dot(x-1,y-r+1,sulfur[4]);
    } else if(age<12) {
      const d=age-5;
      for(const side of [-1,1]) {
        dot(x+side*d,y-round(4*sin(d*PI/6)),sulfur[3]);
        bar(x+side*(d+1),y+2,2,sulfur[1]);
      }
    }
  }

  function mire(site,region,t) {
    const {level,side,design,detail}=site;
    backdrop(site,region,t,false);
    snag(site,false,t);
    const center=48+side*(3+detail%5);
    if(level===0) {
      basin(29,33,17,6,false);
      basin(66,31,15,5,false);
      vent(30,33,13+design,t+detail);
      vent(64,31,16-design,t+8);
    } else if(level===1) {
      // Thin illuminated lips of peat weave between two broad basins.
      for(let j=0;j<22;j++) {
        const x=center+round(7*sin(j*.38+design)), y=23+j;
        const w=1+floor(j*.21);
        bar(5,y,86,pitch);
        bar(x-w-1,y,w*2+3,crust);
        bar(x-w,y,w*2+1,peat);
        if(j%3===0) bar(x+w+1,y,3,sulfur[2]);
      }
      for(let i=0;i<3;i++) vent(i===1 ? center+18 : center-14-i*5,29+i*5,14+i*3,t+i*6+detail);
    } else {
      basin(48,33,38,10,true);
      // Luminous cracks spread through the crust around the central vent.
      for(let i=0;i<9;i++) for(let j=0;j<17;j++) {
        const a=i*2*PI/9+detail*.3;
        const x=center+round(cos(a)*(6+j*1.5)+sin(j*.88+i));
        const y=34+round(sin(a)*(2+j*.42));
        bar(x,y,2,sulfur[1+round(.5+.5*sin(t*.33+j*.37))]);
      }
      vent(center-17,31,15,t+5);
      vent(center+16,30,17,t+12);
      vent(center,35,27,t+detail);
    }
    reeds(site,region,t,false);
  }

  function wisp(x,y,r,t,color) {
    // Paint the same rising light twice, compressing and breaking its
    // reflection at the waterline. The reflection tracks the moving flame.
    for(let j=-r*3;j<=r*3;j++) for(let i=-r*3;i<=r*3;i++) {
      const d=hypot(i,j);
      if(d>r*3) continue;
      const xx=x+i, yy=y+j;
      const c=d<r*.62 ? ice : d<r ? color : dither(xx,yy,1-d/(r*3),pool,color);
      if(yy<25) dot(xx,yy,c);
      const row=26+round((25-yy)*.76);
      if(row>26 && row%3!==0) {
        const drift=round(sin(row*1.65+t*.5+x)*1.5);
        dot(xx+drift,row,d<r ? color : jade);
      }
    }
    for(let i=0;i<r*2;i++) {
      const dx=round(sin(t*.4+i*.68+x)*i*.26);
      dot(x+dx,y-r-i,i<r ? ice : color);
    }
  }

  function fen(site,region,t) {
    const {level,design,detail,side}=site;
    const color=fire[design];
    backdrop(site,region,t,true);
    snag(site,true,t*region.light.flow);
    const axis=48-side*6;
    if(level===1 || level===2) {
      const count=level===1 ? 6 : 3;
      for(let i=0;i<count;i++) {
        const x=axis+round(sin(i*1.23+detail)*6), y=27+i*3;
        const w=2+i;
        bar(x-w,y,w*2,jade);
        bar(x-w+1,y-1,w*2-2,region.light.palette[4]);
        bar(x-w,y+1,w*2,midnight);
      }
    }
    if(level===2) {
      for(let i=0;i<4;i++) {
        const r=(i*5+floor(t*.65))%20;
        for(const dir of [-1,1]) bar(axis+dir*r,38+round(r*.2),3,jade);
      }
    }
    if(level===3) {
      // A loose crown of distant lights surrounds the last large flame.
      for(let i=0;i<9;i++) {
        const a=i*PI/8;
        const x=axis+round(26*cos(a)), y=22-round(14*sin(a))+round(sin(i+t*.25));
        wisp(x,y,1,t,color);
      }
      wisp(axis+round(sin(t*.2)*2),17+round(sin(t*.35)),3,t,color);
    } else {
      const count=[3,4,2][level];
      for(let i=0;i<count;i++) {
        const span=level===2 ? 11+round(6*cos(t*.17)) : level===1 ? 13 : 17;
        const x=axis+round((i-(count-1)*.5)*span+sin(t*.24+i+design)*3);
        const y=15+round(3*sin(t*.34+i*1.9+detail)+i%2*2);
        wisp(x,y,level===1 && i%2 ? 1 : 2,t,color);
      }
    }
    reeds(site,region,t,true);
  }

  return {blight_mire:mire,wisp_fen:fen};
}
