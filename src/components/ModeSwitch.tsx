import { Link } from 'react-router';

const switchClass = (on: boolean) =>
  `rounded-md px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap sm:px-3 ${on ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`;

// ปุ่มสลับระหว่างหน้าผู้โดยสารกับหน้าผู้ดูแล ซึ่งแสดงในทั้งสองหน้า
export default function ModeSwitch({ isAdmin }: { isAdmin: boolean }) {
  return (
    <div className="flex shrink-0 rounded-lg bg-slate-100 p-1">
      <Link to="/" className={switchClass(!isAdmin)}>ผู้โดยสาร</Link>
      <Link to="/admin" className={switchClass(isAdmin)}>ผู้ดูแล</Link>
    </div>
  );
}
