const foothills = {
  pine:[0x304c43,0x446657,0x6c8755,0x869956],
  cypress:[0x203e42,0x245148,0x3d7061,0x658251],
  maple:[0x613b2d,0x9a4a25,0xb95021,0xe49536],
  harvest:[0x665a33,0x918441,0xc5a247,0xe4bd68],
  tea:[0x263e34,0x39583d,0x5b783b,0x98a952],
  winter:[0x354854,0x516776,0x849ba2,0xb0c6cf],
  shoal:[0x826f4e,0xae905c,0xc9b178,0xe4cb92],
  sedge:[0x494936,0x70643f,0x93805b,0xae9c73],
  alder:[0x423b2a,0x655436,0x897741,0xb38a49],
  russet:[0x543927,0x78452e,0x9d562e,0xb47943],
};
for(const colors of Object.values(foothills))colors.forEach((hex,index)=>{colors[index]=rgb(hex);});

function hillsideTree(work,root,height,colors,conifer){
  const lean=radial(random(0,tau),height*random(.017,.186),height);
  const top=root.clone().add(lean);
  work.tube([root,along(root,top,.59),top],ratio=>height*(.022-.019*ratio),cypress,surface.bark,5,false);
  const shade=blend(colors[1],colors[2],random());
  const count=conifer?13:8;
  for(let branch=0;branch<count;branch++){
    const part=branch/count;
    const angle=branch*2.4+height;
    const twist=sin(branch*21.3+height*17.7);
    const start=along(root,top,(conifer?.196+.053*twist:.36)+(conifer?.744:.564)*part);
    const length=height*(conifer?.361-.278*part:.14+.159*sin(part*PI))*random(.61,1.21);
    const end=start.clone().add(radial(angle,length,height*(conifer?.049+.047*twist:.153)));
    const span=height*(conifer?.241-.109*part:random(.196,.28));
    work.rod(start,end,.009*height,walnut,surface.timber,4);
    const pigment=tint(shade,.716+.437*part);
    for(let sprig=0;sprig<(conifer?12:19);sprig++){
      const bearing=angle+sprig*2.39996;
      const bud=along(start,end,random(.283,1.16));
      const side=radial(bearing,span*random(.39,1.29),span*random(conifer?-.19:.06,conifer?.826:.637));
      const cross=radial(bearing+PI*.5,span*random(.21,.493),conifer?.218*span*sin(bearing*3.69):0);
      const tip=bud.clone().add(side);
      const kind=conifer?surface.needles:surface.foliage;
      const first=work.vertex(bud.clone().sub(cross),tint(pigment,.61),kind,0,0);
      work.vertex(bud.clone().add(cross),tint(pigment,.72),kind,1,0);
      work.vertex(tip.clone().add(cross),blend(pigment,colors[3],random(.061,.368)),kind,1,1,.028);
      work.vertex(tip.sub(cross),tint(pigment,1.16),kind,0,1,.028);
      work.quad(first,first+1,first+2,first+3);
    }
  }
}

function gridSampler(positions,base,columns,rows){
  const stride=(columns+1)*3;
  const corner=point();
  return (across,rise)=>{
    const horizontal=clamp(across)*columns,vertical=clamp(rise)*rows;
    const column=min(floor(horizontal),columns-1),row=min(floor(vertical),rows-1);
    const first=base+row*stride+column*3;
    const part=horizontal-column,level=vertical-row;
    const third=part>level?first+3:first+stride;
    const result=point().fromArray(positions,first).multiplyScalar(1-max(part,level));
    result.addScaledVector(corner.fromArray(positions,third),abs(part-level));
    return result.addScaledVector(corner.fromArray(positions,first+stride+3),min(part,level));
  };
}

