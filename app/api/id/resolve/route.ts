import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { sendSMS, sendEmail, generateResolutionMessage } from '@/lib/notifications';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = getUserFromRequest(request);
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Get incident
    const incident = await prisma.emergencyIncident.findFirst({
      where: { id: params.id, userId: user.userId },
      include: {
        notifications: {
          include: { contact: true },
        },
      },
    });

    if (!incident) {
      return NextResponse.json(
        { success: false, error: 'Incident not found' },
        { status: 404 }
      );
    }

    if (incident.status !== 'active') {
      return NextResponse.json(
        { success: false, error: 'Incident is not active' },
        { status: 400 }
      );
    }

    // Update incident
    const updated = await prisma.emergencyIncident.update({
      where: { id: params.id },
      data: {
        status: 'resolved',
        resolvedAt: new Date(),
      },
    });

    // Log resolution
    await prisma.incidentLog.create({
      data: {
        incidentId: incident.id,
        userId: user.userId,
        action: 'resolved',
        details: { resolvedAt: new Date() },
      },
    });

    // Send resolution notifications
    const userDetails = await prisma.user.findUnique({
      where: { id: user.userId },
    });

    const resolutionMessage = generateResolutionMessage(
      userDetails!.name,
      incident.isTestMode
    );

    for (const notification of incident.notifications) {
      if (notification.channel === 'sms' && notification.contact.phone) {
        await sendSMS({
          to: notification.contact.phone,
          message: resolutionMessage,
        });
      } else if (notification.channel === 'email' && notification.contact.email) {
        await sendEmail({
          to: notification.contact.email,
          subject: `✅ Resolved: ${userDetails!.name} is safe`,
          html: `<p>${resolutionMessage.replace(/\\n/g, '<br>')}</p>`,
        });
      }
    }

    return NextResponse.json({
      success: true,
      data: updated,
      message: 'Emergency resolved successfully',
    });
  } catch (error) {
    console.error('Resolve incident error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to resolve incident' },
      { status: 500 }
    );
  }
}
