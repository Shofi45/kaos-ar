export async function compressImage(imageFile) {
  if (typeof createImageBitmap !== "function") {
    throw new Error("Browser ini belum mendukung kompresi gambar.");
  }

  const bitmap = await createImageBitmap(imageFile);
  try {
    const maxSize = 1800;
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Gambar tidak bisa diproses oleh browser.");
    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82),
    );
    if (!blob || blob.size >= imageFile.size) return imageFile;
    const baseName = imageFile.name.replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } finally {
    bitmap.close();
  }
}