function terracedFields(work,side,away,width,depth,height,family,turn){
  const tea=family==="tea";
  const palette=(tea?[0x343e31,0x475436,0x647045,0x878950]:[0x554c38,0x7c7044,0xab8e51,0xc3a868]).map(rgb);
  const loam=rgb(0x524935),silt=rgb(0x72694f),sky=rgb(0x81918a);
  const seed=random(0,57),hand=turn<0?-1:1;
  const count=Math.round(2+height*1.75),columns=Math.ceil(width*15);
  const steps=Array.from({length:count},()=>random(.63,1.35));
  const total=steps.reduce((sum,step)=>sum+step,0);
  const origin=point(side,0,away);
  const contours=Array.from({length:columns+1},(_,column)=>{
    const across=2*column/columns-1;
    const lobe=noise(across*2.11,seed)-.5;
    const front=1.014-.48*across**2+.24*lobe+.089*sin(across*5.42+seed);
    const crest=-.398+.157*sin(across*3.93+seed*.47)+.198*lobe;
    const runs=[0];
    for(let level=0;level<count;level++){
      const breadth=.43+1.12*noise(seed+across*2.23,level*.813)+.22*sin(4.7*across+level+seed);
      runs.push(runs[level]+breadth);
    }
    const lines=runs.map(distance=>mix(front,crest,distance/runs[count]));
    return {across,lines,crest};
  });
  const place=(across,lift,front)=>point(width*across,lift,depth*front).applyAxisAngle(up,turn).add(origin);
  function slope(across,grade){
    const shoulder=abs(across-.129*hand*grade+.126*(noise(across*3+seed,grade*2.8)-.5));
    const edge=1-smooth(.53-.243*grade,.989-.076*grade,shoulder);
    const gully=abs(across+.326*hand-.136*sin(grade*6.4+seed));
    const hollow=(1-smooth(.013,.183,gully))*smooth(.22,.73,noise(seed,grade*3.14));
    return edge*(1-.341*hollow)*(1-smooth(.87,1,abs(across)));
  }
  let elevation=0;
  for(let level=0;level<count;level++){
    const lower=elevation;
    elevation+=steps[level]/total;
    const upper=elevation;
    const apron=random(.215,.396),lip=random(.018,.054);
    const terrace=blend(palette[1],palette[2],random(.12,.79));
    const pool=level%3===(tea?0:1)?random(.26,.73):-1;
    const span=random(.083,.19)*(tea?.56:1);
    const wet=(part,along)=>smooth(.81,1.043,1.85-((part-pool)/span)**2-((along-.517-.058*sin(19*part+seed))/.389)**2);
    const coverage=(part,along)=>{
      const shoulder=slope(2*part-1,(level+along)/count);
      const patch=noise(7.41*part+seed,level*1.18+.6*along);
      return smooth(.58,.963,shoulder)*smooth(.156,.52,patch)*(1-wet(part,along));
    };
    function sample(part,rise,face){
      const {across,lines}=contours[Math.round(part*columns)];
      const cut=apron+.192*(noise(seed+across*3.8,level)-.5);
      const tread=face?cut*rise:mix(cut,1,rise);
      const grade=(level+tread)/count;
      const front=mix(lines[level],lines[level+1],tread);
      const edge=slope(across,grade);
      const wild=mix(lower,upper,tread)+.061*(noise(across*4,grade*5+seed)-.5);
      const bed=face?mix(lower,upper,mix(rise,smooth(0,1,rise),.53)):upper;
      const bank=face?lip*rise**3:lip*(1-smooth(0,.23,rise));
      const lift=height*edge*mix(wild,bed,smooth(.68,.984,edge))+bank*edge-.16;
      return place(across,lift,front);
    }
    const wall=gridSampler(work.positions,work.positions.length,columns,5);
    work.sheet(columns,5,(part,rise)=>sample(part,rise,true),(part,rise,pos)=>{
      const grain=noise(pos.x*3.11,pos.z*2.73);
      return tint(blend(loam,palette[1],.52*rise),.56+.27*rise+.315*grain);
    },surface.hillside);
    const bed=gridSampler(work.positions,work.positions.length,columns,8);
    work.sheet(columns,8,(part,rise)=>sample(part,rise,false),(part,rise,pos)=>{
      const soil=blend(silt,terrace,.13+.71*coverage(part,rise));
      return tint(blend(soil,sky,.57*wet(part,rise)),.652+.236*noise(pos.x*2,pos.z*2)+.073*rise);
    },surface.paddy);
    if(pool>0){
      work.sheet(44,5,(part,rise)=>{
        const along=pool+span*(part*2-1)*.894;
        const channel=.517+.058*sin(19*along+seed)+.319*(2*rise-1)*sqrt(max(0,4*part*(1-part)));
        const pos=bed(along,channel);
        pos.y+=.009*smooth(.928,.998,slope(2*along-1,(level+channel)/count))-.003;
        return pos;
      },(part,rise,pos)=>blend(silt,sky,.24+.34*sin(PI*rise)+.22*noise(pos.x*.57,8.3*pos.z)),surface.tea);
    }
    const rows=tea?2+floor(random(0,2)):2;
    for(let row=0;row<rows;row++){
      const crop=blend(terrace,palette[3],random(.056,.229));
      work.sheet(columns,5,(part,rise)=>{
        const along=.112+.856*(row+.061+.847*rise+.065*sin(16.2*part+level))/rows;
        const pos=bed(part,along);
        const vigor=coverage(part,along)*(.44+.76*noise(pos.x*4.52,pos.z*4.26));
        pos.y+=(tea?.169:.088)*vigor*sin(PI*rise)**.62-.022;
        return pos;
      },(part,rise,pos)=>tint(crop,.567+.231*sin(PI*rise)+.236*noise(pos.x*3,pos.z*3)),surface.paddy,
      (part,rise)=>.009*sin(PI*rise));
    }
    for(let tuftIndex=0;tuftIndex<width*24;tuftIndex++){
      const part=random(),along=random(.024,.975);
      const root=bed(part,along);
      if(root.y<.032||wet(part,along)>.1)continue;
      const clump=coverage(part,along);
      if(along>.131&&random()>clump)continue;
      const size=random(.061,.201)*(.529+.731*clump);
      root.y-=.019;
      grasses(work,root,size,tea?5:7,palette);
    }
    for(let cluster=0;cluster<width*6;cluster++){
      const part=random(.04,.96),along=random(.07,.97);
      const shoulder=slope(2*part-1,(level+along)/count);
      const root=cluster%3===0?wall(part,along):bed(part,along);
      if(root.y<.066||shoulder>.91&&coverage(part,along)>.29||wet(part,along)>.024)continue;
      root.y-=.042;
      const size=random(.152,.617)*(.623+.84*noise(root.x*1.3,root.z));
      grasses(work,root,size*.713,11,palette);
      if(shoulder<.886&&cluster%4===0)floodplainTree(work,root,size*1.312,foothills.pine);
      else if(cluster%2===0)foliage(work,root.add(point(0,.27*size)),size,foothills.pine,65);
    }
  }
  const back=gridSampler(work.positions,work.positions.length,columns,22);
  work.sheet(columns,22,(part,rise)=>{
    const {across,crest}=contours[Math.round(part*columns)];
    const shoulder=slope(across,1);
    const front=mix(crest,-1.118+.189*across**2,rise);
    const wild=1+.061*(noise(across*4,5+seed)-.5);
    const ridge=shoulder*mix(wild,1,smooth(.68,.984,shoulder));
    const folds=.192*sin(PI*rise)*(noise(across*3.71,rise*4.33+seed)-.19);
    return place(across,height*ridge*(1-smooth(.062,1,rise)+folds)-.16,front);
  },(part,rise,pos)=>tint(blend(loam,foothills.pine[1],noise(pos.x*.86,pos.z*.71)),.781),surface.hillside);
  for(let tree=0;tree<width*3.14;tree++){
    const part=random(.032,.965),root=back(part,random(.016,.788));
    if(root.y<.076||noise(seed,part*7.6)<.327)continue;
    root.y-=.065;
    if(tree%3===1)floodplainTree(work,root,random(.633,1.524),foothills.pine);
    else hillsideTree(work,root,random(.473,1.489),foothills.pine,true);
  }
}

