
import { useState } from "react";
import { useDispatch } from "react-redux";
import { addHotel, updateHotel } from "../redux/hotelSlice";
import { useToast } from "../contexts/ToastContext";

function HotelForm({ hotelToEdit, onCancel, onSaved, inPage = false }) {
  const dispatch = useDispatch();
  const showToast = useToast();

  const [formData, setFormData] = useState(() => hotelToEdit
    ? {
        title: hotelToEdit.title ?? "",
        description: hotelToEdit.description ?? "",
        latitude: hotelToEdit.latitude ?? "",
        longitude: hotelToEdit.longitude ?? "",
        price: hotelToEdit.price ?? "",
        image: hotelToEdit.image ?? ""
      }
    : {
        title: "",
        description: "",
        latitude: "",
        longitude: "",
        price: "",
        image: ""
      });

  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(() => {
    if (!hotelToEdit?.image) {
      return "";
    }

    return hotelToEdit.image.startsWith("http")
      ? hotelToEdit.image
      : `http://localhost:5000${hotelToEdit.image}`;
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      if (!file.type.startsWith("image/")) {
        setErrors({
          ...errors,
          image: "Please select a valid image file."
        });
        return;
      }

      setImageFile(file);

      const imageURL = URL.createObjectURL(file);

      setFormData({
        ...formData,
        image: imageURL
      });

      setPreview(imageURL);

      setErrors({
        ...errors,
        image: ""
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Hotel title is required.";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required.";
    }

    const latitude = Number(formData.latitude);
    const longitude = Number(formData.longitude);
    const price = Number(formData.price);

    if (
      formData.latitude === "" ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90
    ) {
      newErrors.latitude = "Enter a valid latitude (-90 to 90).";
    }

    if (
      formData.longitude === "" ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      newErrors.longitude = "Enter a valid longitude (-180 to 180).";
    }

    if (
      formData.price === "" ||
      !Number.isFinite(price) ||
      price <= 0
    ) {
      newErrors.price = "Price must be greater than zero.";
    }

    if (!imageFile && !hotelToEdit?.image) {
      newErrors.image = "Please upload a hotel image.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      latitude: "",
      longitude: "",
      price: "",
      image: ""
    });

    setImageFile(null);
    setPreview("");
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (hotelToEdit) {
      const hotelData = new FormData();

      hotelData.append("title", formData.title);
      hotelData.append("description", formData.description);
      hotelData.append("latitude", formData.latitude);
      hotelData.append("longitude", formData.longitude);
      hotelData.append("price", formData.price);

      if (imageFile) {
        hotelData.append("image", imageFile);
      }

      try {
        setSubmitting(true);

        const response = await fetch(
          `http://localhost:5000/api/hotels/${hotelToEdit.id}`,
          {
            method: "PUT",
            body: hotelData
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to update hotel");
        }

        dispatch(updateHotel(data.hotel));
        showToast("Hotel updated successfully.");
        onCancel();
      } catch (error) {
        showToast(
          error instanceof Error ? error.message : "Failed to update hotel.",
          "error"
        );
      } finally {
        setSubmitting(false);
      }

      return;
    }

    const hotelData = new FormData();

    hotelData.append("title", formData.title);
    hotelData.append("description", formData.description);
    hotelData.append("latitude", formData.latitude);
    hotelData.append("longitude", formData.longitude);
    hotelData.append("price", formData.price);
    hotelData.append("image", imageFile);

    try {
      setSubmitting(true);

      const response = await fetch(
        "http://localhost:5000/api/hotels",
        {
          method: "POST",
          body: hotelData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add hotel");
      }

      dispatch(addHotel(data.hotel));
      showToast("Hotel added successfully.");

      if (onSaved) {
        onSaved();
      } else {
        resetForm();
      }
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Failed to add hotel.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className={`hotel-form${inPage ? " hotel-form-page" : ""}`} onSubmit={handleSubmit}>
      <div className="form-heading">
        <div>
          <h2 id="hotel-form-title">{hotelToEdit ? "Edit your stay" : "Add a new stay"}</h2>
          <p>Share the details guests need to find this property.</p>
        </div>
      </div>

      <div className="hotel-form-layout">
        <div className="image-upload-panel">
          <label className="form-field">
            Hotel image
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              aria-invalid={Boolean(errors.image)}
            />
          </label>
          {errors.image && <p className="error">{errors.image}</p>}
          {preview ? (
            <img
              src={preview}
              alt="Hotel preview"
              className="image-preview"
            />
          ) : (
            <div className="upload-hint">
              <span aria-hidden="true">⇧</span>
              <strong>Click to upload image</strong>
              <small>JPG or PNG · Max 5MB</small>
            </div>
          )}
        </div>

        <div className="form-fields">
          <label className="form-field">
            Hotel name
            <input
              type="text"
              name="title"
              placeholder="Enter hotel name"
              value={formData.title}
              onChange={handleChange}
              aria-invalid={Boolean(errors.title)}
            />
          </label>
          {errors.title && <p className="error">{errors.title}</p>}

          <label className="form-field">
            Description
            <textarea
              name="description"
              placeholder="Enter description"
              value={formData.description}
              onChange={handleChange}
              aria-invalid={Boolean(errors.description)}
            />
          </label>
          {errors.description && <p className="error">{errors.description}</p>}

          <label className="form-field">
            Price per night (₹)
            <input
              type="number"
              min="0"
              step="any"
              name="price"
              placeholder="Enter price"
              value={formData.price}
              onChange={handleChange}
              aria-invalid={Boolean(errors.price)}
            />
          </label>
          {errors.price && <p className="error">{errors.price}</p>}

          <div className="coordinate-fields">
            <label className="form-field">
              Latitude
              <input
                type="number"
                step="any"
                name="latitude"
                placeholder="e.g. 11.9345"
                value={formData.latitude}
                onChange={handleChange}
                aria-invalid={Boolean(errors.latitude)}
              />
            </label>
            <label className="form-field">
              Longitude
              <input
                type="number"
                step="any"
                name="longitude"
                placeholder="e.g. 79.8355"
                value={formData.longitude}
                onChange={handleChange}
                aria-invalid={Boolean(errors.longitude)}
              />
            </label>
          </div>
          {errors.latitude && <p className="error">{errors.latitude}</p>}
          {errors.longitude && <p className="error">{errors.longitude}</p>}

          <div className="form-actions">
            <button type="button" className="secondary-button" onClick={onCancel}>
              Cancel
            </button>
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? "Saving..." : hotelToEdit ? "Save changes" : "Add Hotel"}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

export default HotelForm;
