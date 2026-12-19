const point = (across = 0, height = 0, depth = 0) => new THREE.Vector3(across, height, depth);
const up = point(0, 1, 0);

let random = stream(462182);
const pick = options => options[floor(random(0, options.length))];
const radial = (angle, radius, height = 0) => point(sin(angle) * radius, height, cos(angle) * radius);
const along = (first, last, amount) => first.clone().lerp(last, amount);
const tint = (pigment, amount) => pigment.map(channel => channel * amount);
const blend = (first, last, amount) => first.map((channel, index) => mix(channel, last[index], amount));
const rgb = hex => [(hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
const noiseBytes = Uint8Array.from({ length: 65536 }, () => floor(random(0, 256)));

function noise(across, depth) {
  const left = floor(across);
  const top = floor(depth);
  const sample = (column, row) => noiseBytes[(column & 255) + (row & 255) * 256] / 255;
  const horizontal = smooth(0, 1, across - left);
  return mix(mix(sample(left, top), sample(left + 1, top), horizontal),
    mix(sample(left, top + 1), sample(left + 1, top + 1), horizontal), smooth(0, 1, depth - top));
}

const surface = {
  stone: 0, timber: 1, leaf: 2, canvas: 3, bark: 4, reed: 5, flame: 6,
  rope: 7, silk: 8, mountain: 9, metal: 10, petal: 11, grass: 12, thatch: 13,
  plaster: 14, slate: 15, window: 16, porcelain: 17, sand: 18, bronze: 19,
  ice: 20, snow: 21, brass: 22, foam: 23, paper: 24, feather: 25,
  canopy: 26, cherry: 27, scarlet: 28, wick: 29, slope: 30, banner: 31, inscription: 32, reedLeaf: 33, koi: 34,
  hillside: 35, foliage: 36, paddy: 37, cataract: 38,
  decking: 39, endgrain: 40, ashlar: 41, lotus: 42, floatPaper: 43, down: 44,
  cedarPost: 45, tea: 46, brocade: 47, needles: 48, reedMat: 49,
  wetWood: 50, pottery: 51, brew: 52, linen: 53, fishingNet: 54,
  lacquer: 55, paving: 56,
};

const surfaceFamilies = {
  terrain: [surface.stone,surface.mountain,surface.sand,surface.slope,surface.koi,surface.hillside,surface.paddy,surface.ashlar],
  foliage: [surface.leaf,surface.reed,surface.petal,surface.grass,surface.foam,surface.feather,surface.canopy,surface.cherry,surface.scarlet,
    surface.reedLeaf,surface.foliage,surface.cataract,surface.lotus,surface.floatPaper,surface.down,surface.needles],
  timber: [surface.timber,surface.canvas,surface.bark,surface.rope,surface.silk,surface.metal,surface.thatch,surface.banner,surface.decking,surface.endgrain,surface.cedarPost],
  fittings: [surface.flame,surface.plaster,surface.slate,surface.window,surface.porcelain,surface.bronze,surface.ice,surface.snow,surface.brass,
    surface.paper,surface.wick,surface.inscription,surface.tea,surface.brocade,surface.reedMat,surface.wetWood,surface.pottery,surface.brew,
    surface.linen,surface.fishingNet,surface.lacquer,surface.paving],
};
const familyIndex = new Uint8Array(Object.keys(surface).length);
Object.values(surfaceFamilies).forEach((kinds,group)=>{
  for (const kind of kinds) familyIndex[kind]=group;
});

function groupSurfaces(geometry,materials) {
  const indices = geometry.index.array;
  const details = geometry.attributes.details.array;
  const counts = new Uint32Array(materials.length);
  for (let offset=0;offset<indices.length;offset+=3) counts[familyIndex[details[indices[offset]*4]]]+=3;
  const single = counts.indexOf(indices.length);
  if (single>=0) return materials[single];
  let start=0;
  for (let group=0;group<counts.length;group++) {
    const count=counts[group];
    if (!count) continue;
    geometry.addGroup(start,count,group);
    counts[group]=start;
    start+=count;
  }
  const sorted = new indices.constructor(indices.length);
  for (let offset=0;offset<indices.length;offset+=3) {
    const group=familyIndex[details[indices[offset]*4]];
    const write=counts[group];
    sorted[write]=indices[offset];
    sorted[write+1]=indices[offset+1];
    sorted[write+2]=indices[offset+2];
    counts[group]+=3;
  }
  geometry.index.array=sorted;
  return materials;
}

class Shapes {
  positions = [];
  shades = [];
  details = [];
  indices = [];
  joins = [];

  vertex(position, color, kind, across = 0, rise = 0, motion = 0) {
    this.positions.push(position.x, position.y, position.z);
    this.shades.push(color[0], color[1], color[2]);
    this.details.push(kind, across, rise, motion);
    return this.positions.length / 3 - 1;
  }

  quad(first, second, third, fourth) {
    this.indices.push(first, second, third, first, third, fourth);
  }

  sheet(columns, rows, sample, color, kind, movement = 0) {
    const offset = this.positions.length / 3;
    for (let row = 0; row <= rows; row++) {
      const rise = row / rows;
      for (let column = 0; column <= columns; column++) {
        const across = column / columns;
        const pos = sample(across, rise);
        const shade = typeof color === "function" ? color(across, rise, pos) : color;
        const wind = typeof movement === "function" ? movement(across, rise) : movement;
        this.vertex(pos, shade, kind, across, rise, wind);
        if (column < columns && row < rows) {
          const corner = offset + row * (columns + 1) + column;
          this.quad(corner, corner + 1, corner + columns + 2, corner + columns + 1);
        }
      }
      if (columns>=8) {
        const left = offset+row*(columns+1);
        const right = left+columns;
        if (abs(this.positions[3*left]-this.positions[3*right])+abs(this.positions[3*left+1]-this.positions[3*right+1])+abs(this.positions[3*left+2]-this.positions[3*right+2])<.000001) this.joins.push(left,right);
      }
    }
  }

  tube(path, radius, color, kind = surface.timber, sides = 7, caps = true, wind = 0) {
    const start = this.positions.length / 3;
    const last = path.length - 1;
    let axis;
    let length = 0;
    for (let step = 0; step <= last; step++) {
      const center = path[step];
      const direction = path[min(last, step + 1)].clone().sub(path[max(0, step - 1)]).normalize();
      if (!axis) axis = abs(direction.y) < 0.93 ? up.clone() : point(1);
      const right = direction.clone().cross(axis).normalize();
      axis = right.clone().cross(direction).normalize();
      if (step > 0) length += center.distanceTo(path[step - 1]);
      const width = typeof radius === "function" ? radius(step / last) : radius;
      const shade = typeof color === "function" ? color(step / last) : color;
      for (let side = 0; side < sides; side++) {
        const angle = tau * side / sides;
        const pos = center.clone().addScaledVector(right, width * cos(angle)).addScaledVector(axis, width * sin(angle));
        const corner = this.vertex(pos, shade, kind, side / sides, length, wind * step / last);
        const next = start + step * sides + (side + 1) % sides;
        if (step < last) this.quad(corner, next, next + sides, corner + sides);
      }
    }
    if (!caps) return;
    for (const step of [0, last]) {
      let center = start + step * sides;
      if (sides>=8) {
        const edge = center;
        center = this.positions.length/3;
        for(let side=0;side<sides;side++){
          const index=edge+side;
          const shade=this.shades.slice(3*index,3*index+3);
          this.vertex(point().fromArray(this.positions,index*3),shade,kind,side/sides,step?length:0,step?wind:0);
        }
      }
      for (let side = 1; side < sides - 1; side++) {
        if (step) this.indices.push(center, center + side, center + side + 1);
        else this.indices.push(center, center + side + 1, center + side);
      }
    }
  }

  rod(first, last, radius, color, kind, sides) {
    this.tube([first, last], radius, color, kind, sides);
  }

  oval(center, width, height, depth, color, kind, segments = 10, rows = 7, wind = 0) {
    this.sheet(segments, rows, (across, rise) => {
      const angle = across * tau;
      const ring = sin(rise * PI);
      return point(center.x + width * cos(angle) * ring, center.y - height * cos(rise * PI),
        center.z + depth * sin(angle) * ring);
    }, color, kind, wind);
  }

  mesh(material) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.positions), 3));
    geometry.setAttribute("pigment", new THREE.BufferAttribute(new Float32Array(this.shades), 3));
    geometry.setAttribute("details", new THREE.BufferAttribute(new Float32Array(this.details), 4));
    geometry.setIndex(this.indices);
    geometry.computeVertexNormals();
    const normals=geometry.attributes.normal;
    const tangent=point(), other=point();
    for(let index=0;index<this.joins.length;index+=2){
      const left=this.joins[index], right=this.joins[index+1];
      tangent.fromBufferAttribute(normals,left).add(other.fromBufferAttribute(normals,right)).normalize();
      normals.setXYZ(left,tangent.x,tangent.y,tangent.z);
      normals.setXYZ(right,tangent.x,tangent.y,tangent.z);
    }
    this.joins=[];
    geometry.computeBoundingSphere();
    this.positions = [];
    this.shades = [];
    this.details = [];
    this.indices = [];
    return new THREE.Mesh(geometry, Array.isArray(material) ? groupSurfaces(geometry,material) : material);
  }
}

function curve(first, middle, last, count = 10) {
  return Array.from({ length: count + 1 }, (_, step) => {
    const part = step / count;
    return along(along(first, middle, part), along(middle, last, part), part);
  });
}
