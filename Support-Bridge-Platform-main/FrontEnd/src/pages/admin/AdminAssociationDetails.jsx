import React, { useEffect, useMemo, useState } from 'react';
import {
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';

import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminTopNav from '../../components/admin/AdminTopNav';
import api from '../../lib/api';
import EntityStatusControl from '../../components/admin/EntityStatusControl';

const emptyAssociation = {
  id: null,
  name: '',
  type: 'مؤسسة',
  logo: null,
  address: '',
  phone: '',
  email: '',
  status: '',
  documents: [],
  registrationImages: [],
  assistanceHistory: [],
  delegates: [],
};

const documentTypeLabel = (type) => {
  switch (type) {
    case 'institution_logo':
      return 'شعار المؤسسة';
    case 'work_license':
      return 'رخصة العمل';
    case 'commercial_register':
      return 'السجل التجاري';
    default:
      return type || 'مستند';
  }
};

const statusPillClass = (status) => {
  switch (status) {
    case 'approved':
      return 'bg-emerald-100 text-emerald-700';
    case 'rejected':
      return 'bg-rose-100 text-rose-700';
    default:
      return 'bg-amber-100 text-amber-700';
  }
};

const documentStatusLabel = (status) => {
  switch (status) {
    case 'approved':
      return 'تم الرفع';
    case 'rejected':
      return 'مرفوض';
    default:
      return 'قيد المراجعة';
  }
};

const AdminAssociationDetails = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [associationData, setAssociationData] = useState(emptyAssociation);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');

  useEffect(() => {
    const fetchAssociation = async () => {
      try {
        const response = await api.get(`/admin/institutions/${id}`);
        setAssociationData({
          ...emptyAssociation,
          ...response.data,
          logo: response.data.logo || response.data.logo_image_url || null,
          registrationImages: response.data.registrationImages || [],
          documents: response.data.documents || [],
          assistanceHistory: response.data.assistanceHistory || [],
          delegates: response.data.delegates || [],
        });
      } catch (error) {
        console.log(error);
      }
    };

    fetchAssociation();
  }, [id]);

  const updateAssociationStatus = async (status) => {
    try {
      setUpdatingStatus(true);
      setStatusError('');
      const response = await api.patch('/institutions/' + id + '/status', { status });
      setAssociationData((current) => ({
        ...current,
        raw_status: response.data.status,
        status: {
          pending: 'قيد المراجعة',
          active: 'معتمدة',
          suspended: 'موقوفة',
        }[response.data.status] || response.data.status,
      }));
    } catch (error) {
      setStatusError(error.response?.data?.message || 'تعذر تحديث حالة المؤسسة.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const completedAssistance = useMemo(
    () => associationData.assistanceHistory.filter((item) => item.type === 'success').length,
    [associationData.assistanceHistory]
  );

  const pendingAssistance = useMemo(
    () => associationData.assistanceHistory.filter((item) => item.type === 'pending').length,
    [associationData.assistanceHistory]
  );

  const associationInitial = (associationData.name || 'م').trim().charAt(0);

  return (
    <div className="flex h-screen overflow-hidden bg-[#ECECEC] font-sans" dir="rtl">
      <AdminSidebar
        mobileOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminTopNav onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto px-5 py-6 md:px-8">
          <div className="mx-auto max-w-6xl space-y-6">
            <section className="rounded-[28px] bg-white p-6 shadow-sm">
              <div className="flex flex-col items-center justify-between gap-6 lg:flex-row lg:items-start">
                <div className="order-2 min-w-0 flex-1 text-right">
                  <h1 className="text-3xl font-bold text-[#0f172a]">
                    {associationData.name || 'المؤسسة'}
                  </h1>

                  <p className="mt-1 text-sm text-slate-500">
                    {associationData.type}
                  </p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-end gap-2 rounded-2xl bg-[#f3f7fc] px-4 py-3 text-sm text-slate-700">
                      <span>{associationData.address || 'لا يوجد عنوان مسجل'}</span>
                      <MapPin size={16} />
                    </div>

                    <div className="flex items-center justify-end gap-2 rounded-2xl bg-[#f3f7fc] px-4 py-3 text-sm text-slate-700">
                      <span>{associationData.phone || 'لا يوجد رقم جوال'}</span>
                      <Phone size={16} />
                    </div>

                    <div className="flex items-center justify-end gap-2 rounded-2xl bg-[#f3f7fc] px-4 py-3 text-sm text-slate-700 sm:col-span-2">
                      <span>{associationData.email || 'لا يوجد بريد إلكتروني'}</span>
                      <Mail size={16} />
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
                    <div className="rounded-2xl bg-[#e6eff8] px-4 py-2 text-sm">
                      عدد المناديب: {associationData.delegates.length}
                    </div>

                    <div className="rounded-2xl bg-[#e6eff8] px-4 py-2 text-sm">
                      المساعدات المكتملة: {completedAssistance}
                    </div>

                    <div className="rounded-2xl bg-[#FFF4D9] px-4 py-2 text-sm text-[#D48A00]">
                      الطلبات الجارية: {pendingAssistance}
                    </div>

                    <div className="rounded-2xl bg-[#1769aa] px-4 py-2 text-sm font-semibold text-white">
                      {associationData.status || 'غير محدد'}
                    </div>
                  </div>

                  <EntityStatusControl
                    value={associationData.raw_status || ''}
                    saving={updatingStatus}
                    onSave={updateAssociationStatus}
                    options={[
                      { value: 'pending', label: 'قيد المراجعة' },
                      { value: 'active', label: 'معتمدة' },
                      { value: 'suspended', label: 'موقوفة' },
                    ]}
                  />
                  {statusError && <p className="mt-2 text-xs text-red-600">{statusError}</p>}
                </div>

                <div className="order-1 shrink-0">
                  <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-full border-[3px] border-[#dfe8e5] bg-white shadow-sm md:h-40 md:w-40">
                    {associationData.logo ? (
                      <img
                        src={associationData.logo}
                        alt={associationData.name}
                        className="h-full w-full object-contain p-2"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[#1769aa] text-5xl font-bold text-white">
                        {associationInitial}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="rounded-[24px] border border-[#6b7f93] bg-white overflow-hidden">
                <div className="flex items-center justify-between bg-[#aec5da] px-5 py-4">
                  <h2 className="text-lg font-bold text-black">تاريخ المساعدات</h2>
                  <span className="text-sm text-[#13443E]">
                    {associationData.assistanceHistory.length} عملية
                  </span>
                </div>

                <div className="max-h-[500px] overflow-y-auto">
                  {associationData.assistanceHistory.length > 0 ? (
                    associationData.assistanceHistory.map((item, index) => (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between gap-4 border-b border-[#D5D5D5] px-4 py-4 ${
                          index % 2 === 0 ? 'bg-[#e6eff8]' : 'bg-white'
                        }`}
                      >
                        <div className="text-right">
                          <p className="text-[17px] font-bold text-[#0b4f86]">
                            {item.title}
                          </p>
                          <p className="text-[13px] text-[#8A8A8A]">
                            {item.org}
                          </p>
                        </div>

                        <div className="min-w-[160px] text-left">
                          <span
                            className={`text-[15px] font-bold ${
                              item.type === 'success'
                                ? 'text-[#32C36C]'
                                : 'text-[#F59E0B]'
                            }`}
                          >
                            {item.status}
                          </span>
                          <span className="text-[13px] text-[#7A7A7A]">
                            {' '}
                            - {item.date}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-5 py-8 text-center text-sm text-slate-500">
                      لا يوجد سجل مساعدات لهذه المؤسسة حتى الآن.
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <section className="overflow-hidden rounded-[24px] border border-[#6b7f93] bg-white">
                  <div className="bg-[#aec5da] py-4 text-center">
                    <h2 className="text-lg font-bold text-black">المستندات</h2>
                  </div>

                  <div className="max-h-[340px] overflow-y-auto">
                    {associationData.documents.length > 0 ? (
                      associationData.documents.map((document, index) => (
                        <div
                          key={document.id}
                          className={`border-b border-[#D5D5D5] px-4 py-4 ${
                            index % 2 === 0 ? 'bg-[#f7faff]' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <a
                              href={document.file_url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e6eff8] text-[#0b4f86] transition hover:bg-[#cfe0dc]"
                              title="فتح المستند"
                            >
                              {document.is_image ? <ImageIcon size={18} /> : <FileText size={18} />}
                            </a>

                            <div className="min-w-0 flex-1 text-right">
                              <p className="truncate text-sm font-bold text-[#0f172a]">
                                {documentTypeLabel(document.type)}
                              </p>
                              <p className="mt-1 truncate text-xs text-slate-500">
                                {document.name}
                              </p>
                              <div className="mt-2 flex items-center justify-end gap-2">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusPillClass(document.status)}`}>
                                  {documentStatusLabel(document.status)}
                                </span>
                                <a
                                  href={document.file_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1769aa] hover:text-[#115e59]"
                                >
                                  <ExternalLink size={14} />
                                  فتح
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-5 py-8 text-center text-sm text-slate-500">
                        لا توجد مستندات مرفوعة لهذه المؤسسة.
                      </div>
                    )}
                  </div>
                </section>

                <section className="overflow-hidden rounded-[24px] border border-[#6b7f93] bg-white">
                  <div className="bg-[#aec5da] py-4 text-center">
                    <h2 className="text-lg font-bold text-black">المناديب</h2>
                  </div>

                  <div className="max-h-[340px] overflow-y-auto">
                    {associationData.delegates.length > 0 ? (
                      associationData.delegates.map((delegate, index) => (
                        <button
                          key={delegate.id}
                          type="button"
                          onClick={() => navigate(`/admin/delegates/${delegate.id}`)}
                          className={`flex w-full items-center gap-3 border-b border-[#D5D5D5] px-4 py-3 text-right transition hover:bg-[#CFE0DC] ${
                            index % 2 === 0 ? 'bg-[#e6eff8]' : 'bg-white'
                          }`}
                        >
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-full bg-gray-200">
                            {delegate.img ? (
                              <img
                                src={delegate.img}
                                alt={delegate.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center bg-[#1769aa] text-lg font-bold text-white">
                                {delegate.name?.charAt(0) || 'م'}
                              </div>
                            )}
                          </div>

                          <div className="flex-1">
                            <p className="text-[11px] text-[#8A8A8A]">
                              تاريخ الانضمام: {delegate.date}
                            </p>
                            <p className="my-0.5 text-[16px] font-bold text-[#0b4f86]">
                              {delegate.name}
                            </p>
                            <p className="text-[12px] text-[#8A8A8A]">
                              {delegate.region}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-5 py-8 text-center text-sm text-slate-500">
                        لا يوجد مناديب مرتبطون بهذه المؤسسة.
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </section>
          </div>

          <div className="max-w-6xl mx-auto mt-6 bg-white rounded-[22px] overflow-hidden border border-[#6b7f93]">

            <div className="bg-[#aec5da] py-4 px-5">
              <h3 className="font-bold text-[18px] text-black">
                صور تسجيل المؤسسة
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5">
              {associationData.registrationImages
                .filter((item) => item.url)
                .map((item) => (
                  <a
                    key={item.id}
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-2xl border border-[#D5D5D5] bg-[#F7FAF9] overflow-hidden hover:border-[#0b4f86] transition"
                  >
                    <div className="aspect-[4/3] bg-white">
                      <img
                        src={item.url}
                        alt={item.label}
                        className="w-full h-full object-contain p-3"
                      />
                    </div>

                    <div className="px-4 py-3 text-right font-bold text-[#0b4f86]">
                      {item.label}
                    </div>
                  </a>
                ))}

              {associationData.registrationImages.filter((item) => item.url).length === 0 && (
                <p className="md:col-span-3 text-center text-sm text-gray-500 py-8">
                  لا توجد صور تسجيل محفوظة لهذه المؤسسة.
                </p>
              )}
            </div>

          </div>

        </main>

        <footer className="bg-[#0b4f86] py-3 text-center text-[15px] text-white">
          بياناتك مشفرة ومحمية بالكامل، نحن نلتزم بأعلى مراحل معايير الخصوصية
        </footer>
      </div>
    </div>
  );
};

export default AdminAssociationDetails;
