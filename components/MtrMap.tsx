"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import {
  CircleMarker,
  MapContainer,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import rawCoordinates from "@/data/mtr-coordinates.json";
import {
  MTR_LINES,
  MTR_STATIONS,
  getLinesForStation,
  getStationsForLine,
} from "@/lib/mtr-data";
import type { Language } from "@/lib/i18n";

interface Coord {
  lat: number;
  lng: number;
}

const COORDINATES: Record<string, Coord> = rawCoordinates;
const HK_CENTER: [number, number] = [22.3193, 114.1694];
const DEFAULT_ZOOM = 11;

function FlyToStation({ coord }: { coord: Coord | null }) {
  const map = useMap();

  useEffect(() => {
    if (!coord) {
      return;
    }
    map.flyTo([coord.lat, coord.lng], Math.max(map.getZoom(), 12), {
      duration: 0.6,
    });
  }, [map, coord]);

  return null;
}

export interface MtrMapProps {
  selectedLine: string;
  selectedStation: string;
  showAllLines: boolean;
  lang: Language;
  ariaLabel: string;
  onStationClick: (stationCode: string) => void;
}

export default function MtrMap({
  selectedLine,
  selectedStation,
  showAllLines,
  lang,
  ariaLabel,
  onStationClick,
}: MtrMapProps) {
  const linePolylines = useMemo(
    () =>
      MTR_LINES.map((line) => {
        const positions = getStationsForLine(line.code)
          .map((station) => COORDINATES[station.code])
          .filter((coord): coord is Coord => coord !== undefined)
          .map((coord) => [coord.lat, coord.lng] as [number, number]);
        return {
          code: line.code,
          color: line.color,
          positions,
        };
      }),
    [],
  );

  const stationMarkers = useMemo(
    () =>
      Object.values(MTR_STATIONS)
        .map((station) => {
          const coord = COORDINATES[station.code];
          if (!coord) {
            return null;
          }
          const lines = getLinesForStation(station.code);
          const primaryLine = MTR_LINES.find((l) => l.code === lines[0]);
          return {
            station,
            coord,
            lines,
            isInterchange: lines.length > 1,
            strokeColor: primaryLine?.color ?? "#52525b",
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null),
    [],
  );

  const selectedCoord = COORDINATES[selectedStation] ?? null;

  return (
    <div
      className="h-[300px] w-full overflow-hidden rounded-lg border border-zinc-200 shadow-sm sm:h-[400px] dark:border-zinc-800"
      aria-label={ariaLabel}
    >
      <MapContainer
        center={HK_CENTER}
        zoom={DEFAULT_ZOOM}
        scrollWheelZoom={true}
        className="h-full w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <FlyToStation coord={selectedCoord} />

        {linePolylines.map((line) => {
          const isHighlighted =
            showAllLines && getLinesForStation(selectedStation).includes(line.code)
              ? true
              : line.code === selectedLine;
          return (
            <Polyline
              key={line.code}
              positions={line.positions}
              pathOptions={{
                color: line.color,
                weight: isHighlighted ? 6 : 3,
                opacity: isHighlighted ? 1 : 0.3,
              }}
            />
          );
        })}

        {stationMarkers.map(({ station, coord, isInterchange, strokeColor }) => {
          const isSelected = station.code === selectedStation;
          const label = lang === "zhHant" ? station.nameZh : station.nameEn;

          return (
            <CircleMarker
              key={station.code}
              center={[coord.lat, coord.lng]}
              radius={isSelected ? 9 : isInterchange ? 6 : 4.5}
              pathOptions={{
                fillColor: "#ffffff",
                fillOpacity: 1,
                color: isSelected ? "#18181b" : strokeColor,
                weight: isSelected ? 4 : isInterchange ? 2.5 : 2,
              }}
              eventHandlers={{
                click: () => onStationClick(station.code),
              }}
            >
              <Tooltip direction="top" offset={[0, -6]}>
                {label} ({station.code})
              </Tooltip>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
