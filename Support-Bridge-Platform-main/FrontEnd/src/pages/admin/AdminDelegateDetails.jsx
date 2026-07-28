import React, { useEffect, useState } from 'react';
import { MapPin, Mail, PhoneCall } from 'lucide-react';
import { useParams } from 'react-router-dom';

import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopNav from '../../components/admin/AdminTopNav';
import api from '../../lib/api';
import PageState from '../../components/common/PageState';
import EntityStatusControl from '../../components/admin/EntityStatusControl';

const AdminDelegateDetails = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { id } = useParams();

  const [delegate, setDelegate] = useState(null);

  const [historyItems, setHistoryItems] = useState([]);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');

  // loading
  const [loading, setLoading] = useState(true);

  // fetch delegate data
  useEffect(() => {
    const fetchDelegateDetails = async () => {
      try {

        const response = await api.get(`/admin/representatives/${id}`);
        setDelegate(response.data.delegate);
        setHistoryItems(response.data.historyItems);

      } catch (error) {
        console.log('ERROR =>', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDelegateDetails();
  }, [id]);

  const updateDelegateStatus = async (status) => {
    try {
      setUpdatingStatus(true);
      setStatusError('');
      const response = await api.patch('/representatives/' + id + '/status', { status });
      setDelegate((current) => ({
        ...current,
        raw_status: response.data.status,
        status: {
          available: 'متاح',
          busy: 'مشغول',
          suspended: 'موقوف',
        }[response.data.status] || response.data.status,
      }));
    } catch (error) {
      setStatusError(error.response?.data?.message || 'تعذر تحديث حالة المندوب.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return <PageState title="جاري تحميل التفاصيل..." />;
  }

  return (
    <div
      className="flex h-screen bg-[#ECECEC] overflow-hidden font-sans"
      dir="rtl"
    >
      {/* Sidebar */}
      <AdminSidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Nav */}
        <AdminTopNav onMenuClick={() => setSidebarOpen(true)} />

        {/* Content */}
        <main className="flex-1 overflow-y-auto px-5 md:px-8 py-6">

          {/* Profile */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 mb-8">

            {/* Image */}
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden bg-white shadow-sm shrink-0">
              {delegate?.image ? (
                <img
                  src={delegate.image}
                  alt={delegate?.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1769aa] text-4xl font-bold text-white">
                  {delegate?.name?.charAt(0) || 'م'}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="text-right">
              <h2 className="text-[20px] md:text-[24px] font-bold text-black mb-1">
                {delegate?.name}
              </h2>

              <p className="text-[#9A9A9A] text-[14px] md:text-[16px] mb-2">
                {delegate?.role} ({delegate?.organization})
              </p>

              <div className="flex flex-row-reverse items-center justify-end gap-1 text-[#8C8C8C] text-[13px] md:text-[14px]">
                <span>{delegate?.region}</span>
                <MapPin size={15} />
              </div>

              <EntityStatusControl
                value={delegate?.raw_status || ''}
                saving={updatingStatus}
                onSave={updateDelegateStatus}
                options={[
                  { value: 'available', label: 'متاح' },
                  { value: 'busy', label: 'مشغول' },
                  { value: 'suspended', label: 'موقوف' },
                ]}
              />
              {statusError && <p className="mt-2 text-xs text-red-600">{statusError}</p>}
            </div>

          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 max-w-5xl mx-auto">

            
            <div className="bg-white rounded-[22px] overflow-hidden border border-[#6b7f93]">

              {/* Header */}
              <div className="bg-[#aec5da] py-3 text-center">
                <h3 className="font-bold text-[18px] text-black">
                  تاريخ المساعدات
                </h3>
              </div>

              {/* Body */}
              <div className="max-h-[370px] overflow-y-auto">

                {historyItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`
                      flex items-center justify-between
                      px-4 py-3 border-b border-[#D5D5D5]
                      ${idx % 2 === 0 ? 'bg-[#e6eff8]' : 'bg-white'}
                    `}
                  >

                    {/* Right */}
                    <div className="text-right">
                      <p className="font-bold text-[#0b4f86] text-[17px]">
                        {item.title}
                      </p>

                      <p className="text-[#8A8A8A] text-[13px]">
                        {item.org}
                      </p>
                    </div>

                    {/* Left */}
                    <div className="text-left min-w-[130px]">
                      <span
                        className={`font-bold text-[15px] ${
                          item.type === 'success'
                            ? 'text-[#32C36C]'
                            : 'text-[#F59E0B]'
                        }`}
                      >
                        {item.status}
                      </span>

                      <span className="text-[#7A7A7A] text-[13px]">
                        {' '}
                        - {item.date}
                      </span>
                    </div>

                  </div>
                ))}

              </div>
            </div>

            
            <div className="bg-white rounded-[22px] overflow-hidden border border-[#6b7f93] h-fit">

              {/* Header */}
              <div className="bg-[#aec5da] py-3 text-center">
                <h3 className="font-bold text-[18px] text-black">
                  تواصل
                </h3>
              </div>

              {/* Email */}
              <div className="bg-[#e6eff8] px-4 py-5 border-b border-[#D5D5D5] flex items-center gap-3">

                <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E2E2] flex items-center justify-center text-[#0b4f86] shrink-0">
                  <Mail size={24} />
                </div>

                <div className="text-right">
                  <p className="font-bold text-[#0b4f86] text-[16px]">
                    البريد الإلكتروني
                  </p>

                  <p className="text-[#8A8A8A] text-[13px]">
                    {delegate?.email}
                  </p>
                </div>

              </div>

              {/* Phone */}
              <div className="bg-white px-4 py-5 flex items-center gap-3">

                <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E2E2] flex items-center justify-center text-[#0b4f86] shrink-0">
                  <PhoneCall size={24} />
                </div>

                <div className="text-right">
                  <p className="font-bold text-[#0b4f86] text-[16px]">
                    رقم التواصل
                  </p>

                  <p className="text-[#8A8A8A] text-[13px] tracking-widest">
                    {delegate?.phone}
                  </p>
                </div>

              </div>

            </div>

          </div>

        </main>

        {/* Footer */}
        <footer className="bg-[#0b4f86] text-white py-3 text-center text-[15px]">
          بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى مراحل معايير الخصوصية
        </footer>

      </div>
    </div>
  );
};

export default AdminDelegateDetails;
