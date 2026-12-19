function pagoda(site,base,scale,levels = 5,bright = true) {
  const work = new Shapes();
  let level = .31;
  for (let story = 0; story < levels; story++) {
    const width = 1.37 * .899**story;
    const next = level + 1.79*width;
    slab(work,point(0,level+.79*width,0),2.33*width,1.76*width,2.33*width,redBeam);
    for (const side of [-1,1]) {
      for (const end of [-1,1]) {
        const offset = point(side*width*1.2,level,end*width*1.2);
        work.rod(offset,offset.clone().add(point(0,1.724*width)),.096*width,redBeam);
        const paperTone = bright ? latticeLight : tint(paper,.733);
        slab(work,point(1.185*side*width,level+.86*width,.47*end*width),.041,.853*width,.49*width,paperTone,bright ? surface.window : surface.plaster);
        slab(work,point(.47*side*width,level+.86*width,1.185*end*width),.49*width,.853*width,.041,paperTone,bright ? surface.window : surface.plaster);
        for (const bar of [-1,0,1]) {
          slab(work,point((.47*side+.119*bar)*width,level+.866*width,1.22*end*width),.028*width,.92*width,.039,teaWood);
          slab(work,point(1.22*side*width,level+.866*width,(.47*end+.119*bar)*width),.039,.92*width,.028*width,teaWood);
        }
        for (const top of [.39,1.299]) {
          slab(work,point(.47*side*width,level+top*width,1.212*end*width),.692*width,.084*width,.068,teaWood);
          slab(work,point(1.212*side*width,level+top*width,.47*end*width),.068,.084*width,.692*width,teaWood);
        }
      }
    }
    slab(work,point(0,level+.14*width,0),width*2.917,width*.162,width*2.917,teaWood);
    tiledRoof(work,point(0,next-.256*width,0),width*4.35,width*4.35,width*(story === levels-1 ? 1.63 : .984),{
      hip: .998, sweep: .433*width, grand:true,trim:redBeam,sparse:true,
    });
    level = next + width*.331;
  }
  const spire = level+.57;
  work.rod(point(0,spire-.684),point(0,spire+1.5),.049,brass,surface.metal);
  for (let ring = 0; ring < 7; ring++) work.oval(point(0,spire+ring*.156),.29-.031*ring,.051,.29-.031*ring,brass,surface.metal,11,4);
  work.oval(point(0,spire+1.31),.149,.204,.149,gold,surface.metal);
  site.add(work,base,-.27,scale);
}

const millWheel={blades:16,speed:.162,inner:1.318,outer:1.791,halfWidth:.402};

function wheelPoint(angle,radius,depth,lead=0){
  return point(radius*sin(angle)+lead*cos(angle),-radius*cos(angle)+lead*sin(angle),depth);
}

function paddlePoint(angle,part,depth,face){
  return wheelPoint(angle,mix(millWheel.inner,millWheel.outer,part),depth,mix(.087,-.036,part)+face*.029);
}

function paddleContact(blade,waterline,direction){
  const crossing=Math.acos(clamp(waterline/Math.hypot(blade.x,blade.y)));
  return direction*crossing-Math.atan2(blade.x,-blade.y);
}

