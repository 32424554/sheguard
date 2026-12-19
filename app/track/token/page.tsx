// app/track/[token]/page.tsx
import { notFound } from "next/navigation";
import { resolveTrackingToken } from "@/lib/tokens";
import LiveMap from "./LiveMap";

export default async function TrackPage({
  params,
}: {
  params: { token: string };
}) {
  const resolved = await resolveTrackingToken(params.token);
  if (!resolved) notFound();

  const { incident, expires_at } = resolved;

  return (
    <main className="min-h-screen bg-gradient-to-b from-pink-50 to-purple-50">
      <header className="px-6 py-4 bg-white/70 backdrop-blur border-b border-pink-100 flex items-center justify-between">
        <span className="font-bold text-purple-950">SHEGUARD</span>
        <span className="text-xs text-purple-900/60">Live tracking</span>
      </header>
      <LiveMap
        data={{
          incidentId: incident.id,
          status: incident.status,
          lastLat: incident.last_lat,
          lastLng: incident.last_lng,
          lastAccuracy: incident.last_accuracy_m,
          lastLocationAt: incident.last_location_at,
          expiresAt: expires_at,
        }}
        token={params.token}
      />
    </main>
  );
}
