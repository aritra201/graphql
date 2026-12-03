require('dotenv').config();

const port = process.env.PORT || 3005;

module.exports = {
    port,
    node_env: process.env.NODE_ENV || 'development',
    dbConfig: {
        host: process.env.DB_HOST || 'localhost',
        dialect: process.env.DB_DIALECT || 'postgres',
        database: process.env.DB_NAME || 'mydatabase',
        username: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'mypassword',
        logging: process.env.DB_LOGGING === 'true',
        port: process.env.DB_PORT || 5432,
        // DB_SYNC=yes or DB_SYNC=true to sync (requires CREATE on schema)
        sync: process.env.DB_SYNC === 'yes' || process.env.DB_SYNC === 'true',
        // DB_ALTER=true or DB_ALTER=yes adds/modifies columns on sync (requires ALTER on schema)
        alter: process.env.DB_ALTER === 'true' || process.env.DB_ALTER === 'yes',

    },
    authConfig: {
        JWT_SECRET: process.env.JWT_SECRET || 'graphql-secret-aljQW@*^$#@98',
        JWT_SECRET_REFRESH: process.env.JWT_SECRET_REFRESH || 'graphql-secret-aljQW@*^$#@98',
        JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY,
        JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY,
    },

};
