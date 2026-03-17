import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { Menu, X, Code, Calendar, Users, Bell } from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const onLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const navLinks = isAuthenticated ? [
    { name: 'Dashboard', path: '/dashboard', icon: Code },
    { name: 'Matches', path: '/matches', icon: Users },
    { name: 'Requests', path: '/requests', icon: Bell },
    { name: 'Calendar', path: '/calendar', icon: Calendar },
    { name: 'Profile', path: '/profile', icon: undefined },
  ] : [
    { name: 'Login', path: '/login', icon: undefined },
    { name: 'Register', path: '/register', icon: undefined },
  ];

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center space-x-2">
              <div className="bg-primary-500 text-white p-2 rounded-lg">
                <Code size={24} />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900">SkillSwap</span>
            </Link>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="text-slate-600 hover:text-primary-600 font-medium flex items-center space-x-1 transition-colors"
              >
                {link.icon && <link.icon size={18} />}
                <span>{link.name}</span>
              </Link>
            ))}
            {isAuthenticated && (
              <button
                onClick={onLogout}
                className="text-slate-600 hover:text-red-600 font-medium transition-colors"
              >
                Logout
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 hover:text-primary-600 focus:outline-none"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-slate-200">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-primary-600 hover:bg-slate-50"
                onClick={() => setIsOpen(false)}
              >
                <div className="flex items-center space-x-2">
                  {link.icon && <link.icon size={18} />}
                  <span>{link.name}</span>
                </div>
              </Link>
            ))}
            {isAuthenticated && (
              <button
                onClick={() => {
                  onLogout();
                  setIsOpen(false);
                }}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-red-600 hover:bg-slate-50"
              >
                Logout
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
