import { Flag } from "../../lib/types";

export default function FlagCard({ flag }: { flag: Flag }) {
  if (!flag) return null;

  const { title, severity, explanation, quote } = flag;

  return (
    <div>
      <h3>{title}</h3>
      <span>{severity}</span>
      <p>{explanation}</p>
      <blockquote>{quote}</blockquote>
    </div>
  );
}
