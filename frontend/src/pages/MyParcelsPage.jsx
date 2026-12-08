import { useState } from 'react';
import { Link } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import '../styles/Pages.css';

function MyParcelsPage() {
  const [parcels] = useState([]);
  const [isLoading] = useState(false);
  const [errorMessage] = useState('');

  const handleCancel = (trackingId) => {
    // Phase 4 will integrate PATCH /api/v1/parcels/:id/cancel
    return trackingId;
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>My Parcels</h1>
          <p className="muted-text">
            Track shipments, review server-calculated charges, and manage active bookings.
          </p>
        </div>
        <Link to="/book" className="btn btn--primary">
          + Book New Parcel
        </Link>
      </div>

      {errorMessage && (
        <div className="alert alert--error" role="alert">
          {errorMessage}
        </div>
      )}

      {isLoading ? (
        <div className="card state-card">Loading your parcels...</div>
      ) : parcels.length === 0 ? (
        <div className="card state-card">
          <h2>No parcels loaded yet</h2>
          <p className="muted-text">
            Your booked parcels from the SwiftParcel API will appear here once API integration is
            connected in Phase 4.
          </p>
        </div>
      ) : (
        <div className="parcels-grid">
          {parcels.map((parcel) => (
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
