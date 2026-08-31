import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { 
  FiHome, FiUser, FiActivity, FiHeart, FiClipboard, 
  FiPieChart, FiMenu, FiX, FiAlertCircle
} from 'react-icons/fi';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { path: '/dashboard', icon: FiHome, label: 'Dashboard' },
    { path: '/profile', icon: FiUser, label: 'Health Profile' },
    { path: '/daily-log', icon: FiClipboard, label: 'Daily Log' },
    { path: '/predictions', icon: FiHeart, label: 'Risk Predictions' },
    { path: '/symptoms', icon: FiAlertCircle, label: 'Symptom Checker' },
    { path: '/diet-plan', icon: FiActivity, label: 'Diet Plan' },
    { path: '/analytics', icon: FiPieChart, label: 'Analytics' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 z-30 h-full w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b bg-gradient-to-r from-primary-50 to-secondary-50">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <FiHeart className="text-white text-xl" />
            </div>
            <span className="font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">VitalFlow</span>
          </div>
          <button 
            className="lg:hidden text-gray-500 hover:text-gray-700"
            onClick={() => setSidebarOpen(false)}
          >
            <FiX size={24} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `
                flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200
                ${isActive 
                  ? 'bg-primary-50 text-primary-700 font-medium' 
                  : 'text-gray-600 hover:bg-gray-100'
                }
              `}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* App info section */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-gradient-to-r from-primary-50 to-secondary-50">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-400 to-secondary-400 rounded-full flex items-center justify-center">
              <FiHeart className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900">VitalFlow</p>
              <p className="text-xs text-gray-500">Health Guardian App</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:ml-64">
        {/* Top bar */}
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="flex items-center justify-between px-4 py-3">
            <button 
              className="lg:hidden text-gray-500 hover:text-gray-700"
              onClick={() => setSidebarOpen(true)}
            >
              <FiMenu size={24} />
            </button>
            <div className="flex-1 lg:hidden text-center">
              <span className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">VitalFlow</span>
            </div>
            <div className="hidden lg:block">
              <h1 className="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">
                VitalFlow - Your Health Guardian
              </h1>
            </div>
            <div className="w-8 lg:hidden" /> {/* Spacer for alignment */}
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
