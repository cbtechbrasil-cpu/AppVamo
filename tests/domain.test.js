import test from "node:test";
import assert from "node:assert/strict";
import {
  BUSINESS_MODEL,
  STORAGE_KEY,
  EXAMPLE_PLACES,
  initialState,
  createTrip,
  transitionTrip,
  readState,
  validateDraft,
  quoteFor,
} from "../src/domain.js";

const now = Date.parse("2026-12-30T16:00:00Z");
function draft() {
  return {
    ...initialState().draft,
    origin: { ...EXAMPLE_PLACES[0] },
    destination: { ...EXAMPLE_PLACES[1] },
  };
}

test("modelo de receita é mensalidade do motorista, sem comissão ou assinatura do passageiro", () => {
  assert.equal(BUSINESS_MODEL.revenue, "driver_monthly_subscription");
  assert.equal(BUSINESS_MODEL.passengerSubscription, false);
  const quote = quoteFor(draft());
  assert.equal(quote.platformCommissionCents, 0);
  assert.equal(quote.totalCents, quote.driverAmountCents);
});
test("pagamento ainda não definido não inventa um método ativo", () => {
  assert.equal(initialState().draft.payment, "pending");
  assert.equal(createTrip(draft(), [], now).payment, "pending");
});
test("viagem exige partida e destino selecionados e distintos", () => {
  assert.match(validateDraft(initialState().draft, now), /partida/);
  assert.match(
    validateDraft({ ...draft(), destination: null }, now),
    /destino/,
  );
  assert.match(
    validateDraft({ ...draft(), destination: { ...draft().origin } }, now),
    /diferente/,
  );
});
test("agendamento passado é recusado e data futura entra no registro da viagem", () => {
  assert.match(
    validateDraft({ ...draft(), scheduledAt: "2026-12-29T10:00:00Z" }, now),
    /futuros/,
  );
  const scheduledAt = "2027-01-02T12:30:00Z";
  const trip = createTrip({ ...draft(), scheduledAt }, [], now);
  assert.equal(trip.scheduledAt, scheduledAt);
});
test("registro da viagem mantém snapshot independente das próximas edições", () => {
  const original = draft();
  const trip = createTrip(original, [], now);
  original.origin.name = "Outro lugar";
  original.category = "comfort";
  assert.equal(trip.origin.name, EXAMPLE_PLACES[0].name);
  assert.equal(trip.category, "vamo");
});
test("confirmação duplicada não cria outra viagem ativa", () => {
  const trip = createTrip(draft(), [], now);
  assert.throws(() => createTrip(draft(), [trip], now + 1), /em andamento/);
});
test("não permite saltar de procura diretamente para viagem em curso", () => {
  const trip = createTrip(draft(), [], now);
  assert.throws(() => transitionTrip(trip, "in_progress", now + 1), /etapa/);
});
test("ciclo completo registra eventos e conclusão terminal", () => {
  let trip = createTrip(draft(), [], now);
  for (const [index, status] of [
    "assigned",
    "arrived",
    "in_progress",
    "completed",
  ].entries())
    trip = transitionTrip(trip, status, now + index + 1);
  assert.equal(trip.status, "completed");
  assert.equal(trip.events.length, 5);
  assert.throws(() => transitionTrip(trip, "cancelled", now + 10), /encerrada/);
});
test("cancelamento preserva a viagem e não permite retomada inválida", () => {
  const trip = transitionTrip(
    createTrip(draft(), [], now),
    "cancelled",
    now + 1,
  );
  assert.equal(trip.status, "cancelled");
  assert.equal(trip.destination.name, EXAMPLE_PLACES[1].name);
  assert.throws(() => transitionTrip(trip, "assigned", now + 2), /encerrada/);
  assert.doesNotThrow(() => createTrip(draft(), [trip], now + 3));
});
test("persistência recupera rascunho, agendamento, favoritos e viagem ativa", () => {
  const state = initialState();
  state.draft = { ...draft(), scheduledAt: "2027-01-02T12:30:00Z" };
  state.favorites.home = {
    label: "Meu lugar",
    place: { ...EXAMPLE_PLACES[0] },
  };
  state.trips = [createTrip(state.draft, [], now)];
  const storage = {
    getItem: (key) => (key === STORAGE_KEY ? JSON.stringify(state) : null),
  };
  const restored = readState(storage);
  assert.deepEqual(restored.draft, state.draft);
  assert.equal(restored.favorites.home.label, "Meu lugar");
  assert.equal(restored.trips[0].status, "searching");
});
test("armazenamento inválido ou indisponível não impede a abertura", () => {
  assert.deepEqual(
    readState({ getItem: () => "{json quebrado" }),
    initialState(),
  );
  assert.deepEqual(
    readState({
      getItem: () => {
        throw new Error("indisponível");
      },
    }),
    initialState(),
  );
});
