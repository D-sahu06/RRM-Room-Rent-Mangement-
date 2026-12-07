import { Response, NextFunction } from 'express';
import { Notification } from '../models/Notification';
import { User } from '../models/User';
import { Tenant } from '../models/Tenant';
import { Room } from '../models/Room';
import { AuthRequest } from '../middleware/auth.middleware';

export const getNotifications = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const notifications = await Notification.find({ userId: req.user?._id }).sort({ createdAt: -1 }).limit(50);
    const unreadCount = await Notification.countDocuments({ userId: req.user?._id, isRead: false });
    res.status(200).json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?._id },
      { isRead: true },
      { new: true }
    );
    res.status(200).json({ success: true, data: notif });
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsRead = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    await Notification.updateMany({ userId: req.user?._id }, { isRead: true });
    res.status(200).json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    next(error);
  }
};

export const sendNotification = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      userId,
      tenantId,
      roomId,
      targetType, // 'all_tenants' | 'single_tenant' | 'role'
      targetRole, // 'tenant' | 'owner' | 'superadmin'
      broadcastRole,
      title,
      message,
      type,
      link,
      eventDate,
      priority
    } = req.body;

    const senderRole = req.user?.role;
    const senderId = req.user?._id;
    const senderName = req.user?.name;

    if (!title?.trim() || !message?.trim()) {
      res.status(400).json({ success: false, message: 'Notice title and message content are required.' });
      return;
    }

    // 1. Tenant sending direct notification to their landlord
    if (senderRole === 'tenant') {
      const tenant = await Tenant.findOne({ userId: req.user?._id }).populate('roomId', 'roomNumber');
      if (!tenant) {
        res.status(404).json({ success: false, message: 'Active tenancy not found.' });
        return;
      }

      const roomLabel = (tenant.roomId as any)?.roomNumber ? ` (Room ${(tenant.roomId as any).roomNumber})` : '';

      const notif = await Notification.create({
        userId: tenant.ownerId,
        senderId,
        senderName: `${tenant.fullName}${roomLabel}`,
        senderRole: 'tenant',
        title: title.trim(),
        message: message.trim(),
        type: type || 'tenant_notice',
        eventDate: eventDate?.trim() || undefined,
        priority: priority || 'normal',
        link: link || '/owner/notifications'
      });

      res.status(201).json({
        success: true,
        message: 'Notification sent directly to your landlord!',
        data: notif
      });
      return;
    }

    // 2. Targeted to Super Admin / Support
    if (targetType === 'superadmin' || targetRole === 'superadmin' || broadcastRole === 'superadmin') {
      const superadmins = await User.find({ role: 'superadmin' });
      if (superadmins.length === 0) {
        res.status(404).json({ success: false, message: 'No Super Admin accounts found to receive notice.' });
        return;
      }

      const docs = superadmins.map((sa) => ({
        userId: sa._id,
        senderId,
        senderName: senderName || (senderRole === 'owner' ? 'Property Landlord' : 'System User'),
        senderRole,
        title: title.trim(),
        message: message.trim(),
        type: type || 'system',
        eventDate: eventDate?.trim() || undefined,
        priority: priority || 'normal',
        link: link || '/admin/notifications'
      }));

      await Notification.insertMany(docs);
      res.status(201).json({
        success: true,
        message: `Notification sent directly to Super Admin support (${superadmins.length} administrator(s)).`
      });
      return;
    }

    // 3. Direct targeted notification to a single tenant or room
    const isSingleTarget = targetType === 'single_tenant' || tenantId || userId || (roomId && !broadcastRole);

    if (isSingleTarget) {
      let recipientUserId = userId;
      let recipientTenantName = '';
      let recipientRoomNumber = '';

      if (tenantId) {
        const tenant = await Tenant.findById(tenantId).populate('roomId', 'roomNumber');
        if (!tenant) {
          res.status(404).json({ success: false, message: 'Selected tenant not found.' });
          return;
        }
        recipientUserId = tenant.userId;
        recipientTenantName = tenant.fullName;
        recipientRoomNumber = (tenant.roomId as any)?.roomNumber || '';
      } else if (roomId && !recipientUserId) {
        const tenant = await Tenant.findOne({ roomId, occupancyStatus: 'active' }).populate('roomId', 'roomNumber');
        if (!tenant) {
          const room = await Room.findById(roomId);
          res.status(404).json({
            success: false,
            message: `Room ${room?.roomNumber || roomId} is currently vacant. Please select an active tenant.`
          });
          return;
        }
        recipientUserId = tenant.userId;
        recipientTenantName = tenant.fullName;
        recipientRoomNumber = (tenant.roomId as any)?.roomNumber || '';
      }

      if (!recipientUserId) {
        res.status(400).json({ success: false, message: 'Recipient tenant could not be determined.' });
        return;
      }

      const notif = await Notification.create({
        userId: recipientUserId,
        senderId,
        senderName: senderName || 'Property Owner',
        senderRole,
        title: title.trim(),
        message: message.trim(),
        type: type || 'system',
        eventDate: eventDate?.trim() || undefined,
        priority: priority || 'normal',
        link: link || '/tenant/notifications'
      });

      const recipientInfo = recipientTenantName
        ? `"${recipientTenantName}"${recipientRoomNumber ? ` (Room ${recipientRoomNumber})` : ''}`
        : 'the tenant';

      res.status(201).json({
        success: true,
        message: `Direct notification delivered successfully to ${recipientInfo}!`,
        data: notif
      });
      return;
    }

    // 4. Broadcast to all tenants (or specified role)
    const effectiveBroadcastRole = broadcastRole || targetRole || 'tenant';
    let userQuery: any = { role: effectiveBroadcastRole };

    if (senderRole === 'owner' && effectiveBroadcastRole === 'tenant') {
      const myTenants = await Tenant.find({ ownerId: req.user?._id, occupancyStatus: 'active' });
      const userIds = myTenants.map((t) => t.userId);
      userQuery = { _id: { $in: userIds }, role: 'tenant' };
    }

    const users = await User.find(userQuery);
    if (users.length === 0) {
      res.status(200).json({
        success: true,
        message: 'No active tenants found under your properties to broadcast to.'
      });
      return;
    }

    const docs = users.map((u) => ({
      userId: u._id,
      senderId,
      senderName: senderName || 'Property Owner',
      senderRole,
      title: title.trim(),
      message: message.trim(),
      type: type || 'system',
      eventDate: eventDate?.trim() || undefined,
      priority: priority || 'normal',
      link: link || '/tenant/notifications'
    }));

    await Notification.insertMany(docs);
    res.status(201).json({
      success: true,
      message: `Broadcast notification successfully delivered to ${users.length} active tenant(s)!`
    });
  } catch (error) {
    next(error);
  }
};

