require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const GroupMessage = require("./models/GroupMessage");


const connectDB = require("./config/db");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(cors());
app.use(express.json());

// serve frontend
app.use("/view", express.static("view"));
app.use("/public", express.static("public"));

// routes
app.use("/api/auth", require("./routes/auth"));

const PORT = process.env.PORT || 3000;

// socket.io
io.on("connection", (socket) => {

  socket.on("join_room", async ({ room, username }) => {
    socket.join(room);

    // send last 30 messages when user joins
    const recent = await GroupMessage.find({ room }).sort({ date_sent: -1 }).limit(30);
    socket.emit("room_history", recent.reverse());
  });

  socket.on("send_message", async (data) => {
    // save to DB
    const saved = await GroupMessage.create({
      from_user: data.author,
      room: data.room,
      message: data.message
    });

    // broadcast saved message to room
    io.to(data.room).emit("receive_message", {
      author: saved.from_user,
      room: saved.room,
      message: saved.message,
      date_sent: saved.date_sent
    });
  });

  socket.on("typing", (data) => {
    socket.to(data.room).emit("show_typing", data);
  });
});


// connect DB
connectDB(process.env.MONGO_URI);

// test route
app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

