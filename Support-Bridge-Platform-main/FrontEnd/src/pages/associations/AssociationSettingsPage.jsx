import { useEffect, useMemo, useState } from 'react';
import { Building2, CheckCircle2, Eye, EyeOff, Loader2, LockKeyhole, MapPin, Phone, Save, ShieldCheck, Upload } from 'lucide-react';
import api from '../../lib/api';
import { districtsForCity, gazaCityOptions } from '../../data/gazaLocations';

const tabs = [
  { id: 'profile', label: 'الملف التعريفي', icon: <Building2 size={18} /> },
  { id: 'contact', label: 'بيانات التواصل', icon: <Phone size={18} /> },
  { id: 'address', label: 'العنوان', icon: <MapPin size={18} /> },
  { id: 'security', label: 'الأمان', icon: <ShieldCheck size={18} /> },
];

const workOptions = ['المساعدات الغذائية', 'المساعدات الطبية', 'الإيواء', 'التعليم', 'الحماية', 'الدعم النقدي', 'الطوارئ', 'التنمية'];
const emptyForm = {
  name: '', license_number: '', established_at: '', description: '', work_fields: [],
  email: '', phone: '', alternative_phone: '', website: '',
  facebook: '', instagram: '', linkedin: '', whatsapp: '',
  governorate: '', city: '', district: '', street: '', address: '', latitude: '', longitude: '',
};

