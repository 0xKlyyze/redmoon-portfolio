/**
 * Repair/sync script for the Firestore content this site renders.
 *
 * Idempotent and re-runnable. Defaults to a dry run: it prints a diff of what
 * would change and writes nothing unless --apply is passed.
 *
 *   npx tsx scripts/firestore/sync-content.ts            # dry run
 *   npx tsx scripts/firestore/sync-content.ts --apply    # write
 *
 * Sources of truth:
 *   - Yomimaru pricing: yomimaru-marketing/.agents/product-marketing.md, §13
 *     ("Pricing, factual"), consistent with yomimaru-web/src/config/subscriptionPlans.ts
 *   - Legal URLs: the /legal/[slug] routes, registered in lib/seo/pages.ts
 *   - Forge -> Tangence rename: the TANGENCE entity in lib/seo/entities.ts
 *   - Yomitabi asteroid: the YOMITABI entity in lib/seo/entities.ts, which
 *     mirrors yomimaru-web/yomitabi/pages/about.md
 *   - Studio description and keywords on settings/company: ORG.descriptionLong
 */

import { readFileSync } from 'node:fs';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb, isAdminConfigured } from '../../lib/firebase-admin';
import { LEGAL_SLUGS } from '../../lib/seo/pages';
import { ORG, TANGENCE, YOMITABI } from '../../lib/seo/entities';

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
    // Key order is not meaningful here (Firestore returns map keys sorted).
    const sorted = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
    const unchanged = show(sorted(current)) === show(sorted(COMPANY_LEGAL));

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

/**
 * The Tangence (formerly Forge) product document. Auto-generated id; `name`
 * is "Forge" before the rename and "Tangence" after it, so re-runs stay safe.
 */
const TANGENCE_DOC_ID = 'LkLe5HLJS6EnyMRD5FSE';

/** Orbit's document: its copy was pasted from Forge's and calls Orbit "Forge". */
const ORBIT_DOC_ID = 'pZUnggeLAwe1rXT9XpGP';

/** Tangence's own roadmap button goes to the official public roadmap, not a share link. */
const TANGENCE_ROADMAP_URL = TANGENCE.keyPages.find(p => p.name === 'Public roadmap')!.url;

/** forge.redmoon.red 301s path-for-path to tangence.app, so the host swap is the redirect target. */
const FORGE_ORIGIN = TANGENCE.formerUrl;

const rehost = (url: string) =>
    url.startsWith(FORGE_ORIGIN) ? TANGENCE.url + url.slice(FORGE_ORIGIN.length) : url;

/** Name substitution only: "Forge" and "Forge AI" become "<to>" and "<to> AI". */
const renameText = (text: string, to: string = TANGENCE.name) => text.replace(/\bForge\b/g, to);

/** Sentinel for "remove this field" in a plan; becomes FieldValue.delete() on write. */
const DELETE = Symbol('delete');

/** Dotted Firestore field path -> target value. */
type FieldPlan = Record<string, unknown>;

const getPath = (data: Record<string, unknown>, path: string): unknown =>
    path.split('.').reduce<unknown>(
        (node, key) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[key] : undefined),
        data
    );

type Feature = { name: string; description: string; [key: string]: unknown };

/** Every metadata.links value that still points at forge.redmoon.red, moved to tangence.app. */
function forgeLinksPlan(data: Record<string, unknown>): FieldPlan {
    const links = (getPath(data, 'metadata.links') ?? {}) as Record<string, unknown>;
    const plan: FieldPlan = {};
    for (const [key, value] of Object.entries(links)) {
        if (typeof value === 'string' && value.startsWith(FORGE_ORIGIN)) {
            plan[`metadata.links.${key}`] = rehost(value);
        }
    }
    return plan;
}

function tangenceDocPlan(data: Record<string, unknown>): FieldPlan {
    const plan: FieldPlan = {
        ...forgeLinksPlan(data),
        name: TANGENCE.name,
        tagline: TANGENCE.tagline,
        'metadata.description': TANGENCE.description,
        'metadata.links.liveUrl': TANGENCE.url,
        'metadata.links.forgeDashboardUrl': TANGENCE_ROADMAP_URL,
    };

    // The editor link only works signed in (owner, 2026-11-27: drop it).
    if (getPath(data, 'metadata.links.docsUrl') !== undefined) {
        plan['metadata.links.docsUrl'] = DELETE;
    }

    // Tangence has no support inbox and the HUD renders this field as mailto:.
    if (getPath(data, 'metadata.links.supportEmail') !== undefined) {
        plan['metadata.links.supportEmail'] = DELETE;
    }

    // Forge-era copy that is still accurate (mockups, Kanban, Eisenhower, AI
    // that edits docs and tasks): only the product name changes.
    return { ...plan, ...copyRenamePlan(data, TANGENCE.name) };
}

