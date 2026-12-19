function createWeather(view,districts) {
  const {scene,uniforms,camera} = view;
  camera.layers.enable(3);
  const geometry = new THREE.BufferGeometry();
  const positions = [];
  const data = [];
  const shapes = [];
  const indices = [];
  const seed = stream(126496);
  const bladePitch = tau/millWheel.blades;
  const wheelAxis = new THREE.Vector2();
  function stamp(pos,kind,width,height,phase = seed()) {
    const corner = positions.length/3;
    for (const [along,rise] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      positions.push(pos.x,pos.y,pos.z);
      data.push(kind,width,height,phase);
      shapes.push(along,rise);
    }
    indices.push(corner,corner+1,corner+2,corner,corner+2,corner+3);
  }
  const rain=rainCurtain(view,districts);
  for (let index = 0; index < 3770; index++) {
    stamp(point(seed(-21,21),seed(0,18),seed(-19,21)),1,seed(.007,.039),seed(.494,1.338));
  }
  for (let index = 0; index < 660; index++) {
    stamp(point(seed(-17,17),.24+5.84*seed()**2.11,seed(-8,12)),2,seed(.012,.056),seed(.41,.986));
  }
  for (const district of districts) {
    const start = district.index*reach;
    for (const [source,width,height,guest,plume] of district.mist) {
      const incense=plume==="incense";
      const origin=source.clone().add(point(start));
      for (let index = 0; index < 19; index++) {
        const phase=(index+seed())/19;
        if(incense){
          stamp(origin,3.5,width,height,phase*.5);
          stamp(origin,3.5,width,height,phase*.5+.5);
        }else stamp(origin,guest?3.25:3,width,height,phase);
      }
    }
    for(const [pool,width,strength] of district.spray){
      for(let index=0;index<720*strength;index++){
        const foot=pool.clone().add(point(start+width*seed(-.48,.48),seed(0,.037),seed(-.11,.139)));
        stamp(foot,index%7?9:10,seed(.004,.016),strength*seed(.126,.688));
      }
    }
    for (let index = 0; index < 17; index++) {
      const position = point(start+seed(-26,26),seed(.31,2.71),seed(-29,-5.92));
      stamp(position,4,seed(5.8,14.93),seed(.47,2.63));
    }
    if (district.mill) {
      const {base,turn,size} = district.mill;
      wheelAxis.set(cos(turn),-sin(turn));
      const origin=base.clone().add(point(start));
      const sprayAt=(angle,part,depth,face)=>paddlePoint(angle,part,depth,face).multiplyScalar(size).applyAxisAngle(up,turn).add(origin);
      for (let drop = 0; drop < 236; drop++) {
        const entering=drop%4===0;
        const delay=seed();
        const face=seed()<.5?-1:1;
        const depth=seed(-millWheel.halfWidth,millWheel.halfWidth);
        const part=1-(entering?.12:.42)*seed()**2;
        const blade=paddlePoint(0,part,depth,face);
        const contact=paddleContact(blade,base.y/size,entering?-1:1);
        const release=entering?contact:contact+.012+.543*delay**1.63;
        const mist = drop%5===0;
        const spread = seed(-1,1);
        const width = mist?seed(.009,.027):seed(.0021,.0049);
        stamp(sprayAt(release,part,depth,face),mist?8.25:8,width,spread,release/bladePitch);
        if(drop%3!==1)stamp(sprayAt(contact,part,depth,face),8.5,.007+.021*delay,spread,contact/bladePitch);
      }
    }
    if ([2,6,7].includes(district.index)) {
      for (let index = 0; index < 108; index++) {
        stamp(point(start+seed(-9,8),seed(0,11),seed(-5,11)),district.index===6?7:6,seed(.009,.032),seed(.21,.571));
      }
    }
  }
  geometry.setAttribute("position",new THREE.BufferAttribute(new Float32Array(positions),3));
  geometry.setAttribute("particle",new THREE.BufferAttribute(new Float32Array(data),4));
  geometry.setAttribute("corner",new THREE.BufferAttribute(new Float32Array(shapes),2));
  geometry.setIndex(indices);
  const material = new THREE.ShaderMaterial({
    uniforms:{...uniforms,wheelAxis:{value:wheelAxis}},transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    defines:{ROUTE_LENGTH:(reach*districts.length).toFixed(1),BLADE_PERIOD:(bladePitch/millWheel.speed).toFixed(9)},
    vertexShader:`
      attribute vec4 particle;
      attribute vec2 corner;
      uniform float time,siteX,haze,breeze,focus,guestSteam,villageDusk;
      uniform vec4 weather;
      uniform vec2 resolution,wheelAxis;
      varying vec2 coords;
      varying float kind,alpha,seed;
      varying vec3 pigment;
      void main(){
        coords = corner;
        kind = particle.x;
        seed = particle.w;
        float phase = seed*6.283185;
        float width = particle.y;
        float height = particle.z;
        vec3 pos = position;
        float slant = .0;
        vec3 velocity = vec3(0.);
        if(kind<2.5){
          float widthOfCell=kind<1.5?42.:34.;
          pos.x=siteX+mod(pos.x-siteX+widthOfCell*.5,widthOfCell)-widthOfCell*.5;
        }else{
          pos.x = siteX+mod(pos.x-siteX+ROUTE_LENGTH*.5,ROUTE_LENGTH)-ROUTE_LENGTH*.5;
        }
        if(kind<1.5){
          pos.y = mod(pos.y-time*(.461+seed*.942),18.);
          pos.x += 1.23*sin(phase+pos.y*.95+time*.44) + .478*cos(time*.812+pos.z);
          pos.z += sin(phase+time*.627+pos.y*.42)*.431;
          height = width*(.69+.31*height);
          alpha = (.47+.53*seed)*weather.z;
          pigment = vec3(.917,.976,1.);
        }else if(kind<2.5){
          pos.y += .29*sin(time*.76+phase)+.051*cos(time*1.92+pos.z);
          pos.xz += vec2(sin(phase+time*.361),cos(phase+time*.35))*.636;
          float firefly = .213*weather.x*smoothstep(.846,1.,seed);
          width *= .41;
          height = width;
          float shelter=1.-smoothstep(.4,1.76,pos.y);
          alpha = firefly*(.147+.853*pow(.5+.5*sin(phase*14.+time*1.06),2.))*(1.-weather.y*(1.-.36*shelter))*(1.-weather.z);
          pigment = mix(vec3(1.,.838,.381),vec3(.811,1.,.531),seed);
        }else if(kind<3.5){
          float age = fract(seed+time*(.124+.087*step(height,1.)));
          bool steam=height<.61;
          float smoke=steam?0.:villageDusk;
          width*=mix(1.,.64,smoke);
          pos.y += height*age;
          float curl=time*1.04+pos.z*29.1+age*7.39;
          pos.x += width*age*(steam?.392+1.27*sin(curl)+.31*cos(curl*2.36):1.961+.761*sin(phase+time*.873+age*4.16));
          pos.z += width*.41*sin(time*.93+phase)*age;
          width *= steam?.139+.628*age:.18+1.38*age;
          height = width*(steam?2.81:1.52);
          alpha = (steam?.078:width<.219?.095:.063)*pow(max(.0,sin(age*3.14159265)),.76);
          alpha*=mix(1.,.34*(1.-smoothstep(.08,.96,age)),smoke);
          if(kind>3.1)alpha*=guestSteam;
          pigment = steam?vec3(.94,.854,.729):mix(vec3(.847,.793,.744),vec3(.806,.877,.901),weather.x);
          pigment=mix(pigment,vec3(.54,.519,.49),smoke);
        }else if(kind<3.75){
          float age = fract(seed+time*.156);
          float curl = time*1.12-age*10.36;
          pos.y += age*height;
          pos.x += width*age*(1.21+.67*sin(curl)+.29*sin(2.3*curl));
          pos.z += width*age*.56*cos(curl*1.36);
          width *= .102+1.14*age*age;
          height = .049+width*1.12;
          alpha = .092*(1.-smoothstep(.06,.96,age))*smoothstep(0.,.037,age);
          pigment = mix(vec3(.739,.726,.68),vec3(.569,.64,.688),weather.x);
        }else if(kind<4.5){
          pos.x += 4.59*sin(time*.0421+phase);
          pos.y += .313*sin(phase+time*.14);
          alpha = (.038+.124*haze)*(.49+.43*sin(phase*4.212+time*.164));
          float spring=smoothstep(.45,.97,weather.w);
          float lift=.5+.5*sin(phase+time*.261);
          pos.y+=spring*(3.17*lift-.57);
          alpha=mix(alpha,.119*sin(3.14159265*lift),spring);
          pigment = mix(vec3(.905,.867,.763),vec3(.555,.692,.821),weather.x);
          pigment = mix(pigment,vec3(.934,.971,.994),weather.z);
        }else if(kind>8.5){
          float age=fract(seed+time*(kind>9.5?.523:1.246+.873*seed));
          float spread=sin(phase*11.813);
          pos.xz+=vec2(spread,.517+.338*cos(phase*4.131))*age;
          pigment=mix(vec3(.862,.907,.91),vec3(.486,.571,.627),weather.x);
          if(kind>9.5){
            pos.y+=age*height;
            width=.082+height*(.31+.714*age);
            height=width*.571;
            alpha=.083*sin(age*3.141592);
          }else{
            pos.y+=height*3.36*age*(1.-age);
            height=width*1.617;
            slant=spread*.72;
            alpha=.742*(1.-age);
          }
        }else if(kind==8.5){
          float age = mod(time-seed*BLADE_PERIOD,BLADE_PERIOD);
          float life = age/(.83+.29*height);
          float flow = (seed<0.?-.078:.152)+.094*sin(phase*13.72+height*4.27);
          vec2 across = vec2(-wheelAxis.y,wheelAxis.x);
          pos.xz += age*(wheelAxis*flow+across*height*.114);
          pos.xz += width*(wheelAxis*corner.x+across*corner.y*1.68)*(1.+life);
          pos.y = .005;
          alpha = .31*smoothstep(0.,.067,life)*(1.-smoothstep(.127,1.,life));
          pigment = vec3(.784,.818,.792);
        }else if(kind>7.5){
          float age = mod(time-seed*BLADE_PERIOD,BLADE_PERIOD);
          float spread = height;
          bool entering = seed<0.;
          float lift = entering?.43+.27*cos(phase*4.31+spread):.132+.073*sin(phase*4.31+spread);
          float flow = entering?-.09:.126+.046*cos(phase*2.2);
          vec2 drift = wheelAxis*flow + vec2(-wheelAxis.y,wheelAxis.x)*spread*.254;
          bool sprayMist = kind>8.1;
          float gravity = sprayMist?3.1:9.81;
          float impact = (lift+sqrt(lift*lift+2.*gravity*max(pos.y,0.)))/gravity;
          float life = clamp(age/impact,0.,1.);
          pos.xz += age*drift;
          pos.y += age*(lift-.5*gravity*age);
          alpha = smoothstep(0.,.062,life)*(1.-smoothstep(.32,1.,life));
          pigment = mix(vec3(.667,.752,.782),vec3(.838,.769,.625),.5+.47*spread);
          if(sprayMist){
            width *= .37+life*1.52;
            height = width*.83;
            alpha *= .105;
          }else{
            velocity = vec3(drift.x,lift-gravity*age,drift.y);
            width *= 1.-.45*life;
            alpha *= .35+.19*abs(spread);
          }
        }else{
          pos.y = mod(pos.y-time*height,11.);
          pos.x += breeze*(.926*sin(phase+time*.457)+.25*pos.y);
          pos.z += .42*sin(phase+time*.712);
          if(kind<6.5){
            float swirl=time*1.76-.79*pos.y;
            pos.x+=1.13*sin(swirl)+.32*cos(swirl+phase);
            pos.y+=.28*sin(swirl+phase);
          }
          height = width*(.34+.513*abs(sin(time*2.28+phase)));
          alpha = .618*smoothstep(.074,1.98,pos.y);
          slant = .66*sin(phase+time*1.61);
          pigment = kind>6.5?vec3(.916,.759,.702):mix(vec3(.613,.297,.148),vec3(.86,.625,.256),seed);
        }
        vec4 center = viewMatrix * vec4(pos,1.);
        float depth = -center.z;
        float nearFade=kind>=3.&&kind<3.5&&particle.z<.61?smoothstep(.18,.44,depth):smoothstep(.912,3.21,depth);
        if(kind>5.5&&kind<7.5){
          nearFade *= smoothstep(.52,.91,depth/max(focus,.01));
          float fit = clamp(.0105*depth/(projectionMatrix[1][1]*width),0.,1.);
          width *= fit;
          height *= fit;
          alpha *= fit;
        }
        alpha *= nearFade*(1.-smoothstep(1.42*focus,1.81*focus,depth));
        if(alpha<.0006 || pos.y<.0){gl_Position=vec4(2.,2.,2.,1.);return;}
        if(kind>7.5&&kind<8.1){
          vec3 travel = mat3(viewMatrix)*velocity;
          vec2 tangent = travel.xy+center.xy*travel.z/depth;
          vec2 axis = normalize(tangent+vec2(.00001));
          float pixel = 2.*depth/(resolution.y*projectionMatrix[1][1]);
          float breadth = max(width,pixel*.83);
          float trail = min(.011*length(tangent),pixel*15.);
          alpha *= width/breadth;
          center.xy += axis*corner.y*(breadth+trail)+vec2(-axis.y,axis.x)*corner.x*breadth;
        }else if(kind!=8.5){
          center.xy += vec2(corner.x*width + corner.y*slant*height,corner.y*height);
        }
        gl_Position = projectionMatrix * center;
      }`,
    fragmentShader:`
      uniform sampler2D detail;
      uniform float time;
      varying float kind,alpha,seed;
      varying vec2 coords;
      varying vec3 pigment;
      void main(){
        float radius = dot(coords,coords);
        float opacity = alpha*(1.-smoothstep(.052,1.,radius));
        if(kind>1.5 && kind<2.5){
          opacity *= .26+exp(-radius*13.)+(seed>.947?.67*max(0.,1.-abs(coords.x*coords.y)*23.):0.);
        }
        if(kind>2.5 && kind<4.5){
          vec2 field = vec2(coords.x*2.5,coords.y*1.68)+vec2(seed*41.,time*.12);
          float shape = texture(detail,field/256.).r;
          opacity *= .234+shape*1.165;
        }
        if(kind>8.5){
          opacity *= 1.-smoothstep(.76,1.,abs(coords.x)+abs(coords.y*.78));
        }else if(kind==8.5){
          float froth=texture(detail,(coords*6.7+seed*173.+time*vec2(2.1,-1.3))/256.).r;
          opacity*=smoothstep(.286,.842,froth);
        }else if(kind>7.5&&kind<8.1){
          float taper = .57+.36*coords.y;
          opacity = alpha*(1.-smoothstep(.18,1.,abs(coords.x)/taper))*smoothstep(-1.,.53,coords.y)*(1.-smoothstep(.6,1.,coords.y));
        }else if(kind>=6.&&kind<7.5){
          float edge = abs(coords.y+.184*(1.-coords.x*coords.x));
          opacity *= 1.-smoothstep(.62,1.,edge+.71*coords.x*coords.x);
        }
        gl_FragColor=sRGBTransferEOTF(vec4(pigment,opacity));
      }`,
  });
  const haze = new THREE.Mesh(geometry,material);
  haze.frustumCulled = false;
  haze.layers.set(3);
  haze.renderOrder = 10;
  scene.add(haze);
  return (time,progress,motion) => {
    rain();
    const pulse = (time+6.74)%29.7;
    uniforms.flare.value = (.46+.54*motion)*uniforms.weather.value.y*(.348*exp(-21*abs(pulse-11.8))+.245*exp(-7*abs(pulse-12.11)));
  };
}
