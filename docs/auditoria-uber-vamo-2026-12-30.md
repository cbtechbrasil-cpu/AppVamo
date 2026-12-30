# Auditoria funcional: referência Uber e evolução do Vamo

Data: 30/12/2026. Plataforma: Xiaomi com Android 13, tela física 720 × 1650. Uber instalado: 4.661.10004. Vamo: 1.0, código-base `bc01b7b`.

## Estado da auditoria e método

**Em andamento.** A tela inicial do Uber foi inspecionada no aparelho. A revisão estática do Vamo foi realizada. A exploração das demais telas depende da permissão de entrada por USB no Xiaomi ou da navegação manual pelo proprietário. Uma tentativa de toque retornou `INJECT_EVENTS`; isso é uma restrição do aparelho, não uma falha do Uber.

Classificação das evidências:

- **Observado:** visto diretamente na interface do aparelho.
- **Código:** comportamento identificado no código-fonte do Vamo; não equivale a uma execução de teste.
- **Proposto:** requisito para o Vamo, sem afirmar que corresponde à implementação interna do Uber.
- **Não verificado:** fluxo não percorrido, dependência não conectada ou etapa que exigiria uma viagem/transação real.

Capturas e árvores de interface ficam em `artifacts/audit-uber/`, fora do Git. Este relatório não reproduz endereços recentes, nome do passageiro, histórico pessoal ou dados financeiros da conta. A análise usa a navegação visível; não inspeciona tráfego privado, código interno ou controles de segurança do Uber.

## Conclusão preliminar

O Vamo é um protótipo visual instalável. Ainda não é um serviço de transporte operacional. A prioridade é tornar o fluxo coerente e persistente, com estados de viagem e confirmação explícita, antes de integrar localização, orçamento, motoristas e pagamentos.

O aprendizado inicial da referência é de organização da jornada: busca de destino em destaque, agendamento acessível na entrada, destinos recentes e navegação principal persistente. O Vamo deve desenvolver sua própria identidade visual e concentrar o primeiro lançamento no pedido de uma viagem.

## Cobertura da referência no aparelho

| Fluxo | Estado | Evidência e limite |
|---|---|---|
| Início | Observado | Busca de destino, atalho de agendamento, localização atual, caixa de entrada, dois itens recentes e navegação inferior. Captura `01-home`. |
| Catálogo na entrada | Observado | Atalhos para viagem, moto, entrega de itens e outro serviço. A disponibilidade operacional não foi testada. |
| Busca de destino | Pendente | Toque de entrada bloqueado pelo aparelho. |
| Seleção/ajuste da partida | Pendente | Só o acesso à localização atual foi visto na entrada. |
| Rotas, categorias e orçamento | Pendente | Não foi aberto um resultado de busca. |
| Agendamento | Pendente | Atalho visto; formulário e confirmação não percorridos. |
| Carteira e pagamento | Pendente | Nenhuma alteração de método ou transação realizada. |
| Atividade e detalhes de viagem | Pendente | Aba vista na entrada; lista e detalhes não percorridos. |
| Conta, configurações e ajuda | Pendente | Aba de conta vista; conteúdo não percorrido. |
| Busca de motorista, embarque e viagem | Não verificado | Depende de solicitar uma corrida real. |
| Cancelamento, cobrança, recibo e avaliação | Não verificado | Depende de uma viagem/transação real ou ambiente de testes autorizado. |
| Operação do motorista e administração | Não verificado | Sem acesso aos respectivos aplicativos e sistemas. |
| Rede ruim, localização negada e recuperação | Não verificado | Não foram modificadas as configurações de rede/localização da conta usada como referência. |

## Problemas do Vamo confirmados no código

As linhas abaixo se referem ao código-base auditado; podem mudar após a implementação das correções.

