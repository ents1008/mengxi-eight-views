function pennantFeather(work,root,tip,side,width,arch,tone){
  const measure=side.clone().normalize();
  work.sheet(4,6,(part,rise)=>{
    const edge=2*part-1;
    const shape=pow(max(0,sin(PI*(.084+.916*rise))),.56);
    return along(root,tip,rise).addScaledVector(measure,edge*width*shape).add(point(0,arch*shape*(1-.32*edge*edge)));
  },tone,surface.down);
}

function dabblingGoose(site,origin,turn,size){
  const plumage=new Shapes();
  const sepia=rgb(0x645347), straw=rgb(0x9c8872), chalk=rgb(0xe7ded1);
  const umber=rgb(0x433a32), ochre=rgb(0xe3966b);
  const phase=random(0,tau);
  const order=site.swimmers.length;
  const variation=.76+.236*noise(order*2.781,origin.z);
  const flank=part=>.166*max(.00001,sin(PI*part))**.531*(1.24-.59*part);
  plumage.sheet(32,29,(around,part)=>{
    const radius=flank(part);
    return point(-.317+.709*part,radius*.738*cos(tau*around)+.087*part**3+.018*(1-part)**3,radius*sin(tau*around));
  },(around,part,pos)=>blend(chalk,straw,smooth(-.083,.047,pos.y)*(.73+.263*part)),surface.feather);
  for(const sign of [-1,1]){
    for(let row=0;row<5;row++){
      for(let quill=0;quill<11-row;quill++){
        const part=(quill+.36*(row%2))/(11-row);
        const height=.107-row*.019+.022*sin(PI*part);
        const transverse=sign*(.079+.022*row);
        const root=point(-.193+part*.392,height,transverse*.791);
        const tip=point(-.076+.421*part,height-.017+.027*part,transverse*(1.113-.531*part**2.69));
        const shade=tint(blend(sepia,straw,.118*row),.743+.318*noise(quill*4.7,row+order*.41));
        pennantFeather(plumage,root,tip,point(.163,.728,-sign*.641),.032,.013,shade);
      }
    }
    for(let quill=0;quill<5;quill++){
      const away=sign*(.011+.022*quill);
      pennantFeather(plumage,point(.097,.102,away),point(.462-.021*quill,.118+.006*quill,away*1.17),point(0,0,1),.025,.019,quill===4?chalk:umber);
    }
    for(let quill=0;quill<6;quill++){
      const side=sign*(.116+.008*quill);
      pennantFeather(plumage,point(-.164+.036*quill,.031,side),point(.012+.046*quill,.003,side*.931),up,.019,.006,tint(chalk,.81+.032*quill));
    }
  }
  const goose=site.add(plumage,origin,turn,size);
  goose.userData.bird=true;
  const neck=new Shapes();
  const head=point(-.133,.341*variation);
  const section=thrownProfile([[.015,-.059,.086,.083],[-.001,.004,.12,.103],[-.027,.054,.109,.097],[-.044,.097,.084,.076],[-.057,.142,.061,.056],[-.062,.198,.05,.047],[-.059,.241,.048,.046],[-.068,.274,.05,.048],[-.094,.294,.066,.053],[-.122,.313,.088,.059],[-.136,.337,.095,.064],[-.136,.359,.088,.062],[-.13,.383,.072,.053],[-.125,.402,.044,.034],[-.124,.411,.0002,.0002]],5);
  neck.sheet(42,section.length-1,(around,rise)=>{
    const [side,height,width,depth]=section[Math.round(rise*(section.length-1))];
    return point(side+width*cos(tau*around),height*variation,depth*sin(tau*around));
  },(around,rise)=>{
    const band=cos(tau*around);
    const pigment=blend(straw,sepia,smooth(.092,.779,rise));
    const throat=(1-smooth(.48,.79,rise))*(.42-.41*band);
    return blend(pigment,chalk,.52*throat);
  },surface.feather);
  const at=(side,lift,away=0)=>head.clone().add(point(side,lift,away));
  for(const sign of [-1,1]){
    neck.oval(at(-.031,.011,sign*.057),.0127,.0129,.006,tint(straw,1.26),surface.feather,16,9);
    neck.oval(at(-.031,.011,sign*.061),.009,.009,.005,tar,surface.tea,16,9);
    neck.oval(at(-.034,.015,sign*.065),.0022,.0021,.0017,milk,surface.porcelain,8,6);
    neck.oval(at(-.127,-.008,sign*.026),.008,.0028,.003,umber,surface.feather,9,5);
  }
  for(const sign of [-1,1]){
    neck.sheet(14,10,(part,rise)=>{
      const tip=sqrt(max(.0001,1.-rise**9));
      const span=(.044-.032*rise+.008*rise**4)*sin(PI*part)*tip;
      const depth=(.037-.012*rise)*cos(PI*part)*tip;
      return at(-.069-.113*rise,-.017-.017*rise+sign*(.00045+.754*span),depth);
    },(part,rise)=>blend(ochre,umber,smooth(.754,.997,rise)),surface.feather);
  }
  const pivot=neck.mesh(site.material);
  pivot.position.set(-.176,.052,0);
  goose.add(pivot);
  site.swimmers.push(goose);
  const bill=point();
  const ring=[bill,0];
  site.eddies.push(ring);
  const contact=at(-.183,-.039);
  site.tick(time=>{
    const dip=smooth(.728,.99,.5+.5*sin(time*(.46+.056*order)+phase*1.517))*(order%4===1?.142:1);
    const groom=order%4===2?smooth(.631,.98,.5+.5*cos(time*.539-1.31)):.0;
    const wave=time*1.328+phase;
    goose.position.set(origin.x+.216*sin(.196*time+origin.z)+.031*cos(wave*.476),.031*size+.005*sin(wave),origin.z+.129*sin(time*.247+phase));
    goose.rotation.set(.024*sin(wave*.823),turn+.213*sin(time*.279+phase),.016*cos(wave)+.067*dip,"YXZ");
    pivot.rotation.set(.033*cos(wave),.423*sin(time*.592+phase)+.104*cos(1.373*time+phase)+2.292*groom,.903*dip+.083*sin(wave*1.41)+.391*groom,"YXZ");
    pivot.updateMatrix();goose.updateMatrix();
    bill.copy(contact).applyMatrix4(pivot.matrix).applyMatrix4(goose.matrix);
    ring[1]=.65*(1-smooth(-.021,.063,bill.y));
  });
}

