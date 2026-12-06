export const resolveProductImage = (image = '') => {
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith('/api/uploads/')) {
    const apiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '');
    return apiUrl ? `${apiUrl}${image}` : image;
  }
  return `${import.meta.env.BASE_URL}${image.replace(/^\/+/, '')}`;
};
