const lakeVertex = `
varying vec3 water;
void main(){
  water = (modelMatrix * vec4(position,1.)).xyz;
  gl_Position = projectionMatrix * viewMatrix * vec4(water,1.);
}`;

const lakeSurface = riverLight + rainField + `
uniform sampler2D reflection, pool;
uniform vec4 waves[6], eddies[8];
uniform float openingWave;
uniform vec4 wakes[12], candles[31];
uniform int wakeCount,candleCount,floatingLightMask;
varying vec3 water;

vec3 rainRing(vec2 bed,vec4 hit,float reach,float lifetime,float footprint){
  float age=hit.z/lifetime;
  if(age>=1.)return vec3(.0);
  vec2 offset=bed-hit.xy;
  float radius=length(offset);
  float front=radius-reach*sqrt(age);
  float width=.006+.008*age+.38*footprint;
  float packet=front/width;
  float life=hit.w*(1.-smoothstep(.25,1.,age))*smoothstep(.0,.047,age);
  float rim=life*(exp(-packet*packet)-.69*exp(-pow(abs(packet+1.68),2.)));
  float bead=exp(-radius*92.)*(1.-smoothstep(.0,.12,age));
  return vec3(offset/max(.004,radius)*rim,.24*max(.0,rim)+.59*bead);
}

vec2 waterSlope(vec2 bed){
  vec2 normalSlope=vec2(0.);
  vec2 axis=normalize(vec2(.263,1.));
  float frequency=6.13;
  float amplitude=.0088;
  float drift=layers(bed*.87-time*vec2(.063,.013));
  for(int octave=0;octave<7;octave++){
    float phase=dot(bed,axis)*frequency-time*sqrt(9.81*frequency)+drift*float(octave+2);
    float filterWidth=fwidth(phase);
    normalSlope+=axis*amplitude*cos(phase)*(1.-smoothstep(.61,3.84,filterWidth));
    axis=normalize(vec2(.748*axis.x-.667*axis.y,.667*axis.x+.748*axis.y));
    amplitude*=.886;
    frequency*=1.736;
  }
  return normalSlope*(.581+.614*drift);
}

void main(){
  vec2 screen = gl_FragCoord.xy/resolution;
  vec2 bed = water.xz;
  vec3 eye = water-cameraPosition;
  vec3 ray = normalize(eye);
  vec2 wind = vec2(.261,-.183)*time;
  float breadth = rough(bed*1.372+.56*wind);
  vec2 ripples = bed*vec2(3.477,10.226)+.83*breadth;
  float longWave = grain(ripples*.727+wind);
  float chop = grain(ripples*1.467-wind*1.49);
  float crest = grain(ripples*3.16+wind.yx*2.762+.87*chop);
  float breezeWave = grain(ripples.yx*1.763+vec2(1.,1.9)*wind);
  float wash = .437*longWave+.277*chop+.195*crest+.091*breadth-.5;
  float taper = 1.-smoothstep(36.,91.,length(eye));
  float close=1.-smoothstep(7.,32.,length(eye));
  vec2 weave=bed*vec2(12.41,41.17)+vec2(1.76*chop,1.63*breadth+1.74*crest);
  float broken=grain(weave+2.13*wind)*.69+.31*grain(weave*2.31-3.293*wind);
  float wavelet=.53*(broken-.5)+.33*(crest-.5)+.14*(chop-.5);
  vec2 slope=waterSlope(bed);
  vec2 warp=vec2((breezeWave-.5)*.32,.937*wash+wavelet*(.356+.43*close))*(.007+.01*taper)*(.7+.23*breeze);
  warp+=vec2(slope.x*.317,slope.y*1.827)*(.46+.49*taper)*(.73+.31*breeze);
  float chill=smoothstep(.24,.97,weather.z);
  warp*=1.-.64*chill;
  slope*=1.-.58*chill;
  float energy = .0;
  if(openingWave>=.0&&openingWave<3.6){
    vec2 offset=bed-vec2(2.49,6.69);
    float radius=length(offset);
    float front=radius-.736*sqrt(openingWave);
    float ripple=sin(58.*front)*exp(-64.*front*front)*smoothstep(.0,.09,openingWave)*(1.-smoothstep(.31,3.6,openingWave));
    warp+=.033*offset/max(radius,.001)*ripple;
    energy+=.13*abs(ripple);
  }
  float foam = .0;
  float footprint=max(length(dFdx(bed)),length(dFdy(bed)));
  if(weather.y>.002 && footprint<.105){
    vec2 local=bed-vec2(lodge,0.);
    vec3 rain=vec3(0.);
    for(int layer=0;layer<2;layer++){
      float scale=rainDensity(float(layer));
      vec4 hit=rainEvent(floor(local*scale),float(layer),0.);
      if(hit.z<.49&&shelterHeight(hit.xy)<.009){
        rain+=rainRing(bed,hit,.217/scale,.49,footprint);
      }
    }
    if(abs(bed.y-gutter.w)<.379&&gutter.z>0.){
      int nearest=int(floor((local.x-gutter.x-.029)*gutter.y+.5));
      for(int slot=nearest-1;slot<=nearest+1;slot++){
        if(slot<0||slot>=int(gutter.z))continue;
        rain+=1.38*rainRing(bed,drainEvent(slot,0.),.206,.743,footprint);
      }
    }
    rain*=weather.y*(1.-smoothstep(.018,.105,footprint));
    warp+=rain.xy*vec2(.007,.019);
    slope+=rain.xy*.081;
    energy+=rain.z;
  }
  for(int index=0;index<6;index++){
    float age = time-waves[index].z;
    if(age>.0 && age<5.1 && waves[index].w>.0){
      vec2 offset = bed-waves[index].xy;
      float radius = length(offset);
      float ring = radius-1.317*sqrt(age)+.041*(chop-.5);
      float force = waves[index].w*smoothstep(.0,.171,age)*(1.-smoothstep(.573,4.93,age));
      float amplitude = cos(27.*ring)*exp(-13.7*ring*ring)*force;
      warp += .043*amplitude*offset/max(.01,radius);
      energy += .47*max(.0,amplitude);
    }
  }
  for(int index=0;index<8;index++){
    if(eddies[index].w<=.001)continue;
    vec2 away = bed-eddies[index].xy;
    float radius = length(away);
    if(eddies[index].w>1.){
      float washout=length(away*vec2(.73,1.))+.28*(breadth-.5);
      float froth=layers(away*12.17+.71*wind-1.139*normalize(away+vec2(.0001))*sin(time*2.11));
      float pool=(1.-smoothstep(.096,1.241,washout))*(.271+.947*froth);
      float bubbles=grain(bed*78.7+wash*6.83+wind*3.27);
      foam=max(foam,smoothstep(.293,.94,pool+.12*crest)*(.51+.41*bubbles));
      warp+=.017*pool*vec2(chop-.5,breezeWave-.5);
    }
    float taper = (1.-smoothstep(.173,1.16,radius))*smoothstep(.041,.148,radius);
    float wave = taper*cos(radius*24.-time*3.64+eddies[index].z)*eddies[index].w;
    warp += away/max(.017,radius)*wave*.012;
    energy += .192*abs(wave);
  }
  float meniscus=.0;
  for(int index=0;index<wakeCount;index++){
    vec4 body=wakes[index];
    vec2 slip=(bed-body.xy)/max(.07,body.w);
    if(dot(slip,slip)>2.34)continue;
    vec2 stern=vec2(cos(body.z),-sin(body.z));
    vec2 local=vec2(dot(slip,stern),dot(slip,vec2(-stern.y,stern.x)));
    float radius=length(local*vec2(.537,1.))+.032*wash+.018*wavelet;
    float track=abs(local.y)-(.143+.364*local.x)+.017*(chop-.5);
    float bow=cos(79.*radius-time*4.68)*exp(-7.93*abs(radius-.235))*smoothstep(.127,.192,radius);
    float keel=cos(72.*track-time*2.16)*exp(-13.1*abs(track))*smoothstep(.038,.294,local.x)*(1.-smoothstep(.4,1.346,local.x));
    float pulse=bow+.684*keel;
    float fade=smoothstep(.06,.517,body.w);
    warp+=.014*fade*pulse*slip/max(.087,length(slip));
    energy+=fade*(.271*max(.0,pulse)+.514*exp(-136.*abs(radius-.171)));
    meniscus+=fade*.47*exp(-41.*abs(radius-.162));
  }
  float candleLight=.0;
  vec2 sight=normalize(ray.xz+vec2(.00001));
  float stretch=.216*length(ray.xz)/max(.137,-ray.y);
  float grazing=1.-smoothstep(.16,.85,-ray.y);
  for(int index=0;index<candleCount;index++){
    vec4 candle=candles[index];
    vec2 delta=(candle.xy-bed)/candle.z;
    if(dot(delta,delta)>5.21)continue;
    float dist=length(delta);
    float eddy=cos(dist*51.-time*2.87)*exp(-6.47*abs(dist-.236))*candle.w;
    warp+=.0069*eddy*delta/max(dist,.08);
    energy+=.147*max(.0,eddy);
    float along=dot(sight,delta);
    float side=abs(dot(vec2(-sight.y,sight.x),delta)+.169*wavelet);
    float offset=abs(along-stretch)*mix(3.8,1.,grazing);
    float shimmer=smoothstep(-.03,.196,wavelet+.053*eddy);
    float band=exp(-side*9.8-offset*2.84)*(.13+.41*shimmer);
    float thread=exp(-side*22.7-offset*1.32)*shimmer;
    float fade=1.-smoothstep(1.42,2.28,dist);
    candleLight+=candle.w*fade*(.146*exp(-dist*3.21)+grazing*smoothstep(.014,.188,along)*(band+1.12*thread));
  }
  float moonlight=weather.x*(1.-weather.y)*(1.-weather.z);
  vec2 capillary=vec2(.104*(breezeWave-.5)+.039*(broken-.5),.13*wavelet+.045*(chop-.5));
  vec2 gradient=slope+vec2(.018*(chop-.5),.39*warp.y)+capillary*moonlight;
  vec3 waveNormal=normalize(vec3(gradient.x,1.,gradient.y));
  vec3 path=reflect(ray,waveNormal);
  warp.x *= resolution.y/resolution.x;
  float lit = shadowAt(water+vec3(warp.x,.0,warp.y),.00039);
  float facing = max(.0,dot(path,sun));
  vec3 deep=mix(vec3(.087,.205,.205),vec3(.071,.139,.163),twilight);
  deep=mix(deep,vec3(.066,.219,.196),weather.w);
  deep=mix(deep,vec3(.037,.069,.087)+.083*flare,weather.x);
  deep=mix(deep,mix(vec3(.157,.224,.247),vec3(.071,.121,.183),twilight),weather.z);
  float dapple = layers(bed*.193+vec2(63.8,.026*time));
  float poolLight = smoothstep(.348,.738,dapple+.047*breadth);
  deep+=vec3(.041,.039,.017)*(poolLight-.442)*(1.-weather.x);
  deep=toLinear(deep)*(.39+.61*lit);
  vec4 bedSample = texture(pool,clamp(screen+.189*warp,.001,.999));
  float transmission=mix(.44,.94,smoothstep(.01,.58,-ray.y));
  vec3 shallows=deep*(1.-transmission*bedSample.a)+transmission*bedSample.rgb;
  vec2 proj = clamp(vec2(screen.x,1.-screen.y)+warp,.001,.999);
  vec4 image = texture(reflection,proj);
  vec4 reflectionColor = image*.73+.135*(texture(reflection,proj+vec2(.00039,.00094))+texture(reflection,proj-vec2(.00039,.00094)));
  float lamplitBank=max(bankLighting.x,bankLighting.y);
  if(lamplitBank>.0){
    vec2 spread=vec2(.32*warp.x,(.013+.021*weather.y)*(.65+broken)+.36*abs(warp.y));
    vec4 rippled=.5*(texture(reflection,proj+spread)+texture(reflection,proj-spread));
    reflectionColor=mix(reflectionColor,rippled,lamplitBank*(.18+.29*chop));
  }
  float fresnel=.022+.978*pow(1.-clamp(-dot(ray,waveNormal),.0,1.),5.);
  float visibility=.107+.722*fresnel;
  vec3 reflected=reflectionColor.rgb+(1.-reflectionColor.a)*toLinear(skyMist(facing));
  reflected*=1.+lamplitBank*wavelet*(.48+.65*weather.y);
  vec3 color=mix(shallows,reflected*vec3(.832,.941,.973),visibility);
  color=mix(color,vec3(.086,.136,.183),chill*(.164+.27*bedSample.a));
  float glint = smoothstep(.706,.891,.397*chop+.274*longWave+.329*crest);
  float flash = smoothstep(.761,.918,.59*chop+.41*crest)*smoothstep(.474,.842,breadth);
  float dust = grain(bed*vec2(12.9,26.)+.39*wind+2.9*wash);
  float fleck = smoothstep(.771,.899,.497*dust+.238*longWave+.265*chop);
  vec3 glimmer = mix(vec3(1.,.932,.714),vec3(1.,.491,.162),twilight);
  glimmer = mix(glimmer,vec3(.469,.681,.932),weather.x);
  color+=glimmer*lit*(.024+.31*pow(facing,141.))*(.361*glint+flash+fleck*.716)*(1.-.87*weather.y)*(1.-.86*weather.x)*(1.-.71*chill);
  color*=1.-min(.57,meniscus);
  color*=1.+wavelet*(.109+.29*close)*(.69+.31*lit);
  color+=vec3(.113,.146,.157)*energy*(1.-.74*weather.x);
  color+=vec3(.906,.286,.047)*candleLight*lanterns;
  vec2 sunAxis=sun.xz/max(.001,length(sun.xz));
  float pathToSun=dot(path.xz/max(.01,length(path.xz)),sunAxis);
  float sunLine=exp(-137.*(1.-min(1.,pathToSun))-.62*abs(path.y-sun.y));
  float sunStreak=smoothstep(.084,.386,.347*wash+.84*wavelet+.1*(chop-.5));
  float sunDistance=length(path-sun);
  float flashBand=exp(-490.*sunDistance*sunDistance);
  float terrace=dot(ray.xz,sunAxis);
  float facetSlope=abs(dot(gradient,sunAxis))+.045*wavelet;
  float facetWidth=max(.004,fwidth(facetSlope));
  float facetGlint=smoothstep(.027-facetWidth*.5,.031+facetWidth*.5,facetSlope);
  float glitter=exp(-74.*(1.-min(1.,terrace)))*facetGlint*smoothstep(.35,.62,broken);
  float sunPath=.71*sunLine*sunStreak+1.62*flashBand+2.14*glitter;
  if(bankLighting.x>.0){
    vec2 offset=vec2(dot(path.xz,vec2(-sunAxis.y,sunAxis.x))/.019,(path.y-sun.y)/.054);
    float lobe=dot(offset,offset);
    float flecks=smoothstep(.41,.78,.56*broken+.28*crest+.16*dust);
    float slivers=exp(-lobe)*(.09+1.26*flecks*flecks)+.14*exp(-.21*lobe)*flecks;
    sunPath=mix(sunPath,slivers*smoothstep(.8,.98,pathToSun)*(.38+.74*fresnel),bankLighting.x);
  }
  color+=glimmer*(1.-weather.z)*(1.-weather.y)*(1.-weather.x)*lit*sunPath;
  if(moonlight>.001){
    float depression=max(.0,-ray.y);
    float transverse=dot(path.xz,vec2(-sunAxis.y,sunAxis.x));
    float width=.0058+.052*depression;
    vec2 offset=vec2(transverse/width,(path.y-sun.y)/.048);
    float lobe=dot(offset,offset);
    float facet=smoothstep(.298,.669,.46*broken+.29*crest+.25*dust);
    float slivers=exp(-.93*lobe)*(.079+2.63*facet*facet);
    float scatter=exp(-.156*lobe)*(.039+.143*facet);
    float arch=smoothstep(.73,.972,pathToSun)*smoothstep(.006,.061,depression);
    color+=vec3(.694,.889,1.)*moonlight*lit*arch*(1.52*slivers+scatter)*(.357+.94*fresnel);
  }
  color = mix(color,toLinear(mix(vec3(.846,.912,.913),vec3(.437,.527,.568),weather.x)),foam);
  if(lamplitBank<1.){
    for(int index=0;index<8;index++){
      if(lights[index].w<=.001||(floatingLightMask & (1<<index))!=0)continue;
      vec3 toward = lights[index].xyz-water;
      float alignment = max(.0,dot(normalize(toward),path));
      float local = pow(alignment,127.)*(.297+1.216*sunStreak)+.093*exp(-length(toward.xz)*1.547);
      color+=vec3(1.18,.394,.068)*practical()*lights[index].w*local*(.237+chop)*(.526+.68*weather.x)*(1.-lamplitBank);
    }
  }
  float range=max(.0,length(eye)-focus);
  float glaze=(1.-exp(-range*(.021+.021*haze)))*(.71+.23*breadth);
  float horizon=pow(max(.0,dot(ray,sun)),5.);
  vec3 mist=skyMist(horizon)+vec3(.166,.094,.034)*exp(-length(ray-sun)*5.)*(1.-weather.x);
  color=mix(color,toLinear(mist),mix(glaze,1.,smoothstep(93.,271.,range)));
  gl_FragColor = vec4(color,1.);
}`;

