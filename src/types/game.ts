
export interface PlayerStats {
  health: number; // 0-100
  hunger: number; // 0-100 (0 is starving)
  hydration: number; // 0-100 (0 is dehydrated)
  temperature: number; // °C (normal body temp is 37°C)
  stamina: number; // 0-100
  injuries: Injury[];
  inventory: InventoryItem[];
}

export interface Injury {
  type: InjuryType;
  severity: number; // 1-5
  location: BodyLocation;
  treated: boolean;
  infected: boolean;
  timeAcquired: number; // timestamp
}

export enum InjuryType {
  CUT = 'cut',
  BRUISE = 'bruise',
  FRACTURE = 'fracture',
  SPRAIN = 'sprain',
  BURN = 'burn',
  BITE = 'bite',
  FROSTBITE = 'frostbite'
}

export enum BodyLocation {
  HEAD = 'head',
  TORSO = 'torso',
  ARM_LEFT = 'left arm',
  ARM_RIGHT = 'right arm',
  LEG_LEFT = 'left leg',
  LEG_RIGHT = 'right leg',
  HAND_LEFT = 'left hand',
  HAND_RIGHT = 'right hand',
  FOOT_LEFT = 'left foot',
  FOOT_RIGHT = 'right foot'
}

export interface InventoryItem {
  id: string;
  name: string;
  type: ItemType;
  quantity: number;
  weight: number; // kg
  condition: number; // 0-100
  properties: {
    calories?: number; // food items
    hydration?: number; // water items
    warmth?: number; // clothing items
    insulation?: number; // clothing/shelter items
    medicinal?: boolean; // medical items
    damage?: number; // weapons
  };
}

export enum ItemType {
  FOOD = 'food',
  WATER = 'water',
  TOOL = 'tool',
  WEAPON = 'weapon',
  CLOTHING = 'clothing',
  MEDICAL = 'medical',
  MATERIAL = 'material',
  MISC = 'miscellaneous'
}

export interface GameState {
  day: number;
  hour: number; // 0-23
  environment: Environment;
  currentScene: Scene;
  playerStats: PlayerStats;
  history: HistoryEntry[];
}

export interface Environment {
  biome: Biome;
  temperature: number; // current temperature in °C
  weather: Weather;
  season: Season;
  terrain: Terrain;
  resources: Resource[];
}

export enum Biome {
  FOREST = 'forest',
  MOUNTAIN = 'mountain',
  DESERT = 'desert',
  TUNDRA = 'tundra',
  JUNGLE = 'jungle',
  GRASSLAND = 'grassland',
  COASTAL = 'coastal'
}

export enum Weather {
  CLEAR = 'clear',
  CLOUDY = 'cloudy',
  RAIN = 'rain',
  STORM = 'storm',
  SNOW = 'snow',
  FOG = 'fog',
  WIND = 'windy'
}

export enum Season {
  SPRING = 'spring',
  SUMMER = 'summer',
  FALL = 'fall',
  WINTER = 'winter'
}

export enum Terrain {
  FLAT = 'flat',
  HILLY = 'hilly',
  ROCKY = 'rocky',
  MOUNTAINOUS = 'mountainous',
  WETLAND = 'wetland',
  RIVERBANK = 'riverbank',
  LAKESHORE = 'lakeshore',
  BEACH = 'beach',
  FOREST_DENSE = 'dense forest',
  FOREST_SPARSE = 'sparse forest'
}

export interface Resource {
  type: ResourceType;
  abundance: number; // 1-10
}

export enum ResourceType {
  WATER_SOURCE = 'water source',
  EDIBLE_PLANTS = 'edible plants',
  GAME = 'wildlife',
  WOOD = 'wood',
  STONE = 'stone',
  MEDICINAL_PLANTS = 'medicinal plants',
  SHELTER_SPOT = 'shelter location'
}

export interface Scene {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  choices: Choice[];
  timeOfDay: TimeOfDay;
  resourceOpportunities: ResourceOpportunity[];
}

