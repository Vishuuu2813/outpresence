'use client';

/**
 * Formats image URL to guarantee resolution against Next.js same-origin server,
 * with optional proxying for external URLs to ensure CORS compliance in canvas exports.
 */
export function formatImageUrl(url, proxyExternal = false) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('data:') || url.startsWith('blob:')) return url;

  if (url.includes('/uploads/')) {
    return url.substring(url.indexOf('/uploads/'));
  }
  if (url.includes('/uploads')) {
    return url.substring(url.indexOf('/uploads'));
  }

  if (
    proxyExternal &&
    (url.startsWith('http://') || url.startsWith('https://')) &&
    (typeof window !== 'undefined' ? !url.startsWith(window.location.origin) : true)
  ) {
    return `/api/uploads/proxy?url=${encodeURIComponent(url)}`;
  }

  return url;
}

/**
 * Converts any image URL into a standalone Base64 Data URL for CORS-free html2canvas exports.
 */
export async function toBase64DataUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (url.startsWith('data:')) return url;

  if (url.startsWith('blob:')) {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result || '');
        reader.onerror = () => resolve('');
        reader.readAsDataURL(blob);
      });
    } catch {
      return '';
    }
  }

  let directUrl = url;
  if (url.includes('/uploads')) {
    directUrl = url.substring(url.indexOf('/uploads'));
  }

  const proxyUrl = `/api/uploads/proxy?url=${encodeURIComponent(directUrl)}`;
  const isExternal =
    directUrl.startsWith('http') &&
    (typeof window !== 'undefined' ? !directUrl.startsWith(window.location.origin) : true);

  const fetchUrls = isExternal ? [proxyUrl, directUrl] : [directUrl, proxyUrl];

  for (const candidate of fetchUrls) {
    try {
      const res = await fetch(candidate, { mode: 'cors' });
      if (res.ok) {
        const blob = await res.blob();
        return await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result || '');
          reader.onerror = () => resolve('');
          reader.readAsDataURL(blob);
        });
      }
    } catch {
      // Try next candidate
    }
  }

  try {
    return await new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width || 200;
          canvas.height = img.naturalHeight || img.height || 200;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL('image/png'));
        } catch {
          resolve('');
        }
      };
      img.onerror = () => resolve('');
      img.src = proxyUrl;
    });
  } catch {
    return '';
  }
}

/**
 * Downscales large camera photos before upload to keep uploads crisp and fast.
 */
export async function downscaleImageIfNeeded(file, maxDimension = 1400, quality = 0.92) {
  if (!file || !file.type.startsWith('image/')) return file;
  if (file.type === 'image/svg+xml') return file;
  if (file.size < 600 * 1024) return file;

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;

        if (width <= maxDimension && height <= maxDimension && file.size < 2 * 1024 * 1024) {
          resolve(file);
          return;
        }

        if (width > height) {
          if (width > maxDimension) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          }
        } else if (height > maxDimension) {
          width = Math.round((width * maxDimension) / height);
          height = maxDimension;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        canvas.toBlob(
          (blob) => {
            if (blob && blob.size < file.size) {
              resolve(new File([blob], file.name, { type: mime, lastModified: Date.now() }));
            } else {
              resolve(file);
            }
          },
          mime,
          quality
        );
      };
      img.onerror = () => resolve(file);
      img.src = e.target.result;
    };
    reader.onerror = () => resolve(file);
    reader.readAsDataURL(file);
  });
}

/**
 * BFS flood-fill Magic Background Remover from perimeter inward with anti-halo feathering.
 */
