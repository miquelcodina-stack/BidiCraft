import type { GameBlock, GameData, GameItem } from "../types/assets";

const base = import.meta.env.BASE_URL;
const assetPath = (path: string) => base + path.replace(/^\\/+/, "");

type RegistryEntry = { id?: number; name?: string };

function asEntries<T>(value: unknown, key: string): T[] {
  if (Array.isArray(value)) return value as T[];
  if (value && typeof value === "object") {
    // Some minecraft-data releases serialize registries as objects keyed by id.
    return Object.values(value) as T[];
  }
  if (value == null) return [];
  console.warn(`[BiDiCraft] registro "${key}" con formato inesperado, se usa vacío`);
  return [];
}

export class Registry<T extends RegistryEntry> {
  private readonly byName = new Map<string, T>();
  private readonly byId = new Map<number, T>();

  constructor(entries: T[] = []) {
    for (const entry of entries) this.register(entry);
  }

  register(entry: T): void {
    if (entry.name) this.byName.set(entry.name, entry);
    if (typeof entry.id === "number") this.byId.set(entry.id, entry);
  }

  get(nameOrId: string | number): T | undefined {
    return typeof nameOrId === "number" ? this.byId.get(nameOrId) : this.byName.get(nameOrId);
  }

  values(): T[] { return [...this.byName.values()]; }
  get size(): number { return this.byName.size; }
}

export class GameRegistries {
  readonly blocks: Registry<GameBlock>;
  readonly items: Registry<GameItem>;
  readonly recipes: Registry<Record<string, unknown>>;
  readonly entities: Registry<Record<string, unknown>>;
  readonly biomes: Registry<Record<string, unknown>>;
  readonly effects: Registry<Record<string, unknown>>;

  private constructor(data: GameData) {
    this.blocks = new Registry(data.blocks);
    this.items = new Registry(data.items);
    this.recipes = new Registry(data.recipes as Record<string, unknown>[]);
    this.entities = new Registry(data.entities as Record<string, unknown>[]);
    this.biomes = new Registry(data.biomes as Record<string, unknown>[]);
    this.effects = new Registry(data.effects as Record<string, unknown>[]);
  }

  static async load(basePath = "assets/data"): Promise<GameRegistries> {
    const manifestResponse = await fetch(assetPath(`${basePath}/manifest.json`));
    if (!manifestResponse.ok) throw new Error("No se encontró assets/data/manifest.json, ejecuta npm run assets:setup");
    const manifest = await manifestResponse.json() as { version: string; data: Record<string, string | null> };

    const load = async <T>(key: string): Promise<T[]> => {
      const path = manifest.data?.[key];
      if (!path) return [];
      const response = await fetch(assetPath(path));
      if (!response.ok) throw new Error(`No se pudo cargar el registro ${key}: ${response.status}`);
      return asEntries<T>(await response.json(), key);
    };

    const [blocks, items, recipes, entities, biomes, effects] = await Promise.all([
      load<GameBlock>("blocks"),
      load<GameItem>("items"),
      load<Record<string, unknown>>("recipes"),
      load<Record<string, unknown>>("entities"),
      load<Record<string, unknown>>("biomes"),
      load<Record<string, unknown>>("effects"),
    ]);

    if (blocks.length === 0 || items.length === 0) {
      throw new Error("Los registros de bloques o ítems están vacíos, revisa los assets descargados");
    }

    return new GameRegistries({ version: manifest.version, blocks, items, recipes, entities, biomes, effects });
  }
}
