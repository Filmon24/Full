import express from "express";
import { PORT } from "./config/env.js";
import userRouter from "./routes/user.routes.js";
import subscriptionRouter from "./routes/subscription.routes.js";
import authRouter from "./routes/auth.routes.js";
import connectDB from "./database/prisma.js"; // ← changed
import errorMiddleware from "./middlewares/error.middleware.js";
import cookieParser from "cookie-parser";
import arcjetMiddleware from "./middlewares/arcjet.middleware.js";
import workflowRouter from "./routes/workflow.route.js";
import organisationRouter from "./routes/organisation.routes.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
// app.use(arcjetMiddleware);

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/subscriptions", subscriptionRouter);
app.use("/api/v1/workflows", workflowRouter);
app.use("/api/v1/organisations", organisationRouter);

app.use(errorMiddleware);

console.log("DATABASE_URL:", process.env.DATABASE_URL);
console.log("NODE_ENV:", process.env.NODE_ENV);

console.log("PORT from env:", process.env.PORT);
console.log("NODE_ENV:", process.env.NODE_ENV);

app.get("/", (req, res) => {
  res.send("Welcome Fili to the Subscription Service!");
});

app.listen(PORT, "0.0.0.0", async () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  try {
    await connectDB();
    console.log("Database connected successfully");
  } catch (error) {
    console.log("Error connecting to database", error);
  }
});

export default app;
