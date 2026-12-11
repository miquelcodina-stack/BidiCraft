# BiDiCraft

motor sandbox 2D lateral basado en TypeScript, Vite y HTML5 Canvas. el proyecto separa los datos de Minecraft del motor: los registros se cargan desde JSON y las imágenes se sirven desde archivos locales.

## requisitos

- Node.js 20 o superior
- npm

## instalación

```bash
npm install
npm run assets:setup
npm run dev
```

el objetivo configurado es Minecraft Java 26.4 "Deep Freeze". el inicializador no sustituye silenciosamente esa versión por otra si los datos de PrismarineJS todavía no la incluyen. para probar el motor con la última versión que sí esté disponible en el paquete:

```bash
npm run assets:setup -- latest
```

también puedes pedir una versión explícita, por ejemplo:

```bash
npm run assets:setup -- 26.1
```

la versión elegida queda escrita en los manifiestos y se muestra en pantalla. **usar una versión anterior sirve para probar la infraestructura, pero no equivale a compatibilidad con 26.4.** al actualizarse `minecraft-data`, `npm update minecraft-data` y `npm run assets:setup` permiten regenerar los datos.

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

la versión utilizable se determina a partir de las versiones realmente incluidas en el paquete `minecraft-data`. el cargador exige que la versión solicitada exista en el repositorio de datos, y nunca etiqueta una versión anterior como si fuera 26.4. los sistemas de juego se incorporarán en las siguientes fases.
