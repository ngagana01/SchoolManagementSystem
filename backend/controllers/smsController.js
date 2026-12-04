
const sendSMS = require("../utils/fast2sms");

// =====================================
// SEND TEST SMS (ADMIN ONLY)
// =====================================
exports.sendTestSMS = async (req, res) => {
  try {
    const { mobileNumber } = req.body;

    if (!mobileNumber) {
      return res.status(400).json({
        success: false,
        message: "Mobile number is required.",
      });
    }

    const message =
      "Test SMS from your School Management System. SMS integration is working successfully.";

    const result = await sendSMS(mobileNumber, message);

    return res.status(200).json({
      success: true,
      message: "SMS request submitted successfully.",
      requestId: result.requestId,
      data: result.data,
    });
  } catch (error) {
    console.error("Test SMS Controller Error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to send test SMS.",
    });
  }
};
