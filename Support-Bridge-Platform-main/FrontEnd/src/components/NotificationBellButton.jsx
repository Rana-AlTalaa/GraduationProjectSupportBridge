import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../lib/api';

const NotificationBellButton = ({
  onClick,
  className = '',
  iconClassName = '',
  title = 'الإشعارات',
  intervalMs = 10000,
}) => {
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchUnreadCount = async () => {
      try {
        const response = await api.get('/notifications/unread-count');

        if (isMounted) {
          setUnreadCount(response.data.unread_count ?? response.data.unread_messages ?? 0);
        }
      } catch (error) {
        if (import.meta.env.DEV) {
          console.error('Failed to load unread notifications count.', error);
        }
      }
    };

    fetchUnreadCount();

    const intervalId = window.setInterval(fetchUnreadCount, intervalMs);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchUnreadCount();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [intervalMs]);

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`relative ${className}`}
    >
      <Bell size={22} className={iconClassName} />

      {unreadCount > 0 && (
        <span className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#ef4444] px-1 text-[10px] font-bold text-white shadow-sm">
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  );
};

export default NotificationBellButton;
