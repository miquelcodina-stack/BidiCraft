import {Noise} from "./Noise";
import type {RenderTile} from "../render/WorldRenderer";
export interface WorldConfig {seed:number;chunkSize?:number;worldDepth?:number}
export interface GeneratedChunk {x:number;tiles:RenderTile[];surface:number[]}
type Biome="plains"|"forest"|"desert"|"snow";
export class WorldGenerator {
  readonly seed:number;readonly chunkSize:number;readonly worldDepth:number;
  private readonly noise:Noise;
  constructor(config:WorldConfig){this.seed=config.seed|0;this.chunkSize=config.chunkSize??16;this.worldDepth=config.worldDepth??56;this.noise=new Noise(this.seed)}
  private terrainHeight(x:number):number{
    const broad=this.noise.sample(x,0,92,1),medium=this.noise.sample(x,0,31,2),detail=this.noise.sample(x,0,11,3);
    return Math.floor(9+(broad-.5)*12+(medium-.5)*7+(detail-.5)*2);
  }
  private biomeAt(x:number):Biome{
    const temperature=this.noise.sample(x,700,180,4),humidity=this.noise.sample(x,900,130,5);
    if(temperature<.29)return "snow";
    if(temperature>.68&&humidity<.42)return "desert";
    if(humidity>.61)return "forest";
    return "plains";
  }
  generateChunk(chunkX:number):GeneratedChunk{
    const tiles:RenderTile[]=[],surface:number[]=[],start=chunkX*this.chunkSize;
    for(let localX=0;localX<this.chunkSize;localX++){
      const x=start+localX,top=this.terrainHeight(x),biome=this.biomeAt(x);
      surface.push(top);
      const surfaceTexture=biome==="desert"?"sand":biome==="snow"?"snow":"grass_block_side";
      const filler=biome==="desert"?"sand":"dirt";
      tiles.push({x,y:top,texture:surfaceTexture});
      if(biome!=="desert"&&biome!=="snow")tiles.push({x,y:top-1,texture:"grass_block_top",layer:"back"});
      for(let y=top+1;y<=this.worldDepth;y++){
        const depth=y-top;
        const cave=this.noise.sample(x*1.17,y*1.13,8,17);
        if(depth>5&&cave>.79)continue;
        let texture=depth<4?filler:depth>36?"deepslate":"stone";
        const ore=this.noise.hash(x,y,23);
        if(depth>7&&ore>.986)texture="diamond_ore";
        else if(depth>5&&ore>.965)texture="iron_ore";
        else if(depth>3&&ore>.94)texture="coal_ore";
        tiles.push({x,y,texture});
      }
      // Sparse deterministic surface features, placed only in forest/plains.
      const treeRoll=this.noise.hash(x,top,31);
      if((biome==="forest"&&treeRoll>.83)||(biome==="plains"&&treeRoll>.985)){
        const height=3+Math.floor(this.noise.hash(x,top,32)*3);
        for(let i=1;i<=height;i++)tiles.push({x,y:top-i,texture:"oak_log"});
        const crown=top-height;
        for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=1;dy++){
          if(Math.abs(dx)+Math.abs(dy)>3)continue;
          if(this.noise.hash(x+dx,crown+dy,33)>.13)tiles.push({x:x+dx,y:crown+dy,texture:"oak_leaves"});
        }
      }
    }
    return{x:chunkX,tiles,surface};
  }
}
