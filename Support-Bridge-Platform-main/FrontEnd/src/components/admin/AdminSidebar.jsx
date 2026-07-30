import { LayoutGrid, Users, Building2, UserCheck, Settings, LogOut, Menu, X, RotateCcw, Bell, Headphones } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import useAuthStore from '../../stores/useAuthStore';
import logo from '../../assets/lego.png';

const NavItem = ({ label, icon, path, active, onClick }) => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => { navigate(path); onClick?.(); }}
      className={`w-full flex items-center justify-start gap-3 px-4 py-3 rounded-xl transition-all ${
        active ? 'bg-white/20 text-white font-bold shadow-sm ring-1 ring-white/15' : 'text-white/75 hover:bg-white/10 hover:text-white'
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
    { label: 'الإشعارات',  icon: <Bell size={20} />,       path: '/admin/notifications' },
    { label: 'الإعدادات',  icon: <Settings size={20} />,   path: '/admin/settings' },
    { label: 'طلبات الدعم الفني', icon: <Headphones size={20} />, path: '/admin/support-requests' },
  ];

  const SidebarContent = ({ onClose }) => (
    <div className="flex h-full flex-col p-4">
      {/* Logo */}
      <div className="mb-8 text-center">
        <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-md ring-1 ring-black/5">
          <img src={logo} alt="شعار جسر الدعم" className="h-full w-full object-contain" />
        </div>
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
          navigate('/login');
        }}
        className="mt-auto mb-4 flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/15 px-4 py-2 text-white shadow-sm backdrop-blur-sm transition hover:bg-white/25 md:mb-16"
      >
        <LogOut size={18} />
        <span className="text-sm font-bold">تسجيل خروج</span>
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="fixed top-0 right-0 left-0 z-40 flex items-center justify-between bg-gradient-to-l from-[#061f3d] via-[#064d8d] to-[#0875d1] px-4 py-3 text-white shadow-lg shadow-[#061f3d]/20 md:hidden" dir="rtl">
        <div className="flex items-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-black/5">
            <img src={logo} alt="شعار جسر الدعم" className="h-full w-full object-contain" />
          </div>
          <h1 className="text-base font-bold">جسر الدعم</h1>
        </div>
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
          <div className="relative z-10 flex h-full w-64 flex-col bg-gradient-to-b from-[#061f3d] via-[#063f78] to-[#0875d1] text-white shadow-2xl">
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
      <aside className="hidden min-h-screen w-56 shrink-0 flex-col bg-gradient-to-b from-[#061f3d] via-[#063f78] to-[#0875d1] text-white shadow-xl shadow-[#061f3d]/15 md:flex" dir="rtl">
        <SidebarContent />
      </aside>
    </>
  );
};

export default AdminSidebar;
