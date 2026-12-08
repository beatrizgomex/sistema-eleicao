// Build de produção / APK. Troque pelo IP da máquina que roda o back (ipconfig > IPv4).
export const environment = {
  production: true,
  apiUrl: 'http://192.168.0.x:8080',
  // No APK o acesso é sempre pelo login de verdade (token JWT).
  modoDev: false,
};
