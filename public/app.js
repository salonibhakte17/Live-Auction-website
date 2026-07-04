const socket = io();
let auctions = [];

function format(ms){
  const d = Math.floor(ms/86400000);
  const h = Math.floor((ms%86400000)/3600000);
  const m = Math.floor((ms%3600000)/60000);
  const s = Math.floor((ms%60000)/1000);
  return `${d}d ${h}h ${m}m ${s}s`;
}

socket.on("init", data=>{
  auctions = data;
  render();
});

socket.on("newAuction", a=>{
  auctions.push(a);
  render();
});

socket.on("updateBid", a=>{
  const i = auctions.findIndex(x=>x._id==a._id);
  auctions[i]=a;
  render();
});

socket.on("tick", data=>{
  data.forEach(a=>{
    const el = document.getElementById("t"+a._id);
    if(el){
      el.innerHTML = "Ends in: " + format(a.endTime - Date.now());
    }
  });
});

function render(){

  const list = document.getElementById("list");
  list.innerHTML = "";

  auctions.forEach(a=>{
    list.innerHTML += `
    <div class="card">
      <img src="${a.image}">
      <h3>${a.itemName}</h3>
      <p>${a.description}</p>

      <p id="t${a._id}"></p>

      <p>₹${a.highestBid}</p>
      <p>${a.highestBidder}</p>

      <input id="n${a._id}" placeholder="Name">
      <input id="b${a._id}" type="number" placeholder="Bid">

      <button onclick="bid('${a._id}')">Bid</button>
    </div>`;
  });
}

function addAuction(){
  socket.emit("addAuction",{
    itemName: document.getElementById("name").value,
    description: document.getElementById("desc").value,
    image: document.getElementById("img").value,
    startingPrice: document.getElementById("price").value,
    duration: document.getElementById("duration").value
  });
}

function bid(id){
  socket.emit("bid",{
    id,
    name: document.getElementById("n"+id).value,
    bid: Number(document.getElementById("b"+id).value)
  });
}

function reset(){
  socket.emit("reset");
}