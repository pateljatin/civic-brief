import { createHmac } from 'node:crypto';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const TEST_SERVICE_KEY = 'test-service-role-key';

function expectedIpKey(ip: string, secret = TEST_SERVICE_KEY): string {
  const derived = createHmac('sha256', secret).update('civic-brief:rate-limit-ip:v1').digest();
  return `ip:${createHmac('sha256', derived).update(ip).digest('hex')}`;
}

// Mock Supabase before importing the module under test.
vi.mock('@/lib/supabase', () => ({
  getServerClient: vi.fn(),
}));

describe('rate-limit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.resetModules();
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', TEST_SERVICE_KEY);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // ── checkRateLimit ──────────────────────────────────────────────────────────

  describe('checkRateLimit', () => {
    it('allows first request and creates a new window', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const mockUpsert = vi.fn().mockResolvedValue({ error: null });
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
        upsert: mockUpsert,
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { checkRateLimit } = await import('@/lib/rate-limit');
      const result = await checkRateLimit('ip:1.2.3.4', { maxRequests: 10, windowMs: 60_000 });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(9);
      expect(mockUpsert).toHaveBeenCalledOnce();
    });

    it('allows requests under the limit and increments count', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const futureWindow = new Date(Date.now() + 60_000).toISOString();
      const mockUpdate = vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      });
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { count: 5, window_start: futureWindow, window_ms: 60_000 },
              error: null,
            }),
          }),
        }),
        update: mockUpdate,
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { checkRateLimit } = await import('@/lib/rate-limit');
      const result = await checkRateLimit('ip:1.2.3.4', { maxRequests: 10, windowMs: 60_000 });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4); // 10 - 5 - 1
    });

    it('blocks requests at the limit', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const futureWindow = new Date(Date.now() + 60_000).toISOString();
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { count: 10, window_start: futureWindow, window_ms: 60_000 },
              error: null,
            }),
          }),
        }),
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { checkRateLimit } = await import('@/lib/rate-limit');
      const result = await checkRateLimit('ip:1.2.3.4', { maxRequests: 10, windowMs: 60_000 });

      expect(result.allowed).toBe(false);
      expect(result.remaining).toBe(0);
    });

    it('resets the window when the current window has expired', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      // Window started 2 minutes ago with a 1-minute duration — it's expired.
      const expiredWindow = new Date(Date.now() - 120_000).toISOString();
      const mockUpdate = vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ error: null }),
      });
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { count: 10, window_start: expiredWindow, window_ms: 60_000 },
              error: null,
            }),
          }),
        }),
        update: mockUpdate,
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { checkRateLimit } = await import('@/lib/rate-limit');
      const result = await checkRateLimit('ip:1.2.3.4', { maxRequests: 10, windowMs: 60_000 });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(9); // Fresh window, count reset to 1
      // The update should reset window_start and count
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ count: 1, window_ms: 60_000 })
      );
    });

    it('fails open when Supabase is not configured', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      (getServerClient as ReturnType<typeof vi.fn>).mockImplementation(() => {
        throw new Error('Supabase credentials not set');
      });

      const { checkRateLimit } = await import('@/lib/rate-limit');
      const result = await checkRateLimit('ip:1.2.3.4', { maxRequests: 10, windowMs: 60_000 });

      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(10);
    });

    it('fails open when DB returns an error', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'connection refused' },
            }),
          }),
        }),
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { checkRateLimit } = await import('@/lib/rate-limit');
      const result = await checkRateLimit('ip:1.2.3.4', { maxRequests: 10, windowMs: 60_000 });

      expect(result.allowed).toBe(true);
    });

    it('uses default config when none is provided', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const mockUpsert = vi.fn().mockResolvedValue({ error: null });
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
        upsert: mockUpsert,
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { checkRateLimit } = await import('@/lib/rate-limit');
      const result = await checkRateLimit('ip:1.2.3.4');

      // Default is 10 requests; first call leaves 9 remaining.
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(9);
    });
  });

  // ── rateLimitByIp ───────────────────────────────────────────────────────────

  describe('rateLimitByIp', () => {
    it('returns null when the request is allowed', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const mockUpsert = vi.fn().mockResolvedValue({ error: null });
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
        upsert: mockUpsert,
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { rateLimitByIp } = await import('@/lib/rate-limit');
      const mockRequest = {
        headers: { get: (name: string) => (name === 'x-forwarded-for' ? '1.2.3.4' : null) },
      };
      const result = await rateLimitByIp(mockRequest);

      expect(result).toBeNull();
    });

    it('returns 429 NextResponse when limit is exceeded', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const futureWindow = new Date(Date.now() + 30_000).toISOString();
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { count: 10, window_start: futureWindow, window_ms: 60_000 },
              error: null,
            }),
          }),
        }),
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { rateLimitByIp } = await import('@/lib/rate-limit');
      const mockRequest = {
        headers: { get: (name: string) => (name === 'x-forwarded-for' ? '5.6.7.8' : null) },
      };
      const result = await rateLimitByIp(mockRequest);

      expect(result).not.toBeNull();
      expect(result!.status).toBe(429);
    });

    it('extracts IP from x-real-ip when x-forwarded-for is absent', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const mockUpsert = vi.fn().mockResolvedValue({ error: null });
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
        upsert: mockUpsert,
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { rateLimitByIp } = await import('@/lib/rate-limit');
      const mockRequest = {
        headers: {
          get: (name: string) => {
            if (name === 'x-real-ip') return '9.10.11.12';
            return null;
          },
        },
      };
      await rateLimitByIp(mockRequest);

      // The upsert key should be derived from the real-ip value
      expect(mockUpsert).toHaveBeenCalledWith(
        expect.objectContaining({ key: expectedIpKey('9.10.11.12') })
      );
    });

    async function storedKeyFor(headers: Record<string, string>): Promise<string> {
      const { getServerClient } = await import('@/lib/supabase');
      const mockEq = vi.fn().mockReturnValue({
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
      });
      const mockUpsert = vi.fn().mockResolvedValue({ error: null });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({
        from: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({ eq: mockEq }),
          upsert: mockUpsert,
        }),
      });

      const { rateLimitByIp } = await import('@/lib/rate-limit');
      await rateLimitByIp({ headers: { get: (name: string) => headers[name] ?? null } });

      const key = mockUpsert.mock.calls[0][0].key as string;
      expect(mockEq).toHaveBeenCalledWith('key', key);
      return key;
    }

    it('stores a keyed hash of the IP, never the raw address', async () => {
      const key = await storedKeyFor({ 'x-forwarded-for': '203.0.113.7, 10.0.0.1' });

      expect(key).toBe(expectedIpKey('203.0.113.7'));
      expect(key).toMatch(/^ip:[0-9a-f]{64}$/);
      expect(key).not.toContain('203.0.113.7');
    });

    it('never stores a raw IPv6 address', async () => {
      const key = await storedKeyFor({ 'x-real-ip': '2001:db8::1' });

      expect(key).toBe(expectedIpKey('2001:db8::1'));
      expect(key).not.toContain('2001:db8');
    });

    it('gives different keys for different IPs', async () => {
      const first = await storedKeyFor({ 'x-real-ip': '198.51.100.1' });
      const second = await storedKeyFor({ 'x-real-ip': '198.51.100.2' });

      expect(first).not.toBe(second);
    });

    it('gives a different key when the server secret differs', async () => {
      vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'another-secret');
      const key = await storedKeyFor({ 'x-real-ip': '198.51.100.1' });

      expect(key).toBe(expectedIpKey('198.51.100.1', 'another-secret'));
      expect(key).not.toBe(expectedIpKey('198.51.100.1'));
    });

    it('fails open without touching the database when the secret is missing', async () => {
      vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', '');
      const { getServerClient } = await import('@/lib/supabase');

      const { rateLimitByIp } = await import('@/lib/rate-limit');
      const result = await rateLimitByIp({ headers: { get: () => '198.51.100.1' } });

      expect(result).toBeNull();
      expect(getServerClient).not.toHaveBeenCalled();
    });
  });

  // ── rateLimitByUserId ───────────────────────────────────────────────────────

  describe('rateLimitByUserId', () => {
    it('returns null when the user is under the limit', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const mockUpsert = vi.fn().mockResolvedValue({ error: null });
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
        upsert: mockUpsert,
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { rateLimitByUserId } = await import('@/lib/rate-limit');
      const result = await rateLimitByUserId('user-uuid-abc');

      expect(result).toBeNull();
      expect(mockUpsert).toHaveBeenCalledWith(
        expect.objectContaining({ key: 'user:user-uuid-abc' })
      );
    });

    it('returns 429 when the user exceeds their limit', async () => {
      const { getServerClient } = await import('@/lib/supabase');
      const futureWindow = new Date(Date.now() + 45_000).toISOString();
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({
              data: { count: 5, window_start: futureWindow, window_ms: 60_000 },
              error: null,
            }),
          }),
        }),
      });
      (getServerClient as ReturnType<typeof vi.fn>).mockReturnValue({ from: mockFrom });

      const { rateLimitByUserId } = await import('@/lib/rate-limit');
      // maxRequests=5, count is already 5
      const result = await rateLimitByUserId('user-uuid-abc', 5);

      expect(result).not.toBeNull();
      expect(result!.status).toBe(429);
    });
  });
});
