
import { 
  Biome, Choice, Environment, GameState, HistoryEntry, 
  INITIAL_PLAYER_STATS, Injury, InventoryItem, ItemType, 
  LogEntry, LogEntryType, Outcome, PlayerStats, ResourceType, 
  Scene, Season, StatChange, Terrain, TimeOfDay, Weather
} from "@/types/game";

// Constants for game mechanics
const HOURS_PER_DAY = 24;
const HUNGER_RATE_PER_HOUR = 1.5; // Rate at which hunger decreases
const HYDRATION_RATE_PER_HOUR = 2.5; // Rate at which hydration decreases
const STAMINA_RECOVERY_RATE = 5; // Rate at which stamina recovers when resting
const NORMAL_BODY_TEMP = 37; // °C
const HYPOTHERMIA_THRESHOLD = 35; // °C
const HYPERTHERMIA_THRESHOLD = 39; // °C
const STARVATION_DAMAGE = 2; // Health damage per hour when starving
const DEHYDRATION_DAMAGE = 4; // Health damage per hour when dehydrated
const CALORIE_BURN_RATE = {
  REST: 65, // calories per hour when resting
  LIGHT: 150, // calories per hour for light activity
  MODERATE: 300, // calories per hour for moderate activity
  HEAVY: 500 // calories per hour for heavy activity
};

// Starting game state
export const createInitialGameState = (): GameState => {
  return {
    day: 1,
    hour: 8, // Start at 8 AM
    environment: generateInitialEnvironment(),
    currentScene: generateStartingScene(),
    playerStats: { ...INITIAL_PLAYER_STATS },
    history: []
  };
};

// Generate the initial environment
function generateInitialEnvironment(): Environment {
  return {
    biome: Biome.FOREST,
    temperature: 15, // °C
    weather: Weather.CLEAR,
    season: Season.SUMMER,
    terrain: Terrain.FOREST_SPARSE,
    resources: [
      { type: ResourceType.WATER_SOURCE, abundance: 6 },
      { type: ResourceType.EDIBLE_PLANTS, abundance: 5 },
      { type: ResourceType.GAME, abundance: 3 },
      { type: ResourceType.WOOD, abundance: 8 },
      { type: ResourceType.STONE, abundance: 4 },
      { type: ResourceType.MEDICINAL_PLANTS, abundance: 2 },
      { type: ResourceType.SHELTER_SPOT, abundance: 5 },
    ]
  };
}