const screenLight = `
uniform sampler2D image,depths;
uniform vec2 resolution;
uniform vec2 filmPlane;
uniform float focus,haze,twilight;
uniform vec4 weather,grade;
varying vec2 screen;
float depthAt(vec2 location){
  float value = texture(depths,location).r;
  return .18/max(.00018,1.-value*(1.-.18/1000.));
}
`;

const scatterSurface = screenLight + `
uniform mat4 lightView;
uniform sampler2D shadeMap;
uniform vec3 lightDir;
uniform vec2 bankLighting;
vec3 extractLight(vec2 offset){
  vec3 color=texture(image,screen+offset/resolution).rgb;
  float peak=max(max(color.r,color.g),color.b);
  float threshold=mix(.68,.34,weather.x)+.38*weather.z;
  float knee=clamp(peak/threshold-.5,0.,1.);
  float excess=max(peak-threshold,.5*threshold*knee*knee);
  return color*min(1.,excess/max(peak,.0001));
}
float sunlightInAir(){
  vec3 direction=transpose(mat3(viewMatrix))*vec3((screen-.5)*filmPlane,-1.);
  float forward=max(.0,dot(normalize(direction),lightDir));
  float phase=pow(forward,12.)*(1.-weather.x)*(1.-weather.z);
  if(phase<.002)return .0;
  float start=max(.0,focus-10.);
  float span=min(depthAt(screen),focus+7.)-start;
  if(span<=.0)return .0;
  vec3 first=(lightView*vec4(cameraPosition+direction*start,1.)).xyz*.5+.5;
  vec3 stepLight=(lightView*vec4(direction,0.)).xyz*(.5*span/20.);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 location=first+jitter*stepLight;
  float energy=.0;
  for(int index=0;index<20;index++){
    float limit=max(abs(location.x-.5),abs(location.y-.5));
    float sampleDepth=textureLod(shadeMap,location.xy,0.).r;
    energy+=(1.-smoothstep(.39,.499,limit))*smoothstep(-.001,.001,sampleDepth-location.z);
    location+=stepLight;
  }
  return phase*(.64+.91*haze)*energy*span/340.*(1.-.77*bankLighting.x);
}
void main(){
  vec3 light=extractLight(vec2(-1.,-1.))+extractLight(vec2(1.,-1.))
            +extractLight(vec2(-1.,1.))+extractLight(vec2(1.,1.));
  gl_FragColor=vec4(light*.25,sunlightInAir());
}`;

