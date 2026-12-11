import {Camera} from "./Camera";
import {AssetManager} from "./AssetManager";
export interface RenderTile {x:number;y:number;texture:string;layer?:"front"|"back"}
export class WorldRenderer {
  private readonly ctx:CanvasRenderingContext2D;
  private readonly tileSize=16;
  constructor(private readonly canvas:HTMLCanvasElement,private readonly camera:Camera,private readonly assets:AssetManager){const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas 2D no disponible");this.ctx=ctx}
  resize(width:number,height:number,dpr=window.devicePixelRatio||1):void{this.canvas.width=Math.floor(width*dpr);this.canvas.height=Math.floor(height*dpr);this.ctx.setTransform(dpr,0,0,dpr,0,0);this.camera.resize(width,height)}
  render(tiles:RenderTile[]):void{
    const c=this.ctx,cam=this.camera,w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    c.clearRect(0,0,w,h);const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,"#78b8d0");sky.addColorStop(1,"#d4e4d0");c.fillStyle=sky;c.fillRect(0,0,w,h);
    const startX=Math.floor(cam.x-w/(2*cam.zoom)/this.tileSize)-1,endX=Math.ceil(cam.x+w/(2*cam.zoom)/this.tileSize)+1;
    const startY=Math.floor(cam.y-h/(2*cam.zoom)/this.tileSize)-1,endY=Math.ceil(cam.y+h/(2*cam.zoom)/this.tileSize)+1;
    for(const tile of tiles){if(tile.x<startX||tile.x>endX||tile.y<startY||tile.y>endY)continue;const p=cam.worldToScreen(tile.x*this.tileSize,tile.y*this.tileSize);const size=this.tileSize*cam.zoom;const image=this.assets.get(tile.texture);c.save();if(tile.layer==="back")c.globalAlpha=.4;if(image)c.drawImage(image,p.x,p.y,size,size);else{c.strokeStyle="#ffffff55";c.lineWidth=1;c.strokeRect(Math.round(p.x),Math.round(p.y),size,size)}c.restore()}
    c.fillStyle="#ffffffcc";c.font="12px ui-monospace,monospace";c.fillText(`cam ${cam.x.toFixed(1)}, ${cam.y.toFixed(1)} · zoom ${cam.zoom.toFixed(2)}x · ${tiles.length} tiles`,12,22);
  }
}