export async function removeImageBackground(sourceUrl, options = {}) {
  const { tolerance = 42, feather = true, targetColor = null } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    let cleanUrl = sourceUrl;
    if (typeof cleanUrl === 'string') {
      if (cleanUrl.includes('/uploads/')) {
        cleanUrl = cleanUrl.substring(cleanUrl.indexOf('/uploads/'));
      } else if (
        (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) &&
        (typeof window !== 'undefined' ? !cleanUrl.startsWith(window.location.origin) : true) &&
        !cleanUrl.startsWith('data:') &&
        !cleanUrl.startsWith('blob:')
      ) {
        cleanUrl = `/api/uploads/proxy?url=${encodeURIComponent(cleanUrl)}`;
      }
    }

    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width;
        const h = img.naturalHeight || img.height;
        if (!w || !h) {
          reject(new Error('Invalid image dimensions'));
          return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const data = imgData.data;

        let bgR = 255;
        let bgG = 255;
        let bgB = 255;
        if (targetColor) {
          bgR = targetColor.r;
          bgG = targetColor.g;
          bgB = targetColor.b;
        } else {
          const samplePoints = [
            0,
            (w - 1) * 4,
            (h - 1) * w * 4,
            ((h - 1) * w + (w - 1)) * 4,
            Math.floor(w / 2) * 4,
            Math.floor((h - 1) * w + w / 2) * 4,
            Math.floor(h / 2) * w * 4,
            (Math.floor(h / 2) * w + (w - 1)) * 4,
          ];
          let sumR = 0;
          let sumG = 0;
          let sumB = 0;
          let count = 0;
          samplePoints.forEach((idx) => {
            if (idx >= 0 && idx + 2 < data.length) {
              sumR += data[idx];
              sumG += data[idx + 1];
              sumB += data[idx + 2];
              count++;
            }
          });
          if (count > 0) {
            bgR = Math.round(sumR / count);
            bgG = Math.round(sumG / count);
            bgB = Math.round(sumB / count);
          }
        }

        const getColorDist = (r, g, b) => {
          const dr = r - bgR;
          const dg = g - bgG;
          const db = b - bgB;
          return Math.sqrt(dr * dr + dg * dg + db * db);
        };

        const totalPixels = w * h;
        const visited = new Uint8Array(totalPixels);
        const queue = new Int32Array(totalPixels);
        let queueHead = 0;
        let queueTail = 0;

        for (let x = 0; x < w; x++) {
          const topIdx = x;
          const topDataIdx = topIdx * 4;
          if (getColorDist(data[topDataIdx], data[topDataIdx + 1], data[topDataIdx + 2]) <= tolerance) {
            visited[topIdx] = 1;
            queue[queueTail++] = topIdx;
          }
          const btmIdx = (h - 1) * w + x;
          const btmDataIdx = btmIdx * 4;
          if (getColorDist(data[btmDataIdx], data[btmDataIdx + 1], data[btmDataIdx + 2]) <= tolerance) {
            visited[btmIdx] = 1;
            queue[queueTail++] = btmIdx;
          }
        }

        for (let y = 0; y < h; y++) {
          const leftIdx = y * w;
          const leftDataIdx = leftIdx * 4;
          if (!visited[leftIdx] && getColorDist(data[leftDataIdx], data[leftDataIdx + 1], data[leftDataIdx + 2]) <= tolerance) {
            visited[leftIdx] = 1;
            queue[queueTail++] = leftIdx;
          }
          const rightIdx = y * w + (w - 1);
          const rightDataIdx = rightIdx * 4;
          if (!visited[rightIdx] && getColorDist(data[rightDataIdx], data[rightDataIdx + 1], data[rightDataIdx + 2]) <= tolerance) {
            visited[rightIdx] = 1;
            queue[queueTail++] = rightIdx;
          }
        }

        while (queueHead < queueTail) {
          const curr = queue[queueHead++];
          const cx = curr % w;
          const cy = Math.floor(curr / w);
          const neighbors = [
            cy > 0 ? curr - w : -1,
            cy < h - 1 ? curr + w : -1,
            cx > 0 ? curr - 1 : -1,
            cx < w - 1 ? curr + 1 : -1,
          ];
          for (let i = 0; i < 4; i++) {
            const n = neighbors[i];
            if (n >= 0 && !visited[n]) {
              const dIdx = n * 4;
              if (getColorDist(data[dIdx], data[dIdx + 1], data[dIdx + 2]) <= tolerance) {
                visited[n] = 1;
                queue[queueTail++] = n;
              }
            }
          }
        }

        for (let i = 0; i < totalPixels; i++) {
          if (visited[i]) {
            data[i * 4 + 3] = 0;
          }
        }

        if (feather) {
          const featherThresholdLow = tolerance * 0.7;
          const featherThresholdHigh = tolerance * 1.35;
          const featherRange = featherThresholdHigh - featherThresholdLow;
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const idx = y * w + x;
              if (!visited[idx]) {
                const hasTransparentNeighbor =
                  visited[idx - 1] || visited[idx + 1] || visited[idx - w] || visited[idx + w];
                if (hasTransparentNeighbor) {
                  const dIdx = idx * 4;
                  const dist = getColorDist(data[dIdx], data[dIdx + 1], data[dIdx + 2]);
                  if (dist < featherThresholdHigh) {
                    const ratio = Math.max(0, Math.min(1, (dist - featherThresholdLow) / featherRange));
                    data[dIdx + 3] = Math.round(data[dIdx + 3] * ratio);
                    if (bgR > 220 && bgG > 220 && bgB > 220) {
                      data[dIdx] = Math.min(255, Math.max(0, data[dIdx] - Math.round((255 - data[dIdx]) * (1 - ratio) * 0.5)));
                      data[dIdx + 1] = Math.min(255, Math.max(0, data[dIdx + 1] - Math.round((255 - data[dIdx + 1]) * (1 - ratio) * 0.5)));
                      data[dIdx + 2] = Math.min(255, Math.max(0, data[dIdx + 2] - Math.round((255 - data[dIdx + 2]) * (1 - ratio) * 0.5)));
                    }
                  }
                }
              }
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error('Failed to create transparent PNG blob'));
            return;
          }
          resolve({ blob, dataUrl: canvas.toDataURL('image/png'), width: w, height: h });
        }, 'image/png');
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = () => reject(new Error('Failed to load image for background removal.'));
    img.src = cleanUrl;
  });
}
