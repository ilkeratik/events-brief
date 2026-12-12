import type { CategoryId, CityFilter, Locale, ReelsDeckMode, TimeWindow } from "../types/events";

export interface Dictionary {
  siteTitle: string;
  siteTagline: string;
  editionPrefix: string;
  archive: string;
  brief: string;
  reels: string;
  sources: string;
  themeToggle: string;
  langToggle: string;
  startReels: string;
  tonightWeekendReels: string;
  eventsCount: (n: number) => string;
  sourcesActive: (active: number, total: number) => string;
  cities: Record<CityFilter, string>;
  timeWindows: Record<TimeWindow, string>;
  categories: Record<CategoryId, { label: string; short: string }>;
  filterAll: string;
  filterSaved: string;
  searchPlaceholder: string;
  spotlightBadge: string;
  freeTag: string;
  seenTag: string;
  save: string;
  saved: string;
  savedToast: string;
  removedToast: string;
  copiedToast: string;
  openTickets: string;
  ticketsShort: string;
  openInReels: string;
  swipeBeat: string;
  loadingEdition: string;
  errorEdition: string;
  emptyFilter: string;
  clearFilters: string;
  footerNote: string;
  shortcutsLabel: string;
  archiveTitle: string;
  archiveSubtitle: string;
  archiveEmpty: string;
  latestBadge: string;
  sourcesTitle: string;
  sourcesSubtitle: string;
  sourcesOpenGroup: string;
  sourcesKeyedGroup: string;
  sourcesKeyHint: (envVar: string) => string;
  statusLabels: {
    ok: string;
    skipped_no_key: string;
    rate_limited: string;
    error: string;
  };
  reelsDeck: Record<ReelsDeckMode, string>;
  reelsHoldHint: string;
  reelsDoneTitle: string;
  reelsDoneSub: (n: number) => string;
  reelsBackToBrief: string;
  reelsPreviousEdition: string;
  reelsAutoOff: string;
  reelsNextBeat: string;
  reelsShare: string;
  alsoOn: string;
  quickRadarTitle: string;
  freeOnly: string;
  addToCalendar: string;
  calendarToast: string;
  quickViewTitle: string;
  detailWhen: string;
  detailWhere: string;
  detailSource: string;
  detailPrice: string;
}

const EN: Dictionary = {
  siteTitle: "Events Brief",
  siteTagline: "Porto & Lisbon Daily Cultural Radar",
  editionPrefix: "Edition",
  archive: "Archive",
  brief: "Brief",
  reels: "Reels",
  sources: "Sources",
  themeToggle: "Toggle dark mode",
  langToggle: "Switch to Portuguese",
  startReels: "Swipe Reels",
  tonightWeekendReels: "Tonight & Weekend",
  eventsCount: (n) => `${n} ${n === 1 ? "event" : "events"}`,
  sourcesActive: (active, total) => `${active}/${total} sources live`,
  cities: {
    all: "Porto & Lisbon",
    porto: "Porto",
    lisbon: "Lisbon"
  },
  timeWindows: {
    all: "All Upcoming",
    tonight: "Tonight",
    weekend: "This Weekend",
    week: "Next 7 Days",
    festivals: "Festivals & Ahead"
  },
  categories: {
    concerts: { label: "Concerts & Live Music", short: "Concerts" },
    electronic: { label: "Electronic & Club", short: "Club" },
    festivals: { label: "Festivals & Big Stages", short: "Festivals" },
    arts: { label: "Arts, Theatre & Film", short: "Arts" },
    markets: { label: "Markets, Food & Pop-ups", short: "Markets" },
    talks: { label: "Talks, Comedy & Community", short: "Talks" }
  },
  filterAll: "All",
  filterSaved: "Saved",
  searchPlaceholder: "Search artist, venue, neighborhood…",
  spotlightBadge: "Editor's Pick",
  freeTag: "Free",
  seenTag: "Seen",
  save: "Save",
  saved: "Saved",
  savedToast: "Saved to your lineup",
  removedToast: "Removed from saved",
  copiedToast: "Event link copied",
  openTickets: "Tickets & Info",
  ticketsShort: "Info",
  openInReels: "View in Reels",
  swipeBeat: "Swipe beat",
  loadingEdition: "Loading today's cultural edition…",
  errorEdition: "Unable to load edition:",
  emptyFilter: "No events match these filters. Try widening the city, date window, or search.",
  clearFilters: "Reset filters",
  footerNote: "Automated daily radar for Porto & Lisbon. Updated every morning at 06:30 UTC.",
  shortcutsLabel: "Shortcuts",
  archiveTitle: "Past Editions",
  archiveSubtitle: "Browse previous daily snapshots of Porto & Lisbon events",
  archiveEmpty: "No archived editions yet.",
  latestBadge: "Latest",
  sourcesTitle: "Source Connectors",
  sourcesSubtitle:
    "Live open sources run daily with zero keys. Walled-garden connectors (Google Events, Instagram, X) activate automatically when secrets are added.",
  sourcesOpenGroup: "Open Public Sources",
  sourcesKeyedGroup: "Pluggable API Connectors",
  sourcesKeyHint: (envVar) => `Set ${envVar} in GitHub Secrets to enable`,
  statusLabels: {
    ok: "Live",
    skipped_no_key: "Key Needed",
    rate_limited: "Rate Limited",
    error: "Unavailable"
  },
  reelsDeck: {
    all: "All",
    topPicks: "Top Picks",
    tonightWeekend: "Weekend",
    saved: "Saved"
  },
  reelsHoldHint: "Hold to pause · ↑↓ swipe · N next beat · S save",
  reelsDoneTitle: "You've scanned the full radar.",
  reelsDoneSub: (n) => `${n} curated events reviewed across Porto & Lisbon.`,
  reelsBackToBrief: "Back to Brief",
  reelsPreviousEdition: "Previous Edition",
  reelsAutoOff: "Auto",
  reelsNextBeat: "Next beat",
  reelsShare: "Share",
  alsoOn: "Also on",
  quickRadarTitle: "Don't Miss · Up Next",
  freeOnly: "Free",
  addToCalendar: "Add to Calendar",
  calendarToast: "Calendar file (.ics) downloaded",
  quickViewTitle: "Event Details",
  detailWhen: "When",
  detailWhere: "Venue",
  detailSource: "Source",
  detailPrice: "Admission"
};

