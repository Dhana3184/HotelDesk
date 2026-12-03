import { Link, Outlet, useLocation } from "react-router-dom";

function AdminLayout() {
  const isDetailPage = useLocation().pathname.startsWith("/hotel/");

  return (
    <div className={`admin-layout${isDetailPage ? " detail-layout" : ""}`}>
      <header className="site-header">
        <Link className="site-brand" to="/" aria-label="Hotel Desk home">
          <span className="site-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M4 20V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v15M15 9h4a1 1 0 0 1 1 1v10M8 7h3m-3 4h3m-3 4h3m7-3v1m-2 2h2m-7 5v-4h3v4M3 20h18" />
            </svg>
          </span>
          <span>Hotel Desk</span>
        </Link>
      </header>
      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
