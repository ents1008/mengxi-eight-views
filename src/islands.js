function miniature(site,base,turn,size,make) {
  const frame = new THREE.Group();
  frame.position.copy(base);
  frame.rotation.y = turn;
  frame.scale.setScalar(size);
  site.scene.add(frame);
  const project = pos=>pos.clone().multiplyScalar(size).applyAxisAngle(up,turn).add(base);
  const little = {
    ...site,scene:frame,eddies:[],mist:[],
    get rang(){return site.rang;},
    get film(){return site.film;},
    lamp(pos){return site.lamp(project(pos));},
    add(work,at=point(),yaw=0,scale=1){
      const mesh = work.mesh(site.material);
      mesh.position.copy(at);
      mesh.rotation.y=yaw;
      mesh.scale.setScalar(scale);
      frame.add(mesh);
      return mesh;
    },
  };
  make(little,point());
  for(const [location,power] of little.eddies)site.eddies.push([project(location),power*size]);
  for(const [location,width,height] of little.mist)site.mist.push([project(location),width*size,height*size]);
}

function woodedPier(site,base,turn,width,depth,lamps=1) {
  const work = new Shapes();
  jetty(work,point(),width,depth);
  for(let index=0;index<lamps;index++){
    const direction = index%2?1:-1;
    const across = direction*(width*.5-.19);
    const foot = point(across,-.318,-depth*.37);
    const top = foot.clone().add(point(0,1.91));
    const arm = top.clone().add(point(-direction*.463,-.06));
    const paper = arm.clone().add(point(0,-.339));
    work.rod(foot,top,.054,walnut,surface.bark,9);
    work.rod(arm,top.clone().add(point(direction*.143,-.06)),.039,teaWood);
    work.rod(arm,paper,.009,hemp,surface.rope,4);
    lantern(work,paper,.832);
    site.lamp(paper.clone().applyAxisAngle(up,turn).add(base));
  }
  const pier = site.add(work,base,turn);
  pier.userData.pier=[width,depth];
  site.touch(pier,"light");
  return (across,front=1)=>point(across*width*.5,.171,front*(depth*.5-.108)).applyAxisAngle(up,turn).add(base);
}

function villageLots(layout,width,depth){
  return layout.map(([side,lift,away,turn,size,levels])=>{
    const base=point(side,lift,away);
    const center=point(0,0,.247*size).applyAxisAngle(up,turn).add(base);
    return {...platform(center,turn,(width+.412)*size,(depth+.964)*size),base,size,levels,width,depth};
  });
}

function waterOnly(...banks){
  return (pos,radius)=>banks.every(bank=>bank.level(pos.x,pos.z)<-.043*radius-.012);
}

function stonePlinth(work,bank,base,width,depth,level){
  let bottom=base.y;
  for(const side of [-.5,0,.5])for(const end of [-.5,0,.5]){
    const ground=bank.level(base.x+width*side,base.z+depth*end);
    bottom=min(bottom,ground-.064);
  }
  const course=tint(limestone,.76);
  dressed(work,point(base.x,(bottom+level-.078)*.5,base.z),width,level-.078-bottom,depth,course,surface.ashlar,.021);
  dressed(work,point(base.x,level-.042,base.z),width+.064,.084,depth+.064,limestone,surface.ashlar,.015);
  return point(base.x,level,base.z);
}

function sailBeyondBridge(site){
  const work=new Shapes();
  for(const side of [-1,1]){
    const hull=(part,rise)=>{
      const longitudinal=2*part-1;
      return point(longitudinal*(3.066+.596*rise),-.224+rise*(.916+.518*longitudinal**4),side*(.417+.409*rise)*(1-longitudinal**2));
    };
    work.sheet(18,4,hull,walnut,surface.timber);
    work.tube(Array.from({length:19},(_,index)=>hull(index/18,1)),.068,teaWood);
  }
  fanSail(work,-.791,1,6,false,true);
  rope(work,point(-3.553,1.123),point(-.69,6.042),.162,.031,hemp);
  work.sheet(9,12,(part,rise)=>point(.584+1.79*part,.692+.717*sin(rise*PI),.681*cos(rise*PI)),bamboo,surface.thatch);
  const boat=site.add(work,point(-.646,0,-8.137),-.658,.161);
  boat.userData.vessel="distant";
  site.tick(time=>{
    const drift=sin(.086*time-.913);
    boat.position.set(-.713+.63*drift,.008*sin(1.324*time),-8.137+.57*drift);
    boat.rotation.z=.014*sin(.762*time);
  });
}

