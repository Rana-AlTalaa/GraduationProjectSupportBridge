export const PROFILE_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PHP_UPLOAD_LIMIT_BYTES = 2 * 1024 * 1024;
export const CLIENT_UPLOAD_TARGET_BYTES = 1800 * 1024;
export const PROFILE_UPLOAD_OPTIONS = {
  maxDimension: 256,
  targetBytes: 9 * 1024,
};
export const DOCUMENT_IMAGE_UPLOAD_OPTIONS = {
  maxDimension: 1024,
  targetBytes: 700 * 1024,
};

export const isAllowedProfileImage = (file) => {
  if (!file) return false;

  const extension = file.name?.split('.').pop()?.toLowerCase();

  return PROFILE_IMAGE_TYPES.includes(file.type)
    || ['jpg', 'jpeg', 'png', 'webp'].includes(extension);
};

export const isCompressibleImage = (file) => (
  file && isAllowedProfileImage(file)
);

const loadImage = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const image = new Image();

  image.onload = () => {
    URL.revokeObjectURL(url);
    resolve(image);
  };

  image.onerror = () => {
    URL.revokeObjectURL(url);
    reject(new Error('INVALID_IMAGE'));
  };

  image.src = url;
});

const canvasToBlob = (canvas, quality) => new Promise((resolve) => {
  canvas.toBlob(resolve, 'image/jpeg', quality);
});

export const prepareImageUpload = async (file, {
  maxDimension = 1280,
  targetBytes = CLIENT_UPLOAD_TARGET_BYTES,
} = {}) => {
  if (!isCompressibleImage(file)) return file;
  if (file.size <= targetBytes && file.type === 'image/jpeg') return file;

  const image = await loadImage(file);
  const dimensions = [maxDimension, 1024, 768, 512, 384, 256, 192, 128]
    .filter((dimension, index, list) => dimension <= maxDimension && list.indexOf(dimension) === index);
  const qualities = [0.86, 0.78, 0.7, 0.62, 0.52, 0.42, 0.35];
  const baseName = file.name?.replace(/\.[^.]+$/, '') || 'profile-image';
  let smallestBlob = null;

  for (const dimension of dimensions) {
    const scale = Math.min(1, dimension / Math.max(image.width, image.height));
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0, width, height);

    for (const quality of qualities) {
      const blob = await canvasToBlob(canvas, quality);
      if (!blob) continue;

      if (!smallestBlob || blob.size < smallestBlob.size) {
        smallestBlob = blob;
      }

      if (blob.size <= targetBytes) {
        return new File([blob], `${baseName}.jpg`, {
          type: 'image/jpeg',
          lastModified: Date.now(),
        });
      }
    }
  }

  return smallestBlob
    ? new File([smallestBlob], `${baseName}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      })
    : file;
};

export const fileToDataUrl = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();

  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(reader.error);
  reader.readAsDataURL(file);
});

export const uploadErrorMessage = (error, fallback = 'تعذر رفع الملف') => {
  if (!error.response && error.message) {
    return error.message;
  }

  let data = error.response?.data;

  if (typeof data === 'string' && data.trim().startsWith('{')) {
    try {
      data = JSON.parse(data);
    } catch {
      // Keep the original string and fall through to the generic status message.
    }
  }

  const errors = data?.errors;
  const firstError = errors ? Object.values(errors).flat()[0] : null;

  if (firstError) return firstError;
  if (data?.message) return data.message;
  if (typeof data === 'string' && data.trim()) {
    return `تعذر رفع الملف. رمز الخطأ: ${error.response.status}`;
  }
  if (error.response?.status) {
    return `${fallback}. رمز الخطأ: ${error.response.status}`;
  }
  if (error.request) {
    return 'تعذر الاتصال بالخادم. تأكد من تشغيل الخادم الخلفي.';
  }

  return fallback;
};
