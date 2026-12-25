

const crypto = require("crypto");
const Razorpay = require("razorpay");
const Payment = require("../models/Payment");
const { createNotification } = require("../services/notificationService");
const KEY_ID = process.env.RAZORPAY_KEY_ID;
const KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;

if (!KEY_ID || !KEY_SECRET) {
  throw new Error(
    "Razorpay configuration missing. Check RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server/.env"
  );
}

const razorpay = new Razorpay({
  key_id: KEY_ID,
  key_secret: KEY_SECRET,
});

function getUserId(req) {
  return req.user?._id || req.user?.id;
}

function safeCompareHex(a, b) {
  if (
    typeof a !== "string" ||
    typeof b !== "string" ||
    !/^[a-f0-9]{64}$/i.test(a) ||
    !/^[a-f0-9]{64}$/i.test(b)
  ) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(a, "hex"),
    Buffer.from(b, "hex")
  );
}

// POST /api/payments/create-order
exports.createOrder = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Please log in." });
    }

    const amount = Number(process.env.MASTER_FORGE_PRICE_PAISE);

    if (!Number.isSafeInteger(amount) || amount < 100) {
      return res.status(500).json({
        message: "Master Forge price is not configured correctly.",
      });
    }

    const alreadyPaid = await Payment.exists({
      userId,
      plan: "MASTER_FORGE_90",
      status: "paid",
    });

    if (alreadyPaid) {
      return res.status(409).json({
        message: "Master Forge is already unlocked.",
      });
    }

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `sf_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`,
      notes: {
        userId: String(userId),
        plan: "MASTER_FORGE_90",
      },
    });

    await Payment.create({
      userId,
      plan: "MASTER_FORGE_90",
      amount,
      currency: "INR",
      status: "created",
      razorpayOrderId: order.id,
    });

    return res.status(201).json({
      keyId: KEY_ID,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      plan: "MASTER_FORGE_90",
    });
  } catch (error) {
  console.error("Create order error details:", {
    message: error?.message,
    code: error?.code,
    statusCode: error?.statusCode,
    description: error?.error?.description,
    reason: error?.error?.reason,
    fullError: error,
  });

  return res.status(500).json({
    message:
      error?.error?.description ||
      error?.message ||
      "Unable to create payment order.",
  });
}
  }

// POST /api/payments/verify
exports.verifyPayment = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Please log in." });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body || {};

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        message: "Missing payment verification details.",
      });
    }

    const record = await Payment.findOne({
      userId,
      razorpayOrderId: razorpay_order_id,
      plan: "MASTER_FORGE_90",
    });

    if (!record) {
      return res.status(404).json({
        message: "Payment order not found.",
      });
    }

    if (record.status === "paid") {
      return res.json({
        verified: true,
        unlocked: true,
        message: "Master Forge is already unlocked.",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", KEY_SECRET)
      .update(`${record.razorpayOrderId}|${razorpay_payment_id}`)
      .digest("hex");

    if (!safeCompareHex(expectedSignature, razorpay_signature)) {
      return res.status(400).json({
        verified: false,
        message: "Payment signature verification failed.",
      });
    }

    const gatewayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      gatewayPayment.order_id !== record.razorpayOrderId ||
      gatewayPayment.amount !== record.amount ||
      gatewayPayment.currency !== record.currency ||
      gatewayPayment.status !== "captured"
    ) {
      return res.status(400).json({
        verified: false,
        message: "Payment is not confirmed as captured.",
      });
    }

    const reusedPayment = await Payment.findOne({
      razorpayPaymentId: razorpay_payment_id,
      status: "paid",
      _id: { $ne: record._id },
    });

    if (reusedPayment) {
      return res.status(409).json({
        message: "This payment is already associated with another order.",
      });
    }

    record.status = "paid";
    record.razorpayPaymentId = razorpay_payment_id;
    record.paidAt = new Date();
    await record.save();
await createNotification({
  userId: record.userId,
  type: "PAYMENT_SUCCESS",
  title: "Payment Successful",
  message: "Your Master Forge 90-day plan has been unlocked successfully.",
  metadata: {
    paymentId: razorpay_payment_id,
    orderId: record.razorpayOrderId,
    plan: record.plan,
  },
dedupeKey: `payment-success:${razorpay_payment_id}`,
});
    return res.json({
      verified: true,
      unlocked: true,
      message: "Master Forge unlocked successfully.",
    });
  } catch (error) {
    console.error("Verify payment error:", error.message);
    return res.status(500).json({
      message: "Unable to verify payment. Please check your payment status.",
    });
  }
};

// GET /api/payments/access
exports.getPaymentAccess = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "Please log in." });
    }

    const paid = await Payment.exists({
      userId,
      plan: "MASTER_FORGE_90",
      status: "paid",
    });

    return res.json({
      masterForgeUnlocked: Boolean(paid),
    });
  } catch (error) {
    console.error("Payment access error:", error.message);
    return res.status(500).json({
      message: "Unable to check plan access.",
    });
  }
};

// POST /api/payments/webhook
exports.handleWebhook = async (req, res) => {
  try {
    if (!WEBHOOK_SECRET) {
      console.error("Razorpay webhook secret is not configured.");
      return res.status(500).send("Webhook is not configured");
    }

    const signature = req.headers["x-razorpay-signature"];
    const rawBody = req.body;

    if (!Buffer.isBuffer(rawBody) || !signature) {
      return res.status(400).send("Invalid webhook request");
    }

    const expectedSignature = crypto
      .createHmac("sha256", WEBHOOK_SECRET)
      .update(rawBody)
      .digest("hex");

    if (!safeCompareHex(expectedSignature, signature)) {
      return res.status(400).send("Invalid webhook signature");
    }

    const event = JSON.parse(rawBody.toString("utf8"));

    if (
      event.event !== "payment.captured" &&
      event.event !== "payment.failed"
    ) {
      return res.status(200).send("Event ignored");
    }

    const payment = event.payload?.payment?.entity;

    if (!payment?.order_id || !payment?.id) {
      return res.status(400).send("Missing payment details");
    }

    const record = await Payment.findOne({
      razorpayOrderId: payment.order_id,
      plan: "MASTER_FORGE_90",
    });

    if (!record) {
      return res.status(200).send("Unknown order ignored");
    }

    if (
      payment.amount !== record.amount ||
      payment.currency !== record.currency
    ) {
      return res.status(400).send("Payment amount mismatch");
    }

    if (
      event.event === "payment.captured" &&
      payment.status === "captured"
    ) {
      if (
        record.status !== "paid" ||
        record.razorpayPaymentId === payment.id
      ) {
        record.status = "paid";
        record.razorpayPaymentId = payment.id;
        record.paidAt = record.paidAt || new Date();
        await record.save();
        await createNotification({
  userId: record.userId,
  type: "PAYMENT_SUCCESS",
  title: "Payment Successful",
  message: "Your Master Forge 90-day plan has been unlocked successfully.",
  metadata: {
    paymentId: payment.id,
    orderId: record.razorpayOrderId,
    plan: record.plan,
  },
  dedupeKey: `payment-success:${payment.id}`,
});
      }
    }

    if (
      event.event === "payment.failed" &&
      record.status === "created"
    ) {
      record.status = "failed";
      await record.save();
    }

    return res.status(200).send("Webhook processed");
  } catch (error) {
    console.error("Webhook error:", error.message);
    return res.status(500).send("Webhook processing failed");
  }
};
