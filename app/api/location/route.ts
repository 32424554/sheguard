import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { z } from 'zod';

const locationSchema = z.object({
  incidentId: z.string().optional(),
  latitude: z.number(),
  longitude: z.number(),
  accuracy: z.number().optional(),
  altitude: z.number().optional(),
  speed: z.number().optional(),
  heading: z.number().optional(),
  source: z.enum(['gps', 'network', 'manual']).default('gps'),
});

export async function POST(request: NextRequest) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = locationSchema.parse(body);

    // Verify incident belongs to user if provided
    if (validated.incidentId) {
      const incident = await prisma.emergencyIncident.findFirst({
        where: { id: validated.incidentId, userId: user.userId },
      });

      if (!incident) {
        return NextResponse.json(
          { success: false, error: 'Incident not found' },
          { status: 404 }
        );
      }
    }

    const locationUpdate = await prisma.locationUpdate.create({
      data: {
        ...validated,
        userId: user.userId,
      },
    });

    // Update incident's last known location
    if (validated.incidentId) {
      await prisma.emergencyIncident.update({
        where: { id: validated.incidentId },
        data: {
          latitude: validated.latitude,
          longitude: validated.longitude,
          accuracy: validated.accuracy,
        },
      });
    }

    return NextResponse.json({ success: true, data: locationUpdate });
  } catch (error) {
    console.error('Location update error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update location' },
      { status: 500 }
    );
  }
}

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
    const incidentId = searchParams.get('incidentId');

    const where: any = { userId: user.userId };
    if (incidentId) {
      where.incidentId = incidentId;
    }

    const updates = await prisma.locationUpdate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return NextResponse.json({ success: true, data: updates });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch locations' },
      { status: 500 }
    );
  }
}
