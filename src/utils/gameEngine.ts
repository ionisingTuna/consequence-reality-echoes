
import { 
  GameState, 
  Scene, 
  PlayerStats, 
  Environment, 
  Biome, 
  Weather, 
  Season, 
  Terrain, 
  TimeOfDay,
  InventoryItem,
  ItemType,
  INITIAL_PLAYER_STATS,
  InjuryType,
  BodyLocation,
  Choice
} from '@/types/game';

const WATER_FILTER: InventoryItem = {
  id: 'water-filter',
  name: 'Water Filter',
  type: ItemType.TOOL,
  quantity: 1,
  weight: 0.1,
  condition: 100,
  properties: {}
};

export function canChoose(choice: Choice, inventory: InventoryItem[]): boolean {
  return !choice.requiresItem || inventory.some(item => item.id === choice.requiresItem && item.quantity > 0);
}

function calculateTimeOfDay(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 8) return TimeOfDay.DAWN;
  if (hour >= 8 && hour < 11) return TimeOfDay.MORNING;
  if (hour >= 11 && hour < 14) return TimeOfDay.NOON;
  if (hour >= 14 && hour < 17) return TimeOfDay.AFTERNOON;
  if (hour >= 17 && hour < 20) return TimeOfDay.EVENING;
  if (hour >= 20 && hour < 22) return TimeOfDay.DUSK;
  if (hour >= 22 || hour < 2) return TimeOfDay.NIGHT;
  return TimeOfDay.MIDNIGHT; // 2-5 AM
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

