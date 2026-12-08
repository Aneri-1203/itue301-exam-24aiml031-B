import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import '../styles/Pages.css';

function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [bookingResult, setBookingResult] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      setHubsError('');
      try {
        const data = await apiRequest('/hubs');
        if (isMounted) {
          setHubs(data.hubs || []);
        }
      } catch (err) {
        if (isMounted) {
          setHubsError(err.message || 'Unable to load courier hubs.');
        }
      } finally {
        if (isMounted) {
          setHubsLoading(false);
        }
      }
    };

    loadHubs();
    return () => {
      isMounted = false;
    };
  }, []);

  // Derived during render rather than stored in separate state
  const numericWeight = Number(weightKg);
  const hasPositiveWeight =
    weightKg !== '' && !Number.isNaN(numericWeight) && numericWeight > 0;
  const estimatedCharge = hasPositiveWeight
    ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const validateBooking = () => {
    const errors = {};
    const selectedHub = hubs.find((h) => h._id === originHubId);

    if (!originHubId) {
      errors.originHubId = 'Please select an operational origin hub.';
    } else if (selectedHub && !selectedHub.isOperational) {
      errors.originHubId = 'Selected hub is currently non-operational.';
    }

    if (!destinationCity.trim()) {
      errors.destinationCity = 'Destination city is required.';
    }

    if (
      weightKg === '' ||
      Number.isNaN(numericWeight) ||
      numericWeight < 0.1 ||
      numericWeight > 30
    ) {
      errors.weightKg = 'Weight must be between 0.1 and 30 kg.';
    }

    if (!['standard', 'express'].includes(serviceType)) {
      errors.serviceType = 'Service type must be standard or express.';
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setBookingResult(null);

    const errors = validateBooking();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await apiRequest('/parcels', {
        method: 'POST',
        token,
        body: {
          originHubId,
          destinationCity: destinationCity.trim(),
          weightKg: numericWeight,
          serviceType,
        },
      });

      setBookingResult(data.parcel);
      setOriginHubId('');
      setDestinationCity('');
      setWeightKg('1');
      setServiceType('standard');
      setFieldErrors({});
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(err.message || 'Unable to book parcel. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>Book a Parcel</h1>
          <p className="muted-text">
            Schedule a courier pickup from an operational SwiftParcel hub.
          </p>
        </div>
      </div>

      <div className="booking-grid">
        <div className="card">
          {hubsError && (
            <div className="alert alert--error" role="alert">
              {hubsError}
            </div>
          )}

          {errorMessage && (
            <div className="alert alert--error" role="alert">
              {errorMessage}
            </div>
          )}

          {bookingResult && (
            <div className="alert alert--success" role="status">
              <strong>Parcel booked successfully!</strong> Tracking ID:{' '}
              <code>{bookingResult.trackingId}</code> (Confirmed charge: ₹{bookingResult.charge})
            </div>
          )}

          <form className="form-stack" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label htmlFor="origin-hub">Origin Hub</label>
              <select
                id="origin-hub"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={hubsLoading}
                aria-invalid={Boolean(fieldErrors.originHubId)}
              >
                <option value="">
                  {hubsLoading ? 'Loading hubs...' : 'Select an operational hub'}
                </option>
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                    {hub.name} ({hub.city}){!hub.isOperational ? ' — Non-operational' : ''}
                  </option>
                ))}
              </select>
              {fieldErrors.originHubId && (
                <span className="field-error">{fieldErrors.originHubId}</span>
              )}
            </div>

            <div className="form-field">
              <label htmlFor="destination-city">Destination City</label>
              <input
                id="destination-city"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                placeholder="e.g., Mumbai"
                aria-invalid={Boolean(fieldErrors.destinationCity)}
              />
              {fieldErrors.destinationCity && (
                <span className="field-error">{fieldErrors.destinationCity}</span>
              )}
            </div>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="weight-kg">Weight (kg)</label>
                <input
                  id="weight-kg"
                  type="number"
                  min="0.1"
                  max="30"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.weightKg)}
                />
                {fieldErrors.weightKg && (
                  <span className="field-error">{fieldErrors.weightKg}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="service-type">Service Type</label>
                <select
                  id="service-type"
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value)}
                  aria-invalid={Boolean(fieldErrors.serviceType)}
                >
                  <option value="standard">Standard</option>
                  <option value="express">Express (1.5x priority)</option>
                </select>
                {fieldErrors.serviceType && (
                  <span className="field-error">{fieldErrors.serviceType}</span>
                )}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn--primary"
              disabled={isSubmitting || hubsLoading}
            >
              {isSubmitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        <aside className="card summary-card">
          <h2>Fare Estimate</h2>
          <p className="summary-card__price">Estimated charge: ₹{estimatedCharge}</p>
          <p className="muted-text">
            Calculated as base ₹50 + ₹20/kg{serviceType === 'express' ? ' × 1.5 (Express)' : ''}.
          </p>
          <p className="summary-card__note">
            Note: This estimate is for preview only. The authoritative parcel charge is calculated on
            the server when your booking is saved.
          </p>
        </aside>
      </div>
    </section>
  );
}

export default BookParcelPage;