function returnToPort(site) {
  const left = bankGarden(site,-4.819,-.57,2.687,3.07,1.26,{ridge:.241,open:pos=>pos.x> -2.78||pos.z>-.8&&pos.z<.38&&pos.x>-4.8||pos.z>.245&&abs(pos.x+4.632)<.54});
  const right = bankGarden(site,2.623,-1.26,2.346,2.403,1.018,{ridge:-.23,open:pos=>pos.x<.723||pos.x<2.73&&pos.z>-.87&&pos.z<.076});
  const garden = new Shapes();
  const tree = new Shapes();
  random = stream(57721);
  oldTree(tree,left.floorAt(-4.725,-1.431,-.061),5.394,-1,evergreen);
  oldTree(tree,left.floorAt(-5.669,-.153,-.057),2.16,-1,willowGreen);
  cloudPine(tree,right.floorAt(3.33,-1.84),2.163,.47);
  brushwood(garden,right.floorAt(1.836,-1.657),1.57,boxwood);
  lakeStone(garden,left.floorAt(-5.89,.386,-.18),1.582,.436);
  lakeStone(garden,right.floorAt(3.938,-1.06,-.16),1.294,-.263);
  bankStairs(garden,left,point(-4.862,.123,2.409),point(-4.551,1.367,.01),12,.981,.126);
  stoneLamp(garden,left.floorAt(-3.951,1.341,-.081),.561);
  const bridgeFoot=stonePlinth(garden,right,right.floorAt(1.362,.292),.407,.396,.581);
  stoneLamp(garden,bridgeFoot.add(point(0,.069)),.65);
  site.add(tree);
  moonBridge(site,point(-1.073,.052,-.163),.128,.958);
  const cleat = woodedPier(site,point(1.536,.412,1.791),-.114,2.839,1.062,1);
  const junk = buildBoat(site,{base:point(4.081,.004,3.166),turn:.372,size:.688});
  mooring(site,junk,point(-3.57,.993,-.368),cleat(0),()=>site.film===undefined?1:smooth(135.48,136.42,site.film));
  const water = waterOnly(left,right);
  waterLilies(garden,point(-5.18,0,2.532),1.034,31,false,water);
  waterLilies(garden,point(-2.711,0,1.752),.85,24,false,water);
  waterLilies(garden,point(4.8,0,-.367),.942,28,false,water);
  waterLilies(garden,point(-6.859,0,.604),.689,16,false,water);
  waterLilies(garden,point(-5.863,0,2.196),.42,8,true,water);
  waterLilies(garden,point(2.661,0,.973),.72,13,false,water);
  for(const [side,depth,size] of [[-5.822,1.043,.928],[-3.624,.712,.946],[-3.491,-1.969,1.279],[-6.035,-.989,.797],[2.596,.17,.875],[3.567,.014,.954],[1.339,-1.142,.78],[-3.853,1.49,.6],[-5.291,1.713,.57],[-6.25,.762,.86],[1.349,-.257,.79],[2.313,.568,.61]]){
    brushwood(garden,(side<0?left:right).floorAt(side,depth,-.047),size,boxwood,8);
  }
  site.add(garden);
  reedsAndBirds(site,2);
  sailBeyondBridge(site);
}

