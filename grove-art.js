import { copseLights, shelfCount } from './portrait-details.js';
import { candleStyle } from './shelves.js';
// The same tree lean, bark markings and arrangement of lights follow a site.
const {sin,cos,abs,round,floor,hypot,PI}=Math;
const ink=[8,12,21], shade=[22,25,32], bark=[53,35,32], ridge=[94,58,38];
const silver=[[23,24,51],[52,53,86],[97,105,139],[163,184,196],[220,239,228]];
const frost=[249,255,246], dew=[173,247,234];
const glows=[[94,217,192],[119,188,255],[199,152,255],[255,197,131],[174,238,149],[255,167,213]];

export function createGroveArt({dot,bar,disc,dither,noise,fungus,candles}) {
  function clearing({level,side,detail},region,t,magic) {
    const p=region.light.palette;
    for(let x=0;x<96;x++) {
      const ground=31+round(1.5*sin(x*.26+detail));
      for(let y=0;y<48;y++) {
        const dx=abs(x-48+side*(y-25)*.56);
        const beam=dx<7-level+sin(t*.09)*1.4;
        const light=magic ? y/120+(beam ? .09 : 0) : (y+4)/41-level*.14+(beam ? .27 : 0);
        let c=dither(x,y,light,magic?silver[0]:p[1],p[magic?4:6]);
        if(y>=ground) {
          c=dither(x,y,(y-ground)/12,p[2],ink);
          if(noise(x,y)>.82) c=p[3];
          if(dx<4+(y-ground)*.6 && noise(x,y)>.48) c=magic?silver[3]:p[4];
        }
        dot(x,y,c);
      }
    }
    // Distant columns fade into the light shaft.
    for(let i=0;i<12;i++) {
      const x=i*8+floor(noise(detail,i)*6);
      if(abs(x-48)<7) continue;
      for(let y=0;y<32;y++) {
        const dx=x+round(sin(i+detail)*(y-30)*.14);
        bar(dx,y,2+i%3,p[2]);
        dot(dx+(x<48 ? 2+i%3 : -1),y,p[magic?3:4]);
      }
    }
  }

  function fern(x,y,dir,h,t,c,tip) {
    for(let i=0;i<h;i++) {
      const dx=x+dir*round(i*i/h*.72+sin(t*.23+x)*i*.16);
      dot(dx,y-i,c);
      if(i%2) {
        const w=i<h-2?2:1;
        bar(dx-w,y-i-1,w,tip); bar(dx+1,y-i-1,w,c);
      }
    }
  }

  function growth(site,region,t) {
    const {design,level,detail,side}=site, p=region.light.palette;
    clearing(site,region,t,false);
    for(const d of [-1,1]) {
      const base=48+d*(26-level*2+(d===side?design%3:0));
      const width=8+level+(d===side?3:0);
      for(let y=0;y<39;y++) {
        const x=base+round(sin(y*.16+detail)*1.3+d*(y-30)*.1);
        const w=width+round(Math.max(0,y-28)*.7+Math.max(0,13-y)*.83);
        for(let i=-w;i<=w;i++) {
          const k=i+round(1.6*sin(y*.18+i*.34+detail));
          const groove=noise(k+45,design);
          let c=groove<.27 ? shade : groove<.71 ? bark : ridge;
          const edge=w+i*d;
          if(edge<2) c=p[4];
          if(edge<4+3*sin(y*.35+design) && noise(x+i,y)>.35) c=p[3];
          if((y+floor(groove*17)+detail)%19<2 && edge>3) c=shade;
          dot(x+i,y,c);
        }
      }
      for(let root=0;root<3;root++) {
        const length=15+root*5;
        for(let i=0;i<length;i++) {
          const x=base-d*i,y=32+root*4+round(i*.23-(3+level)*sin(i*PI/length));
          bar(x-1,y+1,3,ink); dot(x,y,bark); dot(x,y-1,i%5?p[3]:ridge);
        }
      }
    }
    if(level===1) {
      // A slack web glints in sequence as the opening above shifts.
      for(let i=0;i<=26;i++) {
        const x=48+side*(i-13), y=9+round(6*sin(i*PI/26));
        dot(x,y+1,shade);
        dot(x,y,sin(i*.36-t*.31)>.3?frost: silver[3]);
        if(i<16) dot(x,y+round(5*sin(i*PI/16)),dew);
      }
    }
    if(level===2) {
      // A broken mossy bole lies across the foot of the columns.
      const end=48+side*6;
      for(let i=0;i<32;i++) {
        const x=end-side*i,y=36-floor(i*.13);
        for(let j=-5;j<=5;j++) dot(x,y+j,j< -2 ? p[noise(i,j+6)>.5?4:3] : j%3 ? bark : ridge);
      }
      disc(end,36,6,shade); disc(end,36,5,ridge); disc(end,36,4,ink);
      for(let i=0;i<5;i++) fern(end-side*(8+i*4),31-i,side,5+i%3,t,p[4],p[5]);
    }
    // The brackets face the clearing. Leave the opposite pillar wild.
    const style=candleStyle(detail);
    const mount=d=>48+d*(26-level*2+(d===side ? design%3 : 0)-6);
    const tree=style==='wild' ? side : -side;
    for(let i=0;i<shelfCount(site);i++) {
      const y=13+detail%3+i*7;
      fungus(mount(tree)+tree*(i%2)*3,y,-tree,7+(detail+i*3)%5);
    }
    if(style!=='wild') candles(mount(side)+side*5,22+design%4,-side,style,design,t);
    for(let i=0;i<7;i++) {
      const age=(i*13+floor(t*.55))%26;
      if(sin(t*.35+i)>0) dot(48+round(9*sin(i*5+t*.12)),6+age,p[7]);
    }
  }

  function copse(site,region,t) {
    const {level,design,side,detail}=site, glow=glows[design];
    clearing(site,region,t,true);
    for(const d of [-1,1]) for(let n=0;n<3;n++) {
      const base=48+d*(19+10*n+design%3), height=34+n*3;
      for(let y=height;y>=0;y--) {
        const bend=(height-y)/height;
        const x=base-d*round((4+level*6)*bend**3+sin(y*.16+detail+n)*2);
        const w=2+(n===2?1:0)+(y>height-4?1:0);
        bar(x-w,y,2*w+1,silver[2]);
        bar(x-w+1,y,2*w-1,silver[3]); dot(x-d*w,y,silver[4]);
        const notch=noise(y+detail,n+design);
        if(notch>.78) bar(x+(notch>.91?-w:0),y,w+1,silver[0]);
        if(y<18 && y>7 && n<2) {
          const length=18-y;
          bar(x-d*length,y,2,silver[3]);
        }
      }
    }
    // A pair of silver boughs meet overhead as the canopy closes.
    if(level) for(let i=-21;i<=21;i++) {
      const x=48+i,y=6+round(i*i*.026);
      dot(x,y,silver[4]); dot(x,y+1,silver[2]);
      if(i%4===0) bar(x-1,y-1,3,glow);
    }
    for(const d of [-1,1]) for(let i=0;i<6;i++)
      fern(48+d*(12+i*4),41-i%3,-d,6+(i+detail)%6,t,silver[2],dew);
    // Wandering lights settle into a site-specific constellation.
    const count=copseLights(site);
    for(let i=0;i<count;i++) {
      const angle=i*PI*2/count+side*.4;
      const x=48+round(cos(angle)*(14-level*2)+(2-level)*sin(t*.17+i));
      const y=22+round(sin(angle)*7+(2-level)*cos(t*.21+i*3));
      const bright=sin(t*.34+i*1.7)>.25;
      disc(x,y,bright?2:1,silver[1]);
      if(bright) { bar(x-1,y,3,glow); dot(x,y-1,glow); dot(x,y+1,glow); }
      dot(x,y,frost);
    }
    if(level===2) {
      const r=4+round(sin(t*.32));
      for(let j=-r;j<=r;j++) {
        const w=abs(j)<=1 ? 2-abs(j) : 0;
        bar(48-w,22+j,2*w+1,glow);
      }
      bar(45,22,7,glow); disc(48,22,1,frost);
    }
  }
  return {old_growth:growth,enchanted_copse:copse};
}
