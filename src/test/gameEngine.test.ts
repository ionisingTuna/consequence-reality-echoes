import { describe, expect, test, afterEach, vi } from "vitest";
import { createInitialGameState, processChoice } from "@/utils/gameEngine";
import {
  INITIAL_PLAYER_STATS,
  TimeOfDay,
  type GameState,
  type Scene,
} from "@/types/game";

const makeScene = (overrides?: Partial<Scene>): Scene => ({
  id: "test-scene",
  title: "Test Clearing",
  description: "A quiet clearing used by the tests.",
  imageUrl: "",
  timeOfDay: TimeOfDay.NOON,
  resourceOpportunities: [],
  choices: [
    {
      id: "rest",
      text: "Rest a while",
      outcomes: [
        {
          text: "You feel better.",
          probability: 1,
          statChanges: [{ stat: "stamina", value: 10, reason: "Resting" }],
          itemChanges: [],
          injuryChanges: [],
        },
      ],
    },
    {
      id: "filtered-drink",
      text: "Drink filtered water",
      requiresItem: "water-filter",
      outcomes: [
        {
          text: "Refreshing.",
          probability: 1,
          statChanges: [{ stat: "hydration", value: 20, reason: "Drinking" }],
          itemChanges: [],
          injuryChanges: [],
        },
      ],
    },
  ],
  ...overrides,
});

const stateWithScene = (scene: Scene): GameState => ({
  ...createInitialGameState(),
  currentScene: scene,
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("createInitialGameState", () => {
  test("starts on day 1 at hour 10 with the initial stats", () => {
    const state = createInitialGameState();
    expect(state.day).toBe(1);
    expect(state.hour).toBe(10);
    expect(state.playerStats.health).toBe(INITIAL_PLAYER_STATS.health);
    expect(state.playerStats.stamina).toBe(INITIAL_PLAYER_STATS.stamina);
  });

  test("opens on a scene with at least one choice", () => {
    const state = createInitialGameState();
    expect(state.currentScene.id).toBeTruthy();
    expect(state.currentScene.choices.length).toBeGreaterThan(0);
  });

  test("starts with an empty history and a pocket knife", () => {
    const state = createInitialGameState();
    expect(state.history).toEqual([]);
    expect(
      state.playerStats.inventory.some((item) => item.id === "pocket-knife")
    ).toBe(true);
  });
});

describe("processChoice", () => {
  test("returns the state untouched for an unknown choice", () => {
    const state = stateWithScene(makeScene());
    expect(processChoice(state, "no-such-choice")).toBe(state);
  });

  test("refuses a choice whose required item is missing", () => {
    const state = stateWithScene(makeScene());
    // the initial inventory has a water bottle, not a water filter
    const next = processChoice(state, "filtered-drink");
    expect(next.history.length).toBe(1);
    expect(next.history[0]!.outcomeText).toMatch(/don't have the necessary equipment/);
    expect(next.playerStats.hydration).toBe(state.playerStats.hydration);
  });

  test("applies the selected outcome's stat changes and records history", () => {
    vi.spyOn(Math, "random").mockReturnValue(0); // first outcome
    const state = stateWithScene(makeScene());
    const before = state.playerStats.stamina;
    const next = processChoice(state, "rest");
    expect(next.playerStats.stamina).toBe(Math.min(100, before + 10));
    expect(next.history.length).toBe(1);
    expect(next.history[0]!.choiceId).toBe("rest");
    expect(next.history[0]!.outcomeText).toBe("You feel better.");
  });

  test("clamps stats at 100", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const state = stateWithScene(makeScene());
    state.playerStats.stamina = 95;
    const next = processChoice(state, "rest");
    expect(next.playerStats.stamina).toBe(100);
  });

  test("does not mutate the state it was given", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const state = stateWithScene(makeScene());
    const snapshot = JSON.parse(JSON.stringify(state));
    processChoice(state, "rest");
    expect(state).toEqual(snapshot);
  });
});
