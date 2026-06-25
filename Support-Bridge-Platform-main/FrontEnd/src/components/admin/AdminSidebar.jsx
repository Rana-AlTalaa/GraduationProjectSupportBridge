import { LayoutGrid, Users, Building2, UserCheck, Settings, LogOut, Menu, X, RotateCcw } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import useAuthStore from '../../stores/useAuthStore';

const NavItem = ({ label, icon, path, active, onClick }) => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => { navigate(path); onClick?.(); }}
      className={`w-full flex items-center justify-start gap-3 px-4 py-3 rounded-xl transition-all ${
        active ? 'bg-white/20 text-white font-bold' : 'text-white/70 hover:bg-white/10'
      }`}
    >
      {icon}
      <span className="text-sm">{label}</span>
    </button>
  );
};

const AdminSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const navItems = [
    { label: 'الرئيسية',   icon: <LayoutGrid size={20} />, path: '/admin/dashboard' },
    { label: 'المستفيدين', icon: <Users size={20} />,      path: '/admin/beneficiaries' },
    { label: 'المؤسسات',   icon: <Building2 size={20} />,  path: '/admin/associations' },
    { label: 'الطلبات المرفوضة', icon: <RotateCcw size={20} />, path: '/admin/rejected-requests' },
    { label: 'المناديب',   icon: <UserCheck size={20} />,  path: '/admin/delegates' },
    { label: 'الإعدادات',  icon: <Settings size={20} />,   path: '/admin/settings' },
  ];

  const SidebarContent = ({ onClose }) => (
    <div className="flex flex-col h-full p-4">
      {/* Logo */}
      <div className="mb-8 text-center">
        <h1 className="text-lg font-bold">جسر الدعم</h1>
        <p className="text-xs opacity-70">الإدارة العامة</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <NavItem
            key={item.path}
            {...item}
            active={location.pathname === item.path}
            onClick={onClose}
          />
        ))}
      </nav>

      {/* Logout */}
      <button
        onClick={() => {
          clearAuth();
          navigate('/admin/login');
        }}
        className="mt-auto mb-4 md:mb-16 bg-[#36B3A1] py-2 px-4 rounded-xl flex items-center justify-center gap-2 hover:bg-[#2a9d8d] transition"
      >
        <LogOut size={18} />
        <span className="text-sm font-bold">تسجيل خروج</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden fixed top-0 right-0 left-0 z-40 bg-[#005F54] text-white flex items-center justify-between px-4 py-3" dir="rtl">
        <h1 className="text-base font-bold">جسر الدعم</h1>
        <button onClick={() => setMobileOpen(true)}>
          <Menu size={24} />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex" dir="rtl">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          {/* Drawer */}
          <div className="relative w-64 bg-[#005F54] text-white h-full flex flex-col z-10">
            <button
              className="absolute top-3 left-3 text-white/70 hover:text-white"
              onClick={() => setMobileOpen(false)}
            >
              <X size={22} />
            </button>
            <SidebarContent onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-56 bg-[#005F54] text-white flex-col min-h-screen" dir="rtl">
        <SidebarContent />
      </aside>
    </>
  );
};

export default AdminSidebar;
