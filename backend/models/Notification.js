
// const mongoose = require("mongoose");

// const notificationSchema = new mongoose.Schema(
//   {
//     recipient: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//       index: true,
//     },

//     sender: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       default: null,
//     },

//     title: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     message: {
//       type: String,
//       required: true,
//       trim: true,
//     },

//     type: {
//       type: String,
//       enum: [
//         "Assignment",
//         "Attendance",
//         "Fees",
//         "Marks",
//         "Announcement",
//         "Timetable",
//         "General",
//       ],
//       default: "General",
//     },

//     link: {
//       type: String,
//       default: "",
//     },

//     isRead: {
//       type: Boolean,
//       default: false,
//     },

//     readAt: {
//       type: Date,
//       default: null,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );

// // Efficiently retrieve a user's newest notifications.
// notificationSchema.index({ recipient: 1, createdAt: -1 });

// // Efficiently count unread notifications.
// notificationSchema.index({ recipient: 1, isRead: 1 });

// module.exports = mongoose.model("Notification", notificationSchema);

const mongoose = require("mongoose");
const { emitNotification } = require("../config/socket");

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: [
        "Assignment",
        "Attendance",
        "Fees",
        "Marks",
        "Announcement",
        "Timetable",
        "General",
      ],
      default: "General",
    },

    link: {
      type: String,
      default: "",
    },

    isRead: {
      type: Boolean,
      default: false,
    },

    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Efficient notification retrieval
notificationSchema.index({ recipient: 1, createdAt: -1 });

// Efficient unread notification count
notificationSchema.index({ recipient: 1, isRead: 1 });

// ========================================
// REAL-TIME NOTIFICATION: SINGLE CREATE
// ========================================
notificationSchema.post("save", function (doc) {
  emitNotification(doc);
});

// ========================================
// REAL-TIME NOTIFICATION: BULK CREATE
// ========================================
notificationSchema.post("insertMany", function (docs) {
  if (!Array.isArray(docs)) {
    return;
  }

  docs.forEach((notification) => {
    emitNotification(notification);
  });
});

module.exports = mongoose.model("Notification", notificationSchema);
