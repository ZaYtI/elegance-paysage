import { GardenSnapshot } from "@/components/garden-scene/garden-snapshot";
import styles from "./expertise-card.module.css";
import { ExpertiseCardBackground } from "./expertise-card-background";
import { ExpertiseCardMotif } from "./expertise-card-motif";
import type { ExpertiseCardStyle } from "./expertise-cards";

type ExpertiseCardVisualProps = {
  card: ExpertiseCardStyle;
};

export function ExpertiseCardVisual({ card }: ExpertiseCardVisualProps) {
  if (card.photo) return <ExpertiseCardBackground photo={card.photo} />;

  if (card.motif === "garden") {
    return (
      <div className={styles.shot} aria-hidden="true">
        <GardenSnapshot view="creation" />
      </div>
    );
  }

  return <ExpertiseCardMotif card={card} />;
}
