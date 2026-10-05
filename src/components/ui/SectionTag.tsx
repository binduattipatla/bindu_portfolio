/** Section eyebrow: number, thin rule, label. Reveals with the global `.rv` observer. */
export function SectionTag({ index, label, i = 0 }: { index: string; label: string; i?: number }) {
  return (
    <p className="section-tag rv" style={{ ["--i" as string]: i }}>
      <span>{index}</span>
      <span className="section-tag__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}
