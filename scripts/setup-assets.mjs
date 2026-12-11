import {mkdir,writeFile,readFile} from "node:fs/promises";
import {createRequire} from "node:module";
import path from "node:path";
import process from "node:process";
const require=createRequire(import.meta.url);
const root=process.cwd();const out=path.join(root,"public","assets");const dataOut=path.join(out,"data");const textureOut=path.join(out,"textures");
await Promise.all([mkdir(dataOut,{recursive:true}),mkdir(textureOut,{recursive:true})]);
const packagePath=require.resolve("minecraft-data/package.json");const mcDataRoot=path.dirname(packagePath);
const versions=JSON.parse(await readFile(path.join(mcDataRoot,"data","pc","common","versions.json"),"utf8"));
const requested=process.argv[2]||process.env.MINECRAFT_VERSION||"latest";
const supported=versions.pc.map(v=>v.minecraftVersion);
const version=requested==="latest"?supported.at(-1):requested;
if(!supported.includes(version))throw new Error(`La versión ${version} no existe en la base instalada de minecraft-data. Versiones compatibles recientes: ${supported.slice(-8).join(", ")}`);
const source=path.join(mcDataRoot,"data","pc",version);
const files={blocks:"blocks.json",items:"items.json",recipes:"recipes.json",entities:"entities.json",biomes:"biomes.json",effects:"effects.json"};
const dataIndex={};
for(const [key,file] of Object.entries(files)){
  const from=path.join(source,file);
  try{const json=JSON.parse(await readFile(from,"utf8"));const to=path.join(dataOut,file);await writeFile(to,JSON.stringify(json));dataIndex[key]=`/assets/data/${file}`;console.log(`[data] ${key}: ${Array.isArray(json)?json.length:"ok"}`)}
  catch(error){console.warn(`[data] ${key} no disponible en ${version}: ${error.message}`);dataIndex[key]=null}
}
const blockData=JSON.parse(await readFile(path.join(source,"blocks.json"),"utf8"));
const itemData=JSON.parse(await readFile(path.join(source,"items.json"),"utf8"));
const textureNames=new Set();
for(const block of blockData){textureNames.add(block.name);if(block.name==="grass_block")textureNames.add("grass_block_side");}
for(const item of itemData)textureNames.add(item.name);
for(let i=0;i<10;i++)textureNames.add(`destroy_stage_${i}`);
for(const name of ["water_still","lava_still","fire_0","fire_1","bubble","heart","hunger_full","crosshair"] )textureNames.add(name);
const textureIndex={};const missing=[];
async function download(name,folder="block"){
  const relative=folder==="particle"?`particle/${name}.png`:folder==="gui"?`gui/${name}.png`:`${folder}/${name}.png`;
  const url=`https://assets.mcasset.cloud/${version}/assets/minecraft/textures/${relative}`;
  try{const response=await fetch(url);if(!response.ok)throw new Error(`HTTP ${response.status}`);const bytes=new Uint8Array(await response.arrayBuffer());if(bytes.length<8||bytes[0]!==137||bytes[1]!==80||bytes[2]!==78||bytes[3]!==71)throw new Error("respuesta no PNG");const target=path.join(textureOut,relative);await mkdir(path.dirname(target),{recursive:true});await writeFile(target,bytes);textureIndex[name]=`/assets/textures/${relative}`;return true}
  catch(error){missing.push(name);console.warn(`[texture] ${name}: ${error.message}`);return false}
}
let success=0;for(const name of textureNames){if(await download(name))success++}
for(let i=0;i<10;i++)await download(`destroy_stage_${i}`);
const manifest={version,generatedAt:new Date().toISOString(),data:dataIndex,textures:textureIndex,missingTextures:[...new Set(missing)]};
await writeFile(path.join(out,"manifest.json"),JSON.stringify(manifest,null,2));
await writeFile(path.join(dataOut,"manifest.json"),JSON.stringify({version,data:dataIndex},null,2));
console.log(`Assets preparados para Minecraft ${version}: ${Object.keys(dataIndex).filter(k=>dataIndex[k]).length} registros, ${success} texturas descargadas, ${manifest.missingTextures.length} ausentes`);
console.log("Las texturas no encontradas quedan registradas en public/assets/manifest.json; no se sustituyen por gráficos inventados.");