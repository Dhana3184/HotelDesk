
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
import { useParams, useNavigate } from "react-router-dom";
import { fetchHotels } from "../redux/hotelSlice";

function HotelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const hotels = useSelector((state) => state.hotels.hotels);
  const loading = useSelector((state) => state.hotels.loading);
  const error = useSelector((state) => state.hotels.error);
  const initialized = useSelector((state) => state.hotels.initialized);

  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState("");
  const [isLocating, setIsLocating] = useState(false);

  useEffect(() => {
    if (!initialized && !loading) {
      dispatch(fetchHotels());
    }
  }, [dispatch, initialized, loading]);

  const hotel = hotels.find(
    (item) => String(item.id) === id
  );

  const getUserLocation = () => {
    setUserLocation(null);
    setLocationError("");

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude
        });
        setIsLocating(false);
      },
      () => {
        setLocationError(
          "Unable to get your location. Please allow location access."
        );
        setIsLocating(false);
      }
    );
  };

  if (!initialized || loading) {
    return (
      <section className="detail-page">
        <p className="loading-state">Loading stay details...</p>
      </section>
    );
  }

  if (!hotel) {
    return (
      <section className="detail-page">
        <header className="detail-nav">
          <button onClick={() => navigate("/hotels")}>
            <span aria-hidden="true">←</span> Back to Hotels
          </button>
        </header>
        <section className="not-found">
          <h1>{error ? "Unable to load this stay" : "Stay not found"}</h1>
          <p>{error || "This property may have been removed."}</p>
        </section>
      </section>
    );
  }

  // Convert backend image path into a complete URL
  const imageUrl = hotel.image
    ? hotel.image.startsWith("http")
      ? hotel.image
      : `http://localhost:5000${hotel.image}`
    : "";

  const latitude = Number(hotel.latitude);
  const longitude = Number(hotel.longitude);

  const bbox = [
    longitude - 0.01,
    latitude - 0.01,
    longitude + 0.01,
    latitude + 0.01
  ].join(",");

  const mapUrl =
    `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude}%2C${longitude}`;

  return (
    <section className="detail-page">
      <Helmet>
        <title>{hotel.title} | Hotel Desk</title>
        <meta
          name="description"
          content={hotel.description}
        />
      </Helmet>

      <header className="detail-nav">
        <button onClick={() => navigate("/hotels")}>
          <span aria-hidden="true">←</span> Back to Hotels
        </button>
      </header>

      <article className="detail-hero">
        <div className="detail-photo">
          {imageUrl ? (
          <img
            src={imageUrl}
            alt={hotel.title}
            className="detail-image"
          />
          ) : (
            <div className="detail-image-placeholder">Hotel photo coming soon</div>
          )}
        </div>

        <section className="detail-summary">
          <h1>{hotel.title}</h1>
          <p>{hotel.description}</p>
          <div className="detail-price">
            <span>Price per night</span>
            <strong>₹{hotel.price} <small>/ night</small></strong>
          </div>
        </section>
      </article>

      <section className="detail-location-layout" aria-label="Hotel location">
        <section className="location-section hotel-location">
          <h2>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s8-7.2 8-13a8 8 0 1 0-16 0c0 5.8 8 13 8 13Z" />
              <circle cx="12" cy="9" r="2.5" />
            </svg>
            Hotel Location
          </h2>
          <div className="detail-map-frame">
            <iframe
              title={`${hotel.title} location map`}
              src={mapUrl}
              className="hotel-map"
              loading="lazy"
            ></iframe>
          </div>
          <a
            className="map-link"
            href={`https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=15/${latitude}/${longitude}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View larger map <span aria-hidden="true">↗</span>
          </a>
        </section>

        <aside className="location-section current-location">
          <h2>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 22s8-7.2 8-13a8 8 0 1 0-16 0c0 5.8 8 13 8 13Z" />
              <circle cx="12" cy="9" r="2.5" />
            </svg>
            Coordinates
          </h2>
          <div className="location-coordinate-grid">
            <div>
              <span>Latitude</span>
              <strong>{hotel.latitude}</strong>
            </div>
            <div>
              <span>Longitude</span>
              <strong>{hotel.longitude}</strong>
            </div>
          </div>
          <button
            className="primary-button"
            onClick={getUserLocation}
            disabled={isLocating}
          >
            <span aria-hidden="true">⌖</span>
            {isLocating ? "Getting Location..." : "Get My Location"}
          </button>
          {userLocation && (
            <div className="user-location-coordinates">
              <h3>Your Location</h3>
              <div className="location-coordinate-grid">
                <div>
                  <span>Your Latitude</span>
                  <strong>{userLocation.latitude.toFixed(6)}</strong>
                </div>
                <div>
                  <span>Your Longitude</span>
                  <strong>{userLocation.longitude.toFixed(6)}</strong>
                </div>
              </div>
            </div>
          )}
          {!userLocation && !locationError && !isLocating && (
            <p className="location-hint">
              Click to view your current location coordinates.
            </p>
          )}

          {isLocating && (
            <p className="location-hint" role="status">
              Waiting for location permission...
            </p>
          )}

          {locationError && (
            <p className="location-error">{locationError}</p>
          )}
        </aside>
      </section>
    </section>
  );
}

export default HotelDetail;