function ridge(work,side,away,width,depth,height,family,amount=0,shape="hill",turn=0,reserve){
  const palette=foothills[family];
  const seed=random(0,163);
  const floodplain=shape==="bar"||shape==="woodland";
  const sand=family==="shoal"||floodplain;
  const field=shape==="field";
  const steep=shape==="crag";
  if(field)return terracedFields(work,side,away,width,depth,height,family,turn);
  const terrain=(across,front)=>{
    const drift=noise(seed+across*2.116,front*2.31)-.5;
    const fold=noise(front*4.55,across*5.7+seed)-.5;
    const grain=noise(across*12.117+seed,front*9.604)-.5;
    const bend=front+.17*sin(across*3.1+seed)+.103*drift;
    const contour=1-across*across-bend*bend+(.53*drift+.217*fold+.093*grain)*(1-smooth(1,1.32,max(abs(across),abs(front))));
    const rise=pow(clamp(contour,0,1.36),steep?.557:1.084);
    const cliff=steep?.244*fold+.197*grain:.058*grain;
    const bar=clamp(contour+.184*fold-.131*grain);
    const lift=floodplain?height*(.62*bar+.38*smooth(0,.57,bar))*(.85+.32*drift+.24*fold)-.083+.049*grain+min(0,contour)*.61:
      height*rise-.126+min(0,contour)*1.34+cliff;
    const pos=point(across*width,lift,front*depth).applyAxisAngle(up,turn).add(point(side,0,away));
    if(reserve)pos.y=mix(reserve.center.y,pos.y,smooth(-.086,.398,reserve.edge(pos.x,pos.z)));
    return pos;
  };
  const tone=(part,rise,pos)=>{
    const shade=noise(pos.x*.827+seed,pos.z*1.03);
    const warmth=noise(pos.x*2.893,pos.z*2.97);
    const ground=family==="maple"?foothills.pine:palette;
    const base=floodplain?blend(ground[0],ground[2],.287+.473*shade+.19*warmth):blend(ground[sand?1:0],ground[2],.154+shade*.76);
    const brightness=sand?.87:family==="winter"?.8:.673;
    return tint(base,brightness*(.67+.336*warmth+.151*clamp(pos.y/height)));
  };
  const kind=sand&&shape!=="woodland"?surface.sand:surface.hillside;
  const columns=Math.ceil(clamp(width*8,36,112));
  const rows=Math.ceil(clamp(depth*9,24,72));
  const sample=gridSampler(work.positions,work.positions.length,columns,rows);
  work.sheet(columns,rows,(part,rise)=>terrain((part-.5)*2.68,(rise-.5)*2.84),tone,kind);
  const position=(across,front)=>sample(across/2.68+.5,front/2.84+.5);
  if(floodplain){
    tidalMeadow(work,position,amount,shape==="woodland"?7:away<0?2:0);
    return position;
  }
  const reserved=(pos,margin)=>reserve&&reserve.edge(pos.x,pos.z)<margin;
  for(let tree=0;tree<amount;tree++){
    const angle=tree*2.39996;
    const radius=sqrt(random(.016,.874));
    const root=position(radius*cos(angle),radius*sin(angle));
    if(root.y<.051||reserved(root,.593))continue;
    if(sand){
      const size=random(.197,.586);
      for(let tuft=0;tuft<4;tuft++)swordGrass(work,root.clone().add(radial(tuft*2.4,random(.021,.22),-.054)),size,true);
      if(tree%3===0)plume(work,root,size*1.56,true);
    }else{
      root.y-=steep?.263:.154;
      const conifer=family==="winter"||family==="cypress"||family==="pine"&&tree%4!==1;
      hillsideTree(work,root,random(.656,2.224)*(steep?1.16:1),palette,conifer);
      if(!conifer&&tree%3===0)foliage(work,root.clone().add(point(0,1.244)),.881,palette,147);
    }
  }
  if(!sand){
    const brush=family==="maple"?foothills.maple:foothills.pine;
    const count=Math.ceil(width*depth*3.17);
    for(let plant=0;plant<count;plant++){
      const angle=plant*2.4;
      const radius=sqrt(random(.012,1.071));
      const root=position(radius*cos(angle),radius*sin(angle));
      if(root.y<.012||reserved(root,.493))continue;
      const growth=noise(root.x*.709,root.z*.748+seed);
      const cold=family==="winter";
      const scale=random(.142,.514)*(.439+1.268*growth)*(cold?.612:1);
      const shade=pick(cold?foothills.winter:growth>.514?brush:foothills.cypress);
      root.y-=cold?.061:.101;
      for(let branch=0;branch<9;branch++){
        const length=scale*random(.44,1.19);
        const bend=sin(branch*11.31+root.x*17.83+root.z*4.51);
        tuft(work,root,branch*2.4+angle,(cold?.027:.058)*length,(.637+.283*bend)*length,length*(.689-.278*bend),tint(shade,random(.617,1.18)),cold?surface.grass:surface.leaf,.029);
      }
      if(steep&&growth<.38&&plant%4===0){
        const span=random(.386,.913);
        const outcrop=root.clone().add(point(0,-.302*span));
        const graniteTone=tint(pick(granite),.518);
        splitRock(work,outcrop,span*1.241,span*1.013,span*.892,graniteTone,10);
        const satellite=position(radius*cos(angle)+span*.64/width,radius*sin(angle)+span*.323/depth);
        satellite.y-=.29*span;
        splitRock(work,satellite,span*.847,span*.651,span*.791,graniteTone,8);
      }
    }
  }
  for(let cluster=0;cluster<(sand?26:49);cluster++){
    const angle=cluster*2.4;
    const radius=random(.712,1.078);
    const root=position(radius*cos(angle),radius*sin(angle));
    if(root.y<-.126||root.y>1.435||reserved(root,.786))continue;
    const size=random(.111,steep?.973:.561)*(sand?.48:1);
    root.y-=size*.188;
    splitRock(work,root,size,size*random(.55,steep?1.72:.96),.82*size,tint(pick(granite),.745),size>.426?9:5);
    if(!steep&&cluster%2===0)swordGrass(work,root,.318,sand);
  }
  if(!sand){
    const seeds=stream(floor(seed*16247));
    const old=random;
    random=seeds;
    for(let index=0;index<Math.ceil(width*depth*(reserve?128:5.6));index++){
      const angle=index*2.39996;
      const radius=sqrt(seeds(.138,1.223));
      const root=position(radius*cos(angle),radius*sin(angle));
      if(root.y<.008||reserved(root,.192))continue;
      const growth=noise(root.x*1.163,root.z*1.412);
      if(growth<.25)continue;
      grasses(work,root.add(point(0,-.026)),seeds(.159,.437)*(.44+growth),reserve?13:6,family==="winter"?palette:boxwood);
    }
    random=old;
  }else{
    const old=random;
    random=stream(floor(seed*71368));
    for(let index=0;index<min(420,Math.ceil(width*depth*31));index++){
      const angle=index*2.4;
      const radius=sqrt(random(.018,1.18));
      const root=position(radius*cos(angle),radius*sin(angle));
      if(root.y<.02)continue;
      const size=random(.126,.499);
      grasses(work,root.clone().add(point(0,-.03)),size,9,foothills.harvest);
      if(index%8===0)plume(work,root,size*1.69,true);
    }
    random=old;
  }
  return position;
}