function fishingVillage(site) {
  const lots = villageLots([[-3.67,1.285,-1.647,.147,.659,2],[.018,1.57,-2.223,-.086,.639,2],
    [3.513,1.097,-.959,-.416,.61,1],[-.319,1.183,1.019,.054,.615,1]],3.74,2.94);
  const mill = {base:point(-3.968,1.006,1.823),turn:.178,size:.681};
  const millRun=platform(point(mill.base.x,-.26,2.32),mill.turn,2.68,1.92);
  const bank = bankGarden(site,.266,-.791,6.926,4.17,1.376,{ridge:.096,plots:[...lots,millRun],open:pos=>pos.z>1.64&&abs(pos.x)<2.18||pos.z>1.28&&pos.x>2.08&&pos.x<4.784});
  const yard = new Shapes();
  for(const lot of lots){
    const {base,turn,size}=lot;
    riversideHouse(site,base,turn,size,{...lot,bank,plaster:base.z<0});
    if(base.z>0||base.x<-.1)site.lamp(point(1.406,1.421,2.153).multiplyScalar(size).applyAxisAngle(up,turn).add(base));
  }
  site.mill = mill;
  miniature(site,mill.base,mill.turn,mill.size,riverWheel);
  const cleat = woodedPier(site,point(1.517,.41,3.206),.122,4.538,1.12,1);
  oldTree(yard,bank.floorAt(4.553,-2.747,-.068),4.013,1,yellowWood);
  oldTree(yard,bank.floorAt(-5.78,-.46),3.14,-1,evergreen);
  bankStairs(yard,bank,point(-.171,.456,3.074),point(-.241,1.223,2.317),7,1.04,.023);
  for(const [across,depth] of [[1.645,1.821],[-1.849,1.661],[2.082,.64],[5.267,.848],[-5.199,-1.851]]){
    brushwood(yard,bank.floorAt(across,depth),.796,boxwood,8);
  }
  for(const across of [2.618,4.555])yard.rod(bank.floorAt(across,1.74,-.16),point(across,1.984,1.74),.039,teaWood);
  dryingNet(yard,point(2.618,1.902,1.74),point(4.555,1.902,1.74),1.128);
  const pool=platform(mill.base,mill.turn,2.52*mill.size,2.08*mill.size);
  const afloat=waterOnly(bank);
  waterLilies(yard,point(-5.447,0,1.702),.942,19,false,(pos,radius)=>pool.edge(pos.x,pos.z)>radius&&afloat(pos,radius));
  site.add(yard);
  const launch=skiff(site,point(3.59,0,4.359),.313,.686,true,true);
  const punt=skiff(site,point(-1.347,0,4.586),-.147,.573,false,false);
  mooring(site,launch,point(-2.372,.752,0),cleat(1/3));
  mooring(site,punt,point(2.372,.752,0),cleat(-1));
  reedsAndBirds(site,3);
}

function templeCenser(work,hill){
  const foot=hill.floorAt(-.481,1.369);
  const level=max(foot.y+.19,hill.level(foot.x,foot.z-.326)+.071);
  const stone=stonePlinth(work,hill,foot,.696,.594,level);
  const at=(height,across=0,depth=0)=>stone.clone().add(point(across,height,depth));
  const bronze=rgb(0x655941),worn=rgb(0x988258),patina=rgb(0x475748);
  for(let leg=0;leg<3;leg++){
    const alongLeg=(radius,height)=>stone.clone().add(radial(.23+leg*tau/3,radius,height));
    const toe=alongLeg(.211,.014);
    work.oval(toe,.047,.019,.044,bronze,surface.bronze,12,5);
    work.tube([toe,alongLeg(.189,.038),alongLeg(.178,.09),alongLeg(.182,.165)],
      part=>.023+.017*cos(PI*part)**2,bronze,surface.bronze,9);
    work.oval(alongLeg(.184,.148),.051,.041,.049,patina,surface.bronze,12,6);
  }
  turnware(work,stone,[[.105,0],[.109,.112],[.126,.169],[.163,.221],[.204,.252],[.245,.26],
    [.273,.249],[.302,.22],[.32,.226],[.328,.269],[.345,.271],[.351,.26],[.351,.239],[.337,.233],[.297,.206]],
    (around,rise)=>blend(bronze,patina,.57*noise(3.1*cos(tau*around),3.1*sin(tau*around)+rise*4)),surface.bronze,40);
  for(const [height,radius] of [[.192,.246],[.264,.255],[.338,.27]])ringLine(work,at(height),radius,.006,worn,surface.bronze);
  for(const side of [-1,1]){
    const handle=curve(at(.232,side*.248),at(.256,side*.382),at(.378,side*.339),9);
    handle.push(...curve(handle.at(-1),at(.444,side*.284),at(.333,side*.254),9).slice(1));
    work.tube(handle,.016,bronze,surface.bronze,9);
  }
  turnware(work,stone,[[.296,.21],[.305,.156],[.311,.071],[.312,0]],rgb(0x82796a),surface.stone,32);
  const origin=at(.531);
  for(const sign of [-1,0,1]){
    const tip=origin.clone().add(point(.039*sign,-.019*abs(sign),.009*sign));
    work.rod(at(.304,.023*sign),tip,.0046,rgb(0x824834),surface.timber,6);
    work.oval(tip,.0053,.008,.0053,rgb(0xc87846),surface.ashlar,7,4);
  }
  return origin;
}

