const rainAxis=point(-.119,1,.036);
const drainCapacity=48;
function drainPhase(slot,time){
  let hash=(Math.imul(slot,1597334677)^Math.imul(62,3812015801))>>>0;
  hash=Math.imul(hash^(hash>>>16),2246822519)>>>0;
  const seed=((hash^(hash>>>13))>>>0)/4294967296;
  const period=.83+.72*seed;
  const cycle=time/period+seed*7.72;
  return {delay:(Math.ceil(cycle)-cycle)*period};
}
const rainField=`
uniform mat4 rainView;
uniform sampler2D shelterMap;
uniform float lodge;
uniform vec3 drains[${drainCapacity}];
uniform vec4 gutter;
const vec3 rainAxis=vec3(${rainAxis.toArray().map(value=>value.toFixed(4)).join(',')});

float shelterHeight(vec2 foot){
  vec3 projected=(rainView*vec4(foot.x,.0,foot.y,1.)).xyz;
  vec2 sampleAt=projected.xy*.5+.5;
  if(any(greaterThan(abs(projected.xy),vec2(.999))))return 0.;
  float top=textureLod(shelterMap,sampleAt,0.).r*2.-1.;
  return max(.0,(top-projected.z)/(rainView*vec4(rainAxis,.0)).z);
}
float rainDensity(float layer){return 1.69+layer*.64;}
float rainHash(vec2 cell){
  uvec2 bits=uvec2(ivec2(cell));
  uint hash=bits.x*1597334677u^bits.y*3812015801u;
  hash=(hash^(hash>>16u))*2246822519u;
  return float(hash^(hash>>13u))*(1./4294967296.);
}
vec4 rainEvent(vec2 cell,float layer,float next){
  vec2 key=cell+vec2(153.,341.)*layer;
  float seed=rainHash(key);
  float period=1.19+.35*seed-.21*layer;
  float clock=time/period+seed*23.691;
  vec2 stamp=key+vec2(37.,-53.)*(floor(clock)+next);
  vec2 offset=vec2(rainHash(stamp+9.),rainHash(stamp-8.));
  vec2 hit=(cell+.255+.49*offset)/rainDensity(layer);
  hit.x+=lodge;
  return vec4(hit,(fract(clock)-next)*period,.31+.69*rainHash(stamp+61.));
}
vec4 drainEvent(int slot,float next){
  float seed=rainHash(vec2(float(slot),62.));
  float clock=time/(.83+.72*seed)+seed*7.72;
  float size=rainHash(vec2(float(slot),floor(clock)+next));
  vec2 drift=vec2(.017+.024*size,.056+.083*size);
  return vec4(drains[slot].xz+vec2(lodge,0.)+drift,(fract(clock)-next)*(.83+.72*seed),.53+.47*size);
}`;

