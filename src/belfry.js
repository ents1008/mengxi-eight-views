const templeRed=rgb(0x793122), templeOchre=rgb(0x986644), templeIron=rgb(0x48413a);
const bellMetal=rgb(0x745537), bellEdge=rgb(0x95724a);
const bellAnchor=point(.245,2.57,-.12);
const strikeBearing=-PI/3, strikeDrop=1.235, strikeRadius=.466, strikeGap=.19;

function castTempleBell(){
  const shell=new Shapes();
  const waist=drop=>.373+.028*(drop-.56)+.103*max(0,drop-.98)**2;
  const flare=drop=>.396+.125*(drop-1.08)+.43*(drop-1.08)**2;
  const profile=[
    [.224,.001],[.224,.134],[.23,.15],[.235,.158,.73],[.249,.156],[.257,.208],
    [.274,.252],[.297,.292],[.329,.322],[.361,.341],[.398,.355],[.436,.363],
    [.45,.371,.51],[.46,.372,.77],[.466,.364],[.489,.367],[.504,.375,.48],
    [.516,.378,.83],[.526,.37],[.549,.372],[.56,waist(.56)],[.93,waist(.93)],
    [.95,waist(.95)],[.954,.397,.46],[.968,.398,.8],[.975,.385],[.989,.386],
    [.997,.399,.72],[1.009,.4,.53],[1.015,.389],[1.08,.396],[1.15,flare(1.15)],
    [1.235,flare(1.235)],[1.31,flare(1.31)],[1.39,flare(1.39)],[1.433,.499],
    [1.448,.516,.72],[1.461,.519,.8],[1.468,.51],[1.495,.523],[1.512,.539,.58],
    [1.534,.555,.86],[1.555,.56,.96],[1.575,.554,.47],[1.582,.528],[1.572,.509],
    [1.534,.49],[1.437,.44],[1.31,.385],[1.08,.344],[.53,.313],[.374,.272],[.302,.132],[.301,.001],
  ];
  const course=rise=>profile[Math.round(rise*(profile.length-1))];
  shell.sheet(192,profile.length-1,(part,rise)=>{
    const [drop,radius]=course(rise);
    const angle=part*tau;
    const wave=.047*cos(8*(angle-strikeBearing))*smooth(1.31,1.566,drop);
    return radial(angle,radius,-drop-wave);
  },(part,rise)=>tint(bellMetal,rise>.813?.43:1+.22*(course(rise)[2]??0)),surface.bronze,
    (part,rise)=>-(course(rise)[2]??0));
  for(let panel=0;panel<8;panel++){
    const seam=strikeBearing+(panel-.5)*PI/4;
    for(const sign of [-1,1]){
      const rib=seam+.023*sign;
      shell.rod(radial(rib,waist(.521),-.521),radial(rib,waist(.958),-.958),.0052,bellEdge,surface.bronze,7);
    }
    for(let row=0;row<3;row++)for(let column=1;column<4;column++){
      const angle=seam+column*PI/16;
      const drop=.614+row*.119;
      const axis=radial(angle,1),side=radial(angle+PI/2,1);
      const origin=radial(angle,waist(drop),-drop);
      const stud=[[.024,-.002],[.023,.003],[.017,.005],[.014,.004],[.011,.011],[.005,.014],[.0001,.015]];
      shell.sheet(14,6,(part,rise)=>{
        const [radius,height]=stud[Math.round(rise*6)];
        return origin.clone().addScaledVector(side,radius*sin(part*tau)).addScaledVector(up,radius*cos(part*tau)).addScaledVector(axis,height);
      },(part,rise)=>tint(bellMetal,.85+.27*rise),surface.bronze,(part,rise)=>-.8*rise**3);
    }
    for(let petal=0;petal<3;petal++){
      const angle=seam+(petal+.5)*PI/12;
      shell.sheet(6,10,(part,rise)=>{
        const radius=.192+.161*rise;
        const drop=.255+.151*rise**2.8;
        const width=.127*pow(sin(PI*rise),.62);
        const relief=.013*sin(PI*part)*sin(PI*rise);
        return radial(angle+(2*part-1)*width,radius+relief,-drop+relief);
      },bellEdge,surface.bronze);
    }
    for(const sign of [-1,1]){
      const flourish=Array.from({length:30},(_,index)=>{
        const phase=index/29;
        const drop=1.129+.092*cos(phase*2.55*PI)*(1-phase*.83);
        const curl=.137+.149*sin(phase*2.55*PI)*(1-phase*.84);
        return radial(seam+sign*curl,flare(drop)+.003,-drop);
      });
      shell.tube(flourish,part=>.0062-.003*part,bellEdge,surface.bronze,6);
    }
    if(panel%2===0)lotusBoss(shell,seam+PI/8);
  }
  dragonCrown(shell);
  return shell;
}

