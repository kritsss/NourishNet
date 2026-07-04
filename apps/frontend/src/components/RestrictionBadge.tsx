import React from "react";

import type { DietaryTag } from "../context/FoodBankContext";

interface Props {
  tag: DietaryTag;
  size?: "sm" | "md";
}

const TAG_STYLES: Record<DietaryTag, { bg: string; text: string; border: string }> = {
  GF: { bg: "bg-green-100", text: "text-green-800", border: "border-green-400" },
  Halal: { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-400" },
  Kosher: { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-400" },
  Vegan: { bg: "bg-emerald-100", text: "text-emerald-800", border: "border-emerald-400" },
  "Nut-Free": { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-400" },
};

const RestrictionBadge: React.FC<Props> = ({ tag, size = "md" }) => {
  const styles = TAG_STYLES[tag];
  const sizeClass = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";
  return (
    <span
      className={`font-manrope inline-flex items-center rounded-full border font-bold ${sizeClass} ${styles.bg} ${styles.text} ${styles.border}`}
    >
      {tag}
    </span>
  );
};

export default RestrictionBadge;
