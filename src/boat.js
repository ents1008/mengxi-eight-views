const cedar = rgb(0x835035);
const walnut = rgb(0x442821);
const tar = rgb(0x261c1e);
const brass = rgb(0xc18b45);
const bamboo = rgb(0xb48652);
const hemp = rgb(0x957451);
const cinnabar = rgb(0xaf3924);

function rope(work, from, to, sag = .05, width = .012, color = hemp) {
  const center = along(from, to, .5);
  center.y -= sag * 2;
  work.tube(curve(from, center, to, 12), width, color, surface.rope, 5, false);
}

function wrap(work, center, radius, turns, thick = .012) {
  const path = Array.from({ length: turns * 12 + 1 }, (_, index) => {
    const delta = index / 12;
    return center.clone().add(radial(tau * delta, radius + .003 * sin(delta * 5), delta * thick * 1.78));
  });
  work.tube(path, thick, hemp, surface.rope, 5);
}

function lantern(work, center, size) {
  function offset(height, across = 0, depth = 0) {
    return center.clone().add(point(across, height, depth).multiplyScalar(size));
  }
  const paper = rgb(0xff8733);
  work.sheet(27, 22, (across, rise) => {
    const waist = .117 * pow(sin(PI * (.053 + .894 * rise)), .38) * (1 + .026 * sin(11 * rise * tau));
    return offset((rise - .5) * .316, waist * cos(tau * across), waist * sin(tau * across));
  }, (across, rise) => tint(paper, .76 + .37 * sin(PI * rise)), surface.flame);
  for (const sign of [-1, 1]) {
    work.rod(offset(.15 * sign), offset(.19 * sign), .074 * size, walnut, surface.timber, 14);
    work.rod(offset(.157 * sign), offset(.166 * sign), .079 * size, brass, surface.metal, 14);
  }
  for (let rib = 0; rib < 9; rib++) {
    const angle = tau * rib / 9;
    const path = Array.from({ length: 11 }, (_, index) => {
      const part = index / 10;
      const width = .119 * pow(sin(PI * (.053 + .894 * part)), .38);
      return offset((part - .5) * .316, width * cos(angle), width * sin(angle));
    });
    work.tube(path, .0035 * size, cinnabar, surface.rope, 4, false);
  }
  work.rod(offset(-.187),offset(-.244),.007*size,walnut,surface.rope,6);
  work.oval(offset(-.217),.016*size,.019*size,.016*size,cinnabar,surface.silk,9,6);
  for(let strand=0;strand<16;strand++){
    const angle=tau*strand/16;
    const end=.339+.026*noise(strand*2.7,center.y);
    const path=[offset(-.231,.009*cos(angle),.009*sin(angle)),offset(-.257,.017*cos(angle),.017*sin(angle)),offset(-end,.016+.029*cos(angle),.029*sin(angle))];
    work.tube(path,.0046*size,tint(cinnabar,.584+.573*noise(strand*4.6,center.x)),surface.silk,4,false,.005);
  }
  work.rod(offset(-.248),offset(-.237),.018*size,brass,surface.metal,9);
  work.rod(offset(.19),offset(.308),.008 * size,walnut,surface.rope,5);
}

function junkPlank(part, rise, side = 1, extra = 0) {
  const normalized = part * 2 - 1;
  const bow = pow(max(0, -normalized), 4.2);
  const stern = pow(max(0, normalized), 3.6);
  const length = normalized * 3.84 + (stern * .37 - bow * .69) * (rise - .4);
  const beam = (1.125 - .32 * normalized * normalized - .78 * bow - .51 * stern)
    * (.54 + .46 * pow(rise, .51)) + extra;
  const height = -.294 + (.975 + .45 * bow + .494 * stern) * rise + .047 * normalized;
  return point(length, height, beam * side);
}

