# Auditoria funcional: referência Uber e evolução do Vamo

Data: 30/12/2026. Plataforma: Xiaomi com Android 13, tela física 720 × 1650. Uber instalado: 4.661.10004. Vamo: 1.0, código-base `bc01b7b`.

## Estado da auditoria e método

**Concluída no escopo observacional e de pré-confirmação.** Após o proprietário liberar a entrada por USB, foram percorridos busca, cotação, detalhes da categoria/preço, agendamento, edição de embarque, paradas, favoritos, seletor de passageiro, histórico, detalhe de viagem, recibo, atendimento, conta, carteira, segurança, configurações, acessibilidade, privacidade e catálogo. Não foi solicitada corrida, confirmada reserva, efetuado pagamento, enviado relato/avaliação ou alterada configuração da conta do Uber.

A revisão do Vamo combina leitura do código com reprodução funcional na WebView do APK instalado no mesmo aparelho. A verificação da WebView foi feita somente no Vamo. Não houve compilação Android local durante a auditoria.

Não se trata de certificação da operação interna do Uber: despacho de motoristas, viagem ativa, cobrança nova, atendimento humano, funcionamento do lado motorista, falhas de rede e permissões negadas continuam fora da cobertura executada.

Classificação das evidências:

- **Observado:** visto diretamente na interface do aparelho.
- **Código:** comportamento identificado no código-fonte do Vamo; não equivale a uma execução de teste.
- **Reproduzido:** comportamento exercitado na WebView do Vamo instalado e registrado em resultado estruturado.
- **Proposto:** requisito para o Vamo, sem afirmar que corresponde à implementação interna do Uber.
- **Não verificado:** fluxo não percorrido, dependência não conectada ou etapa que exigiria uma viagem/transação real.

Capturas e árvores de interface ficam em `artifacts/audit-uber/`, fora do Git. Este relatório não reproduz endereços recentes, nome do passageiro, histórico pessoal, código de embarque ou dados financeiros da conta. A captura e a árvore da tela de código pessoal foram descartadas, mantendo apenas uma observação sem o código. O formulário de cartão foi observado sem preenchimento; sua captura não produziu imagem utilizável e não foi contornada.

As capturas `03` e `04` foram feitas durante transições e não são usadas como prova visual da tela final. Alguns arquivos registram carregamento; observações finais usam capturas posteriores ou a tela já carregada. A análise não inspeciona tráfego privado, código interno ou controles de segurança do Uber.

## Conclusão

O Vamo é um protótipo visual instalável. Ainda não é um serviço de transporte operacional. A prioridade é tornar o fluxo coerente e persistente, com estados de viagem e confirmação explícita, antes de integrar localização, orçamento, motoristas e pagamentos.

O principal aprendizado da referência é a continuidade da jornada: o lugar escolhido vira rota, a rota recebe opções e condições, e uma viagem já realizada permanece acessível com recibo e ajuda contextual. O Vamo precisa dessa continuidade antes de ampliar seu catálogo. Deve manter identidade visual própria e concentrar o primeiro lançamento no pedido de uma viagem.

Foram identificados **18 problemas no Vamo**. A seção de reprodução abaixo documenta falhas exercitadas no APK, incluindo divergência da partida, perda de estado, omissão do horário/pagamento e inconsistências de favoritos/histórico. O próximo incremento recomendado é uma versão de demonstração coerente e persistente, seguida de integrações reais em etapas.

## Cobertura da referência no aparelho

