const riverLight = `
uniform sampler2D detail;
uniform vec3 sun;
uniform vec3 lightDir;
uniform float time;
uniform float twilight;
uniform float villageDusk;
uniform vec2 bankLighting;
uniform float lanterns;
uniform float inMirror;
uniform vec4 lights[8];
uniform vec4 weather;
uniform float haze;
uniform float flare;
uniform float breeze;
uniform float focusSun;
uniform float arrival;
uniform float focus;
uniform float siteX;
uniform mat4 lightView;
uniform sampler2D shadeMap;
uniform vec2 resolution;

float grain(vec2 position){ return texture(detail, (position + .5) / 256.).r; }
float rough(vec2 position){
  vec2 cell = floor(position);
  vec2 sub = fract(position);
  return grain(cell + sub * sub * (3. - 2. * sub));
}
float layers(vec2 position){
  mat2 turn = mat2(1.61, 1.32, -1.32, 1.61);
  float field = rough(position) * .52;
  position = turn * position + vec2(3.1, 14.7);
  field += rough(position) * .26;
  position = turn * position + vec2(12., 8.4);
  field += rough(position) * .13;
  position = turn * position + vec2(24.8, 8.4);
  field += rough(position) * .065 + rough(turn * position) * .0325;
  return field;
}
float shadowAt(vec3 world, float bias){
  vec3 projection = (lightView * vec4(world, 1.)).xyz * .5 + .5;
  if(any(greaterThan(abs(projection - .5), vec3(.499)))) return 1.;
  float sum = 0.;
  for(int row = -1; row <= 1; row++){
    for(int column = -1; column <= 1; column++){
      float depth = textureLod(shadeMap, projection.xy + vec2(column, row) / 2048.,0.).r;
      float scale=mix(.116,1.,smoothstep(1.,6.,focus));
      sum += smoothstep(-.00019*scale, .00009*scale, depth - projection.z + bias*scale);
    }
  }
  float border = max(abs(projection.x-.5),abs(projection.y-.5));
  return mix(sum/9.,1.,smoothstep(.431,.498,border));
}
vec3 lowSky(float facing){
  vec3 sunset = mix(mix(vec3(.596,.734,.802), vec3(1.164,.828,.497), facing),
             mix(vec3(.294,.398,.567), vec3(1.08,.497,.29), facing), twilight);
  vec3 morning = mix(vec3(.592,.801,.859),vec3(.97,.935,.726),facing);
  vec3 night = mix(vec3(.131,.219,.36),vec3(.31,.477,.664),facing);
  vec3 color = mix(sunset,morning,weather.w);
  color = mix(color,night,weather.x);
  color = mix(color,vec3(.186,.301,.354)+flare*.16,weather.y);
  vec3 winter=mix(vec3(.786,.827,.85)+facing*vec3(.138,.086,.043),vec3(.325,.411,.561)+facing*vec3(.314,.112,.042),twilight);
  return mix(color,winter,weather.z);
}
vec3 skyMist(float alignment){
  vec3 sky = lowSky(alignment);
  return mix(sky * vec3(.86,.93,1.),vec3(.532,.706,.721),weather.w*.74);
}
float practical(){return clamp(.019+twilight*1.14+weather.x+.44*weather.z,0.,1.)*lanterns;}
vec3 toLinear(vec3 color){return sRGBTransferEOTF(vec4(max(color,vec3(0.)),1.)).rgb;}
float randomCell(vec2 cell){
  vec3 signal = fract(vec3(cell.xyx) * vec3(.1031,.103,.0973));
  signal += dot(signal,signal.yzx + 33.33);
  return fract((signal.x + signal.y) * signal.z);
}
`;

const screenVertex = `
varying vec2 screen;
void main(){
  screen = uv;
  gl_Position = vec4(position.xy, 1., 1.);
}`;

const skyVertex = `
varying vec3 direction;
void main(){
  direction = transpose(mat3(viewMatrix)) * vec3(position.xy / vec2(projectionMatrix[0][0], projectionMatrix[1][1]), -1.);
  gl_Position = vec4(position.xy, 1., 1.);
}`;

const skySurface = riverLight + `
varying vec3 direction;
float stars(vec2 sky,float frequency){
  vec2 coord = sky * frequency;
  vec2 cell = floor(coord);
  float seed = randomCell(cell);
  vec2 offset = vec2(randomCell(cell+143.3),randomCell(cell-57.8));
  float distanceToStar = length(fract(coord)-.8*offset-.1);
  float glow = exp(-distanceToStar * mix(32.,12.,pow(seed,27.)));
  return smoothstep(.87,.998,seed)*glow*(.593+.269*sin(time*.91+seed*91.));
}
void main(){
  vec3 ray = normalize(direction);
  float height = max(0., ray.y);
  float alignment = max(0., dot(ray, sun));
  float radius = length(ray - sun);
  float facing = pow(alignment, 5.);
  float light = exp(-radius * 5.);
  vec3 zenith = mix(vec3(.107,.316,.516), vec3(.062,.127,.289), twilight);
  vec3 horizon = lowSky(facing);
  vec3 peach = mix(vec3(1.13,.712,.443),vec3(1.08,.349,.237),twilight);
  vec3 sky = mix(horizon, zenith, 1. - exp(-height * 7.5));
  sky += vec3(.1,.008,.025) * facing * exp(-abs(height - .08) * 9.);
  vec2 flow = vec2(time * .011, -.004 * time);
  vec2 vapour = ray.xz / max(.075, height + .065);
  float cirrus = layers(vapour * vec2(1.5,2.8) + flow + 168.);
  float wisps = smoothstep(.38,.74,cirrus) * smoothstep(.01,.135,height);
  sky = mix(sky, mix(peach, vec3(.895,.841,.86), .44), .22 * wisps * (1. - .4 * twilight));
  vec2 cloudSpace = vapour * vec2(.55,.88) + flow + vec2(76.15,43.68);
  float broad = layers(cloudSpace);
  vec2 curled = cloudSpace * 3.1 + broad * .8;
  float fine = layers(curled);
  float tuft = layers(curled * 3.6 - flow);
  float cloud = .62 * broad + .285 * fine + .095 * tuft;
  float edge = smoothstep(.465,.56,cloud);
  float thickness = smoothstep(.5,.7,cloud);
  float lining = smoothstep(.42,.57,layers(cloudSpace + normalize(sun.xz - ray.xz * .87) * .088));
  vec3 overcast = mix(vec3(.384,.482,.601), vec3(.184,.215,.376), twilight);
  vec3 sunlit = mix(vec3(1.,.9,.8), peach, .68 * facing);
  vec3 clouds = mix(sunlit, overcast, clamp(thickness * .86 + lining * .25 + .15 - light * .4,0.,1.));
  clouds += vec3(.14,.086,.054) * (1. - lining) * (1. - thickness);
  float silverLining=edge*(1.-thickness)*(.37+.63*fine)*(1.-.71*lining);
  clouds+=vec3(.514,.286,.137)*silverLining*facing;
  sky = mix(sky, clouds, edge * (.75 + .19 * fine) * smoothstep(.0,.07,height));
  sky += vec3(.265,.124,.025) * light * (1. - twilight * .33);
  sky += vec3(.376,.258,.135) * exp(-radius * 27.) * (1. - twilight * .15);
  float halo = exp(-radius * 66.);
  float disc = 1. - smoothstep(.0041,.00494,radius);
  sky = mix(sky, vec3(1.19,1.157,1.079), disc * (1. - .08 * thickness) * (1. - inMirror));
  sky += vec3(.144,.086,.058) * halo * (1. - .8 * inMirror);
  sky *= 1. - inMirror * light * .105;
  vec3 azure = mix(vec3(.684,.848,.913),vec3(.212,.541,.763),1.-exp(-height*4.8));
  azure = mix(azure,vec3(1.,.975,.834),light*.69);
  azure = mix(azure,vec3(.964,.987,.953)-thickness*vec3(.214,.157,.082),edge*.85);
  azure += vec3(.685,.552,.293)*exp(-radius*11.) + disc*vec3(.46,.39,.251);
  sky = mix(sky,azure,weather.w);
  vec3 twilightSky = mix(lowSky(facing),vec3(.017,.045,.136),1.-exp(-height*9.));
  vec2 starsAt = vec2(atan(ray.x,-ray.z),asin(clamp(ray.y,-1.,1.)));
  float starlight = stars(starsAt,116.) + stars(starsAt+83.,223.)*.672;
  float nebula = pow(layers(starsAt * vec2(9.,3.3) + vec2(7.,44.)),3.2);
  float milkyWay = exp(-6.4*abs(starsAt.y-.158-.276*starsAt.x+.076*(fine-.5)));
  float dustLane=layers(starsAt*vec2(17.3,31.1)+.27*fine);
  float cluster=milkyWay*pow(max(.0,dustLane-.16),2.1);
  float band=(.027+.122*milkyWay)*nebula+.114*cluster;
  twilightSky += vec3(.606,.792,.953) * ((.76+cluster)*starlight + 1.51*band) * smoothstep(.014,.12,height);
  twilightSky = mix(twilightSky,vec3(.172,.262,.399) * (.79 + .31 * fine),edge*(.206+.482*thickness));
  float moon = 1. - smoothstep(.0097,.01035,radius);
  float maria = layers((ray.xy - sun.xy)*126.81 + 28.289);
  vec3 moonDisc = vec3(.951,.972,.961) - (1.-smoothstep(.18,.634,maria)) * vec3(.287,.249,.193);
  twilightSky += (vec3(.236,.343,.367)*exp(-radius*12.4) + vec3(.276,.327,.346)*exp(-radius*46.))*(1.-.68*inMirror);
  twilightSky = mix(twilightSky,moonDisc,moon * (1. - inMirror));
  sky = mix(sky,twilightSky,weather.x);
  vec3 storm = mix(vec3(.162,.273,.33),vec3(.039,.079,.141),smoothstep(0.,.232,height));
  sky = mix(sky,storm + vec3(.103,.127,.16)*(broad-.43) + flare*vec3(.35,.457,.557),weather.y);
  vec3 frost = mix(lowSky(facing),mix(vec3(.398,.53,.661),vec3(.107,.185,.342),twilight),smoothstep(.0,.263,height));
  frost+=vec3(.352,.163,.049)*exp(-radius*9.3)*(.54+.83*twilight);
  sky = mix(sky,frost+.114*(cloud-.32)+disc*.043,weather.z);
  if(ray.y<.119){
    float crest=layers(ray.xz*vec2(32.1,36.7));
    float ledge=.006+.091*crest*crest+.0037*(grain(ray.xz*416.)-.5);
    float peaks=1.-smoothstep(ledge-.00063,ledge+.00063,ray.y);
    vec3 beyond=mix(skyMist(facing),vec3(.286,.39,.451),.287);
    beyond+=vec3(.338,.163,.057)*light*(1.-weather.x);
    sky=mix(sky,beyond,peaks*.421);
    sky=mix(sky,skyMist(facing)+vec3(.166,.094,.034)*light*(1.-weather.x),1.-smoothstep(-.008,.014,ray.y));
  }
  vec3 radiance=toLinear(sky);
  float clear=(1.-weather.y)*(1.-weather.z)*(1.-inMirror);
  radiance+=clear*mix(vec3(8.1,6.47,3.52)*disc*(1.-.72*thickness),toLinear(moonDisc)*.93*moon,weather.x);
  gl_FragColor = vec4(radiance,1.);
}`;

