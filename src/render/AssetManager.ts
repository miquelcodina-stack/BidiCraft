import type { AssetManifest } from "../types/assets";
export class AssetManager {
  private readonly images=new Map<string,HTMLImageElement>();
  manifest:AssetManifest|null=null;
  async loadManifest():Promise<AssetManifest>{const response=await fetch("/assets/manifest.json");if(!response.ok)throw new Error("Falta /assets/manifest.json; ejecuta npm run assets:setup");this.manifest=await response.json() as AssetManifest;return this.manifest}
  async loadTexture(name:string):Promise<HTMLImageElement|null>{
    const cached=this.images.get(name);if(cached)return cached;
    const path=this.manifest?.textures[name];if(!path){console.warn(`[BiDiCraft] textura no indexada: ${name}`);return null}
    return new Promise(resolve=>{const image=new Image();image.onload=()=>{this.images.set(name,image);resolve(image)};image.onerror=()=>{console.warn(`[BiDiCraft] textura ausente o dañada: ${path}`);resolve(null)};image.src=path});
  }
  async preload(names:string[]):Promise<void>{await Promise.all(names.map(name=>this.loadTexture(name)))}
  get(name:string):HTMLImageElement|undefined{return this.images.get(name)}
}