function riverWheel(site,base) {
  const work=new Shapes(),stand=new Shapes();
  const wear=craftStream(base,873);
  const pitch=tau/millWheel.blades;
  const rim=[[1.311,.321],[1.328,.304],[1.479,.304],[1.496,.321],[1.496,.404],[1.479,.421],[1.328,.421],[1.311,.404]];
  function board(vertex,tone,paddle=false){
    for(const sign of [-1,1]){
      if(paddle){
        work.sheet(4,4,(part,across)=>vertex(part,2*across-1,sign),
          (part,across)=>tint(tone,1-.274*smooth(.284,.923,part+.138*noise(across*7,part*3))),surface.decking);
      }else polygon(work,[vertex(0,-1,sign),vertex(1,-1,sign),vertex(1,1,sign),vertex(0,1,sign)],tone,surface.timber);
      polygon(work,[vertex(0,sign,-1),vertex(1,sign,-1),vertex(1,sign,1),vertex(0,sign,1)],tint(tone,.76),surface.timber);
      const end=sign>0?1:0;
      polygon(work,[vertex(end,-1,-1),vertex(end,1,-1),vertex(end,1,1),vertex(end,-1,1)],tint(tone,paddle&&end?.63:.83),surface.endgrain);
    }
  }
  for(let index=0;index<millWheel.blades;index++){
    const angle=index*pitch;
    board((part,edge,face)=>paddlePoint(angle,part,edge*millWheel.halfWidth,face),tint(bamboo,wear(.701,.873)),true);
    for(const side of [-1,1]){
      const oak=tint(cedar,wear(.787,1.037));
      const section=(corner,part)=>{
        const [radius,depth]=rim[corner%rim.length];
        return wheelPoint(angle+(part-.5)*(pitch-.003),radius,side*depth);
      };
      work.sheet(8,4,(across,part)=>section(Math.round(8*across),part),oak,surface.timber);
      for(const end of [0,1])polygon(work,rim.map((_,corner)=>section(corner,end)),tint(oak,.59),surface.endgrain);
      const peg=depth=>wheelPoint(angle,1.409,side*depth,.063);
      work.rod(peg(.417),peg(.441),.039,walnut,surface.endgrain,9);
      work.rod(peg(.44),peg(.449),.019,tint(brass,.617),surface.metal,8);
      if(index%2===0){
        board((part,edge,face)=>wheelPoint(angle,part?1.391:.213,side*.313+edge*.049,face*(part?.051:.078)),tint(teaWood,wear(.83,1.146)));
      }
    }
  }
  work.rod(point(0,0,-.901),point(0,0,.901),.121,teaWood,surface.timber,18);
  work.rod(point(0,0,-.386),point(0,0,.386),.258,cedar,surface.timber,24);
  for(const side of [-1,1]){
    const shaft=depth=>point(0,0,side*depth);
    work.rod(shaft(.343),shaft(.391),.274,cypress,surface.endgrain,24);
    work.rod(shaft(.391),shaft(.431),.217,walnut,surface.timber,24);
    work.rod(shaft(.426),shaft(.459),.183,tar,surface.metal,20);
    work.rod(shaft(.879),shaft(.937),.138,cedar,surface.endgrain,18);
    work.rod(shaft(.933),shaft(.963),.047,tar,surface.metal,8);
    const frame=side*.735;
    for(const end of [-1,1]){
      const foot=point(.778*end,-1.242,frame);
      const stone=tint(limestone,wear(.591,.763));
      dressed(stand,point(foot.x,-1.833,frame),.523,.712,.448,stone,surface.ashlar,.037,wear(-.029,.029));
      dressed(stand,point(foot.x,-1.368,frame),.458,.241,.387,tint(stone,1.131),surface.ashlar,.026);
      dressed(stand,foot,.319,.1,.268,cypress);
      timberPost(stand,foot,point(end*.137,-.175,frame),.096,walnut,12);
      stand.rod(point(end*.535,-.837,frame),point(end*.535,-.837,frame+side*.153),.033,tar,surface.metal,8);
      stand.rod(point(end*.214,-.267,frame),point(end*.214,.229,frame),.021,tar,surface.metal,8);
    }
    dressed(stand,point(0,-.837,frame+side*.074),1.353,.124,.109,teaWood);
    dressed(stand,point(0,-.185,frame),.643,.159,.247,walnut);
    dressed(stand,point(0,.165,frame),.527,.101,.216,teaWood);
    stand.rod(shaft(.616),shaft(.865),.158,tint(brass,.49),surface.bronze,20);
  }
  const wheel=site.add(work,base);
  site.add(stand,base);
  const waterline=site.mill?site.mill.base.y/site.mill.size:base.y;
  const tip=paddlePoint(0,1,0,0);
  for(const side of [-1,1]){
    const angle=paddleContact(tip,waterline,side);
    const contact=paddlePoint(angle,1,0,0).add(base);
    site.eddies.push([contact,side>0?.492:.351]);
  }
  site.tick(time=>{wheel.rotation.z=time*millWheel.speed;});
}