const worldVertex = `
#include <morphtarget_pars_vertex>
uniform float time;
uniform float breeze;
uniform vec4 weather;
attribute vec3 pigment;
attribute vec4 details;
varying vec4 info;
varying vec3 base, world, local, facing;
void main(){
  info = details;
  base = pigment;
  vec3 transformed = position;
  vec3 objectNormal = normal;
  #include <morphtarget_vertex>
  #include <morphnormal_vertex>
  local = transformed;
  #ifdef USE_MORPHNORMALS
    facing = transpose(mat3(viewMatrix)) * (normalMatrix * objectNormal);
  #else
    facing = mat3(modelMatrix) * objectNormal;
  #endif
  if(details.x==34.){
    float tail = clamp((.349-local.x)*1.07,0.,1.);
    float beat = time*5.3+modelMatrix[3].z*.794-tail*5.16;
    local.z += tail*tail*.182*sin(beat);
    local.x += tail*.042*cos(beat);
    local.y += .029*tail*sin(beat*.63);
  }
  if(details.x==38.){
    float fall=1.-details.z;
    float phase=(pigment.y*fall-time)*13.6+pigment.x;
    float surge=.008+.031*fall;
    local.x+=surge*(sin(phase)+.39*cos(phase*2.39+details.y*4.32));
    local.z+=surge*cos(phase*1.49+details.y*3.7);
  }
  world = (modelMatrix * vec4(local,1.)).xyz;
  if(details.w > .0){
    float wind = sin(dot(world.xz,vec2(.62,.46)) - time * 1.26 + world.y * .51);
    float flutter = sin(world.x * 3.8 + world.y * 2.31 - time * 2.34);
    float gust = .814 + .354 * sin(dot(world.xz,vec2(.24,.143)) - time*.724);
    if(details.x==5.||details.x==33.||details.x==11.){
      float front=sin(dot(world.xz,vec2(1.17,.41))-time*1.76);
      wind+=1.27*smoothstep(-.47,.92,front)*(.37+.63*gust);
    }
    if(details.x==42.&&weather.y>.0){
      float edge=details.z;
      float phase=details.w/max(.001,edge);
      float age=fract(time*(.83+phase*19.)+phase*347.);
      world.y-=weather.y*edge*min(.023,details.w*1.84)*sin(age*24.)*exp(-7.*age);
    }
    world.xz += breeze * gust * details.w * vec2(.79 * wind + .21 * flutter,.32 * wind + .28 * flutter);
    world.y += breeze * details.w * .15 * flutter;
  }
  gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
}`;

