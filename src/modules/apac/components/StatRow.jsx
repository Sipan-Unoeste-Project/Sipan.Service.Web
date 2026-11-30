function accentFromClass(valueClass = '') {
  if (valueClass.includes('success')) return 'var(--bs-success)';
  if (valueClass.includes('danger')) return 'var(--bs-danger)';
  if (valueClass.includes('warning')) return 'var(--bs-warning)';
  return 'var(--bs-secondary)';
}

export default function StatRow({ items }) {
  return (
    <div className="row g-3 mb-4">
      {items.map((item) => (
        <div className={`col-md-${12 / Math.min(items.length, 4)}`} key={item.label}>
          <div
            className={`card border-0 shadow-sm h-100 ${item.className || ''}`}
            style={{
              borderLeft: `3px solid ${accentFromClass(item.valueClass)}`,
              borderRadius: '0.5rem',
            }}
          >
            <div className="card-body py-3 px-3">
              <p
                className="text-muted mb-2"
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                {item.label}
              </p>
              <p
                className={`mb-0 ${item.valueClass || 'text-body'}`}
                style={{
                  fontSize: '1.5rem',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  fontVariantNumeric: 'tabular-nums',
                  lineHeight: 1.2,
                }}
              >
                {item.value}
              </p>
              {item.sub ? (
                <p className="text-muted mb-0 mt-2" style={{ fontSize: '0.75rem' }}>
                  {item.sub}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
