export const CALCULATOR_PIN = "1234";

export interface CalculatorState {
  display: string;
  stored: number | null;
  operator: string | null;
  fresh: boolean;
  typed: boolean;
  lastOperator: string | null;
  lastOperand: number | null;
  unlocked: boolean;
}

export const initialCalculatorState: CalculatorState = {
  display: "0", stored: null, operator: null, fresh: true, typed: false,
  lastOperator: null, lastOperand: null, unlocked: false,
};

export function calculatorReducer(state: CalculatorState, key: string): CalculatorState {
  if (key === "AC") return initialCalculatorState;
  if (/^[0-9.]$/.test(key)) {
    const current = state.fresh || state.display === "Error" ? "0" : state.display;
    if (key === "." && current.includes(".")) return state;
    const display = key === "." ? `${current}.` : current === "0" ? key : `${current}${key}`;
    if (display.length > 14) return state;
    return { ...state, display, fresh: false, typed: true };
  }
  if (key === "backspace") {
    if (state.fresh) return { ...state, display: "0", fresh: false, typed: false };
    const shortened = state.display.slice(0, -1);
    return { ...state, display: shortened && shortened !== "-" ? shortened : "0" };
  }
  if (key === "%" || key === "sign") {
    const value = Number(state.display);
    return { ...state, display: formatCalculation(key === "%" ? value / 100 : -value), typed: false };
  }
  if (["+", "-", "×", "÷"].includes(key)) {
    const result = state.stored !== null && state.operator && !state.fresh
      ? calculate(state.stored, state.operator, Number(state.display)) : Number(state.display);
    return { ...state, display: formatCalculation(result), stored: result, operator: key, fresh: true, typed: false, lastOperator: null, lastOperand: null };
  }
  if (key === "=") {
    if (state.typed && !state.operator && isSecretCalculation(state.display)) return { ...state, unlocked: true };
    const operator = state.operator ?? state.lastOperator;
    const left = state.stored ?? Number(state.display);
    const right = state.operator ? Number(state.display) : state.lastOperand;
    if (!operator || right === null) return { ...state, fresh: true, typed: false };
    return { ...state, display: formatCalculation(calculate(left, operator, right)), stored: null, operator: null, fresh: true, typed: false, lastOperator: operator, lastOperand: right };
  }
  return state;
}

export function calculatorKeyboardKey(key: string): string | null {
  if (/^[0-9.+-]$/.test(key)) return key;
  if (key === "*") return "×";
  if (key === "/") return "÷";
  if (key === "Enter" || key === "=") return "=";
  if (key === "Escape" || key === "Delete") return "AC";
  if (key === "Backspace") return "backspace";
  if (key === "%") return "%";
  return null;
}

export function calculate(left: number, operator: string, right: number): number {
  if (operator === "+") return left + right;
  if (operator === "-") return left - right;
  if (operator === "×") return left * right;
  if (operator === "÷") return right === 0 ? Number.NaN : left / right;
  return right;
}

export function isSecretCalculation(display: string): boolean {
  return display.replace(/\s/g, "") === CALCULATOR_PIN;
}

export function formatCalculation(value: number): string {
  if (!Number.isFinite(value)) return "Error";
  return String(Number(value.toFixed(10)));
}
