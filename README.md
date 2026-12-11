# BiDiCraft

sandbox 2d lateral inspirado en minecraft, construido con typescript, vite y canvas. los datos y las texturas se importan por separado del motor.

## instalación

```bash
npm install
npm run assets:setup
npm run dev
```

el objetivo configurado es minecraft java 26.4 "deep freeze". si prismarinejs todavía no incluye esa versión, el inicializador no la sustituye silenciosamente. para probar el motor con la última versión disponible:

```bash
npm run assets:setup -- latest
```

## sistemas implementados

### fase 1 — base técnica
- inicialización vite + typescript
- importación de datos y texturas de prismarinejs / assets.mcasset.cloud
- registros dinámicos de bloques, ítems, recetas, entidades, biomas y efectos
- gestor de texturas con caché
- cámara y renderizador canvas

### fase 2 — mundo procedural
- terreno determinista basado en semilla
- llanuras, bosques, desiertos y zonas nevadas
- cuevas, árboles, carbón, hierro y diamante
- chunks de 16 × 16 con caché limitada

### fase 3 — jugador e interacción
- jugador con gravedad, aceleración, fricción y salto
- colisiones con bloques y suelo
- cámara que sigue al jugador
- romper bloques con clic izquierdo
- colocar bloques con clic derecho
- selección de bloque con teclas 1–4
- alcance limitado para interactuar con el mundo
- el mundo mantiene una semilla fija durante la partida; no hay atajo para regenerarlo

## controles

| control | acción |
|---|---|
| A / D o flechas izquierda/derecha | caminar |
| espacio / W / flecha arriba | saltar |
| clic izquierdo | romper bloque |
| clic derecho | colocar bloque seleccionado |
| 1–4 | seleccionar tierra, piedra, tronco o arena |
| rueda del ratón | acercar / alejar |

## estructura

- `src/data`: registros de minecraft-data
- `src/render`: cámara, assets y canvas renderer
- `src/world`: ruido, generación, chunks y jugador
- `scripts`: descarga y preparación de assets
- `public/assets`: datos y texturas generados localmente

## fuentes y licencias

- datos: https://github.com/PrismarineJS/minecraft-data
- assets: https://github.com/PrismarineJS/minecraft-assets
- cdn: https://assets.mcasset.cloud/

los assets originales de minecraft pertenecen a sus titulares y están sujetos a sus condiciones de uso. BiDiCraft es un proyecto independiente y no está afiliado a mojang ni microsoft.
