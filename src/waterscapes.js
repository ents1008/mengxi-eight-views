function thrownProfile(drawing,subdivisions=4){
  const result=[];
  for(let index=0;index<drawing.length-1;index++){
    const before=drawing[max(0,index-1)], start=drawing[index];
    const end=drawing[index+1], after=drawing[min(index+2,drawing.length-1)];
    for(let section=0;section<subdivisions;section++){
      const part=section/subdivisions;
      result.push(start.map((value,axis)=>{
        const delta=end[axis]-value;
        const limit=abs(delta)*1.5;
        const slopeIn=clamp((end[axis]-before[axis])*.5,-limit,limit);
        const slopeOut=clamp((after[axis]-value)*.5,-limit,limit);
        return value+delta*part*part*(3-2*part)+part*(1-part)*(slopeIn*(1-part)-slopeOut*part);
      }));
    }
  }
  result.push(drawing.at(-1));
  return result;
}

const teaCups=[[43,39,26.5],[100,-29,24.5]];
const teaScale=1.36;
const teaOrigin=point(1.829,1.353,1.494);
const teaLamp=point(-.223,.101,-.17);
const teaPosition=offset=>teaOrigin.clone().addScaledVector(offset,teaScale);

function teaService(work,base,size=1,close=false){
  const unit=.001*size;
  const pos=(side,lift,away=0)=>base.clone().add(point(side,lift,away).multiplyScalar(unit));
  const ceramic=close?surface.pottery:surface.porcelain;
  const glaze=rgb(close?0x64816d:0x749085), ivory=rgb(0xe5dfd1), clay=rgb(0x70523c);
  const spin=(center,profile,color,material=ceramic)=>turnware(work,center,thrownProfile(profile,close?4:2).map(pair=>pair.map(value=>value*unit)),color,material,close?96:40);
  const board=rgb(0x623d27);
  const wood=close?surface.wetWood:surface.timber;
  dressed(work,pos(0,6),.405*size,.012*size,.217*size,board,wood,.002*size);
  for(const sign of [-1,1]){
    dressed(work,pos(0,13,104.5*sign),.404*size,.007*size,.008*size,board,wood,.0015*size);
    dressed(work,pos(198*sign,13),.008*size,.007*size,.201*size,board,wood,.0015*size);
  }
  const jar=pos(-54,12,-9);
  const axis=(side,lift,away=0)=>point(side,lift,away).multiplyScalar(unit).applyAxisAngle(up,-.173).add(jar);
  vessel();
  spin(jar,[[62,26.4],[67.7,26.4],[68,29.9],[68.7,30.3],[69.7,29.8],[71,26.1],[73,18.9],[74.4,11.1],[74.8,7],[75.6,5.6],[77.4,5.2],[79.4,6.1],[81.9,7.2],[84,6.6],[85.6,4.5],[86,.01]],(around,rise)=>tint(glaze,.47+.56*smooth(.08,.21,rise)));
  spin(jar,[[67.55,27],[67.88,28.4]],tar,surface.ashlar);
  const vent=axis(-3,73.47,14.6);
  spin(vent,[[-.3,1.5],[.51,1.4],[.58,1.05],[.1,.96]],glaze);
  spin(vent,[[.19,1.03],[.19,.01]],tar,surface.ashlar);
  function vessel(){
  spin(jar,[[0,23],[0,26],[.8,26.4],[2.7,26.1],[3.6,26],[4.7,28.7],[7.6,34.4],[12,40.2],[17,44.5],[25,47.5],[33,48],[41,46.8],[48,44.2],[54,40.4],[58.2,35.3],[61,30.7],[62.5,29.8],[65.3,30.1],[66.8,31.2],[67.6,30.6],[67.6,27.6],[66,27.1],[60,27.1],[55,29.4],[42,42.7],[30,44.4],[21,42.3],[11,32],[7.2,21],[7.2,.01]],(around,rise)=>tint(glaze,.71+.29*smooth(0,.14,rise)-.36*smooth(.56,.94,rise)));
  spin(jar,[[.05,25.7],[.45,26.5],[1.4,26.3]],clay,surface.ashlar);
  const handle=thrownProfile([[-38,19],[-46,19.3],[-56,20.7],[-65,25.4],[-71.7,34],[-73.5,44],[-71.4,52.6],[-66,59.1],[-57.9,62.4],[-49.4,61.2],[-41.4,56.3],[-35,50.2]],5);
  work.tube(handle.map(pair=>axis(...pair)),part=>unit*(4.68+.56*sin(PI*part)+3.52*(2*part-1)**6),glaze,ceramic,close?32:14,false);
  const spout=thrownProfile([[37,31,14.8],[44,32.5,13.6],[50,35.1,11.5],[57,40.4,9.2],[62,47.6,7.6],[67,56.7,6.25],[72,63.3,5.7],[75.7,66.3,6.05],[77,67.2,6.52]],5);
  const lip=spout.length-1;
  const passage=[...spout.map((section,index)=>[index,section[2],0]),[lip,6.45,.47],[lip,5.8,.8],[lip,5.1,.63],[lip,4.75,0],...spout.slice(0,-1).reverse().map((section,index)=>[lip-index-1,section[2]-1.8,0])];
  work.sheet(close?48:20,passage.length-1,(around,rise)=>{
    const [index,radius,extension]=passage[Math.round(rise*(passage.length-1))];
    const previous=spout[max(0,index-1)], next=spout[min(lip,index+1)];
    const angle=mix(Math.atan2(next[1]-previous[1],next[0]-previous[0]),1.109,smooth(lip*.72,lip,index));
    const edge=cos(around*tau)*radius;
    return axis(spout[index][0]-sin(angle)*edge+extension*cos(angle),spout[index][1]+cos(angle)*edge+extension*sin(angle),radius*sin(around*tau));
  },(around,rise)=>tint(glaze,1-.877*smooth(.52,.688,rise)),ceramic);
  }
  for(const [side,away,level] of teaCups){
    const cup=pos(side,12,away);
    spin(cup,[[0,11.8],[0,13.7],[.7,14.1],[3,14.1],[4.1,15],[6,18.4],[9.2,22.2],[14.1,25.5],[21,27.6],[26,28.6],[30,29.8],[32.3,31],[33,30.5],[32.7,29.7],[30,28.3],[26,27.1],[21,25.7],[14.8,23.1],[10,19.3],[6.7,13],[6.2,.01]],(around,rise)=>tint(ivory,.65+.35*smooth(.06,.32,rise)-.21*smooth(.66,.93,rise)));
    const radius=27.15+(level-26)*.278;
    spin(cup,[[level+.63,radius+.25],[level+.08,radius-.37],[level,radius-1.7],[level,.01]],(around,rise)=>blend(rgb(0xe7a64b),rgb(0xa15418),smooth(.16,1,rise)),close?surface.brew:surface.tea);
  }
  if(!close)return;
  const rag=rgb(0x9f846a);
  for(let layer=0;layer<3;layer++){
    const linen=(part,across)=>{
      const edge=sin(PI*part);
      const fold=sin(7*part+2*across)+.47*cos(18*part+across*2.6)+.21*sin(38*part+across*3);
      return pos(-301+part*222+across*19+layer*2,1.5+3.02*layer+edge*(1.8+1.47*fold)+.52*sin(across*81+layer),118+across*91-11*part+layer*2.3);
    };
    work.sheet(68,23,linen,(part,across)=>tint(rag,.73+.104*layer+.07*sin(part*34)),surface.linen);
    for(const end of [0,1])work.sheet(68,4,(part,rise)=>linen(part,end).add(point(0,-.003*rise,(end-.5)*.003*sin(PI*rise))),rag,surface.linen);
  }
  const scatter=stream(23313);
  for(let bead=0;bead<84;bead++){
    const side=scatter(-186,189), away=scatter(-91,91);
    if([[ -54,-9,50],...teaCups].some(([center,depth,radius])=>Math.hypot(center-side,depth-away)<radius+4))continue;
    const radius=unit*scatter(.42,1.63);
    work.oval(pos(side,12.02,away),radius,radius*.38,radius*.84,tint(board,.59),surface.brew,9,5);
  }
}

