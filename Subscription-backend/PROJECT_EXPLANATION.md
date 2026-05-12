# Subscription Management API - Project Explanation

This document provides a comprehensive explanation of the `subdub` Subscription Management API project. It covers the project's folder structure, core functionalities, business logic, and the underlying technology stack used to build it.

## 1. Technology Stack

The project relies on a modern Node.js and Express backend stack with several specialized services:

- **Node.js & Express.js**: The core runtime and web framework for building the RESTful API endpoints.
- **MongoDB & Mongoose**: MongoDB acts as the primary NoSQL database, while Mongoose provides the Object Data Modeling (ODM) layer to define strictly-typed schemas for Users and Subscriptions.
- **Upstash Workflow (`@upstash/workflow`)**: A specialized serverless workflow runner. It is used to handle long-running, scheduled background tasks—specifically, sending automated email reminders days before a subscription renews.
- **Arcjet (`@arcjet/node`)**: A security layer used as an Express middleware to enforce rate limiting and protect the application against malicious bot traffic.
- **JSON Web Tokens (JWT) & bcryptjs**: Used for secure user authentication, password hashing, and protecting private API routes.
- **Nodemailer**: Used alongside an SMTP service to send out the actual reminder emails to users.

---

## 2. Folder Structure

The project follows a standard Model-View-Controller (MVC) -like pattern for an API, organizing concerns into separate layers:

```text
/
├── app.js                 // Main entry point for the Express application.
├── config/                // Service configuration setups (Arcjet, Env vars, Nodemailer, Upstash).
├── controllers/           // Business logic for each route (Auth, Subscription, User, Workflow).
├── database/              // Database connection logic (MongoDB setup).
├── middlewares/           // Express middlewares for security and error handling.
├── models/                // Mongoose database schemas.
├── routes/                // Express router definitions that map URLs to controller functions.
└── utils/                 // Helper/utility functions (e.g., email sending logic).
```

### Folder Deep Dive
- **`config/`**: Centralizes environment variable handling (`env.js`) to ensure all necessary API keys and secrets are present before the app boots.
- **`middlewares/`**: Contains `arcjet.middleware.js` to block bots and limit request rates, `auth.middleware.js` to ensure incoming requests have valid JWTs, and an `error.middleware.js` for centralized error handling.
- **`models/`**: Defines the shape of the data. For example, `subscription.models.js` contains pre-save hooks that automatically calculate a subscription's renewal date based on its frequency.

---

## 3. Core Functionalities

This application serves as a backend engine for tracking user subscriptions and automating email reminders to alert users of upcoming payments. 

1. **User Authentication**: 
   - Standard registration and login flows.
   - Users are issued a JWT that they must pass in the `Authorization` header to interact with protected routes.
2. **Subscription Tracking**: 
   - Users can add their active subscriptions (e.g., Netflix, Spotify), specifying pricing, frequency (daily, weekly, monthly, yearly), and categories.
3. **Automated Reminders**: 
   - The standout feature of this system is the automated notification engine. Based on a subscription's renewal date, the system sends out warning emails 7, 5, 2, and 1 days before the charge occurs.

---

## 4. Key Logic & Implementation Details

### Mongoose Pre-Save Calculation (Subscription Model)
When a new subscription is created, the system calculates exactly when it will renew based on its `startDate` and `frequency`. 
In `subscription.models.js`, a `pre("save")` hook calculates the `renewalDate` dynamically. If the resulting renewal date is found to be in the past, the subscription is automatically marked as `inactive`. Let's look at the relevant portion conceptually:
- "monthly" frequency = `startDate` + 30 days.
- "yearly" frequency = `startDate` + 365 days.

### Arcjet Security Middleware
In `middlewares/arcjet.middleware.js`, the app intercepts incoming requests and runs an Arcjet decision check (`aj.protect()`). If the decision is `isDenied()`, the middleware intercepts the traffic immediately and responds with `429 Too Many Requests` (for rate limits) or `403 Access Denied` (for bot traffic), never letting malicious requests hit the main controllers.

### Upstash Asynchronous Background Workflow
This is the most complex logic in the app, found in `controllers/workflow.controller.js`. Because HTTP requests shouldn't stay open for days or weeks, the project utilizes Upstash Workflow to create durable executions.
1. The app invokes a workflow passing the new `subscriptionId`.
2. The workflow fetches the subscription from MongoDB.
3. It iterates over a predefined array of reminder days: `[7, 5, 2, 1]`.
4. For each interval, it calculates a `reminderDate` and uses `context.sleepUntil()`. This tells Upstash to "pause" and "wake up" the workflow on that specific date.
5. Once awakened, it pulls the user's email and triggers the `sendReminderEmail` logic. 

This mechanism allows the system to effortlessly schedule future events without needing to write complex CRON jobs or manage manual Redis queues.
