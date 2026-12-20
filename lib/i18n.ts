export type Language = "en" | "zhHant";

export const MESSAGES: Record<
  Language,
  {
    appTitle: string;
    subtitle: string;
    lineLabel: string;
    stationLabel: string;
    upDirection: string;
    downDirection: string;
    destination: string;
    platform: string;
    eta: string;
    due: string;
    min: string;
    noTrains: string;
    refresh: string;
    refreshing: string;
    lastUpdated: string;
    loadingSchedule: string;
    delayBanner: string;
    noScheduleFallback: string;
    searchLinePlaceholder: string;
    searchStationPlaceholder: string;
    noResults: string;
    showAllLines: string;
    hideAllLines: string;
    firstTrainAt: string;
    lastTrainAt: string;
    mapTitle: string;
    mapLoading: string;
    tabBoard: string;
    tabPlanner: string;
    fromStation: string;
    toStation: string;
    sameStationNote: string;
    noRouteFound: string;
    transferAt: string;
    estimatedTotal: string;
    estimateDisclaimer: string;
    stopsLabel: string;
    firstWaitLabel: string;
  }
> = {
  en: {
    appTitle: "MTR Arrival Tracker",
    subtitle: "Real-time next-train arrivals • Auto-refreshes every 15s",
    lineLabel: "Line",
    stationLabel: "Station",
    upDirection: "UP Direction",
    downDirection: "DOWN Direction",
    destination: "Destination",
    platform: "Platform",
    eta: "ETA",
    due: "Due",
    min: "min",
    noTrains: "No upcoming trains in this direction.",
    refresh: "Refresh",
    refreshing: "Refreshing...",
    lastUpdated: "Last updated",
    loadingSchedule: "Loading real-time MTR schedule...",
    delayBanner: "Service delayed — check MTR for details",
    noScheduleFallback:
      "No schedule available for this line and station combination.",
    searchLinePlaceholder: "Search line...",
    searchStationPlaceholder: "Search station...",
    noResults: "No matching results",
    showAllLines: "Show all lines",
    hideAllLines: "Hide all lines",
    firstTrainAt: "First train at {time}",
    lastTrainAt: "Last train departs at {time}",
    mapTitle: "MTR Network Map",
    mapLoading: "Loading map...",
    tabBoard: "Arrival board",
    tabPlanner: "Route planner",
    fromStation: "From",
    toStation: "To",
    sameStationNote: "Origin and destination are the same station.",
    noRouteFound: "No route found between the selected stations.",
    transferAt: "Transfer at {station} (~{walk} min walk + {wait} min wait)",
    estimatedTotal: "Estimated total: {minutes} min (includes waiting and transfer)",
    estimateDisclaimer:
      "Estimates only. Actual journey times depend on train frequency and walking speed.",
    stopsLabel: "{count} stops",
    firstWaitLabel: "Est. initial wait: {minutes} min",
  },
  zhHant: {
    appTitle: "港鐵列車到站時間",
    subtitle: "實時下一班列車資訊 • 每 15 秒自動更新",
    lineLabel: "路綫",
    stationLabel: "車站",
    upDirection: "上行方向",
    downDirection: "下行方向",
    destination: "目的地",
    platform: "月台",
    eta: "預計到站",
    due: "即將到達",
    min: "分鐘",
    noTrains: "此方向暫無即將開出列車。",
    refresh: "重新整理",
    refreshing: "更新中...",
    lastUpdated: "最後更新",
    loadingSchedule: "正在載入港鐵實時班次...",
    delayBanner: "服務受阻 — 請留意港鐵公告",
    noScheduleFallback: "此路綫及車站組合暫無班次資料。",
    searchLinePlaceholder: "搜尋路綫...",
    searchStationPlaceholder: "搜尋車站...",
    noResults: "找不到符合的結果",
    showAllLines: "顯示所有路線",
    hideAllLines: "隱藏所有路線",
    firstTrainAt: "首班車將於 {time} 開出",
    lastTrainAt: "尾班車將於 {time} 開出",
    mapTitle: "港鐵路綫圖",
    mapLoading: "正在載入地圖...",
    tabBoard: "到站時間",
    tabPlanner: "路線規劃",
    fromStation: "出發站",
    toStation: "目的地",
    sameStationNote: "出發站與目的地相同。",
    noRouteFound: "找不到兩站之間的路線。",
    transferAt: "於 {station} 轉乘（步行約 {walk} 分鐘 + 候車約 {wait} 分鐘）",
    estimatedTotal: "預計總時間：{minutes} 分鐘（包括候車及轉乘）",
    estimateDisclaimer:
      "僅供參考。實際行程時間視乎列車班次及步行速度而定。",
    stopsLabel: "{count} 站",
    firstWaitLabel: "預計首段候車：{minutes} 分鐘",
  },
};