function stoneLamp(work,base,scale = 1) {
  const above = level => base.clone().add(point(0,level*scale));
  const stone = tint(limestone,random(.77,1));
  const profile = [[-.114,.31],[.073,.318],[.108,.303],[.123,.268],[.16,.241],[.19,.182],[.242,.159],[.257,.179],[.287,.174],[.304,.15],[.509,.137],[.543,.175],[.58,.18],[.61,.251],[.664,.286],[.68,.287],[.716,.218]];
  turnware(work,base,profile.map(pair=>pair.map(value=>value*scale)),stone,surface.ashlar,12);
  dressed(work,above(.891),.284*scale,.354*scale,.284*scale,latticeLight,surface.window);
  for (const side of [-1,1]) for (const end of [-1,1]) {
    const axis = above(.683).add(point(.158*side*scale,0,.158*end*scale));
    work.rod(axis,axis.clone().add(point(0,.421*scale)),.032*scale,stone,surface.ashlar,8);
    for(const lift of [.759,1.029]){
      const endPoint=above(lift).add(point(.161*side*scale,0,.161*end*scale));
      work.rod(endPoint,above(lift).add(point(.161*side*scale)),.012*scale,walnut,surface.metal,6);
      work.rod(endPoint,above(lift).add(point(0,0,.161*end*scale)),.012*scale,walnut,surface.metal,6);
    }
  }
  for(const bearing of [0,PI/2,PI,-PI/2]){
    const center=above(.894).add(radial(bearing,.153*scale));
    const ring=Array.from({length:25},(_,index)=>center.clone().add(point(.095*cos(index*PI/12),.095*sin(index*PI/12)).multiplyScalar(scale).applyAxisAngle(up,bearing)));
    work.tube(ring,.012*scale,walnut,surface.metal,6,false);
  }
  turnware(work,base,[[1.062,.22],[1.071,.343],[1.091,.378],[1.131,.38],[1.151,.337],[1.204,.216],[1.284,.13],[1.317,.075],[1.351,.114],[1.41,.091],[1.478,.001]].map(pair=>pair.map(value=>value*scale)),stone,surface.ashlar,12);
}

function landingHitch(work,center,radius,thick,turns) {
  const wear=craftStream(center);
  const angle=wear(-.81,.83);
  const cord=tint(hemp,wear(.638,.946));
  const wrapAt=part=>center.clone().add(radial(angle+part*tau*turns,radius+thick*(.84+.16*sin(part*19)),
    (part-.5)*1.88*turns*thick+.32*thick*sin(part*13)));
  work.tube(Array.from({length:turns*20+1},(_,index)=>wrapAt(index/(turns*20))),thick,cord,surface.rope,7);
  const knot=(across,lift,away)=>point(across*thick,lift*thick,radius+away*thick).applyAxisAngle(up,angle).add(center);
  const end=knot(2.5,-turns-.8,2.4);
  work.tube([wrapAt(1),knot(1.9,turns,1.6),knot(2.4,1,2.64),knot(.4,-1,3),knot(-2,-turns,1.6),wrapAt(0)],thick*.92,cord,surface.rope,6);
  work.tube(curve(knot(-2.3,turns,.84),knot(-.4,0,4.5),end,9),thick,tint(cord,.851),surface.rope,6);
  const tip=end.clone().add(point(wear(-.041,.053),-wear(4,10)*thick,.037));
  work.tube(curve(end,end.clone().add(point(.036,-.03,.029)),tip,7),part=>thick*(.93-.34*part),cord,surface.rope,6);
  for(let strand=0;strand<4;strand++){
    const loose=tip.clone().add(radial(wear(0,tau),wear(.008,.023),wear(-.052,-.013)));
    work.tube(curve(tip,along(tip,loose,.49).add(point(.004,0,.005)),loose,4),part=>thick*(.24-.17*part),cord,surface.rope,4,false);
  }
}

