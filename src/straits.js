function watercourse(site,work,center,height,width,frosted){
  const rock = frosted?rgb(0x6e7b80):rgb(0x606866);
  for(let stack=0;stack<29;stack++){
    const across=random(-3.73,3.73);
    const reach=abs(across)<width*.93? -1.365:random(-1.697,.197);
    const front=reach-abs(across)*.128;
    const lift=height*(1-.364*abs(across)/3.73)*random(.756,1.217);
    const foot=center.clone().add(point(across,lift*.402,front));
    splitRock(work,foot,random(.52,1.146),lift*.766,random(.611,1.135),tint(rock,random(.71,1.113)),11);
  }
  const spring=center.clone().add(point(0,height,-.482));
  for(const sign of [-1,1]){
    const shoulder=spring.clone().add(point(sign*(width*.56+.403),-.211,-.263));
    splitRock(work,shoulder,.713,.636,.72,rock,9);
    cloudPine(work,shoulder.clone().add(point(0,.292)),random(1.32,1.886),sign*.514);
  }
  const ledges=frosted
    ? [[-.49,1,-.57,.73],[.04,.66,.314,1.18],[-.293,.32,1.001,1.653],[.139,0,1.812,1.926]]
    : [[-.184,1,-.493,1.041],[.131,.285,1.053,1.364],[-.043,0,1.826,1.749]];
  const shelves=ledges.map(([offset,level,depth,span])=>({
    lip:center.clone().add(point(offset*width,height*level,depth)),span:width*span,
  }));
  for(const [step,{lip,span}] of shelves.entries()){
    if(step===shelves.length-1)break;
    const {lip:pool,span:target}=shelves[step+1];
    const final=step+2===shelves.length;
    const drop=lip.y-pool.y;
    const flight=sqrt(2*drop/9.81);
    const sill=lip.clone().add(point(0,-.277,-.403));
    splitRock(work,sill,.85*span,.361,.637,tint(rock,.724),14);
    for(const side of [-1,1]){
      const bank=lip.clone().add(point(span*side*.592,-.238,random(-.052,.169)));
      splitRock(work,bank,random(.37,.62),random(.381,.694),.613,tint(rock,random(.698,.923)),13);
    }
    if(step>0){
      const stone=lip.clone().add(point(span*(frosted?-.119:.095),-.072,.016));
      splitRock(work,stone,.264,.275,.418,tint(rock,.63),12);
    }
    const count=step===0&&!frosted?5:7;
    for(let channel=0;channel<count;channel++){
      const ratio=(channel+.5)/count-.5;
      const seed=random(0,83);
      const scale=span/count*random(.856,1.557);
      const takeoff=lip.clone().add(point(ratio*span,random(-.057,.052),random(-.236,.043)));
      const landing=pool.clone().add(point(ratio*target+random(-.095,.095),-.099,random(-.126,.108)));
      const split=step>0?Math.sign(ratio+.027)*.132:0;
      work.sheet(10,38,(part,rise)=>{
        const age=1-rise;
        const stream=along(takeoff,landing,age);
        const rim=noise(part*4.83,seed)*.048;
        stream.y=mix(takeoff.y,landing.y,.078*age+.922*age*age)+rim*(1-age);
        stream.x+=split*(1-age)+(part-.5)*scale*(1+.471*age*age+.129*sin(13*age+seed));
        stream.x+=.053*sin(age*5.61+seed)*sin(PI*age);
        stream.z+=.036*sin(part*8.12+seed)+.061*noise(seed+part*3,age*6.81);
        return stream;
      },[seed,flight,step===0?.07:.42],surface.cataract);
    }
    site.spray.push([pool.clone().add(point(0,.04)),target,final?1:.61]);
    if(final)site.eddies.push([pool,1.418]);
  }
  const pool=shelves.at(-1).lip;
  for(const sign of [-1,1]){
    const splash=pool.clone().add(point(sign*width*.424,.0,-.076));
    site.eddies.push([splash,1.139]);
    const ledge=center.clone().add(point(sign*width*.866,height*.061,1.534));
    splitRock(work,ledge,width*.386,.491,width*.334,tint(rock,.78),11);
  }
  for(let index=0;index<42;index++){
    const sign=index%2?1:-1;
    const foot=center.clone().add(point(sign*random(width*.8,4.981),random(-.161,.073),random(.297,2.673)));
    const size=random(.168,.849);
    splitRock(work,foot,size,size*random(.613,1.67),size*.75,tint(pick(granite),.87),7);
    if(index%4===0)swordGrass(work,foot.clone().add(point(0,size*.47)),.47,false);
  }
}

