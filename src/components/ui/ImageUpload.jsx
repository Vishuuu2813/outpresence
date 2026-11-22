'use client';

import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload } from 'lucide-react';
import { api } from '@/lib/client/api.js';
import { downscaleImageIfNeeded, formatImageUrl } from '@/lib/client/imageUtils.js';

export function ImageUpload({
  label,
  value,
  onChange,
  hint,
  aspectRatio = 'aspect-video',
}) {
  const [mode, setMode] = useState('upload');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [triedProxy, setTriedProxy] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    setImgFailed(false);
    setTriedProxy(false);
  }, [value]);

  const handleFile = async (rawFile) => {
    if (!rawFile) return;
    if (!rawFile.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, WEBP, GIF, SVG).');
      return;
    }
    if (rawFile.size > 25 * 1024 * 1024) {
      setError('Image file must be under 25 MB.');
      return;
    }

    setError('');
    setImgFailed(false);
    setUploading(true);

    try {
      const file = await downscaleImageIfNeeded(rawFile, 1400);
      const res = await api.upload(file, 'image');
      const finalUrl = res?.fullUrl || res?.url || res?.relativePath;
      if (finalUrl) onChange(finalUrl);
    } catch {
      const reader = new FileReader();
      reader.onload = () => onChange(reader.result);
      reader.readAsDataURL(rawFile);
    } finally {
      setUploading(false);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const displaySrc = triedProxy ? formatImageUrl(value, true) : formatImageUrl(value, false);

  return (
    <div className="w-full space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <label className="block text-xs font-semibold uppercase tracking-wide text-ink-700">
          {label}
        </label>
        <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[11px]">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`font-medium transition-colors ${
              mode === 'upload' ? 'font-bold text-ink-900 underline' : 'text-ink-400 hover:text-ink-600'
            }`}
          >
            Upload File
          </button>
          <span className="text-ink-300">|</span>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`font-medium transition-colors ${
              mode === 'url' ? 'font-bold text-ink-900 underline' : 'text-ink-400 hover:text-ink-600'
            }`}
          >
            Paste URL
          </button>
        </div>
      </div>

      {mode === 'url' ? (
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://images.unsplash.com/..."
          className="w-full rounded-xl border border-ink-200 bg-white px-3.5 py-2 text-sm text-ink-900 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
        />
      ) : (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              e.target.value = '';
              if (selected) handleFile(selected);
            }}
          />

          {!value ? (
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
                dragActive
                  ? 'border-ink-900 bg-ink-50'
                  : 'border-ink-200 bg-white hover:border-ink-400 hover:bg-ink-50/50'
              }`}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-6 w-6 animate-spin text-ink-700" />
                  <span className="text-xs font-semibold text-ink-700">Uploading image...</span>
                </>
              ) : (
                <>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-ink-100 text-ink-700">
                    <Upload className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-ink-900">
                      Click to browse or drag &amp; drop image
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-500">PNG, JPG, WEBP up to 10 MB</p>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div key={value} className={`group relative w-full ${aspectRatio} overflow-hidden rounded-2xl border border-ink-200 bg-ink-50`}>
              {!imgFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={displaySrc}
                  alt={label || 'Uploaded preview'}
                  className={`h-full w-full ${aspectRatio === 'aspect-square' ? 'bg-white object-contain p-2' : 'object-cover'}`}
                  onError={() => {
                    if (!triedProxy && value.startsWith('http') && !value.includes('/uploads/')) {
                      setTriedProxy(true);
                      return;
                    }
                    setImgFailed(true);
                  }}
                />
              ) : (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-amber-50/95 p-3 text-center text-amber-900">
                  <ImageIcon className="mb-1 h-5 w-5 text-amber-600 opacity-80" />
                  <p className="text-[11px] font-bold leading-tight text-amber-900">
                    Preview link unavailable
                  </p>
                  <p className="mt-0.5 max-w-[165px] truncate text-[10px] text-amber-700" title={value}>
                    {value}
                  </p>
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="whitespace-nowrap rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-amber-700"
                    >
                      Upload New
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange('')}
                      className="whitespace-nowrap rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              {!imgFailed && (
                <div className="absolute inset-0 z-20 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-ink-900 shadow hover:bg-ink-50"
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    onClick={() => onChange('')}
                    className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white shadow hover:bg-red-700"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {hint && <p className="text-[11px] text-ink-400">{hint}</p>}
      {error && <p className="text-[11px] font-semibold text-rose-600">{error}</p>}
    </div>
  );
}

export default ImageUpload;