function landingPile(work,cap,tie) {
  const wear=craftStream(cap);
  const radius=wear(.088,.101);
  const foot=point(cap.x+wear(-.038,.038),min(-.472,cap.y-1.158),cap.z+wear(-.031,.031));
  timberPost(work,foot,cap,radius,cypress,16);
  const cut=tint(teaWood,wear(.697,.981));
  turnware(work,cap,[[-.014,radius],[.002,radius*.967],[.006,radius*.87],[.006,.001]],cut,surface.endgrain,20);
  for(let split=0;split<3;split++){
    const angle=wear(0,tau);
    const tip=cap.clone().add(radial(angle,radius*.868,.0067));
    const root=cap.clone().add(radial(angle+.035,radius*wear(.19,.61),.0067));
    polygon(work,[root,tip,tip.clone().add(radial(angle+PI/2,wear(.002,.007)))],tar,surface.endgrain);
  }
  const hoop=cap.clone().add(point(0,wear(-.085,-.048)));
  turnware(work,hoop,[[0,radius*.96],[.004,radius*1.044],[.024,radius*1.044],[.027,radius*.964]],tint(tar,1.16),surface.metal,16);
  landingHitch(work,tie,radius,.013,wear()>.48?4:3);
}

function jetty(work,base,width,length,porch=false) {
  const count=Math.ceil(width/.197);
  const posts=Math.ceil(width/1.91);
  const spacing=width/posts;
  const distance=length*.5-.108;
  const deck=porch?length:length-.436;
  const at=(across,lift,away)=>base.clone().add(point(across,lift,away));
  const lumber=porch?teaWood:rgb(0x846047);
  const wear=craftStream(base,Math.round(width*1000));
  const joints=Array.from({length:count+1},(_,index)=>width*(index/count-.5)+(index&&index<count?wear(-.012,.012):0));
  for(let index=0;index<count;index++){
    const across=(joints[index]+joints[index+1])*.5;
    const breadth=joints[index+1]-joints[index]-wear(.005,.009);
    const lift=porch?0:wear(-.006,.004);
    const lengthAt=deck+(porch?0:wear(-.026,.021));
    const grain=wear(-.003,.003)/deck;
    const shade=tint(lumber,wear(.629,1.017));
    const face=(offset,away)=>point(offset,lift+.05,away).applyAxisAngle(up,grain).add(at(across,0,0));
    dressed(work,at(across,lift,0),breadth,.1,lengthAt,shade,surface.decking,wear(.004,.009),grain);
    for(const side of [-1,1]){
      const depth=side*(deck*.5-.073);
      for(const fore of [-1,1]){
        const head=face(breadth*.244*fore+wear(-.006,.006),depth+wear(-.008,.008));
        work.oval(head,.008,wear(.002,.004),.008,tint(tar,wear(.871,1.267)),surface.metal,7,3);
      }
      if(!porch&&wear()<.42){
        const start=side*(lengthAt*.5-.01);
        const offset=wear(-.34,.34)*breadth;
        const edge=face(offset,start).add(point(0,.0008));
        const end=face(offset+wear(-.009,.009),start-side*wear(.043,.159)).add(point(0,.0008));
        polygon(work,[edge,edge.clone().add(point(.004)),end],tint(tar,.62),surface.decking);
      }
    }
  }
  for (const side of [-1,1]) {
    dressed(work,at(0,-.129,side*(deck*.5-.073)),width+.04,.17,.132,walnut);
    for (let post = 0; post <= posts; post++) {
      const across=post*spacing-width*.5;
      const cap=at(across,.317+wear(-.028,.052),side*distance);
      if(porch){
        const root=at(across*.971,-.18,side*(distance-.035));
        timberPost(work,point(root.x+wear(-.032,.032),-.367,root.z+wear(-.03,.03)),root,.088,cypress,16);
        work.rod(root.clone().add(point(0,-.354)),root.clone().add(point(post===posts?-.287:.287,.013)),.044,walnut);
      }else{
        landingPile(work,cap,at(across,.171,side*distance));
        dressed(work,at(across,-.081,side*distance),.211,.26,.21,walnut,surface.timber,.012);
        if(post){
          const middle=across-spacing*.5;
          dressed(work,at(middle,-.013,side*distance),spacing-.184,.125,.209,tint(lumber,.804));
          for(const end of [-1,1])work.oval(at(middle+end*(spacing*.5-.165),.049,side*distance),.012,.005,.012,tar,surface.metal,8,3);
          if(side<0)rope(work,at(across-spacing+.094,.171,side*distance),at(across-.094,.171,side*distance),wear(.077,.113),.016,tint(hemp,.786));
        }
      }
      if(side>0)dressed(work,at(porch?across*.971:across,-.234,0),.13,.108,length-.096,teaWood,surface.decking);
    }
  }
}

