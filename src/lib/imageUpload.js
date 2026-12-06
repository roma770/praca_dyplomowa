const readAsDataUrl = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error('Nie udało się odczytać pliku ze zdjęciem.'));
  reader.readAsDataURL(blob);
});

const canvasToJpeg = (canvas, quality) => new Promise((resolve, reject) => {
  canvas.toBlob((blob) => {
    if (blob) resolve(blob);
    else reject(new Error('Nie udało się przygotować zdjęcia.'));
  }, 'image/jpeg', quality);
});

export const prepareProductImage = async (file) => {
  if (!file || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Wybierz zdjęcie w formacie JPG, PNG lub WebP.');
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error('Oryginalne zdjęcie może mieć maksymalnie 12 MB.');
  }
  if (typeof createImageBitmap !== 'function') {
    throw new Error('Ta przeglądarka nie obsługuje przygotowania zdjęcia.');
  }

  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Nie udało się otworzyć wybranego zdjęcia.');
  }

  const maxDimension = 1200;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    bitmap.close?.();
    throw new Error('Nie udało się przygotować zdjęcia.');
  }
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();

  let compressed;
  for (const quality of [0.82, 0.72, 0.62, 0.52]) {
    compressed = await canvasToJpeg(canvas, quality);
    if (compressed.size <= 600 * 1024) break;
  }
  if (!compressed || compressed.size > 600 * 1024) {
    throw new Error('Nie udało się zmniejszyć zdjęcia poniżej 600 KB. Wybierz inne zdjęcie.');
  }
  return readAsDataUrl(compressed);
};
