import { Outlet } from 'react-router-dom';
import AssociationSidebar from '../components/associations/AssociationSidebar';
import Breadcrumbs from '../components/common/Breadcrumbs';

const AssociationLayout = () => (
  <div className="min-h-screen bg-[#f3f7fc]" dir="rtl">
    <AssociationSidebar />

    <div className="min-h-screen pt-16 md:mr-60 md:pt-0">
      <div className="sticky top-16 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md md:top-0">
        <Breadcrumbs homePath="/associations/dashboard" homeLabel="لوحة المؤسسة" />
      </div>

      <main className="min-h-[calc(100vh-105px)] pb-14">
        <Outlet />
      </main>

      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] px-4 py-2 text-center text-xs text-white shadow-[0_-4px_18px_rgba(6,31,61,0.15)] md:right-60 md:text-sm">
        بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى معايير الخصوصية
      </footer>
    </div>
  </div>
);

export default AssociationLayout;