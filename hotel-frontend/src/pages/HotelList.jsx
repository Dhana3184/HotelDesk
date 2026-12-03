import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Helmet } from "react-helmet-async";
import { fetchHotels } from "../redux/hotelSlice";
import Pagination from "../components/Pagination";
import HotelForm from "../components/HotelForm";
import HotelCard from "../components/HotelCard";
import { Link } from "react-router-dom";

function HotelList() {
  const dispatch = useDispatch();
  const hotels = useSelector((state) => state.hotels.hotels);
  const loading = useSelector((state) => state.hotels.loading);
  const error = useSelector((state) => state.hotels.error);
  const initialized = useSelector((state) => state.hotels.initialized);

  const [selectedHotel, setSelectedHotel] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const hotelsPerPage = 6;

  useEffect(() => {
    if (!initialized && !loading) {
      dispatch(fetchHotels());
    }
  }, [dispatch, initialized, loading]);

  const filteredHotels = hotels.filter((hotel) => {
    const matchesSearch = hotel.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const matchesMinPrice =
      minPrice === "" || Number(hotel.price) >= Number(minPrice);
    const matchesMaxPrice =
      maxPrice === "" || Number(hotel.price) <= Number(maxPrice);

    return matchesSearch && matchesMinPrice && matchesMaxPrice;
  });

  const totalPages = Math.ceil(filteredHotels.length / hotelsPerPage);
  const startIndex = (currentPage - 1) * hotelsPerPage;
  const currentHotels = filteredHotels.slice(startIndex, startIndex + hotelsPerPage);

  const updateFilter = (setter) => (event) => {
    setter(event.target.value);
    setCurrentPage(1);
  };

  const closeForm = () => {
    setSelectedHotel(null);
    setIsFormOpen(false);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setMinPrice("");
    setMaxPrice("");
    setCurrentPage(1);
  };

  return (
    <>
      <Helmet>
        <title>Hotels | Hotel Desk</title>
        <meta name="description" content="Browse and manage your hotel listings." />
      </Helmet>

      <section className="hotel-list-page">
        <div className="page-title-block hotels-title-block">
          <div>
            <h1>Explore stays</h1>
            <p>Manage your hotel listings in one place.</p>
          </div>
          <div className="hotel-list-actions">
            <Link className="add-hotel-button" to="/add-hotel">
              <span aria-hidden="true">＋</span> Add Hotel
            </Link>
          </div>
        </div>

        <div className="hotel-search-row" aria-label="Search and filter hotels">
          <label className="hotel-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search hotels by name"
              aria-label="Search hotels by name"
              value={searchTerm}
              onChange={updateFilter(setSearchTerm)}
            />
          </label>
          <label className="hotel-price-filter">
            <span className="visually-hidden">Minimum price</span>
            <input
              type="number"
              min="0"
              placeholder="Min price"
              aria-label="Minimum price"
              value={minPrice}
              onChange={updateFilter(setMinPrice)}
            />
          </label>
          <label className="hotel-price-filter">
            <span className="visually-hidden">Maximum price</span>
            <input
              type="number"
              min="0"
              placeholder="Max price"
              aria-label="Maximum price"
              value={maxPrice}
              onChange={updateFilter(setMaxPrice)}
            />
          </label>
        </div>

        <div className="list-summary">
          <span>
            {loading ? "Finding stays..." : `${filteredHotels.length} ${filteredHotels.length === 1 ? "stay" : "stays"}`}
          </span>
          {(searchTerm || minPrice || maxPrice) && (
            <button className="clear-filter-button" onClick={clearFilters}>
              Clear search
            </button>
          )}
        </div>

        {error ? (
          <p className="list-message error-message">{error}</p>
        ) : loading ? (
          <p className="list-message">Loading hotels...</p>
        ) : currentHotels.length ? (
          <div className="hotel-grid hotel-list-grid">
            {currentHotels.map((hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                onEdit={(hotelToEdit) => {
                  setSelectedHotel(hotelToEdit);
                  setIsFormOpen(true);
                }}
              />
            ))}
          </div>
        ) : (
          <p className="list-message">No hotels match those filters.</p>
        )}

        {!loading && !error && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        )}
      </section>

      {isFormOpen && (
        <div
          className="form-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeForm();
            }
          }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="hotel-form-title">
            <HotelForm
              key={selectedHotel?.id ?? "new-hotel"}
              hotelToEdit={selectedHotel}
              onCancel={closeForm}
            />
          </div>
        </div>
      )}
    </>
  );
}

export default HotelList;
