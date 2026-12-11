import {mkdir,writeFile,readFile} from "node:fs/promises";
import {createRequire} from "node:module";
import path from "node:path";
import process from "node:process";
const require=createRequire(import.meta.url);
const root=process.cwd();const out=path.join(root,"public","assets");const dataOut=path.join(out,"data");const textureOut=path.join(out,"textures");
await Promise.all([mkdir(dataOut,{recursive:true}),mkdir(textureOut,{recursive:true})]);
const packagePath=require.resolve("minecraft-data/package.json");const mcDataRoot=path.dirname(packagePath);
const supported=JSON.parse(await readFile(path.join(mcDataRoot,"data","pc","common","versions.json"),"utf8"));
const requested=process.argv[2]||process.env.MINECRAFT_VERSION||"26.4";
const version=requested==="latest"?supported.at(-1):requested;
if(!version||!supported.includes(version))throw new Error(`La versión ${requested} no está incluida en minecraft-data. Versiones compatibles recientes: ${supported.slice(-8).join(", ")}. No se descargan datos de otra versión de forma silenciosa.`);
const source=path.join(mcDataRoot,"data","pc",version);
const files={blocks:"blocks.json",items:"items.json",recipes:"recipes.json",entities:"entities.json",biomes:"biomes.json",effects:"effects.json"};
const dataIndex={};
for(const [key,file] of Object.entries(files)){
  try{const json=JSON.parse(await readFile(path.join(source,file),"utf8"));await writeFile(path.join(dataOut,file),JSON.stringify(json));dataIndex[key]=`/assets/data/${file}`;console.log(`[data] ${key}: ${Array.isArray(json)?json.length:"ok"}`)}
  catch(error){console.warn(`[data] ${key} no disponible en ${version}: ${error.message}`);dataIndex[key]=null}
}
if(!dataIndex.blocks||!dataIndex.items)throw new Error(`minecraft-data no contiene los registros esenciales de bloques e ítems para ${version}`);
const blockData=JSON.parse(await readFile(path.join(source,"blocks.json"),"utf8"));
const itemData=JSON.parse(await readFile(path.join(source,"items.json"),"utf8"));
const textureIndex={};const missing=[];
async function download(name,folder){
  const relative=`${folder}/${name}.png`;
  const url=`https://assets.mcasset.cloud/${version}/assets/minecraft/textures/${relative}`;
  try{
    const response=await fetch(url);if(!response.ok)throw new Error(`HTTP ${response.status}`);
    const bytes=new Uint8Array(await response.arrayBuffer());
    if(bytes.length<8||bytes[0]!==137||bytes[1]!==80||bytes[2]!==78||bytes[3]!==71)throw new Error("respuesta no PNG");
    const target=path.join(textureOut,relative);await mkdir(path.dirname(target),{recursive:true});await writeFile(target,bytes);
    textureIndex[`${folder}:${name}`]=`/assets/textures/${relative}`;return true;
  }catch(error){missing.push(`${folder}:${name}`);console.warn(`[texture] ${folder}/${name}: ${error.message}`);return false}
}
let downloaded=0;
const blockNames=new Set(blockData.map(b=>b.name));
for(const name of blockNames)if(await download(name,"block"))downloaded++;
for(const name of ["grass_block_side","grass_block_top","water_still","lava_still","fire_0","fire_1"])if(!textureIndex[`block:${name}`]&&await download(name,"block"))downloaded++;
for(const name of new Set(itemData.map(i=>i.name)))if(await download(name,"item"))downloaded++;
for(let i=0;i<10;i++)if(await download(`destroy_stage_${i}`,"block"))downloaded++;
for(const name of ["particle","critical_hit","enchanted_hit","flame","smoke","snowflake","bubble"])if(await download(name,"particle"))downloaded++;
for(const name of ["widgets","icons","bars","slots","inventory"])if(await download(name,"gui"))downloaded++;
const manifest={version,generatedAt:new Date().toISOString(),data:dataIndex,textures:textureIndex,missingTextures:[...new Set(missing)]};
await writeFile(path.join(out,"manifest.json"),JSON.stringify(manifest,null,2));
await writeFile(path.join(dataOut,"manifest.json"),JSON.stringify({version,data:dataIndex},null,2));
console.log(`Assets de Minecraft ${version}: ${Object.keys(dataIndex).filter(k=>dataIndex[k]).length} registros, ${downloaded} PNG descargados, ${manifest.missingTextures.length} ausentes`);
console.log("Los archivos ausentes quedan registrados y generan warnings; nunca se sustituyen por texturas procedurales.");