function fishingPerch(site,base){
  const bird=new Shapes();
  const azure=rgb(0x0d5261), back=rgb(0x208da4), amber=rgb(0xb65519);
  for(const sign of [-1,1]){
    const foot=point(-.009,.007,.022*sign);
    bird.tube([foot,point(.019,.029,.023*sign),point(.013,.071,.021*sign)],.006,amber,surface.feather,8);
    for(let claw=-1;claw<=1;claw++){
      const tip=foot.clone().add(point(-.029,-.015,.009*claw));
      bird.tube(curve(foot,foot.clone().add(point(-.024,.006,.006*claw)),tip,6),part=>.0037-.0022*part,amber,surface.feather,6);
    }
  }
  bird.sheet(29,24,(around,rise)=>{
    const shape=pow(max(.0001,sin(PI*rise)),.61)*(1.38-.924*rise);
    return point(-.089+.267*rise,.175-.098*rise+.078*shape*cos(tau*around),.064*shape*sin(tau*around));
  },(around,rise)=>blend(amber,azure,smooth(.026,.283,cos(tau*around)+.62*rise)),surface.feather);
  for(const sign of [-1,1]){
    for(let row=0;row<3;row++)for(let quill=0;quill<8;quill++){
      const start=point(-.017+.024*row,.173-.008*quill-.019*row,sign*(.047+.005*row));
      const tip=point(.071+.048*row+.005*quill,.155-.009*quill-.026*row,sign*(.067-.017*row));
      const shade=blend(azure,back,.133+.51*noise(quill*2.57,row));
      pennantFeather(bird,start,tip,up,.011,.003,tint(shade,1.029-.206*row));
    }
    for(let quill=0;quill<4;quill++)pennantFeather(bird,point(.099,.103,.011*sign),point(.221-.009*quill,.043+.006*quill,sign*(.009+.008*quill)),point(0,0,1),.012,.006,azure);
  }
  const body=site.add(bird,base,-.398,.526);
  const head=new Shapes();
  head.oval(point(),.081,.059,.061,azure,surface.feather,24,16);
  head.oval(point(-.026,-.029),.055,.038,.048,paper,surface.feather,18,10);
  for(const sign of [-1,1]){
    head.oval(point(.012,-.014,sign*.051),.044,.019,.011,amber,surface.feather,16,8);
    head.oval(point(-.017,.004,sign*.051),.052,.012,.011,tar,surface.feather,16,7);
    head.oval(point(-.039,.005,sign*.055),.011,.011,.009,tar,surface.tea,12,7);
    head.oval(point(-.043,.009,sign*.062),.003,.003,.002,milk,surface.porcelain,6,4);
    for(let row=0;row<3;row++)for(let speck=0;speck<9; speck++){
      const side=-.049+speck*.012+.004*(row%2);
      const lift=.022+row*.012;
      const depth=.061*sqrt(max(.0,1-(side/.081)**2-(lift/.059)**2));
      if(depth>.01)head.oval(point(side,lift,depth*sign),.005,.003,.003,back,surface.feather,6,4);
    }
  }
  head.tube([point(-.057),point(-.137,-.009),point(-.216,-.019)],part=>.019-.018*part,tar,surface.feather,12);
  head.tube([point(-.064,-.012),point(-.136,-.016),point(-.214,-.021)],part=>.009-.008*part,walnut,surface.feather,8);
  const face=head.mesh(site.material);
  face.position.set(-.043,.207,0);
  body.add(face);
  site.tick(time=>{
    face.rotation.y=.36*Math.tanh(4*sin(time*1.43))+.116*cos(time*.86);
    face.rotation.z=.107+.169*sin(time*1.64)**8;
    body.rotation.z=.033*sin(time*2.24);
  });
}

