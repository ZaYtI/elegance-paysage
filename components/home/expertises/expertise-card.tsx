import type { Service } from "@/lib/site-data";
import styles from "./expertise-card.module.css";
import { ExpertiseCardVisual } from "./expertise-card-visual";
import { expertiseCardStyles } from "./expertise-cards";

type ExpertiseCardProps = {
  service: Service;
};

export function ExpertiseCard({ service }: ExpertiseCardProps) {
  const style = expertiseCardStyles[service.icon];

  return (
    <article className={styles.card} style={{ background: style.background, color: style.color }}>
      <ExpertiseCardVisual card={style} />
      <span className="text-sm">{service.num} /</span>
      <span className={styles.tag}>{style.tag}</span>
      <div>
        <h3 className={styles.title}>{service.title}</h3>
        <p className={styles.text}>{service.description}</p>
      </div>
    </article>
  );
}