function dryingNet(work,start,end,depth) {
  const seine=rgb(0x564b33);
  const line = (part,layer) => {
    const sag=sin(part*PI)**.818;
    const knots=sin(39.4*part+4.9*layer)+.596*sin(61.2*part-1.81*layer);
    const pos=along(start,end,part+layer*(.11-.22*part)+.014*sag*knots*layer);
    pos.y-=.055+depth*(.382*sag+layer*(.456+.583*sag+.059*sin(11.6*part))+.032*layer*knots);
    pos.z+=.193*layer*layer+sag*(sin(part*8)*.068+knots*layer*.084);
    return pos;
  };
  work.sheet(104,31,line,(part,layer)=>tint(seine,.65+.51*noise(part*28,layer*7)),surface.fishingNet);
  for(const layer of [0,1])work.tube(Array.from({length:105},(_,column)=>line(column/104,layer)),layer?.004:.009,seine,surface.rope,6);
  for(const side of [0,1]){
    work.tube(Array.from({length:31},(_,row)=>line(side,row/30)),.004,seine,surface.rope,6);
    const eye=line(side,0);
    landingHitch(work,eye,.045,.0074,3);
    const knot=line(side?.979:.021,0);
    work.tube(curve(eye.clone().add(point(0,-.024,.045)),knot.clone().add(point(0,.013,.031)),knot,8),.006,hemp,surface.rope,5);
  }
  for(let column=0;column<=21;column++){
    const part=column/21;
    const tip=line(part,1);
    const radius=.011+.009*noise(column*5.62,7);
    work.oval(tip.clone().add(point(0,-radius*1.54)),radius,radius*1.86,radius,tint(inkTile,.671),surface.metal,9,6);
    ringLine(work,tip.clone().add(point(0,-radius*.74)),radius,.0021,seine,surface.rope);
    if(column%3!==1)continue;
    const cork=line(part,0);
    const tangent=line(min(1,part+.015),0).sub(line(max(0,part-.015),0)).normalize();
    const sleeve=offset=>cork.clone().addScaledVector(tangent,offset);
    work.tube([sleeve(-.038),sleeve(-.027),sleeve(.026),sleeve(.038)],stage=>.014+.006*sin(stage*PI),tint(bamboo,.648+.284*noise(column*3.6,part)),surface.timber,12);
  }
}

