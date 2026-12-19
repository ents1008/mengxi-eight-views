const evergreen = [0x367446,0x467e42,0x629947,0x78a949,0x91b954,0x388350].map(rgb);
const boxwood = [0x44753c,0x3b6535,0x579748,0x88a848,0x89b555].map(rgb);
const willowGreen = [0x708d38,0x87af43,0x598b3c,0x99af52].map(rgb);
const persimmon = [0xaa3013,0xea4818,0xed7226,0xc83e0b,0xea9921].map(rgb);
const yellowWood = [0xa86c1c,0xedb142,0xe38b23,0xf5ca43,0xd5881b].map(rgb);
const camellia = [0xe98283,0xffb0a7,0xffdbcb,0xe6a3a2,0xe67e82].map(rgb);
const firGreen = [0x356745,0x335e42,0x37754e,0x479363].map(rgb);
const soilGrass = [0x629536,0x538241,0x729a42,0x436927,0x7c9b37,0x83a757].map(rgb);

function blade(work,base,vector,width,tone,wind,kind=surface.leaf,curl=.19) {
  const cross = point(vector.z,0,-vector.x).normalize().multiplyScalar(width);
  cross.y = random(-.63,.63)*width;
  const fold = base.clone().addScaledVector(vector,.44);
  fold.y += curl*vector.length();
  const corner = work.vertex(base,tint(tone,.61),kind,.5,0,wind*.47);
  work.vertex(fold.clone().sub(cross),tint(tone,.94),kind,0,.45,wind*.69);
  work.vertex(fold.clone().add(point(0,width*.316)),tone,kind,.5,.45,wind*.69);
  work.vertex(fold.add(cross),tint(tone,.89),kind,1,.45,wind*.69);
  work.vertex(base.clone().add(vector),tint(tone,1.21),kind,.5,1,wind);
  work.quad(corner,corner+1,corner+4,corner+2);
  work.quad(corner,corner+2,corner+4,corner+3);
}

function sapwood(work,path,first,last,shade,steps=5,fluting=0) {
  const count = path.length-1;
  if(!fluting){
    work.tube(path,part=>mix(first,last,part),shade,surface.bark,steps,false);
    return;
  }
  let axis = point(0,0,1);
  for(let layer=0;layer<=count;layer++){
    const part = layer/count;
    const direction = path[min(count,layer+1)].clone().sub(path[max(0,layer-1)]).normalize();
    const side = direction.clone().cross(axis).normalize();
    axis = side.clone().cross(direction).normalize();
    const start = work.positions.length/3;
    for(let edge=0;edge<steps;edge++){
      const angle = edge*tau/steps+part*.73;
      const rib = .079*sin(angle*5+part)+.127*sin(angle*3+1.8)+.13*sin(angle*9-part*.69);
      const radius = mix(first,last,part**.66)*(1+fluting*rib);
      const pos = path[layer].clone().addScaledVector(axis,cos(angle)*radius).addScaledVector(side,sin(angle)*radius);
      const vertex = work.vertex(pos,tint(shade,.91+fluting*rib+.19*part),surface.bark,edge/steps,part);
      const next = start+(edge+1)%steps;
      if(layer)work.quad(vertex-steps,next-steps,next,vertex);
    }
  }
}

function frond(work,center,length,tone,angle,fall,wide,wind) {
  const end = center.clone().add(radial(angle,length*.78,length*fall));
  const joint = along(center,end,.55).add(point(0,length*.223));
  sapwood(work,[center,joint,end],length*.023,.002,rgb(0x614535),3);
  for(let pair=0;pair<5;pair++){
    const part = .12+.204*pair;
    const origin = along(center,end,part);
    origin.y += .114*length*sin(part*PI);
    for(const side of [-1,1]){
      const size = random(.21,.468)*length;
      const direction = angle+side*(1.4-.83*part+random(-.4,.4));
      const vector = radial(direction,size,random(-.44,1.14)*size+fall*.071);
      blade(work,origin,vector,size*random(.177,.328)*wide,tint(tone,random(.79,1.26)),wind);
    }
  }
}

