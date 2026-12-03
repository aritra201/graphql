const typeDefs = `#graphql
  type Book {
    id: ID!
    title: String!
    author: String!
    publishedYear: Int
    createdAt: String
    updatedAt: String
  }

  type Query {
  books: [Book!]!
    book(id: ID!): Book
  }
`;

module.exports = typeDefs;