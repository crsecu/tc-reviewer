import { Flag, Severity } from "@/lib/types";
import styles from "./FlagCard.module.css";

const severityStyles: Record<Severity, string> = {
  high: "badge-high",
  medium: "badge-medium",
  low: "badge-low",
};

export default function FlagCard({ flag }: { flag: Flag }) {
  if (!flag) return null;

  const { title, severity, explanation, quote } = flag;

  console.log({ severity, className: severityStyles[severity], styles });

  return (
    <div>
      <h3>{title}</h3>
      <span className={styles[severityStyles[severity]]}>{severity}</span>
      <p>{explanation}</p>
      <blockquote>{quote}</blockquote>
    </div>
  );
}
