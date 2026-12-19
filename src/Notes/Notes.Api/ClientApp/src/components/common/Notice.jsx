export default function Notice({ children, onClose, error = false }) {
  if (!children) return null;
  return (
    <div className={`notice page-notice ${error ? "error" : ""}`}>
      {children}
      {onClose && <button onClick={onClose}>×</button>}
    </div>
  );
}
