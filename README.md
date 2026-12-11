# BiDiCraft

motor sandbox 2D lateral basado en TypeScript, Vite y HTML5 Canvas. el proyecto separa los datos de Minecraft del motor: los registros se cargan desde JSON y las imágenes se sirven desde archivos locales.

## requisitos

- Node.js 20 o superior
- npm

## instalación

```bash
npm install
npm install --no-save minecraft-data
npm run assets:setup
npm run dev
```

el inicializador selecciona la versión más reciente que el paquete `minecraft-data` instalado conoce. también puedes pedir una versión explícita:

```bash
node scripts/setup-assets.mjs 1.21.4
```

si una versión todavía no está publicada en `minecraft-data`, el script lo indica y no inventa datos. el índice generado queda en `public/assets/manifest.json`; los metadatos JSON se guardan en `public/assets/data/` y las texturas descargadas en `public/assets/textures/`, separadas por bloques, ítems, GUI y partículas.

## fase 1 incluida

- inicialización Vite + TypeScript
- script de importación de datos y texturas de PrismarineJS / assets.mcasset.cloud
- registros dinámicos de bloques, ítems, recetas, entidades, biomas y efectos
- gestor de texturas con caché en memoria y avisos para archivos ausentes
- cámara con conversión pantalla/mundo y zoom centrado en el cursor
- renderizador Canvas con capas frontal/trasera y tiles con imágenes PNG
- controles temporales de cámara: WASD/flechas y rueda del ratón

## fuentes y licencias

- datos: https://github.com/PrismarineJS/minecraft-data
- assets: https://github.com/PrismarineJS/minecraft-assets
- CDN de consulta: https://assets.mcasset.cloud/

los assets originales de minecraft pertenecen a sus respectivos titulares y están sujetos a sus condiciones de uso. BiDiCraft es un proyecto independiente y no está afiliado a Mojang ni Microsoft.

## alcance de versión

la versión utilizable se determina a partir de las versiones realmente incluidas en el paquete `minecraft-data`; no se etiqueta como compatible una versión que el repositorio de datos no contenga. los sistemas de juego se incorporarán en las siguientes fases.