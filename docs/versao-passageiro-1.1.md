# Vamo passageiro 1.1

## Decisões aplicadas

- Região inicial: São José dos Campos e Jacareí.
- Receita da plataforma: mensalidade do condutor, sem comissão por corrida e sem assinatura do passageiro.
- Pagamento da viagem: a definir, sem ativar Pix, cartão ou dinheiro arbitrariamente.
- Desenvolvimento do app de motorista e da gestão de sua mensalidade: etapa posterior.

## Experiência implementada

O início coloca a busca de destino na primeira tela. Navegação inferior tem nomes e ícones; o mapa ilustra o contexto sem ocupar o lugar da ação principal. O fluxo separa trajeto, categoria e revisão antes da confirmação.

Rascunho, data agendada, perfil local, favoritos, viagens e avaliações são persistidos no aparelho. A viagem guarda um snapshot independente do rascunho. O ciclo de demonstração tem estados explícitos e somente uma viagem pode estar ativa. Cancelamento e conclusão mantêm o registro no histórico. Reabrir a página recupera uma viagem em andamento.

A localização pontual é opcional, por ação do usuário, com alternativa de endereço manual. Não há rastreamento contínuo ou compartilhamento com motoristas. A ilustração não é um mapa navegável nem representa uma rota calculada.

Diálogos têm papel semântico, rótulo, contenção de foco e bloqueio do fundo. O comportamento do botão Voltar diferencia teclado, diálogo e etapa. A ajuda é local e não envia chamados ou mensagens.

## Validação

- 11 testes automatizados de domínio aprovados.
- 18 verificações de interface aprovadas no navegador do Android, incluindo ciclo completo, agendamento, histórico, cancelamento, favoritos, recuperação e renderização segura de texto.
- Layout verificado sem transbordamento horizontal em 360×780, 390×844, 768×1024 e 1280×900.
- Entrada de endereço também verificada com teclado aberto no Android: rodapé dentro da área visível, sem transbordamento horizontal.
- Compilação web e sincronização Capacitor aprovadas sem executar Gradle local.
- Os resultados locais estão em `artifacts/ux-redesign/`, ignorados pelo Git.

A validação de TalkBack não foi realizada. A solicitação nativa de localização e a instalação do novo APK dependem da compilação em nuvem e da revisão no aparelho.

## Distribuição de desenvolvimento

O build debug usa `com.vamo.app.preview` e o nome **Vamo Prévia**, preservando a instalação antiga. A assinatura é persistente, com keystore PKCS12 mantido em GitHub Secrets. O arquivo privado e sua senha não são adicionados ao Git nem ao artefato de download. O manifesto desativa backup do aplicativo para reduzir cópias automáticas dos dados locais da prévia. A assinatura de produção deverá ser independente.

## O que falta para operar viagens reais

A entrega fecha a experiência interativa do passageiro, mas ainda não é uma operação de transporte. São necessários autenticação e contas reais, servidor de viagens/cotações, lugares/mapas/rotas, disponibilidade e atribuição de condutores, notificações, atendimento, política de pagamento e integração com o app de motorista.

A elegibilidade do condutor por assinatura será controlada pelo servidor. Não é correto liberar motoristas a partir de uma variável do cliente ou descontar comissão por corrida para substituir a mensalidade.
