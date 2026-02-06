const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const { checkAllowedIP, allowedIPs } = require("./middleware/ipCheck");

// Load env vars
dotenv.config();

// Connect to database

const http = require("http"); // Import http

const app = express();
const server = http.createServer(app); // Create server synchronously

// Middleware
app.use(cors());
app.use(checkAllowedIP); // Apply IP whitelist middleware globally

app.use(express.json({ limit: "50mb" })); // Increase limit for Base64 images
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/feed", require("./routes/feedRoutes"));
app.use("/api/chat", require("./routes/chatRoutes"));

app.get("/", (req, res) => {
  res.send("RVCE Connect API is running...");
});

const PORT = process.env.PORT;

connectDB().then(() => {
  server.listen(PORT, () => {
    console.log("server started on port:", PORT);
  });
});

const io = require("socket.io")(server, {
  pingTimeout: 60000,
  cors: {
    origin: "*",
    credentials: true,
  },
});

io.on("connection", (socket) => {
  // Verify IP for socket connection
  const clientIp = socket.handshake.address;

  console.log("Connected to socket.io from", clientIp);

  socket.on("setup", (userData) => {
    socket.join(userData._id);
    console.log("User joined room:", userData._id);
    socket.emit("connected");
  });

  socket.on("join chat", (room) => {
    socket.join(room);
    console.log("User Joined Chat: " + room);
  });

  socket.on("new message", (newMessageRecieved) => {
    var chat = newMessageRecieved;

    if (!chat.otherUser) return console.log("chat.otherUser not defined");

    socket.in(chat.otherUser._id).emit("message received", newMessageRecieved);
  });

  socket.off("setup", () => {
    console.log("USER DISCONNECTED");
    socket.leave(userData._id);
  });
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});