| ID | Prioridade | Achado | Consequência | Correção e critério de aceite |
|---|---|---|---|---|
| V01 | P0 | Partida é editável, mas a confirmação usa um endereço fixo. `src/main.js:19,29`. | O resumo pode contradizer o pedido do passageiro. | Um único objeto de viagem deve alimentar formulário, mapa e confirmação. Alterar partida deve alterar o resumo. |
| V02 | P0 | Agendamento modifica apenas o rótulo do botão. `src/main.js:30`. | Data não entra no pedido; outro dia pode parecer apenas um horário de hoje. | Guardar data, hora e fuso; mostrar data completa e permitir voltar a “Agora”. Confirmar deve usar os mesmos valores. |
| V03 | P0 | Pedido salta diretamente para motorista fictício, sem revisão do itinerário. `src/main.js:29`. | O passageiro não confere partida, destino, categoria, horário e pagamento juntos. | Adicionar revisão anterior à confirmação; no modo demonstração, identificar a simulação antes da ação final. |
| V04 | P0 | Estado existe apenas em variáveis da página. `src/main.js:14`. | Reinício perde escolhas; não há recuperação de viagem. | Persistir rascunho e viagens simuladas localmente. Em produção, recuperar viagem ativa do servidor. |
| V05 | P0 | Fechar o painel pelo X, fundo ou botão Voltar não encerra a simulação. `src/main.js:28,29,39–46`. | O histórico pode declarar uma viagem em andamento sem oferecer recuperação equivalente. | Separar fechar painel de cancelar viagem; permitir reabrir viagem ativa e centralizar transições de estado. |
| V06 | P0 | Preços, tempo de chegada, motorista, veículo e disponibilidade são fixos. `src/main.js:15,19,29`. | A interface aparenta informação operacional sem integrar a operação. | Modo demonstração persistente e explícito. No modo real, só mostrar dados confirmados pelo backend. |
| V07 | P1 | Busca usa quatro sugestões fixas e aceita texto livre como destino. `src/main.js:25–26`. | Não há lugar validado, coordenadas, rota ou cálculo real. | Pesquisa de lugares com carregamento, vazio, falha e seleção de entidade com coordenadas; texto solto não deve virar cotação real. |
| V08 | P1 | Digitação do destino altera o botão, mas o marcador só muda em `setDestination`. `src/main.js:23–26`. | Campo e mapa podem mostrar destinos diferentes. | Diferenciar texto de busca de local selecionado; invalidar cotação ao editar. |
| V09 | P1 | “Adicionar endereço” de Casa/Trabalho preenche locais fixos. `src/main.js:19,27`. | A ação não corresponde ao rótulo e não permite cadastrar endereço. | Editor de favoritos com cadastro, alteração, exclusão e persistência; sem endereço inventado. |
| V10 | P1 | Escolha de pagamento altera somente texto visual. `src/main.js:31`. | Método não aparece vinculado ao pedido/recibo; carteira e seletor são a mesma tela. | Modelar método selecionado e carteira separadamente. Em produção, usar tokenização do provedor e nunca armazenar número completo/CVV. |
| V11 | P1 | Histórico deriva apenas de `stage === 'requested'`. `src/main.js:32`. | Não existem lista, detalhes, conclusão, recibo ou repetição de viagem. | Coleção de viagens com identificador, estado, datas, locais, categoria, total e detalhe navegável. |
| V12 | P1 | “Usar localização” repõe um endereço de demonstração. Manifesto só declara internet. `src/main.js:36`; `AndroidManifest.xml`. | O controle não consulta a localização do aparelho. | Explicar a ação e integrar localização apenas quando houver funcionalidade; sempre manter entrada manual. |
| V13 | P1 | Painéis são HTML genérico, sem papel de diálogo, foco inicial, contenção e restauração de foco. `src/main.js:28`. | Navegação assistiva e por teclado pode sair do painel. | Semântica de diálogo, rótulo acessível, foco gerenciado, fechamento coerente e validação com TalkBack. |
| V14 | P1 | No celular, textos da navegação são ocultados; vários textos têm 8–10 px. `src/style.css`. | Dificulta descoberta das abas e leitura. | Navegação com ícones e nomes visíveis, tipografia legível e áreas de toque adequadas; validar no aparelho e com fonte ampliada. |
| V15 | P1 | Mapa precede o formulário no layout móvel e ocupa pelo menos 310 px. `src/style.css`. | A atividade principal disputa espaço inicial com uma ilustração. | Exibir busca/ação principal na entrada; testar mapa com painel inferior e teclado aberto sem esconder controles. |
| V16 | P1 | Ajuda é um texto único; nenhuma estrutura para incidentes ou dúvidas por viagem. `src/main.js:33`. | Não há caminho de suporte para problemas específicos. | Ajuda por assunto, vínculo com viagem, protocolo e estado do atendimento. Recursos de segurança dependem de operação real. |
| V17 | P2 | Marca é um link `#` e a aba ativa não acompanha telas próprias. `src/main.js:19,32`. | Voltar ao início e orientação espacial são frágeis. | Navegação por rotas/estado de tela, aba ativa e regra previsível para Voltar. |
| V18 | P1 | APKs de CI recebem chave de depuração temporária. Workflow e README. | Atualização de outro build pode falhar por assinatura incompatível. | Antes de distribuir versões recorrentes, definir assinatura persistente em segredos de CI; incrementar versão e testar atualização preservando dados. |

