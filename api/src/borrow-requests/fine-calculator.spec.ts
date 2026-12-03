import { describe, expect, it } from "vitest";
import { calculateFine } from "./fine-calculator.js";

const due = new Date("2026-12-10T12:00:00.000Z");
const DAY = 24 * 60 * 60 * 1000;

describe("calculateFine", () => {
  it("is 0 when returned before the due date", () => {
    expect(calculateFine(due, new Date(due.getTime() - 2 * DAY), 0.5)).toBe(0);
  });

  it("is 0 when returned exactly on the due date", () => {
    expect(calculateFine(due, new Date(due), 0.5)).toBe(0);
  });

  it("charges per full day when returned late", () => {
    expect(calculateFine(due, new Date(due.getTime() + 3 * DAY), 0.5)).toBe(1.5);
  });

  it("counts a partial late day as a full day", () => {
    expect(calculateFine(due, new Date(due.getTime() + 1000), 0.5)).toBe(0.5);
    expect(calculateFine(due, new Date(due.getTime() + 1.2 * DAY), 1)).toBe(2);
  });

  it("rejects a negative rate or an invalid date", () => {
    expect(() => calculateFine(due, due, -1)).toThrow(RangeError);
    expect(() => calculateFine(new Date("nope"), due, 1)).toThrow(RangeError);
  });
});
