function pavilionRoof(work,base,span,rise,turn=0,faces=6) {
  const ink = rgb(0x344052);
  const lip = rgb(0x415163);
  const facets = 19;
  const cornerAt = index=>radial(turn+(index-.5)*tau/faces,span);
  for(let face=0;face<faces;face++){
    const left = cornerAt(face);
    const right = cornerAt(face+1);
    const foot = (part,level)=>{
      const rim = along(left,right,part);
      const edge = abs(part*2-1);
      const radius = 1-level;
      const pitch = .31*level+.69*level**2.92;
      const curl = pow(edge,3.24)*rise*.331*radius**3;
      return base.clone().addScaledVector(rim,radius).add(point(0,pitch*rise+curl));
    };
    const curveAt = (part,lift=0,steps=14)=>Array.from({length:steps+1},(_,index)=>foot(part,index/steps).add(point(0,lift)));
    work.sheet(2*facets,18,foot,(part,level)=>tint(ink,.83+.163*noise(part*18,level*12)),surface.slate);
    for(const [lift,radius,tone,kind] of [[-.122,.047,redBeam,surface.timber],[-.064,.035,walnut,surface.timber],[-.019,.038,lip,surface.slate]]){
      work.tube(Array.from({length:33},(_,index)=>foot(index/32,0).add(point(0,lift))),radius,tone,kind,7);
    }
    for(let tile=0;tile<facets;tile++){
      const part = tile/facets;
      const shade = tint(lip,random(.817,1.06));
      const eave = foot(part,0);
      const path = curveAt(part,.009);
      work.tube(path,progress=>(tile===0?.073:.027)*(1-.648*progress),shade,surface.slate,7);
      const tip = eave.clone().addScaledVector(along(left,right,part),.041);
      work.rod(eave,tip,.034,shade,surface.slate,9);
      work.oval(tip,.029,.03,.03,ink,surface.slate,7,4);
      if(tile%2===0){
        const rib = curveAt(part,-.139,8);
        work.tube(rib,.032,redBeam,surface.timber,5);
      }
    }
    const peak = foot(0,0);
    const hook = peak.clone().addScaledVector(left,.079).add(point(0,.287));
    const midway = peak.clone().addScaledVector(left,.071).add(point(0,.013));
    work.tube(curve(foot(0,.18),midway,hook,16),part=>.088*pow(1-part,.71)+.011,ink,surface.slate,9);
    work.rod(peak.clone().add(point(0,-.1)),peak.clone().add(point(0,-.326)),.009,brass,surface.metal,5);
    turnware(work,peak,[[0,.009],[-.29,.014],[-.333,.045],[-.396,.058],[-.412,.077]],brass,surface.bronze,9);
    work.tube([peak.clone().add(point(0,-.395)),peak.clone().add(point(0,-.572))],part=>.016+part*.017,cinnabar,surface.silk,5,true,.036);
  }
  const spire = base.clone().add(point(0,rise-.147));
  turnware(work,spire,[[0,.174],[.083,.203],[.151,.163],[.19,.115],[.246,.147],[.297,.073],[.402,.053],[.671,.001]],brass,surface.bronze,21);
  work.oval(spire.clone().add(point(0,.382)),.101,.133,.101,gold,surface.metal,16,10);
}

function watchHouse(site,position,turn,scale,lanterns=true) {
  const work = new Shapes();
  const corners = Array.from({length:6},(_,index)=>radial((index-.5)*tau/6,1.087));
  for(let side=0;side<6;side++){
    const root = corners[side];
    const next = corners[(side+1)%6];
    const raise = height=>root.clone().add(point(0,height));
    turnware(work,root,[[0,.136],[.081,.147],[.126,.111],[.168,.09]],limestone,surface.stone,11);
    timberPost(work,raise(.141),raise(1.892),.076,redBeam,13);
    for(const lift of [.18,.234,1.462,1.757])ringLine(work,raise(lift),.078,.009,brass);
    for(const lift of [1.551,1.692,1.822])work.rod(raise(lift),next.clone().add(point(0,lift)),lift>1.7?.093:.061,redBeam,surface.timber,7);
    for(let brace=0;brace<3;brace++){
      const lift = 1.603+brace*.1;
      const axis = radial((side-.5)*tau/6,.143+.094*brace);
      work.rod(raise(lift).sub(axis),raise(lift).add(axis),.055,brace===1?jade:redBeam,surface.timber,6);
    }
    for(const sign of [-1,1]){
      const end = along(root,corners[(side+sign+6)%6],.368).add(point(0,1.577));
      work.tube(curve(raise(1.253),raise(1.524),end,7),.03,teaWood,surface.timber,5);
    }
    if(side!==1 && side!==4){
      balustrade(work,root,next,.43,5,redBeam);
      for(let post=0;post<5;post++){
        const left = along(root,next,post/5).add(point(0,.116));
        const right = along(root,next,(post+1)/5).add(point(0,.116));
        work.rod(left,right.clone().add(point(0,.212)),.014,teaWood,surface.timber,4);
        work.rod(right,left.clone().add(point(0,.212)),.014,teaWood,surface.timber,4);
      }
    }
    if(lanterns && (side===0||side===1)){
      const lamp = raise(1.237).addScaledVector(root,.262);
      work.rod(raise(1.731).addScaledVector(root,.262),lamp,.009,walnut,surface.rope,4);
      lantern(work,lamp,.617);
      site.lamp(lamp.clone().multiplyScalar(scale).applyAxisAngle(up,turn).add(position));
    }
  }
  turnware(work,point(),[[-.23,1.36],[-.129,1.446],[-.051,1.45],[0,1.41],[0,.001]],limestone,surface.stone,6);
  pavilionRoof(work,point(0,1.844),1.941,1.473);
  const house = site.add(work,position,turn,scale);
  site.touch(house,"light");
}