P0: corrigir antes de tratar o protótipo como uma jornada coerente. P1: necessário para um MVP utilizável ou para habilitar operação real, conforme a dependência. P2: melhoria posterior.

## Jornada proposta para o Vamo

```text
Início
  → Definir partida e destino
  → Selecionar lugares válidos
  → Obter rota e opções de viagem
  → Escolher categoria, pagamento e horário
  → Revisar pedido completo
  → Confirmar
  → Procurar motorista
  → Motorista confirmado / a caminho
  → Motorista chegou
  → Em viagem
  → Viagem concluída
  → Recibo, avaliação e ajuda
```

A simulação deve seguir a mesma organização, com indicação permanente de demonstração e eventos simulados. Isso permite testar o produto sem aparentar uma operação real.

### Estados e recuperação

| Estado | Comportamento necessário |
|---|---|
| Rascunho | Editável; alterações invalidam cotação anterior. |
| Cotando | Mostrar carregamento e impedir confirmações duplicadas. |
| Cotado | Mostrar orçamento, condições e validade; revisar antes de solicitar. |
| Solicitando | Registrar uma intenção identificável e idempotente no backend. |
| Procurando motorista | Permitir acompanhar, informar ausência de oferta e oferecer cancelamento conforme regra explícita. |
| Motorista a caminho | Identificar motorista/veículo e atualizar previsão com dados reais quando disponíveis. |
| Motorista chegou | Explicar local de encontro e possíveis regras de espera antes de cobrar. |
| Em viagem | Exibir destino, progresso, acesso à ajuda e ações permitidas pelo estado. |
| Concluída | Recibo consistente com cobrança, avaliação e ajuda vinculada. |
| Cancelada / não atendida | Mostrar motivo, eventual consequência financeira confirmada pelo servidor e próximo passo. |
| Reconectando | Recuperar estado do servidor; não criar novo pedido por causa de uma repetição da interface. |

Esses estados são uma proposta de arquitetura para o Vamo. A implementação interna do Uber não foi examinada.

## Plano de amadurecimento

### Etapa 1 — Protótipo coerente e testável

Entregas: objeto único de viagem; correções V01–V05 e V08; revisão do pedido; modo demonstração visível; favoritos reais locais; histórico persistente; pagamento/agendamento simulados integrados ao resumo; navegação móvel com rótulos; diálogos acessíveis.

Saída verificável: o passageiro consegue criar, revisar, iniciar, acompanhar, concluir e cancelar uma viagem simulada; fechar/reabrir o app preserva os dados esperados; nenhum endereço, horário ou método diverge entre telas.

### Etapa 2 — Localização, lugares e orçamento

Entregas: permissões com alternativa manual, pesquisa de lugares, ajuste de embarque, rota real, cotação no servidor e catálogo disponível para a área atendida. Não oferecer categoria elétrica/conforto sem oferta cadastrada.

Saída verificável: partida e destino têm coordenadas válidas; rota e preço correspondem ao itinerário; falhas de localização, rede, cobertura e cotação têm saídas claras.

### Etapa 3 — Operação de viagens

Entregas: identidade e sessão do passageiro, cadastro/verificação operacional de motoristas, disponibilidade, aceite, acompanhamento de viagem, cancelamento, regras de preço/espera, atendimento e painel operacional. O aplicativo de passageiro sozinho não fecha esse ciclo.

Saída verificável: passageiro e motorista de teste atravessam o ciclo completo com estados consistentes no servidor; perda de conexão e repetição de comandos não duplicam corrida nem encerram estado incorreto.

