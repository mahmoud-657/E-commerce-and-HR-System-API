import jwt from "jsonwebtoken";
import { messageModel } from "../database/model/message.model.js";

export const setupSocket = (io) => {
  io.on("connection", (socket) => {
    console.log("new client connected", socket.id);

    socket.on("authenticate", async (token) => {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        socket.user = decoded;
        socket.isAuthenticated = true;

        socket.emit("authenticated", {
          msg: "socket authenticated successfully",
          user: decoded,
        });
      } catch (error) {
        socket.emit("unauthorized", {
          msg: "invalid token",
        });
      }
    });

    socket.on("admin:send-offer", async (data) => {
      try {
        if (!socket.isAuthenticated || !socket.user) {
          return socket.emit("unauthorized", {
            msg: "please authenticate first",
          });
        }

        if (socket.user.role !== "admin") {
          return socket.emit("forbidden", {
            msg: "only admin can send offers",
          });
        }

        const newMessage = await messageModel.create({
          type: data.type,
          title: data.title,
          message: data.message,
          discountCode: data.discountCode,
          expiresAt: data.expiresAt,
        });

        io.emit("user:receive-offer", newMessage);
      } catch (error) {
        socket.emit("socket-error", {
          msg: error.message,
        });
      }
    });
    socket.on("disconnect", () => {
      console.log("client disconnected:", socket.id);
    });
  });
};
