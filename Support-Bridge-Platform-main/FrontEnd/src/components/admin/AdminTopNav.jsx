import { useEffect, useState } from 'react';
import { Search, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getSession, goBackOrHome } from '../../lib/auth';
import api from '../../lib/api';

const AdminTopNav = () => {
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

  return (
    <div className="bg-[#005F54] px-6 py-3 flex justify-between items-center" dir="rtl">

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
        <p className="font-bold text-sm text-white">{adminName}</p>
      </div>

      <div className="flex items-center gap-3">
        <form onSubmit={handleSearch} className="relative w-72">
          {searching ? (
            <Loader2 size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70 animate-spin" />
          ) : (
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70" />
          )}
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="بحث بالبيانات والتقارير"
            className="w-full bg-white/10 border border-white/20 rounded-xl py-2 pr-4 pl-9 text-sm text-right text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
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