const finishSurface = screenLight + `
uniform sampler2D foreground,outgoing,glowMap;
uniform float dissolve,exposure;
uniform float iris,focalPlane;
uniform float lanterns,framing;
uniform vec4 glows[8];
vec3 viewPoint(vec2 location,float distanceToEye){
  return vec3((location-.5)*filmPlane,-1.)*distanceToEye;
}
vec4 diffusion(float level){
  vec2 scale=4.*exp2(level)/resolution;
  vec2 offset=vec2(.64,.31)*scale;
  vec2 across=vec2(-.31,.64)*scale;
  return .25*(textureLod(glowMap,screen-offset,level)+textureLod(glowMap,screen+offset,level)
             +textureLod(glowMap,screen-across,level)+textureLod(glowMap,screen+across,level));
}
vec3 colorGrade(vec3 light){
  float value=max(.0,luminance(light));
  float shadow=1.-smoothstep(.012,.187,value);
  float sunlit=smoothstep(.046,.47,value)*(1.-smoothstep(1.,3.7,value));
  float density=pow(min(5.,(value+.012)/.147),grade.y-1.);
  vec3 balance=vec3(1.)+vec3(-.203,.034,.144)*shadow*(1.-.53*weather.x)
                       +vec3(.121,.018,-.157)*grade.w*sunlit;
  float pigment=(max(max(light.r,light.g),light.b)-min(min(light.r,light.g),light.b))/(.036+value);
  float chroma=mix(grade.z,.96,smoothstep(.68,1.94,pigment));
  vec3 tone=max(vec3(.0),mix(vec3(value),light,chroma))*balance;
  return tone*exp2(grade.x)*density;
}
vec3 filmic(vec3 radiance){
  vec3 light=max(vec3(0.),radiance);
  return light*(2.16*light+1.02)/(light*(2.16*light+1.23)+1.);
}
#ifdef OUTPUT_PQ
vec4 encodePQ(vec3 light,float dither){
  const mat3 rec709To2020=mat3(.627404,.069097,.016391,.329283,.919540,.088013,.043313,.011363,.895596);
  vec3 wide=max(vec3(.0),rec709To2020*light);
  vec3 nits=1000.*wide/(wide+797./203.)*pow(exposure,2.2);
  vec3 power=pow(nits/10000.,vec3(2610./16384.));
  vec3 pq=pow((3424./4096.+2413./128.*power)/(1.+2392./128.*power),vec3(2523./32.));
  uvec3 code=uvec3(floor(pq*1023.+dither));
  uint packedRGB=code.r|(code.g<<10u)|(code.b<<20u);
  uvec4 bytes=uvec4(packedRGB,packedRGB>>8u,packedRGB>>16u,packedRGB>>24u);
  return vec4(bytes&uvec4(255u))/255.;
}
#endif
void main(){
  vec2 pixel = 1./resolution;
  vec2 center = screen-.5;
  vec4 source = texture(image,screen);
  vec3 original = source.rgb;
  if(source.a<.999){
    vec3 left = texture(image,screen-vec2(pixel.x,.0)).rgb;
    vec3 right = texture(image,screen+vec2(pixel.x,.0)).rgb;
    vec3 above = texture(image,screen+vec2(.0,pixel.y)).rgb;
    vec3 below = texture(image,screen-vec2(.0,pixel.y)).rgb;
    vec3 high = max(max(left,right),max(above,below));
    vec3 low = min(min(left,right),min(above,below));
    original = mix(original,clamp(original,low-.077,high+.091),.616);
  }
  float depth = depthAt(screen);
  float blur=min(.028,iris*abs(1.-focalPlane/depth));
  float farBlur=smoothstep(.001,.009,blur);
  vec3 total=original;
  float weight=1.;
  vec3 eyePoint=viewPoint(screen,depth);
  vec3 normalDir=normalize(cross(dFdx(eyePoint),dFdy(eyePoint)));
  float footprint=clamp(depth*filmPlane.y*.056,.012,.412);
  vec4 border = vec4(.0);
  float contact = .0;
  vec2 aspect = vec2(resolution.y/resolution.x,1.);
  float film = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  if(blur*resolution.y>.46){
    int samples=blur*resolution.y>5.?36:13;
    for(int index=0;index<36;index++){
      if(index>=samples)break;
      float radius=sqrt((float(index)+.46)/float(samples));
      float angle=float(index)*2.399963+film*.63;
      vec2 neighbor=screen+vec2(cos(angle),sin(angle))*aspect*blur*radius;
      float sampled=depthAt(neighbor);
      float gate=depth>focalPlane?smoothstep(-.001,.008,(sampled-focalPlane)/focalPlane):1.;
      total+=texture(image,neighbor).rgb*gate;
      weight+=gate;
    }
  }
  for(int index=0;index<16;index++){
    float fraction = (float(index)+.43)/16.;
    float angle = float(index)*2.399963;
    vec2 axis = vec2(cos(angle),sin(angle))*aspect;
    if(framing>.001&&screen.y<.394)border += texture(foreground,screen+axis*.0108*sqrt(fraction));
    if(farBlur<1.&&depth<min(48.,focus+5.)){
      vec2 neighbor=screen+axis*min(.041,footprint/(depth*filmPlane.y))*(.039+.961*fraction*fraction);
      vec3 offset=viewPoint(neighbor,depthAt(neighbor))-eyePoint;
      float span=max(.00001,length(offset));
      float elevation=max(.0,dot(normalDir,offset)/span-.092);
      contact+=elevation*(1.-smoothstep(.02,1.,span/footprint));
    }
  }
  vec3 color=total/weight;
  color*=exp(-.104*contact*(1.-farBlur)*(1.-smoothstep(1.,5.,depth-focus)));
  float spread=max(.0,log2(resolution.y/540.));
  vec4 fine=diffusion(spread);
  vec3 halo=.084*fine.rgb+.093*diffusion(spread+1.94).rgb+.12*diffusion(spread+3.78).rgb;
  color+=halo*(1.+.34*weather.x-.57*weather.z);
  color+=vec3(.339,.197,.076)*fine.a;
  for(int lamp=0;lamp<8;lamp++){
    if(glows[lamp].w<=.001)continue;
    vec2 delta = (screen-glows[lamp].xy)/aspect;
    float bulb = length(delta)*glows[lamp].z;
    float visible = smoothstep(-.619,-.117,depth-glows[lamp].z);
    float strength=clamp(.019+twilight*1.14+weather.x+.44*weather.z,0.,1.);
    color+=vec3(1.,.369,.073)*visible*glows[lamp].w*lanterns*strength*(.078*exp(-bulb*6.71)+.017*exp(-bulb*1.86));
  }
  border *= framing*.0625;
  color = color*(1.-border.a)+border.rgb;
  color*=1.094-.61*dot(center,center);
  color=colorGrade(color);
  if(dissolve<.0){
    gl_FragColor=vec4(color,1.);
    return;
  }
  if(dissolve>.0){
    vec3 last=texture(outgoing,screen).rgb;
    float difference=luminance(last-color);
    float luma=difference/(.71+abs(difference));
    float amount=clamp(dissolve+(.41*luma+.096*center.y)*dissolve*(1.-dissolve),.0,1.);
    color=mix(color,last,amount);
  }
  #ifdef OUTPUT_PQ
    gl_FragColor=encodePQ(color,film);
  #else
    vec3 display=sRGBTransferOETF(vec4(filmic(color),1.)).rgb;
    gl_FragColor = vec4((display+(film-.5)/255.)*exposure,1.);
  #endif
}`;
