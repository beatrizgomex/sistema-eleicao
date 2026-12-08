// Base (usada se nenhum fileReplacements do angular.json for aplicado).
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080',
  // Modo de desenvolvimento: manda X-Usuario-Id e X-Perfil para o back no perfil "dev"
  // e mostra no login o atalho "Entrar sem login". Só fica ligado no npm start (environment.development.ts).
  modoDev: false,
};