function plaitedFender(work, part, side) {
  const bottom = junkPlank(part,.456,side,.089);
  const neck = junkPlank(part,.88,side,.127);
  const straw = tint(rgb(0xc49b66),.85+.14*noise(41*part,side));
  const at = (angle,rise,relief=0) => {
    const swell = .41+.59*pow(max(0,sin(PI*rise)),.44);
    return along(bottom,neck,rise).add(point((.103*swell+relief)*sin(angle),0,side*(.081*swell+relief)*cos(angle)));
  };
  work.sheet(20,12,(around,rise)=>at(tau*around,rise,.004*cos(tau*around*10)),
    (around,rise)=>tint(hemp,.63+.19*rise+.11*cos(tau*around*10)),surface.rope);
  for(const direction of [-1,1]){
    for(let strand=0;strand<5;strand++){
      const braid = Array.from({length:25},(_,step)=>{
        const rise=step/24;
        return at(tau*(strand/5+direction*.8*rise),rise,.006+direction*.006*cos(8*PI*rise));
      });
      work.tube(braid,.0094,rise=>tint(straw,.68+.22*rise+.068*direction),surface.rope,5,false);
    }
  }
  for(const end of [0,1]){
    const binding=Array.from({length:49},(_,step)=>at(tau*step/16,abs(end-(.014+.076*step/48)),.017));
    work.tube(binding,.0084,straw,surface.rope,5);
    work.oval(end?neck:bottom,.046,.026,.037,hemp,surface.rope,10,5);
  }
  const rail=junkPlank(part,.982,side,.004);
  for(const sign of [-1,1]){
    const hitch=Array.from({length:13},(_,step)=>{
      const angle=(step/12*1.43-.213)*PI;
      return rail.clone().add(point(sign*.021,.071*sin(angle),side*.071*cos(angle)));
    });
    work.tube([at(sign*.64,.95),...hitch,at(sign*2.46,.95)],.012,straw,surface.rope,6);
  }
}

function junkFrame(work) {
  const frame = junkPlank;
  const salt = rgb(0xbb9d77);
  const soaked = rgb(0x342a23);
  function hullShade(tone,pos) {
    const grain = noise(2.81*pos.x+pos.z,12.3*pos.y);
    const tide = pos.y+.039*(noise(4.23*pos.x,1.72*pos.z)-.5)+.024*(grain-.5);
    const faded = blend(tone,salt,.25*smooth(.39,.93,grain));
    const stained = blend(soaked,faded,smooth(-.053,.222,tide));
    return blend(stained,salt,.104*(1-smooth(0,.044,abs(tide-.126))));
  }
  for (const side of [-1, 1]) {
    for (let strake = 0; strake < 10; strake++) {
      const tone = strake === 7 ? rgb(0x853c2b) : tint(cedar,random(.78,1.04));
      const rise = strake / 10;
      work.sheet(48, 3, (across, height) => frame(across, rise + height * .1, side, .009 * sin(PI * height)),
        (across, height, pos) => tint(hullShade(tone,pos), .69 + .288 * sin(PI * height) + .12 * noise(across * 15,rise)), surface.timber);
    }
    for (const [height, radius, shade] of [[.42,.035,tar],[.64,.023,walnut],[.79,.014,brass],[.84,.049,tar],[.982,.062,walnut],[1.023,.026,bamboo]]) {
      const line = Array.from({ length: 49 }, (_, index) => frame(index / 48, height, side, .004));
      work.tube(line, radius, shade, surface.timber, 8);
    }
    for (let index = 1; index < 24; index++) {
      const across = index / 24;
      const low = frame(across,.665,side,.017);
      const high = frame(across,1,side,.021);
      work.rod(low,high,.025,walnut,surface.timber,5);
      work.oval(frame(across,.735,side,.044),.015,.015,.012,brass,surface.metal,6,4);
      if (index % 3 === 0) {
        work.rod(frame(across,.992,side),frame(across,1.207,side),.036,cedar);
        work.rod(frame(across,1.186,side),frame(across,1.226,side),.042,brass,surface.metal);
      }
    }
    for (const height of [1.115,1.19]) {
      const path = Array.from({ length: 31 }, (_, index) => frame(.118 + .76 * index / 30,height,side));
      work.tube(path,height > 1.15 ? .025 : .014,walnut,surface.timber,6);
    }
  }
  for (const end of [0,1]) {
    work.sheet(4, 18, (across, rise) => frame(end, rise, across * 2 - 1),
      (across,rise,pos)=>hullShade(walnut,pos),surface.timber);
  }
  for (let index = 0; index < 14; index++) {
    const color = tint(cedar,random(.95,1.23));
    work.sheet(48,4,(across, width) => frame(across,.97,((index + width) / 14) * 2 - 1),
      (across,width) => tint(color,.79 + .21 * smooth(.0,.25,width)),surface.timber);
    const seam = Array.from({ length: 41 }, (_, step) => frame(step / 40,.971,index / 7 - 1));
    work.tube(seam,.0057,walnut,surface.timber,4,false);
  }
  const bow = frame(0,1,0);
  const peak = bow.clone().add(point(-.26,.29,0));
  work.tube([frame(0,.056,0),bow,peak], part => .108 - .055 * part, walnut,surface.timber,9);
  work.rod(along(bow,peak,.74),peak,.065,brass,surface.metal,9);
  work.rod(point(3.26,.88,0),point(4.58,-.26,-.1),.074,walnut);
  work.rod(point(3.2,.9,0),point(2.85,1.26,.45),.046,cedar);
  for (const side of [-1, 1]) {
    work.rod(point(3.37,.82,side * .36),point(4.18,1.34,side * .19),.062,walnut);
    work.rod(point(4.18,1.34,side * .19),point(4.13,1.296,side * .198),.068,brass,surface.metal);
    for (let index = 0; index < 3; index++) plaitedFender(work,.284+index*.23,side);
  }
}

