const initChatSocket = (io) => {
  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on("joinRoom", ({ room = "general", username = socket.id } = {}) => {
      socket.join(room);
      socket.data.username = username;
      socket.data.room = room;
      console.log(`${socket.id} joined room ${room}`);
      io.to(room).emit("systemMessage", `${username} joined room ${room}`);
    });

    socket.on("chatMessage", ({ room = "general", username, message } = {}) => {
      const sender = username || socket.data.username || socket.id;
      const targetRoom = room || socket.data.room || "general";
      if (!message) return;

      console.log(`[${targetRoom}] ${sender}: ${message}`);
      io.to(targetRoom).emit("chatMessage", {
        room: targetRoom,
        username: sender,
        message,
        timestamp: new Date().toISOString()
      });
    });

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};

export default initChatSocket;