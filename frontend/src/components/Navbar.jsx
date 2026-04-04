import { Link, useNavigate } from 'react-router-dom';
import { Gamepad2, LogOut, User } from 'lucide-react';

function Navbar() {
  const navigate = useNavigate();
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <nav className="glass-panel sticky top-0 z-50 px-3 md:px-6 py-3 md:py-4 border-b border-gray-700">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group shrink-0">
          <Gamepad2 className="w-6 h-6 md:w-8 md:h-8 text-red-500 group-hover:text-red-400 transition" />
          <span className="text-lg md:text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-amber-500">
            UHC NOVA
          </span>
        </Link>
        
        <div className="flex gap-2 md:gap-4 items-center">
          {token && user ? (
            <>
              <Link to="/dashboard" className="flexItems text-gray-300 hover:text-white transition flex items-center gap-1.5 md:gap-2 bg-gray-800/50 pr-2.5 md:pr-4 rounded-full border border-gray-700/50 hover:border-gray-600">
                <img 
                  src={user.avatarUrl ? `${user.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${user.username}`}
                  alt={user.username}
                  className="w-7 h-7 md:w-8 md:h-8 rounded-full border border-gray-600 bg-gray-900 object-cover"
                />
                <span className="font-bold tracking-wide text-sm md:text-base max-w-[80px] md:max-w-none truncate">{user.username}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-red-400 hover:text-red-300 transition p-1.5"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden md:inline">Salir</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-300 hover:text-white transition text-sm md:text-base">Ingresar</Link>
              <Link to="/register" className="px-3 md:px-4 py-1.5 md:py-2 bg-red-600 hover:bg-red-500 text-white rounded-md transition font-semibold shadow-lg shadow-red-500/30 text-sm md:text-base whitespace-nowrap">
                Registrarse
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
