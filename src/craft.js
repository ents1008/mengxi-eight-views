const inkTile = rgb(0x364552);
const teaWood = rgb(0x6f4630);
const cypress = rgb(0x493228);
const redBeam = rgb(0x9f3422);
const limestone = rgb(0x9b9385);
const jade = rgb(0x386353);
const paper = rgb(0xe2d6b7);
const gold = rgb(0xd0984f);
const latticeLight = rgb(0xffb963);
const milk = rgb(0xcbdad4);

function craftStream(anchor,salt=0) {
  return stream(Math.imul(Math.round(anchor.x*1000),73856093) ^ Math.imul(Math.round(anchor.y*1000),19349663) ^
    Math.imul(Math.round(anchor.z*1000),83492791) ^ salt);
}

function polygon(work,corners,color,kind) {
  const start = work.positions.length / 3;
  corners.forEach((vertex,index) => work.vertex(vertex,color,kind,index === 1 || index === 2 ? 1 : 0,index > 1 ? 1 : 0));
  for (let index = 2; index < corners.length; index++) work.indices.push(start,start + index - 1,start + index);
}

function slab(work,center,width,height,depth,color,kind = surface.timber) {
  const vertex = (side,level,end) => point(center.x + side * width / 2,center.y + height * level / 2,center.z + end * depth / 2);
  for (const sign of [-1,1]) {
    polygon(work,[vertex(-1,-1,sign),vertex(1,-1,sign),vertex(1,1,sign),vertex(-1,1,sign)],color,kind);
    polygon(work,[vertex(sign,-1,-1),vertex(sign,-1,1),vertex(sign,1,1),vertex(sign,1,-1)],color,kind);
    polygon(work,[vertex(-1,sign,-1),vertex(1,sign,-1),vertex(1,sign,1),vertex(-1,sign,1)],color,kind);
  }
}

function turnware(work,base,profile,shade,kind,steps = 20) {
  work.sheet(steps,profile.length-1,(around,rise) => {
    const [height,radius] = profile[Math.round(rise*(profile.length-1))];
    return base.clone().add(radial(tau*around,radius,height));
  },shade,kind);
}

function ringLine(work,center,radius,thickness,color,kind = surface.metal) {
  if(kind===surface.rope&&radius>.04){
    const strand=craftStream(center,Math.round(radius*1000));
    const phase=strand(0,tau);
    const rim=angle=>center.clone().add(radial(angle,radius+thickness*.267*sin(3*angle+phase),thickness*.328*cos(2*angle+phase)));
    const hue=blend(color,cypress,strand(.087,.329));
    work.tube(Array.from({length:49},(_,index)=>rim(index*tau/48)),part=>thickness*(1+.063*cos(part*6*tau+phase)),
      part=>tint(hue,.918+.142*cos(part*5*tau+phase)),kind,6,false);
    if(thickness>.008){
      for(let tie=0;tie<4;tie++){
        const bearing=phase+tie*PI/2+strand(-.16,.16);
        const path=Array.from({length:27},(_,index)=>{
          const angle=index*PI/6;
          const around=bearing+thickness*(index/26-.5)/radius;
          return rim(around).add(radial(around,thickness*1.09*cos(angle),thickness*1.09*sin(angle)));
        });
        work.tube(path,.0026,tint(teaWood,strand(.78,1.13)),surface.reed,4);
      }
    }
    return;
  }
  work.tube(Array.from({length:33},(_,step) => center.clone().add(radial(step*tau/32,radius))),thickness,color,kind,5,false);
}

function timberPost(work,foot,tip,radius,tone,sides=14) {
  const wear=craftStream(foot,Math.round(tip.y*1000));
  const drift=point(wear(-.082,.082)*radius,0,wear(-.064,.064)*radius);
  const wood=tint(tone,wear(.842,1.061));
  const path=[0,.09,.363,.716,1].map(part=>along(foot,tip,part).addScaledVector(drift,sin(PI*part)));
  work.tube(path,part=>radius*(1.024-.038*part),part=>tint(wood,.682+.291*smooth(0,.334,part)+.033*cos(part*8)),surface.cedarPost,sides);
}

