import {
  AlertCircle,
  ArrowLeft,
  Bell,
  CheckCircle2,
  Mail,
  Paperclip,
  Smile,
  Users,
  X,
} from "lucide-react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../lib/api";

const emojiOptions = ["🙂", "👍", "✅", "🙏", "📎", "📄"];

const AvatarBadge = ({
  src,
  alt,
  label,
  className = "w-12 h-12",
  imageClassName = "w-full h-full object-cover",
  fallbackClassName = "bg-[#0f766e] text-white",
}) => (
  <div className={`${className} rounded-full overflow-hidden flex items-center justify-center ${fallbackClassName}`}>
    {src ? (
      <img src={src} alt={alt} className={imageClassName} />
    ) : (
      <span className="font-bold">{label || "ج"}</span>
    )}
  </div>
);

const NotificationsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);

  const [organization, setOrganization] = useState({
    id: null,
    name: "",
    logo: null,
    online: true,
  });
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api.get("/notifications")
      .then((response) => {
        setOrganization(response.data.organization || {
          id: null,
          name: "المؤسسة",
          logo: null,
          online: true,
        });
        setMessages(response.data.messages || []);
        setNotifications(response.data.notifications || []);
      })
      .catch((error) => console.error(error));
  }, []);

  useEffect(() => {
    if (location.state?.prefillMessage) {
      setMessageText(location.state.prefillMessage);
    }
    if (location.state?.prefillFiles?.length > 0) {
      setSelectedFile(location.state.prefillFiles[0]);
    }
  }, [location.state]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.is_read && !n.read).length,
    [notifications],
  );

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const addEmoji = (emoji) => {
    setMessageText((prev) => prev + emoji);
    setShowEmoji(false);
  };

  const markAllRead = async () => {
    const previous = notifications;
    setNotifications((prev) => prev.map((item) => ({ ...item, is_read: true, read: true })));
    try {
      await api.patch("/notifications/read-all");
    } catch (error) {
      console.error(error);
      setNotifications(previous);
    }
  };

  const sendMessage = async () => {
    const content = (messageText || selectedFile?.name || "").trim();
    if (!content || sending) return;
    try {
      setSending(true);
      const payload = new FormData();
      if (messageText.trim()) payload.append("message", messageText.trim());
      if (selectedFile) payload.append("file", selectedFile);
      const response = await api.post("/messages/send", payload);
      if (response.data?.chat_message) {
        setMessages((prev) => [...prev, response.data.chat_message]);
      }
      setMessageText("");
      removeFile();
    } catch (error) {
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-slate-100 font-sans text-right min-h-screen" dir="rtl">
      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">

        <section className="lg:col-span-8 bg-[#c6d8d5] rounded-3xl flex flex-col overflow-hidden" style={{ height: "80vh" }}>

          <header className="p-6 border-b border-[#b3cbc7] bg-[#126458]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <AvatarBadge
                  src={organization.logo}
                  alt={organization.name}
                  label={organization.name?.trim()?.charAt(0)}
                  className="w-12 h-12 border border-white/20 bg-white"
                  imageClassName="w-full h-full object-contain p-1"
                />
                <div>
                  <h3 className="font-bold text-[#eff0f0] text-lg">{organization.name || "المؤسسة"}</h3>
                  <span className="text-xs text-amber-50">{organization.online ? "متصل الآن" : "غير متصل"}</span>
                </div>
              </div>
              <button onClick={() => navigate("/delegate/report")} className="bg-[#24A996] hover:bg-[#1f9484] text-white text-xs px-5 py-2 rounded-lg font-bold">
                تقرير جديد
              </button>
            </div>
          </header>

          <div className="flex-1 p-6 overflow-y-auto space-y-8">
            <div className="flex justify-center">
              <span className="bg-[#b3cbc7] text-white text-[10px] px-3 py-1 rounded-full">المحادثة مع المؤسسة</span>
            </div>

            {messages.map((message) => {
              const isOwn = message.is_own || message.sender === "delegate";
              return (
                <div key={message.id} className={`flex relative mt-8 ${isOwn ? "justify-end pr-6" : "justify-start pl-6"}`}>
                  {!isOwn ? (
                    <div className="absolute -top-6 right-0">
                      <AvatarBadge
                        src={organization.logo}
                        alt={organization.name}
                        label={organization.name?.trim()?.charAt(0)}
                        className="w-8 h-8 border border-white/20 bg-white"
                        imageClassName="w-full h-full object-contain p-1"
                      />
                    </div>
                  ) : (
                    <div className="absolute -top-6 left-0 text-[#126458]">
                      <Users size={24} />
                    </div>
                  )}

                  <div className={`p-4 rounded-2xl w-72 shadow-sm ${isOwn ? "bg-[#b3cbc7] rounded-tr-none text-[#126458]" : "bg-[#0c4a44] text-white rounded-tl-none"}`}>
                    {message.text && (!message.file || message.text !== message.file) && (
                      <p className="text-sm font-bold mb-3">{message.text}</p>
                    )}

                    {message.file && (
                      message.is_image && message.file_url ? (
                        <a href={message.file_url} target="_blank" rel="noreferrer" className="block">
                          <img src={message.file_url} alt={message.file} className="w-full max-h-64 object-cover rounded-xl border border-white/10" />
                        </a>
                      ) : (
                        <a href={message.file_url || "#"} target="_blank" rel="noreferrer" className={`w-full p-3 rounded-xl flex items-center gap-2 ${isOwn ? "bg-[#a3b9b5]" : "bg-[#126458]"}`}>
                          <div className={`${isOwn ? "bg-gray-800 text-white" : "bg-white text-[#126458]"} p-1 rounded text-xs`}>
                            {message.is_pdf ? "PDF" : "FILE"}
                          </div>
                          <span className="text-xs font-bold break-all">{message.file}</span>
                        </a>
                      )
                    )}

                    <div className={`text-[10px] mt-2 ${isOwn ? "text-gray-500 text-left" : "text-gray-300 text-right"}`}>
                      {message.time}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-6 relative">
            {selectedFile && (
              <div className="mb-3 flex items-center justify-between bg-[#d9e7e4] px-4 py-2 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <Paperclip size={16} />
                  <span>{selectedFile.name}</span>
                </div>
                <button onClick={removeFile} className="text-red-500"><X size={18} /></button>
              </div>
            )}

            {showEmoji && (
              <div className="absolute bottom-24 left-5 z-50">
                <div className="bg-white rounded-xl shadow-lg p-2 grid grid-cols-3 gap-1">
                  {emojiOptions.map((emoji) => (
                    <button key={emoji} type="button" onClick={() => addEmoji(emoji)} className="text-xl p-2 rounded-lg hover:bg-gray-100">
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-[#b3cbc7]/60 rounded-xl p-3 flex items-center gap-4 flex-row-reverse">
              <button onClick={sendMessage} disabled={sending} className="bg-[#126458] text-white p-2 rounded-lg disabled:opacity-60">
                <ArrowLeft size={18} />
              </button>
              <Smile className="text-gray-500 cursor-pointer" size={20} onClick={() => setShowEmoji((prev) => !prev)} />
              <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChange} />
              <Paperclip className="text-gray-500 cursor-pointer" size={20} onClick={() => fileInputRef.current?.click()} />
              <input
                type="text"
                value={messageText}
                onChange={(event) => setMessageText(event.target.value)}
                placeholder="اكتب رسالتك هنا"
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-gray-500"
              />
            </div>
          </div>
        </section>

        <section className="lg:col-span-4 bg-[#c6d8d5] rounded-3xl">
          <header className="p-6 border-b border-[#b3cbc7] bg-[#126458] rounded-xl">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2 text-[#f7fdfc] font-bold text-xl">
                <Bell size={24} className="fill-white" />
                <h2>الإشعارات</h2>
              </div>
              <button onClick={markAllRead} className="text-xs text-gray-50 hover:underline">تحديد الكل كمقروء</button>
            </div>
            <p className="text-white/80 text-xs">غير المقروء: {unreadCount}</p>
          </header>

          <div className="space-y-4 p-6">
            {notifications.map((notification) => (
              <div key={notification.id} className={`p-4 rounded-2xl relative ${notification.is_read || notification.read ? "bg-[#b3cbc7]" : "bg-[#d7e6e3]"}`}>
                <div className="flex gap-3">
                  <div className={`p-2 rounded-lg h-fit text-white ${notification.type === "message" ? "bg-purple-400" : notification.type === "success" ? "bg-yellow-500" : "bg-red-400"}`}>
                    {notification.type === "message" ? <Mail size={20} /> : notification.type === "success" ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800 text-sm">{notification.title}</h4>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">{notification.text}</p>
                  </div>
                </div>
                <span className="text-[10px] text-gray-500 absolute bottom-2 left-4">{notification.time}</span>
              </div>
            ))}
          </div>
        </section>

      </main>
      <Outlet />
    </div>
  );
};

export default NotificationsPage;
