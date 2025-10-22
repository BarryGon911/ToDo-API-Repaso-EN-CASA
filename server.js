// server.js — Node 22 + ESM + Apollo Server v5 + Swagger + Express 5
import "dotenv/config";
import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger.json" with { type: "json" }; // Node 22 JSON import

import routes from "./src/routes/index.js";
import connectDB from "./src/config/database.js";

import { ApolloServer } from "@apollo/server";
// ✅ Express 5 usa este paquete (no @as-integrations/express4)
import { expressMiddleware } from "@as-integrations/express5";

import typeDefs from "./graphql/schema.js";
import resolvers from "./graphql/resolvers.js";

// Conexión DB (si tu función retorna promesa)
await connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// -------------------- REST --------------------
app.use("/api", routes);

const todos = [
  { id: "1", title: "Primer todo", done: false },
  { id: "2", title: "Segundo todo", done: true }
];

app.get("/", (_req, res) => res.send("Your API is working just fine!"));
app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.get("/todos", (_req, res) => res.json(todos));
app.post("/todos", (req, res) => {
  const { title, done = false } = req.body || {};
  if (!title) return res.status(400).json({ error: "Title is required" });
  const id = String(Date.now());
  const todo = { id, title, done };
  todos.push(todo);
  return res.status(201).json(todo);
});
app.get("/todos/:id", (req, res) => {
  const todo = todos.find((t) => t.id === req.params.id);
  if (!todo) return res.status(404).json({ error: "No encontrado" });
  return res.json(todo);
});

// -------------------- Swagger --------------------
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// -------------------- GraphQL (Apollo v5 + Express 5) --------------------
const apollo = new ApolloServer({ typeDefs, resolvers });
await apollo.start();

app.use(
  "/graphql",
  cors(),
  express.json(),
  expressMiddleware(apollo, {
    context: async ({ req }) => ({ todos, user: req.user ?? null }),
  })
);

// --------------------
app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
  console.log(`Swagger UI        http://localhost:${PORT}/docs`);
  console.log(`GraphQL endpoint  http://localhost:${PORT}/graphql`);
});
