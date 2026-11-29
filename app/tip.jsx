// Markup only; TipLayer (in the layout) shows the box.
export default function Tip({ title, text, children }) {
  return (
    <button type="button" className="tip" aria-label={title} data-tip-title={title} data-tip={text || 'Chưa có mô tả.'}>
      {children}
    </button>
  );
}
