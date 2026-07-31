import { motion } from "framer-motion";

export default function FilterChips({ options, selected, onSelect, label }) {
  return (
    <div>
      {label && <p className="text-xs font-medium text-muted-foreground mb-2">{label}</p>}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => onSelect(null)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            !selected
              ? "bg-primary text-primary-foreground shadow-sm"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          All
        </button>
        {options.map((option) => (
          <button
            key={option}
            onClick={() => onSelect(option === selected ? null : option)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              selected === option
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}