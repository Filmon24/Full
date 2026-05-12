import { prisma } from "../database/prisma.js";

export const createOrganisation = async (req, res, next) => {
  try {
    const { name, billingEmail } = req.body;

    const organisation = await prisma.organisation.create({ data: { name, billingEmail } });

    // Update current user to be the admin of the new organisation
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        organisationId: organisation.id,
        role: "admin",
      }
    });

    res.status(201).json({
      success: true,
      data: organisation,
    });
  } catch (error) {
    next(error);
  }
};

export const inviteUser = async (req, res, next) => {
  try {
    const { email, role } = req.body;
    const orgId = req.params.id;

    if (req.user.organisationId !== orgId) {
      return res.status(403).json({ message: "Forbidden: Cannot invite to a different organisation" });
    }

    const assignedRole = role || "viewer";
    if (!["admin", "viewer", "finance"].includes(assignedRole)) {
      return res.status(400).json({ message: "Invalid role specified" });
    }

    const userToInvite = await prisma.user.findUnique({ where: { email } });
    if (!userToInvite) {
      return res.status(404).json({ message: "User not found" });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userToInvite.id },
      data: {
        organisationId: orgId,
        role: assignedRole,
      },
    });

    res.status(200).json({
      success: true,
      message: "User invited successfully",
      data: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrgSubscriptions = async (req, res, next) => {
  try {
    const orgId = req.params.id;

    if (req.user.organisationId !== orgId) {
      return res.status(403).json({ message: "Forbidden: Cannot access these subscriptions" });
    }

    const subscriptions = await prisma.subscription.findMany({
      where: { organisationId: orgId },
      include: {
        user: {
          select: { name: true, email: true },
        },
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
