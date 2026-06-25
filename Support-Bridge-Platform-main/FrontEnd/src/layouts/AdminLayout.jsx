import { Outlet } from 'react-router-dom';

const AdminLayout = () => {
  return (
    <div className="min-h-screen bg-[#e8eeec]" dir="rtl">
      <Outlet />
    </div>
  );
};

export default AdminLayout;
