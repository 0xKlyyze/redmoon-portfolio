import { getApps, getApp, initializeApp, cert, type App } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';

/**
 * Firebase Admin SDK.
 *
 * All privileged writes go through here. The Admin SDK authenticates with a
 * service account and bypasses Firestore/Storage security rules, which is what
 * lets those rules deny client writes outright (see firestore.rules).
 *
 * Reads stay on the client SDK in lib/firebase.ts — `projects` and `settings`
 * are public marketing data and the rules keep them world-readable.
 */

const ADMIN_APP_NAME = 'redmoon-admin';

const getPrivateKey = (): string | undefined => {
    const key = process.env.FIREBASE_PRIVATE_KEY;
    if (!key) return undefined;

    return key
        // Some hosts hand the value back still wrapped in quotes.
        .replace(/^["']|["']$/g, '')
        // Netlify (and .env files) store the PEM with escaped newlines.
        .replace(/\\n/g, '\n')
        // A stray trailing backslash survives some copy-paste routes and makes
        // OpenSSL reject the whole key with an opaque DECODER error.
        .replace(/\\+$/, '')
        .trim() + '\n';
};

const getBucketName = (): string | undefined =>
    process.env.FIREBASE_STORAGE_BUCKET || process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;

/**
 * Whether service-account credentials are present. Lets local development
 * without credentials degrade to a clear error instead of crashing at import.
 */
export const isAdminConfigured = (): boolean =>
    Boolean(
        process.env.FIREBASE_PROJECT_ID &&
        process.env.FIREBASE_CLIENT_EMAIL &&
        getPrivateKey()
    );

const getAdminApp = (): App => {
    if (!isAdminConfigured()) {
        throw new Error(
            'Firebase Admin SDK is not configured. Set FIREBASE_PROJECT_ID, ' +
            'FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.'
        );
    }

    const existing = getApps().find(app => app.name === ADMIN_APP_NAME);
    if (existing) return existing;

    return initializeApp(
        {
            credential: cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                privateKey: getPrivateKey(),
            }),
            storageBucket: getBucketName(),
        },
        ADMIN_APP_NAME
    );
};

/** Firestore handle with full administrative access. */
export const adminDb = (): Firestore => getFirestore(getAdminApp());

/** Default Storage bucket handle with full administrative access. */
export const adminBucket = () => getStorage(getAdminApp()).bucket(getBucketName());

/**
 * Public download URL in the same tokened form the client SDK's
 * getDownloadURL() produces, so URLs written before and after the Admin SDK
 * migration are indistinguishable.
 */
export const downloadUrlFor = (path: string, token: string): string => {
    const bucket = getBucketName();
    return (
        `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/` +
        `${encodeURIComponent(path)}?alt=media&token=${token}`
    );
};

/** Used by API routes to return a clean 503 rather than a stack trace. */
export const ADMIN_NOT_CONFIGURED_MESSAGE =
    'Server is not configured for writes (missing Firebase Admin credentials).';
