const Room = require("../models/Room");



// CREATE ROOM
exports.createRoom = async (req, res) => {

  try {

    const roomId = Math.random().toString(36).substring(2, 10);

    const room = await Room.create({
      roomId,
      owner: req.user.userId,
      participants: [req.user.userId]
    });

    res.status(201).json(room);

  } catch (error) {

    res.status(500).json({ message: "Server error" });

  }

};



// JOIN ROOM
exports.joinRoom = async (req, res) => {

  try {

    const { roomId } = req.params;

    const room = await Room.findOne({ roomId });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (!room.participants.includes(req.user.userId)) {

      room.participants.push(req.user.userId);

      await room.save();

    }

    res.json(room);

  } catch (error) {

    res.status(500).json({ message: "Server error" });

  }

};



// GET ROOM
exports.getRoom = async (req, res) => {

  try {

    const { roomId } = req.params;

    const room = await Room.findOne({ roomId }).populate("participants", "username");

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(room);

  } catch (error) {

    res.status(500).json({ message: "Server error" });

  }

};