function buildRainHouse(site) {
  const room = new Shapes();
  const floor = .741;
  for (let board = 0; board < 17; board++) {
    slab(room,point(0,floor,6.47+board*.429),12.212,.161,.426,tint(cedar,random(.759,1.078)));
  }
  for (const side of [-1,1]) {
    for (const depth of [6.72,9.516,15.81]) {
      const foot = point(side*4.26,-.222,depth);
      room.rod(foot,point(foot.x,5.391,foot.z),.181,walnut,surface.timber,11);
      ringLine(room,point(foot.x,.839,depth),.192,.043,brass);
      ringLine(room,point(foot.x,4.166,depth),.194,.03,brass);
    }
    const post = point(side*3.817,1.056,6.591);
    room.rod(post,point(post.x,5.013,post.z),.088,teaWood);
    lattice(room,point(4.759*side,2.633,6.64),1.771,3.389,false,teaWood);
    for (let strip = 0; strip < 27; strip++) {
      const across = (3.789+strip*.064)*side;
      room.rod(point(across,.84,6.778),point(across,4.559,6.778),.018,bamboo);
    }
    for (let row = 0; row < 6; row++) {
      const across = side*(2.936+row*.118);
      room.rod(point(across,1.046,6.752),point(across,4.521,6.752),.022,teaWood);
    }
    slab(room,point(3.798*side,2.608,6.843),.123,3.712,.246,walnut);
    room.tube(curve(point(side*3.692,3.536,6.888),point(side*3.331,4.28,6.888),point(side*2.441,4.31,6.888)),.062,teaWood);
    balustrade(room,point(5.93*side,.853,6.369),point(1.926*side,.853,6.369),.713,9,teaWood);
    const lamp = point(side*2.341,3.315,6.292);
    lantern(room,lamp,1.683);
    room.rod(lamp.clone().add(point(0,.437)),lamp.clone().add(point(0,1.053)),.019,cypress);
    site.lamp(lamp);
    for (let step = 0; step < 7; step++) {
      const depth = 6.195-step*.343;
      slab(room,point(side*.851,.719-step*.122,depth),1.696,.231,.394,tint(limestone,random(.62,.931)),surface.stone);
    }
  }
  for (let row = 0; row < 4; row++) slab(room,point(0,4.465+row*.149,6.481),11.49,.165,.38,row%2 ? cypress : teaWood);
  for (let rib = 0; rib < 37; rib++) {
    const across = (rib-18)*.315;
    room.rod(point(across,4.753,4.712),point(across,5.593,10.114),.072,teaWood);
  }
  tiledRoof(room,point(0,4.905,9.616),12.19,9.83,1.882,{hip:.21,sweep:.519});
  const table = point(.176,1.384,8.921);
  slab(room,table,3.541,.148,1.246,teaWood);
  for (const side of [-1,1]) {
    for (const end of [-1,1]) {
      const corner = point(table.x+side*1.516,.798,table.z+end*.472);
      room.rod(corner,corner.clone().add(point(0,.587)),.063,walnut);
      ringLine(room,corner.clone().add(point(0,.312)),.066,.011,brass);
    }
    slab(room,point(table.x,1.291,table.z+side*.493),3.247,.188,.08,cypress);
  }
  const tableLight = point(-1.07,1.949,8.938);
  const stand = tableLight.clone().add(point(0,-.521));
  turnware(room,stand,[[0,.193],[.047,.204],[.076,.16],[.131,.081],[.257,.059],[.304,.164],[.337,.17]],brass,surface.bronze,21);
  const flame = new Shapes();
  const tip = tableLight.clone().add(point(0,-.132));
  turnware(flame,point(),[[0,.012],[.04,.057],[.087,.076],[.146,.062],[.212,.044],[.268,.027],[.345,0]],latticeLight,surface.wick,22);
  const fire = site.add(flame,tip);
  site.tick(time=>{
    fire.rotation.z = .131*sin(time*4.281)+.043*sin(time*9.34);
    fire.scale.y = .943+.061*sin(time*4.07)+.033*sin(time*11.4);
  });
  room.rod(stand.clone().add(point(0,.312)),tip.clone().add(point(0,.058)),.011,tar);
  ringLine(room,tableLight.clone().add(point(0,-.178)),.161,.014,brass);
  for (const level of [.053,.123,.273]) ringLine(room,stand.clone().add(point(0,level)),level>.238?.101:.153,.008,gold);
  site.lamp(tableLight);
  teaService(room,point(.778,1.458,8.879),1.171);
  site.mist.push([point(.634,1.912,8.827),.137,.672]);
  site.mist.push([point(1.086,1.628,9.068),.086,.46]);
  const runner = point(.619,1.462,8.887);
  slab(room,runner,1.546,.01,.83,tint(jade,.744),surface.silk);
  for (const edge of [-1,1]) {
    slab(room,runner.clone().add(point(0,.006,edge*.371)),1.538,.004,.02,brass,surface.silk);
    slab(room,runner.clone().add(point(edge*.73,.006,0)),.013,.004,.831,brass,surface.silk);
  }
  for (let page = 0; page < 2; page++) {
    const across = -.451 + page*.411;
    const level = 1.507+.003*page;
    slab(room,point(across,level-.031,8.997),.43,.049,.64,jade);
    for (let fold=0;fold<4;fold++) slab(room,point(across,level-.015+fold*.004,8.996),.407,.004,.612-fold*.004,tint(paper,.77+.05*fold),surface.paper);
    const start = room.positions.length/3;
    room.sheet(24,3,(part,rise) => point(across+(part-.5)*.412,level+.034*sin(PI*part),8.714+rise*.586),paper,surface.inscription);
    for (let vertex=start;vertex<room.positions.length/3;vertex++) room.details[vertex*4+1]=(page+room.details[vertex*4+1])*.5;
  }
  room.rod(point(-.671,1.479,9.361),point(.051,1.486,9.4),.013,bamboo);
  room.tube([point(.051,1.486,9.4),point(.106,1.484,9.402),point(.187,1.479,9.409)],part=>.021*(1.17-part),tar,surface.timber,9);
  site.add(room);
  plantedHill(site,point(-11,0,-8),8,7,2.41,39);
  plantedHill(site,point(15,0,-21),12.381,9,3.976,48);
  for (const [across,depth,level,turn] of [[-7.56,-4.514,1,.378],[-11.812,-4.63,2,.26],[7.68,-18.31,1,-.631],[12.276,-16.68,2,-.319],[17.03,-15.28,1,-.172]]) {
    riversideHouse(site,point(across,.96,depth),turn,.86,{levels:level,lit:true,plaster:false});
  }
  skiff(site,point(-1.12,0,-3.781),-.14,.82,true);
  const bank = new Shapes();
  bambooGrove(bank,point(4.392,.286,4.938),5.438,14,1.075);
  for (const side of [-1,1]) {
    for (let index = 0; index < 42; index++) {
      const root = point(side*random(2.315,6.41),.035,random(3.76,7));
      crag(bank,root,.76,random(.132,.669),.868,limestone,9);
      grasses(bank,root,.756);
    }
  }
  for (let index = 0; index < 19; index++) {
    const root = point(-3.493,.146,4.937);
    const height = random(.971,2.781);
    const angle = index * 2.399;
    const shade = pick(thicket);
    const end = root.clone().add(radial(angle,random(.636,1.565),height));
    bank.rod(root,end,.023,leafShade,surface.reed,5);
    bank.sheet(6,13,(part,rise) => {
      const span = (part-.5)*.549*sin(PI*rise);
      return end.clone().add(radial(angle,rise*1.131,.325*sin(PI*rise)-.478*rise-.52*abs(span)))
        .add(radial(angle+PI*.5,span,.026*sin(rise*46)));
    },(part,rise)=>tint(shade,1.21-.656*abs(part-.5)+.136*sin(rise*53)),surface.leaf,(part,rise)=>rise*.098);
  }
  site.add(bank);
}

