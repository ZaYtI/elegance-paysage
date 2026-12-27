import Image from "next/image";
import styles from "./expertise-card.module.css";
import type { ExpertiseCardStyle } from "./expertise-cards";

type ExpertiseCardBackgroundProps = {
  photo: NonNullable<ExpertiseCardStyle["photo"]>;
};

export function ExpertiseCardBackground({ photo }: ExpertiseCardBackgroundProps) {
  return (
    <div className={styles.shot}>
      <Image src={photo.image} alt={photo.alt} fill unoptimized className="object-cover" />
    </div>
  );
}
