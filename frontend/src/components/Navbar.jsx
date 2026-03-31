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
    <nav className="glass-panel sticky top-0 z-50 px-6 py-4 border-b border-gray-700">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <Gamepad2 className="w-8 h-8 text-red-500 group-hover:text-red-400 transition" />
          <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-red-500 to-amber-500">
            UHC NOVA
          </span>
        </Link>
        
        <div className="flex gap-4 items-center">
          {token && user ? (
            <>
              <Link to="/dashboard" className="flexItems text-gray-300 hover:text-white transition flex items-center gap-2 bg-gray-800/50 pr-4 rounded-full border border-gray-700/50 hover:border-gray-600">
                <img 
                  src={user.avatarUrl ? `http://localhost:5000${user.avatarUrl}` : `https://api.dicebear.com/7.x/initials/svg?seed=${user.username}`}
                  alt={user.username}
                  className="w-8 h-8 rounded-full border border-gray-600 bg-gray-900 object-cover"
                />
                <span className="font-bold tracking-wide">{user.username}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-red-400 hover:text-red-300 transition"
              >
                <LogOut className="w-5 h-5" />
                <span>Salir</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-300 hover:text-white transition">Ingresar</Link>
              <Link to="/register" className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-md transition font-semibold shadow-lg shadow-red-500/30">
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
