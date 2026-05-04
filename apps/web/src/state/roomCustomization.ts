export type RoomSelection = {
  bed: string;
  toy: string;
  bowl: string;
  background: string;
};

export const DEFAULT_ROOM_SELECTION: RoomSelection = {
  bed: "Cozy",
  toy: "Ball",
  bowl: "Blue",
  background: "Meadow",
};

const STORAGE_KEY = "pawductive-room-customization-v1";

const BEDS = new Set(["Cozy", "Cloud", "Royal"]);
const TOYS = new Set(["Ball", "Bone", "Rope"]);
const BOWLS = new Set(["Blue", "Pink", "Gold"]);
const BACKGROUNDS = new Set(["Meadow", "Sunset", "Candy", "Ocean"]);

function coerceSelection(parsed: unknown): RoomSelection {
  if (!parsed || typeof parsed !== "object") return { ...DEFAULT_ROOM_SELECTION };
  const o = parsed as Record<string, unknown>;
  const bed = typeof o.bed === "string" && BEDS.has(o.bed) ? o.bed : DEFAULT_ROOM_SELECTION.bed;
  const toy = typeof o.toy === "string" && TOYS.has(o.toy) ? o.toy : DEFAULT_ROOM_SELECTION.toy;
  const bowl = typeof o.bowl === "string" && BOWLS.has(o.bowl) ? o.bowl : DEFAULT_ROOM_SELECTION.bowl;
  const background =
    typeof o.background === "string" && BACKGROUNDS.has(o.background)
      ? o.background
      : DEFAULT_ROOM_SELECTION.background;
  return { bed, toy, bowl, background };
}

export function loadRoomSelection(): RoomSelection {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ROOM_SELECTION };
    return coerceSelection(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_ROOM_SELECTION };
  }
}

export function saveRoomSelection(selection: RoomSelection) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
  } catch {
    // ignore quota / private mode
  }
}
