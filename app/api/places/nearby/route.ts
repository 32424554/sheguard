import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get('lat'));
  const lng = Number(req.nextUrl.searchParams.get('lng'));
  if (!lat || !lng) return NextResponse.json({ error: 'lat,lng required' }, { status: 400 });

  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="police"](around:3000,${lat},${lng});
      node["amenity"="hospital"](around:3000,${lat},${lng});
      node["amenity"="pharmacy"](around:2000,${lat},${lng});
      way["amenity"="police"](around:3000,${lat},${lng});
    );
    out center tags;
  `;
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: 'data=' + encodeURIComponent(query),
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });
  if (!res.ok) return NextResponse.json({ error: 'Overpass failed' }, { status: 502 });

  const json = await res.json();
  const places = json.elements.map((e: any) => ({
    id: `${e.type}/${e.id}`,
    name: e.tags?.name ?? 'Unnamed facility',
    category: e.tags?.amenity,
    lat: e.lat ?? e.center?.lat,
    lng: e.lon ?? e.center?.lon,
    phone: e.tags?.phone ?? null,
    source: 'openstreetmap',
    verification: 'public_facility', // NOT verified by us — UI must label it
  }));

  return NextResponse.json({ places });
}