function lotusBoss(shell,bearing){
  const face=(angle,radius,height)=>{
    const drop=strikeDrop-radius*cos(angle);
    const width=radius*sin(angle);
    const wall=.396+.125*(drop-1.08)+.43*(drop-1.08)**2;
    return radial(bearing+width/wall,wall+height,-drop);
  };
  for(let petal=0;petal<12;petal++){
    const angle=petal*PI/6;
    shell.sheet(6,10,(part,rise)=>{
      const fold=sin(PI*rise);
      const width=(part-.5)*.551*pow(fold,.61);
      return face(angle+width,.054+.113*rise,.001+.017*fold*(.32+.68*sin(PI*part)));
    },bellEdge,surface.bronze,(part,rise)=>-.64*sin(PI*rise)*sin(PI*part));
  }
  const disc=[[.089,-.004],[.087,.012],[.081,.017],[.076,.014],[.073,.008],[.067,.021],[.056,.029],[.037,.035],[.001,.04]];
  shell.sheet(64,disc.length-1,(part,rise)=>{
    const [radius,height]=disc[Math.round(rise*(disc.length-1))];
    const at=face(part*tau,radius,height);
    const axis=radial(bearing,1);
    return at.addScaledVector(axis,(strikeRadius-.04+height-at.dot(axis))*smooth(.42,.84,rise));
  },(part,rise)=>tint(bellEdge,.85+.22*rise),surface.bronze,(part,rise)=>-.97*smooth(.4,.86,rise));
}

function dragonCrown(shell){
  for(const sign of [-1,1]){
    const at=(across,drop,away=0)=>point(sign*across,-drop,away);
    const path=curve(at(-.018,.008),at(.146,-.021),at(.161,.13),15);
    path.push(...curve(path.at(-1),at(.173,.226),at(.253,.262),10).slice(1));
    shell.tube(path,part=>.038+.013*sin(PI*part)+.013*part,bellMetal,surface.bronze,16);
    for(let index=4;index<17;index+=2){
      const root=path[index];
      const angle=index*.096;
      const spike=root.clone().add(point(sign*.068*sin(angle),.076*cos(angle)));
      shell.tube([root,spike,spike.clone().add(point(-.021*sign,.013))],part=>.024*(1-part)+.003,bellEdge,surface.bronze,7);
    }
    shell.oval(at(.211,.18),.08,.064,.064,bellMetal,surface.bronze,18,11);
    shell.oval(at(.276,.21),.079,.035,.051,bellEdge,surface.bronze,16,9);
    shell.oval(at(.264,.248),.081,.014,.05,bellMetal,surface.bronze,16,7);
    for(const side of [-1,1]){
      const eye=at(.246,.166,side*.052);
      shell.oval(eye,.019,.019,.012,bellEdge,surface.bronze,12,7);
      shell.oval(eye.clone().add(point(.005*sign,0,.009*side)),.009,.01,.006,tar,surface.metal,8,5);
      shell.tube(curve(at(.208,.163,side*.028),at(.177,.089,side*.071),at(.124,.087,side*.081)),part=>.018-.015*part,bellEdge,surface.bronze,8);
      shell.tube(curve(at(.318,.209,side*.037),at(.24,.274,side*.114),at(.179,.19,side*.089)),part=>.007-.005*part,bellEdge,surface.bronze,6);
      shell.oval(at(.319,.194,side*.022),.013,.011,.01,templeIron,surface.bronze,8,5);
    }
  }
}

function forgeLoop(work,center,axis,width,height,gauge){
  work.tube(Array.from({length:33},(_,index)=>{
    const angle=index*PI/16;
    return center.clone().addScaledVector(axis,width*cos(angle)).addScaledVector(up,height*sin(angle));
  }),gauge,templeIron,surface.metal,10,false);
}