const gooseRanks=[
  {trail:0,depth:0,lift:0,lag:0,landing:[1.812,1.687]},
  {trail:.872,depth:-1.164,lift:.231,lag:.594,landing:[2.68,.421]},
  {trail:1.291,depth:1.223,lift:.147,lag:1.17,landing:[3.183,2.273]},
  {trail:1.861,depth:-2.307,lift:.393,lag:.933},
  {trail:2.276,depth:2.261,lift:.319,lag:1.307},
  {trail:2.837,depth:-3.358,lift:.506,lag:1.516},
  {trail:3.377,depth:3.366,lift:.437,lag:1.752},
  {trail:3.989,depth:-4.326,lift:.716,lag:2.13},
];

const flightSpeed=1.15;

function gooseFlight(clock,index=0){
  const {trail,depth,lift,lag,landing}=gooseRanks[index%gooseRanks.length];
  const age=clock-116;
  const entry=7.9;
  const descent=smooth(-.61,6.93,age-lag);
  if(landing){
    const remaining=6.93+lag-age,drift=max(0,-remaining);
    const speed=(entry+trail-landing[0]+.188)/(6.93+lag);
    const approach=speed*max(0,remaining)-.188*(1-exp(-2.48*max(0,remaining)));
    const glide=(speed-.188*2.48-.027)*(1-exp(-.892*drift))/.892+.027*drift;
    return point(landing[0]+approach-glide,.021+(3.699+lift)*(1-descent)+.004*sin(drift*2.41),
      mix(-.58+depth,landing[1],descent)+.056*sin(.751*drift)*smooth(0,.832,drift));
  }
  const bank=smooth(119.8+lag,126.72+lag,clock);
  const climb=smooth(120.23+lag*.28,123.31+lag*.28,clock);
  return point(entry+trail-1.064*age,mix(3.72+lift,1.329+.198*abs(depth),descent)+1.32*bank+.846*climb,
    -.58+depth+1.96*descent+Math.sign(depth)*1.073*bank);
}

