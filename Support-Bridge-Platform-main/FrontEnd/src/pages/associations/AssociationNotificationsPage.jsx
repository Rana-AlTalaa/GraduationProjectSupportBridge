import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  Check,
  FileText,
  Mail,
  Paperclip,
  Smile,
  User,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../lib/api';
import logo from '../../assets/lego.png';

const emojiOptions = ['🙂', '👍', '✅', '🙏', '📎', '📄'];

const getInitial = (value = '', fallback = 'م') => value.trim().charAt(0) || fallback;

const AvatarBadge = ({
  src,
  alt,
  label,
  className = 'w-10 h-10',
  imageClassName = 'w-full h-full object-cover',
  fallbackClassName = 'bg-[#0f766e] text-white',
}) => (
  <div className={`${className} overflow-hidden rounded-full flex items-center justify-center ${fallbackClassName}`}>
    {src ? (
      <img src={src} alt={alt} className={imageClassName} />
    ) : label ? (
      <span className="font-bold">{label}</span>
    ) : (
      <User size={18} />
    )}
  </div>
);

const NotificationItem = ({ item }) => {
  const icons = {
    message: <Mail size={18} className="text-purple-600" />,
    success: <Check size={18} className="text-orange-600" />,
    alert: <AlertTriangle size={18} className="text-red-600" />,
  };

  const colors = {
    message: 'bg-purple-100',
    success: 'bg-orange-100',
    alert: 'bg-red-100',
  };

  return (
    <div className={`p-4 rounded-2xl flex items-start gap-4 transition ${item.read || item.is_read ? 'bg-white/10' : 'bg-white/20 hover:bg-white/30'}`}>
      <div className={`${colors[item.type] || colors.alert} p-3 rounded-xl`}>
        {icons[item.type] || icons.alert}
      </div>

      <div className="flex-grow text-right">
        <h5 className="font-bold text-[#005c4b] text-sm mb-1">{item.title}</h5>
        <p className="text-xs text-gray-500 mb-2">{item.subtitle || item.text}</p>
        <span className="text-[10px] text-gray-400">{item.time}</span>
      </div>
    </div>
  );
};

