"use strict";

import express from "express";
import swaggerUi from "swagger-ui-express";
import swaggerDocument from "./swagger.json" assert { type: "json" };
import routes from "./src/routes/index.js";
import { ApolloServer } from "@apollo/server";

import dotenv from "dotenv";
dotenv.config();

import connectDB from "./src/config/database.js";
connectDB();

const app = express();
app.use(express.json());
app.use("/api", routes);

const PORT = process.env.PORT || 3000;

// --- Swagger UI en /docs ---
app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));
const todos = [
  { id: "1", title: "Primer todo", done: false },
  { id: "2", title: "Segundo todo", done: true }
];

app.get("/", (_req, _res) => {
    _res.send("Your API is working just fine!");  
})

app.get("/health", (_req, _res) => _res.json({status: "ok"}));

app.get("/todos", (_req, _res) => _res.json(todos));

app.post("/todos", (_req, _res) => {
  const { title, done = false } = _req.body || {};
  if (!title) return _res.status(400).json({error: "Title is required"});
  const id = String(Date.now());
  const todo = { id, title, done };
  todos.push(todo);
  return _res.status(201).json(todo);
});

app.get("/todos/:id", (_req, _res) => {
  const todo = todos.find(t => t.id === _req.params.id);
  if (!todo) return _res.status(404).json({ error: "No encontrado" });
  return _res.json(todo);
});

// --------------------
// GraphQL (Apollo v5)
// --------------------
const apollo = new ApolloServer({typeDefs, resolvers});
await apollo.start();

app.use(
  "/graphql",
  cors(),
  express.json(),
  expressMiddleware(apollo, {
    // @ts-ignore
    context: async ({ _req }) => {
      return { todos, user: _req.user ?? null };
    },
  })
);

app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
  console.log(`Swagger UI en     http://localhost:${PORT}/docs`);
  console.log(`GraphQL Playground (via plugin) en /graphql`);
});

/**
 * @param {ApolloServer<import("@apollo/server").BaseContext>} _apollo
 * @param {{ 
// @ts-ignore
context: ({ _req }: { _req: any; }) => Promise<{ todos: { id: string; title: string; done: boolean; }[]; user: any; }>; }} arg1
 */
function expressMiddleware(_apollo, arg1) {
  throw new Error("Function not implemented.");
}