function eveningTemple(site) {
  const path = pos=>abs(pos.x-.77-.439*sin(pos.z*1.74))<.916 && pos.z>-.47;
  const hill = bankGarden(site,.251,-.384,6.35,4.003,2.121,{ridge:-.21,open:path,crags:1.17});
  const slope = new Shapes();
  const altar = point(.704,1.989,-.374);
  miniature(site,altar,-.088,1,bellHouse);
  oldTree(slope,hill.floorAt(-2.426,-.684,-.163),4.491,-1,persimmon);
  oldTree(slope,hill.floorAt(3.935,-.438,-.081),3.065,1,yellowWood);
  cloudPine(slope,hill.floorAt(-4.036,-1.746),3.412,-.39);
  cloudPine(slope,hill.floorAt(2.876,-2.241),3.063,-.306);
  lakeStone(slope,hill.floorAt(-4.342,.53,-.19),1.883,-.212);
  bambooGrove(slope,hill.floorAt(4.477,-1.038,-.234),2.16,11,.52);
  bankStairs(slope,hill,point(.734,.09,3.759),point(.706,2.389,1.063),14,1.264,.207);
  for(const [across,depth] of [[-.154,2.274],[1.661,1.533]]){
    const base=hill.floorAt(across,depth,-.018);
    stoneLamp(slope,base,.786);
    site.lamp(base.clone().add(point(0,.734)));
  }
  for(const [across,depth] of [[-2.091,1.365],[-1.238,2.189],[2.147,2.156],[3.389,1.964],[-4.568,1.057]]){
    brushwood(slope,hill.floorAt(across,depth),.851,evergreen,7);
  }
  site.mist.push([templeCenser(slope,hill),.143,1.43,false,"incense"]);
  const water=waterOnly(hill);
  waterLilies(slope,point(2.718,0,3.572),.93,24,false,water);
  waterLilies(slope,point(-4.286,0,2.694),1.032,23,false,water);
  site.add(slope);
  reedsAndBirds(site,2);
}

