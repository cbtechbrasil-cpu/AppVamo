# Vamo — definição do produto

## Modelo confirmado pelo proprietário

- Aplicativo de mobilidade com identidade própria.
- Desenvolvimento atual: experiência do passageiro.
- O motorista pagará uma mensalidade para utilizar os serviços da plataforma.
- A plataforma não cobrará comissão por corrida.
- O aplicativo e a gestão de assinatura dos motoristas serão desenvolvidos em uma etapa posterior.

Mensalidade do motorista e valor da viagem são conceitos separados. A versão do passageiro não terá uma assinatura mensal para liberar o uso do aplicativo. A forma de pagamento da viagem ainda será definida; a interface deve preservar esse estado sem ativar métodos arbitrários.

Região inicial confirmada: **São José dos Campos e Jacareí, SP**. Qualquer lista de locais de exemplo deve refletir essa região. Cobertura operacional e localização real precisam ser validadas pelos serviços responsáveis.

## Jornada do passageiro

1. Definir partida e destino.
2. Conferir o trajeto e escolher uma categoria disponível.
3. Definir partida imediata ou agendada.
4. Conferir itinerário, horário, categoria, preço e forma de pagamento.
5. Solicitar a viagem uma única vez.
6. Acompanhar procura, atribuição, chegada, embarque e viagem.
7. Consultar histórico, detalhes, avaliação e ajuda.

## Direção de UX/UI

- Interface móvel com navegação inferior identificada por texto e ícone.
- Pedido de viagem acessível na primeira tela.
- Mapa como apoio ao trajeto; não deve esconder a busca ou o botão principal.
- Uma ação principal por etapa e confirmação antes de iniciar a solicitação.
- Dados consistentes entre formulário, revisão, acompanhamento e histórico.
- Carteira/pagamentos sem mensalidade do passageiro, saldo fictício ou comissão de plataforma por viagem.
- Favoritos editáveis e histórico persistente.
- Tipografia legível, controles de toque amplos e diálogos com foco e rótulos acessíveis.
- Identidade visual própria: verde profundo, tons claros, espaços controlados e ilustrações originais.

## Limites entre os aplicativos e o servidor

O app do passageiro apresenta o trajeto, a cotação, os estados da viagem e as opções permitidas. A elegibilidade do motorista por assinatura, disponibilidade, atribuição e transições reais devem ser verificadas no servidor; o aplicativo cliente não pode autorizar motoristas por uma variável local.

Até a conexão desses serviços, qualquer simulação deve ser identificada antes da confirmação e não deve afirmar que existe motorista real, cobrança processada ou proteção operacional ativa.

## Próximas decisões

- Pagamento da viagem: direto ao motorista, via app ou outro fluxo a definir.
- Categorias de transporte e política própria de preço.
- Integrações de localização, rotas, autenticação, notificações e atendimento.
- Valor, vencimento, renovação e política de elegibilidade da assinatura do motorista: etapa do app de condutor.
