const Announcement = require("../models/Announcement");
const Notification = require("../models/Notification");
const User = require("../models/User");

// ADMIN: Create announcement

exports.createAnnouncement = async (req, res) => {
  try {
    const { title, message } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and announcement message are required",
      });
    }
     console.log("Creating announcement...");
    // Create the announcement
    const announcement = await Announcement.create({

      
      title: title.trim(),
      message: message.trim(),
      createdBy: req.user._id,
    });
    console.log("Announcement created:", announcement._id);
console.log("Admin ID:", req.user._id);

    // Send notifications to all other registered users
    try {
      console.log("Finding users for announcement notifications...");
      const users = await User.find({
        _id: { $ne: req.user._id },
      }).select("_id");

console.log("Users found:", users.length);
console.log("User IDs:", users.map(user => user._id));
      const notifications = users.map((user) => ({
        recipient: user._id,
        sender: req.user._id,
        title: "New Announcement",
        message: `${announcement.title}: ${announcement.message}`,
        type: "Announcement",
        link: "/announcements",
      }));

      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
        console.log("Announcement notifications inserted successfully");
      }

      console.log(
        `${notifications.length} announcement notifications created`
      );
    } catch (notificationError) {
      // Do not fail announcement creation if notifications fail
      console.error(
        "Announcement notification error:",
        notificationError
      );
    }

    res.status(201).json({
      success: true,
      message: "Announcement published successfully",
      data: announcement,
    });
  } catch (error) {
    console.error("Create announcement error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to publish announcement",
    });
  }
};


// ALL LOGGED-IN USERS: View announcements
exports.getAnnouncements = async (req, res) => {
  try {
    const announcements = await Announcement.find()
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: announcements,
    });
  } catch (error) {
    console.error("Get announcements error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to load announcements",
    });
  }
};