// Generate a forest scene
function generateForestScene(state: GameState): Scene {
  return {
    id: `forest-${Date.now()}`,
    title: "Dense Forest",
    description: "You find yourself in a dense forest. Tall pine trees tower above you, creating a canopy that filters the sunlight. The forest floor is covered in pine needles, fallen branches, and patches of moss. In the distance, you hear the faint sound of running water.",
    imageUrl: "https://images.unsplash.com/photo-1448375240586-882707db888b",
    timeOfDay: calculateTimeOfDay(state.hour),
    choices: [
      {
        id: "search-food",
        text: "Search for edible plants and berries",
        outcomes: [
          {
            text: "After careful searching, you find a patch of wild blueberries! They're ripe and perfect for eating. You gather a generous handful.",
            probability: 0.6,
            statChanges: [
              { stat: "hunger", value: 10, reason: "Eating wild berries" },
              { stat: "stamina", value: -5, reason: "Foraging effort" }
            ],
            itemChanges: [
              { itemId: "wild-berries", quantity: 1, reason: "Gathered from forest" }
            ],
            injuryChanges: []
          },
          {
            text: "Your search proves difficult. You find a few edible mushrooms, but not much else. At least they're safe to eat.",
            probability: 0.3,
            statChanges: [
              { stat: "hunger", value: 5, reason: "Eating wild mushrooms" },
              { stat: "stamina", value: -10, reason: "Extended foraging" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While searching for food, you accidentally disturb a beehive! You quickly retreat, but not before receiving a few painful stings.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: -15, reason: "Fleeing from bees" },
              { stat: "health", value: -5, reason: "Bee stings" }
            ],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      },
      {
        id: "make-shelter",
        text: "Gather materials to make a simple shelter",
        outcomes: [
          {
            text: "You successfully gather fallen branches, pine boughs, and other materials. With some effort, you construct a decent lean-to shelter that should protect you from the elements.",
            probability: 0.7,
            statChanges: [
              { stat: "stamina", value: -20, reason: "Shelter construction" },
              { stat: "hydration", value: -5, reason: "Physical exertion" }
            ],
            itemChanges: [
              { itemId: "basic-shelter", quantity: 1, reason: "Constructed in forest" }
            ],
            injuryChanges: []
          },
          {
            text: "You struggle to find suitable materials. The shelter you manage to construct is small and not very sturdy, but it's better than nothing.",
            probability: 0.2,
            statChanges: [
              { stat: "stamina", value: -25, reason: "Difficult shelter construction" },
              { stat: "hydration", value: -8, reason: "Extended physical exertion" }
            ],
            itemChanges: [
              { itemId: "poor-shelter", quantity: 1, reason: "Constructed in forest" }
            ],
            injuryChanges: []
          },
          {
            text: "While gathering large branches for your shelter, one snaps back and strikes you in the face, giving you a nasty cut above your eye.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: -10, reason: "Injury interruption" },
              { stat: "health", value: -8, reason: "Face injury" }
            ],
            itemChanges: [],
            injuryChanges: [
              { 
                add: {
                  type: InjuryType.CUT,
                  severity: 2,
                  location: BodyLocation.HEAD,
                  treated: false,
                  infected: false,
                  timeAcquired: Date.now()
                },
                reason: "Branch struck face" 
              }
            ]
          }
        ]
      },
      {
        id: "follow-sound",
        text: "Follow the sound of running water",
        outcomes: [
          {
            text: "You follow the sound and find a clear, running stream. It looks like a good source of fresh water if purified properly.",
            probability: 0.8,
            statChanges: [
              { stat: "stamina", value: -10, reason: "Hiking through forest" }
            ],
            itemChanges: [],
            injuryChanges: [],
            nextSceneId: "river"
          },
          {
            text: "You try to follow the sound, but the forest becomes increasingly dense and difficult to navigate. After some time, you realize you've been walking in circles.",
            probability: 0.2,
            statChanges: [
              { stat: "stamina", value: -20, reason: "Getting lost" },
              { stat: "hydration", value: -8, reason: "Extended wandering" }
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

// Generate a clearing scene
function generateClearingScene(state: GameState): Scene {
  return {
    id: `clearing-${Date.now()}`,
    title: "Forest Clearing",
    description: "You emerge into a small clearing in the forest. Sunlight bathes the area, illuminating a patch of grass and wildflowers. The clearing is roughly circular, with forest surrounding it on all sides. There appears to be an old fire pit in the center, suggesting others have camped here before.",
    imageUrl: "https://images.unsplash.com/photo-1500582610968-158ea051426a",
    timeOfDay: calculateTimeOfDay(state.hour),
    choices: [
      {
        id: "make-fire",
        text: "Collect materials and attempt to make a fire",
        outcomes: [
          {
            text: "With patience and proper technique, you successfully create a small fire in the existing fire pit. The warmth is comforting and will help keep wild animals away.",
            probability: 0.6,
            statChanges: [
              { stat: "temperature", value: 1, reason: "Fire warmth" },
              { stat: "stamina", value: -10, reason: "Fire making effort" }
            ],
            itemChanges: [
              { itemId: "campfire", quantity: 1, reason: "Built in clearing" }
            ],
            injuryChanges: []
          },
          {
            text: "Despite your best efforts, you struggle to get a sustainable fire going. You manage a small flame that provides some warmth before it dies out.",
            probability: 0.3,
            statChanges: [
              { stat: "stamina", value: -15, reason: "Extended fire-making attempt" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While attempting to create a fire using the bow drill method, you slip and scrape your hand badly on the rough wood.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: -10, reason: "Fire attempt interrupted" }
            ],
            itemChanges: [],
            injuryChanges: [
              { 
                add: {
                  type: InjuryType.CUT,
                  severity: 1,
                  location: BodyLocation.HAND_RIGHT,
                  treated: false,
                  infected: false,
                  timeAcquired: Date.now()
                },
                reason: "Slipped while making fire" 
              }
            ]
          }
        ]
      },
      {
        id: "rest",
        text: "Take advantage of the sunny clearing to rest and recover",
        outcomes: [
          {
            text: "You sit in a comfortable spot in the sunshine, allowing your body to rest and recover. You feel refreshed and your spirits lifted.",
            probability: 0.7,
            statChanges: [
              { stat: "stamina", value: 25, reason: "Proper rest" },
              { stat: "health", value: 3, reason: "Recovery time" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "You lie down to rest, and end up falling into a deep sleep for longer than intended. You wake up feeling stiff but rested, though you've lost valuable daylight.",
            probability: 0.2,
            statChanges: [
              { stat: "stamina", value: 20, reason: "Extended sleep" },
              { stat: "hydration", value: -5, reason: "Dehydration during sleep" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "As you relax in the clearing, you notice a snake sunning itself nearby. You carefully move away without disturbing it.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: 10, reason: "Brief, interrupted rest" }
            ],
            itemChanges: [],
            injuryChanges: []
          }
        ]
      },
      {
        id: "search-clearing",
        text: "Search the clearing for useful items or signs of other people",
        outcomes: [
          {
            text: "Searching around the old fire pit, you find some discarded items that previous campers left behind: a small metal pot, some paracord, and a spare water filter.",
            probability: 0.4,
            statChanges: [
              { stat: "stamina", value: -5, reason: "Searching effort" }
            ],
            itemChanges: [
              { itemId: "metal-pot", quantity: 1, reason: "Found in clearing" },
              { itemId: "paracord", quantity: 1, reason: "Found in clearing" },
              { itemId: "water-filter", quantity: 1, reason: "Found in clearing" }
            ],
            injuryChanges: []
          },
          {
            text: "You search the clearing thoroughly but find nothing of particular value, just some trash that you bury properly.",
            probability: 0.5,
            statChanges: [
              { stat: "stamina", value: -8, reason: "Thorough searching" }
            ],
            itemChanges: [],
            injuryChanges: []
          },
          {
            text: "While searching through some tall grass at the edge of the clearing, you disturb a nest of ticks. You find one attached to your ankle before long.",
            probability: 0.1,
            statChanges: [
              { stat: "stamina", value: -5, reason: "Searching interrupted" },
              { stat: "health", value: -2, reason: "Tick bite" }
            ],
            itemChanges: [],
            injuryChanges: [
              { 
                add: {
                  type: InjuryType.BITE,
                  severity: 1,
                  location: BodyLocation.FOOT_RIGHT,
                  treated: false,
                  infected: false,
                  timeAcquired: Date.now()
                },
                reason: "Tick bite from tall grass" 
              }
            ]
          }
        ]
      }
    ],
    resourceOpportunities: []
  };
}

// Create the initial game state
export function createInitialGameState(): GameState {
  const playerStats = structuredClone(INITIAL_PLAYER_STATS);
  playerStats.inventory.push(structuredClone(WATER_FILTER));

  // Generate the initial forest scene
  const initialScene = generateForestScene({
    day: 1,
    hour: 10,
    environment: {
      biome: Biome.FOREST,
      temperature: 18, // 18°C or about 64°F
      weather: Weather.CLEAR,
      season: Season.SUMMER,
      terrain: Terrain.FOREST_DENSE,
      resources: []
    },
    currentScene: {} as Scene, // This will be replaced
    playerStats,
    history: []
  });

  // Return the complete initial game state
  return {
    day: 1,
    hour: 10,
    environment: {
      biome: Biome.FOREST,
      temperature: 18,
      weather: Weather.CLEAR,
      season: Season.SUMMER,
      terrain: Terrain.FOREST_DENSE,
      resources: []
    },
    currentScene: initialScene,
    playerStats,
    history: []
  };
}

// Process a player's choice
export function processChoice(state: GameState, choiceId: string): GameState {
  // Clone the current state to avoid direct mutation
  const newState = JSON.parse(JSON.stringify(state)) as GameState;
  
  // Find the choice the player made
  const choice = state.currentScene.choices.find(c => c.id === choiceId);
  if (!choice) {
    // If choice not found, just return the current state
    return state;
  }
  
  // Check if the choice requires an item the player doesn't have
  if (!canChoose(choice, state.playerStats.inventory)) {
    return {
      ...newState,
      history: [
        ...newState.history,
        {
          timestamp: Date.now(),
          day: newState.day,
          hour: newState.hour,
          sceneId: newState.currentScene.id,
          choiceId,
          outcomeText: "You don't have the necessary equipment for this action.",
          statChanges: [],
          itemChanges: [],
          injuryChanges: []
        }
      ]
    };
  }
  
  // Select an outcome based on probabilities
  const randomValue = Math.random();
  let cumulativeProbability = 0;
  let selectedOutcome = choice.outcomes[0]; // Default to first outcome
  
  for (const outcome of choice.outcomes) {
    cumulativeProbability += outcome.probability;
    if (randomValue <= cumulativeProbability) {
      selectedOutcome = outcome;
      break;
    }
  }
  
  // Apply outcome effects to the game state
  
  // Apply stat changes
  selectedOutcome.statChanges.forEach(change => {
    if (change.stat === 'health' || change.stat === 'hunger' || 
        change.stat === 'hydration' || change.stat === 'stamina') {
      newState.playerStats[change.stat] = Math.max(0, Math.min(100, newState.playerStats[change.stat] + change.value));
    } else if (change.stat === 'temperature') {
      newState.playerStats.temperature = Math.max(25, Math.min(40, newState.playerStats.temperature + change.value));
    }
  });
  
  // Apply item changes
  selectedOutcome.itemChanges.forEach(change => {
    if (change.quantity > 0) {
      // Add new items
      const existingItemIndex = newState.playerStats.inventory.findIndex(item => item.id === change.itemId);
      
      if (existingItemIndex >= 0) {
        // Increase quantity of existing item
        newState.playerStats.inventory[existingItemIndex].quantity += change.quantity;
      } else {
        // Add new item with predefined properties
        let newItem: InventoryItem | null = null;
        
        switch (change.itemId) {
          case 'water-filter':
            newItem = { ...WATER_FILTER, properties: { ...WATER_FILTER.properties }, quantity: change.quantity };
            break;
          case 'water-bottle':
            newItem = {
              id: 'water-bottle',
              name: 'Water Bottle (Full)',
              type: ItemType.WATER,
              quantity: change.quantity,
              weight: 0.5,
              condition: 100,
              properties: {
                hydration: 25
              }
            };
            break;
          case 'unpurified-water':
            newItem = {
              id: 'unpurified-water',
              name: 'Unpurified Water',
              type: ItemType.WATER,
              quantity: change.quantity,
              weight: 0.5,
              condition: 100,
              properties: {
                hydration: -5  // Drinking unpurified water can make you sick
              }
            };
            break;
          case 'raw-fish':
            newItem = {
              id: 'raw-fish',
              name: 'Raw Fish',
              type: ItemType.FOOD,
              quantity: change.quantity,
              weight: 0.3,
              condition: 100,
              properties: {
                calories: 300
              }
            };
            break;
          case 'wild-berries':
            newItem = {
              id: 'wild-berries',
              name: 'Wild Berries',
              type: ItemType.FOOD,
              quantity: change.quantity,
              weight: 0.1,
              condition: 100,
              properties: {
                calories: 100,
                hydration: 5
              }
            };
            break;
          case 'basic-shelter':
            newItem = {
              id: 'basic-shelter',
              name: 'Basic Lean-to Shelter',
              type: ItemType.MISC,
              quantity: change.quantity,
              weight: 0, // Not carried, represents a construction
              condition: 70,
              properties: {
                insulation: 15
              }
            };
            break;
          case 'poor-shelter':
            newItem = {
              id: 'poor-shelter',
              name: 'Poor Quality Shelter',
              type: ItemType.MISC,
              quantity: change.quantity,
              weight: 0, // Not carried, represents a construction
              condition: 40,
              properties: {
                insulation: 5
              }
            };
            break;
          case 'campfire':
            newItem = {
              id: 'campfire',
              name: 'Campfire',
              type: ItemType.MISC,
              quantity: change.quantity,
              weight: 0, // Not carried, represents a construction
              condition: 100,
              properties: {
                warmth: 30
              }
            };
            break;
          case 'metal-pot':
            newItem = {
              id: 'metal-pot',
              name: 'Small Metal Pot',
              type: ItemType.TOOL,
              quantity: change.quantity,
              weight: 0.3,
              condition: 80,
              properties: {}
            };
            break;
          case 'paracord':
            newItem = {
              id: 'paracord',
              name: 'Paracord (3m)',
              type: ItemType.MATERIAL,
              quantity: change.quantity,
              weight: 0.1,
              condition: 90,
              properties: {}
            };
            break;
        }
        
        if (newItem) {
          newState.playerStats.inventory.push(newItem);
        }
      }
    } else if (change.quantity < 0) {
      // Remove items
      const existingItemIndex = newState.playerStats.inventory.findIndex(item => item.id === change.itemId);
      
      if (existingItemIndex >= 0) {
        newState.playerStats.inventory[existingItemIndex].quantity += change.quantity; // Adding negative value
        
        // Remove item from inventory if quantity reaches 0
        if (newState.playerStats.inventory[existingItemIndex].quantity <= 0) {
          newState.playerStats.inventory.splice(existingItemIndex, 1);
        }
      }
    }
  });
  
  // Apply injury changes
  selectedOutcome.injuryChanges.forEach(change => {
    if (change.add) {
      newState.playerStats.injuries.push(change.add);
    }
    
    if (change.heal) {
      const injuryIndex = newState.playerStats.injuries.findIndex(injury => 
        injury.type === change.heal && injury.treated === false
      );
      
      if (injuryIndex >= 0) {
        newState.playerStats.injuries[injuryIndex].treated = true;
      }
    }
    
    if (change.infection) {
      const injuryIndex = newState.playerStats.injuries.findIndex(injury => 
        injury.type === change.infection?.injuryId
      );
      
      if (injuryIndex >= 0) {
        newState.playerStats.injuries[injuryIndex].infected = change.infection.infected;
      }
    }
  });
  
  // Add to history
  newState.history.push({
    timestamp: Date.now(),
    day: newState.day,
    hour: newState.hour,
    sceneId: newState.currentScene.id,
    choiceId,
    outcomeText: selectedOutcome.text,
    statChanges: selectedOutcome.statChanges,
    itemChanges: selectedOutcome.itemChanges,
    injuryChanges: selectedOutcome.injuryChanges
  });
  
  // Advance time (each choice takes about 1 hour)
  newState.hour += 1;
  
  // Check for day rollover
  if (newState.hour >= 24) {
    newState.hour = 0;
    newState.day += 1;
  }
  
  // Determine next scene
  if (selectedOutcome.nextSceneId) {
    switch (selectedOutcome.nextSceneId) {
      case 'river':
        newState.currentScene = generateRiverScene(newState);
        break;
      case 'forest':
        newState.currentScene = generateForestScene(newState);
        break;
      case 'clearing':
        newState.currentScene = generateClearingScene(newState);
        break;
      default:
        // Default to forest if unrecognized
        newState.currentScene = generateForestScene(newState);
    }
  } else {
    // If no specific next scene, randomly select one
    const sceneRoll = Math.random();
    
    if (sceneRoll < 0.4) {
      newState.currentScene = generateForestScene(newState);
    } else if (sceneRoll < 0.7) {
      newState.currentScene = generateClearingScene(newState);
    } else {
      newState.currentScene = generateRiverScene(newState);
    }
  }
  
  // Update natural stat changes based on time passed
  // Hunger decreases over time
  newState.playerStats.hunger = Math.max(0, newState.playerStats.hunger - 3);
  
  // Hydration decreases over time
  newState.playerStats.hydration = Math.max(0, newState.playerStats.hydration - 5);
  
  // Health is affected by extreme hunger or dehydration
  if (newState.playerStats.hunger <= 10 || newState.playerStats.hydration <= 10) {
    newState.playerStats.health = Math.max(0, newState.playerStats.health - 5);
  }
  
  // Stamina recovers slightly over time if not extremely hungry/thirsty
  if (newState.playerStats.hunger > 20 && newState.playerStats.hydration > 20) {
    newState.playerStats.stamina = Math.min(100, newState.playerStats.stamina + 2);
  }
  
  // Check for game over condition
  if (newState.playerStats.health <= 0) {
    // The player has died - this is handled in the UI
  }
  
  return newState;
}
