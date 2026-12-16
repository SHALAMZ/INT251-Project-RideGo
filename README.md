# RideGo

INT251 Frontend Development

## Getting Started

```bash
npm install
npm run server     # Start json-server on port 3001 (Terminal 1)
npm run dev        # Start the web app on port 5173 (Terminal 2)
npm run build      # Run type checking and build the project
npm run reset-db   # Reset the database to its initial state (run before each demo)
```

On the first run of `npm run server`, the system automatically creates `db.json` from `db.seed.json` if it does not already exist.

## Demo Guide

Use the following sample data to test the application:

- **My Tickets:** Use phone number `0812345678`
- **Check-in:** Use booking code `BK-1008`
- **Rate a Driver:** Use `BK-1004` (phone: `0957778899`) or `BK-1007` (phone: `0812345678`)
- **BK-1017:** A cancelled booking
- **trip-13:** A fully booked trip
- **trip-14:** A cancelled trip

The application has two modes: Passenger and Admin. You can switch between them using the toggle in the top-right corner. There is currently no actual authentication system.

## Features

### Passenger

- Search for trips and filter by origin, destination, date, time, and number of passengers.
- View trip details, driver profiles, and seat layouts. Seat colors indicate seat availability.
- Book tickets by selecting multiple seats. Once a seat is selected, it will no longer appear as an available option in other seat selections.
- View tickets using a phone number. Valid tickets display a booking code to present during check-in.
- Rate drivers once per booking after the trip is completed.

### Admin

- View an overview dashboard with key statistics.
- Create, edit, delete, and complete trips.
- Manage locations and drivers.
- View all bookings, search bookings, check in passengers on their behalf, and cancel bookings.
- Check in passengers by entering their booking codes.

Booking statuses (Confirmed, Checked In, Traveling, Completed, No-show, and Cancelled) are not stored directly in the database. Instead, they are calculated from the actual data in `utils/bookingStatus.ts`. Available seats and drivers' average ratings are calculated in the same way.

## Routes

| Path | Page |
|---|---|
| `/` | Home page with a search form and recommended trips |
| `/trips` | Trip listing with query-based filters, such as `?from=&to=&date=&time=&passengers=&type=` |
| `/trips/:id` | Trip details and booking form |
| `/tickets` | My Tickets |
| `/tickets/:id` | Ticket details and booking code |
| `/tickets/:id/review` | Driver rating page |
| `/admin` | Admin dashboard |
| `/admin/trips` | Trip management |
| `/admin/trips/new`, `/admin/trips/:id/edit` | Create and edit trip forms (both use the same form component) |
| `/admin/locations`, `/admin/drivers` | Location and driver management |
| `/admin/bookings` | All bookings |
| `/admin/check-in` | Check-in using a booking code |
| `*` | 404 Not Found page |

## Project Structure

```text
db.seed.json         Initial data
src/
  api/               Functions for communicating with json-server
  components/
    shared/          Components shared by both passenger and admin sides (11 files)
    passenger/       Passenger-side components (6 files)
    admin/           Admin-side components (6 files)
  context/           PassengerContext (useReducer) for managing the current passenger
  routes/
    passenger/       Passenger pages with their own loaders and actions
    admin/           Admin pages
  types/             TypeScript type definitions
  utils/             Utility functions and custom hooks
  router.tsx         Application route configuration
  main.tsx           Application entry point
```