function suspendBell(hall,site,base){
  const direction=radial(strikeBearing,1), lateral=radial(strikeBearing+PI/2,1);
  const hinge=bellAnchor.clone().add(base);
  const axisAt=(distance,height)=>point(bellAnchor.x,height,bellAnchor.z).addScaledVector(direction,distance);
  const hangerHeight=2.574, drop=hangerHeight-bellAnchor.y+strikeDrop;
  const length=Math.hypot(drop,strikeGap), contact=Math.atan2(strikeGap,drop);
  const centerDistance=strikeRadius+strikeGap+.492;
  const timber=new Shapes();
  const section=(distance,angle,radius)=>point(radius*sin(angle),radius*cos(angle),distance);
  const log=[[-.492,.001],[-.49,.038],[-.485,.068],[-.474,.088],[-.454,.096],[-.4,.099],[-.277,.094],[.2,.085],[.419,.088],[.475,.087],[.489,.08],[.492,.069],[.492,.001]];
  timber.sheet(48,log.length-1,(part,rise)=>{
    const [distance,radius]=log[Math.round(rise*(log.length-1))];
    return section(distance,tau*part,radius*(1+.013*cos(5*tau*part)));
  },(part,rise)=>tint(cedar,.74+.21*noise(7.8*part,rise*1.19)+.23*(1-smooth(.1,.37,rise))),surface.timber);
  for(const sign of [-1,1]){
    const end=sign*.492;
    timber.sheet(40,4,(part,rise)=>section(end+sign*(.0004-.001*rise),part*tau,(sign<0?.031:.067)*rise),tint(templeOchre,.84),surface.endgrain);
    const band=sign*.408;
    const radius=sign<0?.105:.095;
    timber.rod(point(0,0,band-.026),point(0,0,band+.026),radius,templeIron,surface.metal,40);
    for(const edge of [-1,1]){
      timber.rod(point(0,0,band+edge*.025),point(0,0,band+edge*.031),radius+.002,bellEdge,surface.bronze,40);
    }
    for(let stud=0;stud<10;stud++)timber.oval(section(band,stud*PI/5,radius),.008,.008,.009,templeOchre,surface.metal,8,5);
  }
  const lashings=[];
  for(const sign of [-1,1]){
    const hook=sign*.304;
    const eye=axisAt(centerDistance+hook,hangerHeight);
    const diameter=sign<0?.101:.093;
    forgeLoop(hall,eye.clone().add(point(0,.037)),lateral,.036,.044,.009);
    const strut=eye.clone().add(point(0,.171));
    dressed(hall,strut,.142,.208,.108,templeIron,surface.metal,.008,strikeBearing);
    for(const side of [-1,1]){
      hall.oval(strut.clone().addScaledVector(lateral,.073*side),.014,.014,.014,bellEdge,surface.metal,8,5);
    }
    const cord=new Shapes();
    for(const side of [-1,1]){
      const throat=point(side*.013,-.083);
      const foot=point(side*diameter,-length);
      cord.tube([point(side*.004),throat,along(throat,foot,.79),foot],.0125,hemp,surface.rope,8,false);
      for(const level of [.71,.744])wrap(cord,along(throat,foot,level),.014,3,.004);
      const band=hook+.021*side;
      timber.tube(Array.from({length:33},(_,index)=>section(band,index*PI/16,diameter-.001)),.008,walnut,surface.rope,7,false);
    }
    wrap(cord,point(0,-.117),.026,6,.0051);
    cord.tube(Array.from({length:21},(_,index)=>section(0,PI*(.5+index/20),diameter).add(point(0,-length))),.013,hemp,surface.rope,8,false);
    const sling=site.add(cord,eye.clone().add(base),strikeBearing);
    sling.rotation.order="YXZ";
    lashings.push(sling);
    site.touch(sling,"bell");
  }
  dressed(hall,axisAt(.864,2.768),.153,.171,1.843,walnut,surface.timber,.013,strikeBearing);
  const ironSeat=bellAnchor.clone().add(point(0,.21));
  dressed(hall,ironSeat,.094,.264,.333,templeIron,surface.metal,.009);
  for(const sign of [-1,1]){
    const cheek=ironSeat.clone().add(point(.123*sign));
    dressed(hall,cheek,.049,.268,.332,templeIron,surface.metal,.006);
    for(const depth of [-1,1])hall.oval(cheek.clone().add(point(0,0,.166*depth)),.014,.014,.011,bellEdge,surface.metal,10,6);
  }
  forgeLoop(hall,bellAnchor.clone().add(point(0,.045)),point(0,0,1),.087,.105,.021);
  const mallet=site.add(timber,point(),strikeBearing);
  const bell=site.add(castTempleBell(),hinge);
  const pivot=base.clone().add(axisAt(centerDistance,hangerHeight));
  site.touch(bell,"bell");
  site.touch(mallet,"bell");
  site.tick(time=>{
    const age=site.film===undefined?time-(site.rang??-100):site.film-templeCue;
    const pull=smooth(-bellLead,-.32,age);
    const angle=age<0?-.094*pull+(contact+.094)*(1-cos(PI*.5*smooth(-.32,0,age))):contact*cos(3.98*age)*exp(-1.42*age);
    for(const sling of lashings)sling.rotation.x=angle;
    mallet.position.copy(pivot).addScaledVector(direction,-length*sin(angle)).addScaledVector(up,-length*cos(angle));
    const elapsed=max(0,age);
    bell.quaternion.setFromAxisAngle(lateral,.029*sin(elapsed*4.16)*exp(-elapsed*.84));
  });
}

