import express from "express";
import http from "http";
import cors from "cors";
import { Server } from "socket.io";

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: "*" },
});

io.on("connection", (socket) => {
  console.log("Client ulandi:", socket.id);
  socket.on("new_user", ({ username, avatar }) => {
    socket.username = username;
    socket.avatar = avatar;

    socket.emit("salomlash", `Assalomu alaykum chatga xush kelibsiz ${username}`);
    socket.broadcast.emit("javob", {
      user: "CHAT",
      avatar: "✔",
      text: `${username} chatga qo'shildi!`
    });
  });

  socket.on("xabar", (text) => {
    io.emit("javob", {
      user: socket.username || "Noma'lum",
      avatar: socket.avatar || "?",
      text
    });
  });

  socket.on("typing", (isTyping) => {
    socket.broadcast.emit("typing", {
      user: socket.username,
      isTyping
    });
  });

  socket.on("disconnect", () => {
    if (socket.username) {
      io.emit("javob", { user: "CHAT", avatar: "CH", text: `${socket.username} chatdan chiqdi.❌` });
    }
  });
});

server.listen(4545, () => console.log("Server running on 4545"));
