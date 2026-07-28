import { useEffect, useState } from 'react';
import { Search, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getSession, goBackOrHome } from '../../lib/auth';
import api from '../../lib/api';
import NotificationBellButton from '../NotificationBellButton';

const AdminTopNav = ({ theme = 'green' }) => {
  const navigate = useNavigate();
  const { user } = getSession();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const adminName = user?.name || user?.email || 'مدير المنصة';
  const avatarUrl = user?.avatar_url;

  useEffect(() => {
    setAvatarFailed(false);
  }, [avatarUrl]);

  const handleSearch = async (event) => {
    event.preventDefault();
    const value = query.trim();

    if (!value) return;

    try {
      setSearching(true);
      setSearchError('');
      const response = await api.get('/admin/search', { params: { q: value } });
      const flattened = [
        ...(response.data.beneficiaries || []).map((item) => ({ ...item, type: 'مستفيد' })),
        ...(response.data.institutions || []).map((item) => ({ ...item, type: 'مؤسسة' })),
        ...(response.data.representatives || []).map((item) => ({ ...item, type: 'مندوب' })),
      ];

      setResults(flattened);

      if (flattened.length === 1) {
        navigate(flattened[0].url);
        setResults([]);
      }
    } catch (error) {
      setSearchError(error.response?.data?.message || 'تعذر تنفيذ البحث');
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const backgroundClass = theme === 'blue'
    ? 'bg-gradient-to-l from-[#061f3d] via-[#0b4f86] to-[#0875d1] shadow-lg shadow-[#061f3d]/15'
    : 'bg-[#0b4f86]';

  return (
    <div className={backgroundClass + ' admin-top-nav flex min-h-[68px] items-center justify-between gap-3 px-3 py-3 sm:px-6'} dir="rtl">

      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white/30 bg-white/15 flex items-center justify-center">
          {avatarUrl && !avatarFailed ? (
            <img
              src={avatarUrl}
              alt={adminName}
              className="w-full h-full object-cover"
              onError={() => setAvatarFailed(true)}
            />
          ) : (
            <span className="text-white font-bold">{adminName.charAt(0)}</span>
          )}
        </div>
        <p className="hidden truncate text-sm font-bold text-white sm:block">{adminName}</p>
      </div>

      <div className="flex items-center gap-3">
        <NotificationBellButton
          onClick={() => navigate('/admin/notifications')}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-white transition hover:bg-white/15"
        />
        <form onSubmit={handleSearch} className="relative w-full max-w-72">
          <button
            type="submit"
            disabled={searching || !query.trim()}
            aria-label="تنفيذ البحث"
            className="absolute left-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-white/75 transition hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {searching ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
          </button><input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="بحث بالبيانات والتقارير"
            className="w-full rounded-xl border border-white/20 bg-white/10 py-2 pr-3 pl-11 text-right text-xs text-white outline-none placeholder:text-white/60 focus:ring-2 focus:ring-white/30 sm:pr-4 sm:text-sm"
          />
          {(results.length > 0 || searchError) && (
            <div className="absolute top-12 right-0 left-0 z-50 rounded-xl bg-white text-gray-800 shadow-xl overflow-hidden">
              {searchError && (
                <div className="p-3 text-sm text-red-600">{searchError}</div>
              )}
              {results.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  type="button"
                  onClick={() => {
                    navigate(item.url);
                    setResults([]);
                    setQuery('');
                  }}
                  className="w-full px-4 py-3 text-right hover:bg-gray-50 border-b last:border-b-0"
                >
                  <span className="block text-sm font-bold">{item.label}</span>
                  <span className="text-xs text-gray-500">{item.type} - {item.subtitle}</span>
                </button>
              ))}
              {!searchError && results.length === 0 && (
                <div className="p-3 text-sm text-gray-500">لا توجد نتائج</div>
              )}
            </div>
          )}
        </form>

        <button
          type="button"
          onClick={() => goBackOrHome(navigate, '/admin/dashboard')}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10 transition"
        >
          <ArrowLeft size={18} className="text-white" />
        </button>

      </div>
    </div>
  );
};

export default AdminTopNav;