function rainLodge(site) {
  const hut=platform(point(.345,.951,-1.418),0,4.62,3.609);
  const veranda=platform(point(.371,.806,1.569),0,5.951,2.397);
  veranda.onPiles=true;
  const bank = bankGarden(site,-.72,-1.18,5.94,3.781,1.093,{plots:[hut,veranda],open:pos=>pos.x>2.983&&pos.z>.7});
  const room = new Shapes();
  const trees = new Shapes();
  oldTree(trees,bank.floorAt(-4.009,-1.694),4.431,-1,willowGreen,"willow");
  bambooGrove(trees,bank.floorAt(4.158,-1.596,-.26),4.181,24,.601);
  bambooGrove(trees,bank.floorAt(-1.123,-4.159,-.307),4.281,17,.474);
  site.add(trees);
  riversideHouse(site,hut.center,0,1.012,{width:4.03,depth:2.82,levels:1,bank,porch:true});
  jetty(room,point(.371,.852,1.437),5.884,2.227,true);
  dressed(room,point(.345,.967,.319),4.282,.133,.169,walnut);
  dressed(room,point(.345,.854,.272),4.18,.168,.163,teaWood);
  for(const across of [-2.143,-.616,1.226,2.831]){
    const root = point(across,.902,2.172);
    turnware(room,root,[[0,.139],[.055,.14],[.074,.124],[.085,.106],[.107,.113],[.137,.087]],limestone,surface.ashlar,16);
    room.rod(root.clone().add(point(0,.127)),root.clone().add(point(0,2.064)),.074,teaWood,surface.cedarPost,18);
    for(const lift of [.151,.171,1.646,1.782])ringLine(room,root.clone().add(point(0,lift)),.076,.008,brass);
    for(const sign of [-1,1]){
      room.tube(curve(root.clone().add(point(sign*.043,1.531)),root.clone().add(point(sign*.072,1.893)),root.clone().add(point(sign*.367,1.949))),.031,walnut,surface.timber,7);
      for(let layer=0;layer<3;layer++)dressed(room,root.clone().add(point(sign*(.079+.039*layer),1.81+layer*.064)),.136+.076*layer,.061,.192+.036*layer,layer===1?jade:teaWood);
    }
    if(across===-.616)continue;
    const lamp = root.clone().add(point(.182,1.476,.256));
    lantern(room,lamp,.962);
    const hanger=lamp.clone().add(point(0,.454));
    room.rod(lamp.clone().add(point(0,.274)),hanger,.009,hemp,surface.rope);
    room.rod(hanger,hanger.clone().add(point(0,0,-.268)),.023,walnut);
    site.lamp(lamp);
  }
  dressed(room,point(.345,2.935,2.172),5.711,.149,.19,walnut);
  for(const lift of [2.772,2.852])dressed(room,point(.345,lift,2.173),5.541,.029,.076,teaWood);
  for(let cell=0;cell<39;cell++){
    const side=.345+(.5+cell-19.5)*.141;
    for(const end of [-1,1])room.rod(point(side-end*.054,2.774,2.174),point(side+end*.054,2.849,2.174),.009,jade,surface.timber,5);
  }
  site.drains=[];
  tiledRoof(room,point(.345,2.824,1.55),6.393,2.701,.671,{hip:.26,sweep:.318,awning:true,drains:site.drains});
  dressed(room,point(.345,2.877,.17),5.301,.117,.159,inkTile,surface.slate);
  for(const side of [-1,1]){
    const lateral=.345+side*2.491;
    balustrade(room,point(lateral,.914,.416),point(lateral,.914,2.142),.517,6,teaWood);
    for(let slat=0;slat<33;slat++){
      const top=point(lateral,2.906-slat*.027,.414);
      room.rod(top,top.clone().add(point(0,0,1.156)),.012,bamboo,surface.reed,6);
    }
    for(const depth of [.487,.746,1.201,1.495])room.rod(point(lateral,2.052,depth),point(lateral,2.917,depth),.016,teaWood,surface.rope,6);
  }
  for(const across of [-1.213,teaOrigin.x]){
    const table = point(across,teaOrigin.y-.042,teaOrigin.z);
    teaTable(room,table);
    const top=table.clone().add(point(0,.042));
    if(across<0)readingDesk(room,top);
    else{
      const service=new Shapes();
      teaService(service,point(),1,true);
      site.add(service,top,0,teaScale).layers.set(7);
      const light=new Shapes();
      const stand=point(teaLamp.x,0,teaLamp.z);
      turnware(light,stand,[[0,.054],[.009,.054],[.013,.049],[.016,.039],[.024,.037],[.032,.047],[.037,.046]],walnut,surface.timber,36);
      turnware(light,stand,[[.036,.039],[.042,.043],[.047,.045],[.151,.045],[.156,.044],[.161,.039]],rgb(0xffc870),surface.flame,56);
      turnware(light,stand,[[.159,.044],[.166,.046],[.17,.039],[.17,.032],[.164,.029]],walnut,surface.timber,32);
      for(let rib=0;rib<8;rib++){
        const root=stand.clone().add(radial(rib*PI/4,.045,.035));
        light.rod(root,root.clone().add(point(0,.127)),.00156,walnut,surface.timber,6);
      }
      site.touch(site.add(light,top,0,teaScale),"light");
      const glow=site.lamp(teaPosition(teaLamp));
      glow.power=.242;
      teaCups.forEach(([side,away,level],index)=>{
        site.mist.push([teaPosition(point(side,level+12,away).multiplyScalar(.001)),.021*teaScale,.159*teaScale,index===1]);
      });
      site.mist.push([teaPosition(point(-.06,.086,.004)),.009*teaScale,.089*teaScale]);
    }
    const stool=point(across,.902,.774);
    turnware(room,stool,[[0,.192],[.019,.194],[.041,.162],[.137,.197],[.226,.153],[.244,.174],[.262,.21],[.262,0]],walnut,surface.timber,24);
    room.oval(stool.clone().add(point(0,.277)),.207,.035,.201,jade,surface.brocade,24,8);
    for(const lift of [.046,.222])ringLine(room,stool.clone().add(point(0,lift)),.164,.006,brass);
  }
  wicker(room,point(-1.95,.902,.836),.182,.284,true);
  wicker(room,point(2.531,.902,1.367),.211,.247,false);
  pierHead(room,point(3.344,1.184,2.441));
  lakeStone(room,bank.floorAt(3.559,-.047,-.16),1.681,-.167);
  const water=waterOnly(bank);
  waterLilies(room,point(-3.859,0,2.023),1.153,33,true,water);
  waterLilies(room,point(1.337,0,3.444),1.069,28,false,water);
  site.touch(site.add(room),"light");
  const launch=skiff(site,point(4.599,0,2.802),.817,.644,true,true);
  mooring(site,launch,point(-2.35,.748,0),point(3.408,1.039,2.519));
}