function fallenMaple(hall,root,angle,size,tone){
  const center=hall.vertex(root,tint(tone,.71),surface.leaf,.5,.5);
  const edge=[[-1.97,.25],[-1.56,.55],[-.99,.32],[-.71,.83],[-.34,.44],[0,1],[.34,.44],[.71,.83],[.99,.32],[1.56,.55],[1.97,.25]];
  for(const [turn,reach] of edge){
    const tip=root.clone().add(radial(angle+turn,size*reach,.004*reach*reach));
    const vertex=hall.vertex(tip,tint(tone,.83+.28*reach),surface.leaf,.5+.5*sin(turn),reach);
    if(vertex>center+1)hall.indices.push(center,vertex-1,vertex);
  }
  hall.rod(root,root.clone().add(radial(angle,-.36*size)),.0012,tint(tone,.66),surface.timber,4);
}

function templeTerrace(hall){
  const stone=rgb(0x898477), scatter=stream(81258);
  dressed(hall,point(0,.107),3.58,.344,3.11,tint(stone,.71),surface.ashlar,.023);
  for(const [height,width,depth,thickness,shade] of [[.246,3.61,3.14,.04,.82],[.278,3.66,3.19,.033,.98],[.308,3.62,3.15,.038,.61]]){
    dressed(hall,point(0,height),width,thickness,depth,tint(stone,shade),surface.ashlar,.008);
  }
  for(let row=0;row<8;row++){
    let start=-1.82;
    const depth=(row-3.5)*.394;
    while(start<1.819){
      const cut=start===-1.82&&row%2?.394:scatter(.624,.912);
      const end=start+cut>1.52?1.82:start+cut;
      const level=scatter(-.001,.001);
      dressed(hall,point((start+end)/2,.361+level,depth),end-start-.004,.078,.39,tint(stone,scatter(.9,1.08)),surface.paving,.005);
      start=end;
    }
  }
  for(let leaf=0;leaf<55;leaf++){
    const angle=scatter(0,tau),size=scatter(.042,.097);
    const root=point(scatter(-1.71,1.71),.403,scatter(-1.49,1.48));
    if(abs(root.x)<.91&&abs(root.z)<.81&&leaf%4)continue;
    fallenMaple(hall,root,angle,size,leaf%3?rgb(0xb7491f):rgb(0xe29a2f));
  }
  for(const side of [-1,1]){
    templeRail(hall,point(side*1.426,.4,-1.18),point(side*1.426,.4,1.18),6);
  }
  templeRail(hall,point(-1.426,.4,-1.18),point(1.426,.4,-1.18),8);
}

