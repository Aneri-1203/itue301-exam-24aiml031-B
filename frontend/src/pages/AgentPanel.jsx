import '../styles/Pages.css';

function AgentPanel() {
  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Agent Operations Panel</h1>
          <p className="muted-text">
            Manage courier hub availability and sequential parcel delivery status transitions.
          </p>
        </div>
      </div>

      <div className="card state-card">
        <h2>Agent Controls Ready for Phase 4</h2>
        <p className="muted-text">
          This role-protected panel will be lazy-loaded and connected to{' '}
          <code>PATCH /api/v1/hubs/:id</code> and <code>PATCH /api/v1/parcels/:id/status</code> in
          Phase 4.
        </p>
      </div>
    </section>
  );
}

export default AgentPanel;