function floodplainTree(work,root,height,palette){
  const turn=random(0,tau);
  const lean=radial(turn,random(.064,.247)*height,.67*height);
  const crown=root.clone().add(lean);
  const knee=along(root,crown,.39).add(radial(turn+2.41,.103*height));
  const trunk=curve(root,knee,crown,7);
  sapwood(work,trunk,height*.039,.009*height,cypress,7);
  const forks=height>1?7:4;
  for(let fork=0;fork<forks;fork++){
    const start=trunk[2+fork%6];
    const angle=turn+fork*2.39996+random(-.39,.39);
    const reach=height*random(.149,.455);
    const end=start.clone().add(radial(angle,reach,height*random(.116,.367)));
    const elbow=along(start,end,.62).add(radial(angle+.942,reach*.22,-height*.081));
    sapwood(work,curve(start,elbow,end,4),height*.016,height*.003,cypress,4);
    const radius=height*random(.124,.237);
    for(let twig=0;twig<3;twig++){
      const tip=end.clone().add(radial(angle+2.4*twig,radius*random(.31,.94),radius*random(.12,.84)));
      sapwood(work,[end,tip],height*.005,height*.0014,walnut,3);
      foliage(work,tip,radius*random(.628,1.139),palette,height>1?46:26);
    }
  }
}

