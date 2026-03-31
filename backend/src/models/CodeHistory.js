const mongoose = require("mongoose");

const CodeHistorySchema = new mongoose.Schema(
{
  roomId: {
    type: String,
    required: true
  },

  code: {
    type: String,
    required: true
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }

},
{
  timestamps: true
}
);

module.exports = mongoose.model("CodeHistory", CodeHistorySchema);