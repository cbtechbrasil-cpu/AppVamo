export const STORAGE_KEY = "vamo.passenger.v2";
export const REGION_LABEL = "São José dos Campos e Jacareí";
export const BUSINESS_MODEL = Object.freeze({
  revenue: "driver_monthly_subscription",
  platformCommissionPercent: 0,
  passengerSubscription: false,
});

export const CATEGORIES = [
  {
    id: "vamo",
    name: "Vamo",
    description: "Prático para o seu dia",
    capacity: 4,
    fareCents: 1890,
    minutes: 4,
    kind: "standard",
  },
  {
    id: "comfort",
    name: "Conforto",
    description: "Mais espaço no caminho",
    capacity: 4,
    fareCents: 2450,
    minutes: 6,
    kind: "comfort",
  },
  {
    id: "electric",
    name: "Elétrico",
    description: "Uma escolha mais leve",
    capacity: 4,
    fareCents: 2290,
    minutes: 5,
    kind: "electric",
  },
];

export const PAYMENTS = [
  {
    id: "pending",
    name: "A definir",
    description: "O pagamento da viagem será definido em uma próxima etapa.",
    icon: "wallet",
  },
];

// Sample places are explicitly identified as examples in the interface.
export const EXAMPLE_PLACES = [
  {
    id: "parque-jacarei",
    name: "Parque da Cidade",
    address: "Centro · Jacareí",
    x: 28,
    y: 66,
  },
  {
    id: "centervale",
    name: "CenterVale Shopping",
    address: "Jardim Oswaldo Cruz · São José dos Campos",
    x: 69,
    y: 30,
  },
  {
    id: "oriente",
    name: "Shopping Jardim Oriente",
    address: "Jardim América · São José dos Campos",
    x: 59,
    y: 45,
  },
  {
    id: "rodoviaria-jacarei",
    name: "Rodoviária de Jacareí",
    address: "Jacareí, SP",
    x: 35,
    y: 72,
  },
  {
    id: "rodoviaria-sjc",
    name: "Rodoviária de São José dos Campos",
    address: "São José dos Campos, SP",
    x: 75,
    y: 26,
  },
];

export const STATUS = {
  searching: {
    label: "Procurando motorista",
    title: "Seu caminho começa aqui.",
    description: "A demonstração está pronta para avançar.",
  },
  assigned: {
    label: "Motorista a caminho",
    title: "Seu Vamo está chegando.",
    description: "Confira o ponto de encontro e os dados de exemplo.",
  },
  arrived: {
    label: "No ponto de encontro",
    title: "Pronto para embarcar.",
    description: "Esta é a etapa de encontro da demonstração.",
  },
  in_progress: {
    label: "Em viagem",
    title: "Vamos juntos até lá.",
    description: "Acompanhe o trajeto ilustrativo da sua viagem.",
  },
  completed: {
    label: "Concluída",
    title: "Chegamos. Até a próxima!",
    description: "Os detalhes foram salvos neste aparelho.",
  },
  cancelled: {
    label: "Cancelada",
    title: "Simulação encerrada.",
    description: "Você pode escolher um novo caminho quando quiser.",
  },
};

