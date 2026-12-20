// Generated from data/mtr_lines_and_stations.csv
// Source: https://opendata.mtr.com.hk/data/mtr_lines_and_stations.csv

export interface MtrLine {
  code: string;
  nameEn: string;
  nameZh: string;
  color: string;
}

export interface MtrStation {
  code: string;
  nameEn: string;
  nameZh: string;
}

export const MTR_LINES: readonly MtrLine[] = [
  {
    "code": "TWL",
    "nameEn": "Tsuen Wan Line",
    "nameZh": "荃灣綫",
    "color": "#ED1D24"
  },
  {
    "code": "ISL",
    "nameEn": "Island Line",
    "nameZh": "港島綫",
    "color": "#007DC5"
  },
  {
    "code": "KTL",
    "nameEn": "Kwun Tong Line",
    "nameZh": "觀塘綫",
    "color": "#00AB4E"
  },
  {
    "code": "TKL",
    "nameEn": "Tseung Kwan O Line",
    "nameZh": "將軍澳綫",
    "color": "#7D499D"
  },
  {
    "code": "EAL",
    "nameEn": "East Rail Line",
    "nameZh": "東鐵綫",
    "color": "#53B7E8"
  },
  {
    "code": "SIL",
    "nameEn": "South Island Line",
    "nameZh": "南港島綫",
    "color": "#BAC429"
  },
  {
    "code": "TML",
    "nameEn": "Tuen Ma Line",
    "nameZh": "屯馬綫",
    "color": "#923011"
  },
  {
    "code": "TCL",
    "nameEn": "Tung Chung Line",
    "nameZh": "東涌綫",
    "color": "#F7943E"
  },
  {
    "code": "AEL",
    "nameEn": "Airport Express",
    "nameZh": "機場快綫",
    "color": "#00888A"
  },
  {
    "code": "DRL",
    "nameEn": "Disneyland Resort Line",
    "nameZh": "迪士尼綫",
    "color": "#F173AC"
  }
];