const PT: Dictionary = {
  siteTitle: "Events Brief",
  siteTagline: "Radar Cultural Diário · Porto & Lisboa",
  editionPrefix: "Edição",
  archive: "Arquivo",
  brief: "Resumo",
  reels: "Reels",
  sources: "Fontes",
  themeToggle: "Alternar modo escuro",
  langToggle: "Mudar para Inglês",
  startReels: "Ver em Reels",
  tonightWeekendReels: "Hoje & Fim de Semana",
  eventsCount: (n) => `${n} ${n === 1 ? "evento" : "eventos"}`,
  sourcesActive: (active, total) => `${active}/${total} fontes ativas`,
  cities: {
    all: "Porto & Lisboa",
    porto: "Porto",
    lisbon: "Lisboa"
  },
  timeWindows: {
    all: "Todos",
    tonight: "Hoje",
    weekend: "Fim de Semana",
    week: "Próx. 7 Dias",
    festivals: "Festivais & Futuro"
  },
  categories: {
    concerts: { label: "Concertos & Música ao Vivo", short: "Concertos" },
    electronic: { label: "Eletrónica & Clubbing", short: "Club" },
    festivals: { label: "Festivais & Grandes Palcos", short: "Festivais" },
    arts: { label: "Artes, Teatro & Cinema", short: "Artes" },
    markets: { label: "Mercados, Gastronomia & Pop-ups", short: "Mercados" },
    talks: { label: "Conversas, Comédia & Comunidade", short: "Conversas" }
  },
  filterAll: "Todos",
  filterSaved: "Guardados",
  searchPlaceholder: "Pesquisar artista, sala, bairro…",
  spotlightBadge: "Destaque do Dia",
  freeTag: "Entrada Livre",
  seenTag: "Visto",
  save: "Guardar",
  saved: "Guardado",
  savedToast: "Guardado na tua agenda",
  removedToast: "Removido dos guardados",
  copiedToast: "Link copiado",
  openTickets: "Bilhetes & Info",
  ticketsShort: "Info",
  openInReels: "Ver em Reels",
  swipeBeat: "Ver secção",
  loadingEdition: "A carregar a edição cultural de hoje…",
  errorEdition: "Não foi possível carregar a edição:",
  emptyFilter: "Nenhum evento corresponde a estes filtros. Tenta alargar a cidade, datas ou pesquisa.",
  clearFilters: "Limpar filtros",
  footerNote: "Radar diário automático para o Porto e Lisboa. Atualizado todas as manhãs às 06:30 UTC.",
  shortcutsLabel: "Atalhos",
  archiveTitle: "Edições Anteriores",
  archiveSubtitle: "Explora edições diárias anteriores de eventos no Porto e Lisboa",
  archiveEmpty: "Ainda não existem edições arquivadas.",
  latestBadge: "Atual",
  sourcesTitle: "Fontes & Conectores",
  sourcesSubtitle:
    "As fontes públicas correm diariamente sem chaves. Os conectores de API (Google Events, Instagram, X) ativam automaticamente ao configurar secrets.",
  sourcesOpenGroup: "Fontes Públicas Abertas",
  sourcesKeyedGroup: "Conectores de API Opcionais",
  sourcesKeyHint: (envVar) => `Define ${envVar} nos GitHub Secrets para ativar`,
  statusLabels: {
    ok: "Ativa",
    skipped_no_key: "Requer Chave",
    rate_limited: "Limitada",
    error: "Indisponível"
  },
  reelsDeck: {
    all: "Todos",
    topPicks: "Destaques",
    tonightWeekend: "Fim de Semana",
    saved: "Guardados"
  },
  reelsHoldHint: "Prime para pausar · ↑↓ navegar · N próxima secção · S guardar",
  reelsDoneTitle: "Percorreste todo o radar.",
  reelsDoneSub: (n) => `${n} eventos curados revistos entre o Porto e Lisboa.`,
  reelsBackToBrief: "Voltar ao Resumo",
  reelsPreviousEdition: "Edição Anterior",
  reelsAutoOff: "Auto",
  reelsNextBeat: "Próxima secção",
  reelsShare: "Partilhar",
  alsoOn: "Também em",
  quickRadarTitle: "Não Perder · A Seguir",
  freeOnly: "Gratuito",
  addToCalendar: "Adicionar ao Calendário",
  calendarToast: "Ficheiro de calendário (.ics) transferido",
  quickViewTitle: "Detalhes do Evento",
  detailWhen: "Quando",
  detailWhere: "Local",
  detailSource: "Fonte",
  detailPrice: "Entrada"
};

export const DICTIONARIES: Record<Locale, Dictionary> = { en: EN, pt: PT };

export function getDict(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
