# Como gerar o APK Android do Sistema de Eleição

Este guia explica, passo a passo, como transformar o frontend Ionic em um aplicativo Android (APK) usando o Capacitor. Ele foi escrito para qualquer integrante do grupo, mesmo quem nunca mexeu com Android.

> **Resumo do que acontece:** o Angular é compilado para a pasta `www/`. Depois, o Capacitor copia essa pasta para dentro do projeto Android (`android/`). Por fim, o Android Studio (com o Gradle) empacota tudo em um arquivo `.apk`, que pode ser instalado em um celular.

## Identificadores do aplicativo

| Item | Valor | Onde fica |
|---|---|---|
| Nome exibido no celular | Sistema de Eleição | `capacitor.config.ts` e `android/app/src/main/res/values/strings.xml` |
| Identificador do app (`applicationId`) | `br.com.eleicao.app` | `capacitor.config.ts` e `android/app/build.gradle` |
| Versão mínima do Android | 8.0 (API 26) | `android/variables.gradle` |

Se o identificador for alterado, o aplicativo passa a ser tratado como um app novo pelo celular. Por isso, mude-o apenas se o grupo decidir isso antes da entrega.

---

## 1. Pré-requisitos

Você precisa de:

1. **Android Studio** (versão recente), baixado em https://developer.android.com/studio.
2. **Android SDK**, instalado pelo próprio Android Studio durante a configuração inicial. No macOS, o caminho padrão é `~/Library/Android/sdk`.
3. **Java (JDK)**. O Android Studio já traz um JDK embutido, então normalmente você não precisa instalar nada separado. Se o terminal pedir um Java próprio, use o JDK 17 ou superior.
4. **Node.js e npm**, para instalar as dependências do frontend.

Antes do primeiro build, instale as dependências do frontend:

```bash
cd frontend
npm install
```

> **Atenção:** o `npm install` mostra avisos sobre scripts de instalação bloqueados (`esbuild`, `lmdb`, `fsevents` etc.). Esses avisos já existiam antes do Android e não impedem o build web.

---

## 2. Abrir o projeto Android

Existem duas formas:

**Opção A (pelo terminal):**

```bash
cd frontend
npx cap open android
```

**Opção B (pelo Android Studio):**

1. Abra o Android Studio.
2. Escolha **Open** e selecione a pasta `frontend/android`.
3. Aguarde a barra inferior mostrar **Gradle sync finished**. Na primeira vez, isso pode levar vários minutos, porque o Gradle baixa as bibliotecas.

> **Dica:** não abra a pasta `frontend` inteira no Android Studio para gerar o APK. Abra sempre a pasta `frontend/android`.

---

## 3. Sincronizar o Capacitor após mudanças

Sempre que o código Angular mudar, é preciso atualizar o projeto Android. Use estes dois comandos, nesta ordem, dentro da pasta `frontend`:

```bash
npm run build
npx cap sync android
```

- `npm run build` compila o Angular e gera a pasta `www/`.
- `npx cap sync android` copia a pasta `www/` para o projeto Android e atualiza a configuração do Capacitor.

Depois do sync, o Android Studio costuma pedir para sincronizar o Gradle. Aceite a sincronização.

Também é preciso sincronizar quando você altera o `capacitor.config.ts`, como o nome do app ou o `appId`.

---

## 4. Gerar o APK de debug (para testes)

O APK de debug serve para testar o app no seu celular ou no emulador. Ele não precisa de assinatura especial.

**Pelo Android Studio:**

1. Confirme que o Gradle sincronizou sem erros.
2. No menu, vá em **Build > Build App Bundle(s) / APK(s) > Build APK(s)**.
3. Espere a mensagem **Build finished**. Clique em **locate** para abrir a pasta.

O arquivo gerado fica em:

```
frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

**Pelo terminal (depois do sync):**

```bash
cd frontend/android
./gradlew assembleDebug
```

Para instalar no celular, copie o `app-debug.apk` para o aparelho e abra o arquivo. Pode ser preciso permitir a instalação de apps de fontes desconhecidas.

---

## 5. Gerar o APK assinado (para entrega)

Um APK de entrega precisa ser assinado com uma chave própria, chamada **keystore**. Essa chave identifica quem gerou o app. Por isso ela deve ser guardada com cuidado.

1. No Android Studio, vá em **Build > Generate Signed App Bundle / APK**.
2. Escolha **APK** e clique em **Next**.
3. Na primeira vez, clique em **Create new...** para criar a keystore:
   - Escolha um caminho **fora da pasta do projeto**, por exemplo `~/keystores/eleicao.jks`.
   - Defina senha, alias e os dados do certificado.
4. Guarde a keystore e as senhas em local seguro. **Se perder a keystore, não será possível atualizar o app depois.**
5. Escolha a variante **release** e marque as assinaturas que o Android Studio sugerir.
6. Clique em **Finish** e aguarde o build.

O arquivo assinado fica em:

```
frontend/android/app/release/app-release.apk
```

> **Não envie a keystore para o repositório Git.** Os arquivos `*.jks` e `*.keystore` estão comentados no `android/.gitignore`. Antes de commitar, confirme que eles não aparecem no `git status`.

---

## 6. Principais problemas e como resolver

### 6.1. Gradle não consegue baixar as dependências (erro de certificado SSL)

Mensagem típica: `PKIX path building failed` ou `unable to find valid certification path`.

Isso acontece em redes corporativas, em que um proxy troca o certificado HTTPS. O sistema operacional confia nele, mas o Java não.

Use uma destas soluções, em ordem:

1. **Configure o proxy no Android Studio:** vá em **Settings > Build, Execution, Deployment > Gradle** (ou **Settings > HTTP Proxy**) e preencha o endereço do proxy da empresa. Depois clique em **Sync Project with Gradle Files**.
2. **Importe o certificado da empresa no Java:** peça à TI o arquivo do certificado raiz (`.crt` ou `.cer`) e rode, com o caminho ajustado:

   ```bash
   keytool -importcert -cacerts -alias empresa-ca -file /caminho/do/certificado.crt -storepass changeit
   ```

   Depois, reinicie o Android Studio.
3. **Gere o APK pelo Android Studio** (seção 4), que costuma usar a configuração de rede do próprio IDE.

> **Não desative a verificação SSL** (por exemplo, com `-Dcom.sun.net.ssl.checkRevocation=false` ou `trustAll`). Isso deixa a conexão insegura e não deve ser usado no projeto.

Se o download do Gradle falhou pela metade, apague a pasta `~/.gradle/wrapper/dists/gradle-9.8.2-all` e tente de novo. Ela guarda arquivos incompletos (`.part` e `.lck`).

### 6.2. SDK não encontrado

Mensagem típica: `SDK location not found` ou `ANDROID_HOME is not set`.

- Confirme que o SDK está instalado em **Settings > Languages & Frameworks > Android SDK**.
- O arquivo `frontend/android/local.properties` precisa indicar o caminho do SDK, por exemplo:

  ```
  sdk.dir=/Users/seu-usuario/Library/Android/sdk
  ```

  Esse arquivo é gerado pelo Android Studio, é específico de cada máquina e **não deve ser commitado**.

### 6.3. Versão do Java incompatível

Se o Gradle reclamar da versão do Java, use **File > Settings > Build, Execution, Deployment > Build Tools > Gradle > Gradle JDK** e escolha o JDK embutido do Android Studio (`jbr`).

### 6.4. Tela branca ou app que não carrega o conteúdo

Quase sempre o `sync` foi esquecido. Rode `npm run build` e `npx cap sync android` de novo e gere outro APK.

### 6.5. Mudança no Angular não aparece no celular

O APK leva a versão do código no momento do build. Refaça o passo 3 (sync) e depois gere o APK novamente.

### 6.6. Mudança no `applicationId` ou no nome do app

Se o identificador mudar, o celular instala o app como um aplicativo diferente. Desinstale a versão antiga antes de testar a nova.

---

## 7. Checklist rápido antes de entregar

- [ ] `npm run build` sem erros.
- [ ] `npx cap sync android` executado após a última mudança.
- [ ] Gradle sincronizado no Android Studio.
- [ ] APK assinado gerado em `android/app/release/`.
- [ ] Keystore e senhas guardadas fora do repositório.
- [ ] APK testado em um celular ou emulador.
