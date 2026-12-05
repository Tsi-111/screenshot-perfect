import { useEffect, useReducer } from "react";
import { Delete } from "lucide-react";
import { calculatorKeyboardKey, calculatorReducer, formatCalculation, initialCalculatorState } from "@/lib/calculator";
import { Button } from "@/components/ui/button";
import { useLanguage } from "./language-provider";

const keys = ["AC", "sign", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "-", "1", "2", "3", "+", "0", ".", "="];

export function Calculator({ onUnlock }: { onUnlock: () => void }) {
  const { t } = useLanguage();
  const [state, dispatch] = useReducer(calculatorReducer, initialCalculatorState);
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const key = calculatorKeyboardKey(event.key);
      if (key === null) return;
      event.preventDefault();
      dispatch(key);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);
  useEffect(() => { if (state.unlocked) onUnlock(); }, [state.unlocked, onUnlock]);

  return (
    <main className="calculator-page">
      <section className="calculator-shell" aria-label="CalcMate">
        <div className="calculator-brand"><span className="calculator-brand-mark">C</span><span>CalcMate</span></div>
        <div className="calculator-display" aria-live="polite">
          <span className="calculator-expression">{state.stored !== null ? `${formatCalculation(state.stored)} ${state.operator ?? ""}` : " "}</span>
          <strong data-testid="calculator-display">{state.display}</strong>
        </div>
        <div className="calculator-grid">
          {keys.map((key) => <Button key={key} variant="ghost" className={`calc-key ${["AC", "sign", "%"].includes(key) ? "calc-key-muted" : ["+", "-", "×", "÷"].includes(key) ? "calc-key-operator" : key === "=" ? "calc-key-equals" : key === "0" ? "calc-key-zero" : ""}`} onClick={() => dispatch(key)}>{key === "sign" ? "+/−" : key === "-" ? "−" : key}</Button>)}
        </div>
        <Button variant="ghost" className="calculator-backspace" onClick={() => dispatch("backspace")} aria-label="⌫"><Delete size={18} /></Button>
        <p className="calculator-hint">{t("calculatorHint")}</p>
      </section>
    </main>
  );
}