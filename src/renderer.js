let letteringAtlas;

function setCalligraphyLanguage(language) {
  if (!letteringAtlas) return;
  const {canvas, ink, texture, data} = letteringAtlas;
  canvas.width = 1024;
  ink.clearRect(0, 0, canvas.width, canvas.height);
  ink.fillStyle = "#fff";
  ink.textAlign = "center";
  ink.textBaseline = "middle";
  const column = (text,across,top,size,line) => {
    ink.font = `${size}px ${language === "zh" ? 'KaiTi,STKaiti,"Kaiti SC",serif' : 'Georgia,serif'}`;
    Array.from(text).forEach((glyph,index)=>ink.fillText(glyph,across,top+line*index));
  };
  const verses = language === "zh" ? ["风帆","灯影","晚钟","夜雨","秋月","暮雪","晴岚","落雁"] : ["SAILS","LIGHTS","BELLS","RAIN","MOON","SNOW","MIST","GEESE"];
  verses.forEach((text,index)=>column(text,913-(index%4)*104-512*floor(index/4),65,60,63));
  const signs = language === "zh" ? ["茶","酒","香","客栈"] : ["TEA","WINE","SPICE","INN"];
  signs.forEach((text,index)=>column(text,128+256*index,768-45*(text.length-1),language === "zh" ? 208 : 90,language === "zh" ? 213 : 90));
  const rgba = ink.getImageData(0,0,canvas.width,canvas.height).data;
  for (let index = 0; index < data.length; index++) data[index] = rgba[4*index+3];
  texture.needsUpdate = true;
}

function calligraphyAtlas() {
  const atlas = document.createElement("canvas");
  atlas.width = 1024;
  atlas.height = 1024;
  const ink = atlas.getContext("2d");
  const data = new Uint8Array(atlas.width*atlas.height);
  const texture = new THREE.DataTexture(data,1024,1024,THREE.RedFormat);
  letteringAtlas = {canvas:atlas, ink, texture, data};
  setCalligraphyLanguage(currentLanguage);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}

function nearBank(scene,uniforms){
  const previous = random;
  random = stream(146321);
  const banks = [];
  const material = new THREE.ShaderMaterial({
    side:THREE.DoubleSide,uniforms,vertexShader:worldVertex,
    fragmentShader:`
      uniform vec4 weather;
      uniform vec3 lightDir;
      uniform float twilight;
      varying vec3 base,facing,world;
      void main(){
        float shine = abs(dot(normalize(facing),lightDir));
        float sunlit = smoothstep(-.12,.7,sin(world.x*2.6+world.z*.26)+cos(2.1*world.y));
        vec3 green = base*vec3(.42,.54,.48)*(.76+.88*shine)+sunlit*base*(.211+.46*shine);
        green = mix(green,green*vec3(1.58,.932,.526),twilight);
        green = mix(green,green*vec3(.433,.536,.747),weather.x);
        green = mix(green,vec3(.387,.525,.61)*(.484+.712*shine)+sunlit*.149,weather.z);
        gl_FragColor = sRGBTransferEOTF(vec4(max(green,vec3(0.)),1.));
      }`,
  });
  for(const side of [-1,1]){
    const work = new Shapes();
    for(let stem=0;stem<16;stem++){
      const part = stem/15;
      const root = point(side*.041,-.138,0);
      const tip = point(-side*part*1.536,random(.526,.983)-part*.631+.097*sin(stem*2.436),random(-.243,.242));
      sapwood(work,curve(root,along(root,tip,.676).add(point(0,-.157)),tip,7),.051,.009,walnut,6);
      crown(work,tip,random(.183,.38),evergreen,14);
    }
    const mesh = work.mesh(material);
    mesh.layers.set(5);
    scene.add(mesh);
    banks.push([side,mesh]);
  }
  random=previous;
  return camera=>{
    const depth = uniforms.focus.value*.402;
    const unit = depth*Math.tan(camera.fov*PI/360);
    const yaw = Math.atan2(camera.matrixWorld.elements[8],camera.matrixWorld.elements[10]);
    for(const [side,mesh] of banks){
      const drift = .12*sin(yaw*2.73+side)+.035*sin(uniforms.time.value*.231+side);
      const size = unit*(side<0?.449:.347)*min(1,camera.aspect*.684);
      mesh.position.set(side*(unit*camera.aspect*.993+drift*size),-unit-size*(.32+.17*sin(yaw*2.51+side)-.042*drift),-depth);
      mesh.position.applyQuaternion(camera.quaternion).add(camera.position);
      mesh.scale.setScalar(size);
      mesh.rotation.y = yaw+.194*cos(yaw*2.+side);
    }
  };
}

