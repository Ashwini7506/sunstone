import { NextRequest, NextResponse } from 'next/server';
import { sendMessageToUser } from '@/app/actions/members';
import {
  tryPusherTrigger,
  userChannel,
  PUSHER_EVENTS,
} from '@/lib/pusher';
import { revalidateNotifications } from '@/lib/revalidate';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { receiverId, content, workspaceId } = body;

    if (!receiverId || !content || !workspaceId) {
      return NextResponse.json(
        { error: 'Receiver ID, content, and workspace ID are required' },
        { status: 400 }
      );
    }

    const message = await sendMessageToUser(workspaceId, receiverId, content);

    // Fire real-time AFTER successful DB write. Notify both sides so a sender
    // with multiple tabs/devices stays in sync, and the receiver sees it live.
    if (message) {
      const payload = {
        id: message.id,
        senderId: message.senderId,
        receiverId: message.receiverId,
        content: message.content,
        createdAt: message.createdAt,
      };
      await Promise.all([
        tryPusherTrigger(
          userChannel(message.receiverId),
          PUSHER_EVENTS.NEW_MESSAGE,
          payload
        ),
        tryPusherTrigger(
          userChannel(message.senderId),
          PUSHER_EVENTS.NEW_MESSAGE,
          payload
        ),
      ]);
    }

    if (message) {
      revalidateNotifications(message.senderId);
      revalidateNotifications(message.receiverId);
    }

    return NextResponse.json({ success: true, message });
  } catch (error) {
    console.error('Send message error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to send message' },
      { status: 500 }
    );
  }
}