function balustrade(work,first,last,height,posts,color = teaWood,stone = false) {
  const kind = stone ? surface.stone : surface.timber;
  const radius = height * (stone ? .109 : .057);
  for (let index = 0; index <= posts; index++) {
    const root = along(first,last,index/posts);
    const tip = root.clone().add(point(0,height));
    work.rod(root,tip,radius,color,kind,stone ? 6 : 7);
    work.oval(tip,radius*1.27,radius*1.56,radius*1.27,stone ? color : brass,kind,7,4);
  }
  for (const lift of [.279,.856]) {
    const raise = point(0,height*lift);
    work.rod(first.clone().add(raise),last.clone().add(raise),radius*.8,color,kind,7);
  }
}

function tiledRoof(work,center,width,depth,rise,options = {}) {
  const { sweep = .32, hip = .29, tile = inkTile, trim = walnut, close = false, grand = false, sparse = false, awning=false } = options;
  const columns = Math.ceil(width / (sparse ? .38 : .17));
  const span = width / 2;
  const length = depth / 2;
  const slope = (side,part,level) => {
    const edge = abs(part);
    const at = span * part * (1 - hip * level);
    const lift = rise * (.59 * level + .41 * level * level) + sweep * pow(edge,4.6) * (1 - .54 * level) + (awning && side<0 ? .101*(1-level) : 0);
    return center.clone().add(point(at,lift,side * length * (1 - level)));
  };
  const crest = (start,end,amount,base,shade,kind = surface.slate) => {
    const path = Array.from({length:amount+1},(_,index) => start(index/amount).add(point(0,end)));
    work.tube(path,base,shade,kind,sparse ? 4 : 9);
  };
  for (const side of [-1,1]) {
    const courses=sparse ? 1 : Math.ceil(length/.225);
    for(let course=0;course<courses;course++){
      work.sheet(columns*2,3,(part,rise)=>{
        const level=(course+rise)/courses;
        const pos=slope(side,part*2-1,level);
        pos.y+=.019*(1-rise)-.009*abs(sin(PI*part*columns));
        return pos;
      },(part,rise)=>tint(tile,.606+.139*(1-rise)+.253*noise(part*columns+center.x,course*1.91+side)),surface.slate);
      if(course>0)work.sheet(columns*2,1,(part,rise)=>{
        const pos=slope(side,part*2-1,course/courses);
        pos.y+=.019*rise-.009*abs(sin(PI*part*columns));
        return pos;
      },tint(tile,.528),surface.slate);
    }
    if (hip > 0) {
      work.sheet(12,8,(part,level) => center.clone().add(point(side * span * (1 - hip*level),
        rise * (.59*level+.41*level*level) + sweep * (1 - .54*level) * (level + (1 - level) * abs(part*2-1)**4.6),
        length * (part*2-1)*(1-level))),tile,surface.slate);
    } else if (close) {
      work.sheet(18,2,(part,level) => {
        const roof = slope(part < .5 ? -1 : 1,side*(1-.525/span),1 - abs(part*2-1));
        roof.y = mix(center.y - .12,roof.y-.04,level);
        return roof;
      },paper,surface.plaster);
      for(const end of [-1,1]){
        const gable = part=>slope(end,side*(1-.49/span),part);
        crest(gable,-.068,12,.069,trim,surface.timber);
      }
      const ridge=slope(1,side,1);
      const finial=ridge.clone().add(point(.117*side,.232));
      work.tube(curve(ridge.clone().add(point(-.246*side,.045)),ridge.clone().add(point(.13*side,.017)),finial,9),part=>.097-.062*part,tile,surface.slate,8);
      const post=point(center.x+side*(span-.487),center.y,center.z);
      work.rod(post,post.clone().add(point(0,rise-.04)),.059,trim);
      for(const sign of [-1,1])work.rod(post.clone().add(point(0,.83*rise)),post.clone().add(point(0,.067,length*.62*sign)),.041,trim);
    }
    crest(part => slope(side,part*2-1,0),-.094,28,.086,trim,surface.timber);
    crest(part => slope(side,part*2-1,0),-.027,28,.048,tile);
    for (let index = 0; index <= columns; index++) {
      const part = index / columns * 2 - 1;
      const edge = abs(part) > .999;
      crest(step => slope(side,part,step),.018,sparse ? 4 : 8,edge ? .064 : .035,tint(tile,random(.79,1.081)));
      if (!sparse) {
        const tileEnd = slope(side,part,0);
        work.rod(tileEnd,tileEnd.clone().add(point(0,-.018,.092 * side)),.047,tile,surface.slate,7);
        const tip=tileEnd.clone().add(point(0,-.018,.091*side));
        if(side>0&&options.drains)options.drains.push(tip.clone().add(point(0,-.053,.015)));
        work.rod(tip,tip.clone().add(point(0,0,.014*side)),.055,tint(tile,1.074),surface.slate,14);
        work.rod(tip,tip.clone().add(point(0,0,.019*side)),.039,tint(tile,.674),surface.slate,12);
        if(awning||grand){
          const relief=Array.from({length:25},(_,step)=>{
            const angle=step*PI/12;
            const radius=.023+.008*cos(6*angle);
            return tip.clone().add(point(sin(angle)*radius,cos(angle)*radius,.022*side));
          });
          work.tube(relief,.004,tint(tile,1.213),surface.slate,4,false);
          work.oval(tip.clone().add(point(0,0,.023*side)),.008,.008,.005,brass,surface.metal,6,4);
        }
        if (index % 2 === 0) {
          const rafter = tileEnd.clone().add(point(0,-.151));
          work.rod(rafter,rafter.clone().add(point(0,.146,-side*.553)),.043,trim,surface.timber,5);
        }
      }
    }
    if (hip > 0 && !sparse) {
      for (let index = 1; index < 21; index++) {
        const part = index/10 - 1;
        crest(level => center.clone().add(point(side*span*(1-hip*level),
          rise*(.59*level+.41*level*level)+sweep*(1-.54*level)*(level+(1-level)*abs(part)**4.6),
          length*part*(1-level))),.018,7,.034,tile);
      }
    }
    if (grand) {
      for (const end of [-1,1]) {
        const peak = slope(side,end,0);
        const tip = peak.clone().add(point(.245*end,.392,.253*side));
        work.tube(curve(slope(side,end,.25),peak.clone().add(point(.26*end,-.16,.252*side)),tip),
          part => .105 - .086*part,tile,surface.slate,8);
        work.oval(tip,.038,.062,.038,gold,surface.metal);
      }
    }
  }
  crest(part => slope(1,part*2-1,1),.041,24,grand ? .139 : .089,tile);
  if (grand) crest(part => slope(1,part*2-1,1),.144,24,.039,gold,surface.metal);
}