function buildVillage(site) {
  const bank = new Shapes();
  const banks = [];
  for (const side of [-1,1]) {
    const levelAt = hill(bank,point(side*10.89,-.021,-9),7.718,18,.841,rgb(0x685637),true);
    banks.push([side,levelAt]);
    for (let index = 0; index < 4; index++) {
      const row = -2.26-index*5.276;
      const across = side*(7.411+.78*sin(index*4.84));
      const level = index > 1 ? 1.072 : .824;
      riversideHouse(site,point(across,level,row),-side*random(.371,.869),random(.87,1.082),{
        levels:index === 0 && side < 0 ? 1 : 2,plaster: (index+side)%3 !== 0,width:4.811,
      });
      if (index !== 0) riversideHouse(site,point(across+side*4.21,1.73,row-1.906),-side*.281,.84,{sparse:true,levels:2});
    }
    for (let index = 0; index < 124; index++) {
      const depth = random(-21,5);
      const across = side*(4.129+.031*(depth+9)**2+.24*sin(depth*1.643));
      crag(bank,point(across,.046,depth),random(.169,.658),random(.219,.717),random(.187,.75),limestone,9);
      grasses(bank,point(across,.211,depth),random(.185,.756));
    }
    spreadingTree(bank,point(side*9.27,.571,1.59),side > 0 ? 6.28 : 5.87,side > 0 ? autumn : thicket,-side*.62);
    jetty(bank,point(side*6.739,.456,2.32),5.317,1.249);
    for (let post = 0; post < 4; post++) {
      const top = point(side*(4.34+post*1.329),2.657,2.38);
      bank.rod(point(top.x,.48,top.z),top,.052,cypress);
      if (post%2 === 0) {
        const bulb = top.clone().add(point(.113,-.425,.004));
        lantern(bank,bulb,1.061);
        bank.rod(top,bulb.clone().add(point(0,.329)),.024,teaWood);
        site.lamp(bulb);
      }
      if (post === 1) dryingNet(bank,top,top.clone().add(point(side*2.658,-.171,0)),1.306);
    }
  }
  for (const [side,levelAt] of banks) {
    wildBank(bank,levelAt,side<0 ? [-19,-4.131] : [4.131,19],[-22,9.63],754,593+side);
    for (let tree = 0; tree < 13; tree++) {
      const across = side*random(14.36,17.521);
      const depth = random(-17.77,2.26);
      const foot = point(across,levelAt(across,depth)-.082,depth);
      if (foot.y>0) pine(bank,foot,random(3.57,8.61));
    }
  }
  stoneBridge(site,point(0,0,-4.93),-.114,1.12);
  riverWheel(site,point(-5.61,1.563,3.64));
  skiff(site,point(3.427,0,5.246),.476,1.015,true);
  skiff(site,point(-2.716,0,-1.723),-.871,.66,false,false);
  const steeple = plantedHill(site,point(4.346,0,-29),11,9,3.756,49);
  pagoda(site,point(4.38,steeple(4.38,-29)-.12,-29),.81,4);
  for (let index = 0; index < 28; index++) {
    const across = random(-1.54,1.48);
    const depth = random(-22,-9);
    const pos = point(across,.111,depth);
    bank.oval(pos,.091,.136,.091,latticeLight,surface.window,7,4);
    bank.rod(pos.clone().add(point(0,-.11)),pos.clone().add(point(0,-.061)),.137,teaWood);
  }
  site.add(bank);
}

function bellHouse(site,base) {
  const hall=new Shapes();
  templeTerrace(hall);
  templeFrame(hall,site,base);
  suspendBell(hall,site,base);
  site.add(hall,base);
}

