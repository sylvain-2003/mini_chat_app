import { io } from "socket.io-client";

const SOCKET_URL = "http://10.0.10.138:5000";

export const socket = io(SOCKET_URL, {
  autoConnect: false,
});