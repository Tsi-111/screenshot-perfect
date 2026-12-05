import { describe, expect, it } from "vitest";
import { calculatorKeyboardKey, calculatorReducer, initialCalculatorState } from "@/lib/calculator";

const press = (...keys: string[]) => keys.reduce(calculatorReducer, initialCalculatorState);
describe("calculator rules", () => {
  it("unlocks only typed 1234 followed by evaluation", () => {
    expect(press("1", "2", "3", "4").unlocked).toBe(false);
    expect(press("1", "2", "3", "4", "=").unlocked).toBe(true);
    expect(press("1", "2", "3", "5", "=").unlocked).toBe(false);
    expect(press("1", "2", "3", "+", "1", "1", "1", "1", "=", "=").unlocked).toBe(false);
    expect(press("1", "2", "3", "4", "+", "0", "=").unlocked).toBe(false);
  });
  it("maps the required physical keys", () => {
    for (const key of "0123456789.+-") expect(calculatorKeyboardKey(key)).toBe(key);
    expect(calculatorKeyboardKey("*")).toBe("×");
    expect(calculatorKeyboardKey("/")).toBe("÷");
    expect(calculatorKeyboardKey("Enter")).toBe("=");
    expect(calculatorKeyboardKey("=")).toBe("=");
    expect(calculatorKeyboardKey("Backspace")).toBe("backspace");
    expect(calculatorKeyboardKey("Escape")).toBe("AC");
    expect(calculatorKeyboardKey("Delete")).toBe("AC");
  });
  it("supports math, decimals, backspace, percent and clear", () => {
    expect(press("2", "+", "3", "=", "=").display).toBe("8");
    expect(press("9", "÷", "0", "=").display).toBe("Error");
    expect(press(".", "5", ".", "×", "2", "=").display).toBe("1");
    expect(press("1", "2", "backspace").display).toBe("1");
    expect(press("5", "0", "%").display).toBe("0.5");
    expect(press("9", "+", "2", "AC")).toEqual(initialCalculatorState);
  });
});