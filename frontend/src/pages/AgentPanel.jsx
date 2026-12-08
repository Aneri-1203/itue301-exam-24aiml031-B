import '../styles/Pages.css';

function AgentPanel() {
  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Agent Operations Panel</h1>
          <p className="muted-text">
            Role-restricted workspace for courier hub operations and sequential parcel status updates.
          </p>
        </div>
      </div>

      <div className="card state-card">
        <h2>Parcel Status Updates</h2>
        <p className="muted-text">
          Placeholder for agent status updates (<code>booked → in-transit → out-for-delivery → delivered</code>)
          and hub operational status management via <code>PATCH /api/v1/hubs/:id</code> and{' '}
          <code>PATCH /api/v1/parcels/:id/status</code>.
        </p>
      </div>
    </section>
  );
}

export default AgentPanel;
