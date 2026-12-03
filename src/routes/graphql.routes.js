const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const typeDefs = require('../graphql/typeDefs');
const resolvers = require('../graphql/resolvers');
const { node_env } = require('../config/config');

async function attachGraphQL(router) {
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    // Apollo 4 enables CSRF checks by default; relax in dev for Postman / simple clients
    csrfPrevention: node_env === 'production',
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