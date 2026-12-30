import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/manrope/latin-400.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import { Capacitor } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Geolocation } from "@capacitor/geolocation";
import { icon, car } from "./icons.js";
import {
  STORAGE_KEY,
  REGION_LABEL,
  EXAMPLE_PLACES,
  CATEGORIES,
  STATUS,
  NEXT_STATUS,
  normalize,
  money,
  categoryFor,
  isActive,
  initialState,
  makeManualPlace,
  validateDraft,
  quoteFor,
  createTrip,
  transitionTrip,
  readState,
} from "./domain.js";
import "./style.css";

const root = document.querySelector("#app");
const escape = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        character
      ],
  );
let state;
try {
  state = readState(localStorage);
} catch {
  state = initialState();
}
let screen = state.trips.some(isActive) ? "ride" : "home";
let viewedTripId = state.trips.find(isActive)?.id || null;
let stack = [],
  activeField = "destination",
  historyFilter = "all",
  opener = null,
  toastTimer;
document.body.insertAdjacentHTML(
  "beforeend",
  '<div id="dialog-layer" class="dialog-layer" hidden></div><div id="toast" class="toast" role="status" aria-live="polite"></div>',
);
const overlay = document.querySelector("#dialog-layer");

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    toast(
      "Não foi possível salvar neste aparelho. Suas escolhas continuam nesta sessão.",
    );
  }
}
function toast(message) {
  const element = document.querySelector("#toast");
  element.textContent = message;
  element.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("visible"), 3500);
}
function dateLabel(value, full = false) {
  if (!value) return "Agora";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Horário a definir";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: full ? "long" : "short",
    ...(full ? { year: "numeric" } : {}),
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
function activeTrip() {
  return state.trips.find(isActive);
}
function selectedTrip() {
  return state.trips.find((trip) => trip.id === viewedTripId) || activeTrip();
}
function buttonIcon(name, label, action) {
  return `<button type="button" class="icon-button" aria-label="${escape(label)}" data-action="${action}">${icon(name)}</button>`;
}
function previewLabel() {
  return `<span class="preview-label">${icon("info")} Prévia interativa</span>`;
}
function brand() {
  return '<span class="brand-word">vamo<span>↗</span></span>';
}
function navigation(className = "") {
  return `<nav class="navigation ${className}" aria-label="Navegação principal">${[
    ["home", "home", "Início"],
    ["history", "trips", "Viagens"],
    ["help", "help", "Ajuda"],
    ["account", "user", "Conta"],
  ]
    .map(
      ([id, graphic, label]) =>
        `<button class="nav-button ${screen === id ? "active" : ""}" data-action="nav" data-screen="${id}" ${screen === id ? 'aria-current="page"' : ""}>${icon(graphic)}<span>${label}</span></button>`,
    )
    .join("")}</nav>`;
}
function header() {
  return `<header class="app-header"><button class="brand" data-action="home" aria-label="Vamo, início">${brand()}</button>${navigation("desktop-navigation")}<div class="header-end"><span class="region-header">${icon("pin")} SJC e Jacareí</span><button class="profile-button" data-action="nav" data-screen="account" aria-label="Abrir minha conta">${escape((state.profile.name || "Você").slice(0, 1).toUpperCase())}</button></div></header>`;
}
function flowHeader(title, step = "") {
  return `<header class="flow-header">${buttonIcon("back", "Voltar", "back")}<div><span class="step-label">${escape(step || "VAMO · PASSAGEIRO")}</span><h1>${escape(title)}</h1></div><span class="flow-preview" title="Prévia interativa, sem viagens reais">Prévia</span></header>`;
}
function placeText(place, label = "") {
  return `<div class="place-copy">${label ? `<span class="overline">${label}</span>` : ""}<strong>${escape(place?.name || "Escolher endereço")}</strong><span>${escape(place?.address || "Informe o local da viagem")}</span></div>`;
}
function routeSummary(trip = state.draft, compact = false) {
  return `<div class="route-summary ${compact ? "compact" : ""}"><div class="route-item"><span class="route-dot origin"></span>${placeText(trip.origin, "PARTIDA")}</div><div class="route-item"><span class="route-dot destination"></span>${placeText(trip.destination, "DESTINO")}</div></div>`;
}
function map(trip = state.draft, compact = false) {
  const origin = trip.origin,
    destination = trip.destination;
  const coordinate = (place, key, fallback) =>
    Math.max(12, Math.min(88, Number(place?.[key]) || fallback));
  const ox = coordinate(origin, "x", 28),
    oy = coordinate(origin, "y", 67),
    dx = coordinate(destination, "x", 69),
    dy = coordinate(destination, "y", 31);
  const line = `M${ox * 10} ${oy * 10}L${ox * 10 + 90} ${oy * 10 - 55}L${dx * 10 - 70} ${dy * 10 + 80}L${dx * 10} ${dy * 10}`;
  const route =
    origin && destination
      ? `<path d="${line}" stroke="#fff" stroke-width="22" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${line}" stroke="#3b6647" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      : "";
  return `<div class="city-map ${compact ? "compact-map" : ""}" role="img" aria-label="Mapa ilustrativo de São José dos Campos e Jacareí${origin && destination ? ", com o trajeto escolhido" : ""}"><svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="city-blocks" width="120" height="95" patternUnits="userSpaceOnUse" patternTransform="rotate(-27)"><rect width="120" height="95" fill="#e9ede4"/><rect x="9" y="9" width="102" height="77" rx="8" fill="#dfe5d8"/><path d="M59 9v77M9 47h102" stroke="#e9ede4" stroke-width="5"/></pattern></defs><rect width="1000" height="1000" fill="url(#city-blocks)"/><path d="M-100 670C220 810 190 290 510 380S800 870 1100 480" fill="none" stroke="#cfdec2" stroke-width="110"/><path d="M-100 670C220 810 190 290 510 380S800 870 1100 480" fill="none" stroke="#b8d7d1" stroke-width="19"/><path d="M-50 920 1020 250M-50 430 900 1000M280-50 900 1000M-100 180 1000 740" fill="none" stroke="#fbfcf8" stroke-width="25"/><path d="M-50 740 1050 70M30-50 660 1000M430-50 1040 1000" fill="none" stroke="#fbfcf8" stroke-width="13"/><path d="m600 130 170-20 55 100-85 80-130-40zM170 690l130-70 80 125-65 90-140-30z" fill="#c8dab7"/>${route}</svg><span class="map-city map-city-a">JACAREÍ</span><span class="map-city map-city-b">SÃO JOSÉ<br>DOS CAMPOS</span><span class="map-river">Rio Paraíba do Sul</span>${origin ? `<span class="map-marker origin-marker" style="left:${ox}%;top:${oy}%"><i></i><span>Partida</span></span>` : '<span class="map-halo"><span></span></span>'}${destination ? `<span class="map-marker destination-marker" style="left:${dx}%;top:${dy}%"><i>${icon("pin")}</i><span>${escape(destination.name)}</span></span>` : ""}<span class="map-attribution">Ilustração da região · não é navegação GPS</span>${!compact ? '<div class="map-message"><span class="map-message-icon">↗</span><div><strong>Mais perto do seu próximo destino.</strong><span>São José dos Campos e Jacareí</span></div></div>' : ""}</div>`;
}
function favoriteCard(key, graphic, label) {
  const favorite = state.favorites[key];
  return `<button class="favorite-card" data-action="favorite" data-key="${key}"><span class="favorite-icon">${icon(graphic)}</span><span><strong>${escape(favorite?.label || label)}</strong><small>${escape(favorite?.place.name || "Adicionar endereço")}</small></span>${icon(favorite ? "chevron" : "plus")}</button>`;
}
function homeScreen() {
  const current = activeTrip();
  return `<section class="home-page"><div class="home-intro"><div><span class="eyebrow">O SEU DIA TEM CAMINHO.</span><h1>Pra onde vamos${state.profile.name ? `, ${escape(state.profile.name.split(" ")[0])}` : ""}?</h1><p>Um novo jeito de se mover pela sua região.</p></div>${previewLabel()}</div><div class="home-grid"><div class="home-booking">${current ? `<button class="active-trip-banner" data-action="resume">${icon("route")}<span><strong>Sua viagem está em andamento</strong><small>${escape(STATUS[current.status].label)} · continuar prévia</small></span>${icon("chevron")}</button>` : ""}<button class="destination-search" data-action="plan"><span class="search-symbol">${icon("search")}</span><span><strong>Para onde você vai?</strong><small>Escolha seu destino</small></span><span class="search-arrow">${icon("arrowUp")}</span></button><div class="home-quick"><button class="pill-button" data-action="schedule">${icon("calendar")} ${escape(dateLabel(state.draft.scheduledAt))} ${icon("down")}</button><span class="region-note">${icon("pin")} SJC e Jacareí</span></div><div class="favorite-grid">${favoriteCard("home", "home", "Casa")}${favoriteCard("work", "work", "Trabalho")}</div><div class="section-heading"><h2>${state.recents.length ? "Seus destinos recentes" : "Um ponto de partida"}</h2><span>${state.recents.length ? "" : "Locais de exemplo"}</span></div><div class="place-list">${(state.recents.length ? state.recents : EXAMPLE_PLACES.slice(0, 3)).map((place) => `<button class="place-row" data-action="quick-place" data-place="${escape(place.id)}"><span class="place-icon">${icon(state.recents.length ? "clock" : "pin")}</span>${placeText(place)}${icon("chevron")}</button>`).join("")}</div><div class="home-footnote">${icon("info")} Nesta prévia, viagens e valores são simulados.</div></div><div class="home-map-panel">${map()}<div class="region-card"><span class="region-mark">${icon("route")}</span><div><strong>Feito para os seus caminhos.</strong><p>${escape(REGION_LABEL)}</p></div><span class="mini-brand">vamo ↗</span></div></div></div></section>`;
}
function plannerScreen() {
  const draft = state.draft;
  return `<section class="flow-page">${flowHeader("Planeje sua viagem", "1 DE 3 · TRAJETO")}<div class="step-content planner-content"><div class="planner-layout"><div class="planner-card"><div class="planner-pills"><button class="pill-button" data-action="schedule">${icon("calendar")} ${escape(dateLabel(draft.scheduledAt))}${icon("down")}</button><span class="muted-caption">Para você</span></div><div class="location-fields"><div class="location-field ${draft.origin ? "valid" : ""}"><span class="route-dot origin"></span><label class="field-body"><span class="overline">PARTIDA</span><input id="origin" data-field="origin" aria-label="Endereço de partida" placeholder="De onde você vai sair?" value="${escape(draft.originQuery || draft.origin?.name || "")}" maxlength="160" autocomplete="off" enterkeyhint="search"/></label>${buttonIcon("locate", "Usar minha localização", "locate")}</div><div class="location-field ${draft.destination ? "valid" : ""}"><span class="route-dot destination"></span><label class="field-body"><span class="overline">DESTINO</span><input id="destination" data-field="destination" aria-label="Endereço de destino" placeholder="Para onde você vai?" value="${escape(draft.destinationQuery || draft.destination?.name || "")}" maxlength="160" autocomplete="off" enterkeyhint="search"/></label>${buttonIcon("close", "Limpar destino", "clear-destination")}</div></div><p class="field-hint">Selecione um local ou confirme um endereço digitado para esta prévia.</p><div id="search-results" class="search-results" aria-live="polite">${searchResults()}</div></div><div class="planner-map">${map(draft)}</div></div></div><footer class="step-footer"><div class="footer-note">${icon("info")} Locais de exemplo ou informados por você.</div><button class="primary-button" id="planner-continue" data-action="choose-category" ${!draft.origin || !draft.destination ? "disabled" : ""}>Escolher viagem ${icon("arrow")}</button></footer></section>`;
}
function searchResults() {
  const query = state.draft[`${activeField}Query`] || "";
  const unique = [
    ...new Map(
      [...state.recents, ...EXAMPLE_PLACES].map((place) => [place.id, place]),
    ).values(),
  ];
  const matches = unique.filter(
    (place) =>
      !query ||
      normalize(`${place.name} ${place.address}`).includes(normalize(query)),
  );
  return `<div class="result-heading"><strong>${activeField === "origin" ? "Escolha a partida" : "Escolha o destino"}</strong><span>Na sua região</span></div>${matches
    .slice(0, 5)
    .map(
      (place) =>
        `<button class="place-row" data-action="select-place" data-place="${escape(place.id)}"><span class="place-icon">${icon("pin")}</span>${placeText(place)}${icon("chevron")}</button>`,
    )
    .join(
      "",
    )}${!matches.length ? '<p class="empty-search">Nenhum exemplo encontrado com esse nome. Você pode confirmar o endereço abaixo para testar o fluxo.</p>' : ""}${query.trim().length >= 3 ? `<button class="manual-place" data-action="manual-place">${icon("plus")}<span><strong>Usar “${escape(query.trim())}”</strong><small>Endereço manual · apenas nesta prévia</small></span>${icon("arrow")}</button>` : ""}`;
}
function optionsScreen() {
  return `<section class="flow-page">${flowHeader("Do seu jeito.", "2 DE 3 · CATEGORIA")}<div class="step-content"><div class="options-layout"><div class="options-map">${map(state.draft, true)}<button class="route-edit" data-action="edit-route">${icon("route")}<span>${escape(state.draft.origin?.name)}<strong>${escape(state.draft.destination?.name)}</strong></span>${icon("edit")}</button></div><div class="options-panel"><div class="section-heading"><div><h2>Escolha seu Vamo</h2><p>Opções para experimentar a viagem.</p></div></div><div class="category-list">${CATEGORIES.map((category) => `<button class="category-card ${state.draft.category === category.id ? "selected" : ""}" data-action="category" data-category="${category.id}" aria-pressed="${state.draft.category === category.id}">${car(category.kind)}<span class="category-copy"><strong>${category.name}${category.kind === "electric" ? icon("leaf") : ""}</strong><span>${category.description}</span><small>${icon("user")} ${category.capacity} lugares · exemplo</small></span><span class="category-price"><strong>${money(category.fareCents)}</strong><small>valor ilustrativo</small></span><span class="selection-dot">${state.draft.category === category.id ? icon("check") : ""}</span></button>`).join("")}</div><div class="selection-links"><button data-action="schedule">${icon("calendar")}<span><small>Quando</small><strong>${escape(dateLabel(state.draft.scheduledAt))}</strong></span>${icon("chevron")}</button><button data-action="payment-info">${icon("wallet")}<span><small>Pagamento</small><strong>A definir</strong></span>${icon("chevron")}</button></div><p class="inline-note">${icon("info")} Categorias e valores são exemplos. A oferta real ainda não está ativa.</p></div></div></div><footer class="step-footer"><button class="primary-button" data-action="review">Revisar viagem <span>${money(quoteFor(state.draft).totalCents)} ${icon("arrow")}</span></button></footer></section>`;
}
function reviewScreen() {
  const draft = state.draft,
    category = categoryFor(draft.category);
  return `<section class="flow-page">${flowHeader("Tudo certo para ir?", "3 DE 3 · REVISÃO")}<div class="step-content"><div class="review-layout"><div class="review-map">${map(draft, true)}</div><div class="review-card"><div class="review-heading"><h2>Sua viagem, em detalhes.</h2><button class="text-button" data-action="edit-route">Editar</button></div>${routeSummary()}<div class="review-details"><div>${icon("calendar")}<span>Partida</span><strong>${escape(dateLabel(draft.scheduledAt, true))}</strong></div><div>${icon("user")}<span>Passageiro</span><strong>${escape(state.profile.name || "Você")}</strong></div><div>${icon("wallet")}<span>Pagamento</span><button class="text-button" data-action="payment-info">A definir ${icon("info")}</button></div></div><div class="review-category">${car(category.kind)}<span><strong>${category.name}</strong><small>Até ${category.capacity} passageiros</small></span><button class="text-button" data-action="choose-category">Trocar</button></div><div class="fare-total"><span>Estimativa ilustrativa<small>Não haverá cobrança nesta prévia.</small></span><strong>${money(quoteFor(draft).totalCents)}</strong></div><div class="preview-notice">${icon("info")}<p>Você vai iniciar uma simulação. Nenhum motorista real será chamado e nenhum pagamento será realizado.</p></div></div></div></div><footer class="step-footer"><button class="primary-button" data-action="confirm-trip">Confirmar simulação ${icon("arrow")}</button></footer></section>`;
}
function rideScreen() {
  const trip = selectedTrip();
  if (!trip)
    return emptyPage(
      "Não há viagem em andamento.",
      "Escolha um destino para começar uma nova experiência.",
    );
  const status = STATUS[trip.status],
    category = categoryFor(trip.category),
    next = NEXT_STATUS[trip.status];
  const steps = [
    "searching",
    "assigned",
    "arrived",
    "in_progress",
    "completed",
  ];
  return `<section class="flow-page">${flowHeader("Sua viagem", "PRÉVIA · SEM CHAMADA REAL")}<div class="step-content ride-content"><div class="ride-layout"><div class="ride-map">${map(trip, true)}<span class="ride-map-badge">${icon("route")} Trajeto ilustrativo</span></div><div class="ride-panel"><span class="status-pill ${trip.status}">${isActive(trip) ? "<i></i>" : icon(trip.status === "completed" ? "check" : "close")}${escape(status.label)}</span><h2 class="ride-title">${escape(status.title)}</h2><p class="ride-description">${escape(status.description)}</p>${trip.status === "searching" ? `<div class="searching-visual"><div class="searching-orbit">${car()}</div><span>Continue para conhecer a próxima etapa.</span></div>` : trip.status !== "cancelled" ? `<div class="driver-card"><span class="driver-avatar">MV</span><span><strong>Marina · exemplo</strong><small>Motorista fictícia desta demonstração</small></span><span class="driver-rating">${icon("star")} 4,9</span></div><div class="vehicle-row">${car(category.kind)}<span><strong>Veículo de exemplo</strong><small>Identificação ilustrativa · DEMO</small></span></div>` : ""}<div class="trip-stepper" aria-label="Etapas da viagem">${steps.map((step, index) => `<span class="${steps.indexOf(trip.status) >= index ? "reached" : ""}" title="${escape(STATUS[step].label)}"><i>${steps.indexOf(trip.status) > index ? icon("check") : index + 1}</i><small>${["Busca", "A caminho", "Chegou", "Viagem", "Fim"][index]}</small></span>`).join("")}</div>${routeSummary(trip, true)}<div class="ride-summary-line"><span>${escape(dateLabel(trip.scheduledAt))} · ${category.name}</span><strong>${money(trip.quote.totalCents)}</strong></div><button class="trip-details-button" data-action="trip-detail" data-trip="${escape(trip.id)}">${icon("trips")} Ver detalhes da viagem ${icon("chevron")}</button>${!isActive(trip) ? `<button class="secondary-button" data-action="repeat" data-trip="${escape(trip.id)}">${icon("refresh")} Planejar outra viagem</button>` : ""}</div></div></div><footer class="step-footer">${isActive(trip) ? `<div class="simulation-control"><span>CONTROLE DA DEMONSTRAÇÃO</span><button class="text-button danger" data-action="cancel-trip" data-trip="${escape(trip.id)}">Cancelar</button></div><button class="primary-button" data-action="advance-trip" data-trip="${escape(trip.id)}">${{ assigned: "Simular motorista a caminho", arrived: "Simular chegada", in_progress: "Simular embarque", completed: "Concluir simulação" }[next]} ${icon("arrow")}</button>` : `<button class="primary-button" data-action="nav" data-screen="history">Ver minhas viagens ${icon("arrow")}</button>`}</footer></section>`;
}
function historyScreen() {
  const trips = state.trips.filter(
    (trip) => historyFilter === "all" || trip.status === historyFilter,
  );
  return `<section class="standard-page"><div class="page-heading"><span class="eyebrow">SEUS CAMINHOS, GUARDADOS.</span><h1>Suas viagens</h1><p>Detalhes de cada experiência, sempre à mão.</p></div><div class="filter-tabs" aria-label="Filtrar viagens">${[
    ["all", "Todas"],
    ["completed", "Concluídas"],
    ["cancelled", "Canceladas"],
  ]
    .map(
      ([id, label]) =>
        `<button class="${historyFilter === id ? "active" : ""}" aria-pressed="${historyFilter === id}" data-action="history-filter" data-filter="${id}">${label}</button>`,
    )
    .join(
      "",
    )}</div>${trips.length ? `<div class="history-list">${trips.map((trip) => `<button class="history-card" data-action="${isActive(trip) ? "resume" : "trip-detail"}" data-trip="${escape(trip.id)}"><span class="history-icon">${icon(isActive(trip) ? "route" : "trips")}</span><span class="history-copy"><span class="status-text ${trip.status}">${escape(STATUS[trip.status].label)}</span><strong>${escape(trip.destination.name)}</strong><span>${escape(dateLabel(trip.createdAt, true))}</span><small>${escape(categoryFor(trip.category).name)} · Simulação</small></span><span class="history-total"><strong>${trip.status === "cancelled" ? "Sem cobrança" : money(trip.quote.totalCents)}</strong>${icon("chevron")}</span></button>`).join("")}</div>` : emptyContent("Seu próximo caminho começa aqui.", "Quando você experimentar uma viagem, os detalhes vão aparecer nesta lista.", "Planejar viagem", "plan")}<p class="page-footnote">As viagens desta prévia são salvas somente neste aparelho.</p></section>`;
}
function tripDetailScreen() {
  const trip = selectedTrip();
  if (!trip)
    return emptyPage(
      "Viagem não encontrada.",
      "Volte à lista para escolher uma viagem.",
    );
  return `<section class="flow-page">${flowHeader("Detalhes da viagem", "SEU HISTÓRICO")}<div class="step-content"><div class="detail-layout"><div>${map(trip, true)}<div class="detail-date"><span class="status-pill ${trip.status}">${escape(STATUS[trip.status].label)}</span><span>${escape(dateLabel(trip.createdAt, true))}</span></div>${routeSummary(trip)}</div><div class="receipt-card"><span class="eyebrow">RESUMO DA SIMULAÇÃO</span><h2>${trip.status === "cancelled" ? "Sem cobrança" : money(trip.quote.totalCents)}</h2><p>Nenhuma transação foi realizada.</p><div class="receipt-line"><span>Categoria</span><strong>${escape(categoryFor(trip.category).name)}</strong></div><div class="receipt-line"><span>Partida</span><strong>${escape(dateLabel(trip.scheduledAt, true))}</strong></div><div class="receipt-line"><span>Pagamento</span><strong>A definir</strong></div><div class="receipt-line"><span>Referência</span><strong class="reference">${escape(trip.id.slice(-8).toUpperCase())}</strong></div>${trip.status === "completed" ? `<div class="rating-box"><strong>Como foi a experiência?</strong><div class="rating-stars" aria-label="Avaliação da demonstração">${[1, 2, 3, 4, 5].map((rating) => `<button aria-label="${rating} ${rating === 1 ? "estrela" : "estrelas"}" aria-pressed="${trip.rating === rating}" class="${trip.rating >= rating ? "filled" : ""}" data-action="rate" data-rating="${rating}" data-trip="${escape(trip.id)}">${icon("star")}</button>`).join("")}</div><small>${trip.rating ? "Avaliação salva neste aparelho." : "Sua avaliação aqui é apenas de exemplo."}</small></div>` : ""}<button class="settings-row" data-action="help-trip" data-trip="${escape(trip.id)}">${icon("help")}<span>Ajuda sobre esta viagem</span>${icon("chevron")}</button>${isActive(trip) ? `<button class="secondary-button" data-action="resume" data-trip="${escape(trip.id)}">Acompanhar viagem ${icon("arrow")}</button>` : `<button class="secondary-button" data-action="repeat" data-trip="${escape(trip.id)}">${icon("refresh")} Repetir trajeto</button>`}</div></div></div></section>`;
}
const HELP = [
  [
    "start",
    "Como pedir uma viagem?",
    "Escolha a partida e o destino, selecione uma categoria e revise todos os dados. Nesta prévia, a confirmação inicia somente uma simulação.",
  ],
  [
    "schedule",
    "Posso agendar?",
    "Sim. Abra o horário da partida e escolha uma data futura. A data fica vinculada ao rascunho e aparece na revisão e no histórico da simulação.",
  ],
  [
    "payment",
    "Como funcionará o pagamento?",
    "A forma de pagamento da viagem ainda está sendo definida. Nenhum método está ativo nesta prévia e nenhum valor será cobrado.",
  ],
  [
    "cancel",
    "Como cancelar a simulação?",
    "Abra a viagem em andamento, toque em Cancelar e confirme. Ela será registrada como cancelada no histórico, sem cobrança.",
  ],
  [
    "region",
    "Onde o Vamo vai atuar?",
    "A região inicial planejada é São José dos Campos e Jacareí. O mapa e os trajetos desta prévia são ilustrativos.",
  ],
  [
    "data",
    "Onde ficam os meus dados desta prévia?",
    "Nome, favoritos, rascunho e simulações ficam salvos neste aparelho. Eles não são compartilhados com motoristas ou operadores nesta versão.",
  ],
];
function helpScreen() {
  return `<section class="standard-page help-page"><div class="page-heading"><span class="eyebrow">CONTE COM UM CAMINHO CLARO.</span><h1>Como podemos ajudar?</h1><p>Encontre informações para usar o Vamo.</p></div><div class="help-intro">${icon("help")}<div><strong>Você está na prévia do passageiro.</strong><p>Experimente o fluxo sem chamar um motorista ou realizar pagamentos.</p></div></div><h2 class="small-heading">Dúvidas frequentes</h2><div class="settings-list">${HELP.map(([id, title]) => `<button class="settings-row" data-action="article" data-article="${id}"><span>${escape(title)}</span>${icon("chevron")}</button>`).join("")}</div><div class="support-note">${icon("info")} O atendimento operacional será disponibilizado junto com o serviço real. Esta área não envia mensagens ou chamados.</div></section>`;
}
function accountScreen() {
  return `<section class="standard-page account-page"><div class="page-heading"><span class="eyebrow">O VAMO DO SEU JEITO.</span><h1>Sua conta</h1></div><div class="account-card"><span class="large-avatar">${escape((state.profile.name || "Você").slice(0, 1).toUpperCase())}</span><div><h2>${escape(state.profile.name || "Olá, você.")}</h2><span>Perfil do passageiro · prévia</span></div>${buttonIcon("edit", "Editar meu nome", "edit-profile")}</div><h2 class="small-heading">Seus lugares</h2><div class="settings-list">${["home", "work"].map((key) => `<button class="settings-row" data-action="edit-favorite" data-key="${key}">${icon(key === "home" ? "home" : "work")}<span><strong>${escape(state.favorites[key]?.label || (key === "home" ? "Casa" : "Trabalho"))}</strong><small>${escape(state.favorites[key]?.place.name || "Adicionar endereço")}</small></span>${icon("chevron")}</button>`).join("")}</div><h2 class="small-heading">Para a sua viagem</h2><div class="settings-list"><button class="settings-row" data-action="payment-info">${icon("wallet")}<span><strong>Pagamento da viagem</strong><small>Forma de pagamento a definir</small></span>${icon("chevron")}</button><button class="settings-row" data-action="article" data-article="region">${icon("pin")}<span><strong>Região inicial</strong><small>São José dos Campos e Jacareí</small></span>${icon("chevron")}</button><button class="settings-row" data-action="article" data-article="data">${icon("shield")}<span><strong>Privacidade nesta prévia</strong><small>Informações salvas no aparelho</small></span>${icon("chevron")}</button><button class="settings-row" data-action="nav" data-screen="help">${icon("help")}<span>Central de ajuda</span>${icon("chevron")}</button></div><div class="about-card">${brand()}<p>Passageiro · versão 1.1</p><span>Feito para os seus próximos caminhos.</span></div></section>`;
}
function emptyContent(title, description, label, action) {
  return `<div class="empty-state"><span class="empty-illustration">${icon("route")}</span><h2>${title}</h2><p>${description}</p><button class="primary-button" data-action="${action}">${label} ${icon("arrow")}</button></div>`;
}
function emptyPage(title, description) {
  return `<section class="standard-page">${emptyContent(title, description, "Voltar ao início", "home")}</section>`;
}
function render() {
  const rootScreen = ["home", "history", "help", "account"].includes(screen);
  const views = {
    home: homeScreen,
    planner: plannerScreen,
    options: optionsScreen,
    review: reviewScreen,
    ride: rideScreen,
    history: historyScreen,
    trip: tripDetailScreen,
    help: helpScreen,
    account: accountScreen,
  };
  root.innerHTML = `<div class="app-shell ${rootScreen ? "root-screen" : "journey-screen"}">${rootScreen ? header() : ""}<main class="app-content" id="main-content">${(views[screen] || homeScreen)()}</main>${rootScreen ? navigation("bottom-navigation") : ""}</div>`;
  if (screen === "planner") updatePlanner();
}
function navigate(next, options = {}) {
  closeDialog(false);
  if (options.root) stack = [];
  else if (next !== screen) stack.push({ screen, viewedTripId });
  screen = next;
  if (options.tripId) viewedTripId = options.tripId;
  render();
  if (options.focus)
    requestAnimationFrame(() =>
      document.querySelector(`#${options.focus}`)?.focus(),
    );
  else
    requestAnimationFrame(() => {
      const heading = document.querySelector("main h1");
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    });
}
function goBack({ keyboardFirst = false } = {}) {
  if (keyboardFirst && document.activeElement?.matches("input,textarea")) {
    document.activeElement.blur();
    return;
  }
  if (!overlay.hidden) {
    closeDialog();
    return;
  }
  const previous = stack.pop();
  if (previous) {
    screen = previous.screen;
    viewedTripId = previous.viewedTripId;
    render();
  } else if (screen !== "home") navigate("home", { root: true });
  else if (Capacitor.isNativePlatform()) App.minimizeApp();
}
function findPlace(id) {
  return [
    ...state.recents,
    ...EXAMPLE_PLACES,
    ...Object.values(state.favorites)
      .filter(Boolean)
      .map((f) => f.place),
  ].find((place) => place.id === id);
}
function selectPlace(place, field = activeField) {
  if (!place) return;
  state.draft[field] = JSON.parse(JSON.stringify(place));
  state.draft[`${field}Query`] = place.name;
  state.recents = [
    place,
    ...state.recents.filter((recent) => recent.id !== place.id),
  ].slice(0, 6);
  persist();
  const next =
    field === "origin" ? "destination" : !state.draft.origin ? "origin" : null;
  activeField = next || field;
  render();
  if (next && !state.draft[next])
    requestAnimationFrame(() => document.querySelector(`#${next}`)?.focus());
}
function updatePlanner() {
  const button = document.querySelector("#planner-continue");
  if (button) button.disabled = !state.draft.origin || !state.draft.destination;
  const results = document.querySelector("#search-results");
  if (results) results.innerHTML = searchResults();
}
function showDialog(title, body) {
  opener = document.activeElement;
  overlay.innerHTML = `<section class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div class="dialog-heading"><h2 id="dialog-title">${title}</h2>${buttonIcon("close", "Fechar", "close-dialog")}</div>${body}</section>`;
  overlay.hidden = false;
  root.inert = true;
  requestAnimationFrame(() =>
    overlay
      .querySelector('input:not([type="radio"]),button,[tabindex]')
      ?.focus(),
  );
}
function closeDialog(restore = true) {
  if (overlay.hidden) return;
  overlay.hidden = true;
  overlay.replaceChildren();
  root.inert = false;
  if (restore && opener?.isConnected) opener.focus({ preventScroll: true });
  opener = null;
}
function paymentDialog() {
  showDialog(
    "Pagamento da viagem",
    `<div class="dialog-feature">${icon("wallet")}<strong>Essa escolha vem na próxima etapa.</strong></div><p>A forma de pagamento ainda está sendo definida. O campo já faz parte da revisão e dos detalhes da viagem, mas nenhum método está ativo.</p><div class="gentle-note">Nesta prévia, nenhuma cobrança será realizada.</div><button class="primary-button" data-action="close-dialog">Entendi ${icon("check")}</button>`,
  );
}
function scheduleDialog() {
  const date = state.draft.scheduledAt
    ? new Date(state.draft.scheduledAt)
    : new Date(Date.now() + 3600000);
  const local = new Date(
    date.getTime() - date.getTimezoneOffset() * 60000,
  ).toISOString();
  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  showDialog(
    "Quando vamos?",
    `<form id="schedule-form"><p>Escolha partir agora ou deixe uma data preparada para a viagem.</p><div class="when-options"><label><input type="radio" name="when" value="now" ${!state.draft.scheduledAt ? "checked" : ""}/><span>${icon("clock")} Agora</span></label><label><input type="radio" name="when" value="scheduled" ${state.draft.scheduledAt ? "checked" : ""}/><span>${icon("calendar")} Agendar</span></label></div><div class="date-fields" id="date-fields" ${!state.draft.scheduledAt ? "hidden" : ""}><label>Data<input name="date" type="date" value="${local.slice(0, 10)}" min="${today}" required/></label><label>Horário<input name="time" type="time" value="${local.slice(11, 16)}" required/></label><p class="field-hint">Horário local do aparelho · ${escape(Intl.DateTimeFormat().resolvedOptions().timeZone || "horário local")}</p></div><p class="form-error" role="alert" id="schedule-error"></p><button class="primary-button" type="submit">Salvar horário ${icon("check")}</button></form>`,
  );
}
function favoriteDialog(key) {
  if (!["home", "work"].includes(key)) return;
  const favorite = state.favorites[key];
  showDialog(
    favorite ? "Editar lugar" : "Seu lugar, mais perto",
    `<form id="favorite-form" data-key="${key}"><p>Salve um endereço para encontrar seu próximo caminho mais rápido.</p><label class="form-field">Nome do lugar<input name="label" maxlength="30" value="${escape(favorite?.label || (key === "home" ? "Casa" : "Trabalho"))}" required/></label><label class="form-field">Endereço<input name="address" maxlength="160" minlength="3" placeholder="Rua, número, bairro e cidade" value="${escape(favorite?.place.name || "")}" required/></label><p class="form-error" role="alert" id="favorite-error"></p><button class="primary-button" type="submit">Salvar lugar ${icon("check")}</button>${favorite ? `<button type="button" class="remove-favorite" data-action="remove-favorite" data-key="${key}">Remover este lugar</button>` : ""}</form>`,
  );
}
function helpArticle(id) {
  const article = HELP.find((item) => item[0] === id);
  if (!article) return;
  showDialog(
    article[1],
    `<p class="article-copy">${escape(article[2])}</p><button class="secondary-button" data-action="close-dialog">Tudo certo ${icon("check")}</button>`,
  );
}
async function locate() {
  const button = document.querySelector('[data-action="locate"]');
  if (button) button.disabled = true;
  toast("Buscando a localização do aparelho…");
  try {
    let position;
    if (Capacitor.isNativePlatform()) {
      await Geolocation.requestPermissions({ permissions: ["location"] });
      position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 10000,
      });
    } else
      position = await new Promise((resolve, reject) =>
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 10000,
        }),
      );
    const { latitude, longitude, accuracy } = position.coords;
    selectPlace(
      {
        id: "current-location",
        name: "Minha localização",
        address: `Localização do aparelho · precisão aproximada ${Math.round(accuracy)} m`,
        latitude,
        longitude,
        x: 28,
        y: 66,
      },
      "origin",
    );
    toast("Localização obtida. O mapa desta prévia continua ilustrativo.");
  } catch {
    toast(
      "Não foi possível localizar. Você pode informar o endereço manualmente.",
    );
  } finally {
    const current = document.querySelector('[data-action="locate"]');
    if (current) current.disabled = false;
  }
}

