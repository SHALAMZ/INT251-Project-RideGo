import { Link, NavLink, Outlet, useNavigation } from "react-router";
import { House, LogOut, Search, Ticket } from "lucide-react";
import logo from "../../assets/logo.svg";
import logoWhite from "../../assets/logo-white.svg";
import CompletionModal from "../../components/passenger/CompletionModal";
import ModeSwitch from "../../components/ModeSwitch";
import { usePassenger } from "../../context/PassengerContext";

// เมนูหลักของฝั่งผู้โดยสาร
const passengerLinks = [
  { to: "/", label: "หน้าแรก", icon: House, end: true },
  { to: "/trips", label: "ค้นหาเที่ยวรถ", icon: Search, end: false },
  { to: "/tickets", label: "ตั๋วของฉัน", icon: Ticket, end: false },
];

export default function RootLayout() {
  const navigation = useNavigation();
  const { state, dispatch } = usePassenger();

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
          <Link to="/" className="shrink-0">
            <img src={logo} alt="RideGo" className="h-8 w-auto sm:h-9" />
          </Link>

          <nav className="hidden flex-1 gap-1 md:flex">
            {passengerLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:text-slate-900"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3">
            {state.passenger && (
              <span className="hidden items-center gap-2 text-sm text-slate-600 lg:flex">
                สวัสดี, {state.passenger.name}
                <button
                  onClick={() => dispatch({ type: "logout" })}
                  className="text-slate-400 hover:text-slate-700"
                  aria-label="ออกจากระบบ"
                >
                  <LogOut className="size-4" />
                </button>
              </span>
            )}
            <ModeSwitch isAdmin={false} />
          </div>
        </div>

        {navigation.state !== "idle" && (
          <div className="h-0.5 animate-pulse bg-blue-600" />
        )}
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-24 md:pb-10">
        <Outlet />
      </main>

      <footer className="hidden bg-slate-900 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-6 text-sm text-slate-400">
          <img src={logoWhite} alt="RideGo" className="h-7 w-auto" />
          <p>© 2569 RideGo · จองตั๋วรถบัสและรถตู้ทั่วไทย</p>
        </div>
      </footer>

      {/* แสดง Modal เมื่อมีเที่ยวรถที่เดินทางเสร็จแล้วและสามารถรีวิวได้ */}
      <CompletionModal />

      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-slate-200 bg-white md:hidden">
        {passengerLinks.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2 text-xs font-medium ${isActive ? "text-blue-600" : "text-slate-500"}`
            }
          >
            <Icon className="size-5" />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
