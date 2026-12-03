const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const typeDefs = require('../graphql/typeDefs');
const resolvers = require('../graphql/resolvers');

async function attachGraphQL(router) {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
  });

  await server.start();

  router.use(
    '/graphql',
    expressMiddleware(server, {
      context: async ({ req }) => ({ req }),
    })
  );
}

module.exports = attachGraphQL;