function buildMoon(site) {
  const hull = skiff(site,point(1.341,0,.142),.512,1.093,false,true);
  const tea = new Shapes();
  const base = point(.272,.338,0);
  slab(tea,base,1.194,.086,.728,walnut);
  teaService(tea,base.clone().add(point(0,.046)),.837);
  turnware(tea,point(.971,.386,-.179),[[0,.123],[.036,.14],[.143,.187],[.216,.163],[.296,.077],[.441,.062],[.48,.087],[.509,.094]],milk,surface.porcelain,16);
  ringLine(tea,point(.971,.693,-.179),.081,.013,jade);
  tea.rod(point(-2.304,.412,-.247),point(1.994,.581,-.628),.036,bamboo,surface.timber,9);
  hull.add(tea.mesh(site.material));
  const lotus = new Shapes();
  for (let index = 0; index < 239; index++) {
    const side = pick([-1,1]);
    const center = point(side*random(2.311,8.093),random(.018,.066),random(6.241,11.64));
    const width = random(.062,.249);
    const shade = tint(rgb(0x486443),random(.69,1.277));
    const angle = random(0,tau);
    lotus.sheet(14,4,(part,rise) => center.clone().add(radial(angle+part*6.06,width*rise,.017*rise*rise+.012*rise*sin(17*part))),shade,surface.leaf);
    if (index%18 !== 0) continue;
    const root = center.clone().add(point(0,random(.235,.438)));
    lotus.rod(center,root,.009,jade,surface.reed,4);
    for (let petal = 0; petal < 14; petal++) {
      const degree = petal*2.39;
      lotus.sheet(3,4,(part,rise) => root.clone().add(radial(degree,.116*rise,.141*rise**1.54+.026*(petal%3)*rise))
        .add(radial(degree+PI/2,(part-.5)*.092*sin(PI*rise))), (part,rise)=>blend(milk,rgb(0xe882a3),rise*.89),surface.petal,.013);
    }
  }
  site.add(lotus);
  const fleet = new Shapes();
  for (let index = 0; index < 11; index++) {
    const lamp = point(random(-23,21),random(.101,.326),random(-27,-14));
    fleet.oval(lamp,.041,.063,.041,latticeLight,surface.window,7,4);
  }
  site.add(fleet);
}

