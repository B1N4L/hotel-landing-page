import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  ActiveZones,
  LayoutCalculation,
  SeatingStyleId,
  ZoneId,
  calculateLayoutMetrics,
} from '../data/layoutCalculator';
import {
  LightingMode,
  RoomId,
  SupportedEventTypeId,
  WEDDING_ROOMS,
  WeddingRoom,
} from '../data/weddingRooms';

export type InquiryOccasionType = SupportedEventTypeId | 'general';

export const INQUIRY_OCCASION_LABELS: Record<InquiryOccasionType, string> = {
  weddings: 'Destination Wedding',
  'private-galas': 'Private Party / Gala',
  'corporate-summits': 'Corporate Summit',
  general: 'General Event Inquiry',
};

interface InquiryOverrides {
  roomId?: RoomId;
  lightingMode?: LightingMode;
  occasionType?: InquiryOccasionType;
}

interface EventConfigContextValue {
  selectedRoomId: RoomId;
  selectedRoom: WeddingRoom;
  setSelectedRoomId: (roomId: RoomId) => void;
  lightingMode: LightingMode;
  setLightingMode: (mode: LightingMode) => void;
  seatingStyleId: SeatingStyleId;
  setSeatingStyleId: (styleId: SeatingStyleId) => void;
  guestCount: number;
  setGuestCount: (count: number) => void;
  zones: ActiveZones;
  toggleZone: (zoneId: ZoneId) => void;
  occasionType: InquiryOccasionType;
  setOccasionType: (occasion: InquiryOccasionType) => void;
  calculation: LayoutCalculation;
  inquiryOpen: boolean;
  openInquiry: (overrides?: InquiryOverrides) => void;
  closeInquiry: () => void;
}

const EventConfigContext = createContext<EventConfigContextValue | null>(null);

export function EventConfigProvider({ children }: { children: React.ReactNode }) {
  const [selectedRoomId, setSelectedRoomId] = useState<RoomId>('lotus-ballroom');
  const [lightingMode, setLightingMode] = useState<LightingMode>('day');
  const [seatingStyleId, setSeatingStyleId] =
    useState<SeatingStyleId>('round-banquet');
  const [guestCount, setGuestCountState] = useState<number>(240);
  const [zones, setZones] = useState<ActiveZones>({
    danceFloor: true,
    stage: true,
    bar: false,
  });
  const [occasionType, setOccasionType] = useState<InquiryOccasionType>('weddings');
  const [inquiryOpen, setInquiryOpen] = useState(false);

  const setGuestCount = useCallback((count: number) => {
    const clamped = Math.max(30, Math.min(650, Math.round(count)));
    setGuestCountState(clamped);
  }, []);

  const toggleZone = useCallback((zoneId: ZoneId) => {
    setZones((prev) => ({ ...prev, [zoneId]: !prev[zoneId] }));
  }, []);

  const openInquiry = useCallback((overrides?: InquiryOverrides) => {
    if (overrides?.roomId) setSelectedRoomId(overrides.roomId);
    if (overrides?.lightingMode) setLightingMode(overrides.lightingMode);
    if (overrides?.occasionType) setOccasionType(overrides.occasionType);
    setInquiryOpen(true);
  }, []);

  const closeInquiry = useCallback(() => {
    setInquiryOpen(false);
  }, []);

  const selectedRoom = useMemo(
    () => WEDDING_ROOMS.find((r) => r.id === selectedRoomId) ?? WEDDING_ROOMS[0],
    [selectedRoomId]
  );

  const calculation = useMemo(
    () => calculateLayoutMetrics(selectedRoomId, guestCount, seatingStyleId, zones),
    [selectedRoomId, guestCount, seatingStyleId, zones]
  );

  const value = useMemo<EventConfigContextValue>(
    () => ({
      selectedRoomId,
      selectedRoom,
      setSelectedRoomId,
      lightingMode,
      setLightingMode,
      seatingStyleId,
      setSeatingStyleId,
      guestCount,
      setGuestCount,
      zones,
      toggleZone,
      occasionType,
      setOccasionType,
      calculation,
      inquiryOpen,
      openInquiry,
      closeInquiry,
    }),
    [
      selectedRoomId,
      selectedRoom,
      lightingMode,
      seatingStyleId,
      guestCount,
      setGuestCount,
      zones,
      toggleZone,
      occasionType,
      calculation,
      inquiryOpen,
      openInquiry,
      closeInquiry,
    ]
  );

  return (
    <EventConfigContext.Provider value={value}>
      {children}
    </EventConfigContext.Provider>
  );
}

export function useEventConfig() {
  const ctx = useContext(EventConfigContext);
  if (!ctx) {
    throw new Error('useEventConfig must be used within an EventConfigProvider');
  }
  return ctx;
}
