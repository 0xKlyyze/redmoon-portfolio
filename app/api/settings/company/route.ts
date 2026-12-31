
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { loadCompanyInfo } from '@/lib/company';
import { adminDb, isAdminConfigured, ADMIN_NOT_CONFIGURED_MESSAGE } from '@/lib/firebase-admin';
import { checkAdminAccess } from '@/lib/admin';

/**
 * GET /api/settings/company
 * Fetch live company information (used by the Admin editor; public visitors on `/`
 * receive company info pre-rendered via ISR, invalidated by PUT below).
 */
export async function GET() {
    const result = await loadCompanyInfo();
    return NextResponse.json(result, {
        headers: { 'Cache-Control': 'no-store' },
    });
}

/**
 * PUT /api/settings/company
 * Update company information - admin only
 */
export async function PUT(request: NextRequest) {
    try {
        // Check admin access
        const pin = request.headers.get('x-admin-pin') || undefined;
        const { isAdmin, clientIP } = await checkAdminAccess(pin);

        if (!isAdmin) {
            return NextResponse.json(
                { error: 'Unauthorized', clientIP },
                { status: 403 }
            );
        }

        if (!isAdminConfigured()) {
            return NextResponse.json(
                { error: ADMIN_NOT_CONFIGURED_MESSAGE },
                { status: 503 }
            );
        }

        const body = await request.json();

        // Validate basic requirements
        if (!body.companyName) {
            return NextResponse.json(
                { error: 'Company Name is required' },
                { status: 400 }
            );
        }

        // Admin SDK write: bypasses security rules, which deny all client writes.
        await adminDb().collection('settings').doc('company').set({
            ...body,
            updatedAt: new Date().toISOString()
        });
        revalidatePath('/');

        return NextResponse.json({
            success: true,
            message: 'Company settings updated successfully'
        });
    } catch (error) {
        console.error('Error updating company info:', error);
        return NextResponse.json(
            { error: 'Failed to update company info' },
            { status: 500 }
        );
    }
}