const AssociationNotificationsPage = () => {
  const navigate = useNavigate();
  const fileRef = useRef();

  const [pageData, setPageData] = useState({
    association: { name: '', logo: null },
    chatTarget: null,
    contacts: [],
    messages: [],
    notifications: [],
  });
  const [message, setMessage] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [selectedRepresentativeId, setSelectedRepresentativeId] = useState(null);

  const fetchPageData = useCallback(async (representativeId = null) => {
    try {
      const response = await api.get('/notifications', {
        params: representativeId ? { representative_id: representativeId } : undefined,
      });

      setPageData({
        association: response.data.association || { name: '', logo: null },
        chatTarget: response.data.chat_target || null,
        contacts: response.data.contacts || [],
        messages: response.data.messages || [],
        notifications: response.data.notifications || [],
      });

      if (!representativeId && response.data.chat_target?.id) {
        setSelectedRepresentativeId(response.data.chat_target.id);
      }
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    fetchPageData(selectedRepresentativeId);
  }, [fetchPageData, selectedRepresentativeId]);

  const sendMessage = async () => {
    const content = (message || selectedFile?.name || '').trim();

    if (!content || !selectedRepresentativeId || sending) {
      return;
    }

    try {
      setSending(true);
      const payload = new FormData();
      payload.append('representative_id', String(selectedRepresentativeId));
      if (message.trim()) {
        payload.append('message', message.trim());
      }
      if (selectedFile) {
        payload.append('file', selectedFile);
      }

      await api.post('/messages/send', payload);

      setMessage('');
      setSelectedFile(null);
      await fetchPageData(selectedRepresentativeId);
    } catch (error) {
      console.error(error);
      setPageData((prev) => ({
        ...prev,
        notifications: [
          {
            id: Date.now(),
            type: 'alert',
            title: 'تعذر إرسال الرسالة',
            subtitle: 'تحقق من الاتصال وحاول مرة أخرى',
            time: 'الآن',
            read: false,
          },
          ...prev.notifications,
        ],
      }));
    } finally {
      setSending(false);
    }
  };

  const markAllRead = async () => {
    const previousNotifications = pageData.notifications;

    setPageData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((item) => ({ ...item, read: true, is_read: true })),
    }));

    try {
      await api.patch('/notifications/read-all');
    } catch {
      setPageData((prev) => ({
        ...prev,
        notifications: previousNotifications,
      }));
    }
  };

  return (
    <div className="min-h-screen bg-[#d8e3e1] flex flex-col" dir="rtl">
      <header className="bg-[#005c4b] text-white px-6 py-4 flex justify-between items-center" dir="ltr">
        <button onClick={() => navigate(-1)}>
          <ArrowLeft size={24} />
        </button>

        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold">الرسائل والإشعارات</span>
          <img src={logo} alt="جسر الدعم" className="w-10 h-10" />
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full flex-grow p-6 grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-[#aac0ba]/50 rounded-3xl overflow-hidden">
            <div className="bg-[#005c4b] text-white p-5 flex items-center gap-2">
              <Users size={22} />
              <span className="font-bold text-xl">المندوبون</span>
            </div>

            <div className="p-4 space-y-3 max-h-[38vh] overflow-y-auto">
              {pageData.contacts.length === 0 && (
                <div className="rounded-2xl bg-white/20 p-4 text-sm text-[#244b46]">
                  لا يوجد مناديب مرتبطون بهذه المؤسسة حاليًا.
                </div>
              )}

              {pageData.contacts.map((contact) => (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => setSelectedRepresentativeId(contact.id)}
                  className={`w-full rounded-2xl p-4 text-right transition border ${
                    selectedRepresentativeId === contact.id
                      ? 'bg-white/40 border-[#0f766e]'
                      : 'bg-white/20 border-transparent hover:bg-white/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <AvatarBadge
                      src={contact.avatar_url}
                      alt={contact.name}
                      label={getInitial(contact.name)}
                      className="w-11 h-11"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-[#005c4b] truncate">{contact.name}</h4>
                        {contact.unread_count > 0 && (
                          <span className="rounded-full bg-[#0f766e] px-2 py-0.5 text-[11px] font-bold text-white">
                            {contact.unread_count}
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-gray-500 mt-1">
                        {contact.region || 'منطقة غير محددة'}
                      </p>

                      <p className="text-xs text-[#244b46] mt-2 truncate">
                        {contact.last_message || 'ابدأ المحادثة مع هذا المندوب'}
                      </p>

                      <span className="text-[10px] text-gray-400 mt-2 block">
                        {contact.last_message_time || 'لا توجد رسائل بعد'}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="bg-[#aac0ba]/50 rounded-3xl overflow-hidden">
            <div className="bg-[#005c4b] text-white p-5 flex justify-between items-center">
              <div className="flex items-center gap-2 font-bold text-xl">
                <Bell size={24} />
                <span>الإشعارات</span>
              </div>

              <button onClick={markAllRead} className="text-sm hover:underline">
                تحديد الكل مقروء
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[32vh] overflow-y-auto">
              {pageData.notifications.map((item) => (
                <NotificationItem key={item.id} item={item} />
              ))}
            </div>
          </section>
        </div>

        <div className="lg:col-span-8 bg-[#aac0ba]/50 rounded-3xl overflow-hidden flex flex-col">
          <div className="bg-[#005c4b] p-4 flex items-center gap-3 text-white">
            {pageData.chatTarget ? (
              <>
                <AvatarBadge
                  src={pageData.chatTarget.avatar_url}
                  alt={pageData.chatTarget.name}
                  label={getInitial(pageData.chatTarget.name)}
                  className="w-11 h-11 border border-white/15 bg-white/10"
                  imageClassName="w-full h-full object-cover"
                />

                <div className="text-right">
                  <h3 className="font-bold text-lg">{pageData.chatTarget.name}</h3>
                  <p className="text-xs opacity-70">
                    {pageData.chatTarget.region || pageData.chatTarget.email || 'مندوب المؤسسة'}
                  </p>
                </div>
              </>
            ) : (
              <div className="text-right">
                <h3 className="font-bold text-lg">اختر مندوبًا لبدء المحادثة</h3>
                <p className="text-xs opacity-70">ستظهر الرسائل هنا بعد اختيار المندوب.</p>
              </div>
            )}
          </div>

          <div className="flex-grow p-5 space-y-6 overflow-y-auto">
            <div className="flex justify-center">
              <span className="bg-white/30 text-[#005c4b] px-4 py-1 rounded-full text-xs font-bold">
                محادثة المؤسسة مع المندوب
              </span>
            </div>

            {pageData.messages.map((msg) => {
              const isOwn = msg.is_own || msg.sender === 'association';

              return (
                <div
                  key={msg.id}
                  className={`flex ${isOwn ? 'justify-end' : 'justify-start'} items-start gap-2`}
                >
                  {!isOwn && (
                    <AvatarBadge
                      src={pageData.chatTarget?.avatar_url || msg.sender_avatar_url}
                      alt={msg.sender_name || 'المندوب'}
                      label={getInitial(msg.sender_name || pageData.chatTarget?.name)}
                      className="w-10 h-10"
                    />
                  )}

                  <div className={`max-w-xs p-4 rounded-2xl ${
                    isOwn ? 'bg-[#005c4b] text-white' : 'bg-white/40'
                  }`}>
                    {msg.text && (!msg.file || msg.text !== msg.file) && (
                      <h4 className="font-bold mb-2">{msg.text}</h4>
                    )}

                    {msg.file && (
                      msg.is_image && msg.file_url ? (
                        <a href={msg.file_url} target="_blank" rel="noreferrer" className="block">
                          <img
                            src={msg.file_url}
                            alt={msg.file}
                            className="w-full max-h-64 object-cover rounded-xl border border-white/10"
                          />
                        </a>
                      ) : (
                        <a
                          href={msg.file_url || '#'}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-white/20 p-3 rounded-xl flex items-center gap-2"
                        >
                          <FileText size={18} />
                          <span className="text-sm break-all">{msg.file}</span>
                        </a>
                      )
                    )}

                    <div className="mt-2 text-[10px] opacity-70">
                      {msg.time}
                    </div>
                  </div>

                  {isOwn && (
                    <AvatarBadge
                      src={pageData.association.logo}
                      alt={pageData.association.name || 'الجمعية'}
                      label={getInitial(pageData.association.name, 'ج')}
                      className="w-10 h-10 bg-white"
                      imageClassName="w-full h-full object-contain p-1"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {selectedFile && (
            <div className="px-4 pb-2">
              <div className="bg-white rounded-xl p-3 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <FileText size={18} />
                  <span className="text-sm">{selectedFile.name}</span>
                </div>

                <button onClick={() => setSelectedFile(null)}>
                  <X size={18} className="text-red-500" />
                </button>
              </div>
            </div>
          )}

          <div className="p-3 bg-white/30 border-t flex items-center gap-3 relative" dir="ltr">
            <button
              onClick={sendMessage}
              disabled={!selectedRepresentativeId || sending}
              className="bg-[#005c4b] text-white p-2 rounded-full disabled:opacity-60"
            >
              <ArrowLeft size={18} />
            </button>

            <button onClick={() => setShowEmoji((prev) => !prev)}>
              <Smile size={22} className="text-[#005c4b]" />
            </button>

            <label className="cursor-pointer">
              <input
                type="file"
                hidden
                ref={fileRef}
                onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
              />
              <Paperclip size={22} className="text-[#005c4b]" />
            </label>

            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              type="text"
              placeholder={selectedRepresentativeId ? 'اكتب رسالتك هنا' : 'اختر مندوبًا أولًا'}
              disabled={!selectedRepresentativeId}
              className="flex-grow bg-transparent outline-none text-right disabled:opacity-60"
            />

            {showEmoji && (
              <div className="absolute bottom-16 left-0 z-50 bg-white rounded-xl shadow-lg p-2 grid grid-cols-3 gap-1">
                {emojiOptions.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setMessage((prev) => prev + emoji);
                      setShowEmoji(false);
                    }}
                    className="text-xl p-2 rounded-lg hover:bg-gray-100"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <footer className="bg-[#005c4b] text-white py-4 text-center text-xs">
        جميع الحقوق محفوظة لمنصة جسر الدعم.
      </footer>
    </div>
  );
};

export default AssociationNotificationsPage;