async function materialLibrary(){
  const atlas = new Image();
  atlas.src = './assets/materials.webp';
  await atlas.decode();
  const side = atlas.naturalWidth;
  const height = atlas.naturalHeight / 2;
  const tile = document.createElement('canvas');
  tile.width = side;
  tile.height = height;
  const context = tile.getContext('2d', {willReadFrequently:true});
  return [0, height].map(offset => {
    context.drawImage(atlas, 0, -offset);
    const pixels = context.getImageData(0, 0, side, height);
    const texture = new THREE.DataArrayTexture(new Uint8Array(pixels.data.buffer), side, side, height / side);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
    texture.magFilter=THREE.LinearFilter;
    texture.minFilter=THREE.LinearMipmapLinearFilter;
    texture.generateMipmaps=true;
    texture.anisotropy=4;
    texture.needsUpdate=true;
    return texture;
  });
}

async function createRiver(canvas) {
  const context = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!context) throw new Error("WebGL 2 unavailable");
  const scans=materialLibrary();
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: false });
  renderer.setClearColor(0,0);
  const scene = new THREE.Scene();
  scene.matrixWorldAutoUpdate=false;
  const camera = new THREE.PerspectiveCamera(26, 1, .18, 1000);
  const mirror = camera.clone();
  camera.layers.enable(6);
  mirror.layers.enable(6);
  camera.layers.enable(7);
  mirror.layers.enable(7);
  const below = camera.clone();
  below.layers.set(4);
  const nearEye = camera.clone();
  nearEye.layers.set(5);
  const sunCamera = new THREE.OrthographicCamera(-11.7, 11.7, 10, -10, .1, 87);
  sunCamera.layers.enable(7);
  const shadow = new THREE.WebGLRenderTarget(2048, 2048);
  shadow.depthTexture = new THREE.DepthTexture(2048, 2048);
  const shelter = new THREE.WebGLRenderTarget(1024,1024);
  shelter.depthTexture = new THREE.DepthTexture(1024,1024);
  const rainEye = new THREE.OrthographicCamera(-30,30,30,-30,.1,68);
  rainEye.up.set(0,0,-1);
  let rainCenter = Infinity;
  let lastRain = -Infinity;
  const hdr=context.getExtension('EXT_color_buffer_float')||context.getExtension('EXT_color_buffer_half_float');
  const radiance=hdr?{type:THREE.HalfFloatType,colorSpace:'srgb-linear'}:{type:THREE.UnsignedByteType,colorSpace:'srgb'};
  const supportedSamples=format=>context.getInternalformatParameter(context.RENDERBUFFER,format,context.SAMPLES)??[];
  const colorSamples=supportedSamples(hdr?context.RGBA16F:context.SRGB8_ALPHA8);
  const depthSamples=supportedSamples(context.DEPTH_COMPONENT24);
  const samples=[4,2].find(count=>colorSamples.includes(count)&&depthSamples.includes(count))??0;
  const main = new THREE.WebGLRenderTarget(4, 4, { ...radiance,samples });
  main.depthTexture = new THREE.DepthTexture(4, 4);
  const reflection = new THREE.WebGLRenderTarget(4,4,radiance);
  const pool = new THREE.WebGLRenderTarget(4,4,radiance);
  const branches = new THREE.WebGLRenderTarget(4,4,radiance);
  const glow = new THREE.WebGLRenderTarget(4,4,{...radiance,depthBuffer:false,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const previousShot = new THREE.WebGLRenderTarget(4,4,{...radiance,depthBuffer:false});
  const roomMap=new THREE.WebGLCubeRenderTarget(384,{...radiance,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
  const probe=new THREE.CubeCamera(.026,135,roomMap);
  probe.layers.enable(3);
  probe.layers.enable(6);
  let lampLevel=-2;
  const noiseMap = new THREE.DataTexture(noiseBytes, 256, 256, THREE.RedFormat);
  noiseMap.wrapS = noiseMap.wrapT = THREE.RepeatWrapping;
  noiseMap.magFilter = THREE.LinearFilter;
  noiseMap.minFilter = THREE.LinearMipmapLinearFilter;
  noiseMap.generateMipmaps = true;
  noiseMap.needsUpdate = true;
  const uniforms = {
    time: { value: 0 }, twilight: { value: 0 }, villageDusk: { value: 0 }, lanterns: { value: 1 },
    bankLighting: { value: new THREE.Vector2() },
    resolution: { value: new THREE.Vector2() }, focus: { value: 24 }, inMirror: { value: 0 },
    detail: { value: noiseMap }, inkMap: { value: calligraphyAtlas() }, reflection: { value: reflection.texture }, pool: { value: pool.texture },
    stoneColors:{value:null},stoneRelief:{value:null},porchMap:{value:null},teaLight:{value:teaLamp},
    iris:{value:.002},focalPlane:{value:24},filmPlane:{value:new THREE.Vector2()},
    guestSteam:{value:1},arrival:{value:0},openingWave:{value:-100},
    sun: { value: point(-.112, .058, -1).normalize() }, lightDir: { value: point(-.46, .48, -.92).normalize() },
    shadeMap: { value: shadow.depthTexture }, lightView: { value: new THREE.Matrix4() },
    shelterMap:{value:shelter.depthTexture},rainView:{value:new THREE.Matrix4()},
    lodge:{value:0},drains:{value:Array.from({length:drainCapacity},()=>point())},gutter:{value:new THREE.Vector4()},
    lights: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0,-1000,0,0)) },
    glows: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
    weather: { value: new THREE.Vector4() }, haze: { value: 0 }, breeze: { value: 1 },
    focusSun: { value: 0 }, flare: { value: 0 }, siteX: { value: 0 },
    source: { value: new THREE.Vector2() },
    waves: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)) },
    eddies: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) },
    wakes: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) },
    wakeCount: { value: 0 }, candleCount: { value: 0 }, floatingLightMask: { value: 0 },
    candles: { value: Array.from({ length: 31 }, () => new THREE.Vector4()) },
    keel: { value: point() },
    foreground: {value:branches.texture}, framing:{value:1},
    outgoing:{value:noiseMap}, dissolve:{value:0}, exposure:{value:1},
    grade:{value:new THREE.Vector4(0,1,1,0)},
  };
  const frameBank = nearBank(scene,uniforms);
  const material = Object.keys(surfaceFamilies).map(family=>new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms, vertexShader: worldVertex, fragmentShader: worldSurface(family),
  }));
  const depthOnly = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms, vertexShader: worldVertex, colorWrite: false,
    fragmentShader: `varying vec4 info;
      void main(){
        if(info.x==48. && abs(info.y-.5)>.42*(1.-info.z*.8))discard;
        if(info.x==36. && abs(info.y-.5)>.42*sin(3.14159*info.z))discard;
        if(info.x==27. && length(info.yz-.5)>.314)discard;
        if(info.x==29.)discard;
        if(info.x==54.){
          vec2 mesh=abs(fract(info.y*67.+vec2(1.,-1.)*info.z*24.+.5)-.5);
          if(min(mesh.x,mesh.y)>.062)discard;
        }
        gl_FragColor=vec4(1.);
      }`,
  });
  const occluders = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms, vertexShader: worldVertex, colorWrite: false,
    fragmentShader: `varying vec4 info;
      varying vec3 world;
      void main(){
        float kind=floor(info.x+.5);
        if(world.y<-.006 || kind==9. || kind==26. || kind==27. || kind==28. || kind==29. ||
           kind==33. || kind==36. || kind==38. || kind==48. || kind==54.)discard;
        gl_FragColor=vec4(1.);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms,vertexShader:skyVertex,fragmentShader:skySurface,depthWrite:false,
  }));
  sky.frustumCulled=false;
  sky.layers.set(3);
  sky.layers.enable(6);
  sky.renderOrder=3;
  scene.add(sky);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500).rotateX(-PI / 2), new THREE.ShaderMaterial({
    uniforms, vertexShader: lakeVertex, fragmentShader: lakeSurface,
  }));
  water.layers.set(2);
  water.renderOrder = 2;
  camera.layers.enable(2);
  scene.add(water);

  const screenMaps = { ...uniforms, image: { value: main.texture }, depths: { value: main.depthTexture }, glowMap:{value:glow.texture} };
  function screenPass(fragmentShader){
    const stage=new THREE.Scene();
    const plane=new THREE.Mesh(sky.geometry,new THREE.ShaderMaterial({
      uniforms:screenMaps,vertexShader:screenVertex,fragmentShader,depthTest:false,depthWrite:false,
    }));
    plane.frustumCulled=false;
    stage.add(plane);
    return stage;
  }
  const scatter = screenPass(scatterSurface);
  const composite = screenPass(finishSurface);
  let master;
  function captureHDR(width,height){
    if(!hdr)throw Error('HDR capture requires floating-point render targets');
    const buffer=new THREE.WebGLRenderTarget(width,height,{depthBuffer:false});
    const stage=screenPass('#define OUTPUT_PQ\n'+finishSurface);
    master={buffer,stage};
    context.disable(context.DITHER);
    return bytes=>renderer.readRenderTargetPixels(buffer,0,0,width,height,bytes);
  }
  let needsMirror = true;
  let lastMirror = -100;
  let lastShadow = -100;

  function resize() {
    const width = max(1, canvas.clientWidth);
    const height = max(1, canvas.clientHeight);
    const scale = min(max(devicePixelRatio || 1, 1.24), 2);
    const pixelsWide = max(1, Math.round(width * scale));
    const pixelsHigh = max(1, Math.round(height * scale));
    camera.aspect = width / height;
    camera.fov = 26 + 8 * (1 - smooth(.55, 1.38, camera.aspect));
    camera.updateProjectionMatrix();
    renderer.setSize(pixelsWide, pixelsHigh, false);
    uniforms.resolution.value.set(pixelsWide, pixelsHigh);
    main.setSize(pixelsWide, pixelsHigh);
    reflection.setSize(Math.ceil(pixelsWide * .81), Math.ceil(pixelsHigh * .81));
    pool.setSize(Math.ceil(pixelsWide * .64), Math.ceil(pixelsHigh * .64));
    branches.setSize(Math.ceil(pixelsWide*.36),Math.ceil(pixelsHigh*.36));
    glow.setSize(Math.ceil(pixelsWide/4),Math.ceil(pixelsHigh/4));
    needsMirror = true;
  }

  function pass(target, world, eye) {
    renderer.setRenderTarget(target);
    if(target===main || target===reflection){
      const layers=eye.layers.mask;
      eye.layers.set(0);
      eye.layers.enable(7);
      world.overrideMaterial=occluders;
      renderer.render(world,eye);
      world.overrideMaterial=null;
      eye.layers.mask=layers;
      renderer.autoClear=false;
    }
    renderer.render(world, eye);
    renderer.autoClear=true;
  }

  const lightTarget = point();
  const scratch = point();
  function draw(aim, moving, dissolve=0) {
    const position = camera.position;
    water.position.x = uniforms.siteX.value;
    const time = uniforms.time.value;
    uniforms.focus.value = position.distanceTo(aim);
    const tangent=Math.tan(camera.fov*PI/360);
    uniforms.filmPlane.value.set(2*tangent*camera.aspect,2*tangent);
    camera.updateMatrixWorld();
    const refreshWater=moving||needsMirror||abs(time-lastMirror)>=.042;
    const refreshBank=refreshWater&&uniforms.framing.value>.001;
    if(refreshBank)frameBank(camera);
    scene.updateMatrixWorld();
    const orb = scratch.copy(uniforms.sun.value).multiplyScalar(300).add(position).project(camera);
    uniforms.source.value.set(orb.x*.5+.5,orb.z>1 ? -3 : orb.y*.5+.5);
    uniforms.lights.value.forEach((light, index) => {
      const source = scratch.copy(light).applyMatrix4(camera.matrixWorldInverse);
      const distance = -source.z;
      const projection = source.applyMatrix4(camera.projectionMatrix);
      uniforms.glows.value[index].set(projection.x * .5 + .5, projection.y * .5 + .5, max(.1,distance), distance > 0 ? light.w : 0);
    });
    if(uniforms.weather.value.y>.002 && (abs(rainCenter-uniforms.siteX.value)>4||abs(time-lastRain)>.24)){
      rainCenter=uniforms.siteX.value;
      lastRain=time;
      rainEye.position.copy(rainAxis).multiplyScalar(34).add(point(rainCenter,0,4));
      rainEye.lookAt(rainCenter,0,4);
      rainEye.updateMatrixWorld();
      uniforms.rainView.value.multiplyMatrices(rainEye.projectionMatrix,rainEye.matrixWorldInverse);
      scene.overrideMaterial=depthOnly;
      pass(shelter,scene,rainEye);
      scene.overrideMaterial=null;
    }
    if (abs(time-lastShadow) > .077 || needsMirror || lightTarget.distanceToSquared(aim) > .031**2 || moving) {
      lightTarget.copy(aim);
      const coverage=mix(1.17,mix(6.1,12.8,smooth(6,32,uniforms.focus.value)),smooth(1,5,uniforms.focus.value));
      sunCamera.left=-coverage;
      sunCamera.right=coverage;
      sunCamera.bottom=-coverage;
      sunCamera.top=coverage;
      sunCamera.updateProjectionMatrix();
      sunCamera.position.copy(uniforms.lightDir.value).multiplyScalar(42).add(lightTarget);
      sunCamera.lookAt(lightTarget);
      sunCamera.updateMatrixWorld();
      uniforms.lightView.value.multiplyMatrices(sunCamera.projectionMatrix, sunCamera.matrixWorldInverse);
      scene.overrideMaterial = depthOnly;
      pass(shadow, scene, sunCamera);
      scene.overrideMaterial = null;
      lastShadow = time;
    }
    if(uniforms.weather.value.y>.94&&uniforms.focus.value<12&&abs(lampLevel-uniforms.lanterns.value)>.19){
      const alongRoute=uniforms.siteX.value;
      const home=reach*(3+stops.length*Math.round((alongRoute/reach-3)/stops.length));
      probe.position.copy(teaPosition(point(0,.053))).x+=home;
      uniforms.porchMap.value=null;
      probe.update(renderer,scene);
      uniforms.porchMap.value=roomMap.texture;
      lampLevel=uniforms.lanterns.value;
    }
    if (refreshWater) {
      mirror.position.set(position.x, -position.y, position.z);
      mirror.lookAt(aim.x, -aim.y, aim.z);
      mirror.projectionMatrix.copy(camera.projectionMatrix);
      uniforms.inMirror.value = 1;
      pass(reflection, scene, mirror);
      below.position.copy(position);
      below.quaternion.copy(camera.quaternion);
      below.projectionMatrix.copy(camera.projectionMatrix);
      uniforms.inMirror.value = 2;
      scene.overrideMaterial = material[0];
      pass(pool,scene,below);
      scene.overrideMaterial = null;
      uniforms.inMirror.value = 0;
      if(refreshBank){
        nearEye.position.copy(position);
        nearEye.quaternion.copy(camera.quaternion);
        nearEye.projectionMatrix.copy(camera.projectionMatrix);
        pass(branches,scene,nearEye);
      }
      lastMirror = time;
      needsMirror = false;
    }
    pass(main, scene, camera);
    pass(glow,scatter,camera);
    uniforms.dissolve.value=dissolve;
    uniforms.outgoing.value=dissolve>0?previousShot.texture:noiseMap;
    if(dissolve<0)previousShot.setSize(main.width,main.height);
    pass(dissolve<0?previousShot:master?.buffer??null, master?.stage??composite, camera);
  }
  resize();
  renderer.setRenderTarget(main);
  const surfaces = new THREE.Mesh(water.geometry,[...material,depthOnly]);
  const ready = renderer.compileAsync(surfaces,camera,scene);
  renderer.compile(scene,camera);
  renderer.compile(scatter,camera);
  renderer.setRenderTarget(null);
  renderer.compile(composite,camera);
  [uniforms.stoneColors.value,uniforms.stoneRelief.value]=await scans;
  function prepareIsland(island) {
    renderer.setRenderTarget(main);
    renderer.compile(island,camera,scene);
    renderer.setRenderTarget(null);
  }
  return { scene, camera, material, uniforms, draw, resize, ready, prepareIsland, captureHDR };
}
