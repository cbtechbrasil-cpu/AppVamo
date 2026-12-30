# Vamo

Aplicativo de passageiro para São José dos Campos e Jacareí, com UX móvel e identidade própria. A versão 1.1 permite testar a jornada completa de uma viagem simulada; operação real depende da conexão aos serviços e ao futuro aplicativo de motorista.

## Produto e evolução

- [Auditoria funcional e plano de amadurecimento](docs/auditoria-uber-vamo-2026-12-30.md): fluxos inspecionados no Android, 18 achados no Vamo, 11 reproduções de diagnóstico e 28 cenários de aceite. A auditoria cobre navegação e pré-confirmação; viagens e transações reais não foram executadas.
- [Definição do produto](docs/produto-vamo.md): mensalidade do motorista, sem comissão por corrida; pagamento da viagem ainda a definir.
- [Versão 1.1 do passageiro](docs/versao-passageiro-1.1.md): telas, testes, assinatura e limites da entrega.
- [Contrato proposto da API](docs/api-passageiro.md): integrações necessárias para ligar o cliente à operação real.

## Executar

```sh
npm install
npm run dev
```

Abra o endereço exibido pelo Vite. Para gerar a versão de produção, execute `npm run build`.

## Funcionalidades

- Início com pedido acessível e abas identificadas: Início, Viagens, Ajuda e Conta.
- Partida e destino separados do texto de busca, com exemplos da região e endereço manual confirmado.
- Localização pontual opcional do aparelho, com permissão e alternativa manual.
- Categorias Vamo, Conforto e Elétrico, com valores identificados como exemplos.
- Agendamento com data, horário e validação; revisão do pedido antes da confirmação.
- Simulação com procura, motorista a caminho, chegada, embarque, conclusão e cancelamento.
- Histórico persistente, detalhes, avaliação local, favoritos editáveis e perfil local.
- Ajuda contextual e diálogos com semântica, foco e contenção de teclado.
- Mapa vetorial ilustrativo, sem navegação GPS ou cálculo real de rota.

Os dados da prévia persistem no armazenamento local do aparelho. A localização é solicitada somente por ação do usuário, sem rastreamento contínuo. Autenticação, busca de lugares real, rotas, cotações, disponibilidade, notificações, pagamentos e atendimento operacional exigem integração com serviços e backend. O pagamento aparece como “A definir”, conforme decisão do proprietário. Nenhuma assinatura é cobrada do passageiro; a receita futura da plataforma será a mensalidade do motorista.

## Verificar

```sh
npm test
npm run build
```

Os testes de domínio cobrem consistência de dados, agendamento, duplicidade, estados de viagem, cancelamento e recuperação do armazenamento. A compilação web é leve; a compilação do APK deve usar o GitHub neste computador.

## Aplicativo Android

O projeto Android fica em `android/` e usa Capacitor 8. O build de desenvolvimento é **Vamo Prévia**, identificador `com.vamo.app.preview`; ele pode ser instalado ao lado do protótipo 1.0. A identidade de produção continua reservada como `com.vamo.app`. Compatibilidade mínima: Android 7 (API 24). Telas, ilustração do mapa e fontes são incluídas no APK e abrem offline.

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

Este APK usa uma assinatura persistente de desenvolvimento configurada por GitHub Secrets. Publicação na Play Store exige assinatura de produção e preparação de um Android App Bundle; não reutilize a chave da prévia para produção. Não guarde chaves ou senhas no repositório.

## Gerar APK no GitHub sem compilar no computador

O fluxo `.github/workflows/android-apk.yml` compila o aplicativo nos servidores do GitHub Actions. Ele configura Node.js, Java e o Android SDK, gera um APK de teste, verifica sua assinatura e disponibiliza o arquivo para download por 14 dias.

1. Envie o código-fonte deste projeto para um repositório no GitHub, incluindo a pasta oculta `.github` e a pasta `android`. Não envie `node_modules`, `dist`, `artifacts` ou as pastas `build` e `.gradle`.
2. Na página do repositório, abra **Actions → Gerar APK Android → Run workflow**. O fluxo também executa quando há um push para `main` ou `master`. Para o botão manual aparecer, o arquivo precisa estar na branch padrão do repositório.
3. Aguarde a execução ficar verde. Abra a execução e, em **Artifacts**, baixe **vamo-android-debug**.
4. Extraia o ZIP e abra `vamo-debug.apk` no seu Android. Autorize a instalação pelo navegador ou gerenciador de arquivos se o Android solicitar.

O USB não é necessário para baixar e instalar manualmente. A execução em nuvem precisa estar habilitada e ter cota disponível na conta do GitHub. O fluxo usa os segredos `VAMO_PREVIEW_KEYSTORE_B64` e `VAMO_PREVIEW_KEYSTORE_PASSWORD`, com um keystore PKCS12 e alias `vamo-preview`. Esses segredos já foram configurados no AppVamo. Preserve a mesma chave para atualizar a prévia sem apagar dados. Somente o APK é publicado como artefato; o keystore não é incluído.

Em outro repositório, configure seus próprios segredos antes de executar. Para um build local com a mesma assinatura, são necessárias as variáveis `VAMO_PREVIEW_KEYSTORE_PATH` e `VAMO_PREVIEW_KEYSTORE_PASSWORD`; sem elas o Gradle usa a assinatura local padrão, que não atualiza o APK da nuvem.

A configuração pode ser inspecionada localmente, mas a compilação remota só é validada após uma execução no GitHub. Nenhuma publicação de código ou execução remota é feita apenas por criar este arquivo.
