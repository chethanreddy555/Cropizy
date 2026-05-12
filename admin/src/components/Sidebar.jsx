import { NavLink, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/adminConfig';

const NAV = [
  { path: '/', icon: '📊', label: 'Dashboard' },
  { path: '/users', icon: '👥', label: 'Users' },
  { path: '/listings', icon: '🌾', label: 'Listings' },
  { path: '/orders', icon: '📦', label: 'Orders' },
  { path: '/disputes', icon: '⚖️', label: 'Disputes' },
  { path: '/mandi', icon: '📈', label: 'Mandi Prices' },
  { path: '/exports', icon: '📄', label: 'Export Docs' },
  { path: '/payouts', icon: '💰', label: 'Payouts' },
  { path: '/transporters', icon: '🚛', label: 'Transporters' },
];

export default function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <aside className="w-60 min-h-screen bg-[#0F4526] flex flex-col">
      <div className="px-6 py-6 border-b border-[#1A6B3C]">
        <p className="text-white text-xl font-bold">🌱 Cropizy</p>
        <p className="text-[#7ABA99] text-xs mt-0.5">Admin Panel</p>
      </div>

      <nav className="flex-1 py-4">
        {NAV.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#1A6B3C] text-white'
                  : 'text-[#7ABA99] hover:bg-[#1A6B3C] hover:text-white'
              }`
            }
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-6 py-4 border-t border-[#1A6B3C]">
        <button
          onClick={handleLogout}
          className="w-full text-left text-sm text-[#7ABA99] hover:text-white flex items-center gap-3 py-2 transition-colors"
        >
          <span>🚪</span> Logout
        </button>
      </div>
    </aside>
  );
}
