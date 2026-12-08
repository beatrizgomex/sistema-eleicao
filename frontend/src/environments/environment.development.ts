// ionic serve (navegador do computador)
export const environment = {
  production: false,
  apiUrl: '/api',
  // Manda X-Usuario-Id e X-Perfil em toda requisição (back rodando com o perfil "dev")
  // e mostra no login o atalho "Entrar sem login" para testar as telas de cada perfil.
  modoDev: true,
};
