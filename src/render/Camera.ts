export class Camera {
  x=0;y=0;zoom=2;readonly minZoom=0.5;readonly maxZoom=5;
  constructor(public viewportWidth:number,public viewportHeight:number){}
  resize(width:number,height:number):void{this.viewportWidth=width;this.viewportHeight=height}
  screenToWorld(x:number,y:number):{x:number;y:number}{return{x:(x-this.viewportWidth/2)/this.zoom+this.x,y:(y-this.viewportHeight/2)/this.zoom+this.y}}
  worldToScreen(x:number,y:number):{x:number;y:number}{return{x:(x-this.x)*this.zoom+this.viewportWidth/2,y:(y-this.y)*this.zoom+this.viewportHeight/2}}
  move(dx:number,dy:number):void{this.x+=dx/this.zoom;this.y+=dy/this.zoom}
  zoomAt(delta:number,screenX:number,screenY:number):void{const before=this.screenToWorld(screenX,screenY);this.zoom=Math.min(this.maxZoom,Math.max(this.minZoom,this.zoom*(delta<0?1.12:1/1.12)));const after=this.screenToWorld(screenX,screenY);this.x+=before.x-after.x;this.y+=before.y-after.y}
}