document.addEventListener("click", (event) => {
  if (event.target === overlay) {
    closeDialog();
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;
  const action = button.dataset.action;
  try {
    if (action === "nav") {
      navigate(button.dataset.screen, { root: true });
      return;
    }
    if (action === "home") {
      navigate("home", { root: true });
      return;
    }
    if (action === "back") {
      goBack();
      return;
    }
    if (action === "close-dialog") {
      closeDialog();
      return;
    }
    if (action === "plan") {
      activeField = state.draft.origin ? "destination" : "origin";
      navigate("planner", { focus: activeField });
      return;
    }
    if (action === "edit-route") {
      activeField = "origin";
      navigate("planner", { focus: "origin" });
      return;
    }
    if (action === "select-place") {
      selectPlace(findPlace(button.dataset.place));
      return;
    }
    if (action === "quick-place") {
      const place = findPlace(button.dataset.place);
      if (!place) return;
      state.draft.destination = place;
      state.draft.destinationQuery = place.name;
      persist();
      activeField = state.draft.origin ? "destination" : "origin";
      navigate("planner", state.draft.origin ? {} : { focus: "origin" });
      return;
    }
    if (action === "manual-place") {
      selectPlace(makeManualPlace(state.draft[`${activeField}Query`]));
      return;
    }
    if (action === "clear-destination") {
      state.draft.destination = null;
      state.draft.destinationQuery = "";
      activeField = "destination";
      persist();
      render();
      requestAnimationFrame(() =>
        document.querySelector("#destination")?.focus(),
      );
      return;
    }
    if (action === "locate") {
      locate();
      return;
    }
    if (action === "choose-category" || action === "review") {
      const error = validateDraft(state.draft);
      if (error) {
        toast(error);
        return;
      }
      navigate(action === "review" ? "review" : "options");
      return;
    }
    if (action === "category") {
      state.draft.category = button.dataset.category;
      persist();
      render();
      return;
    }
    if (action === "schedule") {
      scheduleDialog();
      return;
    }
    if (action === "payment-info") {
      paymentDialog();
      return;
    }
    if (action === "favorite") {
      const favorite = state.favorites[button.dataset.key];
      if (!favorite) {
        favoriteDialog(button.dataset.key);
        return;
      }
      state.draft.destination = favorite.place;
      state.draft.destinationQuery = favorite.place.name;
      persist();
      activeField = state.draft.origin ? "destination" : "origin";
      navigate("planner", state.draft.origin ? {} : { focus: "origin" });
      return;
    }
    if (action === "edit-favorite") {
      favoriteDialog(button.dataset.key);
      return;
    }
    if (action === "remove-favorite") {
      state.favorites[button.dataset.key] = null;
      persist();
      closeDialog(false);
      render();
      toast("Lugar removido dos favoritos.");
      return;
    }
    if (action === "edit-profile") {
      showDialog(
        "Como podemos chamar você?",
        `<form id="profile-form"><p>Seu nome nesta prévia fica salvo apenas no aparelho.</p><label class="form-field">Seu nome<input name="name" maxlength="40" value="${escape(state.profile.name)}" autocomplete="given-name" required/></label><button class="primary-button" type="submit">Salvar nome ${icon("check")}</button></form>`,
      );
      return;
    }
    if (action === "confirm-trip") {
      if (activeTrip()) {
        viewedTripId = activeTrip().id;
        navigate("ride", { root: true });
        toast("Você já tem uma simulação em andamento.");
        return;
      }
      const trip = createTrip(state.draft, state.trips);
      state.trips.unshift(trip);
      state.trips = state.trips.slice(0, 100);
      persist();
      navigate("ride", { tripId: trip.id, root: true });
      return;
    }
    if (action === "resume") {
      viewedTripId = button.dataset.trip || activeTrip()?.id;
      navigate("ride");
      return;
    }
    if (action === "advance-trip") {
      const index = state.trips.findIndex(
        (trip) => trip.id === button.dataset.trip,
      );
      if (index < 0) return;
      state.trips[index] = transitionTrip(
        state.trips[index],
        NEXT_STATUS[state.trips[index].status],
      );
      persist();
      render();
      return;
    }
    if (action === "cancel-trip") {
      showDialog(
        "Encerrar esta simulação?",
        `<p>A viagem ficará registrada como cancelada. Nenhum valor será cobrado.</p><button class="primary-button" data-action="close-dialog">Continuar viagem ${icon("arrow")}</button><button class="cancel-confirm" data-action="confirm-cancel" data-trip="${escape(button.dataset.trip)}">Sim, encerrar simulação</button>`,
      );
      return;
    }
    if (action === "confirm-cancel") {
      const index = state.trips.findIndex(
        (trip) => trip.id === button.dataset.trip,
      );
      if (index < 0) return;
      state.trips[index] = transitionTrip(state.trips[index], "cancelled");
      persist();
      closeDialog(false);
      render();
      toast("Simulação encerrada e salva no histórico.");
      return;
    }
    if (action === "history-filter") {
      historyFilter = button.dataset.filter;
      render();
      return;
    }
    if (action === "trip-detail") {
      navigate("trip", { tripId: button.dataset.trip });
      return;
    }
    if (action === "repeat") {
      const trip = state.trips.find((item) => item.id === button.dataset.trip);
      if (!trip) return;
      state.draft = {
        ...initialState().draft,
        origin: trip.origin,
        destination: trip.destination,
        originQuery: trip.origin.name,
        destinationQuery: trip.destination.name,
        category: trip.category,
      };
      persist();
      navigate("planner");
      return;
    }
    if (action === "rate") {
      const trip = state.trips.find((item) => item.id === button.dataset.trip);
      if (!trip || trip.status !== "completed") return;
      trip.rating = Math.max(1, Math.min(5, Number(button.dataset.rating)));
      persist();
      render();
      toast("Avaliação de exemplo salva.");
      return;
    }
    if (action === "help-trip") {
      showDialog(
        "Ajuda sobre esta viagem",
        `<div class="help-trip-reference">${icon("trips")} Referência ${escape(button.dataset.trip.slice(-8).toUpperCase())}</div><p>Os detalhes desta simulação estão salvos no seu histórico. Como não houve viagem real, esta prévia não abre chamados ou envia mensagens.</p><button class="secondary-button" data-action="article" data-article="start">Como usar o Vamo ${icon("chevron")}</button>`,
      );
      return;
    }
    if (action === "article") {
      helpArticle(button.dataset.article);
      return;
    }
  } catch (error) {
    toast(error.message || "Não foi possível concluir. Tente novamente.");
  }
});
document.addEventListener("focusin", (event) => {
  if (event.target.matches("[data-field]")) {
    activeField = event.target.dataset.field;
    updatePlanner();
  }
});
document.addEventListener("input", (event) => {
  if (!event.target.matches("[data-field]")) return;
  const field = event.target.dataset.field;
  activeField = field;
  state.draft[field] = null;
  state.draft[`${field}Query`] = event.target.value.slice(0, 160);
  persist();
  event.target.closest(".location-field")?.classList.remove("valid");
  updatePlanner();
});
document.addEventListener("change", (event) => {
  if (event.target.matches('input[name="when"]'))
    document.querySelector("#date-fields").hidden =
      event.target.value === "now";
});
document.addEventListener("submit", (event) => {
  const form = event.target;
  event.preventDefault();
  const data = new FormData(form);
  if (form.id === "schedule-form") {
    let scheduledAt = null;
    if (data.get("when") === "scheduled") {
      const date = new Date(`${data.get("date")}T${data.get("time")}`);
      if (!Number.isFinite(date.getTime()) || date.getTime() <= Date.now()) {
        document.querySelector("#schedule-error").textContent =
          "Escolha uma data e um horário futuros.";
        return;
      }
      scheduledAt = date.toISOString();
    }
    state.draft.scheduledAt = scheduledAt;
    persist();
    closeDialog(false);
    render();
    toast(
      scheduledAt ? "Data e horário salvos." : "Partida alterada para agora.",
    );
    return;
  }
  if (form.id === "favorite-form") {
    try {
      const key = form.dataset.key;
      if (!["home", "work"].includes(key)) return;
      state.favorites[key] = {
        label: String(data.get("label")).trim().slice(0, 30) || "Meu lugar",
        place: makeManualPlace(data.get("address")),
      };
      persist();
      closeDialog(false);
      render();
      toast("Seu lugar foi salvo.");
    } catch (error) {
      document.querySelector("#favorite-error").textContent = error.message;
    }
    return;
  }
  if (form.id === "profile-form") {
    const name = String(data.get("name")).trim().slice(0, 40);
    if (!name) return;
    state.profile.name = name;
    persist();
    closeDialog(false);
    render();
    toast("Nome salvo neste aparelho.");
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !overlay.hidden) {
    closeDialog();
    return;
  }
  if (event.key !== "Tab" || overlay.hidden) return;
  const elements = [
    ...overlay.querySelectorAll(
      'button,input,select,textarea,a[href],[tabindex="0"]',
    ),
  ].filter((element) => !element.disabled && element.getClientRects().length);
  if (!elements.length) return;
  const first = elements[0],
    last = elements.at(-1);
  if (event.shiftKey && document.activeElement === first) {
    last.focus();
    event.preventDefault();
  } else if (!event.shiftKey && document.activeElement === last) {
    first.focus();
    event.preventDefault();
  }
});
function viewportHeight() {
  document.documentElement.style.setProperty(
    "--app-height",
    `${window.visualViewport?.height || window.innerHeight}px`,
  );
}
window.visualViewport?.addEventListener("resize", viewportHeight);
window.addEventListener("resize", viewportHeight);
viewportHeight();
if (Capacitor.isNativePlatform())
  App.addListener("backButton", () => goBack({ keyboardFirst: true }));
render();
