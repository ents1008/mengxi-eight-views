const granite = [0xa3a097,0xc1b5a3,0x8a8d89,0x777f81,0xb7a698,0xbdb6a6,0x968c7e,0xc5b69a].map(rgb);

function splitRock(work,base,width,height,depth,shade=pick(granite),resolution=8) {
  const turn = random(0,tau);
  const slant = random(-.42,.46);
  const offset = random(0,96);
  const cuts = [[0,1,0,.83],[0,-1,0,.78],[1,.06,0,.86],[-1,.04,0,1],[0,.13,1,.89],[0,.2,-1,.87]];
  for(let index=0;index<11;index++){
    const normal = radial(index*2.4,1,random(-.64,1.68)).normalize();
    cuts.push([normal.x,normal.y,normal.z,random(.71,1.067)]);
  }
  const make = (across,rise)=>{
    const angle = across*tau;
    const slope = (rise-.5)*PI;
    const lateral = cos(angle)*cos(slope);
    const vertical = sin(slope);
    const axial = sin(angle)*cos(slope);
    let out = 1.36;
    for(const [side,lift,away,radius] of cuts){
      const component = side*lateral+lift*vertical+away*axial;
      if(component>0)out=min(out,radius/component);
    }
    const crack = noise(offset+2*lateral+1.2*vertical,axial*2.53+vertical);
    const chip = noise(5.22*vertical+.87*axial,offset+4*lateral+3.26*axial);
    const bedding=abs(sin(8.961*vertical+1.28*slant*lateral+offset+1.51*chip));
    const joint=.102*(1-smooth(.009,.267,bedding))*smooth(.17,.82,crack);
    const bulk = out*(.787+.218*crack+.173*chip-joint);
    const pos = point((lateral+slant*vertical)*bulk*width,(vertical*bulk+.14*lateral-.064*axial)*height,axial*bulk*depth);
    return pos.applyAxisAngle(up,turn).add(base);
  };
  const rows=resolution+(width>.47&&resolution>=8?3:0);
  work.sheet(rows*2,rows,make,(across,rise,pos)=>tint(shade,.515+.418*smooth(.15,.8,rise)+.176*noise(pos.x*3,pos.z*2.63)),surface.stone);
}