function flightWing(bird,material,sign,bodyTone,mantle,primary,span){
  const wrist=.504;
  const bend=ratio=>.076*sin(PI*ratio)-.103*ratio**3;
  const joint=point(0,bend(wrist),sign*wrist*span);
  const leading=ratio=>-.146-.114*sin(ratio*3.86)+.103*ratio**3;
  const chord=ratio=>.394+.045*sin(PI*ratio)-.319*ratio**3;
  const camber=(ratio,part)=>bend(ratio)+.029*sin(PI*part)-.024*part**2;
  const fan=new Shapes();
  fan.sheet(8,21,(part,rise)=>{
    const ratio=.875*rise;
    return point(leading(ratio)+chord(ratio)*part*.829,camber(ratio,part),sign*ratio*span);
  },(part,rise)=>{
    const cover=blend(mantle,bodyTone,.29+.49*sin(PI*part));
    return blend(cover,primary,.83*smooth(.62,.87,.875*rise));
  },surface.feather,(part,rise)=>-.17-.11*rise-.06*part);
  for(const outer of [false,true]){
    const start=outer?wrist:0,end=outer?.875:wrist;
    const count=outer?10:12;
    for(let quill=0;quill<count;quill++){
      const part=(quill+.5)/count;
      const ratio=mix(start,end,part);
      const reach=outer?.029+.164*sin(PI*.584*part):.017*part;
      const base=blend(mantle,bodyTone,.427-.179*part);
      const shade=tint(blend(base,primary,outer?.419+.554*part:.14+.23*part),random(.874,1.117));
      fan.sheet(4,7,(across,rise)=>{
        const edge=across*2-1;
        const spread=(outer?.037:.033)*(.81+.24*sin(PI*rise))*(1-.82*rise**10);
        const sweep=rise*(.61+.39*rise);
        const width=edge*spread;
        const along=ratio+reach*sweep+width*(outer?1-.58*part:1);
        const acrossWing=leading(ratio)+chord(ratio)*(.284+.816*rise)+.043*sweep*part;
        const hook=outer?.054*part**2*rise**3:0;
        const reachBack=acrossWing+hook-(outer?width*part*.91:0);
        const cover=clamp((reachBack-leading(along))/max(.04,chord(along)*.829));
        const height=camber(along,cover)-.006-.005*edge**2-.009*rise**3+hook*.29;
        return point(reachBack,height,sign*along*span);
      },(across,rise)=>tint(shade,.887+.148*rise+.073*sin(PI*across)),surface.down,
        (across,rise)=>-.21-.19*rise-.06*abs(2*across-1));
    }
  }
  const wing=fan.mesh(material);
  wing.position.set(-.014,.043,sign*.051);
  bird.add(wing);
  const geometry=wing.geometry;
  const rest=geometry.attributes.position;
  const vertex=point(),rotated=point();
  const amplitude=.56;
  const poses=[new THREE.Matrix4().makeRotationX(-sign*amplitude),
    new THREE.Matrix4().makeRotationX(sign*amplitude),new THREE.Matrix4().makeRotationY(sign*.33)];
  const shapes=poses.map(rotation=>{
    const position=rest.clone();
    for(let index=0;index<rest.count;index++){
      vertex.fromBufferAttribute(rest,index);
      const influence=smooth(wrist-.14,wrist+.14,abs(vertex.z)/span);
      rotated.copy(vertex).sub(joint).applyMatrix4(rotation).add(joint);
      vertex.lerp(rotated,influence);
      position.setXYZ(index,vertex.x,vertex.y,vertex.z);
    }
    const shape=new THREE.BufferGeometry();
    shape.setIndex(geometry.index);
    shape.setAttribute('position',position);
    shape.computeVertexNormals();
    return shape.attributes;
  });
  geometry.morphAttributes.position=shapes.map(shape=>shape.position);
  geometry.morphAttributes.normal=shapes.map(shape=>shape.normal);
  geometry.computeBoundingSphere();
  wing.updateMorphTargets();
  return (beat,flex,fold,bank)=>{
    wing.rotation.set(-sign*mix(beat+sign*bank,.049,fold),sign*fold*1.374,.024*sign*bank,"YXZ");
    wing.scale.set(1-.394*fold,1-.259*fold,1-.557*fold);
    const sweep=.12+.88*fold;
    const curl=clamp(flex/amplitude,-1,1)*(1-sweep);
    wing.morphTargetInfluences[0]=max(0,curl);
    wing.morphTargetInfluences[1]=max(0,-curl);
    wing.morphTargetInfluences[2]=sweep;
  };
}

