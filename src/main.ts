import "./style.css";
import {AssetManager} from "./render/AssetManager";
import {Camera} from "./render/Camera";
import {WorldRenderer} from "./render/WorldRenderer";
import {GameRegistries} from "./data/Registry";
import {ChunkManager} from "./world/ChunkManager";
const canvas=document.querySelector<HTMLCanvasElement>("#game");
const stage=document.querySelector<HTMLElement>("#stage");
const loading=document.querySelector<HTMLElement>("#loading");
const status=document.querySelector<HTMLElement>("#asset-status");
if(!canvas||!stage||!loading||!status)throw new Error("No se pudo inicializar la interfaz");
const assets=new AssetManager();
const camera=new Camera(stage.clientWidth,stage.clientHeight);
camera.y=8*16;
const renderer=new WorldRenderer(canvas,camera,assets);
let seed=20261211;
let chunks=new ChunkManager(seed);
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
    status.textContent=`datos ${manifest.version} · ${available}/${samples.length} texturas · semilla ${seed}`;
    loading.hidden=true;
  }catch(error){
    loading.textContent=error instanceof Error?error.message:String(error);
    status.textContent="assets pendientes · mundo generado";
    console.error("[BiDiCraft]",error);
  }
}
const keys=new Set<string>();
window.addEventListener("keydown",e=>{
  const key=e.key.toLowerCase();
  keys.add(key);
  if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(e.key))e.preventDefault();
  if(key==="r"){
    seed=Math.floor(Math.random()*2147483647);
    chunks=new ChunkManager(seed);
    status.textContent=`semilla ${seed} · mundo regenerado`;
  }
});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
let previous=0;
function frame(time:number):void{
  const dt=Math.min((time-previous)/1000,.05);previous=time;
  const speed=260*dt;
  if(keys.has("a")||keys.has("arrowleft"))camera.move(-speed,0);
  if(keys.has("d")||keys.has("arrowright"))camera.move(speed,0);
  if(keys.has("w")||keys.has("arrowup"))camera.move(0,-speed);
  if(keys.has("s")||keys.has("arrowdown"))camera.move(0,speed);
  const visible=chunks.getVisibleTiles(camera,stage.clientWidth,stage.clientHeight);
  renderer.render(visible);
  if(assetsReady)status.textContent=`semilla ${seed} · chunks ${chunks.loadedChunkCount} · ${visible.length} bloques`;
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