function lattice(work,center,width,height,light,wood = walnut,dense = true,pattern = dense ? "diamond" : "bars") {
  const at=(across,lift,depth)=>center.clone().add(point(across*width,lift*height,depth));
  const tone=light?tint(latticeLight,random(.53,.793)):rgb(0x353435);
  const pane=(bottom,top,projection)=>{
    work.sheet(4,4,(part,rise)=>at(part-.5,mix(bottom,top,rise),.026+projection*(1-rise)),
      (part,rise)=>tint(tone,.746+.236*sin(PI*part)*sin(PI*rise)+.073*noise(center.x+part*3,center.y+rise*2)),light?surface.window:surface.timber);
  };
  const upright=(across,bottom=-.5,top=.5,thick=.023)=>slab(work,at(across,(top+bottom)/2,.04),thick,(top-bottom)*height,.046,wood);
  const rail=(lift,left=-.5,right=.5,thick=.033)=>slab(work,at((left+right)/2,lift,.05),abs(right-left)*width,thick,.052,wood);
  for(const side of [-1,1]){
    upright(.5*side,-.52,.52,.062);
    rail(.5*side,-.536,.536,.053);
  }
  if(pattern==="propped"){
    const reach=height*.327;
    slab(work,at(0,.218,.004),width,.554*height,.02,tar);
    pane(-.5,-.059,0);
    pane(.049,.5,reach);
    rail(-.059,-.5,.5,.051);
    slab(work,at(0,.049,.045+reach),width,.055,.059,wood);
    for(let bar=-3;bar<=3;bar++){
      const edge=abs(bar)===3;
      const across=bar*.156;
      const lip=at(across,.049,.042+reach);
      work.rod(at(across,.5,.042),lip,edge?.026:.014,wood,surface.timber,6);
      if(edge)work.rod(at(across,-.224,.058),lip,.014,walnut,surface.timber,6);
      else upright(across,-.5,-.059);
    }
    return;
  }
  pane(-.5,.5,0);
  if(pattern==="steps"){
    upright(0,-.5,.5,.046);
    for(const side of [-1,1]){
      upright(side*.368);
      for(const end of [-1,1]){
        rail(end*.208,side*.5,side*.234);
        upright(side*.234,end>0?.208:-.354,end>0?.354:-.208);
        rail(end*.354,side*.234,0);
      }
    }
  }else{
    const divisions=dense?(pattern==="diamond"?6:8):4;
    for(let bar=1;bar<divisions;bar++)upright(bar/divisions-.5,-.5,.5,bar===divisions/2?.039:.022);
    if(pattern==="diamond"){
      for(const end of [-1,1]){
        rail(end*.253);
        for(const side of [-1,1])work.rod(at(side*.332,0,.072),at(0,end*.253,.072),.016,wood,surface.timber,6);
      }
    }else rail(height>1?-.186:.342);
  }
  if(pattern==="shutter"){
    const hand=center.x<0?-1:1;
    const hinge=at(hand*.495,0,.087);
    const turn=hand*(.46+.37*noise(center.x,center.y));
    const leaf=(part,lift,depth)=>point(-hand*part*width*.462,lift*height,depth).applyAxisAngle(up,turn).add(hinge);
    for(let board=0;board<4;board++){
      dressed(work,leaf((board+.5)/4,0,0),width*.115-.003,height*.973,.037,tint(wood,.79+.26*noise(board*3.7,center.x)),surface.cedarPost,.004,turn);
    }
    for(const sign of [-1,1]){
      dressed(work,leaf(.5,sign*.312,.029),width*.457,.054,.027,walnut,surface.timber,.005,turn);
      work.rod(leaf(0,sign*.312-.058,0),leaf(0,sign*.312+.058,0),.023,tar,surface.metal,8);
    }
  }
}

