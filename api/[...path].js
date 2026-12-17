import { createAppServer } from "../backend/src/server.js";

const app = createAppServer();

export default function handler(request, response) {
  app.emit("request", request, response);
}