export enum TimeOfDay {
  DAWN = 'dawn',
  MORNING = 'morning',
  NOON = 'noon',
  AFTERNOON = 'afternoon',
  EVENING = 'evening',
  DUSK = 'dusk',
  NIGHT = 'night',
  MIDNIGHT = 'midnight'
}

export interface ResourceOpportunity {
  resourceType: ResourceType;
  description: string;
  difficulty: number; // 1-10
  energyCost: number; // stamina cost
  timeCost: number; // hours
  potentialRewards: InventoryItem[];
  potentialRisks: Risk[];
}

export interface Risk {
  type: RiskType;
  probability: number; // 0-1
  description: string;
  consequences: Consequence[];
}

export enum RiskType {
  INJURY = 'injury',
  ITEM_DAMAGE = 'item damage',
  ITEM_LOSS = 'item loss',
  TIME_LOSS = 'time loss',
  ENERGY_LOSS = 'energy loss',
  DETECTION = 'detection'
}

export interface Consequence {
  type: ConsequenceType;
  severity: number; // 1-10
  description: string;
}

export enum ConsequenceType {
  HEALTH_CHANGE = 'health change',
  INJURY_SUSTAINED = 'injury sustained',
  ITEM_CHANGED = 'item changed',
  STAT_CHANGED = 'stat changed',
  SCENE_CHANGE = 'scene change'
}

export interface Choice {
  id: string;
  text: string;
  requiresItem?: string;
  requiresNoInjury?: InjuryType;
  requiresMinStat?: { stat: keyof PlayerStats, value: number };
  outcomes: Outcome[];
}

export interface Outcome {
  text: string;
  probability: number; // 0-1, all outcomes for a choice should sum to 1
  statChanges: StatChange[];
  itemChanges: ItemChange[];
  injuryChanges: InjuryChange[];
  nextSceneId?: string;
}

export interface StatChange {
  stat: keyof PlayerStats;
  value: number;
  reason: string;
}

export interface ItemChange {
  itemId: string;
  quantity: number;
  reason: string;
}

export interface InjuryChange {
  add?: Injury;
  heal?: string; // injury ID to heal
  infection?: { injuryId: string, infected: boolean };
  reason: string;
}

export interface HistoryEntry {
  timestamp: number;
  day: number;
  hour: number;
  sceneId: string;
  choiceId?: string;
  outcomeText?: string;
  statChanges: StatChange[];
  itemChanges: ItemChange[];
  injuryChanges: InjuryChange[];
}

export interface GameLog {
  entries: LogEntry[];
}

export interface LogEntry {
  day: number;
  hour: number;
  text: string;
  type: LogEntryType;
  timestamp: number;
}

export enum LogEntryType {
  SCENE = 'scene',
  CHOICE = 'choice',
  OUTCOME = 'outcome',
  STAT_CHANGE = 'stat change',
  INVENTORY_CHANGE = 'inventory change',
  INJURY = 'injury',
  ENVIRONMENT = 'environment',
  SYSTEM = 'system'
}

export const INITIAL_PLAYER_STATS: PlayerStats = {
  health: 100,
  hunger: 80,
  hydration: 75,
  temperature: 37,
  stamina: 90,
  injuries: [],
  inventory: [
    {
      id: 'pocket-knife',
      name: 'Pocket Knife',
      type: ItemType.TOOL,
      quantity: 1,
      weight: 0.1,
      condition: 95,
      properties: {}
    },
    {
      id: 'water-bottle',
      name: 'Water Bottle',
      type: ItemType.WATER,
      quantity: 1,
      weight: 0.5,
      condition: 100,
      properties: {
        hydration: 25
      }
    },
    {
      id: 'granola-bar',
      name: 'Granola Bar',
      type: ItemType.FOOD,
      quantity: 2,
      weight: 0.05,
      condition: 100,
      properties: {
        calories: 200
      }
    },
    {
      id: 'jacket',
      name: 'Light Jacket',
      type: ItemType.CLOTHING,
      quantity: 1,
      weight: 0.6,
      condition: 90,
      properties: {
        warmth: 10,
        insulation: 5
      }
    }
  ]
};
