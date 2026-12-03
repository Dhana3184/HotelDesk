import { Link, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import HotelForm from "../components/HotelForm";

function HotelCreate() {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>Add Hotel | Hotel Desk</title>
        <meta name="description" content="Add a hotel listing with a photo, description, price and location." />
      </Helmet>
      <section className="hotel-create-page">
        <Link className="back-link" to="/hotels">← Back to Hotels</Link>
        <div className="page-title-block">
          <h1>Add New Hotel</h1>
          <p>Enter the hotel details and upload a photo.</p>
        </div>
        <HotelForm
          onCancel={() => navigate("/hotels")}
          onSaved={() => navigate("/hotels")}
          inPage
        />
      </section>
    </>
  );
}

export default HotelCreate;