function buildWinter(site) {
  const bank = new Shapes();
  const level = hill(bank,point(-8.39,.04,.439),8.18,10.58,1.286,milk,false,64);
  riversideHouse(site,point(-5.48,1.25,-1.368),.619,1.09,{levels:1,lit:true,snow:true,width:4.654});
  for (const [across,depth,size] of [[-2.311,3.373,6.14],[-7.431,-4.158,7.753],[-9.819,1.462,6.961]]) {
    spreadingTree(bank,point(across,level(across,depth)-.097,depth),size,thicket,1.06,true);
  }
  for (let index = 0; index < 89; index++) {
    const across = random(-13,-.088);
    const depth = random(-8.513,8.36);
    const height = level(across,depth);
    if (height<-.18) continue;
    const root = point(across,height,depth);
    if (across < -8 && index%3 === 0) pine(bank,root,random(3.383,6.688),true);
    else if (height < .744) crag(bank,root,random(.241,.763),random(.214,.547),.514,limestone,15);
    else grasses(bank,root,.367,13,autumn);
  }
  const walkway = new Shapes();
  jetty(walkway,point(0,.658,0),7.781,1.684);
  for (let step = 0; step < 17; step++) {
    const pos = point(-3.633+step*.401,.716,step%2 ? .147 : -.149);
    walkway.oval(pos,.14,.012,.062,rgb(0x647585),surface.ice,11,5);
  }
  const lamp = point(3.393,1.976,.734);
  walkway.rod(point(3.131,.663,.727),point(3.131,2.483,.727),.062,walnut);
  walkway.rod(point(2.996,2.328,.73),point(3.529,2.328,.73),.041,teaWood);
  lantern(walkway,lamp,1.169);
  const pier = site.add(walkway,point(.03,0,1.536),.482);
  site.lamp(lamp.applyAxisAngle(up,.482).add(pier.position));
  wildBank(bank,level,[-11,.2],[2.6,10.5],428,433,true);
  site.add(bank);
  skiff(site,point(4.27,0,-1.647),-.51,.921,true,false);
  const far = plantedHill(site,point(19,0,-23),13,7,1.741,67,true);
  const floes = new Shapes();
  wildBank(floes,far,[5,21],[-24,-14],463,1512,true);
  for (let index = 0; index < 162; index++) {
    const across = random(-12.11,18.06);
    const depth = random(-11.69,10.271);
    const origin = point(across,.016+random(0,.035),depth);
    if (abs(depth-1.49+.47*across)<1.17 && abs(across)<4.5) continue;
    const radius = .079+.798*random()**3;
    const shade = tint(rgb(0xb1c3cc),random(.79,1.08));
    const corners = Array.from({length:16},(_,step)=>origin.clone().add(radial(step*tau/16,radius*random(.646,1.11),random(-.017,.019))));
    for (let side = 0; side < corners.length; side++) {
      const first = corners[side];
      const last = corners[(side+1)%corners.length];
      polygon(floes,[origin,first,last],tint(shade,random(.952,1.08)),surface.ice);
      polygon(floes,[first,last,point(last.x,-.041,last.z),point(first.x,-.041,first.z)],tint(shade,.639),surface.ice);
    }
  }
  const ice = site.add(floes);
  site.tick(time => { ice.position.x = .216*sin(time*.056); ice.position.z = .116*cos(time*.118); });
}

