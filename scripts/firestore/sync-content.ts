/**
 * Repair/sync script for the Firestore content this site renders.
 *
 * Idempotent and re-runnable. Defaults to a dry run: it prints a diff of what
 * would change and writes nothing unless --apply is passed.
 *
 *   npx tsx scripts/firestore/sync-content.ts            # dry run
 *   npx tsx scripts/firestore/sync-content.ts --apply    # write
 *
 * Sources of truth, both outside this repo:
 *   - Yomimaru pricing: yomimaru-marketing/.agents/product-marketing.md, §13
 *     ("Pricing, factual"), consistent with yomimaru-web/src/config/subscriptionPlans.ts
 *   - Legal URLs: the /legal/[slug] routes, registered in lib/seo/pages.ts
 */

import { readFileSync } from 'node:fs';
import { adminDb, isAdminConfigured } from '../../lib/firebase-admin';
import { LEGAL_SLUGS } from '../../lib/seo/pages';

/**
 * Minimal .env.local loader. Next.js does this for the app, but a bare tsx
 * process gets nothing, and this is not worth a dotenv dependency.
 */
function loadEnvLocal() {
    let raw: string;
    try {
        raw = readFileSync('.env.local', 'utf8');
    } catch {
        return; // fall back to whatever is already in the environment
    }
    for (const line of raw.split('\n')) {
        const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
        if (!match) continue;
        const [, key, rawValue] = match;
        if (process.env[key] !== undefined) continue;
        let value = rawValue.trim();
        if (
            (value.startsWith('"') && value.endsWith('"') && value.length > 1) ||
            (value.startsWith("'") && value.endsWith("'") && value.length > 1)
        ) {
            value = value.slice(1, -1);
        }
        process.env[key] = value;
    }
}

// Safe despite ESM import hoisting: lib/firebase-admin reads the environment
// lazily, inside its functions, not at module scope.
loadEnvLocal();

const APPLY = process.argv.includes('--apply');

/** The Yomimaru product document. Auto-generated id; `name` is "Yomimaru". */
const YOMIMARU_DOC_ID = 'riCvJ51Gs7ktgOIwFAZt';

type PricingPlan = {
    name: string;
    price: number;
    billingCycle: 'monthly' | 'yearly' | 'one-time' | 'free';
    currency: string;
    description: string;
    features: string[];
    highlighted?: boolean;
};

/**
 * HUD.tsx renders only features.slice(0, 3) on each card, so the first three
 * entries per tier are the ones that actually appear. Most differentiating first.
 */
const YOMIMARU_PRICING_PLANS: PricingPlan[] = [
    {
        name: 'Ronin',
        price: 0,
        billingCycle: 'free',
        currency: 'USD',
        description: 'The full reader, free forever, no card needed',
        features: [
            'Full Library : Every public domain title and the daily news, unlocked',
            'Guided Path : Your next read and review chosen for you, at your level',
            'AI Credits : 5/month, plus 100 one-time when you verify your email',
            'Ecosystem Sync : WaniKani and MaruMori progress, free on every plan',
            'Kana On-Ramp : Start from zero, no prior Japanese needed',
            'Custom Imports : 10 lifetime standard imports',
        ],
        highlighted: false,
    },
    {
        name: 'Samurai',
        price: 9.99,
        billingCycle: 'monthly',
        currency: 'USD',
        description: 'Serious tools for serious learners. $7.99/mo billed annually, around 24% off',
        features: [
            'AI Credits : 500/month for AI features',
            'Unlimited Imports : Import as many texts as you want',
            'Spaced Repetition Review : Daily deck, 9 mastery stages, both recall directions',
            'Custom Lists : Organize vocabulary and grammar your way',
            'AI Reading Tooltips : AI explanations while reading',
            'AI Chat : Talk to Tomo-Sensei about what you are reading',
            'AI Novel Generation : Generate custom stories at your level',
        ],
        highlighted: false,
    },
    {
        name: 'Shogun',
        price: 19.99,
        billingCycle: 'monthly',
        currency: 'USD',
        description: 'The ultimate Japanese mastery toolkit. $15.99/mo billed annually, around 48% off',
        features: [
            'AI Credits : 2,000/month, power through your studies',
            'AI Chat : Unlimited conversations with Tomo-Sensei',
            'AI Novel Generation : Generate custom stories tailored to your level',
            'Unlimited Imports : Import any text with full AI analysis',
            'Spaced Repetition Review : Unlimited daily reviews across every list you own',
            'AI Reading Tooltips : Generous AI explanations while reading',
            'Custom Lists : Organize vocabulary and grammar your way',
            'Free Trial : 14 days, card required, charges nothing for two weeks',
        ],
        highlighted: true,
    },
];