function cabin(work) {
  function hood(across, around, extra = 0) {
    const angle = PI * (.075 + .85 * around);
    return point(-.235 + across * 2.676, 1.021 + (.626 + extra) * sin(angle) + .128 * across,
      (.872 + extra) * cos(angle));
  }
  for (let section = 0; section < 6; section++) {
    const color = tint(rgb(0xa57749), random(.83,1.04));
    work.sheet(7, 23, (across, around) => hood((section + across) / 6, around, .014 * sin(PI * across)),
      (across, around) => tint(color, .715 + .29 * sin(PI * around) + .072 * sin(across * 17.1)), surface.thatch);
  }
  for (let index = 0; index <= 12; index++) {
    const path = Array.from({ length: 27 }, (_, step) => hood(index / 12,step / 26,.018));
    work.tube(path,index % 2 ? .013 : .028,index % 2 ? bamboo : walnut,surface.timber,6);
  }
  for (const side of [-1,1]) {
    const edge = side > 0 ? 0 : 1;
    work.rod(hood(-.028,edge),hood(1.035,edge),.048,walnut);
    work.sheet(6,1,(across,rise) => point(-.125 + 2.45 * across,.63 + rise * (.543 + .126 * across),side * .695), tar,surface.timber);
    for (let post = 0; post <= 15; post++) {
      const across = post / 15;
      const base = point(-.125 + across * 2.45,.65,side * .724);
      const roof = hood(across,edge);
      roof.x = base.x;
      roof.z = base.z;
      work.rod(base,roof,post % 5 ? .012 : .044,cedar,surface.timber,6);
      if (post % 5 === 0) {
        work.rod(roof,hood(across,edge),.035,bamboo);
        wrap(work,roof.clone().add(point(0,-.101)),.044,4,.008);
      }
    }
    for (const height of [.86,1.07]) {
      work.rod(point(-.13,height,side * .737),point(2.33,height + .103,side * .737),.022,walnut);
    }
  }
  for (const side of [0,1]) {
    work.sheet(12,3,(across,rise) => {
      const roof = hood(side,across);
      roof.y = mix(.656,roof.y,rise);
      return roof;
    },side ? cedar : tar,surface.timber);
    for (let beam = 0; beam < 12; beam++) {
      const top = hood(side,beam / 12);
      if (abs(top.z) < .34 && !side) continue;
      work.rod(point(top.x,.698,top.z),top,.019,cedar);
    }
  }
}