function riverLights(site,across,beds){
  const petals = new Shapes();
  for(let petal=0;petal<18;petal++){
    const layer=floor(petal/6);
    const bearing=(petal%6+layer*.5)*PI/3;
    const length=.081+layer*.061+.013*sin(petal*4.7);
    petals.sheet(14,14,(part,rise)=>{
      const edge=(part-.5)*2;
      const reach=.035+length*rise+.017*sin(PI*rise);
      const curve=(.169-.043*layer+.012*sin(2.23*petal))*rise**1.389+.036*edge*edge*sin(PI*rise);
      const pleat=.006*sin(19.6*part+.46*sin(petal*3.4))*rise;
      return radial(bearing+.096*rise+.029*sin(4.81*petal),reach,.037+curve+pleat).add(radial(bearing+PI*.5,(.078+.013*layer)*edge*sin(PI*rise)**.741));
    },(part,rise)=>blend(rgb(0xffde8d),rgb(0xcb4231),rise*.8+.094*layer),surface.floatPaper);
  }
  turnware(petals,point(),[[-.038,.001],[-.016,.153],[.018,.174],[.035,.166],[.037,.001]],teaWood,surface.timber,32);
  ringLine(petals,point(0,.022),.173,.006,brass);
  turnware(petals,point(),[[.036,.039],[.134,.035],[.135,.001]],milk,surface.porcelain,16);
  petals.rod(point(0,.132),point(.003,.181),.004,tar,surface.rope,8);
  petals.tube(curve(point(.003,.155),point(-.012,.209),point(.017,.293),17),part=>.0007+.021*sin((part**.708)*PI),latticeLight,surface.wick,16);
  const first=site.add(petals);
  const lamps=[];
  for(let index=0;index<14;index++){
    const scale=index<3?[.581,.492,.712][index]:random(.363,.651);
    const extent=scale*.273+.089;
    let offset,away;
    for(let attempt=0;attempt<80;attempt++){
      offset=index<3?[-1.438,.517,1.827][index]:random(-6.71,6.47);
      away=index<3?[1.721,-.431,2.811][index]:-2.481+.111*offset+sin(offset*.889)*.871+random(-2.071,1.431);
      const nearReeds=beds.some(([side,depth,span])=>Math.hypot(offset-side,away-depth)<span+.338+extent);
      if(!nearReeds&&!lamps.some(other=>Math.hypot(offset-other.offset,away-other.away)<extent+other.extent))break;
      offset=undefined;
    }
    if(offset===undefined)continue;
    const lamp=index?first.clone():first;
    if(index)site.scene.add(lamp);
    const phase=random(0,tau);
    lamp.scale.setScalar(scale);
    lamp.position.set(across+offset,.006,away);
    if(index<3)site.beacons.push({position:lamp.position,height:.216*scale,floating:true});
    site.candles.push(lamp);
    lamps.push({lamp,offset,phase,away,extent});
  }
  site.tick(time=>{
    const travel=.193*sin(time*.183);
    for(const {lamp,offset,phase,away} of lamps){
      lamp.position.set(across+offset+travel+.055*sin(time*.244+phase),.004+.003*cos(time*1.471+phase),away+.041*sin(time*.218+phase));
      lamp.rotation.set(.042*sin(time+phase),phase+time*.076,.028*cos(phase+time));
    }
  });
}