function riversideHouse(site,base,turn,size,options = {}) {
  const { levels = 2, width = 4.3, depth = 3.65, plaster = true, lit = true, sparse = false, snow = false, bank, porch=false } = options;
  const craft = new Shapes();
  const posts = width > 4.7 ? 4 : 3;
  const beam = tint(teaWood,random(.68,1.13));
  const wall = plaster ? tint(paper,random(.85,1)) : beam;
  const tile = snow ? rgb(0x677987) : tint(inkTile,random(.726,1.038));
  const height = 1.98 * levels;
  const front = depth/2;
  const detail=craftStream(base);
  const hearth=detail();
  const family=floor(detail(0,4));
  const feature=detail()<.5?0:posts-1;
  const patternAt=(level,post,gate)=>{
    if(sparse)return "bars";
    if(gate)return snow?"bars":porch||!lit?"steps":"diamond";
    if(porch)return post===0?"steps":"bars";
    if(snow)return post===feature?"shutter":"bars";
    if(!level&&post===feature)return lit&&plaster?"shutter":"propped";
    return ["bars","steps","diamond","bars"][(family+level+(post>1?1:0))%4];
  };
  if(bank){
    const footAt = (across,away)=>{
      const foot=point(across,0,away).multiplyScalar(size).applyAxisAngle(up,turn).add(base);
      return (bank.level(foot.x,foot.z)-base.y-.134)/size;
    };
    slab(craft,point(0,-.137),width+.19,.281,depth+.132,limestone,surface.stone);
    for(const sign of [-1,1]){
      for(let post=0;post<=posts;post++){
        const across=(width-.202)*(post/posts-.5);
        const away=sign>0?front+(porch?.104:.429):-front+.078;
        const bottom=footAt(across,away);
        const foot=point(across,bottom,away);
        const shade=tint(limestone,.8+.27*noise(across*17,away*11));
        slab(craft,foot.clone().add(point(0,.123)),.357,.348,.36,shade,surface.stone);
        craft.rod(foot.clone().add(point(0,.19)),point(across,.047,away),.109,beam,surface.timber,9);
        if(post!==posts&&bottom<-.553){
          craft.rod(foot.clone().add(point(0,.237)),point(across+.546,-.078,away),.053,beam);
        }
      }
      slab(craft,point(0,-.067,sign>0?front+(porch?.104:.429):-front+.078),width+.417,.159,.169,walnut);
      for(let row=0;row<3;row++){
        const away=sign*(front-.027);
        for(let block=0;block<6;block++){
          const across=width*((block+.5)/6-.5);
          const lift=-.391-.239*row;
          if(lift<footAt(across,away)-.103)continue;
          slab(craft,point(across,lift,away),width/6-.012,.229,.162,tint(limestone,.69+.27*noise(across*11,row*28)),surface.stone);
        }
      }
    }
  }else slab(craft,point(0,-.525,0),width+.25,1.11,depth+.19,limestone,surface.stone);
  slab(craft,point(0,height/2,0),width,height,depth,wall,plaster ? surface.plaster : surface.timber);
  for (let level = 0; level < levels; level++) {
    const floor = level*1.98;
    const wide = porch ? .242 : level === 0 ? .64 : .48;
    slab(craft,point(0,floor+.046,wide*.47),width+.25,.117,depth+wide,beam);
    for (let post = 0; post <= posts; post++) {
      const across = width*(post/posts-.5);
      timberPost(craft,point(across,floor,front+.074),point(across,floor+2.02,front+.074),.067,beam,12);
      if(!sparse){
        const root=point(across,floor,front+.074);
        turnware(craft,root,[[.068,.112],[.194,.113],[.211,.095],[.243,.081]],level?walnut:limestone,level?surface.timber:surface.stone,8);
        for(let tier=0;tier<3;tier++){
          const lift=floor+1.689+tier*.096;
          slab(craft,point(across,lift,front+.142+tier*.055),.154+tier*.089,.088,.338+tier*.11,beam);
        }
      }
      if (post === posts) continue;
      const center = across + width/posts*.5;
      const gate = !level && post === 1;
      const light = lit && (gate || random() > .29);
      lattice(craft,point(center,floor+(gate ? .861 : 1.084),front+.037),.755*width/posts,gate ? 1.565 : .886,light,beam,!sparse,patternAt(level,post,gate));
      if (gate) {
        slab(craft,point(center,floor+.283,front+.098),.765*width/posts,.455,.077,walnut);
        for(const sign of [-1,1]){
          slab(craft,point(center+sign*.191*width/posts,floor+.309,front+.148),.29*width/posts,.271,.028,beam);
          const pull=point(center+sign*.074,floor+.647,front+.136);
          craft.oval(pull,.031,.032,.021,brass,surface.metal,7,4);
          craft.tube(Array.from({length:11},(_,step)=>pull.clone().add(point(.034*sin(tau*step/10),.048*(cos(tau*step/10)-1),.019))),.008,brass,surface.metal,4,false);
        }
      }
    }
    for (const side of [-1,1]) {
      for (const sign of [-1,1]) {
        const across = side*(width/2+.028);
        slab(craft,point(across,floor+.986,front*sign),.142,2.027,.134,beam);
        if (!sparse) {
          const middle=front*.465*sign;
          const bars=(family+level+sign+side)%2?3:2;
          slab(craft,point(across,floor+1.163,middle),.081,.837,.768,lit?tint(latticeLight,detail(.389,.61)):tar,lit?surface.window:surface.timber);
          for(let bar=-bars;bar<=bars;bar++)slab(craft,point(across+side*.058,floor+1.16,middle+.377*bar/bars),.056,.918,abs(bar)===bars?.049:.024,beam);
          for(const lift of [.732,1.591])slab(craft,point(across+side*.068,floor+lift,middle),.067,.054,.855,beam);
          if(bars===2)slab(craft,point(across+side*.068,floor+1.369,middle),.061,.031,.776,beam);
        }
      }
    }
    for(let post=0;post<posts;post++){
      const across = width*((post+.5)/posts-.5);
      const back = -front-.047;
      const size = width/posts*.628;
      const levelAt = floor+1.057;
      const depthAt = back-.061;
      const glow = lit && (post+level)%3!==2;
      const frame = point(across,levelAt,back);
      slab(craft,frame,size,.762,.066,glow?tint(latticeLight,detail(.377,.573)):tint(inkTile,.59),glow?surface.window:surface.timber);
      const bars=(family+level+post)%2?6:4;
      for(let bar=0;bar<=bars;bar++){
        const side = across+size*(bar/bars-.5);
        slab(craft,point(side,levelAt,depthAt),bar%(bars/2)?.023:.05,.817,.062,beam);
      }
      for(const lift of bars===4?[-.409,-.191,.198,.407]:[-.409,.236,.407]){
        slab(craft,point(across,levelAt+lift,depthAt),size+.095,.042,.067,beam);
      }
      slab(craft,point(across,levelAt-.458,depthAt-.047),size+.184,.061,.266,walnut);
      const hood = point(across,levelAt+.547,depthAt-.034);
      craft.sheet(12,5,(part,rise)=>hood.clone().add(point((part-.5)*(size+.311),.109*rise+.063*abs(part*2-1)**3,-.366*(1-rise))),tile,surface.slate);
      for(let cap=0;cap<=8;cap++){
        const offset = cap/8-.5;
        const ridge = hood.clone().add(point(offset*(size+.311),.063*abs(offset*2)**3,-.366));
        craft.rod(ridge,ridge.clone().add(point(0,.109,.366)),.025,tile,surface.slate,5);
      }
    }
    slab(craft,point(0,floor+1.861,0),width+.198,.174,depth+.277,beam);
    if (level) {
      balustrade(craft,point(-width/2,floor+.102,front+.386),point(width/2,floor+.102,front+.386),.572,posts*3,beam);
      for (const side of [-1,1]) balustrade(craft,point(side*width/2,floor+.102,front),point(side*width/2,floor+.102,front+.386),.57,1,beam);
    }
    if (level < levels-1 && !sparse) {
      craft.sheet(24,5,(across,rise) => point((across-.5)*(width+.619),floor+1.78+rise*.267+.115*pow(abs(across*2-1),4),front+.866-rise*.87),tile,surface.slate);
      craft.rod(point(-width/2-.29,floor+1.786,front+.846),point(width/2+.29,floor+1.786,front+.846),.068,beam);
    }
  }
  tiledRoof(craft,point(0,height-.011,porch?-.289:0),width+1.05,depth+(porch?.806:1.36),1.213,{hip:0,sweep:.198,tile,trim:beam,close:true,sparse});
  if (!sparse) {
    const center = point(width*.376,1.421,front+.683);
    if(!porch){
      lantern(craft,center,1.065);
      craft.rod(point(width*.376,1.766,front),point(width*.376,1.766,front+.724),.033,beam);
    }
    if(!porch&&(snow||hearth<(lit?.422:.245))){
      const across=width*(feature?1:-1)*detail(.211,.346);
      const away=-detail(.465,.966);
      const slope=1+away/(front+.68);
      const seat=height-.011+1.213*(.59*slope+.41*slope*slope)+.198*(abs(across)/(width/2+.525))**4.6*(1-.54*slope);
      const lip=seat+detail(.507,.816);
      const foot=seat-.331;
      const ash=tint(limestone,detail(.609,.815));
      dressed(craft,point(across,(lip+foot)/2,away),.348,lip-foot,.413,ash,surface.plaster);
      for(const lift of [-.143,0])dressed(craft,point(across,lip+lift,away),.389,.045,.463,tile,surface.slate,.007);
      for(const sign of [-1,1])slab(craft,point(across+.155*sign,lip+.086,away),.058,.149,.423,ash,surface.ashlar);
      dressed(craft,point(across,lip+.183,away),.466,.08,.551,tile,surface.slate);
      const vent=point(across,lip+.092,away+.208).multiplyScalar(size).applyAxisAngle(up,turn).add(base);
      if(lit)site.mist.push([vent,snow?.53:.715,snow?2.363:2.86]);
    }
  }
  const house=site.add(craft,base,turn,size);
  house.userData.eaves=[width+1.05,depth+1.58];
  return house;
}

