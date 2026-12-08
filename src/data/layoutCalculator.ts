import { RoomId, WEDDING_ROOMS, WeddingRoom } from './weddingRooms';

export type SeatingStyleId =
  | 'round-banquet'
  | 'royal-harvest'
  | 'theatre-rows'
  | 'cocktail';

export type ZoneId = 'danceFloor' | 'stage' | 'bar';

export interface ActiveZones {
  danceFloor: boolean;
  stage: boolean;
  bar: boolean;
}

export interface SeatingStyleMeta {
  id: SeatingStyleId;
  label: string;
  shortLabel: string;
  guestsPerUnit: number;
  unitSingular: string;
  unitPlural: string;
  detail: string;
  hasBridalTable: boolean;
}

export const SEATING_STYLES: SeatingStyleMeta[] = [
  {
    id: 'round-banquet',
    label: 'Round Banquet',
    shortLabel: 'Round Banquet',
    guestsPerUnit: 10,
    unitSingular: 'Round Table',
    unitPlural: 'Round Tables',
    detail: '10 guests / table',
    hasBridalTable: true,
  },
  {
    id: 'royal-harvest',
    label: 'Royal Harvest Long Tables',
    shortLabel: 'Royal Harvest',
    guestsPerUnit: 16,
    unitSingular: 'Long Table',
    unitPlural: 'Long Tables',
    detail: '16 guests / long table',
    hasBridalTable: true,
  },
  {
    id: 'theatre-rows',
    label: 'Ceremony Theatre Rows',
    shortLabel: 'Theatre Rows',
    guestsPerUnit: 12,
    unitSingular: 'Theatre Row',
    unitPlural: 'Theatre Rows',
    detail: '12 seats / row · central aisle',
    hasBridalTable: false,
  },
  {
    id: 'cocktail',
    label: 'Cocktail Reception',
    shortLabel: 'Cocktail',
    guestsPerUnit: 6,
    unitSingular: 'High-Top Table',
    unitPlural: 'High-Top Tables',
    detail: '6 guests / high-top',
    hasBridalTable: false,
  },
];

export interface ZoneMeta {
  id: ZoneId;
  label: string;
  footprintSqm: number;
  description: string;
  defaultSize: { w: number; h: number };
}

export const ZONE_DEFINITIONS: ZoneMeta[] = [
  {
    id: 'danceFloor',
    label: 'Central Dance Floor',
    footprintSqm: 85,
    description: '85 m² teak parquet floor',
    defaultSize: { w: 180, h: 120 },
  },
  {
    id: 'stage',
    label: 'Live Band / Stage',
    footprintSqm: 65,
    description: '65 m² elevated acoustic deck',
    defaultSize: { w: 220, h: 68 },
  },
  {
    id: 'bar',
    label: 'Champagne Bar Lounge',
    footprintSqm: 50,
    description: '50 m² brass bar & lounge',
    defaultSize: { w: 145, h: 74 },
  },
];

export interface RoomBlueprintGeometry {
  roomId: RoomId;
  widthMeters: number;
  depthMeters: number;
  viewBoxWidth: number;
  viewBoxHeight: number;
  roomRect: { x: number; y: number; w: number; h: number };
  architecturalFeature: 'columns-glass' | 'paddy-terrace' | 'banyan-pool';
  featureLabel: string;
  southWallLabel: string;
}

export const ROOM_BLUEPRINTS: Record<RoomId, RoomBlueprintGeometry> = {
  'lotus-ballroom': {
    roomId: 'lotus-ballroom',
    widthMeters: 40,
    depthMeters: 30,
    viewBoxWidth: 800,
    viewBoxHeight: 600,
    roomRect: { x: 56, y: 64, w: 688, h: 484 },
    architecturalFeature: 'columns-glass',
    featureLabel: 'Manicured Lotus Lawn & Teak Clerestory',
    southWallLabel: 'Grand Foyer Entrance',
  },
  'verandah-balcony': {
    roomId: 'verandah-balcony',
    widthMeters: 30,
    depthMeters: 15,
    viewBoxWidth: 800,
    viewBoxHeight: 600,
    // Exact 2:1 panoramic verandah footprint (688 x 344) centered vertically inside 800x600
    roomRect: { x: 56, y: 138, w: 688, h: 344 },
    architecturalFeature: 'paddy-terrace',
    featureLabel: 'Panoramic Paddy Valley Overlook & Teak Colonnade',
    southWallLabel: 'Main Pavilion Colonnade Archways',
  },
  'banyan-courtyard': {
    roomId: 'banyan-courtyard',
    widthMeters: 34,
    depthMeters: 25,
    viewBoxWidth: 800,
    viewBoxHeight: 588,
    roomRect: { x: 56, y: 64, w: 688, h: 472 },
    architecturalFeature: 'banyan-pool',
    featureLabel: 'Banyan Reflecting Pool & Estate Gardens',
    southWallLabel: 'Grand Foyer Entrance',
  },
};

export function getZoneSizeForRoom(
  zoneId: ZoneId,
  roomId: RoomId
): { w: number; h: number } {
  const base = ZONE_DEFINITIONS.find((z) => z.id === zoneId)!.defaultSize;
  if (roomId !== 'verandah-balcony') return base;

  // Compact proportional footprints for the shallower 2:1 verandah depth
  switch (zoneId) {
    case 'stage':
      return { w: 192, h: 52 };
    case 'danceFloor':
      return { w: 156, h: 90 };
    case 'bar':
      return { w: 132, h: 56 };
  }
}

