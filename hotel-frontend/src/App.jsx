
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import HotelList from "./pages/HotelList";
import HotelCreate from "./pages/HotelCreate";
import HotelDetail from "./pages/HotelDetail";
import { ToastProvider } from "./components/ToastProvider";

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <Routes>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<HotelList />} />
            <Route path="/hotels" element={<HotelList />} />
            <Route path="/add-hotel" element={<HotelCreate />} />
            <Route path="/hotel/:id" element={<HotelDetail />} />
          </Route>
        </Routes>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