function rainCurtain(view,districts){
  const {scene,uniforms}=view;
  const home=districts.find(site=>site.drains?.length);
  const spouts=home?.drains??[];
  if(spouts.length>drainCapacity)throw Error('Roof exceeds rain outlet capacity');
  if(spouts.length>1){
    spouts.forEach((tip,index)=>uniforms.drains.value[index].copy(tip));
    uniforms.gutter.value.set(spouts[0].x,1/(spouts[1].x-spouts[0].x),spouts.length,spouts[0].z);
  }
  const cells=[],corners=[],indices=[];
  function drop(column,row,layer,kind){
    const start=cells.length/3;
    for(const [side,tip] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      cells.push(column,row,layer);
      corners.push(side,tip,kind);
    }
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  for(let layer=0;layer<2;layer++){
    const radius=layer===0?40:51;
    for(let row=-radius;row<=radius;row++)for(let column=-radius;column<=radius;column++){
      drop(column,row,layer,0);
      if(layer===0)drop(column,row,layer,1);
    }
  }
  for(let slot=0;slot<spouts.length;slot++){
    for(let kind=0;kind<=4;kind++)drop(slot,0,2,kind);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(cells),3));
  geometry.setAttribute('corner',new THREE.BufferAttribute(new Float32Array(corners),3));
  geometry.setIndex(indices);
  const material=new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,
    vertexShader:`
      uniform float time,siteX,lanterns,focus,focalPlane,iris;
      uniform vec2 resolution;
      uniform vec4 weather,lights[8];
      attribute vec3 corner;
      varying vec2 coords;
      varying vec4 tint;
      ${rainField}
      void main(){
        gl_Position=vec4(2.,2.,2.,1.);
        coords=corner.xy;
        bool drain=position.z>1.5;
        bool spray=corner.z>.5;
        float next=spray?0.:1.;
        vec4 eventData;
        vec3 axis=rainAxis;
        float lengthHalf,width,opacity;
        vec3 pos;
        if(drain){
          int slot=int(position.x);
          eventData=drainEvent(slot,next);
          vec3 lip=drains[slot]+vec3(lodge,0.,0.);
          float flight=sqrt(lip.y/4.905);
          float elapsed=flight+eventData.z;
          if(!spray&&elapsed<-.085)return;
          float part=clamp(elapsed/flight,0.,1.);
          pos=mix(lip,vec3(eventData.x,0.,eventData.y),part*part);
          axis=(lip-vec3(eventData.x,0.,eventData.y))/lip.y;
          width=.0067*eventData.w;
          lengthHalf=.008+.062*part;
          opacity=.58*smoothstep(-.085,.0,elapsed);
        }else{
          vec2 cell=position.xy+floor(vec2(siteX-lodge,5.)*rainDensity(position.z));
          eventData=rainEvent(cell,position.z,next);
          if(spray&&eventData.z>.145)return;
          float speed=8.7+eventData.w*3.4;
          float elevation=-eventData.z*speed;
          pos=vec3(eventData.x,0.,eventData.y)+axis*elevation;
          float barrier=shelterHeight(eventData.xy);
          if(spray&&barrier>.009)return;
          if(!spray&&elevation<=barrier)return;
          float gust=sin(.91*time+.61*pos.z+.21*pos.x);
          float bend=(.013+.014*gust)*smoothstep(.08,2.9,elevation);
          pos.x+=bend*elevation;
          axis.x+=bend;
          width=.0026+.0023*eventData.w;
          lengthHalf=min(elevation-barrier,speed*(.005+.008*eventData.w));
          opacity=.354*eventData.w;
        }
        if(spray){
          float span=drain?.102+.094*eventData.w:.078+.066*eventData.w;
          float age=eventData.z/span;
          if(age>=1.)return;
          float direction=2.4*corner.z+eventData.w*27.;
          vec2 away=vec2(cos(direction),sin(direction));
          pos=vec3(eventData.x,.002,eventData.y);
          pos.xz+=away*age*span*(.392+.351*eventData.w);
          pos.y+=4.905*span*span*age*(1.-age);
          width=drain?.006:.0046;
          lengthHalf=width*(1.2+abs(1.-2.*age));
          axis=vec3(away.x,1.64-3.28*age,away.y);
          opacity=(drain?.56:.35)*eventData.w*(1.-age*age);
        }
        vec4 center=viewMatrix*vec4(pos,1.);
        float distanceToEye=-center.z;
        if(distanceToEye<.38||distanceToEye>focus+19.)return;
        float pixel=2.*distanceToEye/(resolution.y*projectionMatrix[1][1]);
        float blur=min(.012,iris*abs(1.-focalPlane/distanceToEye))*resolution.y;
        float breadth=max(width,pixel*(.97+blur*.24));
        opacity*=min(1.,width/breadth)*smoothstep(.38,2.7,distanceToEye);
        opacity*=1.-smoothstep(focus+3.,focus+19.,distanceToEye);
        float flash=0.;
        for(int index=0;index<8;index++){
          vec3 delta=pos-lights[index].xyz;
          flash+=lights[index].w/(.54+dot(delta,delta)*1.18);
        }
        flash*=lanterns;
        vec3 light=mix(vec3(.56,.714,.824),vec3(1.,.714,.39),min(1.,flash*1.26));
        tint=vec4(light,min(.76,weather.y*opacity*(.95+1.21*flash)));
        vec3 projected=mat3(viewMatrix)*axis;
        vec2 slope=projected.xy+center.xy*projected.z/distanceToEye;
        vec2 normal=normalize(vec2(-slope.y,slope.x)+vec2(.0001));
        center.xy+=normal*corner.x*breadth+slope*corner.y*min(lengthHalf,pixel*23.);
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader:`
      varying vec2 coords;
      varying vec4 tint;
      void main(){
        float edge=1.-smoothstep(.08,1.,abs(coords.x));
        float tail=.28+.72*smoothstep(-1.,.53,-coords.y);
        float tip=1.-smoothstep(.64,1.,abs(coords.y));
        gl_FragColor=sRGBTransferEOTF(vec4(tint.rgb,tint.a*edge*tail*tip));
      }`,
  });
  const curtain=new THREE.Mesh(geometry,material);
  curtain.frustumCulled=false;
  curtain.layers.set(3);
  curtain.renderOrder=11;
  scene.add(curtain);
  return ()=>{
    curtain.visible=uniforms.weather.value.y>.002;
    uniforms.lodge.value=home?.root.position.x??0;
  };
}