export const ACTIVE_STATUSES = [
  "searching",
  "assigned",
  "arrived",
  "in_progress",
];
export const NEXT_STATUS = {
  searching: "assigned",
  assigned: "arrived",
  arrived: "in_progress",
  in_progress: "completed",
};
export const normalize = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
export const money = (cents) =>
  (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const categoryFor = (id) =>
  CATEGORIES.find((category) => category.id === id) || CATEGORIES[0];
export const paymentFor = (id) =>
  PAYMENTS.find((payment) => payment.id === id) || PAYMENTS[0];
export const isActive = (trip) =>
  Boolean(trip && ACTIVE_STATUSES.includes(trip.status));

export function initialState() {
  return {
    version: 2,
    draft: {
      origin: null,
      destination: null,
      originQuery: "",
      destinationQuery: "",
      category: "vamo",
      payment: "pending",
      scheduledAt: null,
    },
    favorites: { home: null, work: null },
    recents: [],
    trips: [],
    profile: { name: "" },
  };
}

export function makeManualPlace(name, address = "Endereço informado · prévia") {
  const clean = String(name || "")
    .trim()
    .slice(0, 160);
  if (clean.length < 3)
    throw new Error("Informe um endereço com pelo menos 3 caracteres.");
  return {
    id: `manual:${normalize(clean)}`,
    name: clean,
    address: String(address).slice(0, 160),
    x: 62,
    y: 36,
    manual: true,
  };
}

export function validateDraft(draft, now = Date.now()) {
  if (!draft.origin?.name) return "Escolha o local de partida.";
  if (!draft.destination?.name) return "Escolha o seu destino.";
  if (normalize(draft.origin.name) === normalize(draft.destination.name))
    return "Escolha um destino diferente da partida.";
  if (!CATEGORIES.some((category) => category.id === draft.category))
    return "Escolha uma categoria válida.";
  if (!PAYMENTS.some((payment) => payment.id === draft.payment))
    return "Escolha uma forma de pagamento.";
  if (
    draft.scheduledAt &&
    (!Number.isFinite(Date.parse(draft.scheduledAt)) ||
      Date.parse(draft.scheduledAt) <= now)
  )
    return "Escolha uma data e um horário futuros.";
  return null;
}

export function quoteFor(draft) {
  const category = categoryFor(draft.category);
  return {
    totalCents: category.fareCents,
    driverAmountCents: category.fareCents,
    platformCommissionCents: 0,
    currency: "BRL",
    example: true,
  };
}

export function createTrip(draft, existingTrips = [], now = Date.now()) {
  const error = validateDraft(draft, now);
  if (error) throw new Error(error);
  if (existingTrips.some(isActive))
    throw new Error("Você já tem uma viagem em andamento.");
  const snapshot = JSON.parse(JSON.stringify(draft));
  return {
    id:
      globalThis.crypto?.randomUUID?.() ||
      `vamo-${now}-${Math.random().toString(36).slice(2, 8)}`,
    ...snapshot,
    quote: quoteFor(snapshot),
    status: "searching",
    createdAt: new Date(now).toISOString(),
    updatedAt: new Date(now).toISOString(),
    events: [{ status: "searching", at: new Date(now).toISOString() }],
    demo: true,
    rating: null,
  };
}

export function transitionTrip(trip, next, now = Date.now()) {
  if (!isActive(trip)) throw new Error("Esta viagem já foi encerrada.");
  if (next !== "cancelled" && NEXT_STATUS[trip.status] !== next)
    throw new Error("Não é possível avançar para essa etapa.");
  return {
    ...trip,
    status: next,
    updatedAt: new Date(now).toISOString(),
    events: [...trip.events, { status: next, at: new Date(now).toISOString() }],
  };
}

function validPlace(place) {
  return Boolean(
    place &&
    typeof place.id === "string" &&
    typeof place.name === "string" &&
    place.name.length >= 3 &&
    place.name.length <= 160 &&
    typeof place.address === "string",
  );
}

export function readState(storage) {
  const fallback = initialState();
  try {
    const saved = JSON.parse(storage.getItem(STORAGE_KEY));
    if (!saved || saved.version !== 2) return fallback;
    const draft = saved.draft || {};
    fallback.draft = {
      ...fallback.draft,
      origin: validPlace(draft.origin) ? draft.origin : null,
      destination: validPlace(draft.destination) ? draft.destination : null,
      originQuery: String(draft.originQuery || "").slice(0, 160),
      destinationQuery: String(draft.destinationQuery || "").slice(0, 160),
      category: categoryFor(draft.category).id,
      payment: paymentFor(draft.payment).id,
      scheduledAt:
        draft.scheduledAt && Number.isFinite(Date.parse(draft.scheduledAt))
          ? draft.scheduledAt
          : null,
    };
    for (const key of ["home", "work"]) {
      const favorite = saved.favorites?.[key];
      if (favorite && validPlace(favorite.place))
        fallback.favorites[key] = {
          label: String(favorite.label || key).slice(0, 30),
          place: favorite.place,
        };
    }
    fallback.recents = Array.isArray(saved.recents)
      ? saved.recents.filter(validPlace).slice(0, 6)
      : [];
    fallback.trips = Array.isArray(saved.trips)
      ? saved.trips
          .filter(
            (trip) =>
              typeof trip.id === "string" &&
              validPlace(trip.origin) &&
              validPlace(trip.destination) &&
              STATUS[trip.status] &&
              Number.isFinite(Date.parse(trip.createdAt)) &&
              Array.isArray(trip.events) &&
              trip.quote &&
              Number.isInteger(trip.quote.totalCents) &&
              trip.quote.totalCents >= 0,
          )
          .slice(0, 100)
      : [];
    fallback.profile.name = String(saved.profile?.name || "").slice(0, 40);
    return fallback;
  } catch {
    return fallback;
  }
}