function moonBridge(site,base,turn,size,shelter=true) {
  const work = new Shapes();
  const stone = rgb(0xa49f93);
  const span = 3.59;
  const inner = 1.897;
  const heightAt = across=>1.996-1.371*pow(abs(across)/span,1.76);
  const taper = angle=>point(-inner*cos(angle*PI),1.465*sin(angle*PI)-.038);
  const arch = (part,rise,sign)=>{
    const pos = taper(part);
    pos.x*=1+.184*rise;
    pos.y+=.294*sin(part*PI)*rise;
    pos.z=sign*.768;
    return pos;
  };
  for(let index=0;index<31;index++){
    const sample = part=>(index+.012+.976*part)/31;
    const shade = tint(stone,random(.73,1.043));
    for(const sign of [-1,1]){
      work.sheet(3,1,(part,rise)=>arch(sample(part),rise,sign),shade,surface.stone);
      work.sheet(3,2,(part,rise)=>{
        const pos = arch(sample(part),1,sign);
        pos.y=mix(pos.y,heightAt(pos.x),rise);
        pos.z=sign*.707;
        return pos;
      },tint(stone,.671),surface.stone);
    }
    work.sheet(3,3,(part,rise)=>arch(sample(part),0,rise*2-1),tint(shade,.62),surface.stone);
  }
  for(const sign of [-1,1]){
    for(let row=0;row<7;row++){
      for(let column=0;column<4;column++){
        const side = 2.244+(column+.5)*.362;
        const level = row*.223+.018;
        if(level>heightAt(side))continue;
        slab(work,point(sign*side,level,0),.36,.222,1.416,tint(stone,random(.676,.92)),surface.stone);
      }
    }
  }
  for(let index=0;index<36;index++){
    const side = ((index+.5)/18-1)*span;
    const height = heightAt(side);
    slab(work,point(side,height-.048),.199,.177,1.695,tint(stone,random(.81,1.05)),surface.stone);
    if(index%2 || (shelter&&abs(side)<.98))continue;
    for(const sign of [-1,1]){
      const post = point(side,height,sign*.782);
      work.rod(post,post.clone().add(point(0,.534)),.048,stone,surface.stone,7);
      work.oval(post.clone().add(point(0,.552)),.073,.093,.073,stone,surface.stone,8,5);
      for(const lift of [.168,.452]){
        const end = side+.399;
        work.rod(point(side,height+lift,sign*.782),point(end,heightAt(end)+lift,sign*.782),.039,stone,surface.stone,6);
      }
    }
  }
  site.add(work,base,turn,size);
  if(shelter)watchHouse(site,base.clone().add(point(0,2.061*size)),turn+.006,.93*size);
}

