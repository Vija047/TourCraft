import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, User, LogOut, Plus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <motion.nav 
      initial= {{ y: -100 }
}
animate = {{ y: 0 }}
className = "bg-white shadow-sm border-b border-gray-200"
    >
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" >
        <div className="flex justify-between items-center h-16" >
            {/* Logo */ }
            < Link to = "/" className = "flex items-center space-x-2" >
                <div className="flex items-center justify-center w-8 h-8 bg-primary-500 rounded-lg" >
                    <Play className="w-5 h-5 text-white" />
                        </div>
                        < span className = "text-xl font-bold text-gray-900" > TourCraft </span>
                            </Link>

{/* Navigation Links */ }
<div className="flex items-center space-x-4" >
{
    user?(
              <>
    <Link
                  to="/dashboard"
className = "text-gray-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors"
    >
    Dashboard
    </Link>
    < Link
to = "/editor"
className = "flex items-center space-x-1 bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
    >
    <Plus className="w-4 h-4" />
        <span>New Tour </span>
            </Link>

{/* User Menu */ }
<div className="relative group" >
    <button className="flex items-center space-x-2 text-gray-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors" >
        <User className="w-4 h-4" />
            <span>{ user.firstName } </span>
            </button>

{/* Dropdown */ }
<div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200" >
    <Link
                      to="/profile"
className = "block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
    >
    Profile
    </Link>
    < button
onClick = { handleLogout }
className = "flex items-center space-x-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
    >
    <LogOut className="w-4 h-4" />
        <span>Sign out </span>
            </button>
            </div>
            </div>
            </>
            ) : (
    <>
    <Link
                  to= "/login"
className = "text-gray-700 hover:text-primary-500 px-3 py-2 rounded-md text-sm font-medium transition-colors"
    >
    Sign In
        </Link>
        < Link
to = "/register"
className = "bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
    >
    Get Started
        </Link>
        </>
            )}
</div>
    </div>
    </div>
    </motion.nav>
  );
};

export default Navbar;