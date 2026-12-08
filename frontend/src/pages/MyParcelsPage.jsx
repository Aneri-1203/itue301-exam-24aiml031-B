import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import '../styles/Pages.css';

const STATUS_FILTERS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;

    const fetchParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/parcels/my', { token });
        if (isMounted) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        if (isMounted) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchParcels();
    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    setActionError('');
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) {
      return;
    }

    try {
      const data = await apiRequest(`/parcels/${targetParcel._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      setParcels((prev) =>
        prev.map((item) =>
          item._id === data.parcel._id
            ? { ...item, ...data.parcel, originHubId: item.originHubId }
            : item
        )
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setActionError(err.message || 'Unable to cancel parcel.');
    }
  };

  // Filter already-fetched parcels during render without making additional API requests
  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="muted-text">
            Track shipments, review server-calculated charges, and manage active bookings.
          </p>
        </div>
        <div className="page-header__controls">
          <div className="filter-control">
            <label htmlFor="status-filter">Status</label>
            <select
              id="status-filter"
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
          <Link to="/book" className="btn btn--primary">
            + Book New Parcel
          </Link>
        </div>
      </div>

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}

      {actionError && (
        <div className="alert alert--error" role="alert">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="card state-card" role="status">
          Loading your parcels...
        </div>
      ) : error ? null : parcels.length === 0 ? (
        <div className="card state-card">
          <h2>No parcels booked yet</h2>
          <p className="muted-text">
            You have not booked any shipments yet. Create your first courier booking to track it
            here.
          </p>
        </div>
      ) : filteredParcels.length === 0 ? (
        <div className="card state-card">
          <h2>No matching parcels</h2>
          <p className="muted-text">
            No parcels currently have status <strong>{statusFilter}</strong>.
          </p>
        </div>
      ) : (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyParcelsPage;