function reedsAndBirds(site,count,geese=false) {
  const cream=rgb(0xe5e9e0),warm=rgb(0xb5a487),cold=rgb(0x958d83);
  const primary=geese?rgb(0x504840):rgb(0x303a44);
  const breast=rgb(0xe4dccb);
  const rust=rgb(0x805e43),chalk=rgb(0xe2d6bb);
  const birds = [];
  for(let index=0;index<count;index++){
    const scale=random(.383,.524)*(geese?1.34:site.index===1?.73:1);
    const form=noise(index*2.89,scale*11.7);
    const bodyTone=geese?blend(cold,warm,.18+.64*form):cream;
    const mantle=geese?blend(bodyTone,primary,.43+.39*form):tint(cream,.89);
    const body=new Shapes();
    const length=.324+.04*form,girth=(geese?.122:.098)*(.913+.156*form);
    const tail=.945+.124*noise(index,12.93);
    const variation=.921+.167*noise(index*5.901,scale*14.11);
    body.sheet(24,23,(around,part)=>{
      const radius=girth*pow(max(.0001,sin(PI*part)),.577)*(1.17-.393*part);
      return point(length*(2*part-1),radius*cos(around*tau)+.027*part**3,1.148*radius*sin(around*tau));
    },(around,part,pos)=>blend(geese?breast:cream,mantle,smooth(-.086,.087,pos.y)*(.77+.167*part)),surface.feather);
    for(const sign of [-1,1]){
      for(let quill=0;quill<6;quill++){
        const part=quill/5;
        const root=point(-.147+part*.227,.057-.017*part,sign*(.105+.013*part));
        const tip=point(.071+.236*tail*part,.012+.019*part,sign*(.14-.063*part**2));
        pennantFeather(body,root,tip,point(.089,.91,-sign*.419),.028,.015,tint(mantle,.87+.167*part));
      }
      if(!geese)body.rod(point(.181,-.04,sign*.038),point(.683,-.026,sign*.061),.009,primary,surface.feather,5);
    }
    let joint,face,neckBend;
    if(geese){
      const neck=new Shapes();
      const crown=blend(primary,rust,.08+.19*form);
      const throat=blend(bodyTone,breast,.36);
      const head=point(-.411*variation,.074);
      const spine=thrownProfile([[0,0,.088],[-.081,.002,.081],[-.153,.013,.067],[-.223,.038,.052],
        [-.287,.068,.046],[-.341,.079,.044],[-.411,.074,.048]],3);
      neck.sheet(16,spine.length-1,(around,rise)=>{
        const [side,lift,radius]=spine[Math.round(rise*(spine.length-1))];
        return point(side*variation,lift+radius*cos(tau*around),radius*.91*sin(tau*around));
      },(around,rise)=>blend(blend(bodyTone,crown,smooth(.04,.78,rise)),throat,
        (1-smooth(.38,.97,rise))*(.36-.31*cos(around*tau))),surface.feather);
      joint=neck.mesh(site.material);
      joint.position.set(-.207,.013,0);
      const {position}=joint.geometry.attributes;
      const resting=position.array.slice();
      let lastCurve=0;
      neckBend=curve=>{
        if(curve===lastCurve)return;
        lastCurve=curve;
        for(let row=0;row<spine.length;row++){
          const rise=row/(spine.length-1);
          const arch=.053*sin(PI*rise)*sin(PI*(rise+.22))*curve;
          for(let column=0;column<=16;column++){
            const vertex=row*17+column;
            position.setY(vertex,resting[vertex*3+1]+arch);
          }
        }
        position.needsUpdate=true;
        joint.geometry.computeVertexNormals();
      };
      const skull=new Shapes();
      skull.oval(point(),.091,.061,.059,crown,surface.feather,19,13);
      skull.oval(point(-.012,-.032),.062,.028,.052,blend(crown,breast,.39),surface.feather,15,9);
      const bill=blend(rgb(0xd9a26e),rgb(0x9d704f),form*.48);
      skull.sheet(14,10,(around,rise)=>{
        const end=sqrt(max(.001,1-rise**8));
        return point(-.061-.118*rise,-.012-.017*rise+(.031-.019*rise)*cos(around*tau)*end,
          (.032-.012*rise)*sin(around*tau)*end);
      },(around,rise)=>blend(bill,primary,smooth(.73,.987,rise)),surface.feather);
      for(const sign of [-1,1]){
        skull.oval(point(-.027,.009,sign*.054),.011,.011,.005,tint(bodyTone,1.14),surface.feather,9,6);
        skull.oval(point(-.027,.01,sign*.058),.008,.008,.004,tar,surface.tea,9,5);
        skull.oval(point(-.03,.013,sign*.061),.0019,.0019,.0012,milk,surface.porcelain,6,4);
        skull.oval(point(-.114,-.013,sign*.025),.008,.003,.002,rust,surface.feather,7,4);
      }
      face=skull.mesh(site.material);
      face.position.copy(head);
      joint.add(face);
    }else{
      const head=point(-.586,.096,0);
      body.tube([point(-.19),point(-.31,.007),point(-.391,.066),point(-.452,.123),head],part=>.073-.038*part,cream,surface.feather,11);
      body.oval(head,.079,.052,.059,cream,surface.feather,11,7);
      body.tube([point(-.646,.095),point(-.909,.081)],part=>.022-.021*part,gold,surface.feather,7);
      for(const sign of [-1,1])body.oval(point(-.62,.111,sign*.048),.011,.011,.011,tar,surface.feather,6,3);
    }
    for(let feather=-5;feather<=5;feather++){
      const part=feather/5;
      pennantFeather(body,point(length*.626,.011,part*.057),
        point((.447-.057*part**2)*tail,.036-.028*part**2,part*.112),point(0,0,1),.023,.013,
        abs(feather)===5?chalk:tint(mantle,.816+.143*abs(part)));
    }
    const bird = site.add(body,point(),0,scale);
    if(joint)bird.add(joint);
    bird.userData.bird=true;
    const rank=geese?gooseRanks[index%gooseRanks.length]:null;
    const wings=[-1,1].map(sign=>flightWing(bird,site.material,sign,bodyTone,mantle,primary,.918+.099*variation));
    let feet,ring;
    if(rank?.landing){
      const legs=new Shapes();
      for(const sign of [-1,1]){
        const ankle=point(.128,-.123,sign*.065);
        legs.tube([point(0,0,sign*.043),point(.113,-.043,sign*.057),ankle],.009,rust,surface.feather,6);
        legs.sheet(4,5,(part,rise)=>ankle.clone().add(point(-.093*rise,-.021*rise+.009*sin(PI*part),
          (part-.5)*(.011+.068*rise))),rgb(0xb77d4c),surface.feather);
      }
      feet=legs.mesh(site.material);
      feet.position.set(.034,-.058,0);
      bird.add(feet);
      ring=[bird.position,0];
      site.eddies.push(ring);
    }
    birds.push({bird,wings,joint,face,neckBend,feet,ring,rank,form,phase:random(0,tau)});
  }
  site.tick(time=>{
    const flightTime=time*flightSpeed;
    const beatTime=geese&&site.film!==undefined?time:time*1.05;
    birds.forEach(({bird,wings,joint,face,neckBend,feet,ring,rank,form,phase},index)=>{
      const moment=geese?flightTime*.128+.314-rank.trail*.121:flightTime*.159-.174*index-.594;
      const swing=beatTime*(geese?8.69+1.45*form:4.93+.18*index)+phase+.247*sin(.795*time+phase);
      const glide=smooth(-.72,.379,sin((.749+.13*form)*time+phase));
      const radius=10.536+(geese?rank.depth*1.29:(index%2===0?1:-1)*index*.349);
      const altitude=geese?2.664+rank.lift:3.382+.131*index+(site.index===1?.34+.163*index:0);
      const clearance=[.29,1.217,4.186,2.17,.36,2.83,3.677,.273][site.index];
      const rise=clearance*smooth(-.371,.647,cos(moment));
      bird.position.set(-radius*sin(moment)+.158*sin(phase+time*.73),
        altitude+rise+(geese?.171:.34)*sin(1.77*moment+phase),-radius*.76*cos(moment)+(geese?0:index*.26));
      let heading=Math.atan2(.76*sin(moment),cos(moment));
      let bank=.148*cos(moment),pitch=.089*sin(moment);
      let flare=0,fold=0,startled=0;
      if(geese&&site.film>=112){
        const approach=smooth(112,115.29,site.film);
        const track=gooseFlight(site.film,index);
        const next=gooseFlight(site.film+.062,index);
        const trackHeading=Math.atan2(next.z-track.z,track.x-next.x);
        const difference=Math.atan2(sin(trackHeading-heading),cos(trackHeading-heading));
        heading+=approach*difference;
        bird.position.lerp(track,approach);
        if(rank.landing){
          const contact=site.film-122.93-rank.lag;
          flare=smooth(-2.139,-.68,contact);
          fold=smooth(-.376,.681,contact);
        }
        const slope=Math.atan2(track.y-next.y,Math.hypot(next.x-track.x,next.z-track.z));
        pitch=mix(pitch,mix(.217*slope,-.189,flare)*(1-fold),approach);
        bank=mix(bank,.096*sin(phase+time*.873)*(1-.88*flare),approach);
      }
      if(site.index===2){
        const age=time-(site.rang??-100)-.17*index;
        startled=smooth(0,.73,age)*(1-smooth(2.1,4.2,age));
        bird.position.y+=startled*(.876+.041*sin(9.7*age));
        pitch-=.171*startled;
      }
      const exertion=mix(glide,1,startled);
      const rhythm=swing+.146*sin(swing)+startled*2.31;
      const beat=mix(.118+(.67+.132*form)*sin(rhythm)*exertion,.508+.212*sin(rhythm),flare);
      const flex=.034-.32*cos(rhythm-.18)*exertion-.088*sin(rhythm)+.174*flare;
      const balance=.043*sin(phase+time*1.422)*(1-flare);
      for(const pose of wings)pose(beat,flex,fold,balance);
      const stroke=(1-flare)*exertion*sin(rhythm-.63);
      bird.position.y+=.029*stroke;
      bird.rotation.set(bank,heading,pitch+.026*stroke,"YXZ");
      if(joint){
        const glance=.107*sin(.83*time+phase)+.083*cos(.419*time+2.3*phase)+.294*fold*sin(.943*time+index*2.4);
        const look=.086*sin(1.07*time+phase)+.063*(form-.5)-.037*stroke;
        const lift=.247*flare+(.757+.097*cos(.821*time+phase))*fold;
        neckBend(fold);
        joint.rotation.set(.029*cos(rhythm*.337),glance*.517,look-lift,"YXZ");
        face.rotation.set(.057*sin(time*.68+phase),glance*(.73+fold),lift-.739*look-.631*pitch+.038*sin(phase+1.64*time),"YXZ");
      }
      if(feet){
        feet.rotation.z=mix(.683,-.656,flare);
        feet.visible=flare>.014&&fold<.897;
        ring[1]=.78*flare*(1-smooth(.045,.159,bird.position.y))*(1-.756*fold);
        const afloat=flare>.99&&bird.position.y<.091;
        const slot=site.swimmers.indexOf(bird);
        if(afloat&&slot===-1)site.swimmers.push(bird);
        if(!afloat&&slot!==-1)site.swimmers.splice(slot,1);
      }
    });
  });
}

