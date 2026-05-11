import { useState } from 'react';
import { controlGate } from '../api';

export default function GateControl() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleGate = async (action) => {
    setLoading(true);
    setError(null);
    try {
      await controlGate(action);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="gate-control fade-in fade-in-delay-3" style={{ 
      backgroundColor: 'var(--card-bg)',
      borderRadius: 'var(--radius)',
      padding: '1.5rem',
      boxShadow: 'var(--shadow)',
      textAlign: 'center', 
      margin: '2rem auto',
      maxWidth: '600px',
      border: '1px solid var(--border)'
    }}>
      <h2 style={{ marginBottom: '1rem', color: 'var(--text-main)', fontSize: '1.25rem' }}>Manual Gate Control</h2>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px' }}>
        <button 
          onClick={() => handleGate('OPEN')} 
          disabled={loading}
          style={{ 
            padding: '10px 24px', 
            backgroundColor: '#10b981', 
            color: 'white', 
            border: 'none', 
            borderRadius: 'var(--radius)', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            fontSize: '1rem',
            fontWeight: '600',
            opacity: loading ? 0.7 : 1,
            transition: 'opacity 0.2s',
            flex: 1
          }}
        >
          Open Gate
        </button>
        <button 
          onClick={() => handleGate('CLOSE')} 
          disabled={loading}
          style={{ 
            padding: '10px 24px', 
            backgroundColor: '#ef4444', 
            color: 'white', 
            border: 'none', 
            borderRadius: 'var(--radius)', 
            cursor: loading ? 'not-allowed' : 'pointer', 
            fontSize: '1rem',
            fontWeight: '600',
            opacity: loading ? 0.7 : 1,
            transition: 'opacity 0.2s',
            flex: 1
          }}
        >
          Close Gate
        </button>
      </div>
      {loading && <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Sending command...</p>}
      {error && <p style={{ color: '#ef4444', marginTop: '1rem' }}>{error}</p>}
    </div>
  );
}