| Fluxo | Estado | Evidência e limite |
|---|---|---|
| Início | Observado | Busca de destino, atalho de agendamento, localização atual, caixa de entrada, dois itens recentes e navegação inferior. Captura `01-home`. |
| Catálogo | Observado | Início e aba Opções: viagem, moto, entrega, reserva e modalidades para públicos específicos. Serviço anunciado não comprova oferta real. Captura `44-servicos`. |
| Busca de destino | Observado | Pesquisa digitada de um lugar público, resultados com nome/endereço/distância, opção de outra cidade e mais resultados; seleção levou à cotação. `05–07`. |
| Seleção/ajuste da partida | Observado | Edição textual e acesso ao mapa com instrução de arrastar marcador. Não foi confirmado um novo embarque. `17–18`. |
| Rotas, categorias e orçamento | Observado | Rota, preço, capacidade, horários estimados e aviso de oferta limitada; detalhe da categoria e composição de preço. Não foi pressionada a ação final “Escolher”. `07–09`. |
| Agendamento | Observado | Seletores de data/hora, alternância partida/chegada, duração, fuso e condições exibidas. Não foi confirmada reserva. `15–16`. |
| Paradas | Observado | Editor com partida, destino numerado, campo para nova parada, remoção e alças de ordenação. Não foi executada uma rota com paradas. `19`. |
| Passageiro | Observado | Seletor do usuário atual e acesso para adicionar contato. Nenhum contato foi escolhido/criado ou notificado. `20`. |
| Favoritos | Observado | Lista de locais salvos com edição e adição. Nenhum endereço pessoal foi modificado. `22`. |
| Pagamento da viagem | Observado | Método atual, perfil pessoal/corporativo, saldo, métodos cadastrados, cadastro e vouchers. Sem alteração ou transação. `11–13`. |
| Carteira | Observado | Saldo, recarga, métodos, perfis e vouchers em área própria. Nenhuma recarga, compra ou envio de presente foi iniciado. `36–37`. |
| Atividade | Observado | Lista com categoria, data, valor, parada/cancelamento e atalhos de avaliação/reagendamento. Nenhum desses atalhos transacionais foi confirmado. `27`. |
| Detalhe e recibo | Observado | Viagem histórica, mapa, horários, total, componentes da cobrança e método; somente leitura de registro existente. `28–30`. |
| Ajuda vinculada à viagem | Observado | Perda de objeto, segurança, atendimento e informações de privacidade. Ao abrir atendimento, o app carregou um assistente automático; saímos sem enviar texto ou resposta. `30–34`. |
| Conta/configurações | Observado | Perfil, acesso a ajuda/carteira/segurança/mensagens e configurações de aparência, faturamento, acessibilidade e comunicação. Sem editar perfil ou preferências. `35,40`. |
| Central de segurança | Observado | Entradas para verificação de embarque por código, áudio, contatos, acompanhamento e verificações de segurança; tela de código lida sem alterar seu estado. Recursos em viagem não foram acionados. `38` e observação `39`. |
| Acessibilidade | Observado | Preferências opcionais de comunicação, coordenação do embarque e modo simplificado. Não foram alteradas nem foram inferidas condições de saúde do passageiro. TalkBack não foi testado. `41`. |
| Privacidade | Observado | Controles anunciados para localização, marketing, exposição da atividade e conta. Não foram executadas solicitações de dados, exclusão ou alterações. `34,42–43`. |
| Busca de motorista, embarque e viagem | Não verificado | Depende de solicitar uma corrida real. |
| Nova cobrança, cancelamento ativo e avaliação enviada | Não verificado | A listagem de cancelamento e um recibo histórico foram vistos; não foi criado novo evento financeiro ou de avaliação. |
| Autenticação/cadastro/logout | Não verificado | A conta já estava autenticada; não foi encerrada sua sessão. |
| Mensagens privadas e notificações entregues | Não verificado | Entradas vistas; leitura de conversas privadas e disparos de notificações não foram necessários para a auditoria. |
| Operação do motorista e administração | Não verificado | Sem acesso aos respectivos aplicativos e sistemas. |
| Rede ruim, localização negada e recuperação | Não verificado | Não foram modificadas as configurações de rede/localização da conta usada como referência. |

Preços, tempos e opções observados pertencem à sessão e à região daquele instante. Não constituem tabela tarifária, compromisso de disponibilidade ou regra que o Vamo deva copiar.

## O que a referência muda no desenho do Vamo

| Área | Aprendizado observado | Decisão proposta para o Vamo |
|---|---|---|
| Entrada | Busca, recentes e navegação têm acessos distintos. | Tela inicial focada em destino; aba Viagens e aba Conta com nomes visíveis. |
| Localização | Um lugar tem identidade/endereço; o embarque pode ser ajustado no mapa. | Separar texto de busca, lugar selecionado e ponto de encontro. |
| Catálogo | Tipo de serviço, categoria, preço e disponibilidade aparecem com contexto. | Começar com transporte de passageiros; habilitar categorias somente quando houver oferta. Entregas ficam fora do primeiro ciclo. |
| Tempo | O seletor diferencia partir de chegar e apresenta duração/fuso. | Entregar primeiro “Agora” e “Agendar partida” completos; chegada programada é evolução posterior. |
| Preço | Cotação e composição de preço têm telas próprias. | Exibir estimativa, validade e condições próprias antes de confirmar; recibo usa valores finais do servidor. |
| Pagamento | Carteira administra métodos; pedido escolhe um método. | Duas responsabilidades e telas separadas, compartilhando o identificador do método. |
| Histórico | Resultado da viagem permanece acessível e tem ações contextuais. | Guardar concluídas/canceladas, detalhe, recibo e ajuda por identificador de viagem. |
| Segurança | Recursos configuráveis têm instruções e consequências. | Planejar identificação de motorista/veículo e embarque verificado no piloto operacional; não simular proteção real com um selo visual. |
| Acessibilidade | Preferências tratam encontro e comunicação, além de aparência. | Interface assistiva testada e instruções opcionais de embarque; coletar apenas o necessário e com escolha do passageiro. |
| Suporte | Entrada vinculada à viagem pode iniciar um assistente automático. | Distinguir ler ajuda de iniciar atendimento; informar quando houver automação e preservar contexto sem duplicar respostas. |
| Privacidade | A pessoa encontra controles e explicações sobre exposição dos dados. | Informar finalidade, permissões, acesso e retenção; prever controles no produto e restrições efetivas no backend. |

