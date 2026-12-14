import { portraitSign } from './phenomena.js';
import { cypressBend, shelfCount } from './portrait-details.js';
import { createShelves } from './shelves.js';
import { createGroveArt } from './grove-art.js';
import { createFieldArt } from './field-art.js';
import { createMarshArt } from './marsh-art.js';
// Landmark portraits share the regional palette, but keep local materials
// and silhouettes. All coordinates are in the 96 × 48 art window.
const {sin,cos,round,abs,floor,hypot}=Math;
const wood=[[19,14,22],[39,25,25],[67,39,27],[98,55,32],[137,82,44],[184,122,68],[228,167,91]];
const lamp=[255,222,125], flame=[255,248,196];
const cloth=[[235,206,150],[178,202,183],[228,150,108],[181,163,211],[206,210,123],[223,172,163]];

export function createPortraitRenderer(setPx,dither,noise,border,glow) {
  function dot(x,y,c) {
    if(x>=0 && x<96 && y>=0 && y<48) setPx(x,y,border(x,y,c));
  }
  const {fungus,candles}=createShelves(dot,glow);
  function bar(x,y,w,c) {
    for(let j=0;j<w;j++) dot(x+j,y,c);
  }
  function disc(x,y,r,c) {
    for(let i=-r;i<=r;i++) {
      const w=floor(Math.sqrt(r*r-i*i));
      bar(x-w,y+i,2*w+1,c);
    }
  }
  function strand(x,y,h,c,t) {
    for(let j=0;j<h;j++) {
      const dx=x+round(sin(x+t*.25+j*.36)*j*.13);
      dot(dx,y+j,c);
      if(j%3===1) dot(dx+1,y+j,c);
    }
  }
  function outside({biome,light},t) {
    const p=light.palette;
    for(let x=0;x<96;x++) {
      const ridge=27+round(2*sin(x*.16)+noise(x,3)*2);
      for(let y=0;y<48;y++) {
        let c=dither(x,y,y/30,p[3],p[7]);
        if(biome==='plains' && y<ridge) c=dither(x,y,y/28,light.sky[0],light.sky[3]);
        if(y>=ridge) c=y<33 ? p[3] : p[1];
        if(y>34 && noise(x,y)>.68) c=p[2];
        if(biome==='swamp' && y>33) c=sin(x*.22+y*1.8+t*.33)>.62 ? p[4] : p[1];
        dot(x,y,c);
      }
    }
    if(biome==='plains') {
      for(const x of [12,31,69]) bar(x+round(6*sin(t*.12+x)),10+x%6,13,p[7]);
    } else {
      for(const x of [9,18,30,40,63,78,87]) {
        for(let y=0;y<33;y++) {
          const dx=x+round(sin(y*.14+x)*2);
          bar(dx,y,biome==='forest' ? 5 : 3,p[2]);
          if(y<12) bar(dx-5,y,13,p[2]);
        }
        disc(x,8,7+x%4,p[1]);
        if(biome==='swamp') strand(x+5,10,8+x%7,p[2],t);
      }
    }
  }
  function merchant({design,side,detail},region,t) {
    const p=region.light.palette;
    const breeze=t*region.light.flow;
    const trim=cloth[design], shaft=wood[3];
    const roof=design===4 ? 14 : 11;
    for(let x=22;x<=64;x++) {
      const arch=roof+round(((x-43)/21)**2*7);
      const hem=25+round(sin((x-22)*.61+breeze*.36));
      for(let y=arch;y<=hem;y++) {
        let c=dither(x,y,(x-21)/40,wood[4],trim);
        if(y===arch || (x-24)%10===0) c=wood[2];
        else if(y===arch+1) c=lamp;
        else if(y>=hem-2) c=y===hem ? wood[2] : trim;
        dot(x,y,c);
      }
      for(let y=hem+1;y<=33;y++) dot(x,y,y===28 || y===32 ? wood[4] : wood[1]);
    }
    // Stitched panel, lashings and one of six dyed trade pennants.
    for(let j=0;j<9;j++) {
      bar(39,14+j,9,wood[2]);
      const half=4-abs(4-j);
      bar(43-half,14+j,half*2+1,trim);
    }
    // The seam badge remains readable even when two canvas dyes look similar.
    if(design===0) disc(43,18,1,wood[3]);
    if(design===1) bar(40,18,7,wood[3]);
    if(design===2) for(let i=0;i<5;i++) bar(41+i,16+i,2,wood[3]);
    if(design===3) { disc(43,18,2,wood[3]); dot(43,18,lamp); }
    if(design===4) for(let i=-2;i<=2;i++) bar(43-abs(i),18+i,2*abs(i)+1,wood[3]);
    if(design===5) for(const d of [-1,1]) bar(41,18+d,5,wood[3]);
    const pole=43+side*13;
    for(let y=6;y<=16;y++) dot(pole,y,wood[1]);
    for(let i=0;i<10;i++) {
      const y=7+round(sin(i*.53+breeze*.57)*i*.12);
      for(let k=0;k<5-floor(i*.45);k++) dot(pole+side*i,y+k,trim);
    }
    for(const wx of [31,55]) {
      disc(wx,35,6,wood[0]);
      disc(wx,35,5,wood[5]);
      disc(wx,35,4,wood[1]);
      for(let j=-4;j<=4;j++) {
        dot(wx+j,35,wood[4]); dot(wx,35+j,wood[4]);
        if(abs(j)<4) { dot(wx+j,35+j,wood[3]); dot(wx-j,35+j,wood[3]); }
      }
      disc(wx,35,1,lamp);
      if(region.biome==='swamp') bar(wx-4,40,9,p[2]);
    }
    const load=side<0 ? 14 : 16;
    for(let i=0;i<=design%3;i++) {
      const y=34-i*5;
      for(let j=0;j<6;j++) bar(load,y+j,9,j===0 ? wood[5] : wood[2]);
      for(let j=0;j<6;j++) dot(load+1+j,y+j,wood[4]);
    }
    for(let i=0;i<3;i++) dot(39+(detail+i*3)%10,29,wood[6]);
    if(region.biome==='forest') for(let i=0;i<9;i++) {
      const x=27+(detail+i*7)%31;
      bar(x,roof+round(((x-43)/21)**2*7),2,i%2 ? p[4] : p[6]);
    }
    if(region.biome==='swamp') for(const x of [22,24,59,62]) strand(x,23,4+(x+detail)%5,p[3],breeze);
    const lx=69+round(sin(t*.4));
    for(let y=15;y<=34;y++) dot(65,y,shaft);
    bar(64,15,8,wood[4]);
    for(let y=16;y<21;y++) dot(lx,y,wood[1]);
    for(let y=16;y<=31;y++) for(let x=lx-7;x<=lx+7;x++) {
      if(noise(x,y)<(.8-hypot(x-lx,y-23)*.11)*.65) dot(x,y,wood[6]);
    }
    for(let j=-3;j<=3;j++) {
      bar(lx-3,23+j,7,wood[1]);
      if(abs(j)<3) bar(lx-2,23+j,5,lamp);
    }
    bar(lx-1,22,3,flame); bar(lx-1,23,3,flame);
    bar(61,34,15,wood[2]);
  }

  function cypress({design,side,detail,level},region,t,tree) {
    const p=region.light.palette;
    const bend=cypressBend({design,side});
    const girth=[15,13,19,17,13,16][design];
    const time=t*region.light.flow;
    const axis=y=>48+round(bend*Math.max(0,1-y/34)**2+sin(y*.21+detail*.5)*1.6);
    function bark(x,y) {
      const ridge=abs(x+96+round(sin(y*.24+x*.08)*2))%7;
      return wood[ridge===0 ? 1 : ridge===1 ? 4 : ridge<4 ? 3 : 2];
    }
    if(level===0) {
      for(let y=0;y<=40;y++) {
        const c=axis(y), w=girth+round(Math.max(0,y-25)*.95+sin(y*.34));
        for(let x=c-w;x<=c+w;x++) {
          const dx=abs(x-c);
          const mouth=5+design%3+round((y-32)*.19);
          let color=bark(x-c,y);
          if(dx>w-2) color=wood[1];
          if(y>=23+round(dx*dx*.18) && dx<=mouth) color=wood[0];
          if(y>25 && dx<=mouth-2 && y<37) color=[7,6,12];
          dot(x,y,color);
        }
        if(y<18) for(const d of [-1,1]) {
          if(noise(y,d)>.36) strand(c+d*w,y,4+round(noise(y,detail)*7),p[3],time);
        }
      }
      // A broken limb on the opposite side balances the lean.
      for(let i=0;i<17;i++) {
        const x=axis(15)-side*(girth-2+i), y=19-round(i*.72+sin(i*.3)*2);
        for(let j=0;j<7-i*.25;j++) dot(x,y+j,j===0 ? wood[5] : wood[2]);
        if(i===11) strand(x,y+3,8,p[3],time);
      }
      for(let d of [-1,1]) for(let j=0;j<28;j++) {
        const x=48+d*(7+j), y=36+round(4*sin(j*.21+detail)+j*.15);
        bar(x,y,2,wood[4]); bar(x,y+1,2,wood[1]);
      }
    } else {
      // Follow the same bend up a ribbed shaft. Pools give way to shelves
      // and, finally, a bright opening in the crown.
      const gapAt=y=>level===1 ? 6+y*.28 : level===2 ? 12+sin(y*.29)*4 : 24-y*.4;
      for(let y=0;y<48;y++) {
        const c=axis(y), gap=gapAt(y);
        for(let x=0;x<96;x++) {
          const d=abs(x-c);
          let color=bark(x-c,y);
          if(d<gap) {
            const light=level===3 ? 7-y*.14 : level===2 ? 4-y*.08 : 2-y*.05;
            color=p[Math.max(0,round(light+sin(x*.55)*.6))];
            if(level===3 && y<12 && noise(x,y)>.55) color=p[5];
          } else if(d<gap+2) color=wood[1];
          else if(d>gap+14) {
            const rib=round(2*sin(y*.25+x*.1))+d;
            color=wood[rib%9<2 ? 0 : rib%9===2 ? 2 : 1];
          }
          if(level===1 && tree?.drained && y>=35 && y<43) {
            color=noise(x,y)>.72 ? wood[3] : wood[1];
            if(y===35) color=wood[4];
          }
          if(level===1 && y>=(tree?.drained?43:35)) color=p[sin(x*.25+y*2+time*.2)>.6 ? 4 : 1];
          dot(x,y,color);
        }
      }
      for(let i=0;i<9;i++) {
        const x=11+round(noise(i,detail)*73);
        if(abs(x-axis(6))>11) strand(x,4,6+round(noise(x,3)*15),p[2],time*.3);
      }
      const count=level===2 ? 6 : 3;
      for(let j=0;j<count;j++) {
        const y=(level===1 ? 29 : 36)-j*(level===2 ? 5 : 10);
        const d=j%2 ? side : -side;
        const x=axis(y)+d*(round(gapAt(y))+3);
        fungus(x,y,-d,(level===2 ? 11 : 7)+(j+detail)%4);
      }
      if(level===1 && tree?.drained) {
        // Five wet treads widening out of the dark. Leave a ribbon of water.
        for(let i=0;i<5;i++) {
          const y=28+i*3,w=5+2*i,x=axis(y)-w;
          bar(x-1,y,2*w+2,wood[0]);
          bar(x,y,2*w,wood[5]);
          bar(x,y+1,2*w,wood[3]);
          bar(x,y+2,2*w,wood[1]);
          bar(x+2+i,y,3,p[6]);
        }
      }
      if(level<3 && tree?.ladder) {
        const x=side===1?22:65;
        for(let y=4;y<44;y++) {
          for(const dx of [0,9]) {
            bar(x+dx-1,y,3,wood[1]);
            dot(x+dx,y,wood[5]);
          }
          if(y%5===2) {
            bar(x,y+1,10,wood[2]);
            bar(x,y,10,wood[6]);
            for(const dx of [0,9]) dot(x+dx,y,wood[3]);
          }
        }
      }
      if(level===3) for(let i=0;i<12;i++) {
        const x=axis(5)-18+i*3;
        strand(x,4,3+round(noise(x,detail)*10),p[3],time);
      }
    }
    if(!level) for(let i=0;i<shelfCount({design});i++) {
      const y=13+i*7+detail%3;
      fungus(axis(y)+side*(girth-4),y,side,7+(detail+i*3)%5);
    }
  }

  // Keep the center clear. On higher tiers move the local texture back
  // toward the frame, where it reads as a trace of the outside terrain.
  function dress({biome,terrain,light},{level,detail,design},t,siteType) {
    const p=light.palette, wind=t*light.flow;
    const wet=biome==='swamp';
    const reach=level ? 10-level*2 : 17;
    for(const dir of [-1,1]) {
      for(let j=0;j<reach;j++) {
        const x=dir===1 ? 9+j : 86-j;
        const n=noise(x,detail);
        const h=round(3+n*7);
        const y=41-round(n*2);
        const dx=round(sin(wind*.35+x*.35));
        if(biome==='forest') {
          if(j%4===0) strand(x,4,terrain==='canopied' ? h*2 : h,p[2],wind);
          bar(x,8+round(n*2),2,p[3]);
        }
        switch(terrain) {
          case 'rolling': case 'grassy': case 'dry': case 'tufted':
          case 'overgrown': case 'brambly': {
            if(terrain==='tufted' && j%8<4) break;
            const len=terrain==='overgrown' ? h+8 : terrain==='grassy' ? h+3 : terrain==='rolling' ? h-2 : h;
            for(let k=0;k<len;k++) {
              const u=x+round(dx*k*.21);
              dot(u,42-k,terrain==='dry' ? p[5] : p[k>len-3 ? 4 : 2]);
              if(terrain==='brambly' && k%3===1) dot(u+1,41-k,p[6]);
            }
            if(j%3===1) dot(x+round(dx*len*.21),42-len,p[6]);
            break;
          }
          case 'rutted': case 'parched':
            dot(x,38+round(terrain==='rutted' ? j*.2 : n*3),p[0]);
            dot(x,41+round(j*.13),p[5]);
            break;
          case 'arid': case 'mossy': case 'sunken':
            if(j%6===1) {
              const size=terrain==='arid' ? 3 : h;
              for(let k=0;k<size;k++) bar(x,y-k,4,k===size-1 ? p[4] : wood[1]);
              if(terrain==='mossy') {
                bar(x-1,y-size,6,p[5]); strand(x,y-size,4,p[3],wind);
              }
              if(terrain==='sunken') bar(x-2,y-2,9,p[5]);
            }
            break;
          case 'tangled': case 'gnarled':
            for(const d of [-1,1]) {
              const row=round(36+4*sin(j*.34+d)+sin(x*.7));
              bar(x,row,2,p[4]); bar(x,row+1,2,wood[1]);
            }
            if(terrain==='tangled' && j%4===1) strand(x,4,h+9,p[2],wind);
            break;
          case 'damp': case 'humid':
            if(j%5===0) {
              strand(x,5,h,p[3],wind);
              const age=(wind+j*3)%25;
              dot(x,round(5+h+Math.max(0,age-15)*2),p[8]);
            }
            break;
          case 'sprawling': case 'boggy': case 'peaty': case 'loamy':
            for(let k=0;k<(terrain==='sprawling' ? 3+j*.28 : h*.63);k++)
              dot(x,43-k+(terrain==='boggy' ? round(sin(wind*.3)) : 0),p[terrain==='peaty' ? 0 : k%3+1]);
            break;
          case 'leaf-strewn': case 'dusty': case 'brackish': case 'sodden':
            bar(x,terrain==='dusty' ? 35+round(sin(wind*.4+j*.3)*2) : y,2,
              p[terrain==='brackish' ? 7 : terrain==='sodden' ? 4 : 3+j%4]);
            if(terrain==='leaf-strewn') dot(x+1,y-1,p[5]);
            break;
        }
      }
    }
    // Keep the tree itself involved, even when most of the ground is hidden.
    if(wet && level===0 && siteType==='great_cypress') for(let i=0;i<10;i++) {
      const x=31+i*4;
      if(terrain==='mossy' || terrain==='overgrown') strand(x,10+i%4,5+i%6,p[3],wind);
      if(terrain==='tangled') strand(x,3,8+i%4*3,p[2],wind);
      if(terrain==='sunken' || terrain==='sodden') bar(x,38+i%3,4,p[4]);
    }

    if(level && siteType==='great_cypress') {
      // Catch the light where the canopy opens, sheltered from the weather.
      for(let i=0;i<level*3;i++) {
        const x=36+i*11%25+round(2*sin(t*.17+i));
        const y=34-(i*7+floor(t*.42))%26;
        if(sin(t*.26+i)>.1) dot(x,y,p[6]);
      }
    }
    const effect=light.effect, drops=effect==='rain';
    const count=level ? (drops ? 2 : 3) : drops ? 22 : effect==='silence' ? 2 : 10;
    for(let i=0;i<count;i++) {
      const age=t+i*17+design;
      let x=10+(i*31+detail*3)%74, y=6+age%34;
      if(drops) {
        if(level) {
          if(age%27>10) continue;
          x=43+i*12;
          y=9+3*(age%27);
        } else y=5+age*4%37;
        dot(x,y,p[7]); dot(x,y-1,p[5]);
        if(!level) dot(x+1,y-2,p[4]);
        continue;
      }
      if(level && age%12>7) continue;
      if(biome==='plains') {
        x=8+(i*27+round(wind*1.65))%80;
        y=11+i*7%28+round(3*sin(age*.24));
      } else if(wet && effect!=='leaves') {
        y=effect==='spores' ? 38-age%31 : 23+i%7+round(sin(age*.32)*4);
        if(effect==='banks') {
          if(!level) bar(9+(i*19+floor(t*.6))%72,24+i%4,6,p[5]);
          continue;
        }
        if(effect==='bubbles' || effect==='echo') {
          if(level<2 && i<3) {
            const r=age%7;
            bar(x-r,38+i,2,p[6]); bar(x+r,38+i,2,p[6]);
          }
          continue;
        }
      }
      x+=round(2*sin(age*.4));
      if(!level && x>25 && x<68 && y>14 && y<34) continue;
      dot(x,y,effect==='flies' ? p[0] : p[7]);
      if(effect==='leaves' || effect==='streamers') dot(x+1,y,p[5]);
    }
  }

  const tools={dot,bar,disc,strand,noise,dither,fungus,candles};
  const fullScene={...createMarshArt(tools),...createGroveArt(tools)};
  const field=createFieldArt({dot,bar,disc,noise,dither,wood,cloth});
  return (scene,t)=>{
    const {portrait:site,atmosphere:region}=scene;
    const paint=fullScene[scene.sceneId];
    if(paint) paint(site,region,t,scene.forest??scene.marsh);
    else {
      if(!site.level || scene.sceneId==='wild_camp') outside(region,t*region.light.flow);
      if(field[scene.sceneId]) field[scene.sceneId](site,region,t,scene.object);
      else if(scene.sceneId==='merchant_train') merchant(site,region,t);
      else cypress(site,region,t,scene.tree);
    }
    dress(region,site,t,scene.sceneId);
    if(scene.phenomenon) portraitSign(dot,noise,scene.phenomenon,t);
  };
}
