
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
