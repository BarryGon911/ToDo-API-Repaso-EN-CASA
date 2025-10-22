// graphql/schema.js — sin graphql-tag
const typeDefs = `#graphql
  type Todo {
    id: ID!
    title: String!
    done: Boolean!
  }

  type Query {
    health: String!
    todos: [Todo!]!
  }

  type Mutation {
    addTodo(title: String!, done: Boolean = false): Todo!
  }
`;
export default typeDefs;
