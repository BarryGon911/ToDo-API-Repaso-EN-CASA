// graphql/resolvers.js — usa el array "todos" que inyectas en context desde server.js
export default {
  Query: {
    health: () => "ok",
    todos: (_parent, _args, { todos }) => todos,
  },
  Mutation: {
    addTodo: (_parent, { title, done }, { todos }) => {
      if (!title || typeof title !== "string") {
        throw new Error("Title is required");
      }
      const todo = { id: String(Date.now()), title, done: !!done };
      todos.push(todo);
      return todo;
    },
  },
};
