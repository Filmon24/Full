import { Router } from "express";
import authorize from "../middlewares/auth.middleware.js";
import {
  createSubscription,
  getAllSubscriptions,
  getSubscriptionById,
  getUserSubscriptions,
} from "../controllers/subscription.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.get("/", getAllSubscriptions);

subscriptionRouter.get("/:id", getSubscriptionById);

subscriptionRouter.post("/", authorize, createSubscription);

subscriptionRouter.put("/:id", (req, res) => {
  res.json({ message: `Update subscription ${req.params.id}` });
});

subscriptionRouter.delete("/:id", (req, res) => {
  res.json({ message: `Delete subscription ${req.params.id}` });
});

subscriptionRouter.get("/users/:id", authorize, getUserSubscriptions);

subscriptionRouter.put("/:id/cancel", (req, res) => {
  res.json({ message: `Cancel subscription ${req.params.id}` });
});

subscriptionRouter.get("/upcoming-renewals", (req, res) => {
  res.json({ message: "Get upcoming renewals" });
});

export default subscriptionRouter;
