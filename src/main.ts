import "./style.css";
import {AssetManager} from "./render/AssetManager";
import {Camera} from "./render/Camera";
import {WorldRenderer} from "./render/WorldRenderer";
import {GameRegistries} from "./data/Registry";
import {ChunkManager} from "./world/ChunkManager";
import {Player} from "./world/Player";
const canvasElement=document.querySelector<HTMLCanvasElement>("#game");
const stageElement=document.querySelector<HTMLElement>("#stage");
const loadingElement=document.querySelector<HTMLElement>("#loading");
const statusElement=document.querySelector<HTMLElement>("#asset-status");
if(!canvasElement||!stageElement||!loadingElement||!statusElement)throw new Error("No se pudo inicializar la interfaz");
const canvas=canvasElement;
const stage=stageElement;
const loading=loadingElement;
const status=statusElement;
const assets=new AssetManager();
const camera=new Camera(stage.clientWidth,stage.clientHeight);
const renderer=new WorldRenderer(canvas,camera,assets);
const seed=20261211;
const world=new ChunkManager(seed);
const spawnY=world.getSurfaceAt(0)*16;
const player=new Player(8,spawnY);
camera.x=player.x;camera.y=player.y-70;
const hotbar=["dirt","stone","oak_log","sand"];
let selected=0;
let assetsReady=false;
async function boot():Promise<void>{
  renderer.resize(stage.clientWidth,stage.clientHeight);
  try{
    const manifest=await assets.loadManifest();
    await GameRegistries.load();
    const samples=["grass_block_side","grass_block_top","dirt","stone","oak_log","oak_leaves","sand","snow","deepslate","coal_ore","iron_ore","diamond_ore"];
    await assets.preload(samples);
    const available=samples.filter(name=>assets.get(name)).length;
    assetsReady=true;
    loading.hidden=true;
    status.textContent=`datos ${manifest.version} · ${available}/${samples.length} texturas`;
  }catch(error){
    loading.textContent=error instanceof Error?error.message:String(error);
    status.textContent="assets pendientes · mundo generado";
    console.error("[BiDiCraft]",error);
  }
}
const keys=new Set<string>();
window.addEventListener("keydown",e=>{
  const key=e.key.toLowerCase();keys.add(key);
  if(["arrowleft","arrowright"," "].includes(e.key))e.preventDefault();
  if(["1","2","3","4"].includes(key)){selected=Number(key)-1}
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
function editBlock(event:MouseEvent):void{
  const rect=canvas.getBoundingClientRect();
  const point=camera.screenToWorld(event.clientX-rect.left,event.clientY-rect.top);
  const bx=Math.floor(point.x/16),by=Math.floor(point.y/16);
  const centerX=bx*16+8,centerY=by*16+8;
  if(Math.hypot(centerX-player.x,centerY-(player.y-player.height/2))>88)return;
  if(event.button===0){
    if(world.isSolid(bx,by))world.setBlock(bx,by,null);
  }else if(event.button===2&&!world.isSolid(bx,by)){
    const left=player.x-player.width/2,right=player.x+player.width/2;
    const top=player.y-player.height,bottom=player.y;
    const overlaps=centerX-8<right&&centerX+8>left&&centerY-8<bottom&&centerY+8>top;
    if(!overlaps)world.setBlock(bx,by,hotbar[selected]);
  }
}
canvas.addEventListener("mousedown",editBlock);
canvas.addEventListener("contextmenu",e=>e.preventDefault());
let previous=0;
function frame(time:number):void{
  const dt=Math.min((time-previous)/1000,.05);previous=time;
  player.update(world,{left:keys.has("a")||keys.has("arrowleft"),right:keys.has("d")||keys.has("arrowright"),jump:keys.has(" ")||keys.has("w")||keys.has("arrowup")},dt);
  camera.x+=(player.x-camera.x)*Math.min(1,dt*9);
  camera.y+=(player.y-65-camera.y)*Math.min(1,dt*7);
  const visible=world.getVisibleTiles(camera,stage.clientWidth,stage.clientHeight);
  renderer.render(visible,{x:player.x,y:player.y,width:player.width,height:player.height});
  const base=`semilla ${seed} · chunks ${world.loadedChunkCount} · ${visible.length} bloques · bloque ${selected+1}/4`;
  if(assetsReady)status.textContent=base;
  requestAnimationFrame(frame);
}
canvas.addEventListener("wheel",e=>{
  e.preventDefault();const rect=canvas.getBoundingClientRect();
  camera.zoomAt(e.deltaY,e.clientX-rect.left,e.clientY-rect.top);
},{passive:false});
const observer=new ResizeObserver(()=>renderer.resize(stage.clientWidth,stage.clientHeight));
observer.observe(stage);
void boot();
requestAnimationFrame(frame);
