import React, { useEffect, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Loader2,
  Pencil,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import api from '../../lib/api';
import { gazaRegionLabels } from '../../data/gazaLocations';

const emptyForm = {
  full_name: '',
  email: '',
  phone: '',
  national_id: '',
  region: '',
  status: 'available',
};

const AddDelegatePage = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [regions, setRegions] = useState([]);
  const [delegates, setDelegates] = useState([]);
  const [loadingDelegates, setLoadingDelegates] = useState(false);
  const [sending, setSending] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchDelegates();
    // Initial page load only; the function updates local collections after the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mapRepresentative = (representative) => ({
    id: representative.id,
    full_name: representative.user?.name || '',
    email: representative.user?.email || '',
    phone: representative.user?.phone || '',
    national_id: representative.national_id || '',
    avatar_url: representative.user?.avatar_url || '',
    region: representative.region || '',
    status: representative.status || 'available',
  });

  const fetchDelegates = async () => {
    try {
      setLoadingDelegates(true);

      const [response, meResponse] = await Promise.all([
        api.get('/representatives'),
        api.get('/auth/me'),
      ]);

      const rows = (response.data.data || []).map(mapRepresentative);

      setDelegates(rows);
      setRegions([
        ...new Set([
          ...gazaRegionLabels,
          meResponse.data.user.institution?.city,
          meResponse.data.user.institution?.address,
          ...rows.map((representative) => representative.region),
        ].filter(Boolean)),
      ]);
    } catch {
      setDelegates([]);
    } finally {
      setLoadingDelegates(false);
    }
  };

  const handleChange = (key, value) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [key]: '',
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'الاسم مطلوب';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'الإيميل مطلوب';
    }

    if (!/^\d{9}$/.test(formData.national_id)) {
      newErrors.national_id = 'رقم الهوية يجب أن يتكون من 9 أرقام';
    }

    if (!formData.region) {
      newErrors.region = 'اختر المنطقة';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setErrors({});
  };

  const startEdit = (delegate) => {
    setEditingId(delegate.id);
    setMessage('');
    setErrors({});
    setFormData({
      full_name: delegate.full_name,
      email: delegate.email,
      phone: delegate.phone,
      national_id: delegate.national_id || '',
      region: delegate.region,
      status: delegate.status || 'available',
    });
  };

  const saveDelegate = async () => {
    if (!validateForm()) return;

    try {
      setSending(true);
      setMessage('');

      const payload = {
        name: formData.full_name,
        email: formData.email,
        phone: formData.phone || null,
        national_id: formData.national_id,
        region: formData.region,
        status: formData.status,
      };

      const response = editingId
        ? await api.put(`/representatives/${editingId}`, payload)
        : await api.post('/representatives', payload);
      const savedDelegate = mapRepresentative(response.data);

      setDelegates((prev) => editingId
        ? prev.map((delegate) => (delegate.id === editingId ? savedDelegate : delegate))
        : [savedDelegate, ...prev]);
      setRegions((prev) => [...new Set([...prev, savedDelegate.region].filter(Boolean))]);
      setMessage(editingId ? 'تم تحديث بيانات المندوب بنجاح' : 'تم إنشاء حساب المندوب بنجاح');
      resetForm();
    } catch (error) {
      setMessage(error.response?.data?.message || 'حدث خطأ أثناء حفظ بيانات المندوب');
    } finally {
      setSending(false);
    }
  };

  const deleteDelegate = async (delegate) => {
    const confirmed = window.confirm(
      `هل تريد حذف ${delegate.full_name || 'هذا المندوب'}؟ سيتم حذف حساب الدخول المرتبط به.`,
    );
    if (!confirmed) return;

    try {
      setDeletingId(delegate.id);
      setMessage('');
      await api.delete(`/representatives/${delegate.id}`);
      setDelegates((prev) => prev.filter((item) => item.id !== delegate.id));
      if (editingId === delegate.id) {
        resetForm();
      }
      setMessage('تم حذف المندوب بنجاح');
    } catch (error) {
      setMessage(error.response?.data?.message || 'حدث خطأ أثناء حذف المندوب');
    } finally {
      setDeletingId(null);
    }
  };

  const getStatusData = (status) => {
    switch (status) {
      case 'busy':
        return {
          text: 'في مهمة',
          color: 'bg-orange-500',
        };
      case 'suspended':
        return {
          text: 'موقوف',
          color: 'bg-red-500',
        };
      default:
        return {
          text: 'متفرغ',
          color: 'bg-emerald-500',
        };
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f7fc] flex flex-col font-sans" dir="rtl">
      <div className="bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] text-white py-6 md:py-8 text-center">
        <h1 className="text-2xl md:text-3xl font-bold">
          إدارة مناديب المؤسسة
        </h1>
      </div>

      <main className="flex-grow flex items-center justify-center p-3 md:p-6">
        <div className="border border-slate-200 bg-white w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col md:flex-row overflow-hidden">
          <div className="w-full md:w-3/5 p-5 md:p-8 flex flex-col border-b md:border-b-0 md:border-l border-gray-300">
            <div className="flex justify-end mb-4 md:mb-6">
              <UserPlus className="text-[#0b4f86]" size={24} />
            </div>

            <div className="space-y-4 md:space-y-6">
              {message && (
                <div className="rounded-xl bg-white/60 px-4 py-3 text-sm text-[#0b4f86]">
                  {message}
                </div>
              )}

              <div className="space-y-1 md:space-y-2">
                <label className="text-[#0b4f86] font-bold block text-base md:text-lg">
                  الإسم كامل
                </label>
                <input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => handleChange('full_name', e.target.value)}
                  className="w-full bg-[#f5f9ff] border border-[#c7d8ea] rounded-xl p-3 md:p-4 focus:outline-none focus:ring-2 focus:ring-[#0b4f86] text-right text-sm md:text-base"
                />
                {errors.full_name && <p className="text-red-500 text-xs">{errors.full_name}</p>}
              </div>

              <div className="space-y-1 md:space-y-2">
                <label className="text-[#0b4f86] font-bold block text-base md:text-lg">
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className="w-full bg-[#f5f9ff] border border-[#c7d8ea] rounded-xl p-3 md:p-4 focus:outline-none focus:ring-2 focus:ring-[#0b4f86] text-right text-sm md:text-base"
                />
                {errors.email && <p className="text-red-500 text-xs">{errors.email}</p>}
              </div>

              <div className="space-y-1 md:space-y-2">
                <label className="text-[#0b4f86] font-bold block text-base md:text-lg">
                  رقم التواصل
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full bg-[#f5f9ff] border border-[#c7d8ea] rounded-xl p-3 md:p-4 focus:outline-none focus:ring-2 focus:ring-[#0b4f86] text-right text-sm md:text-base"
                />
              </div>

              <div className="space-y-1 md:space-y-2">
                <label className="block text-base font-bold text-[#0b4f86] md:text-lg">
                  رقم الهوية
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={9}
                  value={formData.national_id}
                  onChange={(e) => handleChange('national_id', e.target.value.replace(/\D/g, '').slice(0, 9))}
                  placeholder="أدخل رقم الهوية المكون من 9 أرقام"
                  className="w-full rounded-xl border border-[#c7d8ea] bg-[#f5f9ff] p-3 text-right text-sm outline-none transition focus:border-[#0875d1] focus:ring-2 focus:ring-[#0875d1]/25 md:p-4 md:text-base"
                />
                <p className="text-xs text-slate-500">سيُستخدم رقم الهوية كلمة مرور أولية، وسيُطلب من المندوب تغييرها عند أول دخول.</p>
                {errors.national_id && <p className="text-xs text-red-500">{errors.national_id}</p>}
              </div>
              <div className="space-y-1 md:space-y-2 relative">
                <label className="text-[#0b4f86] font-bold block text-base md:text-lg">
                  المنطقة المخصصة
                </label>
                <div
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="w-full bg-[#f5f9ff] border border-[#c7d8ea] rounded-xl p-3 md:p-4 flex justify-between items-center cursor-pointer text-sm md:text-base"
                >
                  <span className="text-gray-700">
                    {formData.region || 'اختر المنطقة'}
                  </span>
                  {showDropdown ? (
                    <ChevronUp className="text-[#0b4f86]" size={18} />
                  ) : (
                    <ChevronDown className="text-[#0b4f86]" size={18} />
                  )}
                </div>
                <input
                  type="text"
                  value={formData.region}
                  onChange={(e) => handleChange('region', e.target.value)}
                  placeholder="أو أدخل منطقة مخصصة"
                  className="w-full bg-[#f5f9ff] border border-[#c7d8ea] rounded-xl p-3 md:p-4 focus:outline-none focus:ring-2 focus:ring-[#0b4f86] text-right text-sm md:text-base"
                />
                {showDropdown && (
                  <div className="bg-white w-full rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-visible">
                    {regions.map((region) => (
                      <button
                        type="button"
                        key={region}
                        onClick={() => {
                          handleChange('region', region);
                          setShowDropdown(false);
                        }}
                        className={`py-3 px-4 cursor-pointer text-sm text-right hover:bg-gray-100 transition ${
                          formData.region === region ? 'bg-[#0b4f86] text-white' : ''
                        }`}
                      >
                        {region}
                      </button>
                    ))}
                  </div>
                )}
                {errors.region && <p className="text-red-500 text-xs">{errors.region}</p>}
              </div>

              <div className="space-y-1 md:space-y-2">
                <label className="text-[#0b4f86] font-bold block text-base md:text-lg">
                  حالة المندوب
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className="w-full bg-[#f5f9ff] border border-[#c7d8ea] rounded-xl p-3 md:p-4 focus:outline-none focus:ring-2 focus:ring-[#0b4f86] text-right text-sm md:text-base"
                >
                  <option value="available">متفرغ</option>
                  <option value="busy">في مهمة</option>
                  <option value="suspended">موقوف</option>
                </select>
              </div>
            </div>

            <div className="mt-8 md:mt-12 flex flex-col sm:flex-row justify-center gap-3">
              <button
                onClick={saveDelegate}
                disabled={sending}
                className="bg-gradient-to-l from-[#0aa06e] to-[#0875d1] text-white px-6 md:px-10 py-2.5 md:py-3 rounded-xl font-bold text-sm md:text-lg hover:-translate-y-0.5 hover:shadow-xl transition-all shadow-lg disabled:opacity-50"
              >
                {sending ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="animate-spin" size={18} />
                    جاري الحفظ...
                  </span>
                ) : (
                  editingId ? 'حفظ التعديلات' : 'إنشاء المندوب'
                )}
              </button>

              {editingId && (
                <button
                  onClick={resetForm}
                  disabled={sending}
                  className="bg-white/70 text-[#0b4f86] px-6 md:px-10 py-2.5 md:py-3 rounded-xl font-bold text-sm md:text-lg hover:bg-white transition shadow-lg disabled:opacity-50"
                >
                  إلغاء التعديل
                </button>
              )}
            </div>
          </div>

          <div className="w-full md:w-2/5 p-5 md:p-8">
            <h2 className="text-[#0b4f86] font-bold text-base md:text-xl mb-4 md:mb-6 text-right">
              المناديب الملتحقين بالمؤسسة
            </h2>

            {loadingDelegates ? (
              <div className="flex justify-center py-10">
                <Loader2 className="animate-spin text-[#0b4f86]" size={30} />
              </div>
            ) : (
              <div className="space-y-3 md:space-y-4">
                {delegates.length === 0 && (
                  <div className="text-center text-sm text-gray-600 py-8">
                    لا توجد بيانات مناديب متاحة
                  </div>
                )}

                {delegates.map((delegate, index) => {
                  const statusData = getStatusData(delegate.status);

                  return (
                    <div key={delegate.id}>
                      <div className="flex items-center gap-2 md:gap-3 bg-[#f5f9ff] p-3 md:p-4 rounded-xl shadow-sm hover:bg-white/20 transition">
                        <div className="w-11 h-11 md:w-14 md:h-14 rounded-full overflow-hidden border-2 border-white shadow-md flex-shrink-0">
                          {delegate.avatar_url ? (
                            <img
                              src={delegate.avatar_url}
                              alt={delegate.full_name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                          <div className="w-full h-full bg-[#0b4f86] text-white flex items-center justify-center font-bold">
                            {delegate.full_name?.charAt(0) || 'م'}
                          </div>
                          )}
                        </div>

                        <div className="flex-grow text-right min-w-0">
                          <h3 className="font-bold text-black text-sm md:text-base truncate">
                            {delegate.full_name}
                          </h3>
                          <p className="text-gray-500 text-xs md:text-sm truncate">
                            {delegate.region}
                          </p>
                        </div>

                        <span
                          className={`${statusData.color} text-white text-xs px-2 md:px-3 py-1 rounded-lg font-bold flex-shrink-0`}
                        >
                          {statusData.text}
                        </span>

                        <div className="flex items-center gap-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => startEdit(delegate)}
                            className="p-2 rounded-lg bg-white/70 text-[#0b4f86] hover:bg-white transition"
                            title="تعديل المندوب"
                            aria-label="تعديل المندوب"
                          >
                            {editingId === delegate.id ? <Check size={16} /> : <Pencil size={16} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteDelegate(delegate)}
                            disabled={deletingId === delegate.id}
                            className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition disabled:opacity-50"
                            title="حذف المندوب"
                            aria-label="حذف المندوب"
                          >
                            {deletingId === delegate.id ? <Loader2 className="animate-spin" size={16} /> : <Trash2 size={16} />}
                          </button>
                          {editingId === delegate.id && (
                            <button
                              type="button"
                              onClick={resetForm}
                              className="p-2 rounded-lg bg-white/70 text-gray-700 hover:bg-white transition"
                              title="إلغاء التعديل"
                              aria-label="إلغاء التعديل"
                            >
                              <X size={16} />
                            </button>
                          )}
                        </div>
                      </div>

                      {index !== delegates.length - 1 && (
                        <div className="h-px bg-gray-400/30 w-3/4 mx-auto mt-3 md:mt-4" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AddDelegatePage;
