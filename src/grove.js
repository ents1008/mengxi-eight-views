const thicket = [0x29483c,0x4b682d,0x7f8a3c,0x385c38,0x799747].map(rgb);
const maple = [0x9b261c,0xe2451c,0xc73a1a,0xe86b28,0x902318].map(rgb);
const autumn = [0xb56324,0xef9935,0xe7b038,0xedc752,0xa54b16].map(rgb);
const blossom = [0xffd3bb,0xd47b76,0xfba3a5,0xffb0b5,0xfbd6c6].map(rgb);
const frost = rgb(0xe2ecf4);
const leafShade = rgb(0x425e36);

function hill(work,center,width,depth,height,tone,stone = false,segments = 51) {
  const seed = random(1,120);
  const ridge = random(-.32,.32);
  function level(across,away) {
    const column = (across-center.x)/width;
    const row = (away-center.z)/depth;
    const distance = row*row + column*column;
    const rim = .52*noise(seed + column*2.4,row*2.8)+.27*noise(column*6.1,row*6.1+seed)+.16*noise(column*16.6,row*16.6+seed);
    return center.y + height * (1.13 + ridge * column + .64*(rim-.48) - distance*.976 - .24*distance*distance);
  }
  work.sheet(segments,segments,(across,rise) => {
    const column = center.x + (across-.5)*2.54*width;
    const row = center.z + (rise-.5)*2.54*depth;
    return point(column,level(column,row),row);
  },(across,rise,pos) => tint(tone,.57 + .36*noise(across*13,rise*12)+.36*smooth(-.1,height,pos.y)),stone ? surface.slope : tone === milk ? surface.snow : surface.sand);
  return level;
}

function crag(work,center,width,height,depth,tone = limestone,segments = 13) {
  const seed = random(0,80);
  const tilt = random(-.3,.3);
  const twist = random(.15,1.11);
  work.sheet(segments,Math.ceil(segments*.652),(across,rise) => {
    const angle = tau*across;
    const vertical = -cos(rise*PI);
    const ring = max(0,sin(PI*rise))**.67;
    const side = sin(angle + vertical*twist)*ring;
    const front = cos(angle + vertical*twist)*ring;
    const fracture = noise(seed+2.66*side+vertical*1.7,front*3.46+vertical*.74);
    const waist = .724 + .24*fracture + .37*noise(seed+side+front*.54,front+vertical);
    const shelf = vertical * (.9-.19*vertical) * waist + .14*front + .16*(fracture-.56);
    return center.clone().add(point((side*waist+tilt*vertical)*width,
      height*(shelf-.139),depth*front*waist));
  },(across,rise) => tint(tone,.27 + .65*rise + random(.016,.178)),surface.stone);
}

function tuft(work,root,angle,width,reach,rise,shade,kind = surface.grass,wind = .052) {
  const axis = radial(angle+PI/2,width,random(-.21,.21)*width);
  const top = root.clone().add(radial(angle,reach,rise));
  const bend = root.clone().add(radial(angle,reach*.43,.637*rise+.256*reach));
  const bottom = work.vertex(root,tint(shade,.48),kind,.5,0,0);
  work.vertex(bend.clone().sub(axis),tint(shade,.81),kind,0,.49,wind*.41);
  work.vertex(top,tint(shade,1.141),kind,.5,1,wind);
  work.vertex(bend.clone().add(axis),shade,kind,1,.47,wind*.46);
  work.quad(bottom+1,bottom+2,bottom+3,bottom);
}

function grasses(work,root,size,amount = 10,palette = thicket) {
  const tone = pick(palette);
  for (let blade = 0; blade < amount; blade++) {
    tuft(work,root,random(0,tau),size*random(.009,.033),size*random(.083,.91),size*random(.233,1.28),
      tint(tone,random(.68,1.244)),surface.grass,.087*size);
  }
}