export type CapacityFitStatus = 'fit' | 'tight' | 'over';

export interface LayoutCalculation {
  room: WeddingRoom;
  seatingStyle: SeatingStyleMeta;
  guestCount: number;
  unitCount: number;
  bridalTableCount: number;
  summaryText: string;
  activeZoneSqm: number;
  usableAreaSqm: number;
  baseMaxCapacity: number;
  adjustedMaxCapacity: number;
  utilizationPercent: number;
  fitStatus: CapacityFitStatus;
  fitLabel: string;
  recommendedRoom: WeddingRoom | null;
  recommendedStyle: SeatingStyleMeta | null;
}

export function getBaseMaxCapacity(room: WeddingRoom, style: SeatingStyleId): number {
  switch (style) {
    case 'round-banquet':
    case 'royal-harvest':
      return room.capacities.banquet;
    case 'theatre-rows':
      return room.capacities.theatre;
    case 'cocktail':
      return room.capacities.cocktail;
  }
}

export function calculateAdjustedCapacity(
  room: WeddingRoom,
  style: SeatingStyleId,
  zones: ActiveZones
): { activeZoneSqm: number; usableAreaSqm: number; adjustedMaxCapacity: number } {
  const activeZoneSqm = ZONE_DEFINITIONS.reduce(
    (sum, zone) => (zones[zone.id] ? sum + zone.footprintSqm : sum),
    0
  );
  const usableAreaSqm = Math.max(Math.round(room.areaSqm * 0.45), room.areaSqm - activeZoneSqm);
  const baseMax = getBaseMaxCapacity(room, style);
  const adjustedMaxCapacity = Math.max(
    20,
    Math.round(baseMax * (usableAreaSqm / room.areaSqm))
  );

  return { activeZoneSqm, usableAreaSqm, adjustedMaxCapacity };
}

export function calculateLayoutMetrics(
  roomId: RoomId,
  guestCount: number,
  styleId: SeatingStyleId,
  zones: ActiveZones
): LayoutCalculation {
  const room = WEDDING_ROOMS.find((r) => r.id === roomId) ?? WEDDING_ROOMS[0];
  const seatingStyle = SEATING_STYLES.find((s) => s.id === styleId) ?? SEATING_STYLES[0];

  const clampedGuests = Math.max(30, Math.min(650, Math.round(guestCount)));
  const unitCount = Math.ceil(clampedGuests / seatingStyle.guestsPerUnit);
  const bridalTableCount = seatingStyle.hasBridalTable ? 1 : 0;

  const unitLabel = unitCount === 1 ? seatingStyle.unitSingular : seatingStyle.unitPlural;
  const summaryText =
    bridalTableCount > 0
      ? `${unitCount} ${unitLabel} + 1 Bridal Head Table`
      : `${unitCount} ${unitLabel}`;

  const baseMaxCapacity = getBaseMaxCapacity(room, styleId);
  const { activeZoneSqm, usableAreaSqm, adjustedMaxCapacity } = calculateAdjustedCapacity(
    room,
    styleId,
    zones
  );

  const utilizationPercent = Math.round((clampedGuests / adjustedMaxCapacity) * 100);

  let fitStatus: CapacityFitStatus = 'fit';
  let fitLabel = 'Comfortable Fit';
  if (utilizationPercent > 100) {
    fitStatus = 'over';
    fitLabel = 'Exceeds Room Capacity';
  } else if (utilizationPercent > 82) {
    fitStatus = 'tight';
    fitLabel = 'Optimal Full';
  }

  let recommendedRoom: WeddingRoom | null = null;
  let recommendedStyle: SeatingStyleMeta | null = null;

  if (fitStatus === 'over') {
    const sortedByArea = [...WEDDING_ROOMS].sort((a, b) => a.areaSqm - b.areaSqm);
    recommendedRoom =
      sortedByArea.find((candidate) => {
        if (candidate.id === room.id) return false;
        const { adjustedMaxCapacity: candidateCap } = calculateAdjustedCapacity(
          candidate,
          styleId,
          zones
        );
        return candidateCap >= clampedGuests;
      }) ?? null;

    if (!recommendedRoom && room.id !== 'lotus-ballroom') {
      const lotus = WEDDING_ROOMS.find((r) => r.id === 'lotus-ballroom');
      if (lotus) {
        const lotusCap = calculateAdjustedCapacity(lotus, styleId, zones).adjustedMaxCapacity;
        if (lotusCap > adjustedMaxCapacity) {
          recommendedRoom = lotus;
        }
      }
    }

    if (!recommendedRoom) {
      recommendedStyle =
        SEATING_STYLES.find((candidateStyle) => {
          const cap = calculateAdjustedCapacity(
            room,
            candidateStyle.id,
            zones
          ).adjustedMaxCapacity;
          return cap >= clampedGuests;
        }) ?? null;
    }
  }

  return {
    room,
    seatingStyle,
    guestCount: clampedGuests,
    unitCount,
    bridalTableCount,
    summaryText,
    activeZoneSqm,
    usableAreaSqm,
    baseMaxCapacity,
    adjustedMaxCapacity,
    utilizationPercent,
    fitStatus,
    fitLabel,
    recommendedRoom,
    recommendedStyle,
  };
}