export const MTR_STATIONS: Readonly<Record<string, MtrStation>> = {
  "AWE": {
    "code": "AWE",
    "nameEn": "AsiaWorld-Expo",
    "nameZh": "博覽館"
  },
  "AIR": {
    "code": "AIR",
    "nameEn": "Airport",
    "nameZh": "機場"
  },
  "TSY": {
    "code": "TSY",
    "nameEn": "Tsing Yi",
    "nameZh": "青衣"
  },
  "KOW": {
    "code": "KOW",
    "nameEn": "Kowloon",
    "nameZh": "九龍"
  },
  "HOK": {
    "code": "HOK",
    "nameEn": "Hong Kong",
    "nameZh": "香港"
  },
  "SUN": {
    "code": "SUN",
    "nameEn": "Sunny Bay",
    "nameZh": "欣澳"
  },
  "DIS": {
    "code": "DIS",
    "nameEn": "Disneyland Resort",
    "nameZh": "迪士尼"
  },
  "LOW": {
    "code": "LOW",
    "nameEn": "Lo Wu",
    "nameZh": "羅湖"
  },
  "SHS": {
    "code": "SHS",
    "nameEn": "Sheung Shui",
    "nameZh": "上水"
  },
  "FAN": {
    "code": "FAN",
    "nameEn": "Fanling",
    "nameZh": "粉嶺"
  },
  "TWO": {
    "code": "TWO",
    "nameEn": "Tai Wo",
    "nameZh": "太和"
  },
  "TAP": {
    "code": "TAP",
    "nameEn": "Tai Po Market",
    "nameZh": "大埔墟"
  },
  "UNI": {
    "code": "UNI",
    "nameEn": "University",
    "nameZh": "大學"
  },
  "FOT": {
    "code": "FOT",
    "nameEn": "Fo Tan",
    "nameZh": "火炭"
  },
  "SHT": {
    "code": "SHT",
    "nameEn": "Sha Tin",
    "nameZh": "沙田"
  },
  "TAW": {
    "code": "TAW",
    "nameEn": "Tai Wai",
    "nameZh": "大圍"
  },
  "KOT": {
    "code": "KOT",
    "nameEn": "Kowloon Tong",
    "nameZh": "九龍塘"
  },
  "MKK": {
    "code": "MKK",
    "nameEn": "Mong Kok East",
    "nameZh": "旺角東"
  },
  "HUH": {
    "code": "HUH",
    "nameEn": "Hung Hom",
    "nameZh": "紅磡"
  },
  "EXC": {
    "code": "EXC",
    "nameEn": "Exhibition Centre",
    "nameZh": "會展"
  },
  "ADM": {
    "code": "ADM",
    "nameEn": "Admiralty",
    "nameZh": "金鐘"
  },
  "LMC": {
    "code": "LMC",
    "nameEn": "Lok Ma Chau",
    "nameZh": "落馬洲"
  },
  "CHW": {
    "code": "CHW",
    "nameEn": "Chai Wan",
    "nameZh": "柴灣"
  },
  "HFC": {
    "code": "HFC",
    "nameEn": "Heng Fa Chuen",
    "nameZh": "杏花邨"
  },
  "SKW": {
    "code": "SKW",
    "nameEn": "Shau Kei Wan",
    "nameZh": "筲箕灣"
  },
  "SWH": {
    "code": "SWH",
    "nameEn": "Sai Wan Ho",
    "nameZh": "西灣河"
  },
  "TAK": {
    "code": "TAK",
    "nameEn": "Tai Koo",
    "nameZh": "太古"
  },
  "QUB": {
    "code": "QUB",
    "nameEn": "Quarry Bay",
    "nameZh": "鰂魚涌"
  },
  "NOP": {
    "code": "NOP",
    "nameEn": "North Point",
    "nameZh": "北角"
  },
  "FOH": {
    "code": "FOH",
    "nameEn": "Fortress Hill",
    "nameZh": "炮台山"
  },
  "TIH": {
    "code": "TIH",
    "nameEn": "Tin Hau",
    "nameZh": "天后"
  },
  "CAB": {
    "code": "CAB",
    "nameEn": "Causeway Bay",
    "nameZh": "銅鑼灣"
  },
  "WAC": {
    "code": "WAC",
    "nameEn": "Wan Chai",
    "nameZh": "灣仔"
  },
  "CEN": {
    "code": "CEN",
    "nameEn": "Central",
    "nameZh": "中環"
  },
  "SHW": {
    "code": "SHW",
    "nameEn": "Sheung Wan",
    "nameZh": "上環"
  },
  "SYP": {
    "code": "SYP",
    "nameEn": "Sai Ying Pun",
    "nameZh": "西營盤"
  },
  "HKU": {
    "code": "HKU",
    "nameEn": "HKU",
    "nameZh": "香港大學"
  },
  "KET": {
    "code": "KET",
    "nameEn": "Kennedy Town",
    "nameZh": "堅尼地城"
  },
  "TIK": {
    "code": "TIK",
    "nameEn": "Tiu Keng Leng",
    "nameZh": "調景嶺"
  },
  "YAT": {
    "code": "YAT",
    "nameEn": "Yau Tong",
    "nameZh": "油塘"
  },
  "LAT": {
    "code": "LAT",
    "nameEn": "Lam Tin",
    "nameZh": "藍田"
  },
  "KWT": {
    "code": "KWT",
    "nameEn": "Kwun Tong",
    "nameZh": "觀塘"
  },
  "NTK": {
    "code": "NTK",
    "nameEn": "Ngau Tau Kok",
    "nameZh": "牛頭角"
  },
  "KOB": {
    "code": "KOB",
    "nameEn": "Kowloon Bay",
    "nameZh": "九龍灣"
  },
  "CHH": {
    "code": "CHH",
    "nameEn": "Choi Hung",
    "nameZh": "彩虹"
  },
  "DIH": {
    "code": "DIH",
    "nameEn": "Diamond Hill",
    "nameZh": "鑽石山"
  },
  "WTS": {
    "code": "WTS",
    "nameEn": "Wong Tai Sin",
    "nameZh": "黃大仙"
  },
  "LOF": {
    "code": "LOF",
    "nameEn": "Lok Fu",
    "nameZh": "樂富"
  },
  "SKM": {
    "code": "SKM",
    "nameEn": "Shek Kip Mei",
    "nameZh": "石硤尾"
  },
  "PRE": {
    "code": "PRE",
    "nameEn": "Prince Edward",
    "nameZh": "太子"
  },
  "MOK": {
    "code": "MOK",
    "nameEn": "Mong Kok",
    "nameZh": "旺角"
  },
  "YMT": {
    "code": "YMT",
    "nameEn": "Yau Ma Tei",
    "nameZh": "油麻地"
  },
  "HOM": {
    "code": "HOM",
    "nameEn": "Ho Man Tin",
    "nameZh": "何文田"
  },
  "WHA": {
    "code": "WHA",
    "nameEn": "Whampoa",
    "nameZh": "黃埔"
  },
  "WKS": {
    "code": "WKS",
    "nameEn": "Wu Kai Sha",
    "nameZh": "烏溪沙"
  },
  "MOS": {
    "code": "MOS",
    "nameEn": "Ma On Shan",
    "nameZh": "馬鞍山"
  },
  "HEO": {
    "code": "HEO",
    "nameEn": "Heng On",
    "nameZh": "恆安"
  },
  "TSH": {
    "code": "TSH",
    "nameEn": "Tai Shui Hang",
    "nameZh": "大水坑"
  },
  "SHM": {
    "code": "SHM",
    "nameEn": "Shek Mun",
    "nameZh": "石門"
  },
  "CIO": {
    "code": "CIO",
    "nameEn": "City One",
    "nameZh": "第一城"
  },
  "STW": {
    "code": "STW",
    "nameEn": "Sha Tin Wai",
    "nameZh": "沙田圍"
  },
  "CKT": {
    "code": "CKT",
    "nameEn": "Che Kung Temple",
    "nameZh": "車公廟"
  },
  "HIK": {
    "code": "HIK",
    "nameEn": "Hin Keng",
    "nameZh": "顯徑"
  },
  "KAT": {
    "code": "KAT",
    "nameEn": "Kai Tak",
    "nameZh": "啟德"
  },
  "SUW": {
    "code": "SUW",
    "nameEn": "Sung Wong Toi",
    "nameZh": "宋皇臺"
  },
  "TKW": {
    "code": "TKW",
    "nameEn": "To Kwa Wan",
    "nameZh": "土瓜灣"
  },
  "ETS": {
    "code": "ETS",
    "nameEn": "East Tsim Sha Tsui",
    "nameZh": "尖東"
  },
  "AUS": {
    "code": "AUS",
    "nameEn": "Austin",
    "nameZh": "柯士甸"
  },
  "NAC": {
    "code": "NAC",
    "nameEn": "Nam Cheong",
    "nameZh": "南昌"
  },
  "MEF": {
    "code": "MEF",
    "nameEn": "Mei Foo",
    "nameZh": "美孚"
  },
  "TWW": {
    "code": "TWW",
    "nameEn": "Tsuen Wan West",
    "nameZh": "荃灣西"
  },
  "KSR": {
    "code": "KSR",
    "nameEn": "Kam Sheung Road",
    "nameZh": "錦上路"
  },
  "YUL": {
    "code": "YUL",
    "nameEn": "Yuen Long",
    "nameZh": "元朗"
  },
  "LOP": {
    "code": "LOP",
    "nameEn": "Long Ping",
    "nameZh": "朗屏"
  },
  "TIS": {
    "code": "TIS",
    "nameEn": "Tin Shui Wai",
    "nameZh": "天水圍"
  },
  "SIH": {
    "code": "SIH",
    "nameEn": "Siu Hong",
    "nameZh": "兆康"
  },
  "TUM": {
    "code": "TUM",
    "nameEn": "Tuen Mun",
    "nameZh": "屯門"
  },
  "TUC": {
    "code": "TUC",
    "nameEn": "Tung Chung",
    "nameZh": "東涌"
  },
  "LAK": {
    "code": "LAK",
    "nameEn": "Lai King",
    "nameZh": "茘景"
  },
  "OLY": {
    "code": "OLY",
    "nameEn": "Olympic",
    "nameZh": "奧運"
  },
  "POA": {
    "code": "POA",
    "nameEn": "Po Lam",
    "nameZh": "寶琳"
  },
  "HAH": {
    "code": "HAH",
    "nameEn": "Hang Hau",
    "nameZh": "坑口"
  },
  "TKO": {
    "code": "TKO",
    "nameEn": "Tseung Kwan O",
    "nameZh": "將軍澳"
  },
  "LHP": {
    "code": "LHP",
    "nameEn": "LOHAS Park",
    "nameZh": "康城"
  },
  "TSW": {
    "code": "TSW",
    "nameEn": "Tsuen Wan",
    "nameZh": "荃灣"
  },
  "TWH": {
    "code": "TWH",
    "nameEn": "Tai Wo Hau",
    "nameZh": "大窩口"
  },
  "KWH": {
    "code": "KWH",
    "nameEn": "Kwai Hing",
    "nameZh": "葵興"
  },
  "KWF": {
    "code": "KWF",
    "nameEn": "Kwai Fong",
    "nameZh": "葵芳"
  },
  "LCK": {
    "code": "LCK",
    "nameEn": "Lai Chi Kok",
    "nameZh": "茘枝角"
  },
  "CSW": {
    "code": "CSW",
    "nameEn": "Cheung Sha Wan",
    "nameZh": "長沙灣"
  },
  "SSP": {
    "code": "SSP",
    "nameEn": "Sham Shui Po",
    "nameZh": "深水埗"
  },
  "JOR": {
    "code": "JOR",
    "nameEn": "Jordan",
    "nameZh": "佐敦"
  },
  "TST": {
    "code": "TST",
    "nameEn": "Tsim Sha Tsui",
    "nameZh": "尖沙咀"
  },
  "OCP": {
    "code": "OCP",
    "nameEn": "Ocean Park",
    "nameZh": "海洋公園"
  },
  "WCH": {
    "code": "WCH",
    "nameEn": "Wong Chuk Hang",
    "nameZh": "黃竹坑"
  },
  "LET": {
    "code": "LET",
    "nameEn": "Lei Tung",
    "nameZh": "利東"
  },
  "SOH": {
    "code": "SOH",
    "nameEn": "South Horizons",
    "nameZh": "海怡半島"
  }
};

