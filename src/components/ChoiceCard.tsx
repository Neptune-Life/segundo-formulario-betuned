import { Check } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
  selected: boolean;
  title: string;
  description?: string;
  image?: string;
  icon?: ReactNode;
  onClick: () => void;
  multiple?: boolean;
};

export function ChoiceCard({ selected, title, description, image, icon, onClick, multiple }: Props) {
  return (
    <button type="button" className={`choice-card ${image ? "with-image" : ""} ${selected ? "selected" : ""}`} onClick={onClick} aria-pressed={selected}>
      {image && <img src={image} alt="" loading="lazy" />}
      <span className="choice-card-content">
        {icon && <span className="choice-icon">{icon}</span>}
        <span><strong>{title}</strong>{description && <small>{description}</small>}</span>
        <span className={`select-mark ${multiple ? "square" : ""}`}>{selected && <Check size={15} strokeWidth={2.5} />}</span>
      </span>
    </button>
  );
}