export const updateNotification = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const { title, message, eventDate, priority } = req.body;
    const userId = req.user?._id;
    const userRole = req.user?.role;

    const notif = await Notification.findById(id);
    if (!notif) {
      res.status(404).json({ success: false, message: 'Notification not found' });
      return;
    }

    const isSender = notif.senderId && notif.senderId.toString() === userId?.toString();
    const isRecipient = notif.userId.toString() === userId?.toString();
    const isSuperAdmin = userRole === 'superadmin';
    const isOwner = userRole === 'owner';

    // Owner or Super Admin or Sender can edit
    if (!isSender && !isSuperAdmin && !isOwner) {
      res.status(403).json({ success: false, message: 'You do not have permission to edit this notification.' });
      return;
    }

    if (title?.trim()) notif.title = title.trim();
    if (message?.trim()) notif.message = message.trim();
    if (eventDate !== undefined) notif.eventDate = eventDate ? eventDate.trim() : undefined;
    if (priority) notif.priority = priority;

    await notif.save();

    // If it was part of a broadcast batch, sync the changes to all sister notifications in the same batch
    if (isSender) {
      await Notification.updateMany(
        {
          senderId: notif.senderId,
          createdAt: {
            $gte: new Date(notif.createdAt.getTime() - 60000),
            $lte: new Date(notif.createdAt.getTime() + 60000)
          }
        },
        {
          $set: {
            title: notif.title,
            message: notif.message,
            eventDate: notif.eventDate,
            priority: notif.priority
          }
        }
      );
    }

    res.status(200).json({
      success: true,
      message: 'Notification updated successfully!',
      data: notif
    });
  } catch (error) {
    next(error);
  }
};

export const deleteNotification = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;
    const userRole = req.user?.role;

    const notif = await Notification.findById(id);
    if (!notif) {
      res.status(404).json({ success: false, message: 'Notification not found' });
      return;
    }

    const isRecipient = notif.userId.toString() === userId?.toString();
    const isSender = notif.senderId && notif.senderId.toString() === userId?.toString();
    const isSuperAdmin = userRole === 'superadmin';
    const isOwner = userRole === 'owner';

    // Tenant, Owner, or Superadmin with appropriate relationship can delete
    if (!isRecipient && !isSender && !isSuperAdmin && !isOwner) {
      res.status(403).json({ success: false, message: 'You do not have permission to delete this notification.' });
      return;
    }

    // If sender deletes a sent broadcast notice, remove the broadcast from recipients as well
    if (isSender && (userRole === 'owner' || userRole === 'superadmin')) {
      await Notification.deleteMany({
        senderId: notif.senderId,
        title: notif.title,
        createdAt: {
          $gte: new Date(notif.createdAt.getTime() - 60000),
          $lte: new Date(notif.createdAt.getTime() + 60000)
        }
      });
    } else {
      await Notification.findByIdAndDelete(id);
    }

    res.status(200).json({ success: true, message: 'Notification deleted successfully!' });
  } catch (error) {
    next(error);
  }
};