Recursos como assinatura, presentes, perfis corporativos, passageiros convidados, adolescentes, entregas e reserva por horário de chegada devem ficar depois do ciclo básico. A auditoria não demonstrou necessidade de copiá-los para o MVP.

### Fricções observadas que não devemos repetir

- A entrada tem grande destaque promocional e vários serviços concorrendo com a busca. Para um produto novo com uma função principal, o Vamo pode apresentar um caminho mais direto para pedir viagem.
- Endereços extensos ficam truncados em campos e cabeçalhos. O Vamo deve permitir conferir o endereço completo e o ponto de encontro na revisão.
- Há camadas diferentes de lista de categorias, detalhe, edição de rota e teclado. O botão Voltar do Vamo deve distinguir fechar teclado, fechar painel, voltar à etapa anterior e sair, preservando o rascunho.
- Na sessão observada, o assistente automático mostrou duas mensagens consecutivas com o mesmo conteúdo. Não foi investigada a causa; o Vamo deve evitar duplicação visual de eventos/mensagens e deixar claro quando o atendimento é automatizado.
- A seleção de um destino passou a aparecer nos recentes mesmo sem solicitar corrida. Recentes de busca e histórico de viagens são conceitos separados e não devem ser apresentados como equivalentes no Vamo.
- A lista de atividades mostra dia/mês; o recibo permite conferir a data histórica completa. No Vamo, diferenciar data da solicitação, embarque e conclusão e apresentar o ano quando necessário.

Esses pontos descrevem a sessão inspecionada e decisões de produto. Não são uma avaliação estatística do Uber nem uma investigação de seus sistemas internos.

## Falhas reproduzidas no Vamo instalado

Os testes abaixo interagiram com os controles e leram o DOM da própria WebView do Vamo. Usaram valores de teste, sem dados extraídos da conta do Uber, rede de motoristas ou cobrança. O resultado bruto está em `artifacts/audit-uber/vamo-runtime.json`; capturas `45–46` registram a interface. O Vamo foi recarregado ao final e o Uber voltou à frente na tela inicial.

| Reprodução | Procedimento | Resultado observado | Achados relacionados |
|---|---|---|---|
| R01 | Trocar a origem por “Praça de teste, 42” e iniciar simulação. | A confirmação continua com a partida fixa original. | V01, V03 |
| R02 | Agendar para outro dia às 09:30 e iniciar simulação. | Botão mostra somente 09:30; a confirmação não contém a data escolhida. | V02 |
| R03 | Selecionar Pix e iniciar simulação. | Seletor muda para Pix; a confirmação não informa esse método. | V10 |
| R04 | Fechar o painel com X e abrir Viagens. | Informa simulação em andamento sem uma tela própria para recuperar seu acompanhamento. | V05 |
| R05 | Encerrar a simulação e abrir Viagens. | Informa que não existem viagens, sem registrar a simulação encerrada. | V11 |
| R06 | Tocar em Casa, cujo texto pede adicionar endereço. | Preenche um destino fixo; nenhum editor é aberto. | V09 |
| R07 | Após selecionar Casa, digitar outro destino. | Campo muda; o marcador mantém Casa. | V08 |
| R08 | Recarregar a WebView após mudar origem, destino, horário e pagamento. | Todos voltam aos valores iniciais; o rascunho não é recuperado. Isso verifica recarga da página, não morte do processo pelo Android. | V04 |
| R09 | Digitar destino arbitrário sem selecionar sugestão e pedir simulação. | O pedido é aceito; não existe validação de lugar. | V07 |
| R10 | Inspecionar o painel aberto. | Elemento não declara `role=dialog` nem `aria-modal`. Não foi realizado teste com TalkBack. | V13 |
| R11 | Medir a entrada no aparelho. | Viewport CSS de 450 × 953; início do botão de pedido em y≈1318, abaixo da primeira tela; texto visual das abas com tamanho 0 px. | V14, V15 |

