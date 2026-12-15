import { useRef, useState } from 'react';
import { Link, NavLink, Outlet, useFetcher, useLocation, useNavigation } from 'react-router';
import { Bus, Check, ChevronDown, LayoutDashboard, MapPin, Ticket, UserCheck, UserRound } from 'lucide-react';
import logo from '../../assets/logo.svg';
import ModeSwitch from '../../components/ModeSwitch';
import Toast from '../../components/admin/Toast';
import type { Notice } from '../../types';
import { ADMIN_FETCHER_KEY } from '../../utils/useActionFetcher';
import { useDismiss } from '../../utils/useDismiss';

const links = [
  { to: '/admin', label: 'แดชบอร์ด', icon: LayoutDashboard, end: true },
  { to: '/admin/trips', label: 'เที่ยวรถ', icon: Bus, end: false },
  { to: '/admin/bookings', label: 'รายการจอง', icon: Ticket, end: false },
  { to: '/admin/check-in', label: 'เช็กอิน', icon: UserCheck, end: false },
  { to: '/admin/locations', label: 'สถานี', icon: MapPin, end: false },
  { to: '/admin/drivers', label: 'คนขับ', icon: UserRound, end: false },
];

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `-mb-px flex items-center gap-2 border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap ${
    isActive ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-600 hover:text-slate-900'
  }`;

const menuClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${
    isActive ? 'bg-blue-50 font-semibold text-blue-700' : 'text-slate-700 hover:bg-slate-50'
  }`;

export default function AdminLayout() {
  const navigation = useNavigation();
  const { pathname } = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useDismiss(menuRef, isMenuOpen, () => setIsMenuOpen(false));
  // Success message of the last dialog action (errors are shown inside the dialog)
  const result = useFetcher<Notice>({ key: ADMIN_FETCHER_KEY }).data;

  // The page shown on the mobile menu button
  const current = links.find((l) => (l.end ? pathname === l.to : pathname.startsWith(l.to))) ?? links[0];
  const CurrentIcon = current.icon;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        {/* Row 1: logo + mode switch */}
        <div className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 px-4 lg:px-8">
          <Link to="/admin" className="shrink-0">
            <img src={logo} alt="RideGo" className="h-8 w-auto" />
          </Link>
          <ModeSwitch isAdmin />
        </div>

        {/* Row 2 on desktop: horizontal menu */}
        <nav className="hidden gap-1 px-2 md:flex lg:px-6">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={tabClass}>
              <Icon className="size-4" /> {label}
            </NavLink>
          ))}
        </nav>

        {/* Row 2 on mobile: dropdown showing the current page */}
        <div ref={menuRef} className="relative px-4 py-2 md:hidden">
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-label="เมนูผู้ดูแล"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`flex h-11 w-full items-center gap-3 rounded-lg border bg-white px-3 text-left ${
              isMenuOpen ? 'border-blue-600 ring-2 ring-blue-600/20' : 'border-slate-300'
            }`}
          >
            <CurrentIcon className="size-5 text-blue-600" />
            <span className="flex-1 text-sm font-semibold">{current.label}</span>
            <ChevronDown className={`size-5 text-slate-400 transition ${isMenuOpen ? 'rotate-180' : ''}`} />
          </button>
          {isMenuOpen && (
            <nav className="absolute inset-x-4 top-full z-30 flex flex-col rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-900/10">
              {links.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} className={menuClass} onClick={() => setIsMenuOpen(false)}>
                  {({ isActive }) => (
                    <>
                      <Icon className="size-5" />
                      <span className="flex-1">{label}</span>
                      {isActive && <Check className="size-4" />}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          )}
        </div>
        {navigation.state !== 'idle' && <div className="h-0.5 animate-pulse bg-blue-600" />}
      </header>
      <Toast notice={result?.ok ? result : undefined} />
      <main className="w-full px-4 py-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