function templeRail(hall,start,end,count){
  const span=start.distanceTo(end);
  const turn=Math.atan2(start.z-end.z,end.x-start.x);
  const at=(index,height)=>along(start,end,index/count).add(point(0,height));
  const rail=(index,level,width,height,depth,tone,kind=surface.lacquer)=>{
    dressed(hall,at(index,level),width,height,depth,tone,kind,.006,turn);
  };
  rail(count/2,.052,span,.104,.151,limestone,surface.ashlar);
  rail(count/2,.126,span,.064,.096,walnut);
  rail(count/2,.52,span,.043,.061,templeRed);
  rail(count/2,.682,span,.082,.098,templeRed);
  hall.rod(at(0,.714),at(count,.714),.045,cypress,surface.lacquer,12);
  for(let index=1;index<count;index++){
    const pillar=index%2===0;
    const width=pillar?.087:.046;
    rail(index,.414,width,.556,width,templeRed);
    rail(index,.175,width+.026,.056,width+.026,walnut);
    rail(index,.489,width+.039,.045,width+.024,templeOchre);
    if(pillar){
      turnware(hall,at(index,.721),[[0,.061],[.035,.064],[.044,.044],[.066,.048],[.093,.059],[.118,.047],[.151,.015],[.158,.001]],cypress,surface.lacquer,16);
      for(let lobe=0;lobe<8;lobe++){
        const angle=lobe*PI/4;
        const root=at(index,.782);
        hall.tube([root.clone().add(radial(angle,.034)),root.clone().add(radial(angle,.053,.034)),root.clone().add(radial(angle,.016,.083))],part=>.003+.012*sin(PI*part),templeRed,surface.lacquer,6);
      }
    }
  }
  for(let cell=0;cell<count;cell++){
    const half=(cell+.5);
    for(const sign of [-1,1]){
      const root=at(half+sign*.46,.316);
      const elbow=at(half+sign*.38,.182);
      hall.tube(curve(root,elbow,at(half+sign*.036,.153),7),part=>.022-.009*part,templeRed,surface.lacquer,7);
      rail(half+.214*sign,.59,.028,.131,.042,cypress);
    }
    rail(half,.587,span/count*.398,.035,.041,templeRed);
  }
}

function carvedBracket(hall,foot,inward){
  const side=inward.clone().cross(up);
  const at=(reach,height,depth=0)=>foot.clone().addScaledVector(inward,reach).addScaledVector(side,depth).add(point(0,height));
  const beam=(path,width,tone)=>{
    const outline=path.map(([reach,height,thickness])=>[
      at(reach,height,-width),at(reach,height,width),at(reach,height+thickness,width),at(reach,height+thickness,-width),
    ]);
    polygon(hall,outline[0],tone,surface.lacquer);
    polygon(hall,outline.at(-1),tone,surface.lacquer);
    for(let step=1;step<outline.length;step++)for(let face=0;face<4;face++){
      const next=(face+1)%4;
      polygon(hall,[outline[step-1][face],outline[step][face],outline[step][next],outline[step-1][next]],tint(tone,[.7,.91,1.07,.91][face]),surface.lacquer);
    }
  };
  beam([[.086,2.08,.53],[.147,2.131,.479],[.2,2.22,.39],[.255,2.398,.212],[.392,2.5,.11],[.61,2.57,.04]],.041,templeRed);
  const scroll=[at(.106,2.087),at(.205,2.324),at(.426,2.379),at(.584,2.392),at(.68,2.559)];
  const path=[...curve(scroll[0],scroll[1],scroll[2],13),...curve(scroll[2],scroll[3],scroll[4],13).slice(1)];
  hall.tube(path,part=>.019+.017*sin(PI*part),templeRed,surface.lacquer,9);
  for(const sign of [-1,1]){
    const whorl=Array.from({length:24},(_,index)=>{
      const angle=index/23*1.93*PI;
      const radius=.107-.012*angle;
      return at(.363+radius*sin(angle),2.428-radius*cos(angle),sign*.042);
    });
    hall.tube(whorl,part=>.017-.011*part,templeOchre,surface.lacquer,7);
    hall.tube(path.map(vertex=>vertex.clone().addScaledVector(side,sign*.025)),.005,templeOchre,surface.lacquer,5);
  }
  beam([[-.446,2.814,.081],[-.381,2.78,.116],[-.35,2.747,.137],[-.233,2.747,.135],[-.19,2.707,.163],[.18,2.707,.163],[.221,2.747,.135],[.35,2.747,.137],[.39,2.787,.101],[.46,2.814,.081]],.056,templeRed);
  beam([[-.611,2.952,.079],[-.548,2.915,.103],[-.482,2.896,.118],[-.374,2.896,.112],[-.331,2.849,.14],[.329,2.849,.14],[.416,2.943,.092]],.047,cypress);
  for(const sign of [-1,1]){
    dressed(hall,at(sign*.361,2.909),.151,.083,.151,templeRed,surface.lacquer,.013);
    dressed(hall,at(sign*.361,2.964),.182,.042,.182,templeOchre,surface.lacquer,.009);
  }
}