function crown(work,center,radius,palette,amount,spread=1,flower=false) {
  const family = pick(palette);
  const bark = rgb(0x44352a);
  for(let index=0;index<amount;index++){
    const angle = index*2.39996+random(-.39,.39);
    const edge = sqrt(random());
    const root = center.clone().add(radial(angle,radius*.58*edge*spread,radius*(random(-.15,.5)-.29*edge)));
    const tone = tint(blend(family,pick(palette),.41),random(.77,1.16)*(.9+.18*(root.y-center.y)/radius));
    if(index%3===0)sapwood(work,[center.clone().add(point(0,-radius*.29)),root],radius*.015,.003,bark,4);
    const reach = radius*random(.33,.67);
    frond(work,root,reach,tone,angle,random(.04,.92)-.26*edge,flower?1.21:1,random(.018,.068));
    if(flower && index%2===0){
      const head = root.clone().add(radial(angle,reach*.65,reach*.588));
      smallBloom(work,head,radius*random(.054,.12),random()>.5?rgb(0xffe6d2):rgb(0xffaf9e));
    }
  }
}

function smallBloom(work,base,size,tone) {
  const turn = random(0,tau);
  for(let petal=0;petal<5;petal++){
    const angle = turn+petal*tau/5;
    blade(work,base,radial(angle,size,random(.19,.73)*size),size*.54,tone,.021,surface.petal,.018);
  }
  work.oval(base.clone().add(point(0,size*.374)),size*.27,size*.33,size*.27,gold,surface.petal,5,3,.016);
}

function oldTree(work,base,height,hand=1,palette=evergreen,form="broad") {
  const trunkShade = tint(rgb(0x513b30),random(.77,1.14));
  const place = (across,lift,depth)=>base.clone().add(point(across*hand,lift,depth).multiplyScalar(height));
  const trunk = [[0,-.065,0],[-.016,.072,-.008],[-.052,.181,-.018],[-.064,.268,.006],[-.035,.341,.021],
    [.031,.403,.014],[.092,.458,-.008],[.131,.527,-.035],[.14,.586,-.036],[.114,.64,-.032],[.061,.717,-.012],[.03,.791,.026],[.049,.852,.057]].map(pair=>place(...pair));
  const backbone=[];
  for(let node=0;node<trunk.length-1;node++){
    const start=trunk[node],end=trunk[node+1];
    const incoming=end.clone().sub(trunk[max(0,node-1)]).multiplyScalar(.5);
    const outgoing=trunk[min(node+2,trunk.length-1)].clone().sub(start).multiplyScalar(.5);
    for(let third=0;third<3;third++){
      const part=third/3;
      backbone.push(along(start,end,smooth(0,1,part)).addScaledVector(incoming,part*(1-part)**2).addScaledVector(outgoing,-part*part*(1-part)));
    }
  }
  backbone.push(trunk.at(-1));
  sapwood(work,backbone,.082*height,.014*height,trunkShade,29,1);
  for(let root=0;root<10;root++){
    const turn = root*2.4;
    const end = base.clone().add(radial(turn,height*random(.15,.33),-height*.069));
    const middle = base.clone().add(radial(turn+.22,height*.08,height*.018));
    const start = along(trunk[1],trunk[3],random(0,.56));
    sapwood(work,curve(start,middle,end,9),height*.042,.003,tint(trunkShade,random(.8,1.3)),8,.64);
  }
  const bare = form==="bare";
  const weeping = form==="willow";
  const flower = palette===camellia;
  const twigs = [
    [4,-.363,.546,.12,.174],[5,-.243,.702,-.096,.196],[5,.293,.603,.136,.173],
    [6,.506,.511,.022,.154],[7,.374,.694,-.121,.194],[8,.206,.784,.079,.155],
    [9,.071,.929,-.184,.151],[10,-.114,.844,.033,.189],[11,.019,.979,.025,.219],
    [5,.047,.672,-.303,.213],[7,.24,.615,-.241,.187],[9,.078,.74,.232,.155],
  ];
  for(const [fork,across,lift,depth,spread] of twigs){
    const end = place(across,lift,depth);
    const start = trunk[fork];
    const knee = along(start,end,.52).add(point(random(-.028,.028),-.069,random(-.038,.038)).multiplyScalar(height));
    const branch = curve(start,knee,end,9);
    for(let step=2;step<8;step++)branch[step].y+=.009*height*sin(step*1.114+fork);
    sapwood(work,branch,(.022+.017*(1-fork/12))*height,.005*height,trunkShade,9,.54);
    const count = height>3 ? 6 : 4;
    for(let index=0;index<count;index++){
      const angle = index*tau/count+random(-.54,.54);
      const spreadSize = spread*height;
      const tip = end.clone().add(radial(angle,spreadSize*random(.39,.856),spreadSize*random(-.267,.34)));
      const root = branch[4+index%5];
      const middle = along(root,tip,.5).add(radial(angle+.33,spreadSize*.195,-.12*spreadSize));
      sapwood(work,curve(root,middle,tip,5),height*.009,.003,trunkShade,5);
      for(let stem=0;stem<3;stem++){
        const bud = tip.clone().add(radial(angle+random(-1.78,1.78),spreadSize*random(.23,.48),spreadSize*random(.16,.45)));
        sapwood(work,[along(middle,tip,.71),tip,bud],height*.0038,.0018,trunkShade,4);
        if(bare && random()>.61)smallBloom(work,bud,height*.021,rgb(0xf1564e));
      }
      if(bare)continue;
      const size = spreadSize*random(.482,.856);
      crown(work,tip,size,palette,height>3?19:11,weeping?1.25:1.09,flower);
      if(!weeping&&!flower&&height>3.461){
        const original=random;
        random=stream(5187+floor(abs(tip.x*15436+tip.z*4197)));
        foliage(work,tip,size*1.137,palette,158);
        foliage(work,along(root,tip,.703),size*.673,palette,67);
        random=original;
      }
      if(weeping){
        for(let tail=0;tail<4;tail++){
          const launch = tip.clone().add(radial(angle+random(-1.3,1.3),size*.38));
          const length = height*random(.148,.48);
          const path = curve(launch,launch.clone().add(radial(angle,length*.18,-length*.24)),launch.clone().add(radial(angle,length*.16,-length)),13);
          work.tube(path,.005,rgb(0x688138),surface.reed,3,false,.12);
          for(let pair=1;pair<path.length;pair++){
            const leaf = radial(angle+pair*2.4,.059,-random(.072,.192));
            blade(work,path[pair],leaf,.021,pick(palette),.12*pair/13,surface.leaf,.026);
          }
        }
      }
    }
  }
}