function tidalMeadow(work,position,amount,trees){
  const seed=random(0,87);
  for(let patch=0;patch<amount;patch++){
    const across=random(-1,1),front=random(-1,1);
    const root=position(across,front);
    if(root.y<-.057)continue;
    const growth=noise(root.x*.743,root.z*.924+seed);
    if(growth<.289)continue;
    const size=random(.179,.521)*(.49+.87*growth);
    const palette=growth>.69?foothills.alder:foothills.sedge;
    for(let clump=0;clump<5;clump++){
      const foot=position(across+random(-.062,.062),front+random(-.091,.091));
      if(foot.y<-.065)continue;
      foot.y-=.023;
      grasses(work,foot,size*random(.47,1.21),8,palette);
      if(clump<2&&growth>.431&&foot.y<.194)plume(work,foot,size*random(1.02,2.19),true);
    }
    if(root.y>.109&&growth>.583&&patch%3===0){
      root.y-=.04;
      floodplainTree(work,root,size*random(.63,1.38),patch%2?foothills.russet:palette);
    }
  }
  for(let grove=0;grove<trees;grove++){
    const across=random(-.83,.83),front=random(-.53,.41);
    const size=random(.892,2.179);
    const palette=grove%3?foothills.alder:foothills.russet;
    for(let sapling=0;sapling<3;sapling++){
      const root=position(across+random(-.102,.102),front+random(-.183,.183));
      if(root.y<.132)continue;
      root.y-=.057;
      floodplainTree(work,root,size*(sapling?random(.33,.78):1),palette);
    }
  }
}