### Etapa 4 — Pagamento e lançamento controlado

Entregas: integração em ambiente de testes do provedor, conciliação, tratamento de falhas, recibos, avaliação, acesso restrito aos dados, política de retenção/eliminação, assinatura persistente, monitoramento de erros e atualizações testadas. Planejar requisitos de privacidade, atendimento e transporte com responsáveis próprios antes da operação pública.

Saída verificável: uma viagem corresponde a uma cobrança autorizada; repetições de eventos não duplicam cobrança; suporte localiza a viagem; atualização do APK preserva dados; plano de resposta a falhas foi ensaiado.

## Contratos mínimos de dados propostos

- **Lugar:** identificador do provedor, nome, endereço de exibição, latitude e longitude. Separar texto digitado de lugar escolhido.
- **Rascunho:** partida, destino, paradas, passageiro, categoria, método de pagamento e data/fuso opcional. Não incluir dados completos de cartão.
- **Cotação:** identificador, itinerário, moeda, estimativa, discriminação disponível, validade e condições. Emitida/validada pelo servidor na operação real.
- **Viagem:** identificador, passageiro, motorista quando atribuído, estado, versão, horários, cotação vinculada, valores e motivo de encerramento.
- **Evento:** identificador único, viagem, tipo, instante e versão. Eventos repetidos devem ser tratados de forma idempotente.
- **Atendimento:** protocolo, viagem opcional, assunto, mensagens e estado. Dados visíveis somente às pessoas autorizadas.

## Matriz de testes de aceite para desenvolver

| ID | Cenário | Resultado esperado |
|---|---|---|
| T01 | Editar partida e destino | Revisão, mapa, cotação e viagem mostram os mesmos lugares. |
| T02 | Digitar sem escolher um lugar | Não confirmar cotação real; explicar a seleção pendente. |
| T03 | Negar localização | Oferecer endereço manual sem bloquear o fluxo inteiro. |
| T04 | Localização indisponível/imprecisa | Informar limitação e permitir ajustar embarque. |
| T05 | Busca vazia, lenta ou com erro | Estados diferentes e opção de nova tentativa. |
| T06 | Cotação expirar ou local mudar | Invalidar preço anterior e recotar antes do pedido. |
| T07 | Agendar em outro dia e retornar a Agora | Data completa correta, fuso coerente e opção de desfazer. |
| T08 | Selecionar pagamento | Método consistente no resumo e no recibo. |
| T09 | Tocar duas vezes em Confirmar | Uma única intenção/viagem. |
| T10 | Fechar painel ou minimizar app | Viagem ativa continua recuperável; fechar painel não equivale a cancelar. |
| T11 | Reiniciar app durante viagem | Recuperar estado correto; sem motorista ou preço inventado. |
| T12 | Não encontrar motorista | Mensagem clara, encerramento correto e alternativa sem falso sucesso. |
| T13 | Cancelar em diferentes estados | Regra explícita, confirmação adequada e resultado consistente. |
| T14 | Perder rede na confirmação | Consultar pedido anterior antes de repetir; evitar duplicidade. |
| T15 | Concluir simulação/viagem | Histórico e detalhe existem; recibo e total correspondem. |
| T16 | Salvar/editar/excluir favorito | Persistência e nomes corretos; sem preencher endereços fixos. |
| T17 | TalkBack e fonte ampliada | Controles nomeados, foco previsível, ordem coerente e conteúdo legível. |
| T18 | Teclado aberto, tela pequena e rotação | Campos e ação principal acessíveis; nenhum painel preso fora da tela. |
| T19 | Atualizar APK instalado | Instalação aceita e dados esperados preservados. |
| T20 | Conta A tentar acessar viagem da conta B | Backend recusa; não depender de esconder botões no cliente. |
| T21 | Provedor repetir evento de cobrança | Uma cobrança/atualização por evento; conciliação verificável em ambiente de testes. |

Esta matriz é uma especificação de testes futuros. Os casos não estão marcados como aprovados nesta auditoria.

## Próximo passo dependente do aparelho

Liberar “Depuração USB (Configurações de segurança)” no Xiaomi, ou percorrer manualmente os fluxos. Então concluir as linhas pendentes da cobertura com evidências, revisar as prioridades e separar as observações reais das hipóteses de produto.
