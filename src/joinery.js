function dressed(work,base,width,height,depth,tone,kind=surface.timber,bevel=.012,turn=0){
  const bevelSize=min(bevel,width*.23,height*.34,depth*.23);
  const row=(level,cut)=>{
    const halfWidth=width*.5-cut, halfDepth=depth*.5-cut;
    const edge=bevelSize-cut*.56;
    return [[-halfWidth+edge,-halfDepth],[halfWidth-edge,-halfDepth],[halfWidth,-halfDepth+edge],[halfWidth,halfDepth-edge],
      [halfWidth-edge,halfDepth],[-halfWidth+edge,halfDepth],[-halfWidth,halfDepth-edge],[-halfWidth,-halfDepth+edge]]
      .map(([across,away])=>point(across,level,away).applyAxisAngle(up,turn).add(base));
  };
  const rings=[row(-height*.5,bevelSize),row(-height*.5+bevelSize,0),row(height*.5-bevelSize,0),row(height*.5,bevelSize)];
  polygon(work,rings[0],tint(tone,.73),kind);
  polygon(work,rings[3],tone,kind);
  for(let tier=0;tier<3;tier++){
    const shade=tint(tone,[.76,.91,1.08][tier]);
    for(let side=0;side<8;side++){
      const next=(side+1)%8;
      polygon(work,[rings[tier][side],rings[tier][next],rings[tier+1][next],rings[tier+1][side]],shade,kind);
    }
  }
}

function pierHead(work,cap){
  const foot=point(cap.x,-.472,cap.z);
  work.rod(foot,cap,.093,cypress,surface.cedarPost,18);
  turnware(work,cap,[[-.013,.094],[0,.09],[.004,.083],[.004,.001]],tint(teaWood,.87),surface.endgrain,24);
  for(const lift of [-.278,-.244,-.067]){
    turnware(work,cap,[[lift,.095],[lift+.005,.099],[lift+.026,.099],[lift+.03,.095]],tint(tar,1.27),surface.metal,16);
    for(let pin=0;pin<4;pin++)work.oval(cap.clone().add(radial(pin*PI/2,.099,lift+.016)),.006,.006,.006,brass,surface.metal,6,4);
  }
  const path=Array.from({length:119},(_,index)=>cap.clone().add(radial(index*tau/32,.105+.0015*cos(index*.4),-.192+index*.000843)));
  work.tube(path,.0142,hemp,surface.rope,8);
  const tie=cap.clone().add(point(.044,-.141,.096));
  for(const side of [-1,1])work.tube(curve(tie.clone().add(point(-.023,side*.047)),tie.clone().add(point(.012,.01,.043)),tie.clone().add(point(.023,-side*.047,-.014)),8),.012,hemp,surface.rope,7);
}

function wicker(work,base,radius,height,lid=false){
  const at=(angle,part,depth=0)=>base.clone().add(radial(angle,radius*(.734+.225*sin(PI*part)+.103*part+depth),height*part));
  const ash=rgb(0xb9874e);
  const weave=26;
  const rows=Math.ceil(height/.017);
  turnware(work,base,[[0,radius*.704],[.012,radius*.728],[.014,.001]],walnut,surface.timber,26);
  for(let rib=0;rib<weave;rib++)work.tube(Array.from({length:10},(_,index)=>at(rib*tau/weave,index/9)),.0065,teaWood,surface.reed,5);
  for(let course=0;course<rows;course++){
    const tone=tint(ash,.69+.27*noise(course*13,base.x));
    work.sheet(weave*2,1,(part,rise)=>at(part*tau,(course+.942*rise)/rows,.046*cos(PI*(part*weave+course))),tone,surface.timber);
  }
  for(const part of [.025,.079,.966,1])ringLine(work,base.clone().add(point(0,height*part)),radius*(.734+.225*sin(PI*part)+.103*part),.011,ash,surface.rope);
  if(lid){
    const tip=base.clone().add(point(0,height));
    turnware(work,tip,[[0,radius*.879],[.023,radius*.874],[.042,radius*.441],[.046,.001]],ash,surface.reedMat,34);
    for(let ring=1;ring<10;ring++)ringLine(work,tip.clone().add(point(0,.047-.019*(ring/9)**2)),radius*ring*.094,.0053,teaWood,surface.rope);
    work.tube(curve(tip.clone().add(point(-.057,.041)),tip.clone().add(point(0,.159)),tip.clone().add(point(.057,.041))),.011,walnut,surface.reed,8);
  }else{
    work.tube(Array.from({length:25},(_,index)=>base.clone().add(point(radius*.837*cos(index*PI/24),height+radius*.93*sin(index*PI/24)))),.013,bamboo,surface.reed,8);
  }
}

