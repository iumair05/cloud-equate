const { createProxyMiddleware } = require('http-proxy-middleware');

const SERVER_URL = process.env.SERVER_URL ?? 'http://localhost:4001'

module.exports = function(app) {
  app.use('/graphql', createProxyMiddleware({
    target: SERVER_URL,
  }));
};
