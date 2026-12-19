import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest, rateLimit } from '@/lib/auth';
import { generateSecureToken } from '@/lib/utils';
import { sendSMS, sendEmail, generateEmergencyMessage, generateEmergencyEmailHTML } from '@/lib/notifications';
import { z } from 'zod';

const incidentSchema = z.object({
  type: z.enum(['sos', 'timer', 'checkin', 'walk']),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  accuracy: z.number().optional(),
  isTestMode: z.boolean().optional(),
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

    // Rate limiting
    if (!rateLimit(`incident:${user.userId}`, 5, 60000)) {
      return NextResponse.json(
        { success: false, error: 'Too many requests. Please wait.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validated = incidentSchema.parse(body);

    // Get user's emergency contacts
    const contacts = await prisma.emergencyContact.findMany({
      where: { userId: user.userId },
      orderBy: { priority: 'asc' },
    });

    if (contacts.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No emergency contacts configured' },
        { status: 400 }
      );
    }

    // Generate secure tracking token
    const trackingToken = generateSecureToken(32);
    const trackingTokenExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Create incident
    const incident = await prisma.emergencyIncident.create({
      data: {
        userId: user.userId,
        type: validated.type,
        status: 'active',
        latitude: validated.latitude,
        longitude: validated.longitude,
        accuracy: validated.accuracy,
        isTestMode: validated.isTestMode || false,
        trackingToken,
        trackingTokenExpiresAt,
        startedAt: new Date(),
      },
    });

    // Log incident creation
    await prisma.incidentLog.create({
      data: {
        incidentId: incident.id,
        userId: user.userId,
        action: 'created',
        details: { type: validated.type, isTestMode: validated.isTestMode },
        ipAddress: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown',
      },
    });

    // Get user details
    const userDetails = await prisma.user.findUnique({
      where: { id: user.userId },
    });

    // Create tracking URL
    const trackingUrl = `${process.env.NEXT_PUBLIC_APP_URL}/track/emergency/${trackingToken}`;

    // Send notifications to contacts
    const location = validated.latitude && validated.longitude
      ? { lat: validated.latitude, lng: validated.longitude }
      : null;

    let notificationsSent = 0;
    let notificationsFailed = 0;

    for (const contact of contacts) {
      // SMS Notification
      if (contact.canReceiveSms && contact.phone) {
        const smsMessage = generateEmergencyMessage(
          userDetails!.name,
          validated.type,
          location,
          trackingUrl,
          validated.isTestMode
        );

        const smsResult = await sendSMS({
          to: contact.phone,
          message: smsMessage,
        });

        await prisma.emergencyNotification.create({
          data: {
            incidentId: incident.id,
            contactId: contact.id,
            userId: user.userId,
            channel: 'sms',
            status: smsResult.success ? 'sent' : 'failed',
            recipient: contact.phone,
            message: smsMessage,
            error: smsResult.error,
            sentAt: smsResult.success ? new Date() : null,
          },
        });

        if (smsResult.success) notificationsSent++;
        else notificationsFailed++;
      }

      // Email Notification
      if (contact.canReceiveEmail && contact.email) {
        const emailHTML = generateEmergencyEmailHTML(
          userDetails!.name,
          validated.type,
          location,
          trackingUrl,
          validated.isTestMode
        );

        const emailResult = await sendEmail({
          to: contact.email,
          subject: `🚨 Emergency Alert from ${userDetails!.name}`,
          html: emailHTML,
        });

        await prisma.emergencyNotification.create({
          data: {
            incidentId: incident.id,
            contactId: contact.id,
            userId: user.userId,
            channel: 'email',
            status: emailResult.success ? 'sent' : 'failed',
            recipient: contact.email,
            sentAt: emailResult.success ? new Date() : null,
            error: emailResult.error,
          },
        });

        if (emailResult.success) notificationsSent++;
        else notificationsFailed++;
      }
    }

    // Log notification summary
    await prisma.incidentLog.create({
      data: {
        incidentId: incident.id,
        userId: user.userId,
        action: 'notifications_sent',
        details: {
          sent: notificationsSent,
          failed: notificationsFailed,
          total: contacts.length,
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        incidentId: incident.id,
        trackingToken,
        trackingUrl,
        contactsNotified: contacts.length,
        notificationsSent,
        notificationsFailed,
      },
    });
  } catch (error) {
    console.error('Create incident error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create emergency incident' },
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

    const incidents = await prisma.emergencyIncident.findMany({
      where: { userId: user.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        notifications: true,
        _count: {
          select: { locationUpdates: true },
        },
      },
    });

    return NextResponse.json({ success: true, data: incidents });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to fetch incidents' },
      { status: 500 }
    );
  }
}
