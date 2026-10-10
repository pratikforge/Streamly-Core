export default function NotFound() {
  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: '#0B0A12', color: '#fff' }}>
      <div style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: 800, margin: 0 }}>404</h1>
        <p style={{ color: '#94a3b8', margin: '8px 0 20px' }}>Page Not Found</p>
        <a href="/" style={{ color: '#10b981', textDecoration: 'underline' }}>Return Home</a>
      </div>
    </div>
  );
}
