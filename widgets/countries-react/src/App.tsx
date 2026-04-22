import { useState, useCallback } from "react";
import type { WidgetSDK, WidgetProps } from "./types";

type Operator = "+" | "-" | "×" | "÷";

export function App({ sdk }: { sdk: WidgetSDK }) {
  const [props, setProps] = useState<WidgetProps>(sdk.getProps());
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<Operator | null>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);

  useState(() => {
    const unsub = sdk.on("propsChanged", setProps);
    return unsub;
  });

  const inputDigit = useCallback((digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  }, [display, waitingForOperand]);

  const inputDecimal = useCallback(() => {
    if (waitingForOperand) {
      setDisplay("0.");
      setWaitingForOperand(false);
      return;
    }
    if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  }, [display, waitingForOperand]);

  const calculate = useCallback((left: number, right: number, op: Operator): number => {
    switch (op) {
      case "+": return left + right;
      case "-": return left - right;
      case "×": return left * right;
      case "÷": return right !== 0 ? left / right : 0;
    }
  }, []);

  const handleOperator = useCallback((nextOperator: Operator) => {
    const current = parseFloat(display);

    if (previousValue !== null && operator && !waitingForOperand) {
      const result = calculate(previousValue, current, operator);
      const resultStr = String(parseFloat(result.toFixed(10)));
      setDisplay(resultStr);
      setPreviousValue(result);
    } else {
      setPreviousValue(current);
    }

    setOperator(nextOperator);
    setWaitingForOperand(true);
  }, [display, previousValue, operator, waitingForOperand, calculate]);

  const handleEquals = useCallback(() => {
    if (previousValue === null || !operator) return;
    const current = parseFloat(display);
    const result = calculate(previousValue, current, operator);
    const resultStr = String(parseFloat(result.toFixed(10)));
    setDisplay(resultStr);
    setPreviousValue(null);
    setOperator(null);
    setWaitingForOperand(true);
  }, [display, previousValue, operator, calculate]);

  const handleClear = useCallback(() => {
    setDisplay("0");
    setPreviousValue(null);
    setOperator(null);
    setWaitingForOperand(false);
  }, []);

  const handleToggleSign = useCallback(() => {
    const value = parseFloat(display);
    if (value !== 0) {
      setDisplay(String(-value));
    }
  }, [display]);

  const handlePercent = useCallback(() => {
    const value = parseFloat(display);
    setDisplay(String(parseFloat((value / 100).toFixed(10))));
  }, [display]);

  const buttons: Array<{ label: string; className: string; action: () => void }> = [
    { label: "C", className: "calc-btn calc-btn--function", action: handleClear },
    { label: "±", className: "calc-btn calc-btn--function", action: handleToggleSign },
    { label: "%", className: "calc-btn calc-btn--function", action: handlePercent },
    { label: "÷", className: `calc-btn calc-btn--operator${operator === "÷" && waitingForOperand ? " calc-btn--active" : ""}`, action: () => handleOperator("÷") },
    { label: "7", className: "calc-btn", action: () => inputDigit("7") },
    { label: "8", className: "calc-btn", action: () => inputDigit("8") },
    { label: "9", className: "calc-btn", action: () => inputDigit("9") },
    { label: "×", className: `calc-btn calc-btn--operator${operator === "×" && waitingForOperand ? " calc-btn--active" : ""}`, action: () => handleOperator("×") },
    { label: "4", className: "calc-btn", action: () => inputDigit("4") },
    { label: "5", className: "calc-btn", action: () => inputDigit("5") },
    { label: "6", className: "calc-btn", action: () => inputDigit("6") },
    { label: "-", className: `calc-btn calc-btn--operator${operator === "-" && waitingForOperand ? " calc-btn--active" : ""}`, action: () => handleOperator("-") },
    { label: "1", className: "calc-btn", action: () => inputDigit("1") },
    { label: "2", className: "calc-btn", action: () => inputDigit("2") },
    { label: "3", className: "calc-btn", action: () => inputDigit("3") },
    { label: "+", className: `calc-btn calc-btn--operator${operator === "+" && waitingForOperand ? " calc-btn--active" : ""}`, action: () => handleOperator("+") },
    { label: "0", className: "calc-btn calc-btn--zero", action: () => inputDigit("0") },
    { label: ".", className: "calc-btn", action: inputDecimal },
    { label: "=", className: "calc-btn calc-btn--operator", action: handleEquals },
  ];

  return (
    <section className="calc-widget">
      <p className="calc-header">{props.title ?? ""}</p>
      <div className="calc-display">
        <span className={`calc-display-value${display.length > 9 ? " calc-display-value--small" : ""}`}>
          {display}
        </span>
      </div>
      <div className="calc-grid">
        {buttons.map((btn) => (
          <button key={btn.label} className={btn.className} onClick={btn.action}>
            {btn.label}
          </button>
        ))}
      </div>
    </section>
  );
}
