import '../styles/ParcelCard.css';

const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const statusColor = STATUS_COLOR_MAP[status] || 'grey';
  const isExpress = serviceType === 'express';
  const canCancel = status === 'booked';

  return (
    <article className="parcel-card">
      <div className="parcel-card__header">
        <div>
          <span className="parcel-card__label">Tracking ID</span>
          <h3 className="parcel-card__tracking">{trackingId}</h3>
        </div>
        <div className="parcel-card__badges">
          {isExpress && <span className="express-tag">EXPRESS</span>}
          <span className={`status-badge status-badge--${statusColor}`}>{status}</span>
        </div>
      </div>

      <dl className="parcel-card__details">
        <div className="parcel-card__row">
          <dt>Destination</dt>
          <dd>{destinationCity}</dd>
        </div>
        <div className="parcel-card__row">
          <dt>Weight</dt>
          <dd>{weightKg} kg</dd>
        </div>
        <div className="parcel-card__row">
          <dt>Service Type</dt>
          <dd className="parcel-card__capitalize">{serviceType}</dd>
        </div>
        <div className="parcel-card__row">
          <dt>Charge</dt>
          <dd className="parcel-card__charge">₹{charge}</dd>
        </div>
      </dl>

      {canCancel && (
        <div className="parcel-card__actions">
          <button
            type="button"
            className="btn btn--danger-outline"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </article>
  );
}

export default ParcelCard;
