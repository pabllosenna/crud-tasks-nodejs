import http from "node:http";

const server = http.createServer((req, res) => {
  res.writeHead(200).end("Hello World");
});

server.listen(3333);
