const user = JSON.parse(localStorage.getItem("user"));
if (!user) window.location.href = "/view/login.html";
const socket = io();
socket.emit("join_room", { room, username: user.username });
socket.emit("group_message", { room, from_user: user.username, message });
socket.on("group_message", (msg) => { /* append to chat box */ });
socket.on("room_history", (msgs) => { /* render list */ });
let typingTimeout;
$("#messageInput").on("input", () => {
  socket.emit("typing", { room, from_user: user.username, isTyping: true });
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socket.emit("typing", { room, from_user: user.username, isTyping: false });
  }, 700);
});

socket.on("typing", ({ from_user, isTyping }) => {
  $("#typingIndicator").text(isTyping ? `${from_user} is typing...` : "");
});