function lakeStone(work,root,height,turn) {
  const steps = [27,38,16];
  const cells = [];
  const scalars = [];
  const vertices = new Map();
  const depthStride = steps[0]*steps[1];
  const offsets = [0,1,steps[0]+1,steps[0],depthStride,depthStride+1,depthStride+steps[0]+1,depthStride+steps[0]];
  const ellipsoid = (side,lift,away,width,rise,depth)=>Math.hypot(side/width,lift/rise,away/depth)-1;
  function field(side,lift,away){
    const main = min(ellipsoid(side-.13*lift,lift-.43,away,.228,.559,.148),
      ellipsoid(side+.107,lift-.348,away-.02,.204,.311,.142),
      ellipsoid(side+.034,lift-.714,away,.218,.153,.105),
      ellipsoid(side-.237,lift-.756,away,.118,.261,.131));
    const holes = min(ellipsoid(side-.064,lift-.56-.38*side,0,.115,.149,1),
      ellipsoid(side+.115,lift-.31,0,.083,.093,1),ellipsoid(side-.196,lift-.83,0,.064,.079,1));
    const grooves = noise(side*11+away*3,lift*6.7)*.32+noise(away*19+lift*11,side*23)*.19;
    return max(main,-holes)+grooves-.25;
  }
  for(let layer=0;layer<steps[2];layer++)for(let row=0;row<steps[1];row++)for(let column=0;column<steps[0];column++){
    const local = point((column-13)/30,(row-3)/30,(layer-7.5)/30);
    scalars.push(field(local.x,local.y,local.z));
    cells.push(local.multiplyScalar(height).applyAxisAngle(up,turn).add(root));
  }
  function cross(first,last){
    const key = min(first,last)*cells.length+max(first,last);
    if(vertices.has(key))return vertices.get(key);
    const location = along(cells[first],cells[last],scalars[first]/(scalars[first]-scalars[last]));
    const shade = tint(rgb(0x93979b),.75+.43*noise(location.x*5,location.y*6+location.z));
    const index = work.vertex(location,shade,surface.stone);
    vertices.set(key,index);
    return index;
  }
  const halves = [[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
  for(let layer=1;layer<steps[2];layer++)for(let row=1;row<steps[1];row++)for(let column=1;column<steps[0];column++){
    const base = (layer-1)*depthStride+(row-1)*steps[0]+column-1;
    const corners = offsets.map(offset=>offset+base);
    if(corners.every(index=>scalars[index]>0)||corners.every(index=>scalars[index]<=0))continue;
    for(const tetra of halves){
      const inside = [],outside=[];
      for(const index of tetra){const key=corners[index];(scalars[key]<0?inside:outside).push(key);}
      if(!inside.length||!outside.length)continue;
      const border = inside.length===2 ? [cross(inside[0],outside[0]),cross(inside[1],outside[0]),cross(inside[1],outside[1]),cross(inside[0],outside[1])] :
        inside.flatMap(first=>outside.map(last=>cross(first,last)));
      const [first,second,third] = border.map(index=>point().fromArray(work.positions,3*index));
      const axis = second.sub(first).cross(third.sub(first));
      if(axis.dot(first.sub(cells[inside[0]]))<0)border.reverse();
      if(border.length===4)work.quad(...border);
      else work.indices.push(...border);
    }
  }
}

function swordGrass(work,base,size,dry) {
  const family = dry?rgb(0xafa369):pick(soilGrass);
  for(let index=0;index<9;index++){
    const angle = random(0,tau);
    const length = random(.51,1.36)*size;
    const shade = tint(family,random(.78,1.18));
    const bottom = base.clone().add(radial(angle,size*random(.018,.21),-.026));
    const span = random(.11,.88)*length;
    const cross = radial(angle+PI*.5,size*random(.016,.047));
    const bend = bottom.clone().add(radial(angle,span*.346,length*.674));
    const tip = bottom.clone().add(radial(angle,span,length*(1.06-.48*span/length)));
    const wind = size*.135;
    const start = work.vertex(bottom.clone().sub(cross),tint(shade,.36),surface.grass,0,0);
    work.vertex(bottom.add(cross),tint(shade,.43),surface.grass,1,0);
    work.vertex(bend.clone().add(cross),shade,surface.grass,1,.53,wind*.43);
    work.vertex(bend.sub(cross),tint(shade,.83),surface.grass,0,.53,wind*.43);
    work.vertex(tip,tint(shade,1.33),surface.grass,.5,1,wind);
    work.quad(start,start+1,start+2,start+3);
    work.indices.push(start+3,start+2,start+4);
  }
}

function platform(center,turn,width,depth) {
  const lateral=cos(turn), axial=sin(turn);
  function edge(side,front){
    const horizontal = side-center.x, vertical = front-center.z;
    return max(abs(horizontal*lateral-vertical*axial)-width*.5,abs(horizontal*axial+vertical*lateral)-depth*.5);
  }
  return {center,turn,edge};
}

function bankGarden(site,across,away,width,depth,height,options={}) {
  const { dry=false,snow=false,sand=false,open:path=()=>false,density=1,crags=1,ridge=0,hedges=1,plots=[] } = options;
  const open=(pos,margin=.18)=>path(pos)||plots.some(plot=>plot.edge(pos.x,pos.z)<margin);
  const soil = new Shapes();
  const rocks = new Shapes();
  const meadow = new Shapes();
  const seed = random(0,125);
  const breadth = width*depth;
  const level = (side,front)=>{
    const column = (side-across)/width;
    const row = (front-away)/depth;
    const length = column*column+row*row;
    const lobe = noise(column*2.61+seed,row*2.91);
    const grit = noise(row*7.9,column*7+seed);
    const shape = 1.052-length+ridge*column+.275*(lobe-.5)+.12*(grit-.5);
    const crown = smooth(.014,.96,shape)*.38;
    const hill = height*(shape*.64+crown)+.116*(grit-.48)+.083*(lobe-.5);
    const shelf = smooth(1.061,1.26,max(abs(column),abs(row)));
    let ground = hill-.092-shelf*.673;
    for(const plot of plots){
      const distance = plot.edge(side,front);
      if(distance>.61)continue;
      const pad = plot.center.y-.103;
      const slope = pad<0||plot.onPiles ? min(ground,pad) : clamp(ground,pad-.58,pad);
      ground = mix(slope,ground,smooth(-.04,.61,distance));
    }
    if(options.channel)ground=min(ground,options.channel(side,front));
    return max(-.58,ground);
  };
  const floorAt = (side,front,lift=0)=>point(side,level(side,front)+lift,front);
  const at = (angle,radius)=>floorAt(across+sin(angle)*width*radius,away+cos(angle)*depth*radius);
  const earth = snow ? rgb(0xb1c7ce) : sand ? rgb(0xc7ab74) : dry ? rgb(0x82703c) : rgb(0x547438);
  soil.sheet(Math.ceil(width*20),Math.ceil(depth*20),(part,rise)=>floorAt(across+(part-.5)*width*2.54,away+(rise-.5)*depth*2.54),
    (part,rise,pos)=>tint(earth,.61+.297*noise(pos.x*4,pos.z*4)+.284*noise(pos.x,pos.z)),sand?surface.sand:surface.slope);
  for(let index=0;index<(9+breadth*1.74)*crags;index++){
    const angle = random(0,tau);
    const core = at(angle,random(.43,1.029));
    if(open(core)||core.y<-.18)continue;
    const size = random(.192,.642)*min(1.19,.657+.32*height)*(sand?.49:1);
    const family = pick(granite);
    for(let member=0;member<random(2,6);member++){
      const root = core.clone().add(radial(angle+member*2.4,size*random(.22,1.21)));
      const radius = member===0 ? size : size*random(.157,.71);
      root.y = level(root.x,root.z)-radius*.096;
      if(open(root,radius*1.39)||root.y<-.172)continue;
      splitRock(rocks,root,radius,radius*random(.62,1.53),radius*random(.62,1.22),tint(family,random(.823,1.163)),radius>.45?10:5);
    }
  }
  for(let index=0;index<96+breadth*6;index++){
    const pos = at(random(0,tau),random(.82,1.117));
    if(pos.y<-.124||open(pos))continue;
    let size = random(.034,.213);
    for(const plot of plots)size=min(size,.62*plot.edge(pos.x,pos.z));
    splitRock(rocks,pos,size,size*random(.3,.99),size*.79,pick(granite),4);
  }
  for(let index=0;index<(breadth*69+174)*density;index++){
    const pos = at(random(0,tau),sqrt(random(.1,1.026)));
    if(pos.y<-.043||open(pos))continue;
    const grove = noise(pos.x*1.28+seed,pos.z*.93);
    if(sand && grove<.571)continue;
    const size = (.11+.28*grove)*random(.5,1.481)*(snow?.51:1);
    swordGrass(meadow,pos,size,dry);
    if(index%16===0 && !snow){
      for(let leaf=0;leaf<9;leaf++){
        const angle = leaf*2.4;
        const length = size*random(.43,1.57);
        blade(meadow,pos,radial(angle,length*.67,length*.91),length*.136,tint(pick(boxwood),random(.8,1.28)),.042);
      }
    }
    if(index%23===0 && !snow&&!sand){
      const head = pos.clone().add(radial(random(0,tau),.093,size+.176));
      meadow.rod(pos,head,.007,leafShade,surface.grass,3);
      smallBloom(meadow,head,random(.041,.076),pick([rgb(0xffb4a0),rgb(0xffecb4),rgb(0xfdf9de)]));
    }
  }
  for(let index=0;index<(2+breadth*.56)*hedges;index++){
    const pos = at(index*2.39996,random(.45,.96));
    if(open(pos,.53)||pos.y<.07)continue;
    brushwood(meadow,pos,random(.34,.987),dry?yellowWood:boxwood,5);
  }
  const edgeRandom = random;
  random = stream(floor(54513+seed*3371));
  if(!sand){
    const perimeter = Math.ceil((width+depth)*71*density);
    for(let index=0;index<perimeter;index++){
      const angle = index*tau/perimeter;
      let inner = .56;
      let outer = 1.254;
      for(let search=0;search<8;search++){
        const radius = (inner+outer)*.5;
        if(at(angle,radius).y>.021)inner=radius;
        else outer=radius;
      }
      const root = at(angle,inner-random(-.008,.079));
      if(root.y<-.067||open(root))continue;
      const moisture = noise(2*root.x+seed,root.z*1.127);
      if(moisture<.285)continue;
      const size = (.166+moisture*.246)*random(.69,1.421);
      swordGrass(meadow,root,size,dry);
      if(index%6===0)swordGrass(meadow,root.clone().add(radial(angle,.058)),size*.687,dry);
      if(index%53===0 && !snow)brushwood(meadow,root,random(.366,.556),boxwood,4);
    }
  }
  random = edgeRandom;
  site.add(soil).layers.enable(4);
  if(rocks.indices.length)site.add(rocks).layers.enable(4);
  if(meadow.indices.length)site.add(meadow);
  return {at,level,floorAt};
}

function shoreIce(work,bank){
  const frost=stream(43081);
  for(let index=0;index<144;index++){
    const angle=tau*index/144;
    let inner=.12,outer=1.29;
    for(let step=0;step<9;step++){
      const radius=(inner+outer)*.5;
      if(bank.at(angle,radius).y>0)inner=radius;
      else outer=radius;
    }
    const edge=bank.at(angle,outer);
    if(edge.z<-.74||abs(edge.x-2.536)<.867||edge.z>1.46&&abs(edge.x+.97)<1.48)continue;
    const cover=smooth(.29,.76,noise(edge.x*.61,edge.z*.83));
    if(cover<.05)continue;
    for(let piece=0;piece<3;piece++){
      const radius=cover*frost(.196,.517)/(piece+1);
      const center=edge.clone().add(radial(angle,cover*piece*frost(.23,.48)));
      const color=blend(rgb(0x7992a6),rgb(0xd8e2e3),frost(.23,.84));
      const turn=frost(0,tau);
      work.sheet(8,3,(part,rise)=>{
        const direction=part*tau+turn;
        const length=radius*rise*(.68+.57*noise(index+2*cos(direction),piece+2*sin(direction)));
        const pos=center.clone().add(radial(direction,length));
        pos.y=.009+.071*radius-.018*rise**5+.004*sin(direction*3)*rise;
        return pos;
      },(part,rise)=>tint(color,.77+.29*rise),surface.ice);
    }
  }
}

function lotusBloom(work,base,angle,size,openness){
  const at=(turn,radius,lift)=>base.clone().add(radial(turn,radius*size,lift*size));
  const blush=rgb(0xec7891), ivory=rgb(0xfff8e4);
  const oval=openness<.32;
  const calyx=rgb(0x72804a);
  turnware(work,base,[[-.014,.008],[-.008,.022],[.003,.042],[.014,.044],[.022,.019]].map(pair=>pair.map(value=>value*size)),calyx,surface.reed,14);
  for(let sepal=0;sepal<5;sepal++){
    const turn=angle+sepal*tau/5;
    work.sheet(4,5,(part,rise)=>{
      const edge=2*part-1;
      const span=.037*sin(PI*rise)**.72;
      return at(turn,.019+(.039+.046*openness)*rise,-.008+.066*rise-.014*sin(PI*rise)+.011*edge*edge)
        .add(radial(turn+PI*.5,span*edge*size));
    },(part,rise)=>blend(calyx,rgb(0xe6aaa8),rise*rise*.82),surface.reed);
  }
  if(!oval){
    turnware(work,base,[[.03,.028],[.086,.054],[.105,.049],[.112,.001]].map(pair=>pair.map(value=>value*size)),rgb(0xe6b942),surface.petal,16);
    for(let stamen=0;stamen<22;stamen++){
      const turn=angle+stamen*2.4;
      const tip=at(turn,.058+.012*sin(stamen*6.119),.08+.017*sin(stamen*3.758));
      work.rod(at(turn,.032,.022),tip,.003*size,paper,surface.petal,4);
      work.oval(tip,.005*size,.011*size,.005*size,gold,surface.petal,5,3);
    }
  }
  const count=oval?9:23;
  for(let petal=0;petal<count;petal++){
    const turn=angle+petal*2.39996;
    const outer=petal/(count-1);
    const spread=openness*(.316+.754*outer);
    const length=(.159+.109*outer+.021*cos(7.351*petal));
    const rose=blend(blush,ivory,.243*cos(petal*1.43)+.236);
    const tintAt=(part,rise)=>{
      const edge=abs(2*part-1);
      const tinting=smooth(.31,1,rise+.126*edge)*(.62+.38*outer);
      return blend(blend(rgb(0xf4d8a6),ivory,smooth(.03,.39,rise)),rose,tinting);
    };
    work.sheet(6,8,(part,rise)=>{
      const edge=part*2-1;
      const curl=sin(PI*rise);
      const reach=(.021+.018*outer)*(1-rise)+length*(spread*rise+.119*curl+.064*rise**4*openness);
      const lift=length*((1.096-.839*spread)*rise+.083*curl-.087*spread*rise**3)+.044*edge*edge*curl;
      const halfWidth=(.053+.047*outer)*pow(max(0,curl),.68)*(1.086-.211*rise);
      return at(turn+.156*rise,reach,lift).add(radial(turn+PI*.5,edge*halfWidth*size,.012*edge*curl*size));
    },tintAt,surface.petal,.003);
  }
}

function waterLilies(work,center,radius,amount,showy=false,clear=()=>true) {
  const tones = [0x466c3d,0x6a8d46,0x335e43,0x407456,0x668637].map(rgb);
  const occupied=[];
  const seed=stream(floor(96173+center.x*927.2+center.z*3714));
  for(let index=0;index<amount;index++){
    const flower=index%(showy?7:18)===0;
    const angle=index*2.39996+seed(-.29,.29);
    const size=seed(.116,.272)*(showy?1.282:1);
    const lift=flower?(showy?seed(.171,.643):seed(.073,.112)):showy&&index%4===0?seed(.109,.411):0;
    const guard=flower?.23:size;
    let root;
    for(let attempt=0;attempt<16;attempt++){
      const pos=center.clone().add(radial(angle+attempt*2.4,radius*sqrt(seed()),lift?seed(.009,.021):seed(.002,.0045)));
      if(!clear(pos,guard)||occupied.some(([other,extent,height])=>abs(lift-height)<.109&&pos.distanceTo(other)<.94*(guard+extent)))continue;
      root=pos;
      break;
    }
    if(!root)continue;
    occupied.push([root,guard,lift]);
    const shade=tones[floor(seed(0,tones.length))];
    const node=root.clone().add(point(0,lift));
    if(lift){
      const stem=root.clone().add(radial(angle,.115,-.057));
      work.tube(curve(stem,along(stem,node,.587).add(radial(angle-.61,.083)),node,9),part=>.009+.004*(1-part),shade,surface.reed,7);
    }
    if(flower){
      const bud=showy&&index%21===14;
      lotusBloom(work,node,angle,seed(.676,1.051)*(showy?1:.68),bud?.121:seed(.633,.941));
      continue;
    }
    const pitch=lift?seed(-.31,.347):seed(-.019,.019);
    const leafAt=(part,rise)=>{
      const turn=angle+part*(showy?6.217:5.841);
      const rim=rise**3;
      const length=size*rise*(.959+.047*cos(turn*5)+.033*sin(turn*9)+.021*sin(turn*17));
      const corrugation=.063*sin(turn*6)+.026*cos(turn*15);
      const tilt=pitch*sin(turn+.368)*rise;
      const height=lift?size*(.057*rise+tilt+(.172+corrugation)*rim):
        size*(.012*rise+tilt*.55+(.005+corrugation*.31)*rim);
      return node.clone().add(radial(turn,length,height));
    };
    const flex=(lift?.019:.002)*(.81+.43*noise(node.x*7.41,node.z*8.61));
    work.sheet(showy?44:25,showy?6:4,leafAt,(part,rise)=>tint(shade,.728+rise*.34+.112*cos(PI*part*24)),surface.lotus,(part,rise)=>rise*flex);
    if(showy&&index%3===1){
      for(let bead=0;bead<4;bead++){
        const width=seed(.003,.009);
        const drop=leafAt(seed(.09,.93),seed(.116,.53));
        work.oval(drop.add(point(0,width*.46)),width,width*.87,width,rgb(0xa5d5ce),surface.tea,7,4);
      }
    }
  }
}