function buildMonastery(site) {
  const ground = new Shapes();
  const base = point(2.127,1.241,.463);
  const rise = (across,depth) => {
    const path = -1.3 - .832*sin(depth*.458);
    const climb = .91 + .169*(2-depth);
    const bank = min(1.57,abs(across-path)*.419) * (.39+.76*noise(across*.45,depth*.39));
    const erosion = noise(across*.62,depth*.218);
    return climb+bank+noise(across*1.14,depth*.71)*.229-.276 - smooth(7+erosion*2.81,16,abs(across))*6 - smooth(13,18,-depth)*6-smooth(8.3,13,depth)*2.43;
  };
  ground.sheet(127,136,(part,row) => {
    const across = (part-.5)*32;
    const depth = -18+row*32;
    const height = rise(across,depth);
    const yard = max(abs(across-base.x)/2.99,abs(depth-base.z)/2.725);
    return point(across,mix(1.115,height,smooth(.77,1.41,yard)),depth);
  },rgb(0x4f5837),surface.slope);
  for (let step = 0; step < 41; step++) {
    const depth = 10.55 - step*.552;
    const across = -1.3-.832*sin(depth*.458);
    const height = 1.13+.169*(2-depth);
    const width = 2.081+.266*sin(step*.371);
    for (let stone = 0; stone < 3; stone++) {
      const shade = tint(limestone,random(.741,1.138));
      slab(ground,point(across+(stone-1)*width/3,height+random(-.024,.028),depth),width/3-.01,.303,.615,shade,surface.stone);
    }
    for (const side of [-1,1]) {
      const edge = across+side*(width/2+.16);
      const foot = point(edge,height,depth);
      if (step%8 === 5 && (side < 0 || step < 12)) {
        stoneLamp(ground,foot,.914);
        if (step < 16) site.lamp(foot.clone().add(point(0,.84)));
      } else {
        crag(ground,foot,.366,random(.185,.375),.434,rgb(0x737569),9);
        grasses(ground,foot.clone().add(point(0,.181)),random(.31,.691));
      }
    }
    for (let leaf = 0; leaf < 9; leaf++) {
      const start = point(across+random(-1.161,1.161),height+.176,depth+random(-.259,.264));
      tuft(ground,start,random(0,tau),.042,.104,.009,pick(autumn),surface.petal,0);
    }
  }
  for (let index = 0; index < 94; index++) {
    const across = random(-13,13);
    const depth = random(-13,7.5);
    if (across > -4.378 && across < 5.808 && depth > -6.5) continue;
    const root = point(across,rise(across,depth)-.223,depth);
    if (root.y > 0) pine(ground,root,random(3.02,9.42));
  }
  for (let index = 0; index < 750; index++) {
    const across = random(-9,10);
    const depth = random(-6.45,9.5);
    if (abs(across+1.3+.832*sin(depth*.458)) < 1.281 || abs(across-base.x) < 2.859 && abs(depth-base.z)<3.49) continue;
    const foot = point(across,rise(across,depth),depth);
    if (foot.y < -.05) continue;
    grasses(ground,foot,random(.18,.658));
    if (index%5===0) crag(ground,foot,.593,random(.176,.781),.531,limestone,10);
    if (index%8===0) foliage(ground,foot,.617,thicket,126);
  }
  spreadingTree(ground,point(-6.469,.324,5.07),7.372,maple,.726,false,true);
  spreadingTree(ground,point(7.83,1.177,1.65),7.56,autumn,-.304,false,true);
  spreadingTree(ground,point(-5.646,2.073,-2.197),6.72,maple,.066);
  bambooGrove(ground,point(7.14,.16,6.76),6.34,19,1.176);
  const fence = point(-.464,2.65,-6.968);
  slab(ground,fence,17.51,2.057,.377,rgb(0x953f2b),surface.plaster);
  tiledRoof(ground,fence.clone().add(point(0,1.037)),18.082,1.098,.334,{hip:.018,sweep:.183});
  wildBank(ground,rise,[-14,-4.55],[-12,12],987,4731);
  wildBank(ground,rise,[5.79,14],[-12,12],987,939);
  site.add(ground);
  bellHouse(site,base);
  pagoda(site,point(-2.723,2.7,-12.483),.737,4);
  const censer = new Shapes();
  const censerAt = point(-.355,1.044,3.188);
  turnware(censer,point(),[[0,.264],[.056,.268],[.126,.163],[.397,.108],[.454,.283],[.541,.332],[.618,.321],[.643,.361]],brass,surface.bronze,28);
  for (let stick=-1;stick<=1;stick++) {
    const end = point(stick*.058,1.108-.031*abs(stick));
    censer.rod(point(stick*.043,.561),end,.008,cinnabar,surface.bark,6);
    censer.oval(end,.011,.016,.011,latticeLight,surface.flame,6,4);
  }
  site.add(censer,censerAt);
  site.mist.push([censerAt.clone().add(point(0,1.129)),.238,2.191]);
}