const LINE_STATION_CODES: Readonly<Record<string, readonly string[]>> = {
  "AEL": [
    "HOK",
    "KOW",
    "TSY",
    "AIR",
    "AWE"
  ],
  "DRL": [
    "DIS",
    "SUN"
  ],
  "EAL": [
    "ADM",
    "EXC",
    "HUH",
    "MKK",
    "KOT",
    "TAW",
    "SHT",
    "FOT",
    "UNI",
    "TAP",
    "TWO",
    "FAN",
    "SHS",
    "LOW",
    "LMC"
  ],
  "ISL": [
    "KET",
    "HKU",
    "SYP",
    "SHW",
    "CEN",
    "ADM",
    "WAC",
    "CAB",
    "TIH",
    "FOH",
    "NOP",
    "QUB",
    "TAK",
    "SWH",
    "SKW",
    "HFC",
    "CHW"
  ],
  "KTL": [
    "WHA",
    "HOM",
    "YMT",
    "MOK",
    "PRE",
    "SKM",
    "KOT",
    "LOF",
    "WTS",
    "DIH",
    "CHH",
    "KOB",
    "NTK",
    "KWT",
    "LAT",
    "YAT",
    "TIK"
  ],
  "TML": [
    "WKS",
    "MOS",
    "HEO",
    "TSH",
    "SHM",
    "CIO",
    "STW",
    "CKT",
    "TAW",
    "HIK",
    "DIH",
    "KAT",
    "SUW",
    "TKW",
    "HOM",
    "HUH",
    "ETS",
    "AUS",
    "NAC",
    "MEF",
    "TWW",
    "KSR",
    "YUL",
    "LOP",
    "TIS",
    "SIH",
    "TUM"
  ],
  "TCL": [
    "HOK",
    "KOW",
    "OLY",
    "NAC",
    "LAK",
    "TSY",
    "SUN",
    "TUC"
  ],
  "TKL": [
    "NOP",
    "QUB",
    "YAT",
    "TIK",
    "TKO",
    "HAH",
    "POA",
    "LHP"
  ],
  "TWL": [
    "CEN",
    "ADM",
    "TST",
    "JOR",
    "YMT",
    "MOK",
    "PRE",
    "SSP",
    "CSW",
    "LCK",
    "MEF",
    "LAK",
    "KWF",
    "KWH",
    "TWH",
    "TSW"
  ],
  "SIL": [
    "ADM",
    "OCP",
    "WCH",
    "LET",
    "SOH"
  ]
};

export function getStationsForLine(lineCode: string): MtrStation[] {
  const codes = LINE_STATION_CODES[lineCode.toUpperCase()] ?? [];
  return codes
    .map((code) => MTR_STATIONS[code])
    .filter((station): station is MtrStation => station !== undefined);
}

export function getLinesForStation(stationCode: string): string[] {
  const normalized = stationCode.toUpperCase();
  return Object.entries(LINE_STATION_CODES)
    .filter(([, codes]) => codes.includes(normalized))
    .map(([lineCode]) => lineCode);
}

export function resolveStationName(
  stationCode: string,
  lang: "en" | "zhHant" = "en",
): string {
  const station = MTR_STATIONS[stationCode.toUpperCase()];
  if (!station) {
    return stationCode;
  }
  return lang === "zhHant" ? station.nameZh : station.nameEn;
}
