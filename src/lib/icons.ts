/**
 * Iconos Material Symbols Rounded (el set del Figma, con versión línea y relleno).
 * Solo se descargan los nombres de esta lista: añade aquí cualquier icono nuevo.
 */
export const ICON_NAMES = [
  "account_circle", "add", "add_circle", "all_inclusive", "apartment", "arrow_back", "arrow_forward",
  "attach_file", "auto_awesome", "backpack", "badge", "beach_access", "bed", "bolt", "cake", "calendar_month", "chat", "park", "tour", "volume_up", "expand_less", "policy", "cookie", "gavel", "replay",
  "call", "check", "check_circle", "checkroom", "chevron_right", "child_care", "close", "credit_card",
  "delete", "description", "devices", "directions_bus", "directions_car", "directions_walk", "eco", "edit",
  "euro", "event", "explore", "family_restroom", "favorite", "filter_list", "flight", "flight_land",
  "flight_takeoff", "group", "groups", "hiking", "home", "hotel", "info", "keyboard_arrow_down", "landscape",
  "language", "local_activity", "local_offer", "location_on", "lock", "logout", "luggage", "mail", "map",
  "mic", "more_vert", "museum", "nightlife", "notifications", "payments", "percent", "person", "person_search",
  "pets", "photo_camera", "play_arrow", "restaurant", "schedule", "search", "send", "settings", "share",
  "shopping_bag", "spa", "star", "subway", "sunny", "swap_horiz", "train", "translate", "tune", "visibility",
  "visibility_off", "wine_bar", "signal_cellular_alt", "wifi", "battery_full", "directions_boat", "trip_origin", "chat_bubble", "arrow_upward", "arrow_downward", "remove_circle", "task_alt", "hourglass_top", "content_copy", "no_food", "warning", "ev_station", "airport_shuttle", "key", "person_add", "person_remove", "sports_soccer", "fitness_center", "music_note", "local_cafe", "sports_bar",
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export const iconFontHref =
  "https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,300..600,0..1,0&icon_names=" +
  [...ICON_NAMES].toSorted().join(",") +
  "&display=block";