function plume(work,root,scale,straw = false) {
  const direction = random(.36,2.221);
  const reach = random(.036,.362)*scale;
  const stalk = tint(rgb(straw ? 0xb18b4e : 0x718342),random(.75,1.19));
  const base = root.clone().add(radial(direction,reach,scale));
  const middle = along(root,base,.5).add(radial(direction,-.077*scale));
  work.tube(curve(root,middle,base,5),part => (.009-.005*part)*scale,stalk,surface.reed,4,false,.078*scale);
  for (let leaf = 0; leaf < 5; leaf++) {
    const pos = along(root,base,random(.06,.68));
    tuft(work,pos,direction+leaf*2.293,scale*.012,random(.181,.456)*scale,random(.043,.381)*scale,
      tint(stalk,random(.71,1.28)),surface.reedLeaf,.086*scale);
  }
  const axis = radial(direction,reach*.51+.08*scale,scale*random(.176,.316));
  const seed = tint(rgb(0xefd39b),random(.81,1.2));
  for (let index = 0; index < 26; index++) {
    const part = index/26;
    const begin = base.clone().addScaledVector(axis,part);
    const end = begin.clone().addScaledVector(axis,random(.13,.31)).add(radial(index*2.42,random(.018,.064)*scale*(1-part*.88)));
    const wing = radial(index*2.42+1.5,.008*scale);
    const start = work.vertex(begin,tint(seed,.667),surface.petal,0,0,.078*scale);
    work.vertex(end.clone().add(wing),seed,surface.petal,0,1,.097*scale);
    work.vertex(end.clone().sub(wing),tint(seed,1.17),surface.petal,1,1,.097*scale);
    work.indices.push(start,start+1,start+2);
  }
}

function foliage(work,center,size,palette,count = 135) {
  const main = pick(palette);
  const kind = palette === blossom ? surface.cherry : palette === maple ? surface.scarlet : surface.canopy;
  for (let leaf = 0; leaf < count; leaf++) {
    const angle = leaf * 2.399;
    const radius = random(.061,.91);
    const position = center.clone().add(radial(angle,size*radius,random(-.474,.577)*size*sqrt(1-radius*radius)));
    const tone = tint(blend(main,pick(palette),random(.1,.69)),random(.61,1.16) * (1.02 + .38*(position.y-center.y)/size));
    const length = size * random(.133,.353);
    tuft(work,position,angle+random(-.98,.98),length*random(.23,.429),length,random(-.71,.73)*length,tone,kind,.049*size);
  }
}

function spreadingTree(work,root,height,palette = thicket,lean = 1,bare = false,rich = false) {
  const bark = tint(rgb(0x4b3528),random(.62,1.046));
  const spread = random(.81,1.14);
  function grow(first,last,width,order,heading) {
    const reach = first.distanceTo(last);
    const offset = radial(heading + PI*.43,random(-.146,.18)*reach,random(-.107,.128)*reach);
    const path = curve(first,along(first,last,.532).add(offset),last,order > 1 ? 7 : 4);
    for (let knot = 1; knot < path.length-1; knot++) path[knot].add(radial(random(0,tau),.029*reach,random(-.028,.036)*reach));
    work.tube(path,part => width*(1.126-.767*part),bark,surface.bark,order>1 ? 9 : 5);
    if (bare && order > 0 && abs(last.y-first.y) < reach*.832) {
      work.tube(path.map((node,index) => node.clone().add(point(0,width*(.958-.487*index/(path.length-1))))),
        part => width*(.73-.51*part),frost,surface.snow,5);
    }
    if (order === 0) {
      if (bare) {
        for (let twig = 0; twig < 4; twig++) {
          const base = path[twig+1];
          const tip = base.clone().add(radial(heading+twig*2.327,random(.027,.077)*height,random(.008,.088)*height));
          work.tube([base,along(base,tip,.56).add(point(.028,0,.018)),tip],part=>width*(.571-.51*part),bark,surface.bark,4,false);
        }
      } else {
        foliage(work,last,random(.076,.148)*height,palette,rich ? 228 : 102);
        if (rich) foliage(work,path[2],height*.093,palette,118);
      }
      return;
    }
    const count = order === 3 ? 6 : order === 2 ? 4 : 3;
    for (let branch = 0; branch < count; branch++) {
      const part = (branch+.64)/count;
      const start = path[Math.round((.166+.834*part)*(path.length-1))];
      const angle = order === 3 ? heading + 2.41*branch : heading + random(-1.43,1.43);
      const direction = radial(angle,height*(.041+.048*order)*spread*random(.546,1.53),
        height*random(-.028,.066*order+.033));
      direction.x += lean*.031*height;
      const tip = start.clone().add(direction);
      grow(start,tip,width*random(.294,.482),order-1,angle);
    }
  }
  const fork = root.clone().add(point(height*lean*.103,height*.664,height*.022));
  grow(root,fork,height*.046,3,random(0,tau));
  for (let index = 0; index < 6; index++) {
    const end = root.clone().add(radial(index*tau/6,height*.155,-.023*height));
    work.tube(curve(along(root,fork,.231),root.clone().add(point(0,height*.012)),end,5),part=>height*(.026-.024*part),bark,surface.bark,6);
  }
}

