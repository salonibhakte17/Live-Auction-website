const mongoose = require("mongoose");

const auctionSchema = new mongoose.Schema({
  itemName: String,
  description: String,
  image: String,
  startingPrice: Number,
  highestBid: { type: Number, default: 0 },
  highestBidder: { type: String, default: "None" },
  endTime: Number
});

module.exports = mongoose.model("Auction", auctionSchema);