function fanSail(work, mast, scale, panels, smaller = false, distant = false, furled = false) {
  const foot = point(mast,.61,0);
  const height = 1.43 + 4.86 * scale;
  const top = point(mast + .12 * scale,height,.0);
  work.tube([foot,top], part => (.078 - .043 * part) * scale,walnut,surface.timber,10);
  work.rod(top.clone().add(point(0,-.17 * scale)),top,.041 * scale,brass,surface.metal);
  const cloth = rgb(smaller ? 0xbd7846 : 0xdca66b);
  function sail(across,rise,offset = 0) {
    const luff = -.412 + .116 * rise - .097 * sin(rise * PI);
    const leech = 2.23 - .84 * pow(rise,3.8) + .318 * sin(PI * rise);
    const reach = mix(luff,leech,across);
    const low = smaller ? .766 + .034 * across : .087 + .355 * across;
    const high = 3.58 + 1.174 * across;
    const lift = furled ? low + .109 + rise * (.526 + .203 * across) : mix(low,high,rise);
    const bellying = scale * ((furled ? .092 : .29) * sin(PI * across) * (.74 + .26 * sin(PI * rise)) + .12 * across);
    const fold = (furled ? .128 : .064) * sin(PI * (rise * panels - floor(rise * panels))) * (.41 + .59 * sin(PI * across));
    const flag = .016 * sin(PI * across * 15 + rise * 5.35) * (.26 + .74 * across);
    return point(mast + scale * reach, 1.43 + scale * (lift - .056 * sin(PI * across)),
      .038 + bellying + scale * (fold + flag + offset));
  }
  for (let panel = 0; panel < panels; panel++) {
    const tone = furled ? cloth : tint(cloth, random(.923,1.068));
    work.sheet(distant ? 5 : 29, distant ? 2 : 7, (across,rise) => sail(across,(panel + rise) / panels),
      (across,rise) => tint(tone, .856 + .122 * sin(PI * rise) + .04 * across + .03 * sin(across * 22)),
      surface.canvas, (across,rise) => sin(rise * PI) * sin(PI * across) * .022);
  }
  for (let rib = 0; rib <= panels; rib++) {
    const ratio = rib / panels;
    const path = Array.from({ length: 17 }, (_, index) => sail(index / 16 * 1.022 - .011,ratio,.011));
    const thick = rib === 0 || rib === panels ? .036 : .0178;
    work.tube(path,thick * scale, rib === panels || rib === 0 ? walnut : cedar,surface.timber,7);
    if (distant) continue;
    const back = Array.from({ length: 25 }, (_, index) => sail(index / 24,ratio,-.013));
    work.tube(back,thick * scale * .94,cedar,surface.timber,7);
    const junction = sail(.17,ratio,.023);
    rope(work,point(mast + .1 * ratio,junction.y,-.054),junction,.026,.012,tar);
    work.oval(path.at(-1),.027 * scale,.027 * scale,.023 * scale,walnut,surface.rope,5,4);
    if (rib < panels - 1 && rib % 2 === 0) {
      const tackle = smaller ? point(3.413,1.151,.441) : point(1.168,1.293,.866);
      rope(work,path.at(-1),tackle,.051,.0081 * scale,walnut);
      if (rib === 0) {
        work.oval(tackle,.043,.059,.044,bamboo,surface.timber);
        rope(work,tackle,tackle.clone().add(point(.121,-.381,.039)),.008,.015,walnut);
      }
    }
  }
  for (const side of [0,1]) {
    const edge = Array.from({ length: panels + 1 }, (_, index) => sail(side,index / panels,.008));
    work.tube(edge,.018 * scale,cedar,surface.rope,5);
  }
  if (distant) return;
  for (const part of [.35,.6,.84]) {
    const seam = Array.from({ length: panels * 7 + 1 }, (_, index) => sail(part,index / (panels * 7),.012));
    work.tube(seam,.0049 * scale,bamboo,surface.rope,4,false);
  }
  for (const across of [-.01,.48,.995]) rope(work,top,sail(across,1),.043,.012 * scale,tar);
  for (const side of [-1,1]) {
    rope(work,top.clone().add(point(0,-.243 * scale)),point(mast - 1.31 * scale,.81,.87 * side),.047,.013,walnut);
    rope(work,point(mast + .09,height - .36 * scale,0),point(mast + .23,.78,1.06 * side),.029,.009,tar);
  }
  wrap(work,point(mast + .02,1.06,0),.078 * scale,6);
  for (const side of [-1,1]) {
    const end = point(mast - .041,1.17,side * .57);
    work.rod(point(mast,1.17,0),end,.029,bamboo);
    rope(work,end,sail(.0,.46),.086,.009,walnut);
  }
  work.sheet(24,3,(across,rise) => {
    const cut = 1 - .57 * across - .25 * abs(sin(PI * across));
    return top.clone().add(point(-across * .703 * scale, -.016 + .049 * sin(across * 7.1) - .154 * across - rise * .109 * cut,
      .065 * sin(across * 9.66) * scale));
  },(across,rise) => tint(cinnabar,.69 + .18 * sin(across * 10.5) - .19 * rise), surface.silk,across => across * .103);
}

