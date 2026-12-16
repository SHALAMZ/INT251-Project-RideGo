import { createBrowserRouter } from "react-router";
import RootLayout from "./routes/passenger/RootLayout";
import ErrorPage from "./routes/ErrorPage";
import NotFound from "./routes/NotFound";
import Home, { homeLoader } from "./routes/passenger/Home";
import TripList, { tripListLoader } from "./routes/passenger/TripList";
import TripDetail, {
  tripDetailAction,
  tripDetailLoader,
} from "./routes/passenger/TripDetail";
import Tickets, { ticketsLoader } from "./routes/passenger/Tickets";
import TicketDetail, { ticketLoader } from "./routes/passenger/TicketDetail";
import Review, { reviewAction, reviewLoader } from "./routes/passenger/Review";
import AdminLayout from "./routes/admin/AdminLayout";
import Dashboard, { dashboardLoader } from "./routes/admin/Dashboard";
import AdminTrips, {
  adminTripsAction,
  adminTripsLoader,
} from "./routes/admin/AdminTrips";
import TripEditor, {
  tripEditorAction,
  tripEditorLoader,
} from "./routes/admin/TripEditor";
import Locations, {
  locationsAction,
  locationsLoader,
} from "./routes/admin/Locations";
import Drivers, { driversAction, driversLoader } from "./routes/admin/Drivers";
import Bookings, {
  bookingsAction,
  bookingsLoader,
} from "./routes/admin/Bookings";
import CheckIn, { checkInAction } from "./routes/admin/CheckIn";

export const router = createBrowserRouter([
  {
    // หน้าผู้โดยสาร
    path: "/",
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <Home />, loader: homeLoader },
          { path: "trips", element: <TripList />, loader: tripListLoader },
          {
            path: "trips/:id",
            element: <TripDetail />,
            loader: tripDetailLoader,
            action: tripDetailAction,
          },
          { path: "tickets", element: <Tickets />, loader: ticketsLoader },
          {
            path: "tickets/:id",
            element: <TicketDetail />,
            loader: ticketLoader,
          },
          {
            path: "tickets/:id/review",
            element: <Review />,
            loader: reviewLoader,
            action: reviewAction,
          },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
  {
    // หน้าผู้ดูแล
    path: "/admin",
    element: <AdminLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        errorElement: <ErrorPage />,
        children: [
          { index: true, element: <Dashboard />, loader: dashboardLoader },
          {
            path: "trips",
            element: <AdminTrips />,
            loader: adminTripsLoader,
            action: adminTripsAction,
          },
          {
            path: "trips/new",
            element: <TripEditor />,
            loader: tripEditorLoader,
            action: tripEditorAction,
          },
          {
            path: "trips/:id/edit",
            element: <TripEditor />,
            loader: tripEditorLoader,
            action: tripEditorAction,
          },
          {
            path: "locations",
            element: <Locations />,
            loader: locationsLoader,
            action: locationsAction,
          },
          {
            path: "drivers",
            element: <Drivers />,
            loader: driversLoader,
            action: driversAction,
          },
          {
            path: "bookings",
            element: <Bookings />,
            loader: bookingsLoader,
            action: bookingsAction,
          },
          { path: "check-in", element: <CheckIn />, action: checkInAction },
          { path: "*", element: <NotFound /> },
        ],
      },
    ],
  },
]);
