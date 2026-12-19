const reach = 34;
const stops = [
  {name:"Returning Sails",hour:"Late afternoon",look:[-.088,.002,2.134,9.218],sky:[0,0,0,0,0,.119],sun:[-.236,.117,-.961],grade:[.53,1.24,1.16,.78],build:returnToPort},
  {name:"Village Sunset",hour:"Sunset",look:[.114,.151,2.365,10.67],sky:[.719,.032,0,0,0,.177],sun:[-.817,.318,.523],grade:[.51,1.26,1.13,.96],build:fishingVillage},
  {name:"Temple Bells",hour:"Dusk",look:[-.093,.362,2.671,11.91],sky:[.884,.234,0,0,0,.316],sun:[-.872,.347,.264],grade:[.76,1.2,1.09,.58],build:eveningTemple},
  {name:"Night Rain",hour:"Evening",look:[-.166,.321,1.864,9.816],sky:[.21,1,1,0,0,.462],sun:[.66,.74,-.293],grade:[.63,1.13,1.11,.37],build:rainLodge},
  {name:"Autumn Moon",hour:"Midnight",look:[-.012,-.042,1.424,8.314],sky:[0,1,0,0,0,.112],sun:[.093,.104,-.962],grade:[.29,1.14,1.02,-.28],build:moonGarden},
  {name:"Evening Snow",hour:"Winter dusk",look:[.159,.196,2.083,10.56],sky:[.786,0,0,1,0,.421],sun:[-.246,.091,-.946],grade:[.13,1.27,1.11,.16],build:winterHarbour},
  {name:"Mountain Market",hour:"Morning",look:[.084,.316,3.038,11.48],sky:[0,0,0,0,1,.348],sun:[-.729,.613,.398],grade:[.45,1.22,1.09,.46],build:mountainFair},
  {name:"Wild Geese",hour:"Afternoon",look:[.143,.398,1.54,10.73],sky:[.31,0,0,0,.391,.163],sun:[.918,.281,.267],grade:[.12,1.35,1.19,.72],build:wildGeese},
];

const lookouts = [
  [["Pavilion",-1.29,2.564,-.03,-.328,.254,6.722],["Sails",4.16,2.004,2.87,.269,.264,5.736]],
  [["Village lane",-.77,2.273,.312,.29,.286,6.794],["Waterwheel",-3.71,1.337,2.13,-.502,.263,3.89]],
  [["Bell tower",.688,3.854,-.041,-.164,.17,7.003],["Temple path",.068,2.459,1.23,.562,.317,3.812]],
  [["Veranda",.236,1.796,1.697,-.149,.163,3.901],["Tea table",...teaPosition(point(-.014,.066,.012)).toArray(),.244,.203,.214*teaScale]],
  [["Moonlight",-9.46,1.721,2.37,-.096,-.076,4.314],["Boat",-.358,.862,1.363,.047,.031,4.175]],
  [["Snow lodge",-1.369,2.189,.454,.263,.243,4.85],["Stone bridge",2.535,1.163,.244,-.364,.231,4.073]],
  [["Market street",.036,2.81,.776,.152,.32,6.073],["Pagoda",-.847,4.269,-1.693,-.608,.414,5.906]],
  [["Reeds",-2.562,1.632,-.242,-.209,.244,5.713],["Flock",3.48,.372,1.095,.467,.297,2.443]],
];
stops.forEach((stop,index)=>{stop.views=lookouts[index];});

const crossings = [
  ["Fishing Nets",-.276,.326,1.351,.964,8.26], ["Maple Bridge",.349,.39,1.688,-.242,9.158],
  ["Pine Falls",-.312,.297,2.243,-1.18,9.364], ["Lotus Lights",.142,.293,.593,.212,7.118],
  ["First Frost",-.221,.304,1.332,.137,8.973], ["Spring Thaw",.298,.366,1.916,-.263,9.83],
  ["Tea Fields",-.278,.427,1.493,-.622,9.419], ["Island Sails",.199,.309,1.447,1.106,9.556],
];

const channelViews = [
  [["Nets",.566,1.391,.86,-.114,.068,4.046],["Skiff",-1.317,.653,2.53,.212,.328,3.343]],
  [["Bridge",0,1.362,-.567,.133,.196,4.879],["Covered boat",.431,.771,2.056,-.156,.204,3.14]],
  [["Waterfall",.653,2.303,-1.96,-.237,.178,6.529],["Rocks",-.516,.971,-.646,.286,.234,4.169]],
  [["Lanterns",.154,.392,1.371,.139,.069,3.318],["Lotus",2.214,.206,2.821,-.103,.071,.947]],
  [["Plum blossom",-3.116,1.896,-1.15,-.154,.268,5.74],["Lone boat",1.327,.807,1.186,.335,.278,3.706]],
  [["Spring",.146,1.77,-1.16,.176,.265,5.96],["First bloom",3.438,1.472,1.031,-.361,.274,4.765]],
  [["Tea stall",1.341,1.294,-.429,-.283,.224,4.527],["New leaves",-1.617,2.034,-.734,.323,.303,4.953]],
  [["Sails",0,1.72,1.668,-.331,.217,5.583],["Waterbirds",3.671,.274,-2.163,.217,.213,2.731]],
];

