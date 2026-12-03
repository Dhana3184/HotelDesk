import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { fetchHotels } from "../redux/hotelSlice";
import HotelCard from "../components/HotelCard";

function HotelDashboard() {
  const dispatch = useDispatch();
  const hotels = useSelector((state) => state.hotels.hotels);
  const loading = useSelector((state) => state.hotels.loading);
  const error = useSelector((state) => state.hotels.error);
  const initialized = useSelector((state) => state.hotels.initialized);

  useEffect(() => {
    if (!initialized && !loading) {
      dispatch(fetchHotels());
    }
  }, [dispatch, initialized, loading]);

  const hotelsWithImages = hotels.filter((hotel) => hotel.image).length;
  const averagePrice = hotels.length
    ? Math.round(hotels.reduce((sum, hotel) => sum + Number(hotel.price || 0), 0) / hotels.length)
    : 0;
  const recentHotels = [...hotels]
    .sort((first, second) => Number(second.id) - Number(first.id))
    .slice(0, 3);

  return (
    <>
      <Helmet>
        <title>Dashboard | Hotel Manager</title>
        <meta name="description" content="Hotel listing overview and recent hotel properties." />
      </Helmet>
      <div className="dashboard-page">
      <section className="dashboard-welcome">
        <div>
          <span className="page-eyebrow">OVERVIEW</span>
          <h1>Welcome to<br />Hotel Management Dashboard 👋</h1>
          <p>Manage your hotels easily and efficiently.</p>
        </div>
        <div className="welcome-image" role="img" aria-label="A hotel beside a swimming pool" />
      </section>

      <section className="stat-grid" aria-label="Hotel overview">
        <article className="stat-card stat-blue">
          <span className="stat-icon" aria-hidden="true">▰</span>
          <strong>{loading ? "—" : hotels.length}</strong>
          <span>Total Hotels</span>
        </article>
        <article className="stat-card stat-green">
          <span className="stat-icon" aria-hidden="true">▧</span>
          <strong>{loading ? "—" : hotelsWithImages}</strong>
          <span>Hotels with Photos</span>
        </article>
        <article className="stat-card stat-orange">
          <span className="stat-icon" aria-hidden="true">₹</span>
          <strong>{loading ? "—" : `₹ ${averagePrice.toLocaleString("en-IN")}`}</strong>
          <span>Average Nightly Price</span>
        </article>
      </section>

      <section className="recent-section">
        <div className="section-title-row">
          <div>
            <h2>Recent Hotels</h2>
            <p>Your latest hotel listings</p>
          </div>
          <Link className="text-link" to="/hotels">View All <span aria-hidden="true">→</span></Link>
        </div>

        {error ? (
          <p className="dashboard-message">{error}</p>
        ) : loading ? (
          <p className="dashboard-message">Loading hotels...</p>
        ) : recentHotels.length ? (
          <div className="hotel-grid dashboard-hotel-grid">
            {recentHotels.map((hotel) => (
              <HotelCard key={hotel.id} hotel={hotel} compact />
            ))}
          </div>
        ) : (
          <div className="dashboard-empty">
            <p>No hotels have been added yet.</p>
            <Link className="button-link" to="/add-hotel">Add your first hotel</Link>
          </div>
        )}
      </section>
      </div>
    </>
  );
}

export default HotelDashboard;
