# Contrato proposto para integrar o passageiro

Este documento especifica a próxima integração. **Os endpoints abaixo ainda não estão implementados nesta entrega.** A versão atual executa somente a prévia local e não envia solicitações de transporte.

## Regras de negócio

- A plataforma é remunerada por mensalidade do motorista. Cotação e fechamento não incluem comissão da plataforma por corrida.
- O passageiro não precisa contratar assinatura mensal.
- A região inicial é São José dos Campos e Jacareí. A cobertura deve ser validada a partir das coordenadas no servidor, não apenas do nome digitado.
- A política de pagamento da viagem ainda está pendente. Uma operação real deve impedir confirmação até que essa política esteja configurada e tenha sido informada ao passageiro.
- Elegibilidade por assinatura, disponibilidade e aceite do motorista são validados pelo servidor e pelo futuro app do condutor.
- Autenticação/sessão devem usar provedor ou biblioteca estabelecida. Nenhuma senha, cartão completo ou credencial deve ser armazenado pelo código de interface.

## Operações do cliente

| Operação | Endpoint proposto | Responsabilidade |
|---|---|---|
| Cobertura | `GET /service-area` | Cidades/regiões habilitadas, geometria de cobertura e restrições. |
| Busca de lugar | `GET /places?query=...` | Identificador estável, nome, endereço e coordenadas; limites e erros de provedor. |
| Endereço da localização | `GET /places/reverse?lat=...&lng=...` | Resolver coordenadas mediante ação e permissão do passageiro. |
| Cotação | `POST /quotes` | Validar trajeto e categoria, calcular preço, moeda, validade e condições; comissão de plataforma por corrida igual a zero. |
| Solicitação | `POST /trips` | Validar sessão, cotação, pagamento e unicidade; exigir chave de idempotência. |
| Recuperar viagem | `GET /trips/{id}` | Estado atual, versão e dados autorizados para o passageiro. |
| Cancelar | `POST /trips/{id}/cancel` | Validar estado, informar consequência aplicável e aplicar uma única vez. |
| Histórico | `GET /trips?cursor=...` | Paginação e filtros, sem confundir recentes de busca com viagens realizadas. |
| Recibo | `GET /trips/{id}/receipt` | Valor final e componentes conforme política de pagamento definida. |
| Avaliar | `POST /trips/{id}/rating` | Somente proprietário da viagem e estado elegível; atualização idempotente. |
| Favoritos/perfil | `GET/PUT /rider/profile`, `GET/POST/PATCH/DELETE /rider/places` | Persistência por conta autenticada, com migração opcional dos dados locais. |
| Atendimento | `POST /support/tickets` | Envio explícito pelo usuário, protocolo e vínculo com viagem; abrir uma página de ajuda não deve enviar um relato. |
| Eventos | Canal autenticado de eventos ou consulta incremental | Mudanças de estado e localização permitida, com reconexão e deduplicação. |

## Estados e segurança operacional

Estados previstos: solicitando, procurando, atribuído, chegou, em viagem, concluída, cancelada e não atendida. Somente o servidor confirma transições reais. Repetição de eventos ou de uma confirmação não pode duplicar viagem, atribuição ou pagamento.

O servidor vincula o passageiro à sua viagem e limita os dados visíveis a cada papel e etapa. A cobrança mensal do condutor pertence a um serviço separado de assinatura, com regras de vencimento, renovação e elegibilidade ainda a definir. O aplicativo de passageiro deve consumir apenas o resultado de elegibilidade necessário, nunca detalhes financeiros do motorista.

## Erros esperados

`OUTSIDE_SERVICE_AREA`, `QUOTE_EXPIRED`, `ACTIVE_TRIP_EXISTS`, `NO_DRIVERS_AVAILABLE`, `PAYMENT_POLICY_NOT_CONFIGURED`, `LOCATION_UNAVAILABLE`, `NETWORK_UNAVAILABLE`, `UNAUTHORIZED` e `INVALID_TRANSITION` precisam produzir mensagens e saídas adequadas na interface. Uma queda de rede deve disparar recuperação do pedido anterior antes de permitir nova solicitação.