function waterfowl(site,origin,turn,size,flight) {
  if(!flight)return dabblingGoose(site,origin,turn,size);
  const feathers = new Shapes();
  const body = rgb(0xb9ab92);
  const wing = rgb(0x695c50);
  const crown = rgb(0x3d3733);
  feathers.oval(point(),.311,.137,.144,body,surface.feather,14,9);
  feathers.oval(point(-.02,.059,0),.253,.093,.139,wing,surface.feather,11,7);
  const head = point(flight ? -.71 : -.387,flight ? .103 : .39,0);
  const neck = curve(point(-.196,.016,0),point(-.359,flight ? .076 : .163,0),head,9);
  feathers.tube(neck,part=>.069-.036*sin(part*PI*.766),crown,surface.feather,8);
  feathers.oval(head,.099,.074,.068,crown,surface.feather,10,7);
  feathers.oval(head.clone().add(point(-.018,-.017)),.067,.027,.069,paper,surface.feather,9,5);
  feathers.tube([head.clone().add(point(-.076,0)),head.clone().add(point(-.198,-.022))],part=>.034-.023*part,cinnabar,surface.feather,7);
  for (const side of [-1,1]) {
    feathers.oval(head.clone().add(point(-.039,.016,side*.06)),.009,.009,.009,tar,surface.feather,5,4);
    for (let tail = 0; tail < 4; tail++) {
      tuft(feathers,point(.207,.026,side*.0173*tail),PI/2+.044*tail*side,.048,.183,.047,wing,surface.feather,0);
    }
  }
  const goose = site.add(feathers,origin,turn,size);
  if (!flight) site.eddies.push([goose.position,.475]);
  const wings = [];
  if (flight) {
    for (const side of [-1,1]) {
      const plumes = new Shapes();
      plumes.sheet(10,18,(part,rise) => point(-.167+.206*rise+.103*rise*rise+part*(.386-.283*rise**3),.112*sin(PI*rise),side*(.043+.857*rise)),
        (part,rise)=>blend(body,crown,.21+.719*rise+.122*part),surface.feather);
      for (let quill = 0; quill < 12; quill++) {
        const offset = quill/12;
        const start = point(.046+.158*offset,.092*sin(PI*offset),side*(.148+.687*offset));
        const end = start.clone().add(point(.225-.122*offset,-.044,.187*side*offset));
        polygon(plumes,[start,start.clone().add(point(.007,0,.09*side)),end.clone().add(point(0,0,.061*side)),end],tint(wing,1.08-.531*offset),surface.feather);
      }
      const mesh = plumes.mesh(site.material);
      goose.add(mesh);
      wings.push(mesh);
    }
  }
  const phase = random(0,tau);
  site.tick(time => {
    if (flight) {
      const rhythm = time*3.681+phase;
      const beat = .146 + .694*sin(rhythm)*(.56+.44*sin(rhythm*.146));
      wings[0].rotation.x = beat;
      wings[1].rotation.x = -beat;
      const passage = (time*1.137+(size<.8 ? 3.5 : 24))%48-24;
      goose.position.x = origin.x-passage;
      goose.position.z = origin.z+sin(passage*.135)*2.15;
      goose.position.y = max(.442,origin.y + .21*sin(rhythm*.414) + 1.6*sin(.154*passage+1.81));
    } else {
      goose.position.y = origin.y+.021*sin(phase+time*1.361);
      goose.rotation.y = turn+.19*sin(phase+time*.241);
      goose.position.x = origin.x+.513*sin(time*.136+phase);
    }
  });
}

