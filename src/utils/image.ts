export function processImageFile(file: File, callback: (dataUrl: string) => void): void {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    const result = e.target?.result as string;
    if (!result) return;
    const img = new Image();
    img.onload = function () {
      const canvas = document.createElement("canvas");
      let width = img.width;
      let height = img.height;
      const maxDim = 1000;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, width, height);
      const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      callback(dataUrl);
    };
    img.src = result;
  };
  reader.readAsDataURL(file);
}

export function generateId(): string {
  return "id_" + Math.random().toString(36).slice(2, 11);
}
