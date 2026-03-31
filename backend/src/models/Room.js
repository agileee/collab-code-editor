const mongoose = require("mongoose");

const RoomSchema = new mongoose.Schema(
{
  roomId: {
    type: String,
    required: true,
    unique: true
  },

  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },

  participants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  ],

  code: {
    type: String,
    default: ""
  },

  language: {
    type: String,
    default: "javascript"
  }

},
{
  timestamps: true
}
);

module.exports = mongoose.model("Room", RoomSchema);