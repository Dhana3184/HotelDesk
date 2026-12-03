
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Fetch hotels from the backend
export const fetchHotels = createAsyncThunk(
  "hotels/fetchHotels",
  async () => {
    let response;

    try {
      response = await fetch(
        "http://localhost:5000/api/hotels?limit=100&offset=0"
      );
    } catch {
      throw new Error(
        "Cannot reach the hotel API. Start the backend with `npm start` in hotel-backend."
      );
    }

    if (!response.ok) {
      throw new Error(`Failed to load hotels (HTTP ${response.status}).`);
    }

    const data = await response.json();

    return data.hotels;
  }
);

const hotelSlice = createSlice({
  name: "hotels",

  initialState: {
    hotels: [],
    loading: false,
    error: null,
    initialized: false
  },

  reducers: {
    addHotel: (state, action) => {
      state.hotels.push(action.payload);
    },

    updateHotel: (state, action) => {
      const index = state.hotels.findIndex(
        (hotel) => hotel.id === action.payload.id
      );

      if (index !== -1) {
        state.hotels[index] = action.payload;
      }
    },

    deleteHotel: (state, action) => {
      state.hotels = state.hotels.filter(
        (hotel) => hotel.id !== action.payload
      );
    }
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchHotels.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchHotels.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.hotels = action.payload;
      })

      .addCase(fetchHotels.rejected, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.error = action.error.message;
      });
  }
});

export const { addHotel, updateHotel, deleteHotel } =
  hotelSlice.actions;

export default hotelSlice.reducer;
