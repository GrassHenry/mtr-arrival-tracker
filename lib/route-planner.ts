import { MTR_LINES, getLinesForStation, getStationsForLine } from "./mtr-data.ts";
import {
  FALLBACK_SEGMENT_MINUTES,
  INTERCHANGE_WALK_MINUTES,
  type RouteLeg,
  type RoutePlan,
} from "./travel-time.ts";

interface GraphEdge {
  to: string;
  weight: number;
  isTransfer: boolean;
}

interface NodeKeyInfo {
  station: string;
  line: string;
}

function nodeKey(station: string, line: string): string {
  return `${station}|${line}`;
}

function parseNodeKey(key: string): NodeKeyInfo {
  const [station, line] = key.split("|");
  return { station, line };
}

function buildGraph(): Map<string, GraphEdge[]> {
  const graph = new Map<string, GraphEdge[]>();

  function addEdge(from: string, to: string, weight: number, isTransfer: boolean) {
    const list = graph.get(from) ?? [];
    list.push({ to, weight, isTransfer });
    graph.set(from, list);
  }

  // Ride edges along each line
  for (const line of MTR_LINES) {
    const stations = getStationsForLine(line.code);
    for (let i = 0; i < stations.length - 1; i++) {
      const a = nodeKey(stations[i].code, line.code);
      const b = nodeKey(stations[i + 1].code, line.code);
      addEdge(a, b, FALLBACK_SEGMENT_MINUTES, false);
      addEdge(b, a, FALLBACK_SEGMENT_MINUTES, false);
    }
  }

  // Transfer edges at interchange stations
  const seenStations = new Set<string>();
  for (const line of MTR_LINES) {
    for (const station of getStationsForLine(line.code)) {
      if (seenStations.has(station.code)) {
        continue;
      }
      seenStations.add(station.code);
      const servingLines = getLinesForStation(station.code);
      if (servingLines.length <= 1) {
        continue;
      }
      for (let i = 0; i < servingLines.length; i++) {
        for (let j = i + 1; j < servingLines.length; j++) {
          const a = nodeKey(station.code, servingLines[i]);
          const b = nodeKey(station.code, servingLines[j]);
          // Use a transfer penalty (4) inside Dijkstra so direct same-line routes
          // are preferred over artificial detours; reported walk time remains
          // INTERCHANGE_WALK_MINUTES (0).
          const cost = INTERCHANGE_WALK_MINUTES + 4;
          addEdge(a, b, cost, true);
          addEdge(b, a, cost, true);
        }
      }
    }
  }

  return graph;
}

const MTR_GRAPH = buildGraph();

export function getLegDirection(
  line: string,
  fromStation: string,
  toStation: string,
): "UP" | "DOWN" {
  const ordered = getStationsForLine(line).map((s) => s.code);
  const fromIdx = ordered.indexOf(fromStation.toUpperCase());
  const toIdx = ordered.indexOf(toStation.toUpperCase());
  if (fromIdx !== -1 && toIdx !== -1 && fromIdx > toIdx) {
    return "DOWN";
  }
  return "UP";
}

export function planRoute(from: string, to: string): RoutePlan | null {
  const origin = from.trim().toUpperCase();
  const destination = to.trim().toUpperCase();

  if (!origin || !destination) {
    return null;
  }

  const originLines = getLinesForStation(origin);
  const destLines = getLinesForStation(destination);
  if (originLines.length === 0 || destLines.length === 0) {
    return null;
  }

  if (origin === destination) {
    return {
      legs: [],
      totalMinutes: 0,
      transfers: 0,
    };
  }

  const destNodes = new Set(destLines.map((line) => nodeKey(destination, line)));
  const dist = new Map<string, number>();
  const prev = new Map<string, string>();
  const visited = new Set<string>();

  for (const line of originLines) {
    dist.set(nodeKey(origin, line), 0);
  }

  let targetNode: string | null = null;

  while (true) {
    let bestNode: string | null = null;
    let bestDist = Infinity;

    for (const [node, d] of dist.entries()) {
      if (!visited.has(node) && d < bestDist) {
        bestDist = d;
        bestNode = node;
      }
    }

    if (bestNode === null) {
      break;
    }

    if (destNodes.has(bestNode)) {
      targetNode = bestNode;
      break;
    }

    visited.add(bestNode);
    const edges = MTR_GRAPH.get(bestNode) ?? [];
    for (const edge of edges) {
      if (visited.has(edge.to)) {
        continue;
      }
      const nextDist = bestDist + edge.weight;
      if (nextDist < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, nextDist);
        prev.set(edge.to, bestNode);
      }
    }
  }

  if (!targetNode) {
    return null;
  }

  const path: NodeKeyInfo[] = [];
  let cursor: string | undefined = targetNode;
  while (cursor) {
    path.push(parseNodeKey(cursor));
    cursor = prev.get(cursor);
  }
  path.reverse();

  const legs: RouteLeg[] = [];
  for (const node of path) {
    const currentLeg = legs[legs.length - 1];
    if (!currentLeg || currentLeg.line !== node.line) {
      legs.push({
        line: node.line,
        fromStation: node.station,
        toStation: node.station,
        stations: [node.station],
        minutes: 0,
      });
    } else if (currentLeg.toStation !== node.station) {
      currentLeg.stations.push(node.station);
      currentLeg.toStation = node.station;
    }
  }

  // Filter out any degenerate 1-station transfer legs
  const rideLegs = legs.filter((leg) => leg.stations.length >= 2);
  let totalMinutes = 0;

  for (const leg of rideLegs) {
    const hops = leg.stations.length - 1;
    leg.minutes = hops * FALLBACK_SEGMENT_MINUTES;
    totalMinutes += leg.minutes;
  }

  const transfers = Math.max(0, rideLegs.length - 1);
  totalMinutes += transfers * INTERCHANGE_WALK_MINUTES;

  return {
    legs: rideLegs,
    totalMinutes,
    transfers,
  };
}
