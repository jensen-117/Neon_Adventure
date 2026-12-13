// The preview cartridge's 96 × 48 summit. All motion uses the console's ambient tick.
export function drawRidge(px, mix, noise, tick, battle) {
  const sky = [57,84,136], peach = [255,179,116], ivory = [255,232,164];
  const far = [118,100,133], near = [64,58,91], rock = [35,30,49];
  const straw = [207,132,64], twig = [107,57,42], blue = [107,197,204];
  for (let y=0; y<48; y++) {
    for (let x=0; x<96; x++) {
      let c = mix(x,y,y/28,sky,peach);
      if (Math.hypot(x-71,y-14)<8) c = ivory;
      if ((y===10 || y===11 || y===18) && (x+Math.floor(tick/4)+y*7)%53<22) c = peach;
      const ridge = 16 + Math.abs((x+6)%33-16)*.94 + Math.sin(x*1.5);
      if (y>ridge) c = y<ridge+3 && y<23 ? ivory : far;
      if (y>20+Math.abs((x+15)%46-23)*.75) c = near;
      if (y>32+Math.sin(x*.15)*3) c = rock;
      const r = Math.hypot(x-46,(y-36)*3.3);
      if (r<35) c = mix(x,y,noise(x>>2,y),twig,r<27?rock:straw);
      if (y>42 && Math.sin(x*.3)+noise(x,y)>.7) c = near;
      px(x,y,c);
    }
  }
  for (const x of [28,37,59]) {
    for(let j=-5;j<=4;j++) for(let i=-4;i<=4;i++) {
      if (Math.hypot(i*(j<0?1.25:1),j*.83)<4.4)
        px(x+i,33+j, noise(x+i,j)>.9 ? twig : i+j<2 ? ivory : straw);
    }
  }
  const sprite = battle ? [
    '##                          ##',
    ' ####        ##          #### ',
    '  ######    ####      ######  ',
    '   ##########o#############   ',
    '    ###++###====###++#####    ',
    '     ##  ##########  ###      ',
    '      #    ######    #        ',
    '          ## ## ##            ',
    '         #   ##   #           ',
  ] : [
    '   ++       ',
    '    ++++    ',
    '    +++o+   ',
    '    ++===== ',
    '     ++     ',
    ' +++ +++    ',
    ' +++++++    ',
    '  +++++     ',
  ];
  const scale = battle ? 2 : 1;
  const dy = battle ? 5+Math.round(Math.sin(tick*.45)*2) : 28+(tick%19===0?1:0);
  sprite.forEach((line,y) => [...line].forEach((v,x) => {
    if (v===' ') return;
    const color = v==='#'?rock:v==='+'?blue:v==='o'?(battle?ivory:rock):peach;
    for (let i=0;i<scale;i++) for(let j=0;j<scale;j++)
      px((battle?18:43)+x*scale+i,dy+y*scale+j,color);
  }));
}