function wornTread(work,center,span,depth,tone,turn=0){
  const wear=craftStream(center);
  const bevel=wear(.008,.017);
  const rake=wear(-.006,.006);
  const bank=wear(-.003,.003);
  const nick=wear(-.38,.38);
  const side=wear()<.5?-1:1;
  const scuff=wear(.004,.013);
  const at=(part,away,layer)=>{
    const edge=abs(part*2);
    const corner=bevel*edge**12;
    const bite=side===away?scuff*(1-smooth(.014,.168,abs(part-nick))):0;
    const cut=layer===2?bevel:0;
    const rise=layer===0?-.044:.044+part*rake+away*bank-(layer===1?bevel:0)-bite*.526;
    return point(part*(span-2*cut),rise,away*(depth*.5-cut-corner-bite)).applyAxisAngle(up,turn).add(center);
  };
  const face=Array.from({length:3},(_,layer)=>[-1,1].map(away=>Array.from({length:9},(_,index)=>at(index/8-.5,away,layer))));
  const damp=blend(tone,rgb(0x434a39),wear(.17,.39));
  for(let slice=0;slice<8;slice++){
    const next=slice+1;
    const [back,front]=face[2];
    polygon(work,[back[slice],back[next],front[next],front[slice]],tone,surface.ashlar);
    for(const end of [0,1]){
      const [bottom,shoulder,top]=face.map(ring=>ring[end]);
      polygon(work,[bottom[slice],bottom[next],shoulder[next],shoulder[slice]],damp,surface.ashlar);
      polygon(work,[shoulder[slice],shoulder[next],top[next],top[slice]],tint(tone,wear(.813,1.043)),surface.ashlar);
    }
  }
  for(const edge of [0,8]){
    for(let layer=0;layer<2;layer++){
      const [back,front]=face[layer];
      const [upper,outer]=face[layer+1];
      polygon(work,[back[edge],front[edge],outer[edge],upper[edge]],layer?tone:damp,surface.ashlar);
    }
  }
}

function bankStairs(work,bank,first,last,count,width,bend){
  const way = last.clone().sub(first);
  const length = Math.hypot(way.x,way.z)/count;
  const turn = Math.atan2(way.x,way.z);
  let level = first.y;
  for(let step=0;step<=count;step++){
    const part = step/count;
    const center = along(first,last,part).add(radial(turn+PI/2,bend*sin(tau*part)));
    const left = center.clone().add(radial(turn+PI/2,width*.48));
    const right = center.clone().add(radial(turn-PI/2,width*.48));
    const terrain = max(bank.level(center.x,center.z),bank.level(left.x,left.z),bank.level(right.x,right.z));
    const top = max(terrain+.057,center.y,level+.005);
    const low=min(bank.level(center.x,center.z),bank.level(left.x,left.z),bank.level(right.x,right.z));
    const drop = max(.223,top-level+.098,top-low+.124);
    level=top;
    const span = width*random(.968,1.041);
    const tone = tint(rgb(0xaaa497),random(.799,1.01));
    dressed(work,point(center.x,top-drop*.5-.063,center.z),span*.982,drop,length*1.144,tint(tone,.716),surface.ashlar,.012,turn);
    const slabs=width>1.1?3:2;
    const wear=craftStream(center);
    const joints=Array.from({length:slabs+1},(_,index)=>span*(index/slabs-.5+(index&&index<slabs?wear(-.071,.071):0)));
    for(let slabIndex=0;slabIndex<slabs;slabIndex++){
      const offset=(joints[slabIndex]+joints[slabIndex+1])*.5;
      const breadth=joints[slabIndex+1]-joints[slabIndex]-wear(.006,.011);
      const pos=point(center.x,top-.044+wear(-.004,.003),center.z).add(radial(turn+PI/2,offset));
      const patina=blend(tone,rgb(0x555943),wear(.017,.151));
      wornTread(work,pos,breadth,length*wear(1.104,1.168),tint(patina,wear(.869,1.061)),turn+wear(-.008,.008));
    }
    if(step%3===0){
      const side = step%2?left:right;
      const height = bank.level(side.x,side.z);
      splitRock(work,point(side.x,height,side.z),.133,.14,.171,tint(tone,.74),5);
    }
  }
}

