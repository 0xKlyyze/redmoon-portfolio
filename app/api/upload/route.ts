import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { checkAdminAccess } from '@/lib/admin';
import {
    adminBucket,
    downloadUrlFor,
    isAdminConfigured,
    ADMIN_NOT_CONFIGURED_MESSAGE,
} from '@/lib/firebase-admin';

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
        const folder = formData.get('folder') as string || 'uploads';

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        // Create buffer
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Upload to Firebase
        // Sanitize filename to remove special characters but keep extension
        const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '');
        const path = `${folder}/${Date.now()}-${originalName}`;

        // The Admin SDK has no getDownloadURL(). Setting the download token
        // ourselves keeps the public URL byte-identical in shape to the ones the
        // client SDK used to mint, so previously stored URLs stay valid.
        const token = randomUUID();

        await adminBucket().file(path).save(buffer, {
            contentType: file.type,
            metadata: {
                contentType: file.type,
                metadata: { firebaseStorageDownloadTokens: token },
            },
        });

        return NextResponse.json({ url: downloadUrlFor(path, token) });

    } catch (error) {
        console.error('Upload error:', error);
        return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
    }
}