function moonGarden(site) {
  const moonFrame=point(-9.46,.653,2.37);
  const gate=platform(moonFrame,-.096,6.12,1.21);
  const bank=bankGarden(site,-8.624,2.08,5.566,2.348,.772,{
    plots:[gate],dry:true,density:.71,crags:.56,hedges:.43,
    open:pos=>abs(pos.x-moonFrame.x)<.84&&pos.z>moonFrame.z,
  });
  const garden = new Shapes();
  moonGate(site,moonFrame,-.096,.785);
  bankStairs(garden,bank,point(-9.638,.062,4.514),point(-9.498,.719,2.796),6,1.242,.018);
  oldTree(garden,bank.floorAt(-5.537,2.554,-.086),4.427,1,autumn);
  bambooGrove(garden,bank.floorAt(-11.911,3.073,-.157),2.746,12,.415);
  for(const [angle,span,count,height] of [[.96,.194,37,.792],[1.379,.132,24,.613],[1.73,.159,19,.458],[2.22,.147,27,.781]]){
    for(let stem=0;stem<count;stem++){
      const root=bank.at(angle+random(-span,span),random(.787,1.033));
      if(root.y<-.104||root.y>.178)continue;
      plume(garden,root.add(point(0,-.039)),height*random(.572,1.276),true);
    }
  }
  site.add(garden);
  skiff(site,point(-.419,0,1.363),-.317,.563,false,false);
}

