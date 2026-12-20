import { describe, expect, test, afterEach, vi } from "vitest";
import { canChoose, createInitialGameState, processChoice } from "@/utils/gameEngine";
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
    state.playerStats.inventory = state.playerStats.inventory.filter(item => item.id !== "water-filter");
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


describe("Rocky Riverbank progression", () => {
  test("a fresh run can reach the river and purify water with its starter filter", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const river = processChoice(createInitialGameState(), "follow-sound");
    expect(river.currentScene.title).toBe("Rocky Riverbank");
    expect(canChoose(river.currentScene.choices[0], river.playerStats.inventory)).toBe(true);
    const next = processChoice(river, "drink-water");
    expect(next.hour).toBe(river.hour + 1);
    expect(next.history).toHaveLength(2);
    expect(next.history[1].outcomeText).toMatch(/successfully purify/);
    expect(next.playerStats.hydration).toBe(95);
    expect(next.playerStats.inventory.find(item => item.id === "water-bottle")?.quantity).toBe(2);
  });

  test("an older riverbank run without a filter can proceed even after a rejected attempt", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    const oldRun = createInitialGameState();
    oldRun.playerStats.inventory = oldRun.playerStats.inventory.filter(item => item.id !== "water-filter");
    const atRiver = processChoice(oldRun, "follow-sound");
    const afterRejected = processChoice(atRiver, "drink-water");
    const [filter, fish, follow] = afterRejected.currentScene.choices;
    expect(canChoose(filter, afterRejected.playerStats.inventory)).toBe(false);
    expect(canChoose(fish, afterRejected.playerStats.inventory)).toBe(true);
    expect(canChoose(follow, afterRejected.playerStats.inventory)).toBe(true);
    expect(afterRejected.currentScene.id).toBe(atRiver.currentScene.id);
    expect(afterRejected.hour).toBe(atRiver.hour);

    random.mockReturnValueOnce(0).mockReturnValueOnce(0.5);
    const clearing = processChoice(afterRejected, "follow-river");
    expect(clearing.currentScene.title).toBe("Forest Clearing");
    expect(clearing.hour).toBe(atRiver.hour + 1);
    expect(clearing.history.slice(0, 2)).toEqual(afterRejected.history);

    random.mockReturnValueOnce(0).mockReturnValueOnce(0.8);
    const backAtRiver = processChoice(clearing, "search-clearing");
    expect(backAtRiver.currentScene.title).toBe("Rocky Riverbank");
    expect(canChoose(backAtRiver.currentScene.choices[0], backAtRiver.playerStats.inventory)).toBe(true);
    expect(processChoice(backAtRiver, "drink-water").history.at(-1)?.outcomeText).toMatch(/successfully purify/);
  });

  test("losing the only filter leaves another choice available and a fresh run gets its own filter", () => {
    const random = vi.spyOn(Math, "random").mockReturnValue(0);
    const river = processChoice(createInitialGameState(), "follow-sound");
    random.mockReturnValueOnce(0.95).mockReturnValueOnce(0.8);
    const afterSlip = processChoice(river, "drink-water");
    expect(afterSlip.currentScene.title).toBe("Rocky Riverbank");
    expect(afterSlip.playerStats.inventory.some(item => item.id === "water-filter")).toBe(false);
    expect(canChoose(afterSlip.currentScene.choices[0], afterSlip.playerStats.inventory)).toBe(false);
    expect(processChoice(afterSlip, "fish").hour).toBe(afterSlip.hour + 1);
    expect(createInitialGameState().playerStats.inventory.some(item => item.id === "water-filter")).toBe(true);
  });
});
