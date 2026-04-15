import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import Payment from "../models/paymentModel.js";

const router = express.Router();

const instance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

router.post("/orders", async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || isNaN(amount) || amount <= 0) {
      return res.status(400).json({ message: "Invalid amount" });
    }
    const options = {
      amount: Math.round(amount * 100),
      currency: "INR",
      receipt: crypto.randomBytes(10).toString("hex"),
    };
    const orders = await instance.orders.create(options);
    await Payment.create({
      razorpay_order_id: orders.id,
      amount: amount,
      status: "created",
    });
    res.status(201).json({ data: orders });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error!!!" });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res
        .status(400)
        .json({ message: "Missing payment verification fields" });
    }
    const sign = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest("hex");
    if (expectedSign !== razorpay_signature) {
      await Payment.findOneAndUpdate(
        { razorpay_order_id },
        { status: "failed" },
      );
      return res
        .status(400)
        .json({ success: false, message: "Invalid signature" });
    }
    const updatedPayment = await Payment.findOneAndUpdate(
      { razorpay_order_id },
      {
        razorpay_payment_id,
        razorpay_signature,
        status: "verified",
      },
      { new: true },
    );

    if (!updatedPayment) {
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    }

    res.json({ success: true, message: "Payment verified", data: updatedPayment });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error!!!" });
  }
});

export default router;
