import { workflowClient } from "../config/upstash.js";
import { SERVER_URL } from "../config/env.js";
import { prisma } from "../database/prisma.js";
import { computeRenewalDate } from "../utils/subscription.helper.js";

export const createSubscription = async (req, res, next) => {
  try {
    let subData = { ...req.body };
    
    if (req.body.organisationId) {
      if (req.user.organisationId !== req.body.organisationId) {
        const error = new Error("Unauthorized to create subscription for this organisation");
        error.statusCode = 403;
        throw error;
      }
    }
    
    subData.userId = req.user.id;
    
    // Enrich with renewal date and status logic
    const enrichedData = computeRenewalDate(subData);

    const subscription = await prisma.subscription.create({ 
      data: {
        ...enrichedData,
        startDate: new Date(enrichedData.startDate),
        renewalDate: new Date(enrichedData.renewalDate),
      }
    });

    console.log("Triggering workflow for subscription:", subscription.id);

    const workflowRun = await workflowClient.trigger({
      url: `${SERVER_URL}/api/v1/workflows/subscription/reminder`,
      body: { subscriptionId: subscription.id },
      headers: { "Content-Type": "application/json" },
      retries: 0,
    });

    res.status(201).json({
      success: true,
      data: subscription,
      workflowRunId: workflowRun?.workflowRunId,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserSubscriptions = async (req, res, next) => {
  try {
    if (req.user.id !== req.params.id) {
      const error = new Error("You are not authorized to view these subscriptions");
      error.statusCode = 401;
      throw error;
    }

    const subscriptions = await prisma.subscription.findMany({
      where: {
        OR: [
          { userId: req.params.id },
          req.user.organisationId ? { organisationId: req.user.organisationId } : {},
        ].filter(cond => Object.keys(cond).length > 0),
      },
    });

    res.status(200).json({
      success: true,
      data: subscriptions,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllSubscriptions = async (req, res, next) => {
  try {
    const allSubscriptions = await prisma.subscription.findMany();

    res.status(200).json({
      success: true,
      data: allSubscriptions,
    });
  } catch (error) {
    next(error);
  }
};

export const getSubscriptionById = async (req, res, next) => {
  try {
    const subscriptionById = await prisma.subscription.findUnique({
      where: { id: req.params.id },
    });

    if (!subscriptionById) {
      const error = new Error("Subscription not found");
      error.statusCode = 404;
      throw error;
    }

    const isOwner = subscriptionById.userId === req.user.id;
    const isOrgMember = subscriptionById.organisationId && req.user.organisationId && subscriptionById.organisationId === req.user.organisationId;

    if (!isOwner && !isOrgMember) {
      const error = new Error("You are not authorized to view this subscription");
      error.statusCode = 403;
      throw error;
    }

    res.status(200).json({
      success: true,
      data: subscriptionById,
    });
  } catch (error) {
    next(error);
  }
};