function mooring(site,boat,tie,cleat,payout){
  const work=new Shapes();
  rope(work,point(),point(1),.135,.013,hemp);
  const line=site.add(work,cleat);
  const direction=point();
  site.tick(()=>{
    const paid=payout?payout():1;
    line.visible=paid>0;
    if(!line.visible)return;
    boat.updateMatrix();
    direction.copy(tie).applyMatrix4(boat.matrix);
    if(payout){
      line.position.copy(direction).lerp(cleat,paid);
      line.position.y+=.244*sin(PI*paid);
      line.scale.y=smooth(0,.48,paid);
    }
    direction.sub(line.position);
    line.scale.x=direction.length();
    line.rotation.set(0,Math.atan2(-direction.z,direction.x),Math.atan2(direction.y,Math.hypot(direction.x,direction.z)),"YZX");
  });
}

function skiff(site,base,turn,size,cover = true,lit = true,tea = false) {
  const work = new Shapes();
  function hull(part,rise,side) {
    const position = part * 2 - 1;
    const curl = abs(position) ** 3.4;
    return point(position * (2.267 + .283 * rise),-.194 + (.584 + .437 * curl)*rise,
      side*(.373 + .352*rise)*(1 - .985 * position*position));
  }
  for (const side of [-1,1]) {
    for (let plank = 0; plank < 5; plank++) {
      work.sheet(25,3,(part,rise) => hull(part,(plank + rise) / 5,side),
        (part,rise) => tint(plank < 2 ? tar : teaWood,.63 + .33*sin(rise*PI) + plank*.032),surface.timber);
    }
    for (const level of [.726,.983,1.045]) {
      work.tube(Array.from({length:29},(_,step) => hull(step/28,level,side)),level === .983 ? .047 : .019,
        level > 1 ? bamboo : walnut,surface.timber,7);
    }
  }
  for (let plank = 0; plank < 19; plank++) {
    const height=tea?.851:.674;
    work.sheet(3,2,(part,rise) => hull((plank + part)/19,height,rise*2-1),tint(cedar,random(.67,1.01)),surface.timber);
    const ratio=plank/19;
    if(plank>0)work.rod(hull(ratio,height,-.98),hull(ratio,height,.98),.009,walnut,surface.timber,4);
    if(plank%2 && !tea){
      for(const sign of [-1,1]){
        work.rod(hull(ratio,height,sign*.961),hull(ratio,.978,sign*.968),.035,walnut,surface.timber,6);
        work.oval(hull(ratio,.871,sign*1.011),.025,.023,.021,brass,surface.metal,6,4);
      }
    }
  }
  for(const part of [.232,.716]){
    const seat=hull(part,.88,0);
    slab(work,seat,.255,.064,hull(part,.871,1).z*1.856,bamboo);
    for(const sign of [-1,1])work.rod(hull(part,.694,sign*.689),seat.clone().add(point(0,0,sign*hull(part,.871,1).z*.66)),.043,walnut);
  }
  for(const part of [.035,.965]){
    const cleat=hull(part,1,0);
    work.rod(hull(part,.649,0),cleat.clone().add(point(0,.118)),.048,walnut);
    wrap(work,cleat.clone().add(point(0,.022)),.057,3,.009);
  }
  if(!tea){
    const coil=point(-.91,.226,.128);
    work.tube(Array.from({length:82},(_,index)=>coil.clone().add(radial(index*.372,.157+.026*sin(index*.52),.00162*index))),.016,hemp,surface.rope,5);
    const pail=point(-.831,.22,-.239);
    turnware(work,pail,[[0,.118],[.058,.13],[.245,.155],[.263,.157],[.263,.136],[.093,.112]],cedar,surface.timber,13);
    for(const lift of [.056,.206])ringLine(work,pail.clone().add(point(0,lift)),.127+.118*lift,.012,tar);
    work.tube(curve(pail.clone().add(point(-.149,.214)),pail.clone().add(point(0,.579)),pail.clone().add(point(.149,.214))),.011,brass,surface.metal,5);
  }
  if (cover) {
    function hood(part,rise) {
      const angle = rise * PI;
      return point(-.624+part*1.973,.373 + .847*sin(angle),(.632-.134*part*part)*cos(angle));
    }
    work.sheet(24,24,hood,(part,rise) => tint(bamboo,.697+.18*sin(PI*rise)+.134*noise(part*53,rise*7)),surface.thatch);
    for (let rib = 0; rib <= 10; rib++) {
      work.tube(Array.from({length:17},(_,step) => hood(rib/10,step/16)),rib%2 ? .018 : .031,walnut,surface.timber,6);
    }
    for (const edge of [0,1]) {
      for(const lift of [0,.113,.208])work.tube(Array.from({length:16},(_,index)=>hood(index/15,edge).add(point(0,lift))),lift?.015:.038,teaWood,surface.timber,5);
      for(const interval of [0,.5,1]){
        const support=hood(interval,edge);
        work.rod(support.clone().add(point(0,-.146)),support.clone().add(point(0,.21)),.033,walnut);
        wrap(work,support.clone().add(point(0,.053)),.037,3,.008);
      }
    }
  }
  const pivot=hull(.834,1,1);
  pivot.y+=.086;
  work.rod(hull(.834,.86,1),pivot,.045,walnut);
  const paddle=point(2.906,-.048,1.109);
  work.rod(along(pivot,paddle,-.29),paddle,.031,bamboo);
  work.sheet(11,14,(part,rise)=>along(pivot,paddle,.713+rise*.452).add(point(.069*cos(part*tau),.029*sin(part*tau),-.101*cos(part*tau)).multiplyScalar(sin(PI*rise)**.51)),teaWood,surface.timber);
  const light = point(-1.497,1.084,.159);
  if (lit) {
    work.rod(point(-1.757,.452,.17),point(-1.757,1.479,.17),.032,walnut);
    work.rod(point(-1.864,1.406,.17),point(-1.412,1.406,.17),.024,walnut);
    lantern(work,light,.99);
  }
  const boat = site.add(work,base,turn,size);
  boat.userData.vessel="skiff";
  const wake = point();
  const starboard = point(2.31*size,0,.026);
  const localLamp = light.clone().multiplyScalar(size);
  let source;
  if (lit) {
    source = site.lamp(localLamp.clone().applyAxisAngle(up,turn).add(base));
    site.touch(boat,"light");
  }
  if (abs(base.x)<14) site.eddies.push([wake,.221]);
  site.tick(time => {
    boat.position.x = base.x+.074*sin(time*.211+base.z);
    boat.position.y = base.y + .018*sin(time*1.23 + base.z);
    boat.position.z = base.z+.052*sin(time*.27+base.x);
    boat.rotation.x = .014*sin(time*1.07 + base.x);
    boat.rotation.z = .009*sin(time*.86 + base.z);
    boat.rotation.y = turn+.017*sin(time*.319);
    if (source) source.copy(localLamp).applyQuaternion(boat.quaternion).add(boat.position);
    wake.copy(starboard).applyQuaternion(boat.quaternion).add(boat.position);
  });
  return boat;
}

