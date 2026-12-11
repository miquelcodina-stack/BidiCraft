import type { AssetManifest } from "../types/assets";
const base=import.meta.env.BASE_URL;
const assetPath=(path:string)=>base+path.replace(/^\/+/, "");
export class AssetManager {
  private readonly images=new Map<string,HTMLImageElement>();
  manifest:AssetManifest|null=null;
  async loadManifest():Promise<AssetManifest>{const response=await fetch(assetPath("assets/manifest.json"));if(!response.ok)throw new Error("Falta assets/manifest.json; ejecuta npm run assets:setup");this.manifest=await response.json() as AssetManifest;return this.manifest}
  async loadTexture(name:string,kind:"block"|"item"|"gui"|"particle"="block"):Promise<HTMLImageElement|null>{
    const key=`${kind}:${name}`;const cached=this.images.get(key);if(cached)return cached;
    const path=this.manifest?.textures[key];if(!path){console.warn(`[BiDiCraft] textura no indexada: ${key}`);return null}
    return new Promise(resolve=>{const image=new Image();image.onload=()=>{this.images.set(key,image);resolve(image)};image.onerror=()=>{console.warn(`[BiDiCraft] textura ausente o dañada: ${path}`);resolve(null)};image.src=assetPath(path)});
  }
  async preload(names:string[],kind:"block"|"item"|"gui"|"particle"="block"):Promise<void>{await Promise.all(names.map(name=>this.loadTexture(name,kind)))}
  get(name:string,kind:"block"|"item"|"gui"|"particle"="block"):HTMLImageElement|undefined{return this.images.get(`${kind}:${name}`)}
}
