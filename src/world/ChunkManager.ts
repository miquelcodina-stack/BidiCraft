import {WorldGenerator} from "./WorldGenerator";
import type {Camera} from "../render/Camera";
import type {RenderTile} from "../render/WorldRenderer";
export class ChunkManager {
  private readonly generator:WorldGenerator;
  private readonly chunks=new Map<number,RenderTile[]>();
  readonly chunkSize:number;
  constructor(seed:number,chunkSize=16){this.generator=new WorldGenerator({seed,chunkSize});this.chunkSize=chunkSize}
  getVisibleTiles(camera:Camera,width:number,height:number,tileSize=16):RenderTile[]{
    const halfW=width/(2*camera.zoom),halfH=height/(2*camera.zoom);
    const minBlock=Math.floor((camera.x-halfW)/tileSize)-2,maxBlock=Math.ceil((camera.x+halfW)/tileSize)+2;
    const minChunk=Math.floor(minBlock/this.chunkSize),maxChunk=Math.floor(maxBlock/this.chunkSize);
    const tiles:RenderTile[]=[];
    for(let cx=minChunk;cx<=maxChunk;cx++){
      let chunk=this.chunks.get(cx);
      if(!chunk){chunk=this.generator.generateChunk(cx).tiles;this.chunks.set(cx,chunk)}
      tiles.push(...chunk);
    }
    // Keep a small cache around the camera rather than retaining the entire explored world.
    for(const key of this.chunks.keys())if(key<minChunk-5||key>maxChunk+5)this.chunks.delete(key);
    return tiles.filter(tile=>tile.y*tileSize>=camera.y-halfH-tileSize*2&&tile.y*tileSize<=camera.y+halfH+tileSize*2);
  }
  get loadedChunkCount():number{return this.chunks.size}
}
