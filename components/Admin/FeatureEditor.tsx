'use client';

import React, { useCallback, useRef, useState } from 'react';
import * as Icons from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { ProductFeature, ProductGalleryImage } from '@/types';
import { normalizeImageList } from '@/lib/media';
import { useAdmin } from './AdminProvider';
import IconPicker from './IconPicker';

interface FeatureEditorProps {
    features: ProductFeature[];
    onChange: (features: ProductFeature[]) => void;
    brandColor?: string;
}

export default function FeatureEditor({
    features = [],
    onChange,
    brandColor = '#5BA4E6',
}: FeatureEditorProps) {
    const { adminPin } = useAdmin();
    const [isEditing, setIsEditing] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);

    // Form State
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [icon, setIcon] = useState('Star');
    const [images, setImages] = useState<ProductGalleryImage[]>([]);

    // Image Upload State
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadStatus, setUploadStatus] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [manualUrl, setManualUrl] = useState('');

    const resetForm = () => {
        setName('');
        setDescription('');
        setIcon('Star');
        setImages([]);
        setManualUrl('');
        setUploadError(null);
        setUploadStatus(null);
        setIsEditing(false);
        setEditIndex(null);
    };

    const uploadFile = useCallback(
        async (file: File): Promise<string> => {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('folder', 'screenshots');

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
                throw new Error('Image exceeds upload limit (~5 MB). Compress it or paste a hosted URL.');
            }

            let data: { url?: string; error?: string } = {};
            try {
                data = await response.json();
            } catch {
                // Non-JSON proxy response
            }

            if (!response.ok || !data.url) {
                throw new Error(data.error || `Upload failed (HTTP ${response.status})`);
            }

            return data.url;
        },
        [adminPin],
    );

    const handleFiles = useCallback(
        async (fileList: FileList | File[]) => {
            const validFiles = Array.from(fileList).filter(
                (file) => file.type.startsWith('image/') || /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(file.name),
            );
            if (validFiles.length === 0) {
                setUploadError('Please select image files (PNG, JPG, WebP, AVIF, GIF, or SVG).');
                return;
            }

            setUploadError(null);
            const uploaded: ProductGalleryImage[] = [];

            for (let i = 0; i < validFiles.length; i += 1) {
                setUploadStatus(`Uploading ${i + 1} of ${validFiles.length}...`);
                try {
                    const url = await uploadFile(validFiles[i]);
                    uploaded.push({ url });
                } catch (err) {
                    setUploadError(
                        err instanceof Error
                            ? `${validFiles[i].name}: ${err.message}`
                            : `Failed to upload ${validFiles[i].name}`
                    );
                }
            }

            setUploadStatus(null);
            if (uploaded.length > 0) {
                setImages((prev) => [...prev, ...uploaded]);
            }
        },
        [uploadFile],
    );

    const handleAddManualUrl = () => {
        const trimmed = manualUrl.trim();
        if (!trimmed) return;
        setImages((prev) => [...prev, { url: trimmed }]);
        setManualUrl('');
        setUploadError(null);
    };

    const handleUpdateImage = (index: number, updates: Partial<ProductGalleryImage>) => {
        setImages((prev) => {
            const next = [...prev];
            next[index] = { ...next[index], ...updates };
            return next;
        });
    };

    const handleMoveImage = (index: number, delta: -1 | 1) => {
        setImages((prev) => {
            const target = index + delta;
            if (target < 0 || target >= prev.length) return prev;
            const next = [...prev];
            const [moved] = next.splice(index, 1);
            next.splice(target, 0, moved);
            return next;
        });
    };

    const handleRemoveImage = (index: number) => {
        setImages((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSave = () => {
        if (!name.trim() || !description.trim()) return;

        const cleanedImages = normalizeImageList(images);
        const newFeature: ProductFeature = {
            name: name.trim(),
            description: description.trim(),
            icon,
            ...(cleanedImages.length > 0 ? { images: cleanedImages } : {}),
        };
        const updatedFeatures = [...features];

        if (editIndex !== null) {
            updatedFeatures[editIndex] = newFeature;
        } else {
            updatedFeatures.push(newFeature);
        }

        onChange(updatedFeatures);
        resetForm();
    };

    const handleEdit = (index: number) => {
        const feature = features[index];
        setName(feature.name);
        setDescription(feature.description);
        setIcon(feature.icon);
        setImages(normalizeImageList(feature.images));
        setEditIndex(index);
        setIsEditing(true);
    };

    const handleDelete = (index: number) => {
        onChange(features.filter((_, i) => i !== index));
        if (editIndex === index) {
            resetForm();
        }
    };

    return (
        <div className="space-y-4">
            <div>
                <h3 className="text-sm font-mono text-orbital-grey uppercase tracking-wider">
                    Key Features &amp; Screenshots
                </h3>
                <p className="text-xs text-white/50 mt-1">
                    Attach 1 image (clean preview) or multiple images (swipeable carousel) directly to any feature.
                </p>
            </div>

            {/* List of Features */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {features.map((feature, index) => {
                    const candidate = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[feature.icon];
                    const Icon = candidate || Icons.Star;
                    const featureImages = normalizeImageList(feature.images);
                    return (
                        <div
                            key={index}
                            className="flex flex-col gap-2.5 p-3 bg-white/5 border border-white/10 rounded-lg group hover:bg-white/[0.07] transition-colors relative"
                        >
                            <div className="flex items-start gap-3">
                                <div
                                    className="w-10 h-10 rounded bg-white/5 flex items-center justify-center shrink-0"
                                    style={{ color: brandColor, backgroundColor: `${brandColor}15` }}
                                >
                                    <Icon className="w-5 h-5" />
                                </div>
                                <div className="flex-1 min-w-0 pr-12">
                                    <h4 className="text-sm font-bold text-white truncate">{feature.name}</h4>
                                    <p className="text-xs text-white/60 leading-tight mt-1 line-clamp-2">
                                        {feature.description}
                                    </p>
                                </div>
                            </div>

                            {/* Attached Feature Image Thumbnails */}
                            {featureImages.length > 0 && (
                                <div className="flex items-center gap-1.5 pt-2 border-t border-white/10">
                                    {featureImages.slice(0, 3).map((img, imgIdx) => (
                                        <div
                                            key={imgIdx}
                                            className="w-14 h-9 rounded overflow-hidden border border-white/15 bg-black shrink-0"
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={img.url}
                                                alt={img.alt || `${feature.name} ${imgIdx + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    ))}
                                    <span className="ml-1 font-mono text-[10px] text-white/50">
                                        {featureImages.length} {featureImages.length === 1 ? 'image' : 'images'}
                                    </span>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="absolute top-2 right-2 flex gap-1 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    type="button"
                                    onClick={() => handleEdit(index)}
                                    className="p-1.5 hover:bg-white/10 rounded transition-colors"
                                    style={{ color: brandColor }}
                                    title="Edit"
                                >
                                    <Icons.Edit2 className="w-3 h-3" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDelete(index)}
                                    className="p-1.5 text-redmoon-crimson hover:bg-redmoon-crimson/20 rounded"
                                    title="Delete"
                                >
                                    <Icons.Trash2 className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    );
                })}

                {/* Add New Button (when not editing) */}
                {!isEditing && (
                    <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="flex flex-col items-center justify-center gap-2 p-4 border border-dashed border-white/20 rounded-lg text-white/40 hover:text-white hover:border-white/40 hover:bg-white/5 transition-all min-h-[80px]"
                    >
                        <Icons.Plus className="w-6 h-6" />
                        <span className="text-xs font-mono">ADD FEATURE</span>
                    </button>
                )}
            </div>

            {/* Edit/Add Modal/Drawer */}
            <AnimatePresence>
                {isEditing && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                    >
                        <div className="p-4 bg-black/40 border border-white/10 rounded-lg space-y-5 pt-6 mt-4 relative">
                            <div
                                className="absolute top-0 left-0 w-full h-1 opacity-50"
                                style={{ background: `linear-gradient(90deg, ${brandColor}, transparent)` }}
                            />

                            <div className="flex justify-between items-center">
                                <h4 className="text-sm font-bold text-white">
                                    {editIndex !== null ? 'Edit Feature' : 'Add New Feature'}
                                </h4>
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="text-xs text-orbital-grey hover:text-white"
                                >
                                    Cancel
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs text-orbital-grey mb-1">Feature Name</label>
                                        <input
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white text-sm focus:outline-none transition-colors"
                                            style={{ caretColor: brandColor }}
                                            onFocus={(e) => (e.target.style.borderColor = brandColor)}
                                            onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
                                            placeholder="e.g. Adaptive Furigana"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-orbital-grey mb-1">Description</label>
                                        <textarea
                                            value={description}
                                            onChange={(e) => setDescription(e.target.value)}
                                            rows={3}
                                            className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded text-white text-sm focus:outline-none resize-none transition-colors"
                                            style={{ caretColor: brandColor }}
                                            onFocus={(e) => (e.target.style.borderColor = brandColor)}
                                            onBlur={(e) => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
                                            placeholder="Briefly describe this feature..."
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs text-orbital-grey mb-1">Select Icon</label>
                                    <IconPicker value={icon} onChange={setIcon} />
                                </div>
                            </div>

                            {/* Per-Feature Screenshots Uploader */}
                            <div className="pt-4 border-t border-white/10 space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <Icons.Images className="w-4 h-4 text-orbital-grey" />
                                        <label className="text-xs font-semibold text-white">
                                            Feature Screenshots
                                        </label>
                                        <span className="font-mono text-[11px] text-white/45">
                                            ({images.length} · 1 = image, 2+ = carousel)
                                        </span>
                                    </div>
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => {
                                        if (e.target.files && e.target.files.length > 0) {
                                            handleFiles(e.target.files);
                                        }
                                        e.target.value = '';
                                    }}
                                    className="hidden"
                                />

                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    onDrop={(e) => {
                                        e.preventDefault();
                                        setIsDragging(false);
                                        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                                            handleFiles(e.dataTransfer.files);
                                        }
                                    }}
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    className={`w-full py-4 px-4 rounded border-2 border-dashed cursor-pointer flex flex-col items-center justify-center gap-1 text-center transition-colors ${
                                        isDragging
                                            ? 'border-tech-blue bg-tech-blue/10'
                                            : 'border-white/20 hover:border-white/40 bg-white/5'
                                    }`}
                                >
                                    {uploadStatus ? (
                                        <div className="flex items-center gap-2 text-orbital-grey">
                                            <Icons.Loader2 className="w-4 h-4 animate-spin" />
                                            <span className="text-xs">{uploadStatus}</span>
                                        </div>
                                    ) : (
                                        <>
                                            <Icons.ImagePlus className="w-4 h-4 text-orbital-grey" />
                                            <span className="text-xs text-orbital-grey">
                                                Drop 1 or more screenshots for this feature, or click to upload
                                            </span>
                                        </>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={manualUrl}
                                        onChange={(e) => setManualUrl(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleAddManualUrl();
                                            }
                                        }}
                                        placeholder="Or paste screenshot URL and click Add..."
                                        className="flex-1 px-3 py-1.5 bg-white/5 border border-white/15 rounded text-white text-xs focus:border-tech-blue focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleAddManualUrl}
                                        disabled={!manualUrl.trim()}
                                        className="px-3.5 py-1.5 text-xs font-medium rounded border transition-colors disabled:opacity-40"
                                        style={{
                                            borderColor: brandColor,
                                            color: brandColor,
                                            backgroundColor: `${brandColor}15`,
                                        }}
                                    >
                                        Add URL
                                    </button>
                                </div>

                                {uploadError && (
                                    <p className="text-xs text-redmoon-crimson">{uploadError}</p>
                                )}

                                {images.length > 0 && (
                                    <div className="space-y-2.5">
                                        {images.map((img, imgIdx) => (
                                            <div
                                                key={imgIdx}
                                                className="flex flex-col sm:flex-row gap-2.5 p-2.5 bg-white/[0.04] border border-white/10 rounded-lg"
                                            >
                                                <div className="relative w-full sm:w-32 aspect-[16/10] shrink-0 rounded overflow-hidden border border-white/15 bg-black">
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img
                                                        src={img.url}
                                                        alt={img.alt || `Feature screenshot ${imgIdx + 1}`}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/80 font-mono text-[10px] text-white/85">
                                                        {String(imgIdx + 1).padStart(2, '0')}
                                                    </span>
                                                </div>

                                                <div className="flex-1 min-w-0 space-y-1.5">
                                                    <div className="flex items-center gap-1.5">
                                                        <input
                                                            type="text"
                                                            value={img.url}
                                                            onChange={(e) =>
                                                                handleUpdateImage(imgIdx, { url: e.target.value })
                                                            }
                                                            aria-label={`Feature screenshot ${imgIdx + 1} URL`}
                                                            className="flex-1 min-w-0 px-2.5 py-1 bg-white/5 border border-white/10 rounded text-white/80 font-mono text-[11px] focus:border-tech-blue focus:outline-none"
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => handleMoveImage(imgIdx, -1)}
                                                            disabled={imgIdx === 0}
                                                            title="Move earlier"
                                                            className="p-1.5 rounded bg-white/5 border border-white/10 text-orbital-grey hover:text-white disabled:opacity-30"
                                                        >
                                                            <Icons.ArrowUp className="w-3 h-3" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleMoveImage(imgIdx, 1)}
                                                            disabled={imgIdx === images.length - 1}
                                                            title="Move later"
                                                            className="p-1.5 rounded bg-white/5 border border-white/10 text-orbital-grey hover:text-white disabled:opacity-30"
                                                        >
                                                            <Icons.ArrowDown className="w-3 h-3" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveImage(imgIdx)}
                                                            title="Remove screenshot"
                                                            className="p-1.5 rounded bg-white/5 border border-white/10 text-redmoon-crimson hover:bg-redmoon-crimson/20"
                                                        >
                                                            <Icons.Trash2 className="w-3 h-3" />
                                                        </button>
                                                    </div>

                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                                        <input
                                                            type="text"
                                                            value={img.caption || ''}
                                                            onChange={(e) =>
                                                                handleUpdateImage(imgIdx, { caption: e.target.value })
                                                            }
                                                            placeholder="Caption (optional)"
                                                            className="w-full px-2.5 py-1 bg-white/5 border border-white/10 rounded text-white text-xs focus:border-tech-blue focus:outline-none"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={img.alt || ''}
                                                            onChange={(e) =>
                                                                handleUpdateImage(imgIdx, { alt: e.target.value })
                                                            }
                                                            placeholder="Alt text (optional)"
                                                            className="w-full px-2.5 py-1 bg-white/5 border border-white/10 rounded text-white text-xs focus:border-tech-blue focus:outline-none"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="flex justify-end pt-2">
                                <button
                                    type="button"
                                    onClick={handleSave}
                                    disabled={!name.trim() || !description.trim()}
                                    className="px-6 py-2 text-white rounded hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium text-sm"
                                    style={{ backgroundColor: brandColor }}
                                >
                                    {editIndex !== null ? 'Update Feature' : 'Add Feature'}
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