function riverStop(progress){
  const half = Math.round(progress*2)*.5;
  const index = wrapStop(floor(half));
  if(Number.isInteger(half))return {...stops[index],location:half};
  return {name:crossings[index][0],hour:"Along the river",views:channelViews[index],location:half};
}

async function loadJourney(view,onProgress) {
  const stages = buildJourney(view);
  let result = stages.next();
  while (!result.done) {
    onProgress(result.value);
    if (globalThis.scheduler?.yield) await scheduler.yield();
    else await new Promise(resume=>setTimeout(resume,0));
    result = stages.next();
  }
  return result.value;
}

function* buildJourney(view) {
  const {scene,camera,uniforms,material} = view;
  const districts = [];
  for (const [index,stop] of stops.entries()) {
    const root = new THREE.Group();
    const island = new THREE.Group();
    const passage = new THREE.Group();
    const valley = new THREE.Group();
    root.add(island,passage,valley);
    scene.add(root);
    const callbacks = [];
    const targets = [];
    const lamps = [];
    const site = {
      index,scene:island,root,island,passage,valley,material,lamps,targets,mist:[],eddies:[],spray:[],beacons:[],swimmers:[],candles:[],
      tick(callback){callbacks.push(callback);},
      touch(mesh,action){targets.push({mesh,action});},
      add(work,base=point(),turn=0,size=1){
        const mesh = work.mesh(material);
        mesh.position.copy(base);
        mesh.rotation.y = turn;
        mesh.scale.setScalar(size);
        site.scene.add(mesh);
        return mesh;
      },
      lamp(location){
        if(lamps.length>=4)return;
        const lamp = location.clone();
        lamps.push(lamp);
        return lamp;
      },
      update(time){for(const callback of callbacks)callback(time);},
    };
    districts.push(site);
    yield index;
    random = stream(325270+index*3829);
    stop.build(site);
    if(index===0)view.prepareIsland(island);
    if(index!==5)fishSchool(site);
    yield index;
    site.scene = passage;
    random=stream(93341+index*3511);
    strait(site);
    yield index;
    random = stream(240743+index*7639);
    site.scene=valley;
    landscape(site);
    site.scene=island;
  }
  const veil = createWeather(view,districts);
  const aim = point();
  const ground = new THREE.Plane(up,0);
  const picker = new THREE.Raycaster();
  const listener={spouts:districts[3].drains??[]};
  let nextWave = 0;
  let current = 0;

  function visit(clientX,clientY,width,height){
    picker.setFromCamera(new THREE.Vector2(clientX/width*2-1,1-clientY/height*2),camera);
    const {location}=riverStop(current);
    const district = districts[wrapStop(floor(location))];
    const position = picker.ray.intersectPlane(ground,point());
    const group = Number.isInteger(location)?district.island:district.passage;
    const contact=picker.intersectObject(group,true)[0];
    if(contact && contact.point.y>=0){
      for(const {mesh,action} of district.targets){
        if(mesh===contact.object || mesh===contact.object.parent)return action;
      }
      return;
    }
    if(!position)return;
    uniforms.waves.value[nextWave].set(position.x,position.z,uniforms.time.value-.068,.33);
    nextWave = (nextWave+1)%uniforms.waves.value.length;
    return "water";
  }

  function position(progress,pose,time,nightShift,motion){
    current = progress;
    const index = floor(progress);
    const left = stopAt(index);
    const right = stopAt(index+1);
    const fraction = progress-index;
    const sceneIndex=wrapStop(index);
    const arc=sin(PI*fraction)**2;
    const path=sin(tau*fraction)*arc;
    const crossing = crossings[sceneIndex];
    const blendTime = fraction**3*(10+fraction*(6*fraction-15));
    const interpolate = (field,component)=>mix(left[field][component],right[field][component],blendTime);
    const approach=fraction<.5?left:right;
    const weight=smooth(0,1,1-abs(2*fraction-1));
    const route = (component,midpoint)=>mix(approach.look[component],crossing[midpoint],weight);
    const traverse=[.791,-.72,.388,-.417,.218,-.531,.673,-.49][sceneIndex];
    const alongRoute = progress*reach;
    const weather = uniforms.weather.value;
    const climate=(component,start,end)=>mix(left.sky[component],right.sky[component],smooth(start,end,fraction));
    weather.set(climate(1,.026,.887),climate(2,.204,.816),climate(3,.242,.867),climate(4,.118,.974));
    uniforms.twilight.value = mix(interpolate("sky",0),1,nightShift);
    uniforms.grade.value.set(interpolate('grade',0),interpolate('grade',1),interpolate('grade',2),interpolate('grade',3));
    uniforms.haze.value = interpolate("sky",5)+arc*[.083,.167,.263,.118,.199,.247,.184,.07][sceneIndex];
    const moonPass=1-smooth(.08,.42,abs(stopGap(progress-4)));
    const daylight=uniforms.sun.value.set(...left.sun).lerp(point(...right.sun),blendTime);
    daylight.lerp(point(...stops[4].sun),moonPass).normalize();
    uniforms.lightDir.value.copy(daylight).lerp(point(-.776,.419,.487),weather.z).normalize();
    const sunset=1-smooth(.044,.604,abs(stopGap(progress-1)));
    uniforms.villageDusk.value=sunset;
    daylight.lerp(point(-.246,.128,-.961),sunset).normalize();
    const atBank=stop=>1-smooth(.18,.49,abs(stopGap(progress-stop)));
    const bankLight=uniforms.bankLighting.value.set(atBank(1),atBank(3));
    if(bankLight.x>0)uniforms.lightDir.value.lerp(daylight,bankLight.x).normalize();
    uniforms.breeze.value = .89+.638*weather.y+.227*weather.z-.42*weather.x*(1-weather.y);
    uniforms.focusSun.value = .5+.5*cos(time*.093);
    uniforms.siteX.value = alongRoute;
    const inspection = smooth(0,1,pose.dive??0);
    const azimuth = 1-cos(pose.yaw);
    const reveal = smooth(.076,1.54,azimuth);
    const stop=riverStop(progress);
    const dive = inspection*(1-smooth(.013,.249,abs(progress-stop.location)));
    const intended = dive*(1-reveal);
    const detail = smooth(0,1,pose.detail??0);
    const [primary,alternate] = stop.views;
    const close = component=>mix(primary[component],alternate[component],detail);
    const facing = mix(route(0,1)+.13*path*traverse,close(4),intended)+pose.yaw+motion*.056*sin(time*.176);
    const rear = smooth(.1,-.887,cos(facing));
    const travelPitch=route(1,2)*.397+.038*traverse*path-.012*arc;
    const moonGate=moonPass*(1-intended*detail);
    const lowest=mix(-.008+.035*intended,-.077,moonGate);
    const tilt = clamp(mix(travelPitch,close(5),intended)+pose.tilt+motion*.012*cos(time*.238),mix(lowest,.536,rear),1.262);
    const frameHeight = mix(route(3,5)+arc*(1-arc)*2.29,mix(close(6),route(3,5)*.782,reveal),dive);
    const portrait=1-smooth(.55,1.46,camera.aspect);
    const fit=max(1,mix(1.537,1.109,dive)*(1+.085*portrait)/camera.aspect);
    const sideView = abs(sin(pose.yaw));
    const overhead = smooth(.346,1.236,tilt);
    const guard = 1+.184*sideView+.128*overhead+.207*sideView*overhead;
    const halfHeight = frameHeight*.5*pose.zoom*guard*(1+motion*.013*sin(time*.271));
    const offset = close(1)*intended;
    const depth = mix(arc*crossing[4]+path*traverse*1.364,close(3),intended);
    const projection = offset*sin(facing)+depth*cos(facing);
    const clearance = sqrt(max(0,58+projection*projection-offset*offset-depth*depth))-projection;
    const closeup=stop.build===rainLodge?intended*detail:0;
    const radius = mix(max(clearance,halfHeight/Math.tan((9.2+4.4*dive)*PI/180)),.821*teaScale,closeup);
    let field = Math.atan(halfHeight*fit/radius)*360/PI;
    uniforms.framing.value = .347*smooth(.581,.965,pose.zoom)*(1-smooth(.442,.771,tilt))*(1-.84*arc)*(1-dive);
    if(pose.film!==undefined&&pose.film>128){
      uniforms.twilight.value=mix(uniforms.twilight.value,.927,smooth(128,133,pose.film)*(1-smooth(137.5,138.58,pose.film)));
      if(sceneIndex===0||sceneIndex===7)weather.x=mix(weather.x,.77,smooth(128.9,136.42,pose.film));
    }
    aim.set(alongRoute+offset,mix(route(2,3)+(1-pose.zoom)*.214+path*traverse*.482,close(2),intended),depth);
    camera.position.set(sin(facing)*cos(tilt),sin(tilt),cos(facing)*cos(tilt)).multiplyScalar(radius).add(aim);
    if(pose.lens){
      const [side,level,away,bearing,pitch,size,distance]=pose.lens;
      aim.set(alongRoute+side,level,away);
      camera.position.set(sin(bearing)*cos(pitch),sin(pitch),cos(bearing)*cos(pitch)).multiplyScalar(distance).add(aim);
      field=Math.atan(.5*size*max(1,(1.583-.095*portrait)/camera.aspect)/distance)*360/PI;
      uniforms.framing.value=0;
    }
    camera.position.y=max(.184,camera.position.y);
    listener.side=camera.position.x-alongRoute;
    listener.away=camera.position.z;
    listener.height=camera.position.y;
    listener.bearing=pose.lens?.[3]??facing;
    listener.clock=time;
    if(abs(camera.fov-field)>.00001){camera.fov=field;camera.updateProjectionMatrix();}
    const subject=camera.position.distanceTo(aim);
    const focalPlane=uniforms.focalPlane.value=pose.lens?.[8]??subject;
    const focal=.012/Math.tan(field*PI/360);
    const aperture=pose.lens?.[7]??mix(mix(2.4,4.5,smooth(4,18,subject)),10,closeup);
    uniforms.iris.value=clamp(focal*focal/(.048*aperture*max(.08,focalPlane-focal)),mix(.0028,.0098,dive*(1-moonGate)),.059);
    uniforms.guestSteam.value=pose.film===undefined?1:smooth(136.97,139.17,pose.film);
    uniforms.arrival.value=pose.film===undefined?0:smooth(130.5,138.33,pose.film);
    uniforms.openingWave.value=pose.film===undefined?-100:pose.film-openingDrop;
    camera.lookAt(aim);
    let ripple = 0;
    uniforms.wakeCount.value=0;
    uniforms.candleCount.value=0;
    uniforms.floatingLightMask.value=0;
    for(const ring of uniforms.eddies.value)ring.w=0;
    for(const light of uniforms.lights.value)light.w=0;
    for(const district of districts){
      const shifted = stopGap(district.index-progress);
      const distance = abs(shifted);
      district.island.visible = distance<.906;
      district.passage.visible = abs(shifted+.5)<.683;
      district.valley.visible = distance<1.69;
      district.valley.scale.setScalar(1-.72*smooth(.2,.86,distance));
      if(district.horizon)district.horizon.visible=distance<3.42;
      const across = alongRoute+shifted*reach;
      district.root.position.x=across;
      if(!district.island.visible&&!district.passage.visible)continue;
      const weight=1-smooth(.21,.495,distance);
      district.film=pose.film;
      district.update(time);
      if(distance>=1)continue;
      for(const bird of district.swimmers){
        const body=bird.position;
        const strength=body.x>reach*.25?1-smooth(.31,.571,abs(shifted+.5)):weight;
        if(strength<=.001||uniforms.wakeCount.value>=uniforms.wakes.value.length)continue;
        const wake=uniforms.wakes.value[uniforms.wakeCount.value++];
        wake.set(body.x+across,body.z,bird.rotation.y,bird.scale.x*strength);
      }
      for(const [pos,strength] of district.eddies){
        if(ripple>=uniforms.eddies.value.length)break;
        const streamWeight=abs(pos.x)>reach*.25?1-smooth(.31,.61,abs(shifted+.5)):weight;
        if(streamWeight*strength<=.001)continue;
        uniforms.eddies.value[ripple].set(pos.x+across,pos.z,ripple*1.38,strength*streamWeight);
        ripple++;
      }
      district.lamps.forEach((lamp,slot)=>{
        const spot = uniforms.lights.value[slot+4*(district.index%2)];
        spot.set(lamp.x+across,lamp.y,lamp.z,weight*(lamp.power??1));
      });
    }
    const channel=districts[wrapStop(index)];
    const glow=smooth(.102,.364,arc);
    if(glow>0){
      for(const candle of channel.candles){
        const slot=uniforms.candles.value[uniforms.candleCount.value++];
        slot.set(candle.position.x+channel.root.position.x,candle.position.z,candle.scale.x,glow);
      }
      const group=fraction<.5?1-channel.index%2:channel.index%2;
      channel.beacons.forEach(({position,height,floating},slot)=>{
        const light=slot+4*group;
        uniforms.lights.value[light].set(position.x+channel.root.position.x,position.y+height,position.z,glow);
        if(floating)uniforms.floatingLightMask.value|=1<<light;
      });
    }
    veil(time,progress,motion);
    return aim;
  }
  return {position,visit,districts,listener};
}
