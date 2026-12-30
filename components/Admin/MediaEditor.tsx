'use client';

import { useCallback, useRef, useState } from 'react';
import * as Icons from 'lucide-react';
import type { ProductGalleryImage, ProductHeroVideo } from '@/types';
import { useAdmin } from './AdminProvider';
import ImageUpload from './ImageUpload';

interface MediaEditorProps {
    heroVideo: ProductHeroVideo | null | undefined;
    gallery: ProductGalleryImage[];
    onHeroVideoChange: (video: ProductHeroVideo | null) => void;
    onGalleryChange: (gallery: ProductGalleryImage[]) => void;
    brandColor?: string;
}

export default function MediaEditor({
    heroVideo,
    gallery = [],
    onHeroVideoChange,
    onGalleryChange,
    brandColor = '#5BA4E6',
}: MediaEditorProps) {
    const { adminPin } = useAdmin();

    // Hero Video Upload State
    const videoInputRef = useRef<HTMLInputElement>(null);
    const [isUploadingVideo, setIsUploadingVideo] = useState(false);
    const [isDraggingVideo, setIsDraggingVideo] = useState(false);
    const [videoError, setVideoError] = useState<string | null>(null);

    // Gallery Upload State (optional standalone/legacy fallback; primary screenshots live on each Feature)
    const [showStandaloneGallery, setShowStandaloneGallery] = useState(gallery.length > 0);
    const galleryInputRef = useRef<HTMLInputElement>(null);
    const [galleryUploadStatus, setGalleryUploadStatus] = useState<string | null>(null);
    const [isDraggingGallery, setIsDraggingGallery] = useState(false);
    const [galleryError, setGalleryError] = useState<string | null>(null);
    const [manualImageUrl, setManualImageUrl] = useState('');

    const uploadFile = useCallback(
        async (file: File, folder: string): Promise<string> => {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('folder', folder);

            const headers: HeadersInit = {};
            if (adminPin) {
                headers['x-admin-pin'] = adminPin;
            }

            const response = await fetch('/api/upload', {
                method: 'POST',
                headers,
                body: formData,
            });

            if (response.status === 413) {
                throw new Error(
                    'File exceeds the server upload limit (~5 MB on Netlify). Compress the clip or host it in Firebase Storage / R2 and paste the URL below.'
                );
            }

            let data: { url?: string; error?: string } = {};
            try {
                data = await response.json();
            } catch {
                // Non-JSON proxy error
            }

            if (!response.ok || !data.url) {
                throw new Error(data.error || `Upload failed (HTTP ${response.status})`);
            }

            return data.url;
        },
        [adminPin],
    );

    const handleVideoUpload = useCallback(
        async (file: File) => {
            setIsUploadingVideo(true);
            setVideoError(null);
            try {
                const url = await uploadFile(file, 'videos');
                onHeroVideoChange({
                    url,
                    ...(heroVideo?.poster ? { poster: heroVideo.poster } : {}),
                    ...(heroVideo?.caption ? { caption: heroVideo.caption } : {}),
                });
            } catch (err) {
                setVideoError(err instanceof Error ? err.message : 'Video upload failed');
            } finally {
                setIsUploadingVideo(false);
            }
        },
        [uploadFile, heroVideo?.poster, heroVideo?.caption, onHeroVideoChange],
    );

    const updateHeroVideoField = useCallback(
        (field: keyof ProductHeroVideo, value: string) => {
            const next: ProductHeroVideo = {
                url: heroVideo?.url || '',
                ...(heroVideo?.poster ? { poster: heroVideo.poster } : {}),
                ...(heroVideo?.caption ? { caption: heroVideo.caption } : {}),
                [field]: value,
            };

            if (!next.url.trim() && !next.poster?.trim() && !next.caption?.trim()) {
                onHeroVideoChange(null);
                return;
            }

            onHeroVideoChange(next);
        },
        [heroVideo, onHeroVideoChange],
    );

    const handleGalleryFiles = useCallback(
        async (fileList: FileList | File[]) => {
            const files = Array.from(fileList).filter(
                (file) => file.type.startsWith('image/') || /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(file.name),
            );
            if (files.length === 0) {
                setGalleryError('Please select image files (PNG, JPG, WebP, AVIF, GIF, or SVG).');
                return;
            }

            setGalleryError(null);
            const uploaded: ProductGalleryImage[] = [];

            for (let i = 0; i < files.length; i += 1) {
                setGalleryUploadStatus(`Uploading ${i + 1} of ${files.length}...`);
                try {
                    const url = await uploadFile(files[i], 'screenshots');
                    uploaded.push({ url });
                } catch (err) {
                    setGalleryError(
                        err instanceof Error
                            ? `${files[i].name}: ${err.message}`
                            : `Failed to upload ${files[i].name}`
                    );
                }
            }

            setGalleryUploadStatus(null);
            if (uploaded.length > 0) {
                onGalleryChange([...gallery, ...uploaded]);
            }
        },
        [uploadFile, gallery, onGalleryChange],
    );

    const handleAddManualImage = useCallback(() => {
        const trimmed = manualImageUrl.trim();
        if (!trimmed) return;
        onGalleryChange([...gallery, { url: trimmed }]);
        setManualImageUrl('');
        setGalleryError(null);
    }, [manualImageUrl, gallery, onGalleryChange]);

    const handleUpdateSlide = useCallback(
        (index: number, updates: Partial<ProductGalleryImage>) => {
            const next = [...gallery];
            next[index] = { ...next[index], ...updates };
            onGalleryChange(next);
        },
        [gallery, onGalleryChange],
    );

    const handleMoveSlide = useCallback(
        (index: number, delta: -1 | 1) => {
            const target = index + delta;
            if (target < 0 || target >= gallery.length) return;
            const next = [...gallery];
            const [moved] = next.splice(index, 1);
            next.splice(target, 0, moved);
            onGalleryChange(next);
        },
        [gallery, onGalleryChange],
    );

    const handleRemoveSlide = useCallback(
        (index: number) => {
            onGalleryChange(gallery.filter((_, i) => i !== index));
        },
        [gallery, onGalleryChange],
    );

    return (
        <div className="space-y-6">
            <div>
                <h3 className="text-sm font-mono text-orbital-grey uppercase tracking-wider">
                    Hero Demo Video
                </h3>
                <p className="text-xs text-white/50 mt-1">
                    Optional muted demo clip rendered at the top of the desktop HUD and mobile Details view. Attach feature screenshots directly under Key Features below.
                </p>
            </div>

            {/* 1. Optional Hero Demo Video */}
            <div className="p-4 bg-black/30 border border-white/10 rounded-lg space-y-4">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Icons.Film className="w-4 h-4 text-orbital-grey" />
                        <h4 className="text-sm font-semibold text-white">Hero Demo Video</h4>
                        <span className="text-[11px] text-white/40">(optional)</span>
                    </div>
                    {heroVideo?.url && (
                        <button
                            type="button"
                            onClick={() => onHeroVideoChange(null)}
                            className="text-xs text-redmoon-crimson hover:underline"
                        >
                            Clear video
                        </button>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Video Upload & Preview */}
                    <div>
                        <label className="block text-xs text-orbital-grey mb-2">
                            Video File (MP4 / WebM)
                        </label>
                        <input
                            ref={videoInputRef}
                            type="file"
                            accept="video/mp4,video/webm,video/quicktime"
                            onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleVideoUpload(file);
                                e.target.value = '';
                            }}
                            className="hidden"
                        />

                        {heroVideo?.url ? (
                            <div className="relative group rounded border border-white/20 overflow-hidden bg-black aspect-video">
                                <video
                                    key={heroVideo.url}
                                    src={heroVideo.url}
                                    poster={heroVideo.poster}
                                    muted
                                    loop
                                    playsInline
                                    autoPlay
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => videoInputRef.current?.click()}
                                        className="px-3 py-1.5 bg-tech-blue/80 text-white text-xs rounded hover:bg-tech-blue"
                                    >
                                        Replace
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => onHeroVideoChange(null)}
                                        className="px-3 py-1.5 bg-redmoon-crimson/80 text-white text-xs rounded hover:bg-redmoon-crimson"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div
                                onClick={() => videoInputRef.current?.click()}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    setIsDraggingVideo(false);
                                    const file = e.dataTransfer.files?.[0];
                                    if (file) handleVideoUpload(file);
                                }}
                                onDragOver={(e) => {
                                    e.preventDefault();
                                    setIsDraggingVideo(true);
                                }}
                                onDragLeave={() => setIsDraggingVideo(false)}
                                className={`w-full aspect-video rounded border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-2 px-4 text-center transition-colors ${
                                    isDraggingVideo
                                        ? 'border-tech-blue bg-tech-blue/10'
                                        : 'border-white/20 hover:border-white/40 bg-white/5'
                                }`}
                            >
                                {isUploadingVideo ? (
                                    <div className="flex items-center gap-2 text-orbital-grey">
                                        <Icons.Loader2 className="w-4 h-4 animate-spin" />
                                        <span className="text-xs">Uploading video...</span>
                                    </div>
                                ) : (
                                    <>
                                        <Icons.Upload className="w-5 h-5 text-orbital-grey" />
                                        <span className="text-xs text-orbital-grey">
                                            Drop MP4 / WebM or click to upload
                                        </span>
                                        <span className="text-[10px] text-white/35">
                                            Keep under 5 MB for direct upload, or paste a hosted URL below
                                        </span>
                                    </>
                                )}
                            </div>
                        )}

                        {videoError && (
                            <p className="mt-2 text-xs text-redmoon-crimson">{videoError}</p>
                        )}

                        <div className="mt-2">
                            <input
                                type="text"
                                value={heroVideo?.url || ''}
                                onChange={(e) => updateHeroVideoField('url', e.target.value)}
                                placeholder="Or paste direct MP4 / WebM URL..."
                                className="w-full px-3 py-2 bg-white/5 border border-white/20 rounded text-white text-xs focus:border-tech-blue focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* Poster Image & Optional Caption */}
                    <div className="space-y-3">
                        <div>
                            <label className="block text-xs text-orbital-grey mb-2">
                                Poster Image (optional)
                            </label>
                            <ImageUpload
                                value={heroVideo?.poster}
                                onChange={(url) => updateHeroVideoField('poster', url)}
                                folder="posters"
                            />
                        </div>

                        <div>
                            <label className="block text-xs text-orbital-grey mb-1.5">
                                Video Caption (optional)
                            </label>
                            <input
                                type="text"
                                value={heroVideo?.caption || ''}
                                onChange={(e) => updateHeroVideoField('caption', e.target.value)}
                                placeholder="e.g. Reading a novel with live furigana & AI grammar lookup"
                                className="w-full px-3 py-2 bg-white/5 border border-white/20 rounded text-white text-xs focus:border-tech-blue focus:outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* 2. Optional Standalone Gallery (for extra/legacy screenshots not tied to a feature) */}
            <div className="p-4 bg-black/25 border border-white/10 rounded-lg space-y-4">
                <button
                    type="button"
                    onClick={() => setShowStandaloneGallery((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-2 text-left"
                >
                    <div className="flex items-center gap-2">
                        <Icons.Images className="w-4 h-4 text-orbital-grey" />
                        <span className="text-xs font-semibold text-white/85">
                            Additional Standalone Gallery
                        </span>
                        <span className="font-mono text-[11px] text-white/40">
                            ({gallery.length} · optional)
                        </span>
                    </div>
                    <Icons.ChevronDown
                        className={`w-4 h-4 text-orbital-grey transition-transform ${
                            showStandaloneGallery ? 'rotate-180' : ''
                        }`}
                    />
                </button>

                {showStandaloneGallery && (
                    <>
                        {/* Multi-file Dropzone */}
                        <input
                            ref={galleryInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={(e) => {
                                if (e.target.files && e.target.files.length > 0) {
                                    handleGalleryFiles(e.target.files);
                                }
                                e.target.value = '';
                            }}
                            className="hidden"
                        />

                        <div
                            onClick={() => galleryInputRef.current?.click()}
                            onDrop={(e) => {
                                e.preventDefault();
                                setIsDraggingGallery(false);
                                if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                                    handleGalleryFiles(e.dataTransfer.files);
                                }
                            }}
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDraggingGallery(true);
                            }}
                            onDragLeave={() => setIsDraggingGallery(false)}
                            className={`w-full py-4 px-4 rounded border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-1.5 text-center transition-colors ${
                                isDraggingGallery
                                    ? 'border-tech-blue bg-tech-blue/10'
                                    : 'border-white/20 hover:border-white/40 bg-white/5'
                            }`}
                        >
                            {galleryUploadStatus ? (
                                <div className="flex items-center gap-2 text-orbital-grey">
                                    <Icons.Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="text-xs">{galleryUploadStatus}</span>
                                </div>
                            ) : (
                                <>
                                    <Icons.ImagePlus className="w-4 h-4 text-orbital-grey" />
                                    <span className="text-xs text-orbital-grey">
                                        Drop extra product screenshots here, or click to browse
                                    </span>
                                </>
                            )}
                        </div>

                        {/* Add by URL */}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={manualImageUrl}
                                onChange={(e) => setManualImageUrl(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddManualImage();
                                    }
                                }}
                                placeholder="Or paste screenshot URL and click Add..."
                                className="flex-1 px-3 py-2 bg-white/5 border border-white/20 rounded text-white text-xs focus:border-tech-blue focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={handleAddManualImage}
                                disabled={!manualImageUrl.trim()}
                                className="px-4 py-2 text-xs font-medium rounded border transition-colors disabled:opacity-40"
                                style={{
                                    borderColor: brandColor,
                                    color: brandColor,
                                    backgroundColor: `${brandColor}15`,
                                }}
                            >
                                Add URL
                            </button>
                        </div>

                        {galleryError && (
                            <p className="text-xs text-redmoon-crimson">{galleryError}</p>
                        )}

                        {/* Ordered Slide List */}
                        {gallery.length > 0 && (
                            <div className="space-y-3">
                                {gallery.map((slide, index) => (
                                    <div
                                        key={index}
                                        className="flex flex-col sm:flex-row gap-3 p-3 bg-white/[0.04] border border-white/10 rounded-lg"
                                    >
                                        {/* Preview + Order */}
                                        <div className="relative w-full sm:w-40 aspect-[16/10] shrink-0 rounded overflow-hidden border border-white/15 bg-black">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={slide.url}
                                                alt={slide.alt || `Screenshot ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/80 font-mono text-[10px] text-white/85">
                                                {String(index + 1).padStart(2, '0')}
                                            </span>
                                        </div>

                                        {/* Metadata Fields */}
                                        <div className="flex-1 min-w-0 space-y-2">
                                            <div className="flex items-center justify-between gap-2">
                                                <input
                                                    type="text"
                                                    value={slide.url}
                                                    onChange={(e) =>
                                                        handleUpdateSlide(index, { url: e.target.value })
                                                    }
                                                    aria-label={`Screenshot ${index + 1} URL`}
                                                    className="flex-1 min-w-0 px-2.5 py-1.5 bg-white/5 border border-white/10 rounded text-white/80 font-mono text-[11px] focus:border-tech-blue focus:outline-none"
                                                />

                                                <div className="flex items-center gap-1 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleMoveSlide(index, -1)}
                                                        disabled={index === 0}
                                                        title="Move earlier"
                                                        aria-label={`Move screenshot ${index + 1} earlier`}
                                                        className="p-1.5 rounded bg-white/5 border border-white/10 text-orbital-grey hover:text-white disabled:opacity-30 transition-colors"
                                                    >
                                                        <Icons.ArrowUp className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleMoveSlide(index, 1)}
                                                        disabled={index === gallery.length - 1}
                                                        title="Move later"
                                                        aria-label={`Move screenshot ${index + 1} later`}
                                                        className="p-1.5 rounded bg-white/5 border border-white/10 text-orbital-grey hover:text-white disabled:opacity-30 transition-colors"
                                                    >
                                                        <Icons.ArrowDown className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveSlide(index)}
                                                        title="Remove screenshot"
                                                        aria-label={`Remove screenshot ${index + 1}`}
                                                        className="p-1.5 rounded bg-white/5 border border-white/10 text-redmoon-crimson hover:bg-redmoon-crimson/20 transition-colors"
                                                    >
                                                        <Icons.Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                <input
                                                    type="text"
                                                    value={slide.caption || ''}
                                                    onChange={(e) =>
                                                        handleUpdateSlide(index, { caption: e.target.value })
                                                    }
                                                    placeholder="Caption (optional)"
                                                    className="w-full px-2.5 py-1.5 bg-white/5 border border-white/10 rounded text-white text-xs focus:border-tech-blue focus:outline-none"
                                                />
                                                <input
                                                    type="text"
                                                    value={slide.alt || ''}
                                                    onChange={(e) =>
                                                        handleUpdateSlide(index, { alt: e.target.value })
                                                    }
                                                    placeholder="Alt text (optional)"
                                                    className="w-full px-2.5 py-1.5 bg-white/5 border border-white/10 rounded text-white text-xs focus:border-tech-blue focus:outline-none"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
