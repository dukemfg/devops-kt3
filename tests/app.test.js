const { createApp } = require("../src/app");

let server;
let baseUrl;

beforeAll(async () => {
  server = createApp();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterAll(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }
      resolve();
    });
  });
});

test("GET / returns Wrong App", async () => {
  const response = await fetch(`${baseUrl}/`);
  const body = await response.text();
  expect(response.status).toBe(200);
  expect(body).toBe("Wrong App");
});

test("GET /health returns status ok JSON", async () => {
  const response = await fetch(`${baseUrl}/health`);
  const body = await response.json();
  expect(response.status).toBe(200);
  expect(body).toEqual({ status: "ok" });
});