const Field = ({ label, error, className = '', children, ...props }) => (
  <label className={`block space-y-2 ${className}`}>
    <span className="text-sm font-bold text-slate-700">{label}</span>
    {children || <input {...props} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition focus:border-[#0875d1] focus:bg-white focus:ring-4 focus:ring-[#0875d1]/10" />}
    {error && <span className="block text-xs font-medium text-red-600">{error}</span>}
  </label>
);

const PasswordField = ({ label, name, value, onChange, error }) => {
  const [visible, setVisible] = useState(false);
  return (
    <Field label={label} error={error}>
      <div className="relative">
        <input name={name} value={value} onChange={onChange} type={visible ? 'text' : 'password'} autoComplete="new-password" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pl-12 outline-none transition focus:border-[#0875d1] focus:bg-white focus:ring-4 focus:ring-[#0875d1]/10" />
        <button type="button" onClick={() => setVisible((current) => !current)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}>
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </Field>
  );
};

const AssociationSettingsPage = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [form, setForm] = useState(emptyForm);
  const [logo, setLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [errors, setErrors] = useState({});
  const [passwords, setPasswords] = useState({ current_password: '', new_password: '', new_password_confirmation: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => {
      const institution = data.user?.institution || {};
      const social = institution.social_links || {};
      const cityOption = gazaCityOptions.find((item) => item.value === institution.governorate || item.label === institution.governorate || item.label === institution.city);
      setForm({
        ...emptyForm, ...institution,
        established_at: institution.established_at?.slice?.(0, 10) || '',
        work_fields: institution.work_fields || [],
        governorate: cityOption?.value || institution.governorate || '',
        facebook: social.facebook || '', instagram: social.instagram || '', linkedin: social.linkedin || '', whatsapp: social.whatsapp || '',
      });
      setLogoPreview(institution.logo_image_url || institution.logo_url || '');
    }).catch(() => setMessage({ type: 'error', text: 'تعذر تحميل إعدادات المؤسسة.' })).finally(() => setLoading(false));
  }, []);

  const districts = useMemo(() => districtsForCity(form.governorate), [form.governorate]);
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const errorFor = (name) => errors[name]?.[0];

  const toggleWorkField = (value) => setForm((current) => ({
    ...current,
    work_fields: current.work_fields.includes(value) ? current.work_fields.filter((item) => item !== value) : [...current.work_fields, value],
  }));

  const saveSettings = async () => {
    setSaving(true); setErrors({}); setMessage(null);
    const payload = new FormData();
    const scalarFields = ['name', 'established_at', 'description', 'email', 'phone', 'alternative_phone', 'website', 'governorate', 'city', 'district', 'street', 'address', 'latitude', 'longitude'];
    scalarFields.forEach((key) => payload.append(key, form[key] ?? ''));
    form.work_fields.forEach((value, index) => payload.append(`work_fields[${index}]`, value));
    ['facebook', 'instagram', 'linkedin', 'whatsapp'].forEach((key) => payload.append(`social_links[${key}]`, form[key] || ''));
    if (logo) payload.append('logo_image', logo);
    try {
      const { data } = await api.post('/institution/profile', payload);
      setMessage({ type: 'success', text: data.message || 'تم حفظ الإعدادات بنجاح.' });
    } catch (error) {
      setErrors(error.response?.data?.errors || {});
      setMessage({ type: 'error', text: error.response?.data?.message || 'تعذر حفظ الإعدادات.' });
    } finally { setSaving(false); }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!passwords.current_password) nextErrors.current_password = 'أدخل كلمة المرور الحالية.';
    if (passwords.new_password.length < 8) nextErrors.new_password = 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.';
    if (passwords.new_password !== passwords.new_password_confirmation) nextErrors.new_password_confirmation = 'تأكيد كلمة المرور غير مطابق.';
    if (Object.keys(nextErrors).length) { setPasswordErrors(nextErrors); return; }
    setPasswordSaving(true); setPasswordErrors({}); setMessage(null);
    try {
      const { data } = await api.put('/auth/update-profile', passwords);
      setPasswords({ current_password: '', new_password: '', new_password_confirmation: '' });
      setMessage({ type: 'success', text: data.message || 'تم تغيير كلمة المرور بنجاح.' });
    } catch (error) {
      const apiErrors = error.response?.data?.errors || {};
      setPasswordErrors(Object.fromEntries(Object.entries(apiErrors).map(([key, value]) => [key, value?.[0] || value])));
      setMessage({ type: 'error', text: error.response?.data?.message || 'تعذر تغيير كلمة المرور.' });
    } finally { setPasswordSaving(false); }
  };

  if (loading) return <div className="flex min-h-[60vh] items-center justify-center text-[#0b4f86]"><Loader2 className="animate-spin" size={34} /></div>;

  return (
    <div dir="rtl" className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] p-6 text-white shadow-lg">
        <div className="flex items-center gap-4">
          <div className="rounded-2xl bg-white/15 p-3"><ShieldCheck size={30} /></div>
          <div><h1 className="text-2xl font-black">إعدادات المؤسسة</h1><p className="mt-1 text-sm text-blue-100">حدّث بيانات المؤسسة ووسائل التواصل والعنوان وأمان الحساب.</p></div>
        </div>
      </section>

      {message && <div className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-bold ${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}><CheckCircle2 size={18} />{message.text}</div>}

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex gap-2 overflow-x-auto border-b border-slate-200 bg-slate-50 p-3">
          {tabs.map(({ id, label, icon }) => <button key={id} type="button" onClick={() => { setActiveTab(id); setMessage(null); }} className={`flex min-w-max items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${activeTab === id ? 'bg-gradient-to-l from-[#0875d1] to-[#099e78] text-white shadow' : 'text-slate-600 hover:bg-white'}`}>{icon}{label}</button>)}
        </div>

        <div className="p-5 sm:p-7">
          {activeTab === 'profile' && <div className="space-y-6">
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-5 sm:flex-row">
              <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm">{logoPreview ? <img src={logoPreview} alt="شعار المؤسسة" className="h-full w-full object-contain p-2" /> : <Building2 className="text-slate-400" size={38} />}</div>
              <div><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0b4f86] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0875d1]"><Upload size={17} />تغيير الشعار<input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(event) => { const file = event.target.files?.[0]; if (file) { setLogo(file); setLogoPreview(URL.createObjectURL(file)); } }} /></label><p className="mt-2 text-xs text-slate-500">PNG أو JPG أو WebP، بحد أقصى 5 ميجابايت.</p></div>
            </div>
            <div className="grid gap-5 md:grid-cols-2"><Field label="اسم المؤسسة" name="name" value={form.name} onChange={update} error={errorFor('name')} /><Field label="رقم الترخيص"><input value={form.license_number || ''} disabled className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500" /></Field><Field label="تاريخ التأسيس" name="established_at" type="date" value={form.established_at} onChange={update} /><Field label="وصف مختصر" className="md:col-span-2"><textarea name="description" value={form.description || ''} onChange={update} rows="4" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#0875d1]" /></Field></div>
            <div><h3 className="mb-3 text-sm font-bold text-slate-700">مجالات العمل</h3><div className="flex flex-wrap gap-2">{workOptions.map((option) => <button key={option} type="button" onClick={() => toggleWorkField(option)} className={`rounded-full border px-4 py-2 text-sm font-bold ${form.work_fields.includes(option) ? 'border-[#099e78] bg-[#099e78] text-white' : 'border-slate-200 bg-white text-slate-600'}`}>{option}</button>)}</div></div>
          </div>}

          {activeTab === 'contact' && <div className="grid gap-5 md:grid-cols-2"><Field label="البريد الإلكتروني" name="email" type="email" value={form.email || ''} onChange={update} error={errorFor('email')} /><Field label="رقم الهاتف" name="phone" value={form.phone || ''} onChange={update} /><Field label="هاتف بديل" name="alternative_phone" value={form.alternative_phone || ''} onChange={update} error={errorFor('alternative_phone')} /><Field label="الموقع الإلكتروني" name="website" type="url" value={form.website || ''} onChange={update} placeholder="https://example.org" /><Field label="فيسبوك" name="facebook" value={form.facebook} onChange={update} /><Field label="إنستغرام" name="instagram" value={form.instagram} onChange={update} /><Field label="لينكدإن" name="linkedin" value={form.linkedin} onChange={update} /><Field label="واتساب" name="whatsapp" value={form.whatsapp} onChange={update} /></div>}

          {activeTab === 'address' && <div className="grid gap-5 md:grid-cols-2"><Field label="المحافظة"><select name="governorate" value={form.governorate || ''} onChange={(event) => setForm((current) => ({ ...current, governorate: event.target.value, city: gazaCityOptions.find((item) => item.value === event.target.value)?.label || '', district: '' }))} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#0875d1]"><option value="">اختر المحافظة</option>{gazaCityOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></Field><Field label="المدينة" name="city" value={form.city || ''} onChange={update} /><Field label="الحي"><select name="district" value={form.district || ''} onChange={update} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-[#0875d1]"><option value="">اختر الحي</option>{districts.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></Field><Field label="الشارع" name="street" value={form.street || ''} onChange={update} /><Field label="العنوان التفصيلي" name="address" value={form.address || ''} onChange={update} className="md:col-span-2" /><Field label="خط العرض" name="latitude" type="number" step="any" value={form.latitude || ''} onChange={update} /><Field label="خط الطول" name="longitude" type="number" step="any" value={form.longitude || ''} onChange={update} /></div>}

          {activeTab === 'security' && <form onSubmit={changePassword} className="mx-auto max-w-2xl space-y-6">
            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5"><div className="flex gap-3"><LockKeyhole className="mt-0.5 text-[#0875d1]" /><div><h2 className="font-black text-slate-900">تغيير كلمة المرور</h2><p className="mt-1 text-sm leading-6 text-slate-600">استخدم كلمة مرور قوية لا تقل عن 8 أحرف، ولا تشاركها مع أي شخص.</p></div></div></div>
            <PasswordField label="كلمة المرور الحالية" name="current_password" value={passwords.current_password} onChange={(event) => setPasswords((current) => ({ ...current, [event.target.name]: event.target.value }))} error={passwordErrors.current_password} />
            <PasswordField label="كلمة المرور الجديدة" name="new_password" value={passwords.new_password} onChange={(event) => setPasswords((current) => ({ ...current, [event.target.name]: event.target.value }))} error={passwordErrors.new_password} />
            <PasswordField label="تأكيد كلمة المرور الجديدة" name="new_password_confirmation" value={passwords.new_password_confirmation} onChange={(event) => setPasswords((current) => ({ ...current, [event.target.name]: event.target.value }))} error={passwordErrors.new_password_confirmation} />
            <button disabled={passwordSaving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-[#0875d1] to-[#099e78] px-5 py-3 font-black text-white shadow transition hover:-translate-y-0.5 disabled:opacity-60">{passwordSaving ? <Loader2 className="animate-spin" size={19} /> : <LockKeyhole size={19} />}تحديث كلمة المرور</button>
          </form>}

          {activeTab !== 'security' && <div className="mt-7 flex justify-end border-t border-slate-100 pt-5"><button type="button" onClick={saveSettings} disabled={saving} className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-[#0875d1] to-[#099e78] px-6 py-3 font-black text-white shadow transition hover:-translate-y-0.5 disabled:opacity-60">{saving ? <Loader2 className="animate-spin" size={19} /> : <Save size={19} />}حفظ التغييرات</button></div>}
        </div>
      </section>
    </div>
  );
};

export default AssociationSettingsPage;