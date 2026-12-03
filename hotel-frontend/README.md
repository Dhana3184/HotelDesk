# HotelDesk

HotelDesk is a hotel listing management application developed using React.js, Redux, Node.js, Express.js and PostgreSQL. It allows users to view, search, filter, add, edit and delete hotel listings, upload hotel images, and view individual hotel details with their map locations.

## Features

- Browse hotels using a responsive card-based layout.
- Search hotels by title.
- Filter hotels by minimum and maximum price.
- View hotel listings with pagination.
- Add, edit and delete hotel details.
- Reuse a single form component for adding and editing hotels.
- Upload and preview hotel images.
- View complete hotel descriptions, prices and location details.
- Display hotel locations on a map using the provided latitude and longitude.
- Retrieve the user's current coordinates using the browser's Geolocation API.
- Form validation for required fields and location coordinates.
- Display success notifications after successful deletion.
- Dynamic page titles and meta tags using React Helmet.
- Image alt attributes for accessibility and SEO.
- Single Page Application (SPA) with reusable form, hotel card and pagination components.

## Technology Stack

- **Frontend:** React.js, Vite, Redux Toolkit, React Router DOM, HTML, CSS
- **Backend:** Node.js, Express.js
- **Database:** PostgreSQL
- **Image Uploads:** Multer
- **SEO:** React Helmet Async

## Project Structure

```text
hotel-backend/       Express API and server-side image storage
hotel-management/    React frontend
```

## Requirements

- Node.js and npm
- PostgreSQL
- A PostgreSQL database with a `hotels` table containing `id`, `title`, `description`, `latitude`, `longitude`, `price`, and `image` columns.

This project does not include database migrations. Create the database and `hotels` table before starting the application.

## Run Locally

### 1. Backend Setup

Create `hotel-backend/.env` with your PostgreSQL connection details:

```env
DB_USER=your_database_user
DB_HOST=localhost
DB_NAME=your_database_name
DB_PASSWORD=your_database_password
DB_PORT=5432
PORT=5000
```

Open a terminal from the project root:

```sh
cd hotel-backend
npm install
node server.js
```

The backend runs at:

`http://localhost:5000`

### 2. Frontend Setup

Open a second terminal:

```sh
cd hotel-management
npm install
npm run dev
```

Open the local URL printed by Vite.

The frontend communicates with the backend at:

`http://localhost:5000`

## Database and Image Storage

- PostgreSQL stores hotel information.
- Native SQL queries are used for database operations instead of an ORM.
- Multer handles image uploads.
- Uploaded images are stored on the Node.js server in the `uploads` directory.
- The image file path is stored in the PostgreSQL database.

## API Endpoints

All endpoints are served under `/api/hotels`.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/hotels` | Retrieve hotel listings with search, price filters and pagination |
| `POST` | `/api/hotels` | Create a hotel listing with an image upload |
| `PUT` | `/api/hotels/:id` | Update an existing hotel listing |
| `DELETE` | `/api/hotels/:id` | Delete a hotel listing |

The GET endpoint supports the following query parameters:

- `search` – Search by hotel title.
- `minPrice` – Filter by minimum price.
- `maxPrice` – Filter by maximum price.
- `limit` – Number of records to retrieve.
- `offset` – Number of records to skip.

## Frontend Checks

Run these commands from the `hotel-management` directory:

```sh
npm run build
```

If a lint script is configured in `package.json`, you can also run:

```sh
npm run lint
```

## Sample Data

The application uses sample hotel records for demonstrating hotel listing management and CRUD operations. Prices and coordinates are illustrative and do not represent verified live hotel information.