function junkSails(work,furled=false){
  fanSail(work,-1.53,1,8,false,false,furled);
  fanSail(work,1.746,.667,6,true,false,furled);
}

function buildBoat(view,moor) {
  const work = new Shapes();
  junkFrame(work);
  cabin(work);
  const rig=moor?new Shapes():work;
  junkSails(rig);
  rope(work,point(-4.351,1.245,0),point(-1.415,6.11,0),.122,.016,walnut);
  rope(work,point(-4.351,1.245,0),point(-1.49,4.73,0),.087,.009,hemp);
  rope(work,point(1.827,4.552,0),point(4.055,1.22,0),.123,.013,walnut);
  rope(work,point(-1.41,6.133,-.062),point(1.81,4.57,-.04),.156,.013,walnut);
  const bowLight = point(-3.295,1.596,.248);
  work.rod(point(-3.026,.79,.232),point(-3.026,2.01,.232),.034,walnut);
  work.rod(point(-3.394,1.912,.248),point(-2.91,1.912,.248),.026,cedar);
  wrap(work,point(-3.026,1.821,.232),.036,4,.009);
  lantern(work,bowLight,1.03);
  const cabinLight = point(2.49,1.315,.745);
  work.rod(point(2.28,1.621,.743),point(2.691,1.621,.743),.024,walnut);
  work.rod(point(2.276,.817,.744),point(2.28,1.621,.743),.029,cedar);
  lantern(work,cabinLight,.96);
  for (let barrel = 0; barrel < 3; barrel++) {
    const base = junkPlank([.175,.224,.275][barrel],.97,0);
    base.z = barrel === 1 ? -.414 : -.29;
    base.y -= .009;
    work.tube([base,base.clone().add(point(0,.19)),base.clone().add(point(0,.36))],
      part => .15 + .025 * sin(PI * part),cedar,surface.timber,12);
    for (const height of [.058,.27]) wrap(work,base.clone().add(point(0,height)),.164,2,.012);
    turnware(work,base,[[.351,.149],[.359,.147],[.362,.001]],bamboo,surface.timber,12);
    for(let stave=0;stave<12;stave++){
      const angle=stave*tau/12;
      work.tube([base.clone().add(radial(angle,.15)),base.clone().add(radial(angle,.175,.19)),base.clone().add(radial(angle,.15,.36))],.005,walnut,surface.timber,4,false);
    }
  }
  turnware(work,point(1.777,1.675),[[0,.129],[.076,.156],[.136,.081],[.164,.063]],walnut,surface.timber,18);
  wrap(work,point(1.781,1.818),.071,3,.009);
  for(const side of [-1,1]){
    for(let index=0;index<5;index++){
      const post=point(-.041+index*.572,.854+.019*index,.742*side);
      slab(work,post,.447,.236,.027,tint(paper,.621),surface.window);
      for(let bar=0;bar<=5;bar++)slab(work,post.clone().add(point(.088*bar-.22,0,side*.019)),.021,.276,.023,walnut);
      for(const lift of [-.126,.123])slab(work,post.clone().add(point(0,lift,side*.019)),.463,.026,.026,walnut);
    }
  }
  const hawser = Array.from({ length: 145 }, (_, index) => {
    const angle = index * .259;
    const radius = .129 + .024 * cos(angle * .25);
    const coil = junkPlank(.223 + radius * .169 * cos(angle),.97,0);
    return coil.add(point(0,.017 + index * .00087,.323 + radius * sin(angle)));
  });
  work.tube(hawser,.018,hemp,surface.rope,7);
  rope(work,hawser.at(-1),point(-1.519,1.08,.028),.139,.016,hemp);
  const boat = work.mesh(view.material);
  view.scene.add(boat);
  if(moor){
    boat.userData.vessel="junk";
    boat.scale.setScalar(moor.size);
    const sails=rig.mesh(view.material);
    const bundle=new Shapes();
    junkSails(bundle,true);
    const folded=bundle.mesh(view.material).geometry.attributes;
    sails.geometry.morphAttributes.position=[folded.position];
    sails.geometry.morphAttributes.normal=[folded.normal];
    sails.updateMorphTargets();
    boat.add(sails);
    const lights = [view.lamp(point()),view.lamp(point())];
    const stern = point();
    view.eddies.push([stern,.281]);
    view.touch(boat,"light");
    view.tick(time=>{
      const landing=view.film!==undefined&&view.film>128;
      sails.morphTargetInfluences[0]=landing?smooth(131.43,135.39,view.film):0;
      const remaining=landing?1-smooth(129.83,136.49,view.film):0;
      const settling=landing?max(0,view.film-136.42):0;
      const recoil=sin(settling*4.2)*exp(-settling*1.76);
      const slip = .49*exp(-time*.136)+.097*sin(time*.228)+.968*remaining+.044*recoil;
      boat.position.copy(moor.base).add(point(slip,.017*sin(time*1.417),.074*sin(time*.182)+.826*remaining+.048*recoil));
      boat.rotation.set(.019*sin(time*1.09)+.017*recoil,moor.turn+.022*sin(time*.298)-.099*remaining,.011*cos(time*1.251));
      boat.updateMatrix();
      stern.set(4,0,0).applyMatrix4(boat.matrix);
      if(lights[0])lights[0].power=landing?.21+.79*smooth(131.73,134.19,view.film):1;
      lights[0]?.copy(bowLight).applyMatrix4(boat.matrix);
      lights[1]?.copy(cabinLight).applyMatrix4(boat.matrix);
    });
    return boat;
  }

  const distant = new Shapes();
  for (const side of [-1,1]) {
    distant.sheet(14,5,(across,rise) => {
      const flare = abs(across * 2 - 1);
      return point((across - .5) * (7.1 + rise),-.28 + rise * (.923 + .54 * pow(flare,4)),side * (.412 + .5 * rise) * (1.05 - flare * flare));
    },walnut,surface.timber);
  }
  fanSail(distant,-1.5,1,6,false,true);
  fanSail(distant,1.472,.581,4,true,true);
  const farBoat = distant.mesh(view.material);
  const sails = [[-17.6,-46.4,.443,-.53],[-11.8,-58.7,.326,.55],[25.8,-41,.387,.85]];
  const fleet = sails.map(([across, depth, size, turn]) => {
    const hull = farBoat.clone();
    hull.position.set(across,0,depth);
    hull.rotation.y = turn;
    hull.scale.setScalar(size);
    hull.layers.set(1);
    view.scene.add(hull);
    return hull;
  });
  return {
    boat,
    update(time) {
      const arrival = 1 - exp(-time * .074);
      boat.position.set(2.689 - .916 * arrival + .114 * sin(.192 * time),.019 * sin(time * 1.356),-.59 + .546 * arrival + .128 * sin(time * .174));
      boat.rotation.set(.016 * sin(time * .953),.43 + .086 * arrival + .028 * sin(time * .194),.0074 * sin(1.596 * time));
      boat.updateMatrixWorld();
      view.uniforms.keel.value.set(boat.position.x,boat.position.z,boat.rotation.y);
      view.uniforms.lights.value[0].copy(bowLight).applyMatrix4(boat.matrix);
      view.uniforms.lights.value[1].copy(cabinLight).applyMatrix4(boat.matrix);
      fleet.forEach((hull,index) => {
        const [across,depth,,turn] = sails[index];
        const voyage = 3.4 * sin(time * .02 + index) - 3.4 * sin(index);
        hull.position.set(across - voyage * cos(turn),.009 * sin(time + index),depth + voyage * sin(turn));
      });
    },
  };
}