function buildMarket(site) {
  const hillside = new Shapes();
  function level(across,depth) {
    const ridge = .99 + (3.46-depth)*.219 + .124*abs(across);
    const pass = abs(across-1.65*sin(depth*.287));
    const stream = 1.972*(1-smooth(.314,2.917,pass));
    const erosion = noise(across*.642,depth*.351);
    return ridge + .577*(noise(across*.36,depth*.52)-.46) - stream - 11*smooth(12.6+erosion*2.32,23,abs(across)) - 12*smooth(23,30,-depth) - 1.78*smooth(10,16,depth);
  }
  hillside.sheet(148,129,(part,rise) => {
    const across = (part-.5)*47;
    const depth = -31+rise*53;
    return point(across,level(across,depth),depth);
  },rgb(0x495f35),surface.slope);
  for (const side of [-1,1]) {
    for (let row = 0; row < 5; row++) {
      for (let lane = 0; lane < 3; lane++) {
        const depth = 3.83 - row*5.09 - lane*.728 + random(-.363,.413);
        const across = side*(4.612 + lane*4.855) + 1.526*sin(depth*.287);
        const pos = point(across,level(across,depth)+.121,depth);
        const sparse = lane>0 || row>2;
        riversideHouse(site,pos,-side*random(.13,.71),random(.762,.966),{
          levels: row === 0 ? 1 : random() > .531 ? 2 : 1,lit: row%3 === 2,plaster:true,sparse,
        });
        if (lane === 0) {
          const foot = pos.clone().add(point(-side*1.645,.183,2.033));
          hillside.rod(foot,foot.clone().add(point(0,2.841)),.038,walnut);
          hillside.rod(foot.clone().add(point(0,2.78)),foot.clone().add(point(-side*.742,2.78)),.026,teaWood);
          const tone = pick([cinnabar,jade,gold]);
          const start = hillside.positions.length/3;
          hillside.sheet(12,12,(part,rise) => foot.clone().add(point(-side*part*.72,2.712-1.362*rise,.082*sin(part*7)+.032*rise)),
            (part,rise)=>rise>.934 || part<.04 || part>.96 ? paper : tone,surface.banner,(part,rise)=>rise*.117);
          for (let vertex=start;vertex<hillside.positions.length/3;vertex++) {
            const offset = 4*vertex+1;
            const column = (row + (side>0 ? 2 : 0))%4;
            hillside.details[offset] = (column+(side>0 ? 1-hillside.details[offset] : hillside.details[offset]))*.25;
          }
        }
      }
    }
  }
  for (let index = 0; index < 73; index++) {
    const depth = 5.443-index*.323;
    const across = 1.65*sin(depth*.287);
    const rise = max(-.46,(5.68-depth)*.219-.431);
    for (const side of [-1,1]) {
      crag(hillside,point(across+side*random(.58,1.137),rise+.137,depth),random(.327,.816),random(.271,.769),.526,limestone,9);
      grasses(hillside,point(across+side*1.159,rise+.471,depth),.556);
    }
    hillside.sheet(9,2,(part,along) => point(across+(part-.5)*1.685,rise+.212*along + .064*noise(part*4,index),depth-.434*along),
      rgb(0x82c7c3),surface.foam);
  }
  for (let index = 0; index < 126; index++) {
    const depth = random(-22.71,7.49);
    const across = pick([-1,1])*random(2.389,17.757);
    const root = point(across,level(across,depth),depth);
    if (root.y < .026) continue;
    if (index%4 === 0) pine(hillside,root,random(2.362,5.728));
    else foliage(hillside,root.clone().add(point(0,.35)),random(.716,1.914),thicket,173);
  }
  for (const [across,depth,height] of [[-6.85,7.65,6.75],[7.35,7.76,6.395],[-2.78,-6.93,4.42],[3.33,-11.98,5.547]]) {
    spreadingTree(hillside,point(across,max(.04,level(across,depth)),depth),height,across<0 ? blossom : thicket,across<0 ? .86 : -.72,false,true);
  }
  bambooGrove(hillside,point(-9.065,1.377,10.668),8.085,17,1.55);
  wildBank(hillside,level,[-20,21],[4.467,15.71],1841,8736);
  for (const side of [-1,1]) {
    for (let index=0;index<228;index++) {
      const across = side*random(14.839,21.171);
      const depth = random(-23.91,9.14);
      const foot = point(across,level(across,depth)-.195,depth);
      if (foot.y < -.127) continue;
      if(index%14===0) pine(hillside,foot,random(3.695,6.342));
      else if(index%2===0) crag(hillside,foot,1.461,random(.491,1.679),1.58,limestone,13);
      else foliage(hillside,foot.add(point(0,.514)),random(1.17,2.32),thicket,237);
    }
  }
  site.add(hillside);
  pagoda(site,point(-5.33,level(-5.33,-19.89),-19.89),.761,4,false);
  stoneBridge(site,point(1.3,.022,5.799),.136,.636);
  skiff(site,point(1.566,0,8.633),-.192,.701,false,false);
  plantedHill(site,point(13.2,0,-35),14,11,9,57);
  plantedHill(site,point(-9.65,0,-39),17,14,10.9,54);
}
