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

  // Projects - List
  app.get(api.projects.list.path, async (req, res) => {
    const projects = await storage.getProjects();
    res.json(projects);
  });

  // Projects - Get
  app.get(api.projects.get.path, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  });

  // Projects - Create (Admin)
  app.post(api.projects.create.path, async (req, res) => {
    try {
      const input = api.projects.create.input.parse(req.body);
      const project = await storage.createProject(input);
      res.status(201).json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Projects - Update (Admin)
  app.put(api.projects.update.path, async (req, res) => {
    try {
      const input = api.projects.update.input.parse(req.body);
      const project = await storage.updateProject(Number(req.params.id), input);
      if (!project) {
        return res.status(404).json({ message: 'Project not found' });
      }
      res.json(project);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Projects - Delete (Admin)
  app.delete(api.projects.delete.path, async (req, res) => {
    await storage.deleteProject(Number(req.params.id));
    res.status(204).send();
  });

  // Access - Validate
  app.post(api.access.validate.path, async (req, res) => {
    try {
      const { key } = api.access.validate.input.parse(req.body);
      if (key === "J7C2L") {
        res.json({ valid: true });
      } else {
        res.status(400).json({ message: 'Incorrect Access Key. Please try again.' });
      }
    } catch (err) {
       res.status(400).json({ message: 'Invalid request' });
    }
  });

  // Access - Create Order
  app.post("/api/access/create-order", async (req, res) => {
    try {
      const { amount } = req.body;
      const options = {
        amount: amount * 100, 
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
        res.json({ success: true, key: "J7C2L" });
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
    if (key === "hello@74427") {
      res.json({ success: true });
    } else {
      res.status(401).json({ message: 'Invalid admin key' });
    }
  });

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
}