/** "Forge" -> `to` in the long description and feature cards. */
function copyRenamePlan(data: Record<string, unknown>, to: string): FieldPlan {
    const plan: FieldPlan = {};
    const longDescription = getPath(data, 'metadata.longDescription');
    if (typeof longDescription === 'string') {
        plan['metadata.longDescription'] = renameText(longDescription, to);
    }
    const features = getPath(data, 'metadata.features');
    if (Array.isArray(features)) {
        plan['metadata.features'] = (features as Feature[]).map(f => ({
            ...f,
            name: renameText(f.name, to),
            description: renameText(f.description, to),
        }));
    }
    return plan;
}

/** Orbit keeps its share-link roadmap (moved host) and gets its own name back in its copy. */
function orbitDocPlan(data: Record<string, unknown>): FieldPlan {
    return { ...forgeLinksPlan(data), ...copyRenamePlan(data, 'Orbit') };
}

function planFor(id: string, data: Record<string, unknown>): FieldPlan {
    if (id === TANGENCE_DOC_ID) return tangenceDocPlan(data);
    if (id === ORBIT_DOC_ID) return orbitDocPlan(data);
    return forgeLinksPlan(data);
}

function printFieldDiff(path: string, current: unknown, target: unknown) {
    if (Array.isArray(current) && Array.isArray(target)) {
        target.forEach((item, i) => {
            if (show(item) === show(current[i])) return;
            console.log('  %s[%d]', path, i);
            console.log('  - %s', show(current[i]));
            console.log('  + %s', show(item));
        });
        return;
    }
    console.log('  %s', path);
    console.log('  - %s', show(current));
    console.log('  + %s', target === DELETE ? '(field deleted)' : show(target));
}

async function syncTangenceRename() {
    const snaps = await adminDb().collection('projects').get();

    const tangence = snaps.docs.find(d => d.id === TANGENCE_DOC_ID);
    if (!tangence) {
        throw new Error(`projects/${TANGENCE_DOC_ID} does not exist. Has the document id changed?`);
    }
    for (const doc of snaps.docs) {
        const name = doc.data().name;
        if (doc.id !== TANGENCE_DOC_ID && (name === 'Forge' || name === TANGENCE.name)) {
            throw new Error(`projects/${doc.id} is also named "${name}". Refusing to write; check the document ids.`);
        }
    }
    const tangenceName = tangence.data().name;
    if (tangenceName !== 'Forge' && tangenceName !== TANGENCE.name) {
        throw new Error(`projects/${TANGENCE_DOC_ID} is "${tangenceName}", not Forge or Tangence. Refusing to write.`);
    }
    const orbit = snaps.docs.find(d => d.id === ORBIT_DOC_ID);
    if (!orbit || orbit.data().name !== 'Orbit') {
        throw new Error(`projects/${ORBIT_DOC_ID} is missing or not named "Orbit". Refusing to write.`);
    }

    for (const doc of snaps.docs) {
        const data = doc.data();
        const plan = planFor(doc.id, data);

        const changed = Object.entries(plan).filter(([path, target]) =>
            target === DELETE ? getPath(data, path) !== undefined : show(getPath(data, path)) !== show(target)
        );

        console.log('\n=== projects/%s (%s) Forge -> Tangence ===', doc.id, data.name);
        if (changed.length === 0) {
            console.log('already in sync, nothing to do');
            continue;
        }
        for (const [path, target] of changed) printFieldDiff(path, getPath(data, path), target);

        if (APPLY) {
            // update() with dotted paths: only the listed fields change, sibling
            // links, orbit params, screenshots and pricing are untouched.
            const update: Record<string, unknown> = { updatedAt: new Date().toISOString() };
            for (const [path, target] of changed) update[path] = target === DELETE ? FieldValue.delete() : target;
            await doc.ref.update(update);
            console.log('WROTE %s', changed.map(([path]) => path).join(', '));
        }
    }
}

/**
 * Read-only: lists every remaining "forge" value in the data the site reads
 * (field names such as forgeDashboardUrl are expected and ignored). After a
 * dry run this shows what the rename deliberately leaves for a human.
 */
