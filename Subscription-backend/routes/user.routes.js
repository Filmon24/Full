import { Router } from "express";
import { getUser, getUsers } from "../controllers/user.controller.js";
import authorize from "../middlewares/auth.middleware.js";

const userRouter = Router();

userRouter.get("/", getUsers);

userRouter.get("/:id", authorize, getUser);

userRouter.post("/", (req, res) => {
  res.json({ message: "Create a user" });
});

userRouter.put("/:id", (req, res) => {
  res.json({ message: `Update user ${req.params.id}` });
});

userRouter.delete("/:id", (req, res) => {
  res.json({ message: `Delete user ${req.params.id}` });
});

export default userRouter;
