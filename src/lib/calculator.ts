export const CALCULATOR_PIN = "1234";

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
