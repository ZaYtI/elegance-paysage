type Category = { id: string; label: string };

/** Display order of the filters. A category added in the panel comes after these. */
const KNOWN_CATEGORIES: Category[] = [
  { id: "creation", label: "Création" },
  { id: "terrasses", label: "Terrasses & allées" },
  { id: "plantations", label: "Plantations" },
  { id: "haies", label: "Haies & taille" },
  { id: "arbres", label: "Élagage & abattage" },
  { id: "entretien", label: "Tonte & entretien" },
];

export function toCategory(label: string): Category {
  return KNOWN_CATEGORIES.find((category) => category.label === label) ?? { id: label, label };
}

export function usedCategories(labels: string[]): Category[] {
  const used = new Set(labels.filter(Boolean));
  const known = KNOWN_CATEGORIES.filter((category) => used.has(category.label));
  const others = [...used].filter((label) => !known.some((category) => category.label === label));
  return [...known, ...others.map(toCategory)];
}
