import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { checkAdminAccess } from '@/lib/admin';
import {
    adminBucket,
    downloadUrlFor,
    isAdminConfigured,
    ADMIN_NOT_CONFIGURED_MESSAGE,
} from '@/lib/firebase-admin';

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB server-side cap (note: Netlify sync functions enforce ~6 MB)

const EXTENSION_MIME_MAP: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.avif': 'image/avif',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.mp4': 'video/mp4',
    '.m4v': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
    '.ogg': 'video/ogg',
};

const ALLOWED_MIME_TYPES = new Set(Object.values(EXTENSION_MIME_MAP));

function sanitizeFolder(raw: string | null): string {
    const cleaned = (raw || 'uploads')
        .replace(/[^a-zA-Z0-9/_-]/g, '')
        .replace(/\.{2,}/g, '')
        .replace(/\/+/g, '/')
        .replace(/^\/+|\/+$/g, '');
    return cleaned || 'uploads';
}

function resolveContentType(file: File): string | null {
    const declared = file.type?.split(';')[0]?.trim().toLowerCase();
    if (declared && ALLOWED_MIME_TYPES.has(declared)) {
        return declared;
    }
    const extMatch = file.name.toLowerCase().match(/\.[a-z0-9]+$/);
    if (extMatch && EXTENSION_MIME_MAP[extMatch[0]]) {
        return EXTENSION_MIME_MAP[extMatch[0]];
    }
    return null;
}

function sanitizeFilename(rawName: string, contentType: string): string {
    const extMatch = rawName.toLowerCase().match(/\.[a-z0-9]+$/);
    const inferredExt =
        extMatch?.[0] ??
        Object.entries(EXTENSION_MIME_MAP).find(([, mime]) => mime === contentType)?.[0] ??
        '';
    const basePart = rawName
        .slice(0, extMatch ? rawName.length - extMatch[0].length : rawName.length)
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 64);

    return `${basePart || 'media'}${inferredExt}`;
}

export async function POST(request: NextRequest) {
    try {
        // Authenticate
        const pin = request.headers.get('x-admin-pin') || undefined;
        const { isAdmin } = await checkAdminAccess(pin);

        if (!isAdmin) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        if (!isAdminConfigured()) {
            return NextResponse.json(
                { error: ADMIN_NOT_CONFIGURED_MESSAGE },
                { status: 503 }
            );
        }

        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        const folder = sanitizeFolder(formData.get('folder') as string | null);

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        if (file.size === 0) {
            return NextResponse.json({ error: 'Uploaded file is empty' }, { status: 400 });
        }

        if (file.size > MAX_UPLOAD_BYTES) {
            return NextResponse.json(
                { error: 'File exceeds the 25 MB upload limit. Compress the media or paste an external URL.' },
                { status: 413 }
            );
        }

        const contentType = resolveContentType(file);
        if (!contentType) {
            return NextResponse.json(
                { error: 'Unsupported file type. Upload PNG, JPG, WebP, AVIF, GIF, SVG, MP4, WebM, or MOV.' },
                { status: 400 }
            );
        }

        // Create buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Upload to Firebase Storage with a deterministic safe filename
        const safeName = sanitizeFilename(file.name, contentType);
        const path = `${folder}/${Date.now()}-${safeName}`;

        // The Admin SDK has no getDownloadURL(). Setting the download token
        // ourselves keeps the public URL byte-identical in shape to the ones the
        // client SDK used to mint, so previously stored URLs stay valid.
        const token = randomUUID();

        await adminBucket().file(path).save(buffer, {
            contentType,
            metadata: {
                contentType,
                cacheControl: 'public, max-age=31536000, immutable',
                metadata: { firebaseStorageDownloadTokens: token },
            },
        });

        return NextResponse.json({
            url: downloadUrlFor(path, token),
            contentType,
            size: buffer.length,
        });

    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}
