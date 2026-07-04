require("dotenv").config();

const express = require("express");
const http = require("http");
const mongoose = require("mongoose");
const path = require("path");
const { Server } = require("socket.io");

const Auction = require("./models/Auction");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

let auctions = [];

/* LOAD */
async function load() {
  auctions = await Auction.find();
}
load();

/* SOCKET */
io.on("connection", (socket) => {

  socket.emit("init", auctions);

  socket.on("addAuction", async (data) => {

    const newAuction = {
      itemName: data.itemName || "No Name",
      description: data.description || "No Description",
      image: data.image || "",
      startingPrice: Number(data.startingPrice) || 0,
      highestBid: Number(data.startingPrice) || 0,
      highestBidder: "None",
      endTime: Date.now() + (Number(data.duration || 1) * 24 * 60 * 60 * 1000)
    };

    const saved = await Auction.create(newAuction);
    auctions.push(saved);

    io.emit("newAuction", saved);
  });

  socket.on("bid", async ({ id, name, bid }) => {

    const item = auctions.find(a => a._id == id);
    if (!item) return;

    if (Date.now() > item.endTime) return;

    if (bid > item.highestBid) {
      item.highestBid = bid;
      item.highestBidder = name;

      await Auction.updateOne(
        { _id: id },
        { highestBid: bid, highestBidder: name }
      );

      io.emit("updateBid", item);
    }
  });

  socket.on("reset", async () => {
    await Auction.deleteMany({});
    auctions = [];
    io.emit("init", auctions);
  });

});

/* LIVE TIMER */
setInterval(() => {
  io.emit("tick", auctions);
}, 1000);

/* AUTO PORT FIX */
server.listen(process.env.PORT, () => {
  console.log("Server running on port:", server.address().port);
});