function settleSandbars(site){
  const meadow=new Shapes();
  const mud=rgb(0x776a55),moss=rgb(0x646043);
  const shoreKinds=[surface.sand,surface.stone,surface.grass,surface.reed];
  for(const mesh of site.island.children){
    if(!mesh.isMesh||mesh.userData.vessel||mesh.position.lengthSq()!==0)continue;
    const {position,normal,pigment,details}=mesh.geometry.attributes;
    if(!details||!shoreKinds.includes(details.getX(0)))continue;
    const sand=details.getX(0)===surface.sand;
    for(let vertex=0;vertex<position.count;vertex++){
      const height=position.getY(vertex);
      const side=position.getX(vertex),away=position.getZ(vertex);
      const opening=smooth(2.28,3.08,away)*smooth(.38,1.596,side);
      const lowTide=1-.529*opening;
      const grade=clamp(height/.96);
      const lift=(height-.321*smooth(0,1,grade))*lowTide;
      position.setY(vertex,lift);
      normal.setY(vertex,normal.getY(vertex)/((1-6*.321/.96*grade*(1-grade))*lowTide));
      if(!sand)continue;
      const growth=noise(side*.931,away*1.171);
      const dry=smooth(.018,.243,lift);
      const color=blend(mud,moss,smooth(.16,.737,growth));
      const shade=blend(color,[pigment.getX(vertex),pigment.getY(vertex),pigment.getZ(vertex)],.12+.431*dry*(1-growth));
      pigment.setXYZ(vertex,...shade);
      if(lift<.047||growth<.552||random()>.109||opening>.31)continue;
      const root=point(side,lift-.019,away);
      grasses(meadow,root,random(.106,.337),11,foothills.sedge);
      if(growth>.66&&random()<.112)floodplainTree(meadow,root,random(.271,.707),foothills.alder);
    }
    mesh.geometry.normalizeNormals();
    mesh.geometry.computeBoundingSphere();
  }
  if(meadow.indices.length)site.island.add(meadow.mesh(site.material));
}

function mountainRange(work,index,layer){
  const rear=layer===3;
  const offset=layer*23.4+34;
  const amplitude=[8.37,12.49,17.79,12.2][layer];
  const lakeHeight=[1.63,3.38,5.84,4.76][layer];
  const shoulder=[-.349,.487,-.188,.374][layer];
  const headland=[.279,-.164,.578,-.463][layer];
  const palette=foothills[rear?"cypress":"pine"];
  const falloff=[.38,.86,1.17,.871,.046,.587,1.213,.633];
  const span=reach*stops.length;
  const sample=(column,depth)=>{
    const side=reach*(column-.5);
    const along=side+index*reach;
    const phase=tau*along/span;
    const across=cos(phase)*43.29+offset;
    const away=sin(phase)*43.29;
    const between=along/reach;
    const shore=stopGap(between-4);
    const lake=1-smooth(.32+layer*.177,1.067+layer*.19,abs(shore+.076*layer-.123));
    const first=floor(between);
    const relief=mix(falloff[wrapStop(first)],falloff[wrapStop(first+1)],smooth(.06,.94,between-first));
    const drift=noise(across*.137,away*.137)-.5;
    const spur=exp(-(((shore-shoulder)/.253)**2));
    const shoulderLine=exp(-(((shore-headland)/.217)**2));
    const winding=depth*2-1+.457*drift+.133*(noise(across*.41,away*.41)-.5)+lake*(.19*spur-.159*shoulderLine);
    const broad=noise(across*.096+winding*.37,away*.096-winding*.39);
    const corrie=noise(across*.31-winding*.51,away*.31+winding*.61);
    const crag=noise(across*.836+winding*2.24,away*.836+winding*1.82);
    const gravel=noise(across*2.81-winding*5.183,away*2.81+winding*6.19);
    const exposure=1-winding*winding*1.96;
    const erosion=.269*abs(corrie-.49)+.146*abs(crag-.48)+.052*(gravel-.5);
    const peaks=.314+.891*broad+.171*corrie+.059*crag;
    const banks=(.363+.432*broad+.233*corrie+.102*crag)*(.793+.529*spur+.291*shoulderLine);
    const notch=1-.39*exp(-((cos(phase)-.999)**2*57+((sin(phase)+.157)*7.27)**2));
    const height=mix(amplitude*(.228+.772*relief)*peaks,lakeHeight*banks,lake)*pow(max(0,exposure+erosion),.791)*notch;
    const distance=(rear?75:[26,46,69][layer])+depth*(rear?26:23)+(1-relief)*4.1+lake*(3.93*drift-5.42*spur+3.14*shoulderLine);
    return point(side,height*(smooth(0,.104,depth)*(1-smooth(.886,1,depth)))-.439,(rear?1:-1)*distance);
  };
  const density=layer===0?152:96,rows=layer===0?54:36;
  const ground=gridSampler(work.positions,work.positions.length,density,rows);
  work.sheet(density,rows,sample,(part,level,pos)=>{
    const weight=noise((pos.x+index*reach)*.481,pos.z*.742);
    return tint(blend(palette[0],palette[2],weight*.431),.691+.026*pos.y);
  },surface.mountain);
  if(rear||layer===2)return;
  const scatter=stream(11976+index*873+layer*534);
  for(let tree=0;tree<(layer===0?2860:1400);tree++){
    const part=scatter();
    const root=ground(part,scatter(.087,.661));
    if(root.y<.114)continue;
    const grove=noise((root.x+index*reach)*.331,root.z*.413);
    const size=scatter(.122,.596)*(.42+.942*grove);
    root.y-=size*.214;
    const pine=scatter()<.294+.399*grove;
    const width=size*(pine?.263:.592);
    const tone=tint(blend(palette[0],palette[2],scatter(.022,.539)),scatter(.53,.963));
    const tip=root.clone().add(point(size*scatter(-.071,.071),size));
    const cap=tint(tone,pine?1.16:1.29);
    for(let axis=0;axis<2;axis++){
      const side=radial(axis*PI*.5+tree*2.39996,width);
      const kind=pine?-1:-2;
      const first=work.vertex(root.clone().sub(side),tone,surface.mountain,-1,0,kind);
      work.vertex(root.clone().add(side),tone,surface.mountain,1,0,kind);
      work.vertex(tip.clone().add(side),cap,surface.mountain,1,1,kind);
      work.vertex(tip.clone().sub(side),cap,surface.mountain,-1,1,kind);
      work.quad(first,first+1,first+2,first+3);
    }
  }
}

