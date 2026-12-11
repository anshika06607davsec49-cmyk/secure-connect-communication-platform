const EventEmitter = require("events");

class AppEvents extends EventEmitter {}
const appEvents = new AppEvents();

appEvents.on("user:registered", (user) => {
  console.log(`[event] New user registered: ${user.username} (${user._id})`);
});

appEvents.on("user:loggedIn", (user) => {
  console.log(`[event] User logged in: ${user.username}`);
});

appEvents.on("note:created", (note) => {
  console.log(`[event] Note "${note.title}" created by ${note.owner}`);
});

module.exports = appEvents;