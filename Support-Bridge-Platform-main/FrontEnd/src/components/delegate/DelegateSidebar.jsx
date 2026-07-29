import { createElement, useState } from 'react';
import { Bell, FolderKanban, LayoutDashboard, LogOut, Menu, MessageCircle, QrCode, Settings, UsersRound, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import logo from '../../assets/lego.png';
import useAuthStore from '../../stores/useAuthStore';

const navigation = [
  { label: 'لوحة التحكم', path: '/delegate/dashboard', icon: LayoutDashboard },
  { label: 'المستفيدون', path: '/delegate/beneficiaries', icon: UsersRound },
  { label: 'المشاريع', path: '/delegate/projects', icon: FolderKanban },
  { label: 'مسح رمز QR', path: '/delegate/scanner', icon: QrCode },
  { label: 'الإشعارات', path: '/delegate/notifications', icon: Bell },
  { label: 'الرسائل', path: '/delegate/messages', icon: MessageCircle },
  { label: 'الإعدادات', path: '/delegate/settings', icon: Settings },
];

const DelegateSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [open, setOpen] = useState(false);
  const goTo = (path) => { navigate(path); setOpen(false); };

  const content = <div className="flex h-full flex-col p-4">
    <button type="button" onClick={() => goTo('/delegate/dashboard')} className="mb-7 rounded-2xl p-2 text-center hover:bg-white/10">
      <span className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-2xl bg-white p-2 shadow-lg ring-1 ring-white/70"><img src={logo} alt="شعار جسر الدعم" className="h-full w-full object-contain" /></span>
      <span className="block text-lg font-black text-white">جسر الدعم</span><span className="block text-xs font-semibold text-blue-100">بوابة المندوب</span>
    </button>
    <nav className="flex-1 space-y-1.5">{navigation.map(({ label, path, icon }) => {
      const active = location.pathname === path || (path === '/delegate/projects' && location.pathname.startsWith('/delegate/project/')) || (path === '/delegate/beneficiaries' && location.pathname.startsWith('/delegate/beneficiary-profile/'));
      return <button type="button" key={path} onClick={() => goTo(path)} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-right text-sm transition-all ${active ? 'bg-white/20 font-bold text-white shadow-sm ring-1 ring-white/20' : 'text-white/75 hover:-translate-x-0.5 hover:bg-white/10 hover:text-white'}`}>{createElement(icon, { size: 20 })}<span>{label}</span></button>;
    })}</nav>
    <button type="button" onClick={() => { clearAuth(); navigate('/login'); }} className="mb-10 mt-5 flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 font-bold text-white hover:bg-white/20 md:mb-3"><LogOut size={18} />تسجيل الخروج</button>
  </div>;

  return <>
    <div className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] px-4 text-white shadow-lg md:hidden"><button type="button" onClick={() => setOpen(true)} aria-label="فتح القائمة"><Menu size={25} /></button><div className="flex items-center gap-2"><span className="font-bold">بوابة المندوب</span><span className="flex h-10 w-10 rounded-xl bg-white p-1.5"><img src={logo} alt="جسر الدعم" className="object-contain" /></span></div></div>
    {open && <div className="fixed inset-0 z-[60] md:hidden"><button type="button" className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" onClick={() => setOpen(false)} aria-label="إغلاق القائمة" /><aside className="absolute right-0 top-0 h-full w-72 bg-gradient-to-b from-[#061f3d] via-[#0b4f86] to-[#0875d1] shadow-2xl"><button type="button" onClick={() => setOpen(false)} className="absolute left-4 top-4 rounded-lg p-1 text-white/75 hover:bg-white/10"><X size={22} /></button>{content}</aside></div>}
    <aside className="fixed bottom-0 right-0 top-0 z-50 hidden w-60 bg-gradient-to-b from-[#061f3d] via-[#0b4f86] to-[#0875d1] text-white shadow-2xl md:block">{content}</aside>
  </>;
};
export default DelegateSidebar;