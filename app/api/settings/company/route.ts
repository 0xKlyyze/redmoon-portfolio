
import { NextRequest, NextResponse } from 'next/server';
import { doc, getDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '@/lib/firebase';
import { adminDb, isAdminConfigured, ADMIN_NOT_CONFIGURED_MESSAGE } from '@/lib/firebase-admin';
import { checkAdminAccess } from '@/lib/admin';
import { CompanyInfo } from '@/types';

// Default company info as fallback
const DEFAULT_COMPANY_INFO: CompanyInfo = {
    companyName: "Redmoon",
    tagline: "Designing software for people and agents",
    foundedYear: 2025,
    contact: {
        email: "contact@redmoon.red",
        supportEmail: "support@redmoon.red",
        phone: "+817085382026"
    },
    address: {
        street: "Ruunaoja tn 3",
        city: "Tallinn",
        state: "Harju maakond",
        postalCode: "11415",
        country: "Estonia"
    },
    social: {
        twitter: "https://x.com/redmoonsystems",
        linkedin: "https://www.linkedin.com/in/maxime-pitaval-1a298a390",
        github: "https://github.com/0xKlyyze"
    },
    legal: {
        privacyPolicy: "https://redmoon.red/legal/privacy-policy",
        termsOfService: "https://redmoon.red/legal/terms-of-service",
        cookiePolicy: "https://redmoon.red/legal/cookie-policy",
        refundPolicy: "https://redmoon.red/legal/refund-policy"
    },
    seo: {
        title: "Redmoon | Design-led software studio",
        description: "Redmoon is an independent software studio with a design habit and a bet. The bet: software is about to be driven as much by agents as by people, so we design products where the AI works inside the interface instead of answering questions beside it. Yomimaru, our Japanese reading app, puts the tutor inside the sentence you are reading rather than in a panel next to it. Tangence, our task manager for solo founders, lets AI sort every bug and idea you capture before your coding agent picks it up. Yomitabi, our travel journal of Japan, takes Yomimaru's Japanese layer on the road.",
        keywords: ["redmoon", "software studio", "design-led software", "ai agent software", "yomimaru", "yomitabi", "tangence", "independent software studio"]
    },
    branding: {
        logo: "/redmoon-logo.png",
        primaryColor: "#de1f31",
        secondaryColor: "#171b25"
    }
};

/**
 * GET /api/settings/company
 * Fetch company information
 */
export async function GET() {
    try {
        // If Firebase is not configured, return default data
        if (!isFirebaseConfigured()) {
            return NextResponse.json({
                company: DEFAULT_COMPANY_INFO,
                source: 'static'
            });
        }

        const docRef = doc(db, 'settings', 'company');
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return NextResponse.json({
                company: docSnap.data() as CompanyInfo,
                source: 'firestore'
            });
        } else {
            // Return default if no data in Firestore yet
            return NextResponse.json({
                company: DEFAULT_COMPANY_INFO,
                source: 'static_fallback'
            });
        }
    } catch (error) {
        console.error('Error fetching company info:', error);
        // Fallback on error
        return NextResponse.json({
            company: DEFAULT_COMPANY_INFO,
            source: 'static_error',
            error: 'Failed to fetch from Firestore'
        });
    }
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