function moonGate(site,base,turn,size) {
  const wall = new Shapes();
  const shape = (angle,radius,depth)=>point(radius*cos(angle),1.45+radius*sin(angle),depth);
  const slate=rgb(0x3c464c);
  const mortar=rgb(0x716e60);
  const wear=craftStream(base);
  const joints=Array.from({length:57},(_,index)=>index+(index&&index<56?wear(-.128,.128):0));
  const course=(radius,depth,thickness,tone)=>{
    const path=Array.from({length:145},(_,index)=>shape(tau*index/144,radius,depth));
    wall.tube(path,thickness,tone,surface.ashlar,8,false);
  };
  for(const sign of [-1,1]){
    wall.sheet(104,6,(part,rise)=>{
      const angle = part*tau;
      const border = min(2.286/max(.001,abs(cos(angle))),1.549/max(.001,abs(sin(angle))));
      return shape(angle,mix(1.381,border,rise),.127*sign);
    },(part,rise,pos)=>{
      const damp=1-smooth(.127,.871,pos.y+.261*noise(pos.x*4,sign));
      const streak=noise(pos.x*5.81,pos.y*1.366+sign);
      return blend(rgb(0xdeceb6),rgb(0x66654d),.41*damp+.116*streak+.16*(1-rise));
    },surface.plaster);
    wall.sheet(128,1,(part,rise)=>shape(part*tau,1.298+rise*.204,.138*sign),mortar,surface.ashlar);
    for(let block=0;block<56;block++){
      const front=(block%7===0?.193:.178)*sign+wear(-.004,.004);
      const tone=tint(slate,wear(.76,1.123));
      const inner=wear(1.302,1.312);
      const contour=(part,level,distance)=>shape(mix(joints[block]+.018,joints[block+1]-.018,part)*tau/56,inner+level*.182,distance);
      wall.sheet(4,2,(part,rise)=>contour(part,rise,front),tone,surface.ashlar);
      for(const edge of [0,1]){
        wall.sheet(4,1,(part,rise)=>contour(part,edge,mix(.129*sign,front,rise)),tint(tone,.73),surface.ashlar);
        wall.sheet(1,1,(part,rise)=>contour(edge,part,mix(.129*sign,front,rise)),tint(tone,.67),surface.ashlar);
      }
    }
    for(const [radius,thickness] of [[1.299,.019],[1.493,.021],[1.539,.011]])course(radius,sign*.17,thickness,tint(slate,1.109));
    dressed(wall,point(2.295*sign,1.491),.151,3.051,.352,limestone,surface.ashlar);
    for(let row=0;row<3;row++){
      const edge=[.577,.814,1.028][row];
      const count=4-row%2;
      for(let block=0;block<count;block++){
        const width=(2.372-edge)/count;
        const across=sign*(edge+(block+.5)*width);
        dressed(wall,point(across,.064+.138*row),width-.009,.136,.339,tint(slate,.872+.311*noise(across*7.3,row*6.12)),surface.ashlar,.006);
      }
    }
    dressed(wall,point(sign*1.74,.434),1.321,.049,.383,limestone,surface.ashlar);
    const wing=point(sign*3.064,.755,-.111);
    dressed(wall,wing,1.46,2.921,.217,rgb(0xccc2ad),surface.plaster,.024);
    tiledRoof(wall,point(wing.x,2.204,wing.z),1.552,.714,.216,{sweep:.021,hip:0});
    for(let row=0;row<3;row++)for(let block=0;block<4;block++){
      dressed(wall,point(sign*(2.529+block*.36),.067+row*.138,-.103),.355,.134,.283,tint(slate,.68+.3*noise(row*7.9,block*1.43)),surface.ashlar,.008);
    }
    if(sign>0)continue;
    const pedestal=point(sign*1.897,.064,.609);
    dressed(wall,pedestal.clone().add(point(0,-.282)),.633,.564,.604,slate,surface.ashlar,.03);
    dressed(wall,pedestal.clone().add(point(0,.012)),.694,.066,.661,limestone,surface.ashlar);
    const lanternBase=pedestal.clone().add(point(0,.041));
    stoneLamp(wall,lanternBase,.719);
    site.lamp(lanternBase.clone().add(point(0,.891*.719)).multiplyScalar(size).applyAxisAngle(up,turn).add(base));
  }
  wall.sheet(144,2,(part,rise)=>shape(part*tau,1.298,(rise-.5)*.372),slate,surface.ashlar);
  for(let step=0;step<2;step++){
    const length=step===0?1.943:1.516;
    const depth=1.128-.417*step;
    if(!step)dressed(wall,point(0,-.079,.092),length-.048,.231,depth-.029,tint(slate,.84),surface.ashlar,.014);
    const joints=step?[-.5,-.083,.5]:[-.5,-.216,.192,.5];
    for(let stone=1;stone<joints.length;stone++){
      const across=length*(joints[stone]+joints[stone-1])*.5;
      const width=length*(joints[stone]-joints[stone-1])-.009;
      wornTread(wall,point(across,.066+.079*step,.092),width,depth,tint(limestone,wear(.783,.949)),wear(-.003,.003));
    }
  }
  for(const sign of [-1,1]){
    const lintel=point(0,2.978,.18*sign);
    dressed(wall,lintel,4.835,.091,.084,walnut);
    for(let index=0;index<28;index++){
      const corbel=lintel.clone().add(point((index-13.5)*.169,.056,.092*sign));
      dressed(wall,corbel,.074,.073,.242,teaWood);
    }
  }
  tiledRoof(wall,point(0,3.028),5.25,1.1,.361,{sweep:.227,hip:.115,tile:tint(inkTile,.857)});
  site.add(wall,base,turn,size);
}
