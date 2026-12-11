# BiDiCraft

sandbox 2d lateral inspirado en minecraft, construido con typescript, vite y canvas. los datos y las texturas se importan por separado del motor.

## requisitos

- node.js 20 o superior
- npm

## instalación

```bash
npm install
npm run assets:setup
npm run dev
```

el objetivo configurado es minecraft java 26.4 "deep freeze". el inicializador no sustituye silenciosamente esa versión por otra si los datos de prismarinejs todavía no la incluyen. para probar el motor con la última versión disponible:

```bash
npm run assets:setup -- latest
```

también puedes indicar una versión concreta, por ejemplo `npm run assets:setup -- 26.1`. la versión efectiva se guarda en los manifiestos y aparece en pantalla.

## fase 1 — base técnica

- inicialización vite + typescript
- importación de datos y texturas de prismarinejs / assets.mcasset.cloud
- registros dinámicos de bloques, ítems, recetas, entidades, biomas y efectos
- gestor de texturas con caché
- cámara con conversión pantalla/mundo y zoom centrado en cursor
- renderizador canvas con capas y texturas png

## fase 2 — mundo y chunks

- ruido determinista con semilla para que un mundo se pueda regenerar
- altura del terreno con variación a varias escalas
- biomas iniciales: llanuras, bosque, desierto y nieve
- capas de superficie, tierra, piedra y pizarra profunda
- cuevas sencillas y distribución inicial de carbón, hierro y diamante
- árboles generados de forma determinista
- chunks de 16 × 16 bloques, generados al acercarse la cámara
- caché limitada de chunks para no acumular indefinidamente todo el mapa
- movimiento con WASD/flechas, zoom con rueda y tecla R para crear otra semilla

## controles

| control | acción |
|---|---|
| WASD / flechas | mover cámara |
| rueda del ratón | acercar / alejar |
| R | generar un mundo con otra semilla |

## estructura

- `src/data`: registros de minecraft-data
- `src/render`: cámara, assets y canvas renderer
- `src/world`: ruido, generación de terreno y gestión de chunks
- `scripts`: descarga y preparación de assets
- `public/assets`: datos y texturas generados localmente

## fuentes y licencias

- datos: https://github.com/PrismarineJS/minecraft-data
- assets: https://github.com/PrismarineJS/minecraft-assets
- cdn: https://assets.mcasset.cloud/

los assets originales de minecraft pertenecen a sus titulares y están sujetos a sus condiciones de uso. BiDiCraft es un proyecto independiente y no está afiliado a mojang ni microsoft.