function stoneBridge(site,base,turn,size) {
  const work = new Shapes();
  const arch = (part,radius,depth) => point(-cos(part*PI)*radius,.051 + sin(part*PI)*radius*.77,depth);
  const road = across => 2.44 - 1.514*pow(abs(across)/4.4,1.702);
  for (const side of [-1,1]) {
    for (let index = 0; index < 29; index++) {
      const shade = tint(limestone,random(.69,1.11));
      work.sheet(3,1,(part,rise) => arch((index+.011+.978*part)/29,2.384+.361*rise,side*.864),shade,surface.stone);
      work.sheet(3,1,(part,rise) => {
        const pos = arch((index + part)/29,2.746,side*.814);
        pos.y = mix(pos.y,road(pos.x),rise);
        return pos;
      },tint(limestone,.67),surface.stone);
    }
    work.sheet(18,3,(part,rise) => point((2.74+1.66*part)*side,mix(-.2,road(2.74+1.66*part),rise),.822),tint(limestone,.736),surface.stone);
    work.sheet(18,3,(part,rise) => point((2.74+1.66*part)*side,mix(-.2,road(2.74+1.66*part),rise),-.822),tint(limestone,.736),surface.stone);
    slab(work,point(3.559*side,.338,0),1.589,1.09,1.767,limestone,surface.stone);
    for (let index = 0; index <= 14; index++) {
      const across = mix(-4.4,4.4,index/14);
      const root = point(across,road(across),side*.81);
      const tip = root.clone().add(point(0,.721,0));
      work.rod(root,tip,.087,limestone,surface.stone,6);
      work.oval(tip,.109,.148,.109,limestone,surface.stone,7,6);
      if (!index) continue;
      const prev = across-8.8/14;
      for (const lift of [.23,.587]) work.rod(point(prev,road(prev)+lift,.81*side),
        point(across,road(across)+lift,.81*side),.044,limestone,surface.stone,6);
    }
  }
  work.sheet(49,6,(part,rise) => arch(part,2.386,(rise-.5)*1.73),tint(limestone,.621),surface.stone);
  for (let index = 0; index < 32; index++) {
    const across = mix(-4.4,4.4,(index+.5)/32);
    slab(work,point(across,road(across),0),.29,.156,1.869,tint(limestone,random(.84,1.115)),surface.stone);
  }
  site.add(work,base,turn,size);
}
