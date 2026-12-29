import { type NextRequest } from 'next/server';
import {
  createServiceRoleSupabaseClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { getSpendStatusReport } from '@/lib/server/spend-guard';
import { listBackgroundJobs } from '@/lib/server/background-jobs';

// Public health check (Finding 5, 2026-12-29 preview pack).
// Response is intentionally minimal: status + timestamp only.
// No config, migration, provider, latency or guard detail is
// disclosed to unauthenticated callers; internal detail belongs
// in server logs / authenticated admin surfaces.
export async function GET(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'health',
    limit: 60,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  let dbReachable = false;
  const serviceClient = createServiceRoleSupabaseClient();
  if (serviceClient) {
    try {
      const probe = await serviceClient
        .from('profiles')
        .select('id', { count: 'exact', head: true });
      dbReachable = !probe.error;
    } catch {
      dbReachable = false;
    }
  }

  const [spend, jobs] = await Promise.all([
    getSpendStatusReport(),
    listBackgroundJobs(50),
  ]);
  const deadLetterJobs = jobs.filter((j) => j.status === 'dead_letter').length;

  const status =
    isServiceRoleConfigured && !dbReachable
      ? 'degraded'
      : deadLetterJobs > 0 || spend.emailCircuitOpen
        ? 'warning'
        : 'healthy';

  return jsonWithCors(request, {
    status,
    timestamp: new Date().toISOString(),
  });
}