// Generate the starting scene
function generateStartingScene(): Scene {
  return {
    id: "start",
    title: "Lost in the Wilderness",
    description: "You awaken with a start, disoriented. The last thing you remember is hiking along a mountain trail when you slipped on loose rocks. Your head throbs where it struck the ground. Looking around, you find yourself in an unfamiliar forest clearing. Your backpack is nearby but some supplies appear to have been lost in the fall. The sun indicates it's morning, but you're unsure of your exact location. Your phone has no signal.",
    imageUrl: "https://images.unsplash.com/photo-1482938289607-e9573fc25ebb",
    timeOfDay: TimeOfDay.MORNING,
    choices: [
      {
        id: "search-area",
        text: "Search the immediate area for any of your missing supplies",
        outcomes: [
          {
            text: "You carefully search the surrounding area and find your water filter tucked under a bush. This will be invaluable for making safe drinking water.",
            probability: 0.7,
            statChanges: [{ stat: "stamina", value: -10, reason: "Searching the area" }],
            itemChanges: [
              { itemId: "water-filter", quantity: 1, reason: "Found while searching" }
            ],
            injuryChanges: []
          },
          {
            text: "Despite a thorough search, you don't find any of your missing supplies. The effort leaves you slightly winded.",
            probability: 0.3,
            statChanges: [{ stat: "stamina", value: -15, reason: "Fruitless searching" }],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      },
      {
        id: "climb-tree",
        text: "Climb a tall tree to get a better view of the surrounding area",
        outcomes: [
          {
            text: "From the top of the tree, you spot what appears to be a small stream about half a mile to the east. You also notice a rocky outcrop to the north that might provide shelter.",
            probability: 0.6,
            statChanges: [
              { stat: "stamina", value: -20, reason: "Climbing the tree" },
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While climbing, a branch snaps beneath your weight. You manage to catch yourself but scrape your arm painfully against the rough bark.",
            probability: 0.3,
            statChanges: [
              { stat: "stamina", value: -25, reason: "Difficult climb and injury" },
              { stat: "health", value: -5, reason: "Scrape from broken branch" }
            ],
            itemChanges: [],
            injuryChanges: [
              { 
                add: {
                  type: "cut",
                  severity: 2,
                  location: "ARM_RIGHT",
                  treated: false,
                  infected: false,
                  timeAcquired: Date.now()
                },
                reason: "Branch broke while climbing"
              }
            ]
          },
          {
            text: "The climb proves too difficult and you decide to descend before putting yourself at risk. You didn't get high enough to see much.",
            probability: 0.1,
            statChanges: [{ stat: "stamina", value: -15, reason: "Attempted climbing" }],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      },
      {
        id: "follow-trail",
        text: "Follow what appears to be a game trail leading into the forest",
        outcomes: [
          {
            text: "The trail leads you to a small clearing with berry bushes. You recognize some of them as edible blackberries.",
            probability: 0.5,
            statChanges: [
              { stat: "stamina", value: -15, reason: "Walking the trail" },
            ],
            itemChanges: [
              { itemId: "blackberries", quantity: 1, reason: "Gathered from bushes" }
            ],
            injuryChanges: []
          },
          {
            text: "The trail winds through dense underbrush before eventually disappearing. You've exerted yourself but gained nothing except being slightly more lost.",
            probability: 0.3,
            statChanges: [
              { stat: "stamina", value: -20, reason: "Difficult hike" },
              { stat: "hydration", value: -5, reason: "Exertion without water" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While following the trail, you stumble across what appears to be an old, abandoned campsite. There's a rusty metal container that might contain something useful.",
            probability: 0.2,
            statChanges: [{ stat: "stamina", value: -12, reason: "Following the trail" }],
            itemChanges: [
              { itemId: "fire-starter", quantity: 1, reason: "Found at abandoned campsite" }
            ],
            injuryChanges: []
          }
        ]
      }
    ],
    resourceOpportunities: []
  };
}

// Process a game hour - update player stats based on environment and time
export const processGameHour = (state: GameState): GameState => {
  const newState = { ...state };
  
  // Update time
  newState.hour++;
  if (newState.hour >= HOURS_PER_DAY) {
    newState.hour = 0;
    newState.day++;
  }
  
  // Calculate environmental impacts
  const envTemp = newState.environment.temperature;
  const weather = newState.environment.weather;
  
  // Update player stats
  let stats = { ...newState.playerStats };
  
  // Hunger decreases over time
  stats.hunger -= HUNGER_RATE_PER_HOUR;
  if (stats.hunger < 0) stats.hunger = 0;
  
  // Hydration decreases over time, faster in hot weather or during exertion
  let hydrationLoss = HYDRATION_RATE_PER_HOUR;
  if (envTemp > 25) hydrationLoss += 1;
  if (weather === Weather.CLEAR && newState.hour >= 10 && newState.hour <= 16) hydrationLoss += 0.5;
  stats.hydration -= hydrationLoss;
  if (stats.hydration < 0) stats.hydration = 0;
  
  // Temperature regulation based on environment and clothing
  const clothingInsulation = calculateClothingInsulation(stats.inventory);
  const targetTemp = calculateTargetBodyTemp(envTemp, clothingInsulation, weather);
  
  // Adjust body temperature towards target (slower than immediate change)
  if (stats.temperature < targetTemp) {
    stats.temperature += 0.2; // Warm up
  } else if (stats.temperature > targetTemp) {
    stats.temperature -= 0.2; // Cool down
  }
  
  // Stamina recovery if resting (simplified for now)
  if (isResting(newState)) {
    stats.stamina += STAMINA_RECOVERY_RATE;
    if (stats.stamina > 100) stats.stamina = 100;
  }
  
  // Health impacts of extreme conditions
  
  // Starvation damage
  if (stats.hunger <= 0) {
    stats.health -= STARVATION_DAMAGE;
    addLogEntry(newState, `You are starving and your health is suffering.`, LogEntryType.STAT_CHANGE);
  }
  
  // Dehydration damage
  if (stats.hydration <= 0) {
    stats.health -= DEHYDRATION_DAMAGE;
    addLogEntry(newState, `You are severely dehydrated and your health is deteriorating rapidly.`, LogEntryType.STAT_CHANGE);
  }
  
  // Temperature-related health impacts
  if (stats.temperature <= HYPOTHERMIA_THRESHOLD) {
    const damage = (HYPOTHERMIA_THRESHOLD - stats.temperature) * 2;
    stats.health -= damage;
    addLogEntry(newState, `You are suffering from hypothermia. Your core temperature is dangerously low.`, LogEntryType.STAT_CHANGE);
  } else if (stats.temperature >= HYPERTHERMIA_THRESHOLD) {
    const damage = (stats.temperature - HYPERTHERMIA_THRESHOLD) * 2;
    stats.health -= damage;
    addLogEntry(newState, `You are suffering from heat exhaustion. Your core temperature is dangerously high.`, LogEntryType.STAT_CHANGE);
  }
  
  // Process injuries
  processInjuries(stats);
  
  // Ensure stats stay within bounds
  stats.health = clamp(stats.health, 0, 100);
  stats.hunger = clamp(stats.hunger, 0, 100);
  stats.hydration = clamp(stats.hydration, 0, 100);
  stats.stamina = clamp(stats.stamina, 0, 100);
  stats.temperature = clamp(stats.temperature, 30, 42); // Human temperature range
  
  newState.playerStats = stats;
  
  // Check for death
  if (stats.health <= 0) {
    handlePlayerDeath(newState);
  }
  
  return newState;
};

// Helper function to process injuries over time
function processInjuries(stats: PlayerStats): void {
  for (const injury of stats.injuries) {
    // Check for infection in untreated wounds
    if (!injury.treated && injury.severity > 1 && !injury.infected) {
      // Random chance of infection increasing over time
      const hoursUntreated = (Date.now() - injury.timeAcquired) / (1000 * 60 * 60);
      const infectionChance = 0.01 * hoursUntreated * injury.severity;
      
      if (Math.random() < infectionChance) {
        injury.infected = true;
      }
    }
    
    // Infected wounds cause health damage
    if (injury.infected) {
      stats.health -= 0.5 * injury.severity;
    }
    
    // Treated wounds gradually heal
    if (injury.treated && !injury.infected) {
      injury.severity -= 0.01; // Very slow natural healing
      if (injury.severity <= 0) {
        // Remove healed injury
        stats.injuries = stats.injuries.filter(i => i !== injury);
      }
    }
  }
}

// Helper function to calculate clothing insulation
function calculateClothingInsulation(inventory: InventoryItem[]): number {
  return inventory
    .filter(item => item.type === ItemType.CLOTHING && item.properties.insulation)
    .reduce((total, item) => total + (item.properties.insulation || 0), 0);
}

// Helper function to calculate target body temperature based on environment
function calculateTargetBodyTemp(envTemp: number, insulation: number, weather: Weather): number {
  let targetTemp = NORMAL_BODY_TEMP;
  
  // Calculate environmental impact on body temperature
  const tempDifference = NORMAL_BODY_TEMP - envTemp;
  const weatherModifier = getWeatherTempModifier(weather);
  
  // Calculate how much the environment affects the body (more insulation = less effect)
  const environmentalImpact = tempDifference / (1 + insulation / 10);
  
  // Adjust target temperature based on environmental factors
  targetTemp -= environmentalImpact * weatherModifier;
  
  return targetTemp;
}

// Helper function to get weather temperature modifier
function getWeatherTempModifier(weather: Weather): number {
  switch (weather) {
    case Weather.SNOW:
      return 1.5; // Cold weather has stronger effect
    case Weather.RAIN:
    case Weather.STORM:
      return 1.3; // Wet weather increases heat loss
    case Weather.WIND:
      return 1.2; // Wind increases heat loss
    case Weather.CLEAR:
      return 1.0; // Normal conditions
    default:
      return 1.0;
  }
}

// Helper function to check if player is resting (simplified)
function isResting(state: GameState): boolean {
  // For now, assume resting state based on scene
  return state.currentScene.id.includes("rest") || state.currentScene.id.includes("camp");
}

// Helper function to clamp a value between min and max
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

// Handle player death
function handlePlayerDeath(state: GameState): void {
  addLogEntry(state, "You have succumbed to the harsh wilderness.", LogEntryType.SYSTEM);
  // Additional death handling could be implemented here
}

// Process player choice
export const processChoice = (state: GameState, choiceId: string): GameState => {
  const newState = { ...state };
  const choice = newState.currentScene.choices.find(c => c.id === choiceId);
  
  if (!choice) {
    console.error("Invalid choice ID:", choiceId);
    return state;
  }
  
  // Check if choice requirements are met
  if (!areChoiceRequirementsMet(choice, newState.playerStats)) {
    addLogEntry(newState, "You cannot perform this action due to your current condition.", LogEntryType.SYSTEM);
    return state;
  }
  
  // Determine outcome based on probabilities
  const outcome = selectOutcome(choice);
  
  // Apply outcome effects
  applyOutcome(newState, outcome);
  
  // Record choice in history
  const historyEntry: HistoryEntry = {
    timestamp: Date.now(),
    day: newState.day,
    hour: newState.hour,
    sceneId: newState.currentScene.id,
    choiceId,
    outcomeText: outcome.text,
    statChanges: [...outcome.statChanges],
    itemChanges: [...outcome.itemChanges],
    injuryChanges: [...outcome.injuryChanges]
  };
  
  newState.history.push(historyEntry);
  
  // Add to log
  addLogEntry(newState, `You decided to ${choice.text.toLowerCase()}.`, LogEntryType.CHOICE);
  addLogEntry(newState, outcome.text, LogEntryType.OUTCOME);
  
  // Process time passing (1 hour per choice by default)
  processGameHour(newState);
  
  // Generate next scene if needed
  if (outcome.nextSceneId) {
    newState.currentScene = getSceneById(outcome.nextSceneId) || generateNextScene(newState);
  } else {
    newState.currentScene = generateNextScene(newState);
  }
  
  return newState;
};

// Check if choice requirements are met
function areChoiceRequirementsMet(choice: Choice, stats: PlayerStats): boolean {
  // Check required items
  if (choice.requiresItem && !stats.inventory.some(item => item.id === choice.requiresItem)) {
    return false;
  }
  
  // Check required no injuries
  if (choice.requiresNoInjury && stats.injuries.some(injury => injury.type === choice.requiresNoInjury)) {
    return false;
  }
  
  // Check minimum stat
  if (choice.requiresMinStat) {
    const statValue = stats[choice.requiresMinStat.stat];
    if (typeof statValue === 'number' && statValue < choice.requiresMinStat.value) {
      return false;
    }
  }
  
  return true;
}

// Select an outcome based on probabilities
function selectOutcome(choice: Choice): Outcome {
  const randomValue = Math.random();
  let cumulativeProbability = 0;
  
  for (const outcome of choice.outcomes) {
    cumulativeProbability += outcome.probability;
    if (randomValue <= cumulativeProbability) {
      return outcome;
    }
  }
  
  // Default to first outcome if something goes wrong
  return choice.outcomes[0];
}

// Apply the effects of an outcome to the game state
function applyOutcome(state: GameState, outcome: Outcome): void {
  // Apply stat changes
  for (const change of outcome.statChanges) {
    if (typeof state.playerStats[change.stat] === 'number') {
      (state.playerStats[change.stat] as number) += change.value;
    }
  }
  
  // Apply item changes
  for (const change of outcome.itemChanges) {
    if (change.quantity > 0) {
      // Add item to inventory
      const existingItem = state.playerStats.inventory.find(item => item.id === change.itemId);
      
      if (existingItem) {
        existingItem.quantity += change.quantity;
      } else {
        // Add new item (simplified - in a real game, you'd have an item database)
        state.playerStats.inventory.push(createItem(change.itemId, change.quantity));
      }
    } else if (change.quantity < 0) {
      // Remove item from inventory
      const existingItem = state.playerStats.inventory.find(item => item.id === change.itemId);
      
      if (existingItem) {
        existingItem.quantity += change.quantity; // quantity is negative
        
        if (existingItem.quantity <= 0) {
          state.playerStats.inventory = state.playerStats.inventory.filter(item => item.id !== change.itemId);
        }
      }
    }
  }
  
  // Apply injury changes
  for (const change of outcome.injuryChanges) {
    if (change.add) {
      state.playerStats.injuries.push(change.add);
    }
    
    if (change.heal) {
      state.playerStats.injuries = state.playerStats.injuries.filter(injury => 
        injury.type !== change.heal && injury.location !== change.heal);
    }
    
    if (change.infection) {
      const injury = state.playerStats.injuries.find(i => i.type === change.infection?.injuryId);
      if (injury) {
        injury.infected = change.infection.infected;
      }
    }
  }
}

// Create a new item (simplified - in a full game this would use a database of items)
function createItem(id: string, quantity: number): InventoryItem {
  // For demo purposes, we'll hardcode a few items
  switch (id) {
    case "water-filter":
      return {
        id,
        name: "Water Filter",
        type: ItemType.TOOL,
        quantity,
        weight: 0.2,
        condition: 100,
        properties: {}
      };
    case "fire-starter":
      return {
        id,
        name: "Fire Starter",
        type: ItemType.TOOL,
        quantity,
        weight: 0.1,
        condition: 80,
        properties: {}
      };
    case "blackberries":
      return {
        id,
        name: "Blackberries",
        type: ItemType.FOOD,
        quantity,
        weight: 0.1,
        condition: 100,
        properties: {
          calories: 100,
          hydration: 5
        }
      };
    default:
      return {
        id,
        name: "Unknown Item",
        type: ItemType.MISC,
        quantity,
        weight: 0.1,
        condition: 100,
        properties: {}
      };
  }
}

// Get a scene by ID (in a real game, this would use a database)
function getSceneById(id: string): Scene | null {
  // This would fetch from a scene database in a full game
  // For now, returning null to generate a new scene
  return null;
}

// Generate the next scene based on current state
function generateNextScene(state: GameState): Scene {
  // In a full game, this would be more sophisticated with more varied scenes
  const sceneOptions = [
    generateForestScene,
    generateRiverScene,
    generateClearingScene
  ];
  
  const randomSceneGenerator = sceneOptions[Math.floor(Math.random() * sceneOptions.length)];
  return randomSceneGenerator(state);
}

function generateForestScene(state: GameState): Scene {
  return {
    id: `forest-${Date.now()}`,
    title: "Dense Forest",
    description: "You find yourself in a section of dense forest. Tall pines tower overhead, blocking much of the sunlight. The forest floor is covered with pine needles, and the air smells of resin. There are signs of animal activity, with small tracks crisscrossing the ground.",
    imageUrl: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9",
    timeOfDay: calculateTimeOfDay(state.hour),
    choices: [
      {
        id: "forage",
        text: "Search for edible plants and mushrooms",
        outcomes: [
          {
            text: "You carefully identify some edible mushrooms growing at the base of a fallen tree. They'll provide some sustenance, though not many calories.",
            probability: 0.6,
            statChanges: [{ stat: "stamina", value: -15, reason: "Foraging activity" }],
            itemChanges: [{ itemId: "mushrooms", quantity: 1, reason: "Found while foraging" }],
            injuryChanges: []
          },
          {
            text: "Despite a thorough search, you don't find anything edible. The forest seems particularly barren in this area.",
            probability: 0.3,
            statChanges: [{ stat: "stamina", value: -20, reason: "Unsuccessful foraging" }],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While searching, you disturb a nest of wasps hidden in a hollow log. Several manage to sting you before you can escape.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: -25, reason: "Fleeing from wasps" },
              { stat: "health", value: -8, reason: "Wasp stings" }
            ],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      },
      {
        id: "build-shelter",
        text: "Gather materials to build a simple shelter",
        outcomes: [
          {
            text: "You successfully gather branches and pine boughs, constructing a small but effective lean-to shelter against a large boulder. It should provide adequate protection for the night.",
            probability: 0.7,
            statChanges: [{ stat: "stamina", value: -30, reason: "Building shelter" }],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While gathering materials, you slip on wet pine needles and wrench your ankle painfully. You still manage to build a rough shelter, but your mobility is compromised.",
            probability: 0.3,
            statChanges: [
              { stat: "stamina", value: -40, reason: "Building shelter with injury" },
              { stat: "health", value: -5, reason: "Ankle injury" }
            ],
            itemChanges: [],
            injuryChanges: [
              {
                add: {
                  type: "sprain",
                  severity: 3,
                  location: "FOOT_RIGHT",
                  treated: false,
                  infected: false,
                  timeAcquired: Date.now()
                },
                reason: "Slipped on wet pine needles"
              }
            ]
          }
        ]
      },
      {
        id: "continue",
        text: "Continue through the forest, looking for a way out",
        outcomes: [
          {
            text: "You push through the dense forest for several hours, eventually finding what appears to be an old hiking trail. It's overgrown, but clearly man-made.",
            probability: 0.5,
            statChanges: [
              { stat: "stamina", value: -25, reason: "Extended hiking" },
              { stat: "hydration", value: -10, reason: "Exertion without water" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "The forest seems to grow even denser as you walk. After hours of difficult hiking, you realize you've been walking in circles.",
            probability: 0.4,
            statChanges: [
              { stat: "stamina", value: -35, reason: "Difficult hiking" },
              { stat: "hydration", value: -15, reason: "Extended exertion" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While pushing through a thick patch of underbrush, you stumble upon a small hunter's cache. Inside a weatherproof box, you find some useful supplies.",
            probability: 0.1,
            statChanges: [{ stat: "stamina", value: -20, reason: "Hiking through forest" }],
            itemChanges: [
              { itemId: "beef-jerky", quantity: 1, reason: "Found in hunter's cache" },
              { itemId: "first-aid-kit", quantity: 1, reason: "Found in hunter's cache" }
            ],
            injuryChanges: []
          }
        ]
      }
    ],
    resourceOpportunities: []
  };
}

function generateRiverScene(state: GameState): Scene {
  return {
    id: `river-${Date.now()}`,
    title: "Rocky Riverbank",
    description: "You emerge from the trees onto the banks of a swift-flowing river. The water is clear and cold, rushing over smooth rocks. The opposite bank is steep and would be difficult to climb. Downstream, you can see what might be a calmer section with a potential crossing point.",
    imageUrl: "https://images.unsplash.com/photo-1472396961693-142e6e269027",
    timeOfDay: calculateTimeOfDay(state.hour),
    choices: [
      {
        id: "drink-water",
        text: "Collect and purify water from the river",
        requiresItem: "water-filter",
        outcomes: [
          {
            text: "Using your water filter, you successfully purify enough river water to fill your container. You feel refreshed after drinking some immediately.",
            probability: 0.9,
            statChanges: [
              { stat: "hydration", value: 40, reason: "Drinking purified water" },
              { stat: "stamina", value: -5, reason: "Water collection effort" }
            ],
            itemChanges: [
              { itemId: "water-bottle", quantity: 1, reason: "Filled with purified water" }
            ],
            injuryChanges: []
          },
          {
            text: "While collecting water, you slip on a mossy rock and drop your water filter into the fast-flowing current. It's swept away before you can recover it. You're still able to collect some water, but now have no way to purify it.",
            probability: 0.1,
            statChanges: [{ stat: "stamina", value: -10, reason: "Attempting to recover filter" }],
            itemChanges: [
              { itemId: "water-filter", quantity: -1, reason: "Lost in river current" },
              { itemId: "unpurified-water", quantity: 1, reason: "Collected from river" }
            ],
            injuryChanges: []
          }
        ]
      },
      {
        id: "fish",
        text: "Try to catch fish with an improvised spear",
        outcomes: [
          {
            text: "After several attempts, you manage to spear a medium-sized trout. It's not easy without proper equipment, but you're successful.",
            probability: 0.4,
            statChanges: [
              { stat: "stamina", value: -20, reason: "Fishing effort" },
              { stat: "hydration", value: -5, reason: "Extended activity" }
            ],
            itemChanges: [{ itemId: "raw-fish", quantity: 1, reason: "Caught with improvised spear" }],
            injuryChanges: []
          },
          {
            text: "Despite your best efforts, the fish are too quick or too few. You spend considerable energy but catch nothing.",
            probability: 0.5,
            statChanges: [
              { stat: "stamina", value: -25, reason: "Unsuccessful fishing" },
              { stat: "hydration", value: -8, reason: "Extended activity without results" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "You slip on wet rocks while trying to spear a fish and fall partially into the cold water. You're soaked and chilled, but at least you didn't get swept away by the current.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: -15, reason: "Falling in water" },
              { stat: "temperature", value: -1.5, reason: "Soaked in cold water" }
            ],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      },
      {
        id: "follow-river",
        text: "Follow the river downstream looking for a crossing or signs of civilization",
        outcomes: [
          {
            text: "Following the river, you discover a fallen tree that forms a natural bridge across to the other side. You carefully cross it.",
            probability: 0.6,
            statChanges: [{ stat: "stamina", value: -15, reason: "Walking along riverbank and crossing" }],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "The riverbank becomes increasingly rocky and difficult to traverse. After a challenging hike, you find yourself at a beautiful but impassable waterfall.",
            probability: 0.3,
            statChanges: [
              { stat: "stamina", value: -30, reason: "Difficult terrain" },
              { stat: "hydration", value: -10, reason: "Extended exertion" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "As you follow the river, you notice an old, abandoned rowboat pulled up on the shore. It's weathered but appears intact enough to use.",
            probability: 0.1,
            statChanges: [{ stat: "stamina", value: -10, reason: "Walking along riverbank" }],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      }
    ],
    resourceOpportunities: []
  };
}

function generateClearingScene(state: GameState): Scene {
  return {
    id: `clearing-${Date.now()}`,
    title: "Open Clearing",
    description: "You emerge into a wide clearing in the forest. Tall grass sways in the gentle breeze, and wildflowers dot the landscape with splashes of color. The open sky above gives you a chance to get your bearings. In the distance, you can see the outline of mountains.",
    imageUrl: "https://images.unsplash.com/photo-1465379944081-7f47de8d74ac",
    timeOfDay: calculateTimeOfDay(state.hour),
    choices: [
      {
        id: "rest",
        text: "Take time to rest and recover your strength",
        outcomes: [
          {
            text: "You find a comfortable spot in the sun-warmed grass and allow yourself some much-needed rest. You feel significantly refreshed afterward.",
            probability: 0.8,
            statChanges: [
              { stat: "stamina", value: 30, reason: "Good rest" },
              { stat: "health", value: 5, reason: "Recovery time" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While resting, you notice movement in the grass nearby. A small deer watches you curiously before bounding away into the forest.",
            probability: 0.2,
            statChanges: [
              { stat: "stamina", value: 25, reason: "Rest interrupted briefly" },
              { stat: "health", value: 3, reason: "Partial recovery" }
            ],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      },
      {
        id: "berry-bush",
        text: "Investigate the berry bushes at the edge of the clearing",
        outcomes: [
          {
            text: "You find bushes heavy with ripe berries. After carefully testing them, you determine they're safe to eat and gather a good handful.",
            probability: 0.7,
            statChanges: [
              { stat: "stamina", value: -5, reason: "Foraging activity" },
              { stat: "hunger", value: 10, reason: "Eating some berries immediately" }
            ],
            itemChanges: [{ itemId: "berries", quantity: 1, reason: "Gathered from bushes" }],
            injuryChanges: []
          },
          {
            text: "The berry bushes have already been picked clean, likely by birds or other wildlife. All you find are a few unripe berries not worth collecting.",
            probability: 0.2,
            statChanges: [{ stat: "stamina", value: -5, reason: "Foraging activity" }],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While checking the berry bushes, you disturb a snake hiding among them. It slithers away quickly, but not before delivering a painful bite to your hand.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: -10, reason: "Snake encounter" },
              { stat: "health", value: -15, reason: "Snake bite" }
            ],
            itemChanges: [],
            injuryChanges: [
              {
                add: {
                  type: "bite",
                  severity: 4,
                  location: "HAND_RIGHT",
                  treated: false,
                  infected: false,
                  timeAcquired: Date.now()
                },
                reason: "Snake bite while foraging"
              }
            ]
          }
        ]
      },
      {
        id: "signal",
        text: "Use the clearing to create a signal for potential rescuers",
        outcomes: [
          {
            text: "You arrange rocks and fallen branches to spell 'HELP' in large letters visible from above. It takes considerable effort but gives you hope of being spotted.",
            probability: 0.6,
            statChanges: [
              { stat: "stamina", value: -25, reason: "Creating signal" },
              { stat: "hydration", value: -10, reason: "Extended physical activity" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While gathering materials for your signal, you discover an old trail marker partially hidden by vegetation. It suggests there's a hiking trail nearby.",
            probability: 0.3,
            statChanges: [
              { stat: "stamina", value: -15, reason: "Creating signal and discovery" },
              { stat: "hydration", value: -5, reason: "Physical activity" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "As you work on your signal, dark clouds begin forming overhead. Your efforts are interrupted by a sudden downpour that quickly soaks you to the skin.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: -20, reason: "Working in rain" },
              { stat: "temperature", value: -1, reason: "Soaked by cold rain" }
            ],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      }
    ],
    resourceOpportunities: []
  };
}

// Helper function to determine time of day based on hour
function calculateTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 7) return TimeOfDay.DAWN;
  if (hour >= 7 && hour < 11) return TimeOfDay.MORNING;
  if (hour >= 11 && hour < 14) return TimeOfDay.NOON;
  if (hour >= 14 && hour < 17) return TimeOfDay.AFTERNOON;
  if (hour >= 17 && hour < 20) return TimeOfDay.EVENING;
  if (hour >= 20 && hour < 22) return TimeOfDay.DUSK;
  if (hour >= 22 || hour < 2) return TimeOfDay.NIGHT;
  return TimeOfDay.MIDNIGHT;
}

// Helper function to add log entry
function addLogEntry(state: GameState, text: string, type: LogEntryType): void {
  if (!state.history) {
    state.history = [];
  }
  
  const logEntry = {
    timestamp: Date.now(),
    day: state.day,
    hour: state.hour,
    sceneId: state.currentScene.id,
    choiceId: undefined,
    outcomeText: text,
    statChanges: [],
    itemChanges: [],
    injuryChanges: []
  };
  
  state.history.push(logEntry);
}
