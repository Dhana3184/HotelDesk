
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { createPortal } from "react-dom";
import { deleteHotel } from "../redux/hotelSlice";
import { useToast } from "../contexts/ToastContext";

function HotelCard({ hotel, onEdit, compact = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const showToast = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Convert backend image path into a complete URL
  const imageUrl = hotel.image
    ? hotel.image.startsWith("http")
      ? hotel.image
      : `http://localhost:5000${hotel.image}`
    : "";

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const response = await fetch(
        `http://localhost:5000/api/hotels/${hotel.id}`,
        { method: "DELETE" }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete hotel");
      }

      dispatch(deleteHotel(hotel.id));
      setConfirmOpen(false);
      showToast("Hotel deleted successfully.");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to delete hotel.",
        "error"
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <article className={`hotel-card${compact ? " hotel-card-compact" : ""}`}>
      {imageUrl ? (
        <img
          src={imageUrl}
          alt={hotel.title}
          className="hotel-image"
        />
      ) : (
        <div className="hotel-image-placeholder">Hotel photo coming soon</div>
      )}

      <div className="hotel-info">
        <div className="hotel-kicker">A place to stay</div>
        <h2>{hotel.title}</h2>

        <p className="hotel-description">
          {hotel.description}
        </p>

        <div className="hotel-card-footer">
          <div className="hotel-price">
            ₹{hotel.price} <small>/ night</small>
          </div>
          <div className="hotel-actions">
            <button
              className="view-button"
              onClick={() => navigate(`/hotel/${hotel.id}`)}
            >
              {compact ? "View Details" : "Details"}
            </button>
            {!compact && onEdit && (
              <>
                <button
                  aria-label={`Edit ${hotel.title}`}
                  onClick={() => onEdit(hotel)}
                >
                  Edit
                </button>
                <button
                  className="delete-button"
                  aria-label={`Delete ${hotel.title}`}
                  onClick={() => setConfirmOpen(true)}
                >
                  Delete
                </button>
              </>
            )}
          </div>
        </div>
      </div>
      </article>
      {confirmOpen && createPortal(
        <div
          className="confirm-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setConfirmOpen(false);
            }
          }}
        >
          <section
            className="confirm-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`delete-title-${hotel.id}`}
            aria-describedby={`delete-description-${hotel.id}`}
          >
            <button
              className="confirm-close"
              aria-label="Close confirmation"
              onClick={() => setConfirmOpen(false)}
              disabled={deleting}
            >
              ×
            </button>
            <div className="confirm-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
              </svg>
            </div>
            <h2 id={`delete-title-${hotel.id}`}>Are you sure?</h2>
            <p id={`delete-description-${hotel.id}`}>
              Do you really want to delete “{hotel.title}”?
            </p>
            <div className="confirm-actions">
              <button
                className="confirm-cancel"
                onClick={() => setConfirmOpen(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="confirm-delete"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </section>
        </div>,
        document.body
      )}
    </>
  );
}

export default HotelCard;
