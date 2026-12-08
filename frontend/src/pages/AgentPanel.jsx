import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import '../styles/Pages.css';

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};
const STATUS_FILTERS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadOperationsData = async () => {
      setLoading(true);
      setError('');
      try {
        const [parcelsData, hubsData] = await Promise.all([
          apiRequest('/parcels', { token }),
          apiRequest('/hubs'),
        ]);
        if (isMounted) {
          setParcels(parcelsData.parcels || []);
          setHubs(hubsData.hubs || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (isMounted) {
          setError(err.message || 'Unable to load agent operations data.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadOperationsData();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const getNextStatus = (currentStatus) => {
    const idx = STATUS_FLOW.indexOf(currentStatus);
    if (idx === -1 || idx >= STATUS_FLOW.length - 1) {
      return null;
    }
    return STATUS_FLOW[idx + 1];
  };

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = getNextStatus(parcel.status);
    if (!nextStatus) return;

    setBusyId(parcel._id);
    setError('');
    setActionMessage('');
    try {
      const data = await apiRequest(`/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });

      setParcels((prev) =>
        prev.map((item) =>
          item._id === data.parcel._id
            ? {
                ...item,
                ...data.parcel,
                originHubId: item.originHubId,
                customerId: item.customerId,
              }
            : item
        )
      );
      setActionMessage(`Updated ${parcel.trackingId} to '${nextStatus}'.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to update parcel status.');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleHub = async (hub) => {
    setBusyId(hub._id);
    setError('');
    setActionMessage('');
    try {
      const data = await apiRequest(`/hubs/${hub._id}`, {
        method: 'PATCH',
        token,
      });

      setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
      setActionMessage(
        `${data.hub.name} is now ${data.hub.isOperational ? 'Operational' : 'Non-operational'}.`
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Unable to toggle hub status.');
    } finally {
      setBusyId('');
    }
  };

  const totalCount = parcels.length;
  const bookedCount = parcels.filter((p) => p.status === 'booked').length;
  const transitCount = parcels.filter(
    (p) => p.status === 'in-transit' || p.status === 'out-for-delivery'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const operationalHubsCount = hubs.filter((h) => h.isOperational).length;

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Agent Operations Panel</h1>
          <p className="muted-text">
            Manage courier hub availability and advance parcel delivery statuses sequentially.
          </p>
        </div>
        <div className="filter-control">
          <label htmlFor="agent-status-filter">Status</label>
          <select
            id="agent-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {actionMessage && (
        <div className="alert alert--success" role="status">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="card state-card" role="status">
          Loading agent tools…
        </div>
      ) : (
        <>
          <div className="stats-grid" aria-label="Operations summary metrics">
            <div className="card stat-card">
              <span className="stat-card__label">Total Parcels</span>
              <strong className="stat-card__value">{totalCount}</strong>
            </div>
            <div className="card stat-card">
              <span className="stat-card__label">Booked</span>
              <strong className="stat-card__value stat-card__value--blue">{bookedCount}</strong>
            </div>
            <div className="card stat-card">
              <span className="stat-card__label">Active Transit</span>
              <strong className="stat-card__value stat-card__value--orange">{transitCount}</strong>
            </div>
            <div className="card stat-card">
              <span className="stat-card__label">Delivered</span>
              <strong className="stat-card__value stat-card__value--green">{deliveredCount}</strong>
            </div>
            <div className="card stat-card">
              <span className="stat-card__label">Operational Hubs</span>
              <strong className="stat-card__value">
                {operationalHubsCount} / {hubs.length}
              </strong>
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Courier Hubs</h2>
            <div className="hubs-grid">
              {hubs.map((hub) => (
                <div key={hub._id} className="hub-item">
                  <div>
                    <strong>{hub.name}</strong>
                    <p className="muted-text">
                      {hub.city} — {hub.pincode}
                    </p>
                  </div>
                  <div className="hub-item__actions">
                    <span
                      className={`status-badge ${
                        hub.isOperational ? 'status-badge--green' : 'status-badge--grey'
                      }`}
                    >
                      {hub.isOperational ? 'Operational' : 'Closed'}
                    </span>
                    <button
                      type="button"
                      className="btn btn--secondary"
                      disabled={busyId === hub._id}
                      onClick={() => handleToggleHub(hub)}
                    >
                      {busyId === hub._id ? 'Updating...' : 'Toggle'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Parcel Status Updates ({filteredParcels.length})</h2>
            {filteredParcels.length === 0 ? (
              <p className="muted-text">No parcels found for the selected filter.</p>
            ) : (
              <div className="table-scroll">
                <table className="agent-table">
                  <thead>
                    <tr>
                      <th>Tracking ID</th>
                      <th>Customer</th>
                      <th>Route</th>
                      <th>Service</th>
                      <th>Charge</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredParcels.map((parcel) => {
                      const nextStatus = getNextStatus(parcel.status);
                      return (
                        <tr key={parcel._id}>
                          <td>
                            <code>{parcel.trackingId}</code>
                          </td>
                          <td>
                            <div>{parcel.customerId?.name || 'Customer'}</div>
                            <small className="muted-text">{parcel.customerId?.email || ''}</small>
                          </td>
                          <td>
                            {parcel.originHubId?.city || 'Hub'} → {parcel.destinationCity}
                          </td>
                          <td className="parcel-card__capitalize">
                            {parcel.serviceType} ({parcel.weightKg} kg)
                          </td>
                          <td>₹{parcel.charge}</td>
                          <td>
                            <span
                              className={`status-badge status-badge--${
                                STATUS_COLOR_MAP[parcel.status] || 'grey'
                              }`}
                            >
                              {parcel.status}
                            </span>
                          </td>
                          <td>
                            {nextStatus ? (
                              <button
                                type="button"
                                className="btn btn--primary btn--sm"
                                disabled={busyId === parcel._id}
                                onClick={() => handleAdvanceStatus(parcel)}
                              >
                                {busyId === parcel._id ? 'Updating...' : `Mark ${nextStatus}`}
                              </button>
                            ) : (
                              <span className="muted-text">Finalized</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default AgentPanel;
