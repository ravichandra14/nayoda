import { Chat } from '../models/Chat.js';

export const socketHandler = (io) => {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join a Project Room for Chat
    socket.on('join_project', (projectId) => {
      socket.join(projectId);
      console.log(`User ${socket.id} joined project room: ${projectId}`);
    });

    // Handle incoming chat message
    socket.on('send_message', async ({ projectId, sender, senderId, text }) => {
      try {
        let chat = await Chat.findOne({ projectId });
        
        const newMessage = {
          sender,
          senderId,
          text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };

        if (chat) {
          chat.messages.push(newMessage);
          await chat.save();
        } else {
          chat = await Chat.create({
            projectId,
            messages: [newMessage]
          });
        }

        // Broadcast back to all sockets in the project room
        io.to(projectId).emit('receive_message', {
          projectId,
          message: chat.messages[chat.messages.length - 1]
        });

      } catch (error) {
        console.error('Socket message error:', error.message);
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
