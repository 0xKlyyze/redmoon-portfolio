import { createHash, timingSafeEqual } from 'node:crypto';
import { headers } from 'next/headers';

/**
 * Admin access gate.
 *
 * Since every Firestore/Storage write now goes through the Admin SDK (which
 * bypasses security rules entirely), this module is the ONLY thing standing
 * between the public internet and the database. It fails closed.
 *
 * In particular it never trusts `x-forwarded-for` in production: that header is
 * supplied by the caller and an earlier version of this file read it first,
 * which made `x-forwarded-for: 127.0.0.1` a complete admin bypass against the
 * default `ADMIN_ALLOWED_IPS`.
 */

const isProduction = (): boolean => process.env.NODE_ENV === 'production';

/** Sentinel returned when no trustworthy client IP is available. Matches nothing. */
export const UNKNOWN_IP = 'unknown';

/**
 * Get the allowed admin IPs from environment variables.
 *
 * There is deliberately no production default: an unset ADMIN_ALLOWED_IPS means
 * "nobody is allowed in by IP", not "localhost is allowed in".
 */
export function getAllowedIPs(): string[] {
    const ipsString = process.env.ADMIN_ALLOWED_IPS ?? (isProduction() ? '' : '127.0.0.1,::1');
    return ipsString.split(',').map(ip => ip.trim()).filter(Boolean);
}

/**
 * Get the admin PIN from environment variables (the primary credential).
 */
export function getAdminPin(): string | null {
    return process.env.ADMIN_PIN || null;
}

/**
 * Extract the client IP from request headers.
 *
 * Headers are consulted in order of trustworthiness. The platform-set headers
 * are written by the edge and cannot be spoofed by the caller; `x-forwarded-for`
 * can be, so it is only consulted outside production.
 */
export async function getClientIP(): Promise<string> {
    const headersList = await headers();

    // Netlify sets the verified client IP here (this is our deployment target).
    const netlifyIP = headersList.get('x-nf-client-connection-ip');
    if (netlifyIP) {
        return netlifyIP.trim();
    }

    // Set by the proxy itself, not forwarded from the client.
    const realIP = headersList.get('x-real-ip');
    if (realIP) {
        return realIP.trim();
    }

    const vercelForwardedFor = headersList.get('x-vercel-forwarded-for');
    if (vercelForwardedFor) {
        return vercelForwardedFor.split(',')[0].trim();
    }

    // Caller-controlled. Useful for local development, never trusted in production.
    if (!isProduction()) {
        const forwardedFor = headersList.get('x-forwarded-for');
        if (forwardedFor) {
            return forwardedFor.split(',')[0].trim();
        }
        return '127.0.0.1';
    }

    return UNKNOWN_IP;
}

/**
 * Check if an IP address is allowed admin access.
 */
export function isAdminIP(ip: string): boolean {
    if (!ip || ip === UNKNOWN_IP) return false;

    const allowedIPs = getAllowedIPs();
    if (allowedIPs.length === 0) return false;

    // Normalize IPv6 localhost representations
    const normalize = (value: string) => (value === '::1' ? '127.0.0.1' : value);

    return allowedIPs.map(normalize).includes(normalize(ip));
}

/**
 * Check if a PIN matches the admin PIN.
 *
 * Compares SHA-256 digests so the comparison is constant-time and independent
 * of the candidate's length.
 */
export function isValidAdminPin(pin: string): boolean {
    const adminPin = getAdminPin();
    if (!adminPin || !pin) return false;

    const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest();
    return timingSafeEqual(digest(pin), digest(adminPin));
}

/**
 * Main function to check admin access.
 * Grants access via a matching PIN, or from an explicitly allow-listed IP.
 */
export async function checkAdminAccess(pin?: string): Promise<{
    isAdmin: boolean;
    method: 'ip' | 'pin' | 'none';
    clientIP: string;
}> {
    const clientIP = await getClientIP();

    // Fail closed when no admin credential is configured at all, rather than
    // falling through to a default allow-list.
    if (!getAdminPin() && getAllowedIPs().length === 0) {
        if (isProduction()) {
            console.error(
                '[admin] Neither ADMIN_PIN nor ADMIN_ALLOWED_IPS is configured. Admin access is disabled.'
            );
        }
        return { isAdmin: false, method: 'none', clientIP };
    }

    // The PIN is an explicit credential, so check it first.
    if (pin && isValidAdminPin(pin)) {
        return { isAdmin: true, method: 'pin', clientIP };
    }

    if (isAdminIP(clientIP)) {
        return { isAdmin: true, method: 'ip', clientIP };
    }

    return { isAdmin: false, method: 'none', clientIP };
}
