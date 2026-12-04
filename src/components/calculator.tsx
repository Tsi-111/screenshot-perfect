import { useState } from "react";
import { Delete } from "lucide-react";
import { calculate, formatCalculation, isSecretCalculation } from "@/lib/calculator";
import { useLanguage } from "./language-provider";

export function Calculator({ onUnlock }: { onUnlock: () => void }) {
  const { t } = useLanguage();
  const [display, setDisplay] = useState("0");
  const [stored, setStored] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [fresh, setFresh] = useState(true);

  const inputDigit = (digit: string) => {
    setDisplay((current) => {
      if (fresh || current === "0" || current === "Error") return digit;
      return `${current}${digit}`.slice(0, 14);
    });
    setFresh(false);
  };

  const chooseOperator = (next: string) => {
    const current = Number(display);
    if (stored !== null && operator && !fresh) {
      const result = calculate(stored, operator, current);
      setStored(result);
      setDisplay(formatCalculation(result));
    } else {
      setStored(current);
    }
    setOperator(next);
    setFresh(true);
  };

  const equals = () => {
    if (isSecretCalculation(display) && !operator) {
      onUnlock();
      return;
    }
    if (stored === null || !operator) return;
    const result = calculate(stored, operator, Number(display));
    setDisplay(formatCalculation(result));
    setStored(null);
    setOperator(null);
    setFresh(true);
  };

  const clear = () => {
    setDisplay("0");
    setStored(null);
    setOperator(null);
    setFresh(true);
  };

  return (
    <main className="calculator-page">
      <section className="calculator-shell" aria-label="CalcMate">
        <div className="calculator-brand">
          <span className="calculator-brand-mark">C</span>
          <span>CalcMate</span>
        </div>
        <div className="calculator-display" aria-live="polite">
          <span className="calculator-expression">{stored !== null ? `${formatCalculation(stored)} ${operator ?? ""}` : " "}</span>
          <strong>{display}</strong>
        </div>
        <div className="calculator-grid">
          <button className="calc-key calc-key-muted" onClick={clear}>AC</button>
          <button className="calc-key calc-key-muted" onClick={() => setDisplay((value) => value.startsWith("-") ? value.slice(1) : `-${value}`)}>+/−</button>
          <button className="calc-key calc-key-muted" onClick={() => setDisplay((value) => formatCalculation(Number(value) / 100))}>%</button>
          <button className="calc-key calc-key-operator" onClick={() => chooseOperator("÷")}>÷</button>
          {["7", "8", "9"].map((digit) => <button key={digit} className="calc-key" onClick={() => inputDigit(digit)}>{digit}</button>)}
          <button className="calc-key calc-key-operator" onClick={() => chooseOperator("×")}>×</button>
          {["4", "5", "6"].map((digit) => <button key={digit} className="calc-key" onClick={() => inputDigit(digit)}>{digit}</button>)}
          <button className="calc-key calc-key-operator" onClick={() => chooseOperator("-")}>−</button>
          {["1", "2", "3"].map((digit) => <button key={digit} className="calc-key" onClick={() => inputDigit(digit)}>{digit}</button>)}
          <button className="calc-key calc-key-operator" onClick={() => chooseOperator("+")}>+</button>
          <button className="calc-key calc-key-zero" onClick={() => inputDigit("0")}>0</button>
          <button className="calc-key" onClick={() => inputDigit(".")}>.</button>
          <button className="calc-key calc-key-equals" onClick={equals}>=</button>
        </div>
        <button className="calculator-backspace" onClick={() => setDisplay((value) => value.length > 1 ? value.slice(0, -1) : "0")} aria-label="Delete">
          <Delete size={16} /> 0000
        </button>
        <p className="calculator-hint">{t("calculatorHint")}</p>
      </section>
    </main>
  );
}
