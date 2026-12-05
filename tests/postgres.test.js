const net = require("node:net");

test("PostgreSQL service is reachable in CI", async () => {
  if (!process.env.DATABASE_URL && process.env.CI !== "true") {
    return;
  }

  expect(process.env.DATABASE_URL).toBeTruthy();
  const databaseUrl = new URL(process.env.DATABASE_URL);

  await new Promise((resolve, reject) => {
    const socket = net.createConnection({
      host: databaseUrl.hostname,
      port: Number(databaseUrl.port) || 5432,
    });
    const timeout = setTimeout(() => {
      socket.destroy();
      reject(new Error("Timed out connecting to PostgreSQL"));
    }, 5000);

    socket.once("connect", () => {
      clearTimeout(timeout);
      socket.end();
      resolve();
    });
    socket.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
  });
});