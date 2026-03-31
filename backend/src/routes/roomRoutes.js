const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createRoom,
  joinRoom,
  getRoom
} = require("../controllers/roomController");


router.post("/create", authMiddleware, createRoom);

router.post("/join/:roomId", authMiddleware, joinRoom);

router.get("/:roomId", authMiddleware, getRoom);

module.exports = router;