function winterHarbour(site) {
  const cabinBase=point(-1.433,1.269,-.553);
  const cabinSize=.69;
  const cabin=platform(cabinBase,.153,3.86,3.413);
  const channel=(side,front)=>{
    const bend=front-.241;
    const center=2.536+.153*sin(bend)+.136*sin(.65*bend);
    const width=1.038+.293*smooth(.41,2.6,abs(bend))+.093*noise(front*2.3,side);
    const mottling=noise(side*3.21,front*3.87)-.5;
    return (abs(side-center)-width)*(.512+.16*mottling)+.115*mottling;
  };
  const bank = bankGarden(site,-1.713,-.691,4.477,3.845,1.387,{plots:[cabin],channel,snow:true,density:.38,hedges:.28,open:pos=>pos.x>.594||pos.z>1.011&&abs(pos.x+1.11)<.748});
  const refuge = bankGarden(site,4.72,-.346,1.907,2.298,.949,{channel,snow:true,density:.28,hedges:.31,open:pos=>pos.x<3.677});
  const snow = new Shapes();
  shoreIce(snow,bank);
  shoreIce(snow,refuge);
  riversideHouse(site,cabin.center,cabin.turn,cabinSize,{width:4.07,levels:1,depth:3.16,snow:true,plaster:false,bank});
  oldTree(snow,bank.floorAt(-4.361,.392),3.951,-1,evergreen,"bare");
  for(const [side,depth,height] of [[-4.878,-1.516,3.314],[-3.686,-3.15,4.042],[-1.016,-3.657,4.656],[.852,-3.143,3.38],[4.43,-.949,2.951],[5.347,.128,1.86]]){
    cloudPine(snow,(side>3?refuge:bank).floorAt(side,depth,-.114),height,random(-.529,.439));
  }
  moonBridge(site,point(2.536,.124,.241),.133,.636,false);
  for(const [side,front,size] of [[.21,1.69,.36],[.59,1.8,.23],[.814,1.293,.31],[1.117,1.166,.164],[.862,1.67,.132]]){
    splitRock(snow,bank.floorAt(side,front,-size*.36),size,size*.91,size*.88);
  }
  bankStairs(snow,bank,point(-1.111,.398,2.812),point(-1.211,1.349,1.063),9,.93,.05);
  const cleat=woodedPier(site,point(-.928,.343,3.167),.037,2.42,.82,1);
  site.lamp(point(4.07*.376,1.421,3.16/2+.683).multiplyScalar(cabinSize).applyAxisAngle(up,cabin.turn).add(cabin.center));
  site.add(snow);
  const ferry=skiff(site,point(-2.513,0,4.528),-.184,.49,false,false);
  mooring(site,ferry,point(-2.372,.752,0),cleat(-1));
  reedsAndBirds(site,3);
}

