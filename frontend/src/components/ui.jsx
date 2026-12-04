export function DataState({ result }) {
  if (result.error) {
    return (
      <div className="empty-state" role="alert">
        <p>{result.error}</p>
        <button className="btn btn-secondary" type="button" onClick={result.reload}>
          Повторить
        </button>
      </div>
    );
  }
  return (
    <p className="load-state" role="status">
      Загрузка…
    </p>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <p className="inline-error" role="alert">
      {message}
    </p>
  );
}

export function Field({ label, children, wide, error }) {
  return (
    <label className={`form-field ${wide ? 'wide' : ''}`}>
      <span>{label}</span>
      {children}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

export function DashboardLayout({ title, description, action, aside, children }) {
  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {action}
      </div>
      {aside && <div className="dashboard-aside-row">{aside}</div>}
      {children}
    </div>
  );
}

export function Stat({ label, value }) {
  return (
    <div className="stat-card">
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

export function Modal({ children, onClose }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">{children}</div>
    </div>
  );
}
