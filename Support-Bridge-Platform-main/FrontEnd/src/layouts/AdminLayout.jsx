import { Outlet } from 'react-router-dom';
import AdminTopNav from '../components/admin/AdminTopNav';
import Breadcrumbs from '../components/common/Breadcrumbs';

const AdminLayout = () => {
  return (
    <div className="admin-layout-shell min-h-screen bg-[#f3f7fc]" dir="rtl">
      <div className="fixed top-[68px] right-0 left-0 z-40 md:top-0 md:right-56">
        <AdminTopNav theme="blue" />
      </div>

      <div className="fixed top-[136px] right-0 left-0 z-30 md:top-[68px] md:right-56">
        <Breadcrumbs homePath="/admin/dashboard" homeLabel="لوحة الإدارة" />
      </div>

      <div className="admin-layout-content">
        <Outlet />
      </div>

      <footer className="fixed right-0 bottom-0 left-0 z-40 bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] px-4 py-2 text-center text-xs text-white shadow-[0_-4px_18px_rgba(6,31,61,0.15)] md:right-56 md:text-sm">
        بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى معايير الخصوصية
      </footer>
    </div>
  );
};

export default AdminLayout;