const worldSurface = family => riverLight + `
const bool terrainMaterial = ${family==="terrain"};
const bool foliageMaterial = ${family==="foliage"};
const bool timberMaterial = ${family==="timber"};
const bool fittingMaterial = ${family==="fittings"};
varying vec4 info;
varying vec3 base, world, local, facing;
uniform sampler2D inkMap;
uniform highp sampler2DArray stoneColors,stoneRelief;
uniform samplerCube porchMap;
uniform vec3 teaLight;
uniform float lodge;
uniform mat4 modelMatrix;

vec3 scanMaterial(float layer,mat3x2 mapping,mat2x3 worldGrad,inout vec3 normalDir,inout float roughness,float strength){
  vec3 sampleAt=vec3(mapping[0],layer);
  vec2 first=mapping[1],second=mapping[2];
  vec3 pigment=textureGrad(stoneColors,sampleAt,first,second).rgb;
  vec3 bump=textureGrad(stoneRelief,sampleAt,first,second).rgb;
  vec2 slope=(bump.rg*2.-1.)*vec2(1.,-1.)*strength;
  vec3 right=cross(worldGrad[1],normalDir),above=cross(normalDir,worldGrad[0]);
  vec3 tangent=right*first.x+above*second.x;
  vec3 bitangent=right*first.y+above*second.y;
  float unit=inversesqrt(max(1.e-20,max(dot(tangent,tangent),dot(bitangent,bitangent))));
  normalDir=normalize(normalDir+(tangent*slope.x+bitangent*slope.y)*unit);
  roughness=clamp(bump.b,.12,.97);
  return pigment;
}
mat3x2 woodMapping(float kind,mat3 space,mat3x2 pattern){
  if(kind==4.||kind==45.)return mat2(.5,0.,0.,1.)*pattern;
  if(kind==39.)return mat3x2(1.,0.,.34,0.,0.,1.)*space;
  if(kind==1.){
    vec3 along=space[1]*pattern[2].y-space[2]*pattern[1].y;
    vec3 rise=space[2]*pattern[1].x-space[1]*pattern[2].x;
    vec3 axis=dot(along,along)>dot(rise,rise)?along:rise;
    vec3 extent=abs(axis);
    if(extent.y>max(extent.x,extent.z))return mat3x2(1.,0.,0.,1.,.77,0.)*space;
    if(extent.z>extent.x)return mat3x2(.75,0.,1.,0.,0.,1.)*space;
  }
  return mat3x2(0.,1.,1.,0.,.75,0.)*space;
}
vec3 mineralPlane(vec3 horizontal,vec3 vertical,float layer,float scale,float weight,float moss,inout float roughness,out vec2 tilt){
  tilt=vec2(0.);
  if(weight<=0.)return vec3(0.);
  vec2 mapping=vec2(horizontal.x,vertical.x);
  vec2 first=vec2(horizontal.y,vertical.y),second=vec2(horizontal.z,vertical.z);
  vec3 sampleAt=vec3(mapping*scale,layer);
  vec3 pigment=textureGrad(stoneColors,sampleAt,first*scale,second*scale).rgb;
  vec3 relief=textureGrad(stoneRelief,sampleAt,first*scale,second*scale).rgb;
  if(moss>.001){
    vec3 lichen=textureGrad(stoneColors,vec3(mapping*.92,1.),first*.92,second*.92).rgb;
    pigment=mix(pigment,lichen*vec3(.922,.809,.717),moss);
  }
  tilt=weight*(relief.rg*2.-1.)*vec2(1.,-1.);
  roughness+=weight*relief.b;
  return pigment*weight;
}
vec3 terrainScan(mat3 space,vec3 facingDir,float layer,float scale,float moss,float strength,inout vec3 normalDir,inout float roughness){
  mat3 basis=mat3(modelMatrix);
  vec3 weights=normalize(transpose(basis)*facingDir);
  weights*=weights;
  weights=max(weights*weights-.002,vec3(0.));
  weights/=dot(weights,vec3(1.));
  vec2 side,top,front;
  roughness=0.;
  mat3 axes=transpose(space);
  vec3 pigment=mineralPlane(axes[2],axes[1],layer,scale,weights.x,moss,roughness,side);
  pigment+=mineralPlane(axes[0],axes[2],layer,scale,weights.y,moss,roughness,top);
  pigment+=mineralPlane(axes[0],axes[1],layer,scale,weights.z,moss,roughness,front);
  vec3 slope=basis*vec3(top.x+front.x,side.y+front.y,side.x+top.y);
  slope-=normalDir*dot(slope,normalDir);
  normalDir=normalize(normalDir+strength*slope/max(.0001,length(basis[0])));
  roughness=clamp(roughness,.15,.97);
  return pigment;
}
vec3 ggxLight(vec3 normalDir,vec3 view,vec3 light,float roughness,vec3 f0){
  vec3 halfVector=normalize(view+light);
  float noH=clamp(dot(normalDir,halfVector),0.,1.);
  float noV=max(.036,dot(normalDir,view));
  float noL=max(.0,dot(normalDir,light));
  float voH=clamp(dot(view,halfVector),.0,1.);
  float alpha2=pow(max(.112,roughness),4.);
  float root=1.+(alpha2-1.)*noH*noH;
  float distribution=alpha2/max(1.e-7,3.141593*root*root);
  float smith=.5/max(.0001,noL*sqrt(noV*noV*(1.-alpha2)+alpha2)+noV*sqrt(noL*noL*(1.-alpha2)+alpha2));
  return noL*distribution*smith*(f0+(1.-f0)*pow(1.-voH,5.));
}
float objectFoot(vec2 delta,float radius){
  float distanceToEdge=max(0.,length(delta)-radius);
  return .56*exp(-distanceToEdge*172.)+.34*exp(-max(0.,length(delta-vec2(.008,-.004))-radius)*46.);
}
void main(){
  mat3 space=mat3(local,dFdx(local),dFdy(local));
  mat3x2 pattern=mat3x2(info.yz,dFdx(info.yz),dFdy(info.yz));
  mat2x3 worldGrad=mat2x3(dFdx(world),dFdy(world));
  bool submerged = inMirror>1.5;
  if(submerged ? world.y>0. || world.y<-.559 : world.y<-.006)discard;
  vec3 eye = cameraPosition - world;
  float distanceToEye = length(eye);
  float kind = floor(info.x + .5);
  if(terrainMaterial && !submerged && kind==9. && distanceToEye<focus+6.)discard;
  float echo = inMirror>.5 ? 1.-smoothstep(9.6,53.,distanceToEye-focus) : 1.;
  vec3 view = eye / distanceToEye;
  vec3 flatNormal = normalize(cross(worldGrad[0],worldGrad[1]));
  vec3 normalDir = length(facing) < .0001 ? flatNormal : normalize(facing);
  normalDir *= dot(normalDir, view) < 0. ? -1. : 1.;
  vec3 facingDir=normalDir;
  bool plumage=foliageMaterial&&(kind==25.||kind==44.);
  float wing=plumage?max(.0,-info.w):.0;
  vec2 coords = info.yz;
  float toSun = max(0.,dot(-view, sun));
  float scatter = pow(toSun,12.);
  vec2 plane = vec2(local.x + local.z * .47, local.z * .62 + local.y);
  if(terrainMaterial && submerged){
    float depth = max(.0,-world.y);
    vec2 bed = world.xz + vec2(.067*time,.113*time);
    float lines = layers(bed*4.1+.47*rough(bed*8.9-time*.29));
    float caustic = exp(-32.*abs(lines-.538));
    float shadow = shadowAt(world,.00047);
    float pathLength=depth/max(.19,view.y);
    float daylight=(1.-.47*twilight)*(1.-.74*weather.x)*(1.-.29*weather.y);
    vec2 gravel=world.xz+world.y*vec2(.51,-.46);
    float sediment=layers(gravel*6.32);
    float pebbles=rough(gravel*51.+.53*sediment);
    vec3 sand=mix(vec3(.227,.207,.165),vec3(.433,.385,.302),sediment);
    sand*=.88+.21*pebbles+.17*smoothstep(.68,.83,pebbles);
    vec3 rock=mix(vec3(dot(base,vec3(.3,.55,.15))),base,.29)*vec3(.82,.794,.732);
    vec3 tone=mix(sand,rock,kind==0.||kind==41.?.61:.094);
    float opacity=.76*exp(-pathLength*2.72)*(1.-smoothstep(.32,.55,depth));
    if(kind==34.){
      float scale = .047*sin(local.x*168.+3.6*cos(local.z*191.));
      float wet = pow(max(0.,dot(normalDir,normalize(view+lightDir))),21.);
      tone=base*vec3(.89,.827,.769)+vec3(.94,.838,.662)*(scale+.127*wet);
      opacity=.54*exp(-pathLength*(2.17+.82*weather.y));
    }
    float irradiance=(.48+.52*shadow)*(.71+.29*max(0.,normalDir.y)+.22*caustic);
    vec3 absorption=exp(-vec3(.79,.53,.47)*pathLength);
    gl_FragColor=vec4(toLinear(max(tone,vec3(0.)))*irradiance*daylight*absorption*opacity,opacity);
    return;
  }
  if(terrainMaterial && kind == 9.){
    vec2 slope = vec2(world.x + world.z * .46, world.y + world.z * .21);
    float strata = layers(slope * vec2(.29,.113));
    float foliage = grain(slope * 18.43);
    float canopy = rough(slope * 5.71 + 1.27*rough(slope * .86));
    if(info.w < -.1){
      float tier=fract(coords.y*5.3+.29*foliage);
      float needle=(1.-coords.y)*(.601+.64*tier)+.058;
      float crown=sqrt(max(.0,1.-pow(abs(coords.y-.54)*2.23,2.)));
      float edge=info.w < -1.5 ? crown : needle;
      if(abs(coords.x)>edge*(.218+.71*foliage+.592*canopy)||foliage+.6*canopy<.319)discard;
    }
    float rocky = smoothstep(.475,.74,strata+.096*foliage-.217*normalDir.y);
    float lit = max(0.,dot(normalDir,lightDir));
    float ink = .33+.314*strata+.159*foliage+.313*canopy+.232*lit;
    if(info.w<-.1)ink=.38+.169*coords.y+.096*(1.-abs(coords.x))+.22*foliage+.18*canopy;
    float range = max(.0,distanceToEye-focus);
    float fog = 1. - exp(-range * (.0144+.0142*haze));
    vec2 cloudPoint=vec2(world.x+.121*world.z,world.y-.079*world.z);
    float drift=layers(cloudPoint*vec2(.073,.212)+vec2(time*.0097,0.));
    float floss=layers(cloudPoint*vec2(.223,.817)+vec2(time*.0167,0.)+drift*1.31);
    float fogLevel=.018*range+.49+2.43*drift;
    float mist=exp(-max(0.,world.y)/fogLevel);
    float swell=world.y-.056*range+1.12*sin(.167*world.x)-5.81*(drift-.44)-1.37*(floss-.41);
    float ribbon=exp(-swell*swell*.107)*smoothstep(.289,.791,floss*.62+.54*drift);
    float warm = pow(toSun, 6.);
    vec3 horizon = mix(vec3(.504,.658,.727),lowSky(warm),.125+.197*warm);
    horizon = mix(horizon,horizon * vec3(.73,.653,.79),twilight);
    vec3 pigment=info.w<-.1?base:mix(base,vec3(.391,.363,.341),rocky*.74);
    vec3 ridge = pigment*ink*vec3(.69,.84,.974)*(1.-twilight*.43);
    float veil = clamp(fog+(1.-fog)*(.34*mist+.57*ribbon+.031*scatter),.0,.97);
    vec3 land=mix(ridge,horizon,veil)+vec3(.109,.115,.099)*ribbon;
    float beam=exp(-length(-view-sun)*6.6);
    land+=vec3(.313,.191,.071)*beam*(.61+.68*ribbon+.19*mist);
    if(villageDusk>.0){
      float fold=smoothstep(.08,.86,lit+.31*(strata-.5)+.19*(canopy-.5));
      if(info.w<-.1)fold=.27+.38*strata;
      float distanceFade=smoothstep(33.,96.,range);
      float air=.29+.47*distanceFade;
      float hollow=clamp(.62*mist+.52*ribbon,.0,1.);
      vec3 face=mix(vec3(.102,.173,.243),vec3(.357,.303,.316),fold);
      face*=.68+.29*ink+.19*floss;
      vec3 vapour=mix(vec3(.393,.476,.571),vec3(.744,.504,.415),warm);
      vec3 mass=mix(face,vapour,air+(1.-air)*hollow);
      land=mix(land,mass+vec3(.123,.069,.048)*beam,villageDusk*.68);
    }
    vec3 moonShade = mix(vec3(.028,.078,.141) + vec3(.04,.067,.11)*ink,skyMist(warm),veil*.826);
    moonShade += vec3(.063,.112,.162)*exp(-length(-view-sun)*8.4);
    land = mix(land,moonShade,weather.x);
    vec3 wetRidge=vec3(.036,.078,.093)*(.39+.67*ink+.21*floss);
    float bank=clamp(.21+.49*veil+.18*ribbon+.074*floss-.021*world.y,.08,.91);
    vec3 rainMist=mix(vec3(.172,.272,.323),vec3(.061,.116,.174),smoothstep(.0,.216,-view.y));
    land=mix(land,mix(wetRidge,rainMist,bank)+flare*.107,weather.y);
    vec3 winter = mix(vec3(.228,.321,.402),vec3(.767,.823,.87),.376+.54*max(.0,normalDir.y)*strata);
    winter*=mix(vec3(1.),vec3(.392,.493,.644),twilight);
    land = mix(land,mix(winter,skyMist(warm),.214+.74*veil)+vec3(.131,.064,.028)*beam,weather.z);
    vec3 greenHills=base*ink*vec3(.62,1.08,.91);
    vec3 morningMist=mix(vec3(.417,.583,.622),vec3(.947,.858,.706),.46*ribbon+.233*mist);
    land = mix(land,mix(greenHills,morningMist,.054+.872*veil),weather.w);
    gl_FragColor = vec4(toLinear(land)*echo,echo);
    return;
  }
  vec3 albedo = base;
  float variation = grain(plane * 17.);
  float speckle = grain(plane * 113.);
  float occlusion = 1.;
  float sheen = .0;
  float transmission = .0;
  float power = 24.;
  float filmWet = .0;
  float microGrain = .5;
  float roughness=.691;
  mat3x2 woodCut;
  if(terrainMaterial && (kind == 0. || kind == 30.)){
    normalDir = normalize(mix(normalDir,flatNormal,kind == 0. ? .19 : .047));
    vec2 cliff = local.xz+local.y*vec2(.672,-.929);
    float relief = layers(cliff*vec2(4.5,6.3)+.23*variation);
    float flakes = layers(vec2(local.x-.43*local.y,local.z+.292*local.y)*29.3);
    float bedding = local.y*2.751+.78*local.x-.626*local.z+relief*.74;
    float veins = rough(vec2(cliff.x*3.34,bedding*5.96));
    float split = abs(fract(bedding*1.86+.163*flakes)-.5);
    float seam = (1.-smoothstep(.0,.058,split))*smoothstep(.391,.782,veins);
    float quartz = smoothstep(.501,.781,relief*.381+flakes*.47+.149*speckle);
    float lichen = layers(cliff*2.64+4.7*relief);
    float moss = smoothstep(.598,.779,.392*lichen+.236*variation+.254*relief+.13*flakes+.136*normalDir.y);
    albedo *= .366+.351*relief+.203*veins+.315*flakes+.177*speckle+.112*variation-.271*seam;
    albedo *= mix(vec3(.868,.944,1.031),vec3(1.091,1.,.891),smoothstep(.347,.729,relief));
    albedo += quartz * vec3(.118,.113,.102);
    vec3 growth = mix(vec3(.127,.204,.072),vec3(.619,.694,.289),smoothstep(.225,.801,flakes));
    albedo = mix(albedo,growth*(.721+.592*speckle),moss*.877*(1.-weather.z));
    vec3 grit = vec3(flakes-.5,variation-.5,veins-.5)*.431+vec3(.173,-.284,.106)*(speckle-.5);
    normalDir = normalize(normalDir+grit+vec3(-.14,.121,.098)*seam);
    if(kind==30.){
      float strata = layers(plane*vec2(.713,2.731) + .47*relief);
      float rock = 1.-smoothstep(.198,.802,normalDir.y+.313*(strata-.52));
      albedo = mix(albedo,vec3(.393,.426,.328)*(.344+strata+.31*speckle),rock*.89);
      albedo *= .74+.464*strata;
    }
    occlusion *= .56 + .44 * smoothstep(0.,.35,world.y);
    sheen = .06 + .3 * (1. - smoothstep(.02,.25,world.y));
  } else if(terrainMaterial && (kind==35. || kind==37.)){
    vec2 hillside = local.xz+vec2(.67,-.931)*local.y;
    float bedding=layers(hillside*vec2(.61,1.31));
    float verdure=layers(hillside*vec2(5.21,3.84)+bedding);
    float brush = rough(hillside*23.51+3.64*bedding);
    float cliff = 1.-smoothstep(.21,.74,normalDir.y+.177*(bedding-.5)+.13*(brush-.5));
    vec3 rock = vec3(.36,.383,.341)*(.61+.47*verdure+.274*brush+.21*speckle);
    albedo *= .319+.327*bedding+.459*verdure+.372*brush+.271*speckle;
    if(kind==37.){
      float rows=sin(39.*(local.z+.17*local.x+1.76*sin(local.x*.433)+.31*bedding));
      albedo += vec3(.067,.061,.017)*(.34*rows+.551*verdure+.496*speckle);
      rock=mix(rock,vec3(.236,.252,.096)*(.3+1.43*brush),.76);
      sheen=.083;
    }
    albedo=mix(albedo,rock,cliff);
    normalDir=normalize(normalDir+vec3(brush-.5,verdure-.5,speckle-.5)*.487);
    occlusion=.53+.47*smoothstep(-.04,.939,world.y);
  } else if(foliageMaterial && (kind==36. || kind==48.)){
    float twig=rough(plane*32.331);
    vec2 limb=vec2(abs(coords.x-.5)*2.,coords.y);
    if(kind==48.){
      float fan=limb.y*10.2-limb.x*3.41+.619*twig;
      float barb=abs(fract(fan)-.5);
      float shape=(1.-limb.y*.818)*(.778+.247*twig)-limb.x;
      float needle=.143+.362*twig+.141*(1.-limb.x);
      if(limb.x>.055 && (shape<.0 || barb>needle-.171*limb.x))discard;
      albedo*=.59+.29*twig+.21*speckle+.14*limb.y;
    }else{
      float outline=sin(3.14159*clamp(limb.y,.0,1.));
      if(limb.x>.069+pow(max(.0,outline),.54)*(.56+.48*twig) || twig<.131)discard;
      albedo *= .538+.198*variation+.237*speckle+.282*twig;
    }
    transmission=.38;
  } else if(timberMaterial && (kind == 1. || kind == 4. || kind == 13. || kind==39. || kind==45.)){
    woodCut=woodMapping(kind,space,pattern);
    vec2 cut=woodCut[0];
    float patina = layers(cut*vec2(4.2,1.861));
    float whorl = rough(cut*vec2(19.7,3.39));
    float warp = cut.x+.017*patina+.008*sin(cut.y*6.7+patina*12.)+.011*whorl*whorl;
    float fiber = rough(vec2(warp*59.,cut.y*3.16)+.13*variation);
    float streak = rough(vec2(warp*238.+fiber*.911,cut.y*11.9));
    float rings = smoothstep(.193,.981,.5+.5*cos(631.*warp+fiber*3.1))*(1.-smoothstep(.002,.009,abs(woodCut[1].x)+abs(woodCut[2].x)));
    float cracks = smoothstep(.687,.866,streak)*smoothstep(.419,.732,whorl);
    albedo *= .559+.257*fiber+.251*streak+.297*patina+.086*speckle-.114*rings-.227*cracks;
    albedo += vec3(.093,.078,.061)*smoothstep(.535,.778,patina);
    if(kind==39. || kind==45.){
      float worn = smoothstep(.352,.851,patina+.211*streak);
      float pores=grain(vec2(warp*539.,cut.y*27.1)+.978*streak);
      float tinting=smoothstep(.361,.832,.517*patina+.483*fiber);
      microGrain=.392*streak+.206*fiber+.261*pores+.141*rings;
      albedo=mix(albedo,vec3(.52,.441,.323)*(.594+.614*streak),.248*worn);
      albedo*=.564+.648*microGrain+.261*tinting-.241*cracks;
      vec3 cutNormal=kind==39.?vec3(.94,.09,.26):vec3(.76,.09,.61);
      normalDir=normalize(normalDir+cutNormal*(.297*(streak-.5)+.094*(rings-.5)+.161*(pores-.5)));
      float waterline=1.-smoothstep(.019,.212,world.y+.034*whorl);
      albedo=mix(albedo,albedo*vec3(.47,.606,.448),waterline);
      filmWet=weather.y*(.29+.71*smoothstep(.276,.697,.53*patina+.47*streak))*(kind==39.?1.:.623);
      albedo*=1.-.253*filmWet;
      if(kind==45.){
        float scrape=rough(vec2(178.1*coords.x+whorl*.92,cut.y*12.16+.47*streak));
        float split=rough(vec2(423.*coords.x+.19*variation,cut.y*31.5));
        albedo*=.427+.616*scrape+.531*split;
        normalDir=normalize(normalDir+.244*vec3(split-.5,.0,scrape-.5));
      }
    }
    if(kind == 4.){
      float bark = layers(vec2(coords.x*31.,coords.y*1.46)+.67*patina);
      float cambium = rough(vec2(98.*coords.x+1.162*bark,coords.y*5.3));
      float cleft = smoothstep(.591,.883,cambium+.211*(bark-.44));
      float flake = grain(vec2(241.*coords.x+2.61*bark,coords.y*18.13));
      albedo = base*(.354+.678*bark+.337*cambium+.368*flake-.39*cleft);
      albedo *= 1.-.51*(1.-smoothstep(.16,.41,bark));
      albedo = mix(albedo,albedo*vec3(.819,1.341,.601),.583*smoothstep(.583,.851,patina+.205*variation));
      normalDir = normalize(normalDir+vec3(bark-.49,flake-.5,cambium-.5)*.618);
    }
    if(kind == 13.) albedo *= .78 + .22 * sin(local.x * 220. + variation);
    sheen = .105;
    occlusion *= .62 + .38 * smoothstep(.03,.49,world.y);
  } else if(timberMaterial && kind==40.){
    float age=coords.y*16.34+.244*variation+.146*cos(coords.x*31.416);
    float ring=.5+.5*cos(age*6.2832);
    albedo*=.616+.301*ring+.25*speckle+.19*variation;
  } else if(terrainMaterial && kind==41.){
    vec2 course=vec2(local.x+.763*local.y,local.z-.625*local.y);
    float cloud=layers(course*vec2(2.421,4.721)+.131*variation);
    float tool=rough(course*vec2(114.,46.)+.492*cloud);
    float pore=smoothstep(.734,.933,tool*.61+speckle*.421);
    float damp=1.-smoothstep(.09,.56,world.y-.115*cloud);
    float patina=layers(course*vec2(16.,26.)+cloud*1.38);
    float spores=smoothstep(.522,.753,.53*cloud+.28*patina+.19*tool+.119*damp);
    albedo*=.349+.376*cloud+.244*speckle+.27*tool+.221*patina-.367*pore-.284*damp;
    albedo=mix(albedo,albedo*vec3(.613,.814,.357),spores*.84);
    normalDir=normalize(normalDir+vec3(tool-.5,variation-.5,speckle-.5)*.263);
    sheen=.103+.214*damp+.096*patina;
    power=57.;
  } else if(timberMaterial && kind==7.){
    float twist = (coords.x*3. + coords.y*34.)*6.283185;
    float detailLevel=1.-smoothstep(1.1,5.8,fwidth(twist));
    float braid=.5+.5*cos(twist);
    albedo*=.734+.296*variation+.282*speckle+detailLevel*(.26*braid-.113+.035*cos(4.*twist));
    normalDir=normalize(normalDir+vec3(.148,.066,.073)*sin(twist)*detailLevel);
    sheen=.092;
  } else if(fittingMaterial && (kind==49. || kind==47.)){
    vec2 fibers=local.xz*(kind==49.?vec2(471.,93.):vec2(317.,331.));
    vec2 weave=cos(fibers);
    float highFrequency=1.-smoothstep(1.3,3.9,max(fwidth(fibers.x),fwidth(fibers.y)));
    albedo*=.836+.181*variation+.126*speckle+highFrequency*(.105*weave.x+.061*weave.y+.074*weave.x*weave.y);
    sheen=.128;
  } else if(timberMaterial && (kind == 3. || kind == 8. || kind == 31.)){
    float seam = 1. - smoothstep(.0,.03,abs(fract(coords.x * 7. + .5) - .5));
    float weave = grain(coords * vec2(430.,690.));
    float stain = layers(coords * 7. + local.z);
    float wrinkle = rough(coords * vec2(59.,6.) + .5 * variation);
    albedo *= .73 + .081 * weave + .238 * stain + .115 * wrinkle - .083 * seam;
    transmission = kind == 3. ? .483 : .62;
    if(kind == 31.){
      float glyph = texture(inkMap,vec2(coords.x,.501+.498*coords.y)).r;
      albedo = mix(albedo,vec3(.989,.916,.734),glyph);
      transmission = .39;
    }
    sheen = .04;
  } else if(foliageMaterial && (kind==26. || kind==27. || kind==28. || kind==33.)){
    vec2 leaf = coords*2.-1.;
    float angle = atan(leaf.x,leaf.y);
    float radius = length(leaf);
    if(kind == 27.){
      if(radius>.567+.121*cos(angle*5.)) discard;
      albedo = mix(vec3(.862,.388,.214),base,smoothstep(.073,.34,radius));
      albedo += .123*smoothstep(.2,.61,radius);
    }else if(kind==28.){
      float lobes = .563+.168*cos(angle*7.)+.046*cos(angle*21.);
      if(radius>lobes+.04*speckle) discard;
      albedo *= .881+.203*smoothstep(.06,.66,radius);
    }else{
      float width = 1.-abs(leaf.y);
      if(abs(leaf.x)>width*(.59+.19*sqrt(width)+.073*variation)) discard;
      albedo *= .72+.237*variation+.104*speckle;
      albedo += vec3(.063,.059,.021) * (1.-smoothstep(.0,.052,abs(leaf.x)));
    }
    transmission = kind == 27. ? .36 : .56;
    sheen = .067;
  } else if(foliageMaterial && kind==42.){
    float phyllo=coords.x*15.+.064*sin(coords.y*6.1+coords.x*13.);
    float rachis=abs(fract(phyllo+.5)-.5)*coords.y;
    float nerve=1.-smoothstep(.002,.014,rachis);
    float branch=abs(fract(coords.y*11.+rachis*6.7+variation*.318)-.5);
    float trace=(1.-smoothstep(.0,.076,branch))*(1.-smoothstep(.132,.411,rachis));
    albedo*=.719+.226*variation+.109*speckle+.131*coords.y;
    albedo+=vec3(.117,.132,.043)*(nerve+.42*trace+.623*smoothstep(.949,1.,coords.y));
    normalDir=normalize(normalDir+vec3(.183,.0,.124)*(nerve-.17));
    transmission=.46;
    sheen=.283;
    power=32.;
  } else if(foliageMaterial && kind==43.){
    float spine=clamp(abs(coords.x-.5)*2.,0.,1.);
    float petal=.584+.053*cos(spine*13.1)+.111*speckle+.187*abs(dot(normalDir,view));
    float pulse=.972+.024*sin(time*3.94+world.x)+.014*cos(time*9.71+world.z);
    float pulp=layers(plane*213.1+.218*speckle);
    float fold=.074*cos(24.*coords.x+.624*sin(coords.y*7.3));
    vec3 warm=base*petal*(.51+.63*pulp+fold)+vec3(.91,.533,.182)*pow(clamp(1.-coords.y,0.,1.),1.51);
    warm*=1.-.34*pow(spine,5.)-.182*smoothstep(.91,1.,coords.y);
    gl_FragColor=vec4(echo*toLinear(mix(base*.183,warm*pulse,lanterns)),echo);
    return;
  } else if(plumage){
    float footprint=max(length(space[1]),length(space[2]));
    float detailWeight=1.-smoothstep(.003,.015,footprint);
    vec2 nap=vec2(local.x*113.+local.z*83.,local.y*142.-local.x*26.);
    float fluff=rough(nap+vec2(.371*cos(nap.y*2.13),.713*variation));
    float down=abs(fract(nap.y*.43+.147*cos(nap.x*2.87)+.392*fluff)-.5);
    albedo*=.946+.108*variation+detailWeight*(.083*(speckle-.5)+.18*(fluff-.5)+.056*(smoothstep(.022,.18,down)-.8));
    if(kind==25.){
      float striation=cos(366.*local.z+211.*local.x+6.*fluff+17.*local.y);
      albedo*=1.+.065*striation*detailWeight*(1.-smoothstep(.268,.393,local.y));
    }else{
      float barb=abs(coords.x-.5);
      vec2 pixel=abs(pattern[1])+abs(pattern[2]);
      float vane=1.-smoothstep(1.2,4.,dot(pixel,vec2(51.,167.)));
      float line=cos(167.*coords.y-51.*barb)*vane;
      float shaft=(1.-smoothstep(.0,.031+.5*pixel.x,barb))*(1.-coords.y)*(.031/(.031+.5*pixel.x));
      float margin=smoothstep(.75,1.,2.*barb+.12*coords.y)+smoothstep(.82,1.,coords.y);
      albedo*=.738+.224*coords.y+.043*line+.14*shaft;
      albedo+=vec3(.068,.06,.053)*min(1.,margin)*(1.-smoothstep(.16,.76,pixel.x));
    }
    roughness=.843;
    sheen=.034;
    transmission=.089+wing;
  } else if(foliageMaterial && (kind == 2. || kind == 5. || kind == 11. || kind == 12.)){
    albedo *= .867+.194*speckle+.144*variation;
    if(kind==2.){
      float midrib = 1.-smoothstep(.0,.049,abs(coords.x-.5));
      albedo += vec3(.049,.069,.024)*midrib;
      float veins=abs(fract(coords.y*12.41-3.98*abs(coords.x-.5)+variation*.233)-.5);
      albedo *= vec3(.947,.961,.859)*(.76+.314*speckle+.117*(1.-smoothstep(.01,.084,veins)));
    }
    if(kind==11.){
      float silk=.5+.5*cos(67.41*coords.x+.52*sin(15.*coords.y));
      albedo*=.824+.089*silk+.16*smoothstep(.0,.78,coords.y);
      albedo+=vec3(.198,.088,.055)*(1.-smoothstep(.0,.071,abs(coords.x-.5)));
    }
    transmission = kind == 11. ? .777 : .356;
    sheen = kind == 2. ? .133 : .093;
  } else if(fittingMaterial && kind == 29.){
    if(lanterns < .067) discard;
    vec3 blaze = mix(vec3(1.,.26,.027),vec3(1.,.997,.679),smoothstep(.07,.817,abs(dot(view,normalDir))));
    gl_FragColor = vec4(toLinear(blaze)*(2.24*lanterns*echo),echo);
    return;
  } else if(fittingMaterial && (kind == 6. || kind == 16.)){
    float curve = .46 + .54 * pow(clamp(abs(dot(normalDir,view)),0.,1.),.73);
    float wick = .964 + .022*sin(time*3.4+world.x*.79) + .017*sin(time*6.92+world.z);
    float weave=.287*speckle+.211*grain(plane*342.)+.502*layers(plane*27.1);
    float band=1.-.217*pow(clamp(abs(2.*coords.y-1.),0.,1.),2.);
    float glow=practical();
    vec3 paper = mix(base,vec3(.921,.629,.337),.62) * curve * band * (.717 + .399 * weave) * (.374 + .683 * glow*wick);
    float rib=pow(.5+.5*cos(coords.y*144.5),5.);
    vec3 hot = paper*(1.-.132*rib) + vec3(.458,.211,.059)*glow*curve*curve*band;
    if(kind == 16.){
      vec2 windowUV=vec2(local.x+local.z*.771,local.y);
      float curtain=layers(windowUV*vec2(5.46,2.63)+vec2(.047*time,.237*weave));
      float wickSide=.431+.569*smoothstep(.1,.81,curtain*.72+.42*sin(windowUV.x*4.317+windowUV.y*.85));
      hot = base * (.085 + .044*variation + .071*weave + .862*glow*wick*wickSide);
      if(villageDusk>.0){
        float sunlit=max(.0,dot(facingDir,lightDir))*shadowAt(world+.005*facingDir,.00016);
        vec3 reflected=vec3(.128,.142,.156)+vec3(.212,.148,.082)*sunlit;
        hot+=reflected*villageDusk*(1.-.86*glow)*(.73+.48*weave);
      }
      hot *= .621+.52*curtain+.136*layers(windowUV*18.1+.41*curtain);
    }
    vec3 radiance=toLinear(hot)*(1.+glow*(kind==16.?1.19:.92));
    radiance=mix(radiance,toLinear(skyMist(scatter)),1.-exp(-max(.0,distanceToEye-72.)*.001));
    gl_FragColor = vec4(radiance*echo,echo);
    return;
  } else if((timberMaterial && kind == 10.) || (fittingMaterial && kind == 19.)){
    sheen = .59;
    power = 64.;
    albedo *= .68 + .63 * variation;
    if(kind==19.){
      float patina=layers(plane*vec2(14.6,11.9)+variation*.23);
      float grain=rough(plane*vec2(169.,137.));
      float recess=smoothstep(.622,.834,patina+.12*speckle);
      albedo=mix(albedo,vec3(.095,.157,.13),recess*.31);
      albedo*=.79+.21*patina+.028*grain;
      if(local.y < -.914 && local.y > -2.347){
        float band=smoothstep(.31,.48,abs(fract(24.*coords.x)-.5));
        float relief=sin(coords.x*150.796+cos(local.y*27.))*sin(local.y*51.);
        albedo+=vec3(.072,.051,.027)*(.34*band+.28*smoothstep(.71,.94,relief));
      }
      sheen=.493;
      power=64.;
    }
  } else if(fittingMaterial && (kind == 14. || kind == 15.)){
    float stain = layers(plane*vec2(2.761,1.886));
    float lime=layers(plane*21.31+1.137*stain);
    albedo *= .413+.25*speckle+.484*stain+.134*variation+.272*lime;
    if(kind == 15.){
      float patina=layers(plane*vec2(5.73,13.21)+.283*variation);
      albedo*=.816+.223*patina+.091*speckle;
      albedo+=vec3(.047,.057,.041)*smoothstep(.614,.785,patina);
      sheen = .299;
      power=64.;
    } else {
      float trail=rough(plane*vec2(14.31,1.64)+lime*.49);
      float runoff=smoothstep(.399,.746,.632*stain+.368*trail);
      float dirt=1.-smoothstep(.039,.831,local.y-.258*trail);
      albedo*=1.-.167*runoff-.31*dirt-.23*smoothstep(2.54,3.041,local.y+.103*lime);
      normalDir=normalize(normalDir+.141*vec3(variation-.5,lime-.5,speckle-.5));
    }
  } else if(fittingMaterial && kind==50.){
    mat3x2 plank=mat3x2(1.62,0.,0.,-1.414,0.,-1.94)*space;
    plank[0]+=vec2(.117,.13);
    vec3 oak=scanMaterial(4.,plank,worldGrad,normalDir,roughness,.227);
    float spill=layers(local.xz*vec2(23.,37.)+.23*rough(local.xz*71.));
    filmWet=(.18+.78*smoothstep(.404,.657,spill))*max(.0,normalDir.y);
    microGrain=rough(local.xz*462.7);
    albedo=mix(oak*vec3(.831,.621,.497),base,.239)*(.874-.172*filmWet);
    roughness=mix(.49,.173,filmWet)+.065*(microGrain-.5);
    float contact=objectFoot(local.xz-vec2(-.054,-.009),.0265);
    contact+=objectFoot(local.xz-vec2(.043,.039),.014)+objectFoot(local.xz-vec2(.1,-.029),.014);
    occlusion*=1.-min(.93,contact)*(1.-smoothstep(.012,.017,local.y));
    sheen=.34;
  } else if(fittingMaterial && (kind==51. || kind==52.)){
    float pores=rough(plane*1204.);
    float pooling=layers(plane*68.2+.088*variation);
    albedo*=.922+.083*pooling+.044*pores;
    if(kind==51.){
      normalDir=normalize(normalDir+.005*vec3(pores-.5,pooling-.5,variation-.5));
      roughness=.176+.087*pooling;
    }else roughness=.082;
    occlusion*=.417+.583*smoothstep(.0117,.024,local.y);
    sheen=.687;
  } else if(fittingMaterial && kind==53.){
    vec2 fibers=local.xz*vec2(5731.,5182.);
    float weave=cos(fibers.x+.131*sin(fibers.y))*.102+.124*cos(fibers.y+.235*cos(fibers.x));
    albedo*=.82+.36*grain(local.xz*1763.)+weave;
    roughness=.904;
  } else if(fittingMaterial && kind==54.){
    vec2 cord=vec2(coords.x*67.+coords.y*24.,coords.x*67.-coords.y*24.);
    vec2 edge=abs(fract(cord+.5)-.5);
    vec2 threshold=clamp(fwidth(cord)*.34,.042,.19);
    if(all(greaterThan(edge,threshold)))discard;
    albedo*=.7+.385*speckle;
  } else if(fittingMaterial && kind==46.){
    albedo*=.67+.183*variation;
    sheen=.893;
    power=97.;
  } else if(fittingMaterial && kind == 17.){
    float lip = pow(1.-abs(dot(normalDir,view)),2.3);
    albedo += vec3(.073,.11,.098)*lip;
    float craquelure=abs(layers(plane*112.)-.551);
    albedo *= .91+.082*variation-.091*(1.-smoothstep(.001,.015,craquelure));
    sheen = .498;
    power = 142.;
  } else if(fittingMaterial && kind == 32.){
    float glyph = texture(inkMap,vec2(coords.x,.498*coords.y)).r;
    albedo = mix(base*(.937+.118*speckle),vec3(.119,.079,.048),glyph);
  } else if(terrainMaterial && kind == 18.){
    float wet = 1.-smoothstep(.026,.26,world.y);
    float silt=layers(plane*1.69);
    albedo *= .539+.291*variation+.213*speckle+.199*silt+.077*sin(local.x*22.+local.z*12.+silt*16.);
    albedo *= 1.-.284*wet;
    sheen = .052+.313*wet;
  } else if(fittingMaterial && (kind == 20. || kind == 21.)){
    sheen = .187;
    albedo *= .835+.106*variation+.114*speckle;
  } else if(foliageMaterial && kind == 23.){
    float stream = grain(plane*vec2(17.,8.)+vec2(-time*.763,time*3.641));
    albedo = mix(albedo,vec3(.955,.973,1.),smoothstep(.39,.728,stream));
    sheen = .39;
  } else if(foliageMaterial && kind==38.){
    float fall=1.-coords.y;
    float transit=fall*base.y-time;
    float landing=smoothstep(.73,1.,fall);
    float turbulence=.121+.73*fall*fall+base.z;
    vec2 flow=vec2(coords.x*2.29+base.x,transit*5.71);
    float surge=layers(flow*vec2(.87,1.32));
    flow.x+=turbulence*(surge-.5)*2.91;
    float spray=layers(flow*vec2(4.64,3.62));
    float thread=rough(flow*vec2(11.26,1.69)+spray*1.187);
    float air=.43*surge+.31*spray+.26*thread;
    float edge=smoothstep(.0,.233,min(coords.x,1.-coords.x));
    float thinning=.18*fall+.082*landing+.233*(1.-edge);
    if(air<.171+thinning)discard;
    float foam=smoothstep(.318,.898,air+.123*turbulence+.117*landing);
    vec3 cold=mix(vec3(.254,.326,.331),vec3(.066,.096,.119),weather.x);
    vec3 white=mix(vec3(.916,.947,.937),vec3(.546,.629,.686),weather.x);
    float diffuse=.86+.14*max(.0,dot(normalDir,lightDir));
    float sunlit=.812+.188*shadowAt(world,.00027);
    vec3 color=mix(cold,white,foam)*diffuse*sunlit;
    color=mix(color,skyMist(scatter),.245*smoothstep(3.,21.,distanceToEye-focus));
    gl_FragColor=vec4(toLinear(color)*echo,echo);
    return;
  } else {
    albedo *= .76 + .34 * speckle + .12 * variation;
  }
  bool bank=terrainMaterial&&(kind==0.||kind==18.||kind==30.||kind==35.||kind==41.);
  if(bank){
    bool earth=kind==35.||kind==30.||kind==18.;
    float slot=earth?(kind==18.?2.:6.):(kind==41.?7.:0.);
    vec2 strata=local.xz+local.y*vec2(.571,-.812);
    float stain=layers(strata*(earth?1.6:1.18)+vec2(34.,1.));
    float weathering=earth?0.:smoothstep(.43,.73,stain+.128*facingDir.y);
    vec3 mineral=terrainScan(space,facingDir,slot,earth?.492:.731,weathering*(1.-weather.z),earth?.645:.758,normalDir,roughness);
    if(earth){
      albedo=mix(albedo,mineral*vec3(1.26,1.34,1.07),.274+.228*stain);
      albedo*=.536+dot(mineral,vec3(.61,1.09,.351));
    }else{
      vec3 stoneTone=mineral*vec3(.847,.965,1.09);
      albedo=mix(albedo,stoneTone*(.392+1.31*albedo),kind==41.?.498:.824);
      albedo*=1.-.296*weathering;
      roughness*=.76+.21*smoothstep(.16,.58,world.y);
    }
  }else if(timberMaterial && kind==4.){
    mat3x2 mapping=mat2(2.,0.,0.,.864)*woodCut;
    vec3 bark=scanMaterial(3.,mapping,worldGrad,normalDir,roughness,.987);
    albedo=mix(albedo,bark*vec3(.685,.705,.671),.686)*(.61+.71*variation);
  }else if(fittingMaterial && kind==14.){
    mat3x2 facingWall=mat3x2(1.,0.,0.,-1.,.86,0.)*space;
    vec3 stucco=scanMaterial(5.,facingWall*.467,worldGrad,normalDir,roughness,.771);
    albedo=mix(albedo,stucco*vec3(1.034,1.021,1.),.791);
    albedo*=.533+.47*smoothstep(.1,1.17,local.y+variation*.29);
  }else if(timberMaterial && (kind==1.||kind==39.||kind==45.)){
    mat3x2 board=mat2(0.,kind==45.?2.:.567,.582,0.)*woodCut;
    vec3 timber=scanMaterial(4.,board,worldGrad,normalDir,roughness,kind==1.?.344:.584);
    albedo=mix(albedo,timber*(.618+.877*albedo),kind==1.?.394:.689);
    if(kind==39.)filmWet=max(filmWet,.243);
    roughness=mix(roughness,.23,filmWet*.814);
  }else if(kind==15.){
    roughness=.69-.341*weather.y;
    albedo*=vec3(.91,.892,.818);
  }else if(timberMaterial && kind==3.){
    albedo=mix(albedo,vec3(.629,.576,.475)*(.913+.172*rough(plane*3.2)),.72);
    albedo*=.793+.244*layers(plane*vec2(1.8,2.1))+.068*speckle;
  }else if(kind==10.||kind==19.||kind==17.||kind==46.)roughness=clamp(sqrt(8./power),.16,.67);
  if(bank||kind==4.||kind==45.){
    float tide=world.y+.031*(variation-.5)+.018*(speckle-.5);
    float wetRim=(1.-smoothstep(.032,.227,tide))*(1.-.48*weather.z);
    albedo*=1.-wetRim*(kind==18.||kind==45.?.055:.157);
    roughness=mix(roughness,.236+.115*variation,.84*wetRim);
    sheen+=.216*wetRim;
    filmWet=max(filmWet,wetRim*.48);
    microGrain=mix(microGrain,variation,wetRim);
  }
  float direct=dot(normalDir,lightDir);
  bool vegetation=foliageMaterial&&(kind==2.||kind==5.||kind==11.||kind==12.||kind==33.||kind==36.||kind==42.||kind==48.||kind==26.||kind==28.);
  vec3 biasDir=wing>.0&&direct<.0?-normalDir:normalDir;
  float shadow=shadowAt(world+biasDir*(vegetation?.0027:.0061)*smoothstep(.2,5.9,focus),.000118+.000132*(1.-abs(direct)));
  float incidence=max(.0,direct);
  float sky=clamp(normalDir.y*.5+.5,.0,1.);
  float edge=pow(1.-clamp(abs(dot(normalDir,view)),.0,1.),5.);
  float backlight=transmission*max(.0,-direct)*(.124+.876*shadow);
  if(wing>.0){
    float side=smoothstep(.0,.32,abs(dot(normalDir,view)));
    float lightness=dot(base,vec3(.299,.587,.114));
    shadow=mix(.66,1.,shadow);
    sky=.55+.32*normalDir.y*side;
    incidence=mix(.42*abs(direct),.84*incidence,side);
    backlight=transmission*max(.0,-direct)*side*(.54+.46*lightness)*shadow;
  }else if(vegetation){
    incidence=.061+.74*max(.0,direct)+.103*sky;
    backlight=transmission*(.143+.92*max(-direct,0.))*(.072+.928*shadow);
    sky=.58+.375*normalDir.y;
    occlusion*=.57+.43*smoothstep(-.051,1.42,world.y);
    float wax=smoothstep(.16,.61,max(albedo.r,albedo.g)-albedo.b);
    albedo=mix(albedo,vec3(dot(albedo,vec3(.31,.58,.11))),.184*wax);
  }
  vec3 ambient=mix(vec3(.091,.116,.127),vec3(.442,.614,.789),sky);
  ambient*=mix(vec3(1.),vec3(.584,.533,.586),twilight);
  vec3 sunlight=mix(vec3(2.57,1.944,1.249),vec3(2.51,1.017,.412),twilight);
  vec3 night=mix(vec3(.055,.097,.177),vec3(.039,.077,.111)+.35*flare,weather.y);
  ambient=mix(ambient,night*(.412+.698*sky),weather.x);
  sunlight=mix(sunlight,mix(vec3(.215,.421,.654),vec3(.087,.178,.279)+flare*.61,weather.y),weather.x);
  vec3 snowLight=mix(vec3(.587,.692,.817),vec3(.117,.189,.309),twilight);
  ambient=mix(ambient,snowLight*(.52+.53*sky),weather.z);
  sunlight=mix(sunlight,mix(vec3(.873,.958,1.059),vec3(.637,.681,.764),twilight),weather.z);
  sunlight=mix(sunlight,vec3(2.092,1.892,1.397),weather.w);
  float sunset=bankLighting.x;
  if(sunset>.0){
    float exposed=smoothstep(-.31,.79,facingDir.y);
    ambient+=sunset*(vec3(.136,.106,.093)+vec3(.137,.163,.206)*exposed)*(vegetation?.62:1.);
    if(timberMaterial||kind==41.){
      float west=max(.0,dot(normalDir,vec3(-.896,.428,.119)));
      float bankLight=exp(-.48*max(.0,world.y))*(1.-.69*sky);
      ambient+=sunset*vec3(.71,.338,.16)*(.96*west+bankLight);
    }
    sunlight*=1.-sunset*(vegetation?.37:.12);
    backlight*=1.-.32*sunset;
  }
  if(weather.y > .001){
    float wet = weather.y * smoothstep(.016,.56,normalDir.y+variation*.29) * (1.-smoothstep(5.,6.53,world.z));
    albedo *= 1.-.19*wet;
    sheen += .186*wet;
  }
  float snowCover=0.;
  float snowDepth=0.;
  if(weather.z>.001&&kind!=20.&&!plumage){
    vec2 driftAt=local.xz+vec2(.49,-.68)*local.y;
    float drift=rough(driftAt*1.94)+.31*(rough(driftAt*9.14)-.5);
    float exposure=mix(facingDir.y,normalDir.y,.23)+.37*(drift-.5)+.137*(variation-.5);
    snowDepth=smoothstep(.193,1.087,exposure+.241*(drift-.37));
    snowCover=weather.z*(kind==21.?1.:smoothstep(.197,.618,exposure));
    if(kind==15.)snowCover*=.677+.247*drift;
    if(bank)snowCover*=smoothstep(.007,.138,world.y+.044*(drift-.5));
    vec3 frost=mix(vec3(.647,.753,.832),vec3(.936,.962,.981),snowDepth);
    albedo=mix(albedo,frost*(.937+.093*speckle+.067*(drift-.5)),snowCover);
    roughness=mix(roughness,.713+.165*snowDepth,snowCover);
    sheen*=1.-.74*snowCover;
    backlight*=1.-snowCover;
  }
  vec2 drift = vec2(time*.052,-.013*time);
  float dappling = rough(world.xz*1.184+drift+world.y*.37);
  float cloud = rough((world.xz+world.y*.37)*.325+drift*.63);
  float openSky = .383+.717*smoothstep(.237,.656,.284*dappling+.716*cloud);
  shadow *= openSky;
  vec3 pigment=toLinear(clamp(albedo,.0,1.));
  float nearGround=exp(-max(.0,world.y)*.87);
  float groundAO=1.-(.324-.17*sky)*exp(-max(.0,world.y)*6.42)*(1.-.4*weather.z);
  occlusion*=groundAO;
  vec3 bounce=mix(vec3(.063,.078,.071),vec3(.089,.111,.15),weather.z)*nearGround*(1.-.926*weather.x);
  vec3 diffuseSky=ambient*(.733+.267*shadow)+bounce;
  vec3 porch=world-vec3(lodge+.345,.902,.047);
  float veranda=bankLighting.y*(1.-smoothstep(2.65,3.51,abs(porch.x)))*(1.-smoothstep(1.34,1.84,abs(porch.z-1.35)));
  float underRoof=veranda*(1.-smoothstep(1.81,2.07,porch.y));
  float deckLight=smoothstep(-.19,.03,porch.y)*(1.-smoothstep(1.89,2.04,porch.y));
  diffuseSky*=1.-underRoof*deckLight*(.63-.39*smoothstep(.12,2.52,porch.z));
  diffuseSky+=underRoof*(1.-deckLight)*vec3(.057,.106,.137)*smoothstep(.55,2.51,porch.z);
  float indirectSnow=snowCover*(.27+.73*snowDepth)*(1.-shadow*incidence);
  diffuseSky+=indirectSnow*vec3(.031,.076,.123)*(.39+.61*sky);
  vec3 color=pigment*(diffuseSky*occlusion+sunlight*(incidence*shadow+backlight));
  float rim=pow(1.-clamp(dot(normalDir,view),.0,1.),2.6)*shadow;
  float grazing=smoothstep(-.19,.64,direct)*(.16+.84*scatter);
  color+=sunlight*rim*grazing*(vegetation?.087:plumage?.115:.046)*(1.-.88*weather.z);
  if(kind==3.)color+=pigment*vec3(.998,.669,.287)*(.27+.73*shadow)*abs(direct)*(1.-weather.x);
  vec3 f0=kind==10.||kind==19.?mix(vec3(.08),pigment,.57):vec3(.014+.037*sheen);
  vec3 sunHighlight=ggxLight(normalDir,view,lightDir,max(.264,roughness),f0);
  float highlightLimit=mix(1.74,vegetation?.163:.63,sunset);
  color+=sunlight*shadow*min(vec3(highlightLimit),sunHighlight)*(.29+.98*sheen)*(1.-.79*weather.y);
  vec3 reflectionDir=reflect(-view,normalDir);
  float polish=1.-roughness;
  float skyOpening=smoothstep(-.17-.32*roughness,.18+.59*roughness,reflectionDir.y);
  vec3 environment=mix(ambient*vec3(.317,.306,.247),ambient*(1.14+.36*sky),skyOpening);
  vec3 fresnel=f0+(max(vec3(polish),f0)-f0)*edge;
  float specularAO=occlusion*(.51+.49*shadow)*(.24+.76*polish);
  color+=environment*fresnel*specularAO*(vegetation?.247:.64+.358*sheen);
  bool teaPiece=fittingMaterial&&(kind==50.||kind==51.||kind==52.);
  if(fittingMaterial && kind==15. && weather.y>.001){
    float seam=rough(vec2(local.x*35.3,local.z*4.23-local.y*3.6));
    float runoff=rough(vec2(local.x*83.2,local.z*10.7-local.y*21.-time*1.73));
    float film=smoothstep(.175,.812,.61*seam+.39*runoff)*weather.y;
    float opening=smoothstep(-.04,.59,reflectionDir.y)*smoothstep(-.04,.39,normalDir.y);
    float wetTile=.154+.846*film;
    float ridge=bankLighting.y*pow(max(.0,dot(reflectionDir,lightDir)),5.);
    color+=vec3(.032,.064,.101)*opening*wetTile*(.271+.729*sky)*(.42+edge+1.68*ridge);
  }
  if(teaPiece){
    vec3 roomLight=textureLod(porchMap,reflectionDir,1.02+roughness*6.34).rgb;
    float reflection=kind==50.?(.064+.62*edge)*filmWet:(kind==52.?.109:.073)+.728*edge;
    vec3 opening=vec3(.292,.431,.545)*smoothstep(-.143,.932,normalDir.x+.479*normalDir.z+.49*normalDir.y);
    vec3 window=vec3(.311,.148,.045)*(.07+.93*max(.0,-normalDir.z))*practical();
    color+=pigment*(opening+window)*occlusion;
    float pane=smoothstep(.316,.467,reflectionDir.x)*smoothstep(-.051,.118,reflectionDir.y)*(1.-smoothstep(.487,.611,reflectionDir.y));
    pane*=.461+.539*smoothstep(.037,.098,abs(fract(reflectionDir.z*2.617)-.5));
    vec3 cold=vec3(.697,.838,1.)*pane;
    color+=reflection*(roomLight*3.09+cold*.972)*occlusion;
    if(kind==52.&&local.y>.03){
      vec2 cup=local.xz-(local.x<.072?vec2(.043,.039):vec2(.1,-.029));
      float radius=length(cup)/.027;
      float depth=1.-smoothstep(.0,1.13,length(cup-.005*view.xz)/.028);
      float caustic=exp(-14.*abs(radius-.856))*smoothstep(-.016,.019,cup.x+.53*cup.y);
      vec3 absorption=exp(-vec3(1.31,2.19,3.72)*(.36+depth));
      vec3 porcelain=vec3(.429,.197,.044)*(.32+.68*practical());
      color=porcelain*absorption*(.67+13.1*cup.y)+vec3(.019,.009,.003);
      color+=vec3(.276,.119,.021)*caustic*practical();
      float fresnel=.021+.72*pow(1.-max(.0,dot(view,normalDir)),4.);
      color+=(roomLight*1.63+cold*.16)*fresnel;
      float tremor=sin(radius*13.9-time*3.2)*exp(-radius*2.);
      vec2 paneAt=cup+.019*view.xz+vec2(.00048*tremor,0.);
      float reflectionLine=abs(paneAt.x+.005+paneAt.y*.37);
      float glimmer=exp(-reflectionLine*429.)*(.45+.43*sin(paneAt.y*107.+.23*tremor));
      color+=vec3(.211,.159,.099)*glimmer*(.65+.35*arrival)*practical();
    }
    if(kind==50.){
      vec3 nearLamp=teaLight-local;
      float alignment=dot(reflectionDir,normalize(nearLamp));
      float shard=(.243+.757*smoothstep(.172,.812,microGrain))*filmWet;
      color+=vec3(1.,.337,.064)*(.38*pow(max(.0,alignment),34.)+1.24*pow(max(.0,alignment),186.))*shard*occlusion*practical();
      color+=vec3(.063,.102,.144)*smoothstep(.012,.196,local.x)*shard*occlusion;
    }
  }else if(filmWet>.0){
    float skyline=smoothstep(.17,.562,reflectionDir.y);
    color+=filmWet*(.236+.764*microGrain)*vec3(.013,.031,.052)*skyline*(.36+edge);
    if(timberMaterial && kind==39.&&reflectionDir.z<-.041){
      vec2 windowHit=local.xy+reflectionDir.xy*max(.0,local.z-.038)/-reflectionDir.z;
      float pane=abs(fract((windowHit.x-.345)/1.362+.5)-.5);
      float lattice=abs(fract(windowHit.x*5.137+.792*microGrain)-.5);
      float light=1.-smoothstep(1.869,2.442,abs(windowHit.x-.345));
      light*=smoothstep(.684,1.68,windowHit.y)*(1.-smoothstep(2.422,2.987,windowHit.y));
      light*=(1.-smoothstep(.339,.477,pane))*(.327+.673*smoothstep(.061,.214,lattice));
      float damp=layers(local.xz*vec2(5.86,2.614)+.131*microGrain);
      float gleam=.157+smoothstep(.319,.729,damp+.093*speckle);
      color+=vec3(.264,.091,.026)*practical()*light*filmWet*gleam*(.13+.379*smoothstep(.361,.71,microGrain));
    }
  }
  for(int lamp = 0; lamp < 8; lamp++){
    if(lights[lamp].w<.001)continue;
    vec3 delta = lights[lamp].xyz - world;
    float near = dot(delta,delta);
    vec3 incoming=delta*inversesqrt(max(near,.000001));
    float wrap = .067+.933*max(.0,dot(normalDir,incoming));
    float source=practical()*lights[lamp].w;
    source*=mix(1.,.24+deckLight*(.65+1.71/(1.+near)),veranda);
    if(timberMaterial&&kind==39.&&veranda>.0&&delta.y>.45&&world.y<${teaOrigin.y}){
      float height=${teaOrigin.y} - world.y;
      vec2 hit=world.xz-vec2(lodge,0.)+delta.xz*height/delta.y;
      vec2 table=vec2(hit.x<.345?-1.213:${teaOrigin.x},${teaOrigin.z});
      vec2 edge=abs(hit-table)-vec2(.622,.357);
      float penumbra=.045+.11*height/delta.y;
      float shade=1.-smoothstep(-penumbra,penumbra,max(edge.x,edge.y));
      source*=1.-.86*veranda*shade*smoothstep(.0,.12,height);
    }
    vec3 radiance=vec3(1.384,.553,.139)*source/(.184+3.67*near);
    color+=radiance*wrap*pigment*occlusion*(kind==52.?.19:1.);
    float indirect=source*(.41+.59*sky)/(.72+1.61*near);
    color+=vec3(.224,.086,.024)*indirect*pigment*occlusion*(teaPiece?.29:1.);
    if(filmWet>.0&&!teaPiece){
      float forward=dot(normalize(delta.xz+vec2(.0001)),normalize(-view.xz+vec2(.0001)));
      float streak=pow(max(.0,forward),59.)*(.21+.79*smoothstep(.339,.662,microGrain));
      float glance=pow(max(.0,dot(reflectionDir,incoming)),13.);
      float pool=glance+.619*streak*smoothstep(.0,.316,delta.y)*smoothstep(.484,.95,normalDir.y);
      color+=vec3(1.,.372,.109)*filmWet*pool*source*.213/(1.+.207*near);
    }
    if(teaPiece||kind==17.||kind==19.||kind==46.||kind==41.)
      color+=min(vec3(2.8),radiance*ggxLight(normalDir,view,incoming,max(.184,roughness),f0))*.67;
  }
  bool receivesWindow=kind==1.||kind==39.||kind==45.||kind==49.||kind==14.||kind==7.;
  if(receivesWindow&&bankLighting.y<1.){
    float windowLight=weather.y*lanterns*exp(-.391*abs(local.z))*(.341+.659*sky);
    color+=vec3(.489,.203,.061)*windowLight*pigment*(.801+.198*speckle)*(1.-bankLighting.y);
  }
  if(receivesWindow&&underRoof>.0){
    float bay=clamp(floor(porch.x/1.36+.5),-1.,1.);
    vec3 towardPane=vec3(1.36*bay,1.10,.0)-porch;
    float falloff=1./(.81+dot(towardPane,towardPane));
    float incidence=.23+.77*max(.0,dot(normalDir,towardPane)*sqrt(falloff));
    float spill=underRoof*practical()*smoothstep(-.11,.06,porch.y)*falloff*incidence;
    color+=vec3(1.87,.883,.294)*spill*pigment*occlusion;
    float returnLight=underRoof*practical()*(1.-deckLight)*smoothstep(1.35,2.38,porch.z);
    color+=vec3(.106,.052,.028)*returnLight*pigment;
  }
  float separation = max(.0,distanceToEye-focus-1.92);
  float horizonFog = 1. - exp(-separation * (.024+.022*haze+.044*weather.y+.026*weather.z));
  float fogAlongWater = exp(-.578*max(.0,world.y)) * haze * .184;
  float fogRoll = rough(world.xz*vec2(.086,.12)+vec2(time*.014,0.));
  float fogBank = fogAlongWater * (.47+.361*fogRoll);
  vec3 mistColor = mix(mix(vec3(.586,.638,.725),lowSky(scatter),.51),skyMist(scatter),max(weather.x,max(weather.z,weather.w)));
  float cloudBelt=exp(-abs(world.y-.372-2.656*fogRoll)*.819)*(.298+haze)*smoothstep(2.,14.,separation);
  float stratus=layers(world.xz*.166+vec2(time*.018,world.y*.874));
  float density=max(horizonFog,fogBank)+(.017+.353*stratus)*cloudBelt;
  float hills=villageDusk*smoothstep(3.,11.,separation);
  if(hills>.0){
    float valley=1.-smoothstep(1.2,4.6,world.y+1.67*(.5-stratus)+1.32*(.5-fogRoll));
    float distanceFog=horizonFog*(.44+.56*smoothstep(11.,36.,separation));
    float lowMist=valley*(.083+.269*stratus)+.29*cloudBelt;
    density=mix(density,distanceFog+(1.-distanceFog)*lowMist,hills);
    vec3 evening=mix(vec3(.376,.412,.491),vec3(.576,.469,.474),.53*scatter+.31*valley);
    mistColor=mix(mistColor,evening,hills);
  }
  color=mix(color,toLinear(mistColor),min(.88,density));
  float sunVeil=(1.-.91*villageDusk)*smoothstep(.0,27.,separation);
  color+=vec3(.154,.098,.045)*pow(toSun,19.)*sunVeil*(1.-weather.x);
  gl_FragColor = vec4(color*echo,vegetation && inMirror<.5?.22:echo);
}`;
