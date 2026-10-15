import type { Question } from "../config/questions";

type Props = {
  question: Question;
  value: unknown;
  onChange: (value: unknown) => void;
};

export function QuestionRenderer({ question, value, onChange }: Props) {
  const values = Array.isArray(value) ? value as string[] : [];
  const adviceValue = "Necesito asesoramiento";
  const hasAdvice = question.options?.some((option) => option.value === adviceValue);
  const showAdvice = question.type === "text" || question.type === "number" || !hasAdvice;
  return (
    <fieldset className="question-block">
      <legend>{question.label}</legend>
      {question.help && <p className="field-help">{question.help}</p>}
      {question.type === "text" && <input className="text-input" value={String(value ?? "")} onChange={(event) => onChange(event.target.value)} placeholder={question.placeholder} />}
      {question.type === "number" && <input className="text-input" type="number" min={0} inputMode="numeric" value={String(value ?? "")} onChange={(event) => onChange(event.target.valueAsNumber || "")} placeholder={question.placeholder} />}
      {(question.type === "single" || question.type === "multi") && (
        <div className="chip-group">
          {question.options?.map((option) => {
            const active = question.type === "multi" ? values.includes(option.value) : value === option.value;
            return <button type="button" className={`chip ${active ? "active" : ""}`} aria-pressed={active} key={option.value} onClick={() => {
              if (question.type === "single") onChange(option.value);
              else onChange(active ? values.filter((item) => item !== option.value) : [...values, option.value]);
            }}>{option.label}</button>;
          })}
        </div>
      )}
      {showAdvice && <button type="button" className={`advice-choice ${value === adviceValue || values.includes(adviceValue) ? "active" : ""}`} onClick={() => {
        if (question.type === "multi") onChange(values.includes(adviceValue) ? values.filter((item) => item !== adviceValue) : [...values, adviceValue]);
        else onChange(value === adviceValue ? "" : adviceValue);
      }}>Necesito asesoramiento</button>}
    </fieldset>
  );
}
