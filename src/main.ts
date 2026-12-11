import "./style.css";
import {AssetManager} from "./render/AssetManager";
import {Camera} from "./render/Camera";
import {WorldRenderer,type RenderTile} from "./render/WorldRenderer";
import {GameRegistries} from "./data/Registry";
const canvas=document.querySelector<HTMLCanvasElement>("#game");const stage=document.querySelector<HTMLElement>("#stage");const loading=document.querySelector<HTMLElement>("#loading");const status=document.querySelector<HTMLElement>("#asset-status");
if(!canvas||!stage||!loading||!status)throw new Error("No se pudo inicializar la interfaz");
const assets=new AssetManager();const camera=new Camera(stage.clientWidth,stage.clientHeight);const renderer=new WorldRenderer(canvas,camera,assets);
const tiles:RenderTile[]=[];
async function boot():Promise<void>{
  renderer.resize(stage.clientWidth,stage.clientHeight);
  try{
    const manifest=await assets.loadManifest();
    await GameRegistries.load();
    const samples=["grass_block_side","grass_block_top","dirt","stone","oak_log","oak_leaves","sand","water_still","coal_ore","iron_ore"];
    await assets.preload(samples);
    const available=samples.filter(name=>assets.get(name));
    if(available.length===0)throw new Error("El índice está cargado, pero no se pudieron abrir las texturas de muestra");
    for(let x=-28;x<29;x++){tiles.push({x,y:5,texture:"grass_block_side"});for(let y=6;y<12;y++)tiles.push({x,y,texture:"dirt"});if(x%8===0){tiles.push({x,y:4,texture:"oak_log"});tiles.push({x,y:3,texture:"oak_leaves"});tiles.push({x:x-1,y:3,texture:"oak_leaves"});tiles.push({x:x+1,y:3,texture:"oak_leaves"})}}
    for(let x=-25;x<25;x+=7)tiles.push({x,y:2,texture:"stone",layer:"back"});
    status.textContent=`datos ${manifest.version} · ${available.length}/${samples.length} texturas`;
    loading.hidden=true;renderer.render(tiles);
  }catch(error){loading.textContent=error instanceof Error?error.message:String(error);status.textContent="assets pendientes";console.error("[BiDiCraft]",error)}
}
const keys=new Set<string>();window.addEventListener("keydown",e=>{keys.add(e.key.toLowerCase());if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault()});window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
let previous=0;function frame(time:number):void{const dt=Math.min((time-previous)/1000,.05);previous=time;const speed=260*dt;if(keys.has("a")||keys.has("arrowleft"))camera.move(-speed,0);if(keys.has("d")||keys.has("arrowright"))camera.move(speed,0);if(keys.has("w")||keys.has("arrowup"))camera.move(0,-speed);if(keys.has("s")||keys.has("arrowdown"))camera.move(0,speed);renderer.render(tiles);requestAnimationFrame(frame)}
canvas.addEventListener("wheel",e=>{e.preventDefault();const rect=canvas.getBoundingClientRect();camera.zoomAt(e.deltaY,e.clientX-rect.left,e.clientY-rect.top)},{passive:false});
const observer=new ResizeObserver(()=>renderer.resize(stage.clientWidth,stage.clientHeight));observer.observe(stage);void boot();requestAnimationFrame(frame);