const SITE_ORIGIN = 'https://redmoon.red';

/** Keyed to match CompanyInfo['legal'] in types/index.ts. */
const LEGAL_KEY_BY_SLUG: Record<(typeof LEGAL_SLUGS)[number], string> = {
    'privacy-policy': 'privacyPolicy',
    'terms-of-service': 'termsOfService',
    'cookie-policy': 'cookiePolicy',
    'refund-policy': 'refundPolicy',
};

const COMPANY_LEGAL = Object.fromEntries(
    LEGAL_SLUGS.map(slug => [LEGAL_KEY_BY_SLUG[slug], `${SITE_ORIGIN}/legal/${slug}`])
);

const show = (value: unknown) => JSON.stringify(value, null, 2);

async function syncYomimaruPricing() {
    const ref = adminDb().collection('projects').doc(YOMIMARU_DOC_ID);
    const snap = await ref.get();

    if (!snap.exists) {
        throw new Error(`projects/${YOMIMARU_DOC_ID} does not exist. Has the document id changed?`);
    }

    const data = snap.data() ?? {};
    if (data.name !== 'Yomimaru') {
        throw new Error(`projects/${YOMIMARU_DOC_ID} is "${data.name}", not Yomimaru. Refusing to write.`);
    }

    const current: PricingPlan[] = data.pricingPlans ?? [];
    const unchanged = show(current) === show(YOMIMARU_PRICING_PLANS);

    console.log('\n=== projects/%s (Yomimaru) .pricingPlans ===', YOMIMARU_DOC_ID);
    if (unchanged) {
        console.log('already in sync, nothing to do');
        return;
    }

    console.log('- current: %s', current.map(p => `${p.name} $${p.price}`).join(', ') || '(none)');
    console.log('+ target:  %s', YOMIMARU_PRICING_PLANS.map(p => `${p.name} $${p.price}`).join(', '));
    console.log(show(YOMIMARU_PRICING_PLANS));

    if (APPLY) {
        // Merge: only the pricingPlans field is replaced, the rest of the
        // product document (branding, screenshots, orbit params) is untouched.
        await ref.set({ pricingPlans: YOMIMARU_PRICING_PLANS, updatedAt: new Date().toISOString() }, { merge: true });
        console.log('WROTE pricingPlans');
    }
}

async function syncCompanyLegal() {
    const ref = adminDb().collection('settings').doc('company');
    const snap = await ref.get();

    if (!snap.exists) {
        throw new Error('settings/company does not exist. Save once from the admin panel first.');
    }

    const current = snap.data()?.legal ?? {};
    const unchanged = show(current) === show(COMPANY_LEGAL);

    console.log('\n=== settings/company .legal ===');
    if (unchanged) {
        console.log('already in sync, nothing to do');
        return;
    }

    console.log('- current: %s', show(current));
    console.log('+ target:  %s', show(COMPANY_LEGAL));

    if (APPLY) {
        // Merge, not set: the admin panel's PUT is a full overwrite and every
        // other field on this document is good.
        await ref.set({ legal: COMPANY_LEGAL, updatedAt: new Date().toISOString() }, { merge: true });
        console.log('WROTE legal');
    }
}

async function main() {
    if (!isAdminConfigured()) {
        console.error(
            'Firebase Admin credentials missing. Need FIREBASE_PROJECT_ID, ' +
            'FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY in .env.local.'
        );
        process.exit(1);
    }

    console.log(APPLY ? 'MODE: apply (writing)' : 'MODE: dry run (pass --apply to write)');

    await syncYomimaruPricing();
    await syncCompanyLegal();

    if (!APPLY) {
        console.log('\nDry run complete. Nothing was written. Re-run with --apply to commit.');
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