function buildShoals(site) {
  const bank = new Shapes();
  for (const [across,depth,width,length,weight] of [[-8.914,5.23,6.81,4.56,.234],[8.141,-.33,6.73,3.951,.217],[-4.21,-8.976,8.66,3.77,.259],[-2.766,9.694,4.936,1.031,.107]]) {
    const level = hill(bank,point(across,-.023,depth),width,length,weight,rgb(0xc99e67),false,51);
    for (let bunch = 0; bunch < 562; bunch++) {
      const column = across + random(-width,width);
      const away = depth + random(-length,length);
      const height = level(column,away);
      if (height < -.068) continue;
      const root = point(column,height-.013,away);
      const cover = noise(column*.78,away*.89);
      if (cover > .52 && abs(column)>3.1 || column < -2.8 && depth>7) {
        const count = 1+floor(4*cover);
        for (let stem = 0; stem < count; stem++) {
          const scale = random(.457,1.141)*(1.027+.628*cover)*(depth>7?.668:1);
          plume(bank,root.clone().add(radial(stem*2.1,.152)),scale,true);
        }
      } else if (cover>.34) grasses(bank,root,random(.079,.328),6,autumn);
      if (bunch%13===0) crag(bank,root,random(.05,.328),random(.053,.174),.208,limestone,9);
    }
  }
  const driftwood = curve(point(2.099,.019,1.731),point(3.287,.47,1.418),point(5.086,.157,.441));
  bank.tube(driftwood,part=>.067+.12*part,tint(bamboo,.631),surface.bark,9);
  bank.tube([driftwood[4],point(3.181,.571,1.421),point(3.679,.79,1.566)],part=>.078*(1-.922*part),bamboo,surface.bark,6);
  site.add(bank);
  for (let index = 0; index < 12; index++) {
    const across = (index-5.41)*1.743;
    waterfowl(site,point(across,1.39+.221*abs(across)+random(-.27,.27),-12.54-abs(across)*.706),-.624,random(.841,1.269),true);
  }
  for (let index=0;index<9;index++) {
    const across = (index-4.139)*2.58;
    waterfowl(site,point(across,5.914+.19*abs(across)+random(-.18,.2),-35.913-abs(across)*.596),-.274,.755,true);
  }
  for (const [across,depth,turn] of [[-.42,2.719,-.31],[.68,1.687,.416],[-2.147,-.71,2.74],[-1.97,-2.31,2.14],[2.58,2.914,-1.03],[1.743,3.356,-.48]]) {
    waterfowl(site,point(across,.119,depth),turn,random(.874,1.14),false);
  }
}

