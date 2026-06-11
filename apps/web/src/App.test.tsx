import { describe, expect, it } from "vitest";

describe("web smoke", () => {
  it("keeps the app test harness alive", () => {
    expect("Smart Indian Meal Planner").toContain("Meal Planner");
  });
});
