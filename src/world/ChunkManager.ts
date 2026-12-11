import {WorldGenerator} from "./WorldGenerator";
import type {Camera} from "../render/Camera";
import type {RenderTile} from "../render/WorldRenderer";
export class ChunkManager {
  private readonly generator:WorldGenerator;
  private readonly chunks=new Map<number,Map<string,RenderTile>>();
  readonly chunkSize:number;
  constructor(seed:number,chunkSize=16){this.generator=new WorldGenerator({seed,chunkSize});this.chunkSize=chunkSize}
  private key(x:number,y:number):string{return `${x},${y}`}
  private ensureChunk(chunkX:number):Map<string,RenderTile>{
    let chunk=this.chunks.get(chunkX);
    if(!chunk){chunk=new Map();for(const tile of this.generator.generateChunk(chunkX).tiles)chunk.set(this.key(tile.x,tile.y),tile);this.chunks.set(chunkX,chunk)}
    return chunk;
  }
  getTile(x:number,y:number):RenderTile|undefined{return this.ensureChunk(Math.floor(x/this.chunkSize)).get(this.key(x,y))}
  isSolid(x:number,y:number):boolean{return this.getTile(x,y)!==undefined}
  setBlock(x:number,y:number,texture:string|null):void{
    const chunk=this.ensureChunk(Math.floor(x/this.chunkSize)),key=this.key(x,y);
    if(texture===null)chunk.delete(key);else chunk.set(key,{x,y,texture});
  }
  getSurfaceAt(x:number):number{
    const chunk=this.ensureChunk(Math.floor(x/this.chunkSize));
    for(let y=-8;y<80;y++)if(chunk.has(this.key(x,y)))return y;
    return 12;
  }
  getVisibleTiles(camera:Camera,width:number,height:number,tileSize=16):RenderTile[]{
    const halfW=width/(2*camera.zoom),halfH=height/(2*camera.zoom);
    const minBlock=Math.floor((camera.x-halfW)/tileSize)-2,maxBlock=Math.ceil((camera.x+halfW)/tileSize)+2;
    const minChunk=Math.floor(minBlock/this.chunkSize),maxChunk=Math.floor(maxBlock/this.chunkSize);
    const tiles:RenderTile[]=[];
    for(let cx=minChunk;cx<=maxChunk;cx++)tiles.push(...this.ensureChunk(cx).values());
    for(const key of this.chunks.keys())if(key<minChunk-5||key>maxChunk+5)this.chunks.delete(key);
    return tiles.filter(tile=>tile.y*tileSize>=camera.y-halfH-tileSize*2&&tile.y*tileSize<=camera.y+halfH+tileSize*2);
  }
  get loadedChunkCount():number{return this.chunks.size}
}
