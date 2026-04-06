import express from "express";
import dotenv from "dotenv";
import { databaseConnection } from "./database/connection.js";
import authRouter from "./modules/auth/auth.controller.js";
import usersRouter from "./modules/users/users.controller.js";
import categoriesRouter from "./modules/categories/categories.controller.js";
import subcategoriesRouter from "./modules/subcategories/subcategories.controller.js";
import productsRouter from "./modules/products/products.controller.js";
import cartRouter from "./modules/carts/cart.controller.js";
import ordersRouter from "./modules/orders/orders.controller.js";
import { Server } from "socket.io";
import http from "http";
import { setupSocket } from "./socket/socket.controller.js";

import staffRouter from "./modules/staff/staff.controller.js";
import attendanceRouter from "./modules/attendance/attendance.controller.js";
import salaryRouter from "./modules/salary/salary.controller.js";

dotenv.config();
export const bootstrab = async () => {
  const app = express();

  app.use(express.json());

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/users", usersRouter);
  app.use("/api/v1/categories", categoriesRouter);
  app.use("/api/v1/subcategories", subcategoriesRouter);
  app.use("/api/v1", productsRouter);
  app.use("/api/v1/cart", cartRouter);
  app.use("/api/v1", ordersRouter);

  app.use("/api/v1/admin/staff", staffRouter);
  app.use("/api/v1/staff", attendanceRouter);
  app.use("/api/v1/admin/staff", salaryRouter);

  await databaseConnection();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: "*",
    },
  });
  setupSocket(io);

  const port = process.env.PORT || 3000;
  server.listen(port, () => {
    console.log(`server running on port ${port}`);
  });
};
