require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const runCodeRoute = require("./routes/runCode");

const authMiddleware = require("./middleware/authMiddleware");
const editorSocket = require("./socket/editorSocket");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth",authRoutes);
app.use("/api/rooms",roomRoutes);
app.use("/api/run",runCodeRoute);

connectDB();

const server = http.createServer(app);

const io = new Server(server,{
  cors:{origin:"*"}
});

editorSocket(io);

app.get("/",(req,res)=>{
  res.send("Collaborative Editor Backend Running");
});

app.get("/api/protected",authMiddleware,(req,res)=>{
  res.json({
    message:"Protected route",
    user:req.user
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT,()=>{
  console.log(`Server running on port ${PORT}`);
});