function pine(work,root,height,snow = false) {
  const lean = random(-.063,.063);
  const trunk = root.clone().add(point(height*lean,height));
  const dark = tint(rgb(0x244433),random(.669,1.39));
  work.tube([root,trunk],part => height*(.028-.026*part),cypress,surface.bark,7);
  for (let tier = 0; tier < 39; tier++) {
    const part = .211 + .79*tier/39;
    const base = along(root,trunk,part);
    const angle = tier*2.413;
    const reach = (.026+.233*(1-part))*height*random(.72,1.231);
    const end = base.clone().add(radial(angle,reach,random(-.19,.167)*reach));
    const bow = along(base,end,.621).add(point(0,-.084*reach));
    work.tube([base,bow,end],step=>height*(.006-.004*step),cypress,surface.bark,4,false);
    for (let fan = 0; fan < 9; fan++) {
      const amount = fan/9;
      const node = along(bow,end,amount*1.873-.858);
      const twig = angle + (fan%2 ? 1 : -1)*random(.732,1.186);
      const width = reach*(.734-.325*amount);
      for (let needle = -1; needle <= 1; needle++) {
        const tone = snow && needle === 0 ? frost : tint(dark,random(.71,1.263));
        tuft(work,node,twig+needle*.437,width*.246,width,width*random(.156,.71),tone,
          snow && needle === 0 ? surface.snow : surface.leaf,.024);
      }
    }
  }
}

function bambooGrove(work,root,height,count,spread) {
  for (let index = 0; index < count; index++) {
    const start = root.clone().add(radial(random(0,tau),random(0,spread)));
    const length = height*random(.616,1.172);
    const tip = start.clone().add(radial(random(0,tau),length*random(.031,.24),length));
    const shade = tint(rgb(0x567038),random(.69,1.11));
    work.tube([start,tip],part=>.041-.028*part,shade,surface.bark,6);
    for (let joint = 1; joint <= 11; joint++) {
      const part = joint/12;
      const node = along(start,tip,part);
      work.rod(node,node.clone().add(point(0,.032)),.048-.029*part,tint(shade,1.381),surface.reed,6);
      if (joint < 4) continue;
      const angle = random(0,tau);
      const end = node.clone().add(radial(angle,random(.26,.748),random(.078,.536)));
      work.rod(node,end,.012,shade,surface.reed,4);
      for (let leaf = 0; leaf < 17; leaf++) {
        tuft(work,along(node,end,random(.314,1.056)),angle+random(-1.646,1.645),.034,random(.128,.42),random(-.213,.163),
          tint(shade,random(.6,1.21)),surface.leaf,.069);
      }
    }
  }
}

function plantedHill(site,base,width,depth,height,count,winter = false) {
  const work = new Shapes();
  const level = hill(work,base,width,depth,height,winter ? milk : rgb(0x43513b),true,32);
  for (let index = 0; index < count; index++) {
    const root = base.clone().add(radial(random(0,tau),random(.171,1)*width));
    root.z = base.z + (root.z-base.z)*depth/width;
    root.y = level(root.x,root.z)-.123;
    if (root.y < -.081) continue;
    if (index%3 === 0 || winter && index%2 === 1) pine(work,root,random(1.65,5.82),winter);
    else if (winter) crag(work,root,random(.58,1.24),random(.29,.743),.793,limestone,13);
    else foliage(work,root.add(point(0,.411)),random(.74,1.67),thicket,193);
  }
  site.add(work);
  return level;
}

function wildBank(work,level,extent,depth,amount,seed,wintry = false) {
  const scatter = stream(seed);
  for (let index = 0; index < amount; index++) {
    const across = scatter(...extent);
    const away = scatter(...depth);
    const rise = level(across,away);
    if (rise < -.21 || rise > 1.12) continue;
    const root = point(across,rise-.086,away);
    const spread = scatter(.14,.789);
    const cover = noise(across*.72,away*.74);
    if (cover < .476 || index%4 === 0) {
      crag(work,root,spread*1.28,spread*scatter(.487,1.016),spread,limestone,11);
    } else if (wintry) {
      if (index%3 === 0) plume(work,root,scatter(.31,.763),true);
    } else if (rise > .211 && cover > .639) {
      foliage(work,root.add(point(0,.185)),scatter(.419,1.073),thicket,136);
    } else {
      for (let clump = 0; clump < 3; clump++) {
        const stem = root.clone().add(radial(clump*2.389,.111));
        grasses(work,stem,scatter(.217,.63),17);
        if (index%5 === 0 && rise < .33) plume(work,stem,scatter(.51,1.18),true);
      }
    }
  }
}