function buildPassage(site) {
  const index = site.index;
  const foreground = new Shapes();
  if (index === 0) {
    const level = plantedHill(site,point(18.2,0,-16),6.62,5.528,1.624,33);
    pagoda(site,point(18.22,level(18.22,-16)-.195,-16),.726,4);
    skiff(site,point(24.19,0,4.63),-.498,1.058,true);
    skiff(site,point(30.42,0,-8.97),.814,.819,false,false);
    for (const side of [-1,1]) {
      const across = 31.86+side*2.21;
      foreground.rod(point(across,-.25,8.1),point(across,2.813,8.1),.049,bamboo);
    }
    dryingNet(foreground,point(29.65,2.682,8.1),point(34.07,2.637,8.1),1.67);
  } else if (index === 1) {
    const level = plantedHill(site,point(27.33,0,-3.28),8.7,6.76,1.159,29);
    for (const [across,depth,tone] of [[21.89,-3.74,autumn],[25.615,-.44,maple],[29.629,-1.14,maple],[32.38,-4.63,autumn]]) {
      spreadingTree(foreground,point(across,level(across,depth)-.082,depth),random(4.5,6.779),tone,.544);
    }
    wildBank(foreground,level,[17,38],[-5,4.41],773,7761);
    const path = part => point(16.09+part*23,.427+.213*sin(part*8.181),4.99+1.673*sin(part*5.716));
    const deck = part => path(part).add(point(0,0,.62));
    for (let plank=0;plank<116;plank++) slab(foreground,path(plank/115),.196,.093,1.246,tint(teaWood,random(.837,1.179)));
    for (let post=0;post<=16;post++) {
      const base = deck(post/16);
      const high = base.clone().add(point(0,post%4===1?1.78:.627));
      foreground.rod(point(base.x,-.3,base.z),high,.047,cypress);
      if (post%4===1) {
        const lamp = high.clone().add(point(.293,-.356));
        foreground.rod(high,high.clone().add(point(.43)),.033,teaWood);
        lantern(foreground,lamp,1.179);
      }
      if (post) rope(foreground,deck((post-1)/16).add(point(0,.569)),base.add(point(0,.569)),.291,.018,hemp);
    }
    skiff(site,point(28.134,0,8.18),.039,.81,true,false);
  } else if (index === 2) {
    const level = plantedHill(site,point(20.4,0,-6.59),8.622,7.38,1.518,43);
    riversideHouse(site,point(23.883,1.124,-4.931),-.538,1.111,{levels:1,lit:true});
    bambooGrove(foreground,point(19.8,.46,.43),5.69,31,2.286);
    wildBank(foreground,level,[12,29],[-9,3],319,99);
    skiff(site,point(27.21,0,6.316),-.338,.871,true);
  } else if (index === 3) {
    const procession = new Shapes();
    for (let index=0;index<52;index++) {
      const part = (index+random(0,.86))/52;
      const lamp = point(13+part*23+random(-1.311,1.311),.073,7.231-29*part+2.772*sin(part*12.431)+random(-1.127,1.127));
      const size = random(.678,1.252);
      procession.oval(lamp,.139*size,.091*size,.139*size,walnut,surface.timber,9,5);
      turnware(procession,lamp,[[.048,.074],[.116,.086],[.205,.081]],latticeLight,surface.flame,8);
      for (let petal=0;petal<8;petal++) tuft(procession,lamp,petal*PI*.25,.046,.141,.147,petal%2?cinnabar:gold,surface.petal,0);
    }
    const lights = site.add(procession);
    site.tick(time=>lights.position.set(.732*sin(time*.097),.018*sin(time*1.193),.477*sin(time*.138)));
    skiff(site,point(20.234,0,-.43),-.641,.815,false,false);
  } else if (index === 4) {
    const level = plantedHill(site,point(31.657,0,-6.209),6.76,4.427,1.119,15,true);
    wildBank(foreground,level,[23,39],[-8,0],363,673,true);
    for (const [across,away,size] of [[29.425,-4.58,6.31],[32.612,-6.524,8.57],[34.82,-4.86,5.671]]) {
      spreadingTree(foreground,point(across,level(across,away),away),size,thicket,-1.32,true);
    }
    for (let index=0;index<39;index++) {
      const across=random(16,34);
      const base = point(across,.062,random(5,13));
      const radius = random(.06,.361);
      foreground.oval(base,radius,.039,.68*radius,rgb(0xb5cacf),surface.ice,8,4);
    }
  } else if (index === 5) {
    const level = plantedHill(site,point(33.35,0,-5.6),8.48,9.839,3.17,43,true);
    wildBank(foreground,level,[23,42],[-12,6],729,747,true);
    const west = plantedHill(site,point(16.77,0,5.431),6.4,4.91,1.931,27,true);
    wildBank(foreground,west,[12,24],[2,12],289,182,true);
    stoneBridge(site,point(25.39,.235,3.184),.541,1.529);
    pagoda(site,point(32.461,level(32.461,-5.116)-.3,-5.116),.713,3,false);
    for (let index=0;index<8;index++) site.mist.push([point(17+index*2.49,.81,2.3+random(-5,8)),1.633,3.49]);
  } else if (index === 6) {
    const level = plantedHill(site,point(20.4,0,-7.821),9,7.29,1.639,19);
    wildBank(foreground,level,[13,31],[-9,3],682,134);
    riversideHouse(site,point(22.52,1.08,-4.46),.746,1.093,{levels:1,lit:false});
    spreadingTree(foreground,point(18.88,1.13,-3.78),6.33,blossom,1.34,false,true);
    skiff(site,point(30.38,0,6.037),.476,.962,false,false);
    for (let index=0;index<266;index++) plume(foreground,point(random(28.3,37.82),-.108,random(-4.17,-.139)),random(.338,1.678),true);
  } else {
    for (let index=0;index<350;index++) {
      const part = random();
      const root = point(10.82+part*12.61,-.065,random(7.76,11.53)+2.413*sin(part*3.917));
      plume(foreground,root,random(.38,1.693)*(1.31-.623*part),true);
    }
    for (let index=0;index<86;index++) {
      const foot = point(random(12,19.6),.03,random(-14.53,-2.694));
      crag(foreground,foot,random(.572,1.173),random(.132,.638),.729,limestone,11);
    }
    skiff(site,point(28.14,0,-.841),.391,.845,false,false);
  }
  site.add(foreground);
}
