import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { fetchNearbyPlaces, calculateDistance } from '@/lib/location';

export async function GET(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get('lat') || '0');
    const lng = parseFloat(searchParams.get('lng') || '0');
    const radius = parseInt(searchParams.get('radius') || '2000');
    const type = searchParams.get('type');

    if (!lat || !lng) {
      return NextResponse.json(
        { success: false, error: 'Latitude and longitude required' },
        { status: 400 }
      );
    }

    // Get verified safe places from database
    const dbPlaces = await prisma.safePlace.findMany({
      where: {
        isActive: true,
        isVerified: true,
        ...(type && { type }),
      },
    });

    // Fetch from Overpass API
    const overpassTypes = type ? [type] : ['police', 'hospital', 'pharmacy'];
    const overpassPlaces = await fetchNearbyPlaces(lat, lng, radius, overpassTypes);

    // Combine and format results
    const allPlaces = [
      ...dbPlaces.map((p) => ({
        id: p.id,
        name: p.name,
        type: p.type,
        latitude: p.latitude,
        longitude: p.longitude,
        distance: calculateDistance(lat, lng, p.latitude, p.longitude),
        address: p.address,
        phone: p.phone,
        isVerified: p.isVerified,
        source: 'database',
      })),
      ...overpassPlaces.map((p: any) => ({
        id: `osm-${p.id}`,
        name: p.tags?.name || 'Unknown Place',
        type: p.tags?.amenity || 'unknown',
        latitude: p.lat,
        longitude: p.lon,
        distance: calculateDistance(lat, lng, p.lat, p.lon),
        address: p.tags?.['addr:street'] || null,
        phone: p.tags?.phone || null,
        isVerified: false,
        source: 'openstreetmap',
      })),
    ];

    // Sort by distance
    allPlaces.sort((a, b) => a.distance - b.distance);

    return NextResponse.json({ success: true, data: allPlaces });
  } catch (error) {
    console.error('Safe places error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch safe places' },
      { status: 500 }
    );
  }
}
