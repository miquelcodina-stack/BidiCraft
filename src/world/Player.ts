import type {ChunkManager} from "./ChunkManager";
export interface PlayerInput {left:boolean;right:boolean;jump:boolean}
export class Player {
  x:number;y:number;vx=0;vy=0;grounded=false;
  readonly width=10;readonly height=28;
  private jumpWasDown=false;
  constructor(x:number,y:number){this.x=x;this.y=y}
  private collides(world:ChunkManager,x:number,y:number):boolean{
    const left=Math.floor((x-this.width/2)/16),right=Math.floor((x+this.width/2-.01)/16);
    const top=Math.floor((y-this.height)/16),bottom=Math.floor((y-.01)/16);
    for(let bx=left;bx<=right;bx++)for(let by=top;by<=bottom;by++)if(world.isSolid(bx,by))return true;
    return false;
  }
  update(world:ChunkManager,input:PlayerInput,dt:number):void{
    const acceleration=1050,maxSpeed=115,friction=900,gravity=850;
    if(input.left)this.vx-=acceleration*dt;
    if(input.right)this.vx+=acceleration*dt;
    if(!input.left&&!input.right)this.vx*=Math.max(0,1-friction*dt/Math.max(1,Math.abs(this.vx)));
    this.vx=Math.max(-maxSpeed,Math.min(maxSpeed,this.vx));
    if(input.jump&&!this.jumpWasDown&&this.grounded){this.vy=-310;this.grounded=false}
    this.jumpWasDown=input.jump;
    this.vy=Math.min(520,this.vy+gravity*dt);
    const moveX=this.vx*dt,stepsX=Math.max(1,Math.ceil(Math.abs(moveX)/4));
    for(let i=0;i<stepsX;i++){const dx=moveX/stepsX;if(!this.collides(world,this.x+dx,this.y))this.x+=dx;else{this.vx=0;break}}
    const moveY=this.vy*dt,stepsY=Math.max(1,Math.ceil(Math.abs(moveY)/4));this.grounded=false;
    for(let i=0;i<stepsY;i++){const dy=moveY/stepsY;if(!this.collides(world,this.x,this.y+dy))this.y+=dy;else{if(dy>0)this.grounded=true;this.vy=0;break}}
  }
}
