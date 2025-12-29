import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { randomBytes } from "crypto";

import Razorpay from "razorpay";
import crypto from "crypto";

const razorpay = new Razorpay({
  key_id: process.env.VITE_RAZORPAY_KEY_ID || "",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "",
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // ... (existing routes)

  // Access - Create Order
  app.post("/api/access/create-order", async (req, res) => {
    try {
      const { amount } = req.body;
      const options = {
        amount: amount * 100, // amount in the smallest currency unit (paise)
        currency: "INR",
        receipt: `receipt_${Date.now()}`,
      };
      const order = await razorpay.orders.create(options);
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Error creating order" });
    }
  });

  // Access - Verify Payment
  app.post("/api/access/verify-payment", async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
      const body = razorpay_order_id + "|" + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
        .update(body.toString())
        .digest("hex");

      if (expectedSignature === razorpay_signature) {
        const newKey = "KEY-" + crypto.randomBytes(4).toString('hex').toUpperCase();
        const key = await storage.createAccessKey({ key: newKey, isActive: true });
        res.json({ success: true, key: key.key });
      } else {
        res.status(400).json({ message: "Invalid signature" });
      }
    } catch (error) {
      res.status(500).json({ message: "Verification error" });
    }
  });

  // Admin - Login
  app.post(api.admin.login.path, async (req, res) => {
    const { key } = req.body;
    // Hardcoded check as requested
    if (key === "hello@74427") {
      res.json({ success: true });
    } else {
      res.status(401).json({ message: 'Invalid admin key' });
    }
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const projects = await storage.getProjects();
  if (projects.length === 0) {
    await storage.createProject({
      title: "AI Chat Bot",
      description: "A simple AI Chat Bot using OpenAI API.",
      imageUrl: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=800&q=80",
      downloadUrl: "https://github.com/example/chatbot/archive/main.zip",
      tutorialUrl: "https://youtube.com/watch?v=example",
      optionalInputs: ["Bot Name"]
    });
    
    await storage.createProject({
      title: "E-Commerce Store",
      description: "Full stack e-commerce store with Stripe integration.",
      imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f7a07d?w=800&q=80",
      downloadUrl: "https://github.com/example/ecommerce/archive/main.zip",
      tutorialUrl: "https://youtube.com/watch?v=example2",
      optionalInputs: ["Store Name", "Currency"]
    });
  }

  // Ensure at least one valid access key exists for testing
  const valid = await storage.validateAccessKey("TEST-KEY-123");
  if (!valid) {
    await storage.createAccessKey({ key: "TEST-KEY-123", isActive: true });
  }
}
