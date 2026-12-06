
const Notification = require("../models/Notification");
const User = require("../models/User");
const { emitNotificationUpdate } = require("../config/socket");

// ========================================
// CREATE NOTIFICATION
// Reusable function for other controllers
// ========================================
exports.createNotification = async ({
  recipient,
  sender = null,
  title,
  message,
  type = "General",
  link = "",
}) => {
  try {
    if (!recipient || !title || !message) {
      throw new Error("Recipient, title and message are required");
    }

    return await Notification.create({
      recipient,
      sender,
      title,
      message,
      type,
      link,
    });
  } catch (error) {
    console.error("Create notification error:", error);
    throw error;
  }
};

// ========================================
// ADMIN: SEND NOTIFICATION TO SELECTED AUDIENCE
// ========================================
exports.sendNotification = async (req, res) => {
  try {
    // Only admin can send custom notifications
    if (req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Only admin can send notifications",
      });
    }

    const { title, message, audience } = req.body;

    // Validate input
    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and message are required",
      });
    }

    const allowedAudiences = [
      "staff",
      "teachers",
      "students",
      "everyone",
    ];

    if (!allowedAudiences.includes(audience)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid audience",
      });
    }

    // Find recipients based on selected audience
    let userFilter = {
      isActive: { $ne: false },
    };

    if (audience === "staff") {
      userFilter.role = {
        $in: ["principal", "librarian", "accountant"],
      };
    } else if (audience === "teachers") {
      userFilter.role = "teacher";
    } else if (audience === "students") {
      userFilter.role = "student";
    }
    // Everyone: no role restriction

    const recipients = await User.find(userFilter).select("_id");

    if (recipients.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No active users found for the selected audience",
      });
    }

    // Prepare notifications
    const notifications = recipients.map((user) => ({
      recipient: user._id,
      sender: req.user._id,
      title: title.trim(),
      message: message.trim(),
      type: "General",
      link: "",
    }));

    // Insert all notifications
    await Notification.insertMany(notifications);

    return res.status(201).json({
      success: true,
      message: "Notification sent successfully",
      recipientsCount: notifications.length,
      audience,
    });
  } catch (error) {
    console.error("Send notification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send notification",
    });
  }
};

// ========================================
// GET MY NOTIFICATIONS
// ========================================
exports.getMyNotifications = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const [notifications, total, unreadCount] = await Promise.all([
      Notification.find({ recipient: req.user._id })
        .populate("sender", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Notification.countDocuments({
        recipient: req.user._id,
      }),

      Notification.countDocuments({
        recipient: req.user._id,
        isRead: false,
      }),
    ]);

    res.status(200).json({
      success: true,
      data: notifications,
      total,
      unreadCount,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch notifications",
    });
  }
};

// ========================================
// GET UNREAD NOTIFICATION COUNT
// ========================================
exports.getUnreadCount = async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      recipient: req.user._id,
      isRead: false,
    });

    res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    console.error("Unread count error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch unread count",
    });
  }
};

// ========================================
// MARK ONE NOTIFICATION AS READ
// ========================================
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        recipient: req.user._id,
      },
      {
        isRead: true,
        readAt: new Date(),
      },
      {
        new: true,
        runValidators: true,
      }
    );
    emitNotificationUpdate(req.user._id, {
  action: "read",
  notificationId: notification._id,
});

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    console.error("Mark notification read error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notification",
    });
  }
};

// ========================================
// MARK ALL NOTIFICATIONS AS READ
// ========================================
exports.markAllAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      {
        recipient: req.user._id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      }
    );
    emitNotificationUpdate(req.user._id, {
  action: "readAll",
});
    res.status(200).json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update notifications",
    });
  }
};

// ========================================
// DELETE ONE NOTIFICATION
// ========================================
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      recipient: req.user._id,
    });
    emitNotificationUpdate(req.user._id, {
  action: "delete",
  notificationId: notification._id,
  wasUnread: !notification.isRead,
});
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted successfully",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete notification",
    });
  }
};
