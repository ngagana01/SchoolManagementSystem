
const sendSMS = async (numbers, message) => {
  try {
    const apiKey = process.env.FAST2SMS_API_KEY;

    if (!apiKey) {
      throw new Error("Fast2SMS API key is missing.");
    }

    if (!numbers || !message) {
      throw new Error("Mobile numbers and message are required.");
    }

    // Support one number or an array of numbers
    const mobileNumbers = Array.isArray(numbers)
      ? numbers
      : [numbers];

    // Validate Indian mobile numbers
    const validNumbers = mobileNumbers.map((number) => {
      const cleaned = String(number).replace(/\D/g, "");

      const normalized = cleaned.startsWith("91") &&
        cleaned.length === 12
        ? cleaned.slice(2)
        : cleaned;

      if (!/^[6-9]\d{9}$/.test(normalized)) {
        throw new Error(`Invalid mobile number: ${number}`);
      }

      return normalized;
    });

    const response = await fetch(
      "https://www.fast2sms.com/dev/bulkV2",
      {
        method: "POST",
        headers: {
          authorization: apiKey,
          "Content-Type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          route: "q",
          message: message,
          numbers: validNumbers.join(","),
        }),
        signal: AbortSignal.timeout(20000),
      }
    );

    const result = await response.json();

if (!response.ok || result.return !== true) {
  const errorMessage = Array.isArray(result.message)
    ? result.message.join(", ")
    : typeof result.message === "string"
    ? result.message
    : JSON.stringify(result.message);

  throw new Error(
    errorMessage || "Fast2SMS failed to send the message."
  );
}

    return {
      success: true,
      requestId: result.request_id || null,
      message: result.message || "SMS request accepted.",
      data: result,
    };

  } catch (error) {
    console.error("Fast2SMS Error:", error.message);
    throw error;
  }
};

module.exports = sendSMS;