function templeFrame(hall,site,base){
  const span=1.426, depth=1.18;
  for(const side of [-1,1]){
    for(const end of [-1,1]){
      const foot=point(span*side,0,depth*end);
      const at=height=>foot.clone().add(point(0,height));
      dressed(hall,at(.429),.436,.06,.436,limestone,surface.ashlar,.014);
      turnware(hall,at(.453),[[0,.204],[.028,.205],[.043,.186],[.066,.18],[.089,.157],[.102,.154],[.123,.176],[.139,.17],[.153,.132]],limestone,surface.ashlar,32);
      turnware(hall,at(.59),[[0,.13],[.08,.131],[.461,.128],[1.447,.121],[2.019,.116],[2.091,.123]],templeRed,surface.lacquer,36);
      for(const height of [.616,.663,2.513,2.553])ringLine(hall,at(height),height<1?.131:.119,.007,templeIron);
      dressed(hall,at(2.666),.308,.127,.308,cypress,surface.lacquer,.021);
      dressed(hall,at(2.719),.352,.073,.352,templeRed,surface.lacquer,.011);
      carvedBracket(hall,foot,point(-side));
      carvedBracket(hall,foot,point(0,0,-end));
      const tip=point(2.302*side,3.681,2.046*end);
      hall.rod(tip,tip.clone().add(point(0,-.281)),.007,templeIron,surface.metal,5);
      turnware(hall,tip,[[-.233,.01],[-.245,.038],[-.318,.046],[-.353,.068],[-.365,.086],[-.371,.073],[-.308,.035]],bellMetal,surface.bronze,18);
      hall.rod(tip.clone().add(point(0,-.328)),tip.clone().add(point(0,-.494)),.007,templeIron);
      hall.oval(tip.clone().add(point(0,-.502)),.022,.064,.013,cinnabar,surface.silk,7,6,.016);
    }
    const lamp=point(side*1.598,2.338,1.597);
    lantern(hall,lamp,.734);
    hall.rod(lamp.clone().add(point(0,.219)),lamp.clone().add(point(0,.676)),.006,templeIron,surface.rope,7);
    dressed(hall,point(lamp.x,3.008,1.399),.09,.09,.652,cypress,surface.lacquer);
    const glow=site.lamp(lamp.clone().add(base));
    if(glow)glow.power=.716;
    for(const [height,thickness,width,tone] of [[2.639,.135,.137,templeRed],[2.727,.035,.164,templeOchre],[2.991,.106,.182,cypress],[3.057,.048,.218,templeRed]]){
      dressed(hall,point(0,height,depth*side),3.086,thickness,width,tone,surface.lacquer);
      dressed(hall,point(span*side,height),width,thickness,2.629,tone,surface.lacquer);
    }
    for(const across of [-.91,.91]){
      dressed(hall,point(across,3.109,side*.646),.118,.312,.167,walnut,surface.lacquer);
    }
    dressed(hall,point(side*.91,3.006),.161,.146,2.72,cypress,surface.lacquer);
    dressed(hall,point(0,3.33,side*.646),2.41,.132,.128,cypress,surface.lacquer);
    for(let rib=0;rib<=26;rib++){
      const edge=rib/13-1;
      const path=Array.from({length:9},(_,index)=>{
        const lift=index/8;
        const rise=1.356*(.59*lift+.41*lift*lift)+.552*abs(edge)**4.6*(1-.54*lift);
        return point(2.339*edge*(1-.728*lift),3.03+rise,side*2.077*(1-lift));
      });
      hall.tube(path,.031,cypress,surface.lacquer,7);
    }
  }
  for(const depth of [bellAnchor.z,.731]){
    dressed(hall,point(0,2.788,depth),3.012,.218,.248,cypress,surface.lacquer,.015);
    for(const sign of [-1,1])dressed(hall,point(sign*1.419,2.792,depth),.173,.344,.289,templeRed,surface.lacquer,.014);
  }
  tiledRoof(hall,point(0,3.122),4.678,4.154,1.356,{hip:.728,sweep:.552,grand:true,trim:templeRed});
  tiledRoof(hall,point(0,3.781),2.971,2.536,1.213,{hip:.52,sweep:.298,grand:true,trim:templeRed});
}
