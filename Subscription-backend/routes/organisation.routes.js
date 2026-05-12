import { Router } from "express";
import authorize, { requireRole } from "../middlewares/auth.middleware.js";
import {
  createOrganisation,
  inviteUser,
  getOrgSubscriptions,
} from "../controllers/organisation.controller.js";

const organisationRouter = Router();

organisationRouter.post("/", authorize, createOrganisation);
organisationRouter.post("/:id/invite", authorize, requireRole("admin"), inviteUser);
organisationRouter.get("/:id/subscriptions", authorize, getOrgSubscriptions);

export default organisationRouter;
