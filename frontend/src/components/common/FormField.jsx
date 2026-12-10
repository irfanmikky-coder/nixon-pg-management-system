const FormField = ({ label, error, required, children }) => (
  <div className="form-group">
    {label && (
      <label className="form-label">
        {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
      </label>
    )}
    {children}
    {error && <span className="form-error">{error}</span>}
  </div>
);

export default FormField;