function teaTable(work,center){
  const at=(across,lift,away)=>center.clone().add(point(across,lift,away));
  dressed(work,center,1.244,.064,.714,tint(teaWood,.86));
  dressed(work,at(0,-.048,0),1.173,.038,.654,walnut);
  for(const side of [-1,1]){
    const rear=side*.274;
    dressed(work,at(0,-.097,rear),1.081,.093,.038,teaWood);
    for(const sign of [-1,1]){
      const leg=sign*.498;
      const foot=at(leg,-.409,rear);
      turnware(work,foot,[[0,.047],[.026,.048],[.033,.038],[.057,.029],[.179,.031],[.248,.041],[.309,.037],[.371,.056]],walnut,surface.timber,12);
      ringLine(work,foot.clone().add(point(0,.043)),.035,.004,brass);
      work.tube(curve(at(leg,-.203,rear),at(leg-sign*.018,-.128,rear),at(leg-sign*.146,-.129,rear)),.016,teaWood,surface.timber,7);
    }
    dressed(work,at(side*.498,-.269,0),.036,.037,.571,teaWood);
    dressed(work,at(0,-.066,side*.301),1.085,.007,.007,brass,surface.metal);
  }
  dressed(work,at(0,.036,0),1.105,.011,.59,rgb(0x9d764f),surface.reedMat);
  for(const sign of [-1,1])dressed(work,at(.52*sign,.043,0),.018,.004,.584,jade,surface.brocade);
}

function readingDesk(work,base){
  const at=(across,lift,away)=>base.clone().add(point(across,lift,away));
  for(let volume=0;volume<3;volume++){
    const center=at(-.217+.012*volume,.009+.021*volume,-.037);
    const turn=.057-.109*volume;
    dressed(work,center,.166,.018,.246,paper,surface.paper,.002,turn);
    dressed(work,center.clone().add(point(0,.0105)),.172,.003,.25,volume?jade:inkTile,surface.brocade,.0015,turn);
    const local=(across,away)=>point(across,.0126,away).applyAxisAngle(up,turn).add(center);
    dressed(work,local(.049,-.039),.026,.0015,.128,paper,surface.paper,.001,turn);
    for(let stitch=0;stitch<5;stitch++){
      const away=stitch*.05-.1;
      work.rod(local(-.086,away),local(-.07,away),.0012,milk,surface.rope,5);
      if(stitch)work.rod(local(-.07,away-.05),local(-.07,away),.0012,milk,surface.rope,5);
    }
  }
  const well=at(.237,.016,-.128);
  dressed(work,well,.142,.032,.102,inkTile,surface.ashlar);
  work.oval(well.clone().add(point(0,.017)),.049,.004,.036,tar,surface.tea,20,4);
  for(const depth of [.092,.149]){
    const tail=at(.405,.017,depth);
    work.rod(tail,at(.145,.017,depth),.008,bamboo,surface.timber,10);
    work.rod(at(.166,.017,depth),at(.138,.017,depth),.009,walnut,surface.timber,10);
    work.tube([at(.138,.017,depth),at(.117,.016,depth),at(.073,.009,depth)],part=>.011*(1-part**3)+.0007,paper,surface.reed,8);
  }
}