function landscape(site){
  const land=new Shapes();
  const index=site.index;
  const horizon=new THREE.Group();
  for(let layer=0;layer<4;layer++){
    const far=new Shapes();
    mountainRange(far,index,layer);
    const peaks=far.mesh(site.material);
    peaks.layers.set(6);
    peaks.renderOrder=1;
    horizon.add(peaks);
  }
  site.root.add(horizon);
  site.horizon=horizon;
  const rise=(...args)=>ridge(land,...args);
  if(index===0){
    const lip=rise(-7.627,-2.473,3.256,4.446,1.698,"pine",21,"hill",-.207);
    const screen=rise(-8.952,-8.496,3.627,4.927,2.163,"cypress",31,"hill",.251);
    rise(7.426,-6.366,6.731,3.826,1.406,"pine",33,"hill",-.256);
    rise(1.962,-15.337,11.881,4.711,2.838,"pine",62,"hill",.182);
    oldTree(land,lip(.191,.16).add(point(0,-.138)),5.94,-1,evergreen);
    oldTree(land,screen(.397,.215).add(point(0,-.137)),6.39,1,willowGreen,"willow");
    for(let cluster=0;cluster<124;cluster++){
      const root=lip(random(-.51,.32),random(.671,1.013));
      if(root.y>-.129)grasses(land,root,random(.24,.74),17,boxwood);
    }
    for(let course=0;course<3;course++)for(let stone=0;stone<12;stone++){
      const side=-5.779-stone*.381+course*.114;
      const away=1.647+.148*cos(stone*.53)-course*.109;
      splitRock(land,point(side,.096+course*.223,away),random(.246,.391),random(.15,.235),.354,tint(pick(granite),.69),8);
    }
    rise(-16.28,-22.11,9.69,6.39,2.43,"pine",58,"hill",-.356);
    rise(14.695,-24.86,9.79,6.03,2.541,"cypress",47,"hill",.233);
    rise(3.378,-29.17,7.841,4.532,1.803,"pine",27,"hill",.126);
  }else if(index===1){
    rise(-6.984,-11.932,10.14,8.36,2.66,"harvest",6,"field",-.283);
    rise(7.014,-11.414,8.97,7.933,2.198,"harvest",7,"field",.47);
    rise(9.743,-3.632,5.417,3.316,1.31,"harvest",18,"hill",.226);
    rise(-9.301,-2.839,4.18,2.638,1.28,"pine",13,"hill",-.63);
    rise(-7.91,-23.62,8.86,4.96,5.05,"cypress",24,"crag",-.32);
    rise(6.38,-20.74,9.46,5.13,5.34,"pine",29,"hill",.37);
    rise(-3.82,-15.77,7.12,3.04,3.41,"pine",17,"hill",-.43);
  }else if(index===2){
    rise(-6.347,-11.16,9.137,7.61,4.93,"pine",48,"crag",.25);
    rise(8.56,-9.662,6.38,7.059,4.36,"maple",43,"crag",-.518);
    rise(-8.429,-3.742,4.573,5.938,2.052,"maple",33,"hill",.439);
    rise(7.986,-2.751,3.986,4.856,1.79,"pine",26,"hill",-.513);
    rise(1.741,-20.843,12.064,8.967,6.397,"cypress",36,"crag");
  }else if(index===3){
    rise(1.88,-12.735,14.961,9.042,3.612,"cypress",83,"hill",-.177);
    rise(-7.513,-3.934,4.719,6.658,1.773,"cypress",27,"hill",.08);
    rise(7.886,-3.746,4.956,5.665,1.854,"pine",31,"hill",-.183);
    for(const side of [-1,1]){
      const reedbed=rise(side*8.913,.283,2.256,3.163,.682,"pine",1);
      for(let group=0;group<3;group++)bambooGrove(land,reedbed(random(-.51,.381),random(-.427,.309)).add(point(0,-.39)),random(2.22,4.395),6,.64);
    }
  }else if(index===4){
    rise(-15.646,-24.299,9.72,4.274,1.456,"pine",12,"hill",-.408);
    rise(15.457,-18.988,7.831,3.414,.852,"cypress",9,"hill",.224);
    rise(10.824,-14.917,3.826,1.476,.438,"pine",1,"hill",-.338);
  }else if(index===5){
    rise(-10.046,-13.419,9.26,6.871,2.841,"winter",28,"hill",-.297);
    rise(10.938,-16.671,9.371,6.221,3.982,"winter",38,"hill",.286);
    rise(-8.817,-.963,4.134,4.17,1.437,"winter",16);
    rise(8.987,-1.646,3.862,3.31,1.048,"winter",7);
    rise(5.182,-25.34,13.122,5.82,2.638,"winter",17,"hill");
  }else if(index===6){
    rise(-7.581,-12.996,9.441,8.802,5.583,"pine",44,"crag",-.169);
    rise(7.849,-11.812,8.761,7.622,3.872,"tea",9,"field",.214);
    rise(-9.632,-3.741,5.743,5.482,1.992,"tea",8,"field",-.36);
    rise(9.791,-3.216,5.112,6.019,1.777,"tea",7,"field",.493);
    rise(1.832,-20.93,13.919,8.932,8.263,"cypress",36,"crag");
  }else{
    settleSandbars(site);
    rise(-4.51,-9.368,12.791,4.394,.441,"sedge",231,"bar",-.203);
    rise(8.431,-5.134,6.589,2.486,.329,"sedge",117,"bar",.472);
    rise(-9.796,2.98,5.133,1.57,.291,"sedge",67,"bar",.517);
    rise(9.318,3.942,5.223,1.628,.321,"sedge",73,"bar",-.426);
    rise(1.17,-19.53,14.648,5.39,.772,"alder",228,"woodland",.083);
  }
  const slopes=site.add(land).geometry;
  const {position,details}=slopes.attributes;
  const indices=slopes.index.array;
  const submerged=[];
  const reachesWater=vertex=>position.getY(vertex)<=max(0,details.getW(vertex));
  for(let offset=0;offset<indices.length;offset+=3){
    const first=indices[offset],second=indices[offset+1],third=indices[offset+2];
    if(reachesWater(first)||reachesWater(second)||reachesWater(third))submerged.push(first,second,third);
  }
  const bed=new THREE.BufferGeometry();
  for(const [name,attribute] of Object.entries(slopes.attributes))bed.setAttribute(name,attribute);
  bed.setIndex(submerged);
  bed.boundingSphere=slopes.boundingSphere;
  const shoal=new THREE.Mesh(bed,site.material[0]);
  shoal.layers.set(4);
  site.valley.add(shoal);
}
