# Vamo

Protótipo responsivo de um aplicativo de corridas, em português.

## Produto e evolução

- [Auditoria funcional e plano de amadurecimento](docs/auditoria-uber-vamo-2026-12-30.md): evidências observadas, problemas encontrados no código, prioridades e critérios de aceite. A cobertura da referência depende da navegação autorizada no aparelho; consulte o estado da auditoria no documento.

## Executar

```sh
npm install
npm run dev
```

Abra o endereço exibido pelo Vite. Para gerar a versão de produção, execute `npm run build`.

## Funcionalidades

- Escolha de partida e destino, com sugestões locais.
- Categorias Vamo, Comfort e Electric.
- Seleção ilustrativa de pagamento e agendamento.
- Simulação de motorista a caminho.
- Mapa vetorial ilustrativo com zoom.
- Layout adaptado para celular e computador.

O protótipo não usa geolocalização, rotas reais, cobrança ou motoristas reais. Os dados são de demonstração e não persistem após recarregar. O cálculo de tarifas, autenticação, mapas reais, pagamentos e conexão entre passageiros e motoristas exigem integração com serviços e backend.

## Aplicativo Android

O projeto Android fica em `android/` e usa Capacitor 8. Nome: **Vamo**. Identificador: `com.vamo.app`. Compatibilidade mínima: Android 7 (API 24). As telas, o mapa ilustrativo e as fontes são incluídos no APK e abrem offline.

Pré-requisitos: Node.js 22+, JDK 21, Android SDK Platform 36, Build Tools 36.0.0 e Platform Tools. É possível instalar esses componentes pelo Android Studio. Configure `JAVA_HOME` e `ANDROID_HOME` se suas ferramentas estiverem em diretórios personalizados.

```sh
# Compilar a interface, sincronizar e gerar o APK de teste
npm run android:build

# Listar celulares conectados
npm run android:devices

# Instalar/atualizar o APK e abrir no aparelho conectado
npm run android:install
```

O APK de teste é gerado em `artifacts/vamo-debug.apk`. No celular, habilite as opções do desenvolvedor e a depuração USB. Conecte um cabo com transferência de dados, desbloqueie a tela e aceite a autorização de depuração exibida pelo Android. Caso haja vários dispositivos, defina `ANDROID_SERIAL` antes de instalar.

No Linux, se um Xiaomi aparecer como `no permissions`, instale a regra USB fornecida:

```sh
sudo install -m 0644 scripts/51-vamo-android.rules /etc/udev/rules.d/51-vamo-android.rules
sudo udevadm control --reload-rules
```

Desconecte e reconecte o cabo após aplicar a regra. Ela concede acesso ao aparelho Xiaomi para o usuário da sessão local e para o grupo `plugdev`.

Após alterar o código, execute novamente `npm run android:build` e `npm run android:install`. A instalação com `-r` atualiza o app existente. Para abrir o projeto no Android Studio, use `npm run android:open`.

Este APK usa assinatura de depuração para desenvolvimento. Publicação na Play Store exige configuração de assinatura de produção, um identificador definitivo e preparação de um Android App Bundle. Não guarde chaves de produção no repositório.

## Gerar APK no GitHub sem compilar no computador

O fluxo `.github/workflows/android-apk.yml` compila o aplicativo nos servidores do GitHub Actions. Ele configura Node.js, Java e o Android SDK, gera um APK de teste, verifica sua assinatura e disponibiliza o arquivo para download por 14 dias.

1. Envie o código-fonte deste projeto para um repositório no GitHub, incluindo a pasta oculta `.github` e a pasta `android`. Não envie `node_modules`, `dist`, `artifacts` ou as pastas `build` e `.gradle`.
2. Na página do repositório, abra **Actions → Gerar APK Android → Run workflow**. O fluxo também executa quando há um push para `main` ou `master`. Para o botão manual aparecer, o arquivo precisa estar na branch padrão do repositório.
3. Aguarde a execução ficar verde. Abra a execução e, em **Artifacts**, baixe **vamo-android-debug**.
4. Extraia o ZIP e abra `vamo-debug.apk` no seu Android. Autorize a instalação pelo navegador ou gerenciador de arquivos se o Android solicitar.

O USB não é necessário para baixar e instalar manualmente. A execução em nuvem precisa estar habilitada e ter cota disponível na sua conta do GitHub. O fluxo usa uma chave de depuração temporária; APKs de execuções diferentes podem exigir desinstalar a versão anterior devido à mudança de assinatura, apagando seus dados locais. Antes de distribuir atualizações estáveis, configure uma chave persistente em GitHub Secrets.

A configuração pode ser inspecionada localmente, mas a compilação remota só é validada após uma execução no GitHub. Nenhuma publicação de código ou execução remota é feita apenas por criar este arquivo.
