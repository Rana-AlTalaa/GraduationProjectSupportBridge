import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Bell, CheckCheck, CheckCircle2, Mail, RefreshCw } from 'lucide-react';
import api from '../../lib/api';
import PageState from '../../components/common/PageState';
import Button from '../../components/common/Button';
import { getSession } from '../../lib/auth';
import AdminSidebar from '../../components/admin/AdminSidebar';

const notificationIcon = (type) => {
  if (type === 'message') return <Mail size={20} />;
  if (type === 'warning') return <AlertCircle size={20} />;
  if (type === 'success' || type === 'distribution_confirmation') return <CheckCircle2 size={20} />;
  return <Bell size={20} />;
};

const roleTitle = {
  platform_admin: 'إشعارات الإدارة',
  admin: 'إشعارات الإدارة',
  beneficiary: 'إشعارات المستفيد',
  institution_admin: 'إشعارات المؤسسة',
  association: 'إشعارات المؤسسة',
  representative: 'إشعارات المندوب',
  delegate: 'إشعارات المندوب',
};

const NotificationsCenterPage = () => {
  const { user } = getSession();
  const isAdmin = user?.role === 'admin' || user?.role === 'platform_admin';
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [marking, setMarking] = useState(false);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/notifications');
      setNotifications(response.data.notifications || []);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'تعذر تحميل الإشعارات.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.is_read && !item.read).length,
    [notifications],
  );

  const visibleNotifications = useMemo(
    () => filter === 'unread' ? notifications.filter((item) => !item.is_read && !item.read) : notifications,
    [filter, notifications],
  );

  const markAllRead = async () => {
    const previous = notifications;
    setMarking(true);
    setNotifications((items) => items.map((item) => ({ ...item, is_read: true, read: true })));

    try {
      await api.patch('/notifications/read-all');
    } catch (requestError) {
      setNotifications(previous);
      setError(requestError.response?.data?.message || 'تعذر تحديث حالة الإشعارات.');
    } finally {
      setMarking(false);
    }
  };

  if (loading) return <PageState title="جاري تحميل إشعاراتك..." />;
  if (error && notifications.length === 0) {
    return <PageState type="error" title="تعذر تحميل الإشعارات" description={error} actionLabel="إعادة المحاولة" onAction={loadNotifications} />;
  }

  return (
    <div className={isAdmin ? 'flex min-h-screen' : 'min-h-full'} dir="rtl">
      {isAdmin && <AdminSidebar />}
      <div className="notifications-center min-h-full flex-1 bg-[#f3f7fc] px-4 py-6 md:px-8">
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <section className="ui-card overflow-hidden">
          <div className="flex flex-col gap-4 bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] px-5 py-6 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <Bell size={22} />
                <h1 className="text-xl font-extrabold md:text-2xl">{roleTitle[user?.role] || 'إشعاراتي'}</h1>
              </div>
              <p className="text-sm text-blue-100">كل الإشعارات المعروضة مرتبطة بحسابك الحالي فقط.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold">غير المقروء: {unreadCount}</span>
              <button type="button" onClick={loadNotifications} className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20" aria-label="تحديث الإشعارات">
                <RefreshCw size={17} />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-b border-[#d8e3ee] bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex rounded-xl bg-[#eaf4fd] p-1">
              <button type="button" onClick={() => setFilter('all')} className={`rounded-lg px-4 py-2 text-sm font-bold ${filter === 'all' ? 'bg-white text-[#0b4f86] shadow-sm' : 'text-[#60758a]'}`}>الكل ({notifications.length})</button>
              <button type="button" onClick={() => setFilter('unread')} className={`rounded-lg px-4 py-2 text-sm font-bold ${filter === 'unread' ? 'bg-white text-[#0b4f86] shadow-sm' : 'text-[#60758a]'}`}>غير المقروء ({unreadCount})</button>
            </div>
            <Button variant="secondary" loading={marking} disabled={unreadCount === 0} onClick={markAllRead} className="text-sm">
              <CheckCheck size={18} />
              تعليم الكل كمقروء
            </Button>
          </div>

          {error && <div className="mx-4 mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

          <div className="divide-y divide-[#d8e3ee]">
            {visibleNotifications.length === 0 ? (
              <PageState type="empty" compact title={filter === 'unread' ? 'لا توجد إشعارات غير مقروءة' : 'لا توجد إشعارات حتى الآن'} />
            ) : visibleNotifications.map((item) => {
              const unread = !item.is_read && !item.read;
              return (
                <article key={item.id} className={`flex gap-4 px-4 py-4 transition hover:bg-[#f7faff] sm:px-5 ${unread ? 'bg-[#eaf4fd]/65' : 'bg-white'}`}>
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${item.type === 'warning' ? 'bg-amber-100 text-amber-700' : item.type === 'message' ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {notificationIcon(item.type)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="font-extrabold text-[#143a5c]">{item.title || 'إشعار جديد'}</h2>
                      {unread && <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#0875d1]" aria-label="غير مقروء" />}
                    </div>
                    <p className="mt-1 text-sm leading-6 text-[#60758a]">{item.text || item.message || item.subtitle || 'لديك تحديث جديد على حسابك.'}</p>
                    <time className="mt-2 block text-xs font-semibold text-[#8aa0b5]">{item.time || item.created_at || ''}</time>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
      </div>
    </div>
  );
};

export default NotificationsCenterPage;