import type { CategoryId, CityFilter, Locale, TimeWindow } from "../types/events";

export interface Dictionary {
  siteTitle: string;
  siteTagline: string;
  exploreView: string;
  calendarView: string;
  themeToggle: string;
  langToggle: string;
  openCalendarCta: string;
  tonightWeekendCta: string;
  eventsCount: (n: number) => string;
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
  loadingEdition: string;
  errorEdition: string;
  emptyFilter: string;
  clearFilters: string;
  footerNote: string;
  shortcutsLabel: string;
  share: string;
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
  todayLabel: string;
  tomorrowLabel: string;
  calendarSelectDay: string;
  calendarNoEvents: string;
  calendarJumpToday: string;
  weekdaysShort: string[];
  backToTop: string;
}

const EN: Dictionary = {
  siteTitle: "Acontece",
  siteTagline: "What's Happening in Portugal",
  exploreView: "Explore",
  calendarView: "Calendar",
  themeToggle: "Toggle dark mode",
  langToggle: "Switch to Portuguese",
  openCalendarCta: "Open Calendar",
  tonightWeekendCta: "This Weekend",
  eventsCount: (n) => `${n} ${n === 1 ? "event" : "events"}`,
  cities: {
    all: "All Portugal",
    porto: "Porto",
    lisbon: "Lisbon"
  },
  timeWindows: {
    all: "All Upcoming",
    tonight: "Tonight",
    tomorrow: "Tomorrow",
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
  searchPlaceholder: "Search artist, venue, city…",
  spotlightBadge: "Featured Pick",
  freeTag: "Free",
  seenTag: "Seen",
  save: "Save",
  saved: "Saved",
  savedToast: "Saved to your lineup",
  removedToast: "Removed from saved",
  copiedToast: "Event link copied",
  openTickets: "Tickets & Info",
  ticketsShort: "Info",
  loadingEdition: "Curating what's happening in Portugal…",
  errorEdition: "Unable to load events:",
  emptyFilter: "No events match these filters. Try another city, date window, or search.",
  clearFilters: "Reset filters",
  footerNote: "Acontece · Curated daily cultural radar for Portugal (Porto & Lisbon). Refreshed every morning.",
  shortcutsLabel: "Shortcuts",
  share: "Share",
  alsoOn: "Also on",
  quickRadarTitle: "Don't Miss · Up Next",
  freeOnly: "Free",
  addToCalendar: "Add to Calendar",
  calendarToast: "Calendar file (.ics) downloaded",
  quickViewTitle: "Event Details",
  detailWhen: "When",
  detailWhere: "Venue",
  detailSource: "Source",
  detailPrice: "Admission",
  todayLabel: "Today",
  tomorrowLabel: "Tomorrow",
  calendarSelectDay: "Select a day to see events",
  calendarNoEvents: "No scheduled events on this date for the current filters.",
  calendarJumpToday: "Today",
  weekdaysShort: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  backToTop: "Top"
};

const PT: Dictionary = {
  siteTitle: "Acontece",
  siteTagline: "O que acontece em Portugal",
  exploreView: "Explorar",
  calendarView: "Calendário",
  themeToggle: "Alternar modo escuro",
  langToggle: "Mudar para Inglês",
  openCalendarCta: "Ver Calendário",
  tonightWeekendCta: "Fim de Semana",
  eventsCount: (n) => `${n} ${n === 1 ? "evento" : "eventos"}`,
  cities: {
    all: "Todo o País",
    porto: "Porto",
    lisbon: "Lisboa"
  },
  timeWindows: {
    all: "Todos",
    tonight: "Hoje",
    tomorrow: "Amanhã",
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
  searchPlaceholder: "Pesquisar artista, sala, cidade…",
  spotlightBadge: "Destaque",
  freeTag: "Entrada Livre",
  seenTag: "Visto",
  save: "Guardar",
  saved: "Guardado",
  savedToast: "Guardado na tua agenda",
  removedToast: "Removido dos guardados",
  copiedToast: "Link copiado",
  openTickets: "Bilhetes & Info",
  ticketsShort: "Info",
  loadingEdition: "A carregar o que acontece em Portugal…",
  errorEdition: "Não foi possível carregar os eventos:",
  emptyFilter: "Nenhum evento corresponde a estes filtros. Tenta outra cidade, data ou pesquisa.",
  clearFilters: "Limpar filtros",
  footerNote: "Acontece · Radar cultural diário para Portugal (Porto e Lisboa). Atualizado todas as manhãs.",
  shortcutsLabel: "Atalhos",
  share: "Partilhar",
  alsoOn: "Também em",
  quickRadarTitle: "Não Perder · A Seguir",
  freeOnly: "Gratuito",
  addToCalendar: "Adicionar ao Calendário",
  calendarToast: "Ficheiro de calendário (.ics) transferido",
  quickViewTitle: "Detalhes do Evento",
  detailWhen: "Quando",
  detailWhere: "Local",
  detailSource: "Fonte",
  detailPrice: "Entrada",
  todayLabel: "Hoje",
  tomorrowLabel: "Amanhã",
  calendarSelectDay: "Escolhe um dia para ver os eventos",
  calendarNoEvents: "Sem eventos agendados neste dia para os filtros atuais.",
  calendarJumpToday: "Hoje",
  weekdaysShort: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
  backToTop: "Topo"
};

export const DICTIONARIES: Record<Locale, Dictionary> = { en: EN, pt: PT };

export function getDict(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