function mountainFair(site) {
  const lots = villageLots([[-2.166,2.364,.626,.208,.502,2],[1.851,2.376,.781,-.226,.491,2],
    [3.684,1.887,-1.738,-.427,.438,2],[-4.713,1.503,-1.128,.437,.401,1],
    [-4.423,1.218,1.353,.255,.384,1],[4.183,1.221,1.022,-.276,.411,1],[1.165,2.606,-1.799,-.157,.424,1]],3.331,2.839);
  const terrace=platform(point(-.977,2.657,-2.436),-.27,1.68,1.68);
  const firstStep=point(.064,.518,3.631),lastStep=point(.016,2.714,-.186);
  const grade=(side,front)=>{
    const part=clamp((firstStep.z-front)/(firstStep.z-lastStep.z));
    const path=mix(firstStep.x,lastStep.x,part)-.142*sin(tau*part);
    const edge=smooth(.576,1.013,abs(side-path));
    return mix(firstStep.y,lastStep.y,part)-.128+3.2*edge+3.2*smooth(.0,.48,lastStep.z-front);
  };
  const bank = bankGarden(site,-.227,-.624,7.051,4.225,2.782,{plots:[...lots,terrace],channel:grade,ridge:-.176,crags:1.07,open:pos=>abs(pos.x)<.83&&pos.z>-.6});
  const street = new Shapes();
  slab(street,terrace.center.clone().add(point(0,-.344)),1.767,.83,1.771,limestone,surface.stone);
  pagoda(site,terrace.center,.323,4,false);
  for(const lot of lots){
    const {base,turn,size}=lot;
    riversideHouse(site,base,turn,size,{...lot,bank,lit:false});
    if(base.z<0)continue;
    const sign=base.x<0?1:-1;
    const pole = point(sign*1.32*size,0,2.495*size).applyAxisAngle(up,turn).add(base);
    const glyph=base.x<-3?2:base.x<0?0:base.x<3?3:1;
    const cloth=[rgb(0x346262),rgb(0x933f2b),rgb(0x695335),rgb(0x654432)][glyph];
    const high=size*(lot.levels===2?2.83:2.21);
    street.rod(bank.floorAt(pole.x,pole.z,-.126),pole.clone().add(point(0,high+.043)),.019,teaWood);
    const cross=point(-sign*.83*size,0,0).applyAxisAngle(up,turn);
    const arm=pole.clone().add(point(0,high));
    street.rod(arm,arm.clone().add(cross),.015,teaWood);
    const start = street.details.length;
    street.sheet(8,11,(part,rise)=>arm.clone().addScaledVector(cross,.927*(sign>0?1-part:part)).add(point(0,-size*1.63*rise,rise*(.031*sin(part*6)+.038))),cloth,surface.banner,(part,rise)=>rise*.052);
    for(let offset=start+1;offset<street.details.length;offset+=4)street.details[offset]=(glyph+street.details[offset])*.25;
  }
  oldTree(street,bank.floorAt(-6.254,.161),3.588,-1,camellia);
  oldTree(street,bank.floorAt(5.677,-.413),4.322,1,camellia);
  cloudPine(street,bank.floorAt(-3.69,-3.186),4.255,-.42);
  bankStairs(street,bank,firstStep,lastStep,21,1.006,.142);
  for(const [side,depth,scale=1] of [[-.952,2.74],[-1.362,2.368],[.977,2.566],[1.671,2.651],[2.923,2.39],[-3.341,2.87,.61]]){
    const foot = bank.floorAt(side,depth,-.118*scale);
    splitRock(street,foot,.392*scale,.451*scale,.483*scale);
    brushwood(street,foot,.744*scale,boxwood,6);
  }
  waterLilies(street,point(-4.915,0,2.336),.926,28,false,waterOnly(bank));
  site.add(street);
  const cleat = woodedPier(site,point(.18,.468,3.984),-.036,2.9,.961,1);
  const punt = skiff(site,point(1.321,0,5.329),.145,.567,false,false);
  mooring(site,punt,point(-2.372,.752,0),cleat(0));
  reedsAndBirds(site,2);
}

function wildGeese(site) {
  const peninsulas = [[-2.44,-1.314,4.69,2.029,.814],[3.318,-1.939,3.359,1.625,.621],[-.796,3.948,1.976,.852,.302]];
  for(const [across,depth,width,length,height] of peninsulas){
    const dune = bankGarden(site,across,depth,width,length,height,{sand:true,dry:true,crags:.391,density:.82,hedges:.17});
    const reed = new Shapes();
    for(let cluster=0;cluster<21;cluster++){
      const center = dune.at(random(0,tau),random(.31,.861));
      const size = random(.39,depth>0?.86:1.157);
      for(let stalk=0;stalk<random(6,13);stalk++){
        const foot = center.clone().add(radial(random(0,tau),random(0,.412)));
        foot.y = dune.level(foot.x,foot.z)-.087;
        if(foot.y>-.092)plume(reed,foot,size*random(.45,1.25),true);
      }
    }
    if(across<0&&depth<0)oldTree(reed,dune.floorAt(-3.924,-1.337),3.578,-1,yellowWood);
    site.add(reed);
  }
  skiff(site,point(-3.969,0,2.592),-.473,.636,false,false);
  for(const [across,depth,turn] of [[-.93,1.453,.26],[.056,.957,-.043],[3.787,1.482,2.89],[4.989,.797,3.31],[5.862,1.812,3.643],[-1.964,1.777,.371]]){
    waterfowl(site,point(across,.092,depth),turn,random(.627,.934),false);
  }
  reedsAndBirds(site,8,true);
}
