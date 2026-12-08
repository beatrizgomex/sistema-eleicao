import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'br.com.eleicao.app',
  appName: 'Sistema de Eleição',
  webDir: 'www',
  server: {
    // A API do back é HTTP (sem HTTPS). O Android bloqueia HTTP por padrão; com isto o
    // `npx cap sync android` gera o network_security_config.xml que libera o tráfego.
    cleartext: true,
  },
  plugins: {
    // O back não configura CORS. Com o HTTP nativo, as chamadas do HttpClient saem pelo
    // Android e não passam pelas regras de CORS e de conteúdo misto do WebView.
    CapacitorHttp: {
      enabled: true,
    },
  },
};

export default config;