function strait(site){
  const across=reach*.5;
  const work=new Shapes();
  const rise=(offset,...args)=>ridge(work,across+offset,...args);
  const stone=(offset,away,size)=>{
    const foot=point(across+offset,.03,away);
    splitRock(work,foot,size,size*.57,size*.743,pick(granite),8);
    return foot;
  };
  if(site.index===0){
    const jet=point(across+.791,.386,1.124);
    const clear=platform(point(jet.x,-.181,jet.z),0,3.728,1.201);
    const cove=rise(2.886,-2.611,4.147,3.167,1.289,"pine",11,"hill",.34,clear);
    oldTree(work,cove(.131,.111),2.934,1,willowGreen,"willow");
    jetty(work,jet,3.317,.936);
    const first=jet.clone().add(point(-1.139,1.911,-.346));
    const last=jet.clone().add(point(1.082,1.762,-.356));
    for(const post of [first,last]){
      const base=point(post.x+(post===first?.081:-.145),-.148,post.z+.076);
      work.tube([base,along(base,post,.408).add(point(.021,0,.015)),post],part=>.058-.016*part,teaWood,surface.cedarPost,17);
      wrap(work,post.clone().add(point(0,-.079)),.046,4,.007);
      wrap(work,along(base,post,.26),.054,6,.009);
    }
    dryingNet(work,first,last,.993);
    fishingPerch(site,first.clone().add(point(0,.004)));
    for(let strand=0;strand<8;strand++){
      const loose=last.clone().add(point(.019,-.073,.033));
      const end=loose.clone().add(point(.082+.024*sin(strand*3.52),-.181-.066*sin(strand*5.24),.063*cos(strand*1.34)));
      work.tube(curve(loose,loose.clone().add(point(.088,.033)),end,9),part=>.0036-.002*part,hemp,surface.rope,4,false,.012);
    }
    wicker(work,jet.clone().add(point(1.213,.05,.034)),.197,.301,true);
    wicker(work,jet.clone().add(point(.743,.05,.011)),.166,.204);
    const coil=jet.clone().add(point(-.794,.063,.012));
    work.tube(Array.from({length:124},(_,index)=>coil.clone().add(radial(index*.277,.054+.000971*index,.002*sin(index*.636)))),.011,hemp,surface.rope,7);
    const punt=skiff(site,point(across-1.418,.005,2.645),-.257,.663,false,false);
    mooring(site,punt,point(-2.353,.742,0),jet.clone().add(point(-1.658,.171,.447)));
    waterLilies(work,point(across+3.234,0,1.391),.917,26,false,(pos,radius)=>clear.edge(pos.x,pos.z)>radius+.046);
    rise(-2.388,-9.276,4.05,2.487,.62,"shoal",42,"hill",-.48);
  }else if(site.index===1){
    const bank=rise(-4.156,-1.738,3.013,3.461,1.327,"maple",12,"hill",.473);
    rise(4.781,-1.851,3.286,3.562,1.279,"pine",13,"hill",-.459);
    rise(.528,-12.965,7.812,3.643,2.976,"maple",32);
    oldTree(work,bank(-.067,.221),2.697,-1,persimmon);
    stoneBridge(site,point(across,.043,-.578),-.159,.71);
    for(const sign of [-1,1]){
      const foot=point(across+sign*2.573,1.015,-.573+sign*.413);
      stoneLamp(work,foot,.813);
      site.beacons.push({position:foot,height:.825});
    }
    skiff(site,point(across+.439,0,2.036),.293,.579,true,false);
  }else if(site.index===2||site.index===5){
    const frost=site.index===5;
    const family=frost?"winter":"cypress";
    rise(-4.826,-5.621,4.64,5.714,3.118,family,36,"crag",.366);
    rise(4.912,-6.118,4.337,5.526,3.616,family,29,"crag",-.388);
    rise(.288,-10.427,7.761,5.87,4.176,"pine",34,"crag");
    watercourse(site,work,point(across+(frost?.162:.716),0,frost?-2.286:-3.104),frost?3.157:4.397,frost?.983:1.377,frost);
    if(frost){
      const shore=rise(3.71,.603,2.316,2.21,.794,"pine",7);
      oldTree(work,shore(-.142,.173),2.387,1,camellia);
      for(let offset=0;offset<10;offset++)stone(offset*.426-3.91,1.897+sin(offset*.71)*.386,random(.199,.387));
    }else{
      const shore=rise(-4.083,.337,1.916,1.651,.791,"cypress",3);
      bambooGrove(work,shore(.02,-.054).add(point(0,-.281)),3.278,13,.617);
      const foot=shore(.507,.241);
      stoneLamp(work,foot,.783);
      site.beacons.push({position:foot,height:.785});
    }
  }else if(site.index===3){
    const beds=[[-5.011,1.782,1.47],[3.627,3.147,.967],[-2.631,-4.491,2.183],[4.107,-4.212,2.479]];
    riverLights(site,across,beds);
    for(const [offset,away,span] of beds){
      waterLilies(work,point(across+offset,0,away),span,32,true);
    }
    const bloom=point(across+2.617,.277,2.846);
    work.tube(curve(point(bloom.x+.036,-.033,2.71),point(bloom.x-.027,.159,2.786),bloom,15),.007,leafShade,surface.reed,9);
    lotusBloom(work,bloom,.132,.874,.724);
    rise(-4.823,-9.366,5.954,2.679,1.464,"cypress",18,"hill",.307);
  }else if(site.index===4){
    const bank=rise(-2.873,-1.306,3.469,2.092,1.017,"winter",6,"hill",.48);
    oldTree(work,bank(-.219,-.041),3.627,-1,evergreen,"bare");
    skiff(site,point(across+1.312,.012,1.047),.316,.831,true,false);
    for(let index=0;index<32;index++){
      const origin=point(across+random(-5.02,4.77),.01,random(-6.533,-2.971));
      work.oval(origin,random(.123,.693),random(.026,.117),random(.091,.482),milk,surface.ice,8,4);
    }
    for(let stalk=0;stalk<57;stalk++)plume(work,bank(random(-.34,.667),random(.047,.613)),random(.529,1.076),true);
    rise(3.86,-9.38,5.296,3.273,1.599,"winter",18);
  }else if(site.index===6){
    rise(-3.751,-5.172,5.531,4.652,2.606,"tea",0,"field",.34);
    rise(3.57,-5.647,5.524,5.198,1.827,"harvest",0,"field",-.21);
    const lot=platform(point(across+1.48,.604,-.653),-.264,2.622,2.072);
    const shore=rise(.339,-.511,4.601,2.723,.819,"pine",4,"hill",-.197,lot);
    oldTree(work,shore(-.471,-.074),2.93,-1,camellia);
    const foot=lot.center;
    const shelter=new Shapes();
    for(const sign of [-1,1])for(const end of [-1,1]){
      shelter.rod(point(.984*sign,-.524,.676*end),point(.984*sign,2.27,.676*end),.071,cedar,surface.cedarPost,14);
    }
    slab(shelter,point(0,.047),2.216,.092,1.596,walnut);
    dressed(shelter,point(0,.814),1.956,.074,.565,bamboo);
    teaService(shelter,point(.144,.851,0),1.126);
    for(const end of [-1,1]){
      dressed(shelter,point(0,2.2,end*.676),2.387,.143,.131,teaWood);
      for(const sign of [-1,1]){
        const root=point(.984*sign,1.774,end*.676);
        shelter.rod(root,root.clone().add(point(-.411*sign,.427)),.039,walnut);
      }
    }
    for(const sign of [-1,1])dressed(shelter,point(sign*.719,.435),.124,.689,.384,teaWood);
    dressed(shelter,point(0,.34),1.464,.078,.067,walnut);
    tiledRoof(shelter,point(0,2.278),2.921,2.294,.751,{hip:.362,sweep:.247});
    site.add(shelter,foot,-.264);
    for(let index=0;index<67;index++){
      const root=shore(random(-.842,.64),random(.544,.934));
      if(lot.edge(root.x,root.z)>.24&&root.y>-.071)plume(work,root,random(.37,.917),true);
    }
  }else{
    rise(-4.722,-2.597,4.481,1.933,.684,"shoal",66,"hill",-.3);
    const boat=new Shapes();
    junkFrame(boat);
    cabin(boat);
    fanSail(boat,-1.53,1,8);
    fanSail(boat,1.746,.667,6,true);
    rope(boat,point(-4.351,1.245,0),point(-1.415,6.11,0),.122,.016,walnut);
    rope(boat,point(1.827,4.552,0),point(4.055,1.22,0),.123,.013,walnut);
    rope(boat,point(-1.41,6.133,-.062),point(1.81,4.57,-.04),.156,.013,walnut);
    const returning=site.add(boat,point(across,.013,1.684),.417,.608);
    const wake=point();
    site.eddies.push([wake,.551]);
    site.tick(time=>{
      const glide=1.016*sin(time*.137);
      returning.position.set(across-glide,.027*sin(time*1.273),1.684+.465*glide);
      returning.rotation.x=.026*sin(time*.892);
      wake.copy(returning.position).add(point(2.184,0,-1.018));
    });
    for(const [side,depth,turn,size] of [[2.267,-3.064,-.26,.812],[3.317,-1.62,.103,.971],[3.926,-3.641,2.88,.871],[4.92,-2.187,.698,.766]]){
      waterfowl(site,point(across+side,.064,depth),turn,size,false);
    }
    rise(3.17,-9.245,6.61,1.781,.493,"shoal",89,"hill",.074);
  }
  site.add(work);
}
