const path = require('path');
const { createServer } = require('http');
const express = require('express');
const { Server } = require('socket.io');
const scoreboard = require('./services/scoreboard.service');

const app = express();
const server = createServer(app); // Socket.IO needs the HTTP server, not the Express app
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

function buildBoard() {
  return { viewers: io.of('/').sockets.size, ...scoreboard.getBoard() };
}

function updateEveryone() {
  io.emit('board:update', buildBoard());
}

io.on('connection', (socket) => {
  console.log(`Viewer connected (${io.of('/').sockets.size} online)`);
  updateEveryone(); 
nt.
  socket.on('team:join', (name, reply) => {
    if (typeof reply !== 'function') return;
    if (socket.data.teamKey) return reply({ ok: false, message: 'You have already joined.' });

    const result = scoreboard.joinTeam(name);
    reply({ ok: result.ok, name: result.name, message: result.message });

    if (result.ok) {
      socket.data.teamKey = result.key;
      console.log(`Team joined: ${result.name}`);
      updateEveryone();
    }
  });

  
  socket.on('flag:submit', (challengeId, flag, reply) => {
    if (typeof reply !== 'function') return;

    const result = scoreboard.submitFlag(socket.data.teamKey, challengeId, flag);
    reply({ ok: result.ok, message: result.message });

    if (result.ok) {
      console.log(`Solve: ${result.solve.team} -> ${result.solve.challenge} (+${result.solve.points})`);
      io.emit('solve:announce', result.solve);
      updateEveryone();
    }
  });

  socket.on('disconnect', () => {
    scoreboard.leaveTeam(socket.data.teamKey);
    console.log(`Viewer disconnected (${io.of('/').sockets.size} online)`);
    updateEveryone();
  });
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