async function reportForgeLeftovers() {
    const hits: string[] = [];
    const walk = (node: unknown, where: string) => {
        if (typeof node === 'string') {
            if (/forge/i.test(node)) hits.push(`${where}: ${node.length > 120 ? `${node.slice(0, 120)}...` : node}`);
        } else if (node && typeof node === 'object') {
            for (const [key, value] of Object.entries(node)) walk(value, `${where}.${key}`);
        }
    };

    for (const collection of ['projects', 'settings']) {
        const snaps = await adminDb().collection(collection).get();
        for (const doc of snaps.docs) {
            const data = doc.data();
            const plan = collection === 'projects'
                ? planFor(doc.id, data)
                : {};
            // Walk the post-sync state, not the current one.
            const projected = structuredClone(data);
            for (const [path, target] of Object.entries(plan)) {
                const keys = path.split('.');
                const parent = keys.slice(0, -1).reduce<Record<string, unknown>>(
                    (node, key) => (node[key] ??= {}) as Record<string, unknown>,
                    projected
                );
                if (target === DELETE) delete parent[keys.at(-1)!];
                else parent[keys.at(-1)!] = target;
            }
            walk(projected, `${collection}/${doc.id} (${data.name ?? data.companyName ?? '?'})`);
        }
    }

    console.log('\n=== "forge" left after the rename (not written by this script) ===');
    console.log(hits.length ? hits.join('\n') : 'none');
}

/** Logo shipped in public/logos, copied from yomimaru-web/public/brand/icon. */
const YOMITABI_LOGO = '/logos/yomitabi-icon.webp';

/**
 * The fields of the Yomitabi project document this script owns. Copy follows
 * YOMITABI in lib/seo/entities.ts, which mirrors yomitabi.com's about.md.
 * The HUD shows feature cards in this order. Icons are lucide names from
 * components/Admin/IconPicker.tsx.
 */
const YOMITABI_FIELDS: FieldPlan = {
    name: YOMITABI.name,
    tagline: YOMITABI.tagline,
    status: 'Live',
    'visualAsset.color': '#D99A66',
    'visualAsset.logo': YOMITABI_LOGO,
    'metadata.pricingModel': 'Free',
    'metadata.techStack': ['TypeScript', 'React', 'MapLibre GL', 'OpenStreetMap', 'Cloudflare Pages'],
    'metadata.description': YOMITABI.description,
    'metadata.links.liveUrl': YOMITABI.url,
    'metadata.links.liveLabel': `Read ${YOMITABI.name}`,
    'metadata.links.supportEmail': YOMITABI.email,
    'metadata.features': [
        { name: 'Real visits only', icon: 'MapPin', description: "Every trip is one visit, dated to the month. Places we haven't been to don't get written up." },
        { name: 'Our own photos', icon: 'Image', description: 'The photos are ours unless a caption credits someone else, and faces are blurred.' },
        { name: 'Dated, sourced facts', icon: 'Calendar', description: 'Fares, hours and travel times say when they were checked and link the page they came from.' },
        { name: 'The Japanese you will read', icon: 'Type', description: 'Station names, onsen signs and menus as they are written, with furigana. On the English pages, tap a word for its meaning.' },
        { name: 'Month-by-month weather', icon: 'Thermometer', description: "Climate normals from the Japan Meteorological Agency's 1991–2020 records, for every month." },
        { name: 'Is it worth it?', icon: 'Star', description: 'A score on clear criteria, ending with who should go and who should skip it.' },
        { name: 'Its own maps', icon: 'Map', description: "Drawn in Yomitabi's style from OpenStreetMap data, with plain links to Google Maps for directions." },
        { name: 'Save words to Yomimaru', icon: 'Bookmark', description: "Add a trip's words to a study list in Yomimaru before you go." },
    ],
};

/** Expands dotted paths into the nested object a new document needs. */
function nestFields(plan: FieldPlan): Record<string, unknown> {
    const out: Record<string, unknown> = {};
    for (const [path, value] of Object.entries(plan)) {
        const keys = path.split('.');
        const parent = keys.slice(0, -1).reduce<Record<string, unknown>>(
            (node, key) => (node[key] ??= {}) as Record<string, unknown>,
            out
        );
        parent[keys.at(-1)!] = value;
    }
    return out;
}

/**
 * Creates the Yomitabi asteroid, or brings its content fields back in line.
 * Found by name, because the document id is generated on create. On create it
 * takes the next orbit out from the existing ones; on update its orbit, size
 * and geometry are left as they are, so a hand-tuned scene stays put.
 */
async function syncYomitabiDoc() {
    const snaps = await adminDb().collection('projects').get();
    const matches = snaps.docs.filter(d => d.data().name === YOMITABI.name);
    if (matches.length > 1) {
        throw new Error(`${matches.length} projects are named "${YOMITABI.name}": ${matches.map(d => d.id).join(', ')}. Refusing to write.`);
    }

    if (matches.length === 0) {
        const orbits = snaps.docs.map(d => d.data() as { name?: string; orbitDistance?: number; orbitSpeed?: number });
        const distances = orbits.map(o => o.orbitDistance).filter((n): n is number => typeof n === 'number');
        const speeds = orbits.map(o => o.orbitSpeed).filter((n): n is number => typeof n === 'number');
        const orbitDistance = (distances.length ? Math.max(...distances) : 6) + 2;
        // Outer orbits turn slower; keep it moving.
        const orbitSpeed = Math.max(0.05, Number(((speeds.length ? Math.min(...speeds) : 0.23) - 0.03).toFixed(2)));
        const now = new Date().toISOString();
        const fields = nestFields(YOMITABI_FIELDS);
        const doc = {
            ...fields,
            visualAsset: { geometry: 'dodecahedron', size: 0.9, ...(fields.visualAsset as Record<string, unknown>) },
            orbitDistance,
            orbitSpeed,
            createdAt: now,
            updatedAt: now,
        };

        console.log('\n=== projects/(new) (%s) create ===', YOMITABI.name);
        console.log('existing orbits: %s', orbits.map(o => `${o.name ?? '?'} ${o.orbitDistance}/${o.orbitSpeed}`).join(', '));
        console.log('+ %s', show(doc));
        if (APPLY) {
            const ref = await adminDb().collection('projects').add(doc);
            console.log('WROTE projects/%s', ref.id);
        }
        return;
    }

    const [existing] = matches;
    const data = existing.data();
    const changed = Object.entries(YOMITABI_FIELDS).filter(([path, target]) => show(getPath(data, path)) !== show(target));

    console.log('\n=== projects/%s (%s) ===', existing.id, YOMITABI.name);
    if (changed.length === 0) {
        console.log('already in sync, nothing to do');
        return;
    }
    for (const [path, target] of changed) printFieldDiff(path, getPath(data, path), target);

    if (APPLY) {
        const update: Record<string, unknown> = { updatedAt: new Date().toISOString() };
        for (const [path, target] of changed) update[path] = target;
        await existing.ref.update(update);
        console.log('WROTE %s', changed.map(([path]) => path).join(', '));
    }
}

/**
 * The studio description on settings/company (the About card on the admin
 * Overview tab) and its keywords, kept in line with ORG.descriptionLong. Other
 * keywords already on the document are kept.
 */
const STUDIO_KEYWORDS = ['yomimaru', 'yomitabi', 'tangence'];

async function syncCompanySeo() {
    const ref = adminDb().collection('settings').doc('company');
    const snap = await ref.get();
    if (!snap.exists) {
        throw new Error('settings/company does not exist. Save once from the admin panel first.');
    }

    const seo = (snap.data()?.seo ?? {}) as { description?: string; keywords?: string[] };
    const keywords = [...(seo.keywords ?? [])];
    for (const k of STUDIO_KEYWORDS) if (!keywords.includes(k)) keywords.push(k);

    const plan: FieldPlan = {};
    if (seo.description !== ORG.descriptionLong) plan['seo.description'] = ORG.descriptionLong;
    if (show(keywords) !== show(seo.keywords ?? [])) plan['seo.keywords'] = keywords;

    console.log('\n=== settings/company .seo ===');
    if (Object.keys(plan).length === 0) {
        console.log('already in sync, nothing to do');
        return;
    }
    for (const [path, target] of Object.entries(plan)) printFieldDiff(path, getPath(snap.data() ?? {}, path), target);

    if (APPLY) {
        await ref.update({ ...plan, updatedAt: new Date().toISOString() });
        console.log('WROTE %s', Object.keys(plan).join(', '));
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
    await syncTangenceRename();
    await syncYomitabiDoc();
    await syncCompanySeo();
    await reportForgeLeftovers();

    if (!APPLY) {
        console.log('\nDry run complete. Nothing was written. Re-run with --apply to commit.');
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