function fishSchool(site) {
  const school = [];
  const colors = [0xec4620,0xf0b336,0xc73716,0xdca149,0xde3b0c,0x42464a].map(rgb);
  for(let index=0;index<8;index++){
    const fish = new Shapes();
    const tone = colors[index%colors.length];
    const phase = random(0,tau);
    const style = random();
    const ivory = rgb(0xffedda);
    const scales = (around,part,pos)=>{
      const field = sin(pos.x*17+phase+pos.z*8)+.64*cos(pos.z*31+.5*phase)+.24*sin(pos.y*34+pos.x*21);
      const spotting = smooth(-.11,.67,field+style*.813);
      return tint(blend(ivory,tone,spotting),.76+.24*sin(PI*part));
    };
    fish.sheet(18,32,(around,part)=>{
      const radius = .121*pow(max(.0001,sin(PI*part)),.57)*(1.297-.885*part);
      return point(.436-.782*part,radius*cos(around*tau),radius*sin(around*tau));
    },scales,surface.koi);
    for(const sign of [-1,1]){
      fish.oval(point(.289,.043,sign*.085),.021,.021,.017,tar,surface.koi,7,4);
      fish.sheet(5,7,(across,rise)=>point(-.272-.331*rise+.076*across*rise,sign*rise*(.019+across*.149),sign*(.059*rise+.016*across)),ivory,surface.koi);
      fish.sheet(4,6,(across,rise)=>point(.167-.176*rise-.091*across*rise,-.021+.041*sin(rise*PI),sign*(.081+.158*rise*(1-.475*across))),tint(ivory,.82),surface.koi);
    }
    const mesh=site.add(fish,point(),0,random(.365,.594));
    mesh.layers.set(4);
    school.push({mesh,phase,depth:random(.145,.335),speed:random(.076,.138)*(index%4===0?-1:1)});
  }
  site.tick(time=>{
    school.forEach(({mesh,speed,phase,depth},index)=>{
      const angle = index*2.39996+.29+time*speed+.056*sin(time*.462+phase);
      const lateral = 5.674+.677*sin(time*.32+phase);
      const reach = .923+.286*sin(time*.287+index);
      const channelDepth=[5.918,6.982,5.118,5.812,6.351,6.41,7.28,6.027][site.index];
      mesh.position.set(lateral*sin(angle),-depth+.038*sin(time*.83+phase),channelDepth+reach*cos(angle));
      mesh.rotation.y = Math.atan2(reach*sin(angle),lateral*cos(angle))+(speed<0?PI:0);
      mesh.rotation.x = .108*cos(phase+time*.922);
    });
  });
}