function brushwood(work,base,size,palette=boxwood,amount=6) {
  const bark = rgb(0x554134);
  const trunk = base.clone().add(point(.026,size*.36));
  sapwood(work,[base,trunk],size*.062,size*.036,bark);
  for(let arm=0;arm<amount;arm++){
    const angle = 2.4*arm;
    const end = base.clone().add(radial(angle,random(.22,.6)*size,size*random(.46,.979)));
    sapwood(work,[trunk,along(trunk,end,.57).add(point(0,-.068)),end],size*.034,.003,bark,4);
    crown(work,end,size*random(.338,.523),palette,random(5,9),1.1);
  }
}

function cloudPine(work,base,height,lean) {
  const trunk = curve(base,base.clone().add(point(-lean*.19,height*.587)),base.clone().add(point(lean,height)),15);
  sapwood(work,trunk,.059*height,.009,rgb(0x49352a),12,.85);
  for(let tier=0;tier<13;tier++){
    const joint = trunk[4+floor(.88*tier)];
    const span = (.35-.018*tier)*height;
    const angle = tier*2.39;
    const end = joint.clone().add(radial(angle,span*random(.62,1.12),height*random(.021,.136)));
    const middle = along(joint,end,.62).add(point(0,-.047*height));
    sapwood(work,curve(joint,middle,end,6),height*.019,.004,rgb(0x553f32),6);
    for(let fork=0;fork<5;fork++){
      const tip = along(middle,end,random(.29,1.13)).add(radial(angle+fork*2.4,span*.29,span*.18));
      sapwood(work,[middle,tip],height*.007,.003,walnut,4);
      crown(work,tip,span*.348+.09,firGreen,8,1.47);
    }
  }
}
