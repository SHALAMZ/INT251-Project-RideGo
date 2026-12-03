Build **RideGo**, a simple bus and van ticket booking SPA for an INT251 React final project.

**Priority:** beginner-friendly, minimal code, easy to explain during a live presentation. Avoid overengineering, duplicated logic, unnecessary abstractions, dependencies, and verbose explanations.

### Tech Stack
- Vite + React + TypeScript (strict, no `any`)
- React Router Data Mode: createBrowserRouter, RouterProvider
- json-server with db.json
- CSS Modules
- Context + useReducer

### Passenger Mode
- Home: recommended trips and search form (origin, destination, travel date, time).
- Trip list: filter by Bus/Van, route, date and time using URL query parameters.
- Trip detail: vehicle type, departure/arrival time, price, available seats and driver profile.
- Booking: passenger name, phone, seat quantity, total price and confirmation.
- My Tickets: booking details, status and unique QR code containing booking ID.
- Driver profile: name, average rating (1–5 stars), completed trips and reviews.
- Allow passengers to rate drivers once per completed booking.

### Admin Mode
- Simple dashboard: total trips, bookings and checked-in passengers.
- Trip management: full CRUD for trips.
- Manage destinations and drivers using simple forms.
- View passenger bookings.
- QR scanner using device camera, with manual booking ID fallback.
- Validate booking and trip before check-in. Prevent duplicate check-in.
- Mark trips as completed.

Use a simple Passenger/Admin switch in the navigation. No authentication or authorization system required.

### Data
Use four related resources:
- locations: id, province, name
- drivers: id, name, photo
- trips: id, originId, destinationId, driverId, vehicleType, departureTime, arrivalTime, price, capacity, status
- bookings: id, tripId, passengerName, phone, quantity, totalPrice, status, rating, review

Use consistent string IDs. Seed at least 10 realistic Thai records per resource.

Derive available seats, average driver rating and completed trip count from existing data. Do not store duplicated calculated values.

### Mandatory Course Requirements
- Typed props, state, events, API data and reducer actions.
- useState, useEffect, useRef and a custom hook.
- Context + useReducer + Provider for current passenger session.
- At least 5 genuinely reusable typed components.
- At least one component using children.
- Controlled forms with validation messages.
- Nested layouts, NavLink, dynamic :id routes, list/create/edit pages.
- Route loaders for reads and actions for writes.
- React Router Form, useNavigation, errorElement and 404 page.
- REST API layer checking res.ok.
- Full CRUD on trips.
- Loading, empty and error states.
- npm run build must pass.

### Routes
- /
- /trips
- /trips/:id
- /tickets
- /tickets/:id
- /admin
- /admin/trips
- /admin/trips/new
- /admin/trips/:id/edit
- /admin/locations
- /admin/drivers
- /admin/bookings
- /admin/check-in

### UI
Modern, clean, responsive transport booking website. Use navy blue, royal blue and white, clear typography, reusable cards, simple tables and status badges. Thai locations and THB currency. Keep the interface consistent.

### Coding Rules
- Organize src into components, routes, api, context, types and utils.
- Prefer simple functions and readable names.
- Use native fetch.
- Share forms between create and edit pages.
- Use lightweight libraries only for QR generation and scanning.
- No Redux, Axios, UI frameworks, payment gateway, real authentication or external backend.
- Avoid unnecessary files, complex design patterns and excessive comments.
- Add short comments only where logic is difficult.

Inspect existing files before coding. Reuse working code if available. Implement directly without asking unnecessary questions or printing entire files in chat.

Run the build, fix errors and create a concise README with setup commands, routes, file structure and course requirement mapping.

Keep all responses short to minimize token usage.
