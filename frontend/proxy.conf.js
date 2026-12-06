// Só para desenvolvimento no PC (ionic serve): encaminha /api/* para o back em localhost:8080.
// Assim o navegador acha que front e back são a mesma origem e o CORS não atrapalha.
module.exports = {
  '/api': {
    target: 'http://localhost:8080',
    secure: false,
    pathRewrite: { '^/api': '' },
    configure: (proxy) => {
      // Tira o Origin para o Spring não tratar a chamada como cross-origin.
      proxy.on('proxyReq', (proxyReq) => proxyReq.removeHeader('origin'));
    },
  },
};