Essas reproduções demonstram problemas no estado atual, não correções aprovadas. Não foi produzido um novo APK durante a auditoria.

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
| T22 | Conferir preço antes e depois da viagem | Diferenciar estimativa e valor final; apresentar componentes e condições próprias, sem copiar tarifas da referência. |
| T23 | Adicionar, remover e ordenar paradas | Itinerário consistente e cotação invalidada; executar na etapa em que paradas forem implementadas. |
| T24 | Verificar embarque com código na operação de testes | Viagem só avança com verificação válida no backend; não tratar um código visual de demonstração como proteção operacional. |
| T25 | Definir instruções opcionais de embarque/comunicação | Informação aparece no contexto correto e sua retirada é respeitada; não exigir divulgação de condição pessoal. |
| T26 | Abrir ajuda e depois iniciar atendimento | Artigo não envia relato; início de atendimento e envio de mensagem têm ações claras e contexto da viagem. |
| T27 | Consultar dados como passageiro, motorista e suporte | Somente dados necessários e autorizados por papel/estado; garantir restrição no servidor. |
| T28 | Selecionar destino sem confirmar viagem | Pode alimentar recentes de busca, mas não cria viagem realizada, cobrança ou avaliação. |

Esta matriz é uma especificação de testes futuros. Os casos não estão marcados como aprovados nesta auditoria.

## Ordem concreta da próxima implementação

O primeiro incremento deve continuar sendo uma demonstração e corrigir o ciclo principal. Esta é a ordem recomendada; nenhuma dessas correções foi aplicada ao aplicativo nesta auditoria.

| Ordem | Entrega | Dependência | Evidência de conclusão |
|---|---|---|---|
| A01 | Estado único de rascunho/viagem e persistência com versão de dados. | Nenhuma integração externa. | Recarregar mantém escolhas válidas; dados inválidos/antigos têm recuperação definida. |
| A02 | Navegação móvel com telas próprias, nomes visíveis e regras para Voltar. | A01. | Início, Viagens, Carteira e Conta são identificáveis; fechar painel não apaga viagem. |
| A03 | Busca com texto separado do lugar escolhido e revisão completa do pedido. | A01–A02. | Mesma partida/destino em todas as telas; seleção pendente é explicitada. |
| A04 | Agendamento completo e método de pagamento vinculados ao rascunho. | A01–A03. | Data, fuso, categoria e método reaparecem na revisão e no registro da simulação. |
| A05 | Máquina de estados da viagem simulada, com avanço explícito de etapas. | A01–A04. | Procurando → a caminho → chegou → em viagem → concluída/cancelada; sem criar motoristas reais ou promessas de oferta. |
| A06 | Histórico, detalhe, recibo demonstrativo e ajuda contextual. | A05. | Conclusão/cancelamento aparecem na lista e reabrem o registro correto. |
| A07 | Cadastro local de favoritos e ajustes de acessibilidade dos painéis. | A01–A02. | Casa/Trabalho abrem editor; foco, rótulos e ampliação de texto passam por teste no Xiaomi. |
| A08 | Assinatura persistente de desenvolvimento, incremento de versão e build em nuvem. | A01–A07 aprovados. | Novo APK atualiza o instalado preservando dados; nenhuma compilação local pesada. |

Depois desse incremento, escolher e configurar os provedores e a infraestrutura para os marcos 2–4. A arquitetura precisa separar domínio da viagem, persistência, interfaces de mapa/cotação e telas; trocar a origem dos dados não pode reintroduzir inconsistências no resumo.

### Critério de encerramento desta auditoria

Foram entregues cobertura com limites explícitos, comparação funcional, 18 achados, 11 reproduções de diagnóstico no Vamo, plano de evolução e 28 cenários de aceite. As evidências pessoais ficam somente no diretório local ignorado. Não foram gerados relatos, avaliações, viagens ou pagamentos para testar a referência.

As próximas verificações operacionais exigem ambiente de testes ou uma viagem real especificamente autorizada: passageiro e motorista de teste, disponibilidade/aceite, localização durante trajeto, comunicação, cancelamento com consequência financeira, cobrança, atendimento e recuperação de falhas. Essas verificações não podem ser substituídas por navegar nas telas.
