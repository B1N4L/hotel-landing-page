import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Eye, Move, RotateCcw, Users, X } from 'lucide-react';
import {
  ActiveZones,
  LayoutCalculation,
  ROOM_BLUEPRINTS,
  ZONE_DEFINITIONS,
  ZoneId,
  getZoneSizeForRoom,
} from '../../data/layoutCalculator';
import { EDITORIAL_EASE } from '../motion';

export type ClusterId = 'bridal' | 'west' | 'east';

export interface Point {
  x: number;
  y: number;
}

export interface ZonePositions {
  stage: Point;
  danceFloor: Point;
  bar: Point;
}

export interface ClusterOffsets {
  bridal: Point;
  west: Point;
  east: Point;
}

interface TableNode {
  id: string;
  label: string;
  seatCount: number;
  x: number;
  y: number;
  cluster: ClusterId;
  kind: 'round' | 'harvest' | 'theatre' | 'cocktail' | 'bridal';
  isOverflow: boolean;
  rowSeats?: number;
}

interface FloorPlanSvgProps {
  calculation: LayoutCalculation;
  zones: ActiveZones;
  zonePositions: ZonePositions;
  onZonePositionChange: (zoneId: ZoneId, pos: Point) => void;
  clusterOffsets: ClusterOffsets;
  onClusterOffsetChange: (clusterId: ClusterId, offset: Point) => void;
  selectedTableId: string | null;
  onSelectTable: (tableId: string | null) => void;
  onResetLayout: () => void;
  hasCustomPositions: boolean;
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function getSightlineInfo(
  tablePos: Point,
  focalPoint: Point,
  roomWidth: number,
  roomHeight: number
): { score: number; label: string } {
  const dx = tablePos.x - focalPoint.x;
  const dy = tablePos.y - focalPoint.y;
  const dist = Math.hypot(dx, dy);
  const maxDist = Math.hypot(roomWidth, roomHeight);
  const normalizedDist = clamp(dist / maxDist, 0, 1);

  // Subtle angle penalty when far off-axis horizontally relative to stage front
  const anglePenalty = Math.min(12, Math.abs(dx / (roomWidth * 0.5)) * 10);
  const score = Math.round(clamp(99 - normalizedDist * 32 - anglePenalty, 62, 99));

  let label = 'Prime Direct';
  if (score < 76) label = 'Perimeter Angled';
  else if (score < 88) label = 'Clear Sightline';

  return { score, label };
}

export function getDefaultZonePositions(roomId: LayoutCalculation['room']['id']): ZonePositions {
  const bp = ROOM_BLUEPRINTS[roomId];
  const { x: rx, y: ry, w: rw, h: rh } = bp.roomRect;

  if (roomId === 'verandah-balcony') {
    return {
      stage: { x: rx + rw / 2, y: ry + 40 },
      danceFloor: { x: rx + rw / 2, y: ry + rh * 0.58 },
      bar: { x: rx + rw - 84, y: ry + rh - 42 },
    };
  }

  return {
    stage: { x: rx + rw / 2, y: ry + 42 },
    danceFloor: { x: rx + rw / 2, y: ry + rh * 0.44 },
    bar: { x: rx + rw - 88, y: ry + rh - 48 },
  };
}

export const DEFAULT_CLUSTER_OFFSETS: ClusterOffsets = {
  bridal: { x: 0, y: 0 },
  west: { x: 0, y: 0 },
  east: { x: 0, y: 0 },
};

export function FloorPlanSvg({
  calculation,
  zones,
  zonePositions,
  onZonePositionChange,
  clusterOffsets,
  onClusterOffsetChange,
  selectedTableId,
  onSelectTable,
  onResetLayout,
  hasCustomPositions,
}: FloorPlanSvgProps) {
  const prefersReducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement | null>(null);

  const blueprint = ROOM_BLUEPRINTS[calculation.room.id];
  const vbW = blueprint.viewBoxWidth;
  const vbH = blueprint.viewBoxHeight;
  const isBalcony = calculation.room.id === 'verandah-balcony';

  const roomRect = blueprint.roomRect;

  // Drag tracking ref to distinguish drag vs click cleanly
  const dragStateRef = useRef<{
    type: 'zone' | 'cluster';
    id: ZoneId | ClusterId;
    startSvg: Point;
    startValue: Point;
    moved: boolean;
  } | null>(null);

  const [activeDragLabel, setActiveDragLabel] = useState<string | null>(null);

  const clientToSvgPoint = (clientX: number, clientY: number): Point => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * vbW,
      y: ((clientY - rect.top) / rect.height) * vbH,
    };
  };

  const handleZonePointerDown = (
    event: React.PointerEvent,
    zoneId: ZoneId
  ) => {
    event.stopPropagation();
    const target = event.currentTarget as Element;
    target.setPointerCapture(event.pointerId);
    const svgPt = clientToSvgPoint(event.clientX, event.clientY);
    dragStateRef.current = {
      type: 'zone',
      id: zoneId,
      startSvg: svgPt,
      startValue: zonePositions[zoneId],
      moved: false,
    };
    const meta = ZONE_DEFINITIONS.find((z) => z.id === zoneId);
    setActiveDragLabel(meta?.label ?? null);
  };

  const handleClusterPointerDown = (
    event: React.PointerEvent,
    clusterId: ClusterId
  ) => {
    event.stopPropagation();
    const target = event.currentTarget as Element;
    target.setPointerCapture(event.pointerId);
    const svgPt = clientToSvgPoint(event.clientX, event.clientY);
    dragStateRef.current = {
      type: 'cluster',
      id: clusterId,
      startSvg: svgPt,
      startValue: clusterOffsets[clusterId],
      moved: false,
    };
    setActiveDragLabel(
      clusterId === 'bridal'
        ? 'Bridal Head Table'
        : clusterId === 'west'
          ? 'West Seating Cluster'
          : 'East Seating Cluster'
    );
  };

  const handlePointerMove = (event: React.PointerEvent) => {
    const drag = dragStateRef.current;
    if (!drag) return;

    const currentSvg = clientToSvgPoint(event.clientX, event.clientY);
    const dx = currentSvg.x - drag.startSvg.x;
    const dy = currentSvg.y - drag.startSvg.y;

    if (Math.hypot(dx, dy) >= 4) {
      drag.moved = true;
    }

    if (!drag.moved) return;

    if (drag.type === 'zone') {
      const zoneId = drag.id as ZoneId;
      const zoneSize = getZoneSizeForRoom(zoneId, calculation.room.id);
      const halfW = zoneSize.w / 2 + 10;
      const halfH = zoneSize.h / 2 + (isBalcony ? 12 : 10);

      const nextX = clamp(
        drag.startValue.x + dx,
        roomRect.x + halfW,
        roomRect.x + roomRect.w - halfW
      );
      const nextY = clamp(
        drag.startValue.y + dy,
        roomRect.y + halfH,
        roomRect.y + roomRect.h - halfH - (isBalcony ? 4 : 0)
      );
      onZonePositionChange(zoneId, { x: nextX, y: nextY });
    } else {
      const clusterId = drag.id as ClusterId;
      const maxOffsetX = clusterId === 'bridal' ? 190 : 75;
      const maxOffsetY = isBalcony
        ? clusterId === 'bridal'
          ? 110
          : 38
        : clusterId === 'bridal'
          ? 180
          : 60;
      onClusterOffsetChange(clusterId, {
        x: clamp(drag.startValue.x + dx, -maxOffsetX, maxOffsetX),
        y: clamp(drag.startValue.y + dy, -maxOffsetY, maxOffsetY),
      });
    }
  };

  const handlePointerUp = () => {
    dragStateRef.current = null;
    setActiveDragLabel(null);
  };

  const handleTableClick = (event: React.MouseEvent, tableId: string) => {
    event.stopPropagation();
    if (dragStateRef.current?.moved) return;
    onSelectTable(selectedTableId === tableId ? null : tableId);
  };

  // Compute clean architectural table / row nodes
  const tableNodes = useMemo<TableNode[]>(() => {
    const nodes: TableNode[] = [];
    const { unitCount, seatingStyle, adjustedMaxCapacity } = calculation;
    const maxUnits = Math.ceil(adjustedMaxCapacity / seatingStyle.guestsPerUnit);

    const topMargin = isBalcony
      ? zones.stage
        ? 74
        : 28
      : zones.stage
        ? 96
        : 38;
    const bottomMargin = isBalcony
      ? zones.bar
        ? 68
        : 26
      : zones.bar
        ? 72
        : 28;
    const usableTop = roomRect.y + topMargin;
    const usableBottom = roomRect.y + roomRect.h - bottomMargin;

    // Optional Bridal Head Table for Round Banquet & Royal Harvest
    if (seatingStyle.hasBridalTable) {
      nodes.push({
        id: 'bridal-head',
        label: 'Bridal Head Table',
        seatCount: 8,
        x: roomRect.x + roomRect.w / 2 + clusterOffsets.bridal.x,
        y: clamp(
          usableTop + 12 + clusterOffsets.bridal.y,
          roomRect.y + 24,
          roomRect.y + roomRect.h - 24
        ),
        cluster: 'bridal',
        kind: 'bridal',
        isOverflow: false,
      });
    }

    const bodyTop = seatingStyle.hasBridalTable
      ? usableTop + (isBalcony ? 38 : 52)
      : usableTop + 12;
    const bodyH = Math.max(96, usableBottom - bodyTop);

    if (seatingStyle.id === 'theatre-rows') {
      // Split each row into left & right halves separated by a central aisle
      const totalRows = unitCount;
      const useTwoColumns = isBalcony ? totalRows > 9 : totalRows > 22;
      const rowsPerColumn = useTwoColumns ? Math.ceil(totalRows / 2) : totalRows;
      const rowStep = Math.min(
        isBalcony ? 18 : 22,
        Math.max(8, bodyH / Math.max(1, rowsPerColumn))
      );

      for (let i = 0; i < totalRows; i++) {
        const colIdx = useTwoColumns ? Math.floor(i / rowsPerColumn) : 0;
        const rowInCol = useTwoColumns ? i % rowsPerColumn : i;
        const cluster: ClusterId = useTwoColumns
          ? colIdx === 0
            ? 'west'
            : 'east'
          : i % 2 === 0
            ? 'west'
            : 'east';

        const baseCenterX = useTwoColumns
          ? colIdx === 0
            ? roomRect.x + roomRect.w * 0.28
            : roomRect.x + roomRect.w * 0.72
          : roomRect.x + roomRect.w * 0.5;

        const y = clamp(
          bodyTop + rowInCol * rowStep + 6 + clusterOffsets[cluster].y,
          roomRect.y + 18,
          roomRect.y + roomRect.h - 20
        );
        const x = clamp(
          baseCenterX + clusterOffsets[cluster].x,
          roomRect.x + 110,
          roomRect.x + roomRect.w - 110
        );

        nodes.push({
          id: `row-${i + 1}`,
          label: `Row ${String(i + 1).padStart(2, '0')}`,
          seatCount:
            i === totalRows - 1 && calculation.guestCount % 12 !== 0
              ? calculation.guestCount % 12
              : 12,
          x,
          y,
          cluster,
          kind: 'theatre',
          isOverflow: i + 1 > maxUnits,
          rowSeats: 12,
        });
      }
      return nodes;
    }

    // Round Banquet, Royal Harvest, and Cocktail Reception: split cleanly into West & East wings
    const leftCount = Math.ceil(unitCount / 2);
    const rightCount = unitCount - leftCount;

    const placeWing = (
      count: number,
      wing: 'west' | 'east',
      startIndex: number
    ) => {
      if (count <= 0) return;

      const wingWidth = zones.danceFloor
        ? roomRect.w * (isBalcony ? 0.32 : 0.31)
        : roomRect.w * 0.42;
      const wingXStart = zones.danceFloor
        ? wing === 'west'
          ? roomRect.x + 18
          : roomRect.x + roomRect.w - 18 - wingWidth
        : wing === 'west'
          ? roomRect.x + 28
          : roomRect.x + roomRect.w * 0.54;

      const cols =
        seatingStyle.id === 'cocktail'
          ? Math.min(6, Math.max(3, Math.ceil(Math.sqrt(count * (isBalcony ? 1.5 : 1.15)))))
          : seatingStyle.id === 'royal-harvest'
            ? Math.min(3, Math.max(1, Math.ceil(count / (isBalcony ? 4 : 7))))
            : Math.min(isBalcony ? 6 : 5, Math.max(2, Math.ceil(Math.sqrt(count * (isBalcony ? 1.45 : 1)))));

      const rows = Math.ceil(count / cols);
      const cellW = wingWidth / Math.max(1, cols);
      const cellH = bodyH / Math.max(1, rows);

      for (let idx = 0; idx < count; idx++) {
        const globalIdx = startIndex + idx;
        const col = idx % cols;
        const row = Math.floor(idx / cols);

        const rawX = wingXStart + (col + 0.5) * cellW + clusterOffsets[wing].x;
        const rawY = bodyTop + (row + 0.5) * cellH + clusterOffsets[wing].y;

        const isLast = globalIdx === unitCount - 1;
        const remainder = calculation.guestCount % seatingStyle.guestsPerUnit;
        const seatCount =
          isLast && remainder !== 0 ? remainder : seatingStyle.guestsPerUnit;

        nodes.push({
          id: `table-${globalIdx + 1}`,
          label: `Table ${String(globalIdx + 1).padStart(2, '0')}`,
          seatCount,
          x: clamp(rawX, roomRect.x + 22, roomRect.x + roomRect.w - 22),
          y: clamp(rawY, roomRect.y + 22, roomRect.y + roomRect.h - 24),
          cluster: wing,
          kind:
            seatingStyle.id === 'royal-harvest'
              ? 'harvest'
              : seatingStyle.id === 'cocktail'
                ? 'cocktail'
                : 'round',
          isOverflow: globalIdx + 1 > maxUnits,
        });
      }
    };

    placeWing(leftCount, 'west', 0);
    placeWing(rightCount, 'east', leftCount);

    return nodes;
  }, [calculation, zones.stage, zones.bar, zones.danceFloor, roomRect, clusterOffsets, isBalcony]);

  const selectedNode = useMemo(
    () => tableNodes.find((n) => n.id === selectedTableId) ?? null,
    [tableNodes, selectedTableId]
  );

  const focalPoint = zones.stage
    ? zonePositions.stage
    : { x: roomRect.x + roomRect.w / 2, y: roomRect.y + 18 };

  const selectedSightline = selectedNode
    ? getSightlineInfo(selectedNode, focalPoint, roomRect.w, roomRect.h)
    : null;

  // Dynamic sizing for tables based on density
  const tableScale =
    calculation.unitCount > 70
      ? 0.68
      : calculation.unitCount > 45
        ? 0.8
        : calculation.unitCount > 28
          ? 0.9
          : 1;

  return (
    <div className="relative flex flex-col justify-between rounded-2xl border border-espresso/15 bg-[#F6F2EA] p-4 shadow-[0_22px_60px_-28px_rgba(28,25,23,0.18)] sm:p-6">
      {/* Blueprint Header Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-espresso/10 pb-3.5">
        <div>
          <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-brass">
            Architectural Blueprint · Scale 1:100
          </span>
          <h3 className="mt-0.5 font-serif text-xl font-normal text-espresso sm:text-2xl">
            {calculation.room.name}
          </h3>
        </div>

        <div className="flex items-center gap-2">
          {activeDragLabel && (
            <span className="rounded-full bg-brass/15 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-espresso">
              Moving: {activeDragLabel}
            </span>
          )}
          <button
            type="button"
            onClick={onResetLayout}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors ${
              hasCustomPositions
                ? 'border-espresso bg-espresso text-alabaster hover:bg-brass hover:border-brass'
                : 'border-espresso/15 bg-alabaster text-stone hover:border-espresso/40 hover:text-espresso'
            }`}
          >
            <RotateCcw className="h-3 w-3" />
            Reset Layout
          </button>
        </div>
      </div>

      {/* Interactive SVG Canvas Wrapper */}
      <div className="relative w-full overflow-hidden rounded-xl border border-espresso/15 bg-[#FAF8F5]">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${vbW} ${vbH}`}
          className="block h-auto w-full select-none touch-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClick={() => onSelectTable(null)}
          role="img"
          aria-label={`Interactive architectural floor plan for ${calculation.room.name}`}
        >
          <defs>
            <pattern
              id="blueprint-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#1C1917"
                strokeOpacity="0.06"
                strokeWidth="0.75"
              />
            </pattern>
            <pattern
              id="water-ripples"
              width="32"
              height="12"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 6 Q 8 2, 16 6 T 32 6"
                fill="none"
                stroke="#B89146"
                strokeOpacity="0.25"
                strokeWidth="0.8"
              />
            </pattern>
          </defs>

          {/* Architectural Grid Surface */}
          <rect x="0" y="0" width={vbW} height={vbH} fill="#FAF8F5" />
          <rect x="0" y="0" width={vbW} height={vbH} fill="url(#blueprint-grid)" />

          {/* Top Feature Callout */}
          <text
            x={vbW / 2}
            y={isBalcony ? roomRect.y - 52 : 24}
            textAnchor="middle"
            fill="#6B6259"
            fontSize="10"
            fontFamily="Plus Jakarta Sans, sans-serif"
            letterSpacing="2.4"
          >
            {blueprint.featureLabel.toUpperCase()}
          </text>

          {/* Outer Dimension Lines */}
          <g stroke="#6B6259" strokeOpacity="0.45" strokeWidth="0.8">
            {/* Horizontal Width Dimension */}
            <line
              x1={roomRect.x}
              y1={isBalcony ? roomRect.y - 32 : 42}
              x2={roomRect.x + roomRect.w}
              y2={isBalcony ? roomRect.y - 32 : 42}
            />
            <line
              x1={roomRect.x}
              y1={isBalcony ? roomRect.y - 38 : 36}
              x2={roomRect.x}
              y2={isBalcony ? roomRect.y - 26 : 48}
            />
            <line
              x1={roomRect.x + roomRect.w}
              y1={isBalcony ? roomRect.y - 38 : 36}
              x2={roomRect.x + roomRect.w}
              y2={isBalcony ? roomRect.y - 26 : 48}
            />
            {/* Vertical Depth Dimension */}
            <line x1="28" y1={roomRect.y} x2="28" y2={roomRect.y + roomRect.h} />
            <line x1="22" y1={roomRect.y} x2="34" y2={roomRect.y} />
            <line
              x1="22"
              y1={roomRect.y + roomRect.h}
              x2="34"
              y2={roomRect.y + roomRect.h}
            />
          </g>
          <rect
            x={vbW / 2 - 34}
            y={isBalcony ? roomRect.y - 40 : 34}
            width="68"
            height="16"
            fill="#FAF8F5"
          />
          <text
            x={vbW / 2}
            y={isBalcony ? roomRect.y - 29 : 45}
            textAnchor="middle"
            fill="#1C1917"
            fontSize="10"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {blueprint.widthMeters.toFixed(1)} m
          </text>

          <rect
            x="10"
            y={roomRect.y + roomRect.h / 2 - 10}
            width="36"
            height="20"
            fill="#FAF8F5"
          />
          <text
            x="28"
            y={roomRect.y + roomRect.h / 2 + 3}
            textAnchor="middle"
            fill="#1C1917"
            fontSize="10"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {blueprint.depthMeters.toFixed(1)} m
          </text>

          {/* Room Architectural Shell */}
          <rect
            x={roomRect.x}
            y={roomRect.y}
            width={roomRect.w}
            height={roomRect.h}
            fill="#F2EDE4"
            fillOpacity="0.45"
            stroke="#1C1917"
            strokeWidth="2"
          />

          {/* Room-Specific Architectural Feature Details */}
          {blueprint.architecturalFeature === 'columns-glass' && (
            <g>
              {/* North Clerestory Glazing */}
              <line
                x1={roomRect.x + 28}
                y1={roomRect.y}
                x2={roomRect.x + roomRect.w - 28}
                y2={roomRect.y}
                stroke="#B89146"
                strokeWidth="3.5"
              />
              {/* Teak Coffered Beam Hairlines */}
              {[0.25, 0.5, 0.75].map((ratio) => (
                <line
                  key={ratio}
                  x1={roomRect.x + roomRect.w * ratio}
                  y1={roomRect.y}
                  x2={roomRect.x + roomRect.w * ratio}
                  y2={roomRect.y + roomRect.h}
                  stroke="#1C1917"
                  strokeOpacity="0.08"
                  strokeDasharray="6 6"
                  strokeWidth="1"
                />
              ))}
            </g>
          )}

          {blueprint.architecturalFeature === 'paddy-terrace' && (
            <g>
              {/* Paddy Terrace Contour Band along North Overlook */}
              <rect
                x={roomRect.x}
                y={roomRect.y - 18}
                width={roomRect.w}
                height="12"
                fill="url(#water-ripples)"
              />
              {/* Overhanging Teak Roof Rafter Hairlines */}
              {[0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875].map((ratio) => (
                <line
                  key={`rafter-${ratio}`}
                  x1={roomRect.x + roomRect.w * ratio}
                  y1={roomRect.y}
                  x2={roomRect.x + roomRect.w * ratio}
                  y2={roomRect.y + roomRect.h}
                  stroke="#1C1917"
                  strokeOpacity="0.06"
                  strokeDasharray="4 6"
                  strokeWidth="0.9"
                />
              ))}
              {/* Double Balustrade Rail Line along North Paddy-Facing Edge */}
              <line
                x1={roomRect.x}
                y1={roomRect.y}
                x2={roomRect.x + roomRect.w}
                y2={roomRect.y}
                stroke="#B89146"
                strokeWidth="2.4"
              />
              <line
                x1={roomRect.x}
                y1={roomRect.y + 5}
                x2={roomRect.x + roomRect.w}
                y2={roomRect.y + 5}
                stroke="#1C1917"
                strokeOpacity="0.7"
                strokeWidth="1.2"
              />
              {/* Rhythmic Row of Square Teak Colonnade Pillars */}
              {[0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].map((ratio) => {
                const px = roomRect.x + roomRect.w * ratio;
                const py = roomRect.y + 2.5;
                return (
                  <g key={`pillar-${ratio}`}>
                    <rect
                      x={px - 5.5}
                      y={py - 5.5}
                      width="11"
                      height="11"
                      fill="#1C1917"
                      stroke="#B89146"
                      strokeWidth="1"
                    />
                    <rect
                      x={px - 2}
                      y={py - 2}
                      width="4"
                      height="4"
                      fill="#B89146"
                    />
                  </g>
                );
              })}
              {/* South Interior Wall Recessed Limestone Archway Openings */}
              {[0.25, 0.5, 0.75].map((ratio) => {
                const ax = roomRect.x + roomRect.w * ratio;
                const ay = roomRect.y + roomRect.h;
                return (
                  <g key={`arch-${ratio}`}>
                    <rect
                      x={ax - 36}
                      y={ay - 3}
                      width="72"
                      height="7"
                      fill="#FAF8F5"
                    />
                    <path
                      d={`M ${ax - 34} ${ay} A 34 15 0 0 1 ${ax + 34} ${ay}`}
                      fill="#FAF8F5"
                      stroke="#1C1917"
                      strokeWidth="1.4"
                    />
                    <line
                      x1={ax - 34}
                      y1={ay}
                      x2={ax + 34}
                      y2={ay}
                      stroke="#B89146"
                      strokeWidth="2.2"
                    />
                  </g>
                );
              })}
            </g>
          )}

          {blueprint.architecturalFeature === 'banyan-pool' && (
            <g>
              {/* Black-Slate Reflecting Pool Strip along right/top verandah */}
              <rect
                x={roomRect.x + roomRect.w - 34}
                y={roomRect.y + 24}
                width="22"
                height={roomRect.h - 48}
                fill="#1C1917"
                fillOpacity="0.1"
                stroke="#B89146"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
              <rect
                x={roomRect.x + roomRect.w - 34}
                y={roomRect.y + 24}
                width="22"
                height={roomRect.h - 48}
                fill="url(#water-ripples)"
              />
              {/* Ancient Banyan Canopy Dashed Contour */}
              <circle
                cx={roomRect.x + 56}
                cy={roomRect.y + 52}
                r="44"
                fill="#2E6F40"
                fillOpacity="0.05"
                stroke="#2E6F40"
                strokeOpacity="0.35"
                strokeDasharray="5 4"
                strokeWidth="1"
              />
              <text
                x={roomRect.x + 56}
                y={roomRect.y + 22}
                textAnchor="middle"
                fill="#2E6F40"
                fontSize="8"
                fontFamily="Plus Jakarta Sans, sans-serif"
                letterSpacing="1.2"
              >
                BANYAN CANOPY
              </text>
            </g>
          )}

          {/* South Wall / Entrance Indicator */}
          {isBalcony ? (
            <text
              x={vbW / 2}
              y={roomRect.y + roomRect.h + 26}
              textAnchor="middle"
              fill="#6B6259"
              fontSize="9.5"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="2.2"
            >
              {blueprint.southWallLabel.toUpperCase()}
            </text>
          ) : (
            <g>
              <rect
                x={vbW / 2 - 42}
                y={roomRect.y + roomRect.h - 3}
                width="84"
                height="6"
                fill="#FAF8F5"
              />
              <line
                x1={vbW / 2 - 42}
                y1={roomRect.y + roomRect.h}
                x2={vbW / 2 + 42}
                y2={roomRect.y + roomRect.h}
                stroke="#B89146"
                strokeWidth="2.5"
              />
              <text
                x={vbW / 2}
                y={roomRect.y + roomRect.h + 22}
                textAnchor="middle"
                fill="#6B6259"
                fontSize="9"
                fontFamily="Plus Jakarta Sans, sans-serif"
                letterSpacing="2"
              >
                {blueprint.southWallLabel.toUpperCase()}
              </text>
            </g>
          )}

          {/* Draggable Zone Blocks */}
          <AnimatePresence initial={false}>
            {ZONE_DEFINITIONS.map((zone) => {
              if (!zones[zone.id]) return null;
              const pos = zonePositions[zone.id];
              const { w, h } = getZoneSizeForRoom(zone.id, calculation.room.id);
              const isDance = zone.id === 'danceFloor';
              const isStage = zone.id === 'stage';

              return (
                <motion.g
                  key={zone.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                  onPointerDown={(e) => handleZonePointerDown(e, zone.id)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <rect
                    x={pos.x - w / 2}
                    y={pos.y - h / 2}
                    width={w}
                    height={h}
                    rx={isDance ? 10 : 6}
                    fill={isStage ? '#1C1917' : isDance ? '#F2EDE4' : '#FAF8F5'}
                    fillOpacity={isStage ? 0.92 : 0.9}
                    stroke="#B89146"
                    strokeWidth={isStage ? 1.5 : 1.4}
                    strokeDasharray={isDance ? '5 3' : undefined}
                  />
                  {isDance && (
                    <rect
                      x={pos.x - w / 2 + 8}
                      y={pos.y - h / 2 + 8}
                      width={w - 16}
                      height={h - 16}
                      rx={6}
                      fill="none"
                      stroke="#B89146"
                      strokeOpacity="0.4"
                      strokeWidth="0.9"
                    />
                  )}
                  <text
                    x={pos.x}
                    y={pos.y - 3}
                    textAnchor="middle"
                    fill={isStage ? '#FAF8F5' : '#1C1917'}
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                    letterSpacing="1.4"
                  >
                    {zone.label.toUpperCase()}
                  </text>
                  <text
                    x={pos.x}
                    y={pos.y + 12}
                    textAnchor="middle"
                    fill={isStage ? '#B89146' : '#6B6259'}
                    fontSize="9"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {zone.footprintSqm} m² · Drag to move
                  </text>
                </motion.g>
              );
            })}
          </AnimatePresence>

          {/* Dynamic Animated Tables / Rows */}
          <AnimatePresence initial={false}>
            {tableNodes.map((node) => {
              const isSelected = node.id === selectedTableId;
              const strokeColor = node.isOverflow
                ? '#B91C1C'
                : isSelected
                  ? '#B89146'
                  : '#1C1917';
              const fillColor = node.isOverflow
                ? '#FEE2E2'
                : isSelected
                  ? '#B89146'
                  : node.kind === 'bridal'
                    ? '#1C1917'
                    : '#FAF8F5';

              return (
                <motion.g
                  key={node.id}
                  layout={!prefersReducedMotion}
                  initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.65 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.65 }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 260, damping: 26 }
                  }
                  onPointerDown={(e) => handleClusterPointerDown(e, node.cluster)}
                  onClick={(e) => handleTableClick(e, node.id)}
                  className="cursor-pointer"
                >
                  {node.kind === 'bridal' && (
                    <g>
                      <rect
                        x={node.x - 62}
                        y={node.y - 12}
                        width="124"
                        height="24"
                        rx="12"
                        fill={fillColor}
                        stroke="#B89146"
                        strokeWidth={isSelected ? 2.4 : 1.6}
                      />
                      <text
                        x={node.x}
                        y={node.y + 3.5}
                        textAnchor="middle"
                        fill="#FAF8F5"
                        fontSize="8.5"
                        fontWeight="600"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                        letterSpacing="1.2"
                      >
                        BRIDAL HEAD TABLE
                      </text>
                    </g>
                  )}

                  {node.kind === 'round' && (
                    <g transform={`translate(${node.x}, ${node.y}) scale(${tableScale})`}>
                      <circle
                        r="14"
                        fill={fillColor}
                        fillOpacity={isSelected ? 0.25 : 0.95}
                        stroke={strokeColor}
                        strokeWidth={isSelected ? 2.2 : 1.3}
                      />
                      <circle
                        r="9"
                        fill="none"
                        stroke={strokeColor}
                        strokeOpacity="0.28"
                        strokeWidth="0.7"
                      />
                      <text
                        y="3"
                        textAnchor="middle"
                        fill={node.isOverflow ? '#B91C1C' : '#1C1917'}
                        fontSize="7.5"
                        fontWeight="600"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {node.id.replace('table-', '')}
                      </text>
                    </g>
                  )}

                  {node.kind === 'harvest' && (
                    <g transform={`translate(${node.x}, ${node.y}) scale(${tableScale})`}>
                      <rect
                        x="-26"
                        y="-9"
                        width="52"
                        height="18"
                        rx="3"
                        fill={fillColor}
                        fillOpacity={isSelected ? 0.28 : 0.95}
                        stroke={strokeColor}
                        strokeWidth={isSelected ? 2.2 : 1.3}
                      />
                      <text
                        y="3"
                        textAnchor="middle"
                        fill={node.isOverflow ? '#B91C1C' : '#1C1917'}
                        fontSize="7.5"
                        fontWeight="600"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {node.id.replace('table-', 'H')}
                      </text>
                    </g>
                  )}

                  {node.kind === 'cocktail' && (
                    <g transform={`translate(${node.x}, ${node.y}) scale(${tableScale})`}>
                      <circle
                        r="8.5"
                        fill={fillColor}
                        fillOpacity={isSelected ? 0.35 : 0.95}
                        stroke={strokeColor}
                        strokeWidth={isSelected ? 2 : 1.2}
                      />
                      <circle
                        r="2.5"
                        fill={node.isOverflow ? '#B91C1C' : '#B89146'}
                      />
                    </g>
                  )}

                  {node.kind === 'theatre' && (
                    <g>
                      {/* Left 6 seats */}
                      <rect
                        x={node.x - 98}
                        y={node.y - 4}
                        width="82"
                        height="8"
                        rx="2"
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={isSelected ? 1.8 : 1}
                      />
                      {/* Central aisle gap of 32px, Right 6 seats */}
                      <rect
                        x={node.x + 16}
                        y={node.y - 4}
                        width="82"
                        height="8"
                        rx="2"
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={isSelected ? 1.8 : 1}
                      />
                    </g>
                  )}
                </motion.g>
              );
            })}
          </AnimatePresence>
        </svg>

        {/* Floating Table / Row Tooltip Popover */}
        <AnimatePresence>
          {selectedNode && selectedSightline && (() => {
            const yPercent = (selectedNode.y / vbH) * 100;
            const placeBelow = yPercent < 40;
            return (
              <motion.div
                role="status"
                initial={prefersReducedMotion ? false : { opacity: 0, y: placeBelow ? -6 : 6, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: placeBelow ? -4 : 4, scale: 0.96 }}
                transition={{ duration: 0.22, ease: EDITORIAL_EASE }}
                style={{
                  left: `${clamp((selectedNode.x / vbW) * 100, 18, 82)}%`,
                  top: `${clamp(yPercent, 14, 78)}%`,
                }}
                onClick={(e) => e.stopPropagation()}
                className={`absolute z-20 w-56 -translate-x-1/2 ${
                  placeBelow ? 'translate-y-4' : '-translate-y-[108%]'
                } rounded-xl border border-espresso/15 bg-espresso p-3.5 text-alabaster shadow-xl`}
              >
              <div className="flex items-start justify-between gap-2 border-b border-alabaster/15 pb-2">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-brass">
                    {selectedNode.cluster === 'bridal'
                      ? 'Focal Dais'
                      : `${selectedNode.cluster} Wing`}
                  </span>
                  <h4 className="font-serif text-lg font-normal leading-tight">
                    {selectedNode.label}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTable(null)}
                  aria-label="Close table details"
                  className="rounded-full p-1 text-alabaster/65 transition-colors hover:bg-alabaster/10 hover:text-alabaster"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="mt-2.5 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-alabaster/70">
                    <Users className="h-3 w-3 text-brass" /> Capacity
                  </span>
                  <span className="font-medium">
                    {selectedNode.seatCount}{' '}
                    {selectedNode.kind === 'theatre' ? 'Seats' : 'Guests'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-alabaster/70">
                    <Eye className="h-3 w-3 text-brass" /> Sightline
                  </span>
                  <span className="font-medium text-brass">
                    {selectedSightline.score}% · {selectedSightline.label}
                  </span>
                </div>
              </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      </div>

      {/* Blueprint Legend & Direct Manipulation Hint */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-stone">
        <span className="inline-flex items-center gap-1.5">
          <Move className="h-3.5 w-3.5 text-brass" />
          Drag zone blocks or table clusters to arrange · Click any table for sightlines
        </span>
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-espresso bg-alabaster" /> Within Capacity
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border border-status-over bg-red-100" /> Overflow
          </span>
        </div>
      </div>
    </div>
  );
}
