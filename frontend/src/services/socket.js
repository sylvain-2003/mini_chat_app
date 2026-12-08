import { io } from "socket.io-client";

const SOCKET_URL = "https://mini-chat-app-koi7.onrender.com";

export const socket = io(SOCKET_URL, {
  autoConnect: false,
});