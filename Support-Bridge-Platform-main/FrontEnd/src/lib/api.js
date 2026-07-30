import axios from 'axios';
import { AUTH_STORAGE_KEYS, clearSession } from './auth';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  headers: {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
});

const arabicStatusMessages = {
  400: 'الطلب غير صالح. يرجى مراجعة البيانات والمحاولة مجددًا.',
  401: 'انتهت جلسة الدخول. يرجى تسجيل الدخول مجددًا.',
  403: 'لا تملك صلاحية تنفيذ هذا الإجراء.',
  404: 'تعذر العثور على البيانات المطلوبة.',
  405: 'طريقة تنفيذ الطلب غير مسموحة.',
  408: 'انتهت مهلة الطلب. يرجى المحاولة مجددًا.',
  409: 'يتعارض هذا الإجراء مع بيانات موجودة.',
  413: 'حجم الملف المرفوع أكبر من المسموح.',
  419: 'انتهت صلاحية الجلسة. يرجى تحديث الصفحة والمحاولة مجددًا.',
  422: 'بعض البيانات المدخلة غير صحيحة. يرجى مراجعتها.',
  429: 'تم إرسال محاولات كثيرة. يرجى الانتظار قليلًا ثم المحاولة مجددًا.',
  500: 'حدث خطأ داخلي في الخادم. يرجى المحاولة لاحقًا.',
  502: 'الخدمة غير متاحة مؤقتًا. يرجى المحاولة لاحقًا.',
  503: 'الخدمة تحت الصيانة أو غير متاحة مؤقتًا.',
  504: 'تأخر الخادم في الاستجابة. يرجى المحاولة مجددًا.',
};

const containsArabic = (value) =>
  typeof value === 'string' && /[\u0600-\u06FF]/.test(value);

const localizeApiError = (error) => {
  const status = error.response?.status;
  const data = error.response?.data;

  if (data && typeof data === 'object' && !containsArabic(data.message)) {
    data.message =
      arabicStatusMessages[status] ||
      'حدث خطأ غير متوقع. يرجى المحاولة مجددًا.';
  } else if (!error.response) {
    error.message = 'تعذر الاتصال بالخادم. تحقق من اتصال الإنترنت ثم حاول مجددًا.';
  }

  return error;
};
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_STORAGE_KEYS.token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      clearSession();

      const currentPath = window.location.pathname;
      const publicPaths = [
        '/',
        '/login',
        '/associations/register',
        '/beneficiary/create-account',
        '/contact',
      ];
      const isPublicPage =
        publicPaths.includes(currentPath) ||
        currentPath.startsWith('/login/') ||
        currentPath.startsWith('/beneficiary/create-account/');

      if (!isPublicPage) {
        window.location.assign('/login');
      }
    }

    if (status === 403 && window.location.pathname !== '/access-denied') {
      window.location.assign('/access-denied');
    }

    return Promise.reject(localizeApiError(error));
  }
);

export default api;
