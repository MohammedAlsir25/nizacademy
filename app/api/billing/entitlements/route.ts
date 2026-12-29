import { type NextRequest } from 'next/server';
import { guardApiRoute, jsonWithCors } from '@/lib/server/api-guard';
import { listUserEntitlementsAndOrders } from '@/lib/server/entitlements';
import { resolveBillingActor } from '@/lib/server/fallback-auth';

export async function GET(request: NextRequest) {
  const { blockedResponse } = await guardApiRoute(request, {
    scope: 'billing_entitlements',
    limit: 60,
    windowMs: 60_000,
  });
  if (blockedResponse) return blockedResponse;

  const actor = await resolveBillingActor(
    request,
    request.nextUrl.searchParams.get('previewUserId')
  );

  if (!actor) {
    return jsonWithCors(request, {
      authenticated: false,
      entitlements: [],
      orders: [],
    });
  }

  const result = await listUserEntitlementsAndOrders(actor.userId);
  return jsonWithCors(request, {
    authenticated: true,
    userId: actor.userId,
    previewMode: actor.mode !== 'supabase',
    entitlements: result.entitlements,
    orders: result.orders,
  });
}
