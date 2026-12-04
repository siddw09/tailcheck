import { connectToDatabase } from "./mongoose";
import { Airport, type IAirport } from "./models/Airport";
import { AirlineAsset, type IAirlineAsset } from "./models/AirlineAsset";

const SEED_AIRPORTS: Omit<IAirport, "createdAt" | "updatedAt">[] = [
  { icao: "VIDP", iata: "DEL", name: "Indira Gandhi International Airport", city: "New Delhi", country: "IN", lat: 28.5562, lon: 77.1, timezone: "Asia/Kolkata" },
  { icao: "VABB", iata: "BOM", name: "Chhatrapati Shivaji Maharaj International Airport", city: "Mumbai", country: "IN", lat: 19.0896, lon: 72.8656, timezone: "Asia/Kolkata" },
  { icao: "VOBL", iata: "BLR", name: "Kempegowda International Airport", city: "Bengaluru", country: "IN", lat: 13.1986, lon: 77.7066, timezone: "Asia/Kolkata" },
  { icao: "VOMM", iata: "MAA", name: "Chennai International Airport", city: "Chennai", country: "IN", lat: 12.9941, lon: 80.1709, timezone: "Asia/Kolkata" },
  { icao: "VECC", iata: "CCU", name: "Netaji Subhas Chandra Bose International Airport", city: "Kolkata", country: "IN", lat: 22.6547, lon: 88.4467, timezone: "Asia/Kolkata" },
  { icao: "VOHS", iata: "HYD", name: "Rajiv Gandhi International Airport", city: "Hyderabad", country: "IN", lat: 17.2403, lon: 78.4294, timezone: "Asia/Kolkata" },
  { icao: "VOCB", iata: "CJB", name: "Coimbatore International Airport", city: "Coimbatore", country: "IN", lat: 11.03, lon: 77.0434, timezone: "Asia/Kolkata" },
  { icao: "VOCI", iata: "COK", name: "Cochin International Airport", city: "Kochi", country: "IN", lat: 10.152, lon: 76.4019, timezone: "Asia/Kolkata" },
  { icao: "VAAH", iata: "AMD", name: "Sardar Vallabhbhai Patel International Airport", city: "Ahmedabad", country: "IN", lat: 23.0772, lon: 72.6347, timezone: "Asia/Kolkata" },
  { icao: "VOGO", iata: "GOI", name: "Goa International Airport", city: "Goa", country: "IN", lat: 15.3808, lon: 73.8314, timezone: "Asia/Kolkata" },
  { icao: "VAPO", iata: "PNQ", name: "Pune Airport", city: "Pune", country: "IN", lat: 18.5821, lon: 73.9197, timezone: "Asia/Kolkata" },
  { icao: "VIJP", iata: "JAI", name: "Jaipur International Airport", city: "Jaipur", country: "IN", lat: 26.8242, lon: 75.8122, timezone: "Asia/Kolkata" },
  { icao: "VOTV", iata: "TRV", name: "Thiruvananthapuram International Airport", city: "Thiruvananthapuram", country: "IN", lat: 8.4821, lon: 76.9201, timezone: "Asia/Kolkata" },
  { icao: "EGLL", iata: "LHR", name: "London Heathrow Airport", city: "London", country: "GB", lat: 51.47, lon: -0.4543, timezone: "Europe/London" },
  { icao: "EGKK", iata: "LGW", name: "London Gatwick Airport", city: "London", country: "GB", lat: 51.1537, lon: -0.1821, timezone: "Europe/London" },
  { icao: "KJFK", iata: "JFK", name: "John F. Kennedy International Airport", city: "New York", country: "US", lat: 40.6413, lon: -73.7781, timezone: "America/New_York" },
  { icao: "KEWR", iata: "EWR", name: "Newark Liberty International Airport", city: "Newark", country: "US", lat: 40.6895, lon: -74.1745, timezone: "America/New_York" },
  { icao: "KLAX", iata: "LAX", name: "Los Angeles International Airport", city: "Los Angeles", country: "US", lat: 33.9416, lon: -118.4085, timezone: "America/Los_Angeles" },
  { icao: "KORD", iata: "ORD", name: "O'Hare International Airport", city: "Chicago", country: "US", lat: 41.9742, lon: -87.9073, timezone: "America/Chicago" },
  { icao: "KATL", iata: "ATL", name: "Hartsfield-Jackson Atlanta International Airport", city: "Atlanta", country: "US", lat: 33.6407, lon: -84.4277, timezone: "America/New_York" },
  { icao: "KSFO", iata: "SFO", name: "San Francisco International Airport", city: "San Francisco", country: "US", lat: 37.6213, lon: -122.379, timezone: "America/Los_Angeles" },
  { icao: "OMDB", iata: "DXB", name: "Dubai International Airport", city: "Dubai", country: "AE", lat: 25.2532, lon: 55.3657, timezone: "Asia/Dubai" },
  { icao: "OTHH", iata: "DOH", name: "Hamad International Airport", city: "Doha", country: "QA", lat: 25.2731, lon: 51.6081, timezone: "Asia/Qatar" },
  { icao: "WSSS", iata: "SIN", name: "Singapore Changi Airport", city: "Singapore", country: "SG", lat: 1.3644, lon: 103.9915, timezone: "Asia/Singapore" },
  { icao: "EDDF", iata: "FRA", name: "Frankfurt Airport", city: "Frankfurt", country: "DE", lat: 50.0379, lon: 8.5622, timezone: "Europe/Berlin" },
  { icao: "LFPG", iata: "CDG", name: "Paris Charles de Gaulle Airport", city: "Paris", country: "FR", lat: 49.0097, lon: 2.5479, timezone: "Europe/Paris" },
  { icao: "EHAM", iata: "AMS", name: "Amsterdam Airport Schiphol", city: "Amsterdam", country: "NL", lat: 52.3105, lon: 4.7683, timezone: "Europe/Amsterdam" },
  { icao: "LEPA", iata: "PMI", name: "Palma de Mallorca Airport", city: "Palma", country: "ES", lat: 39.5517, lon: 2.7388, timezone: "Europe/Madrid" },
  { icao: "RJTT", iata: "HND", name: "Tokyo Haneda Airport", city: "Tokyo", country: "JP", lat: 35.5494, lon: 139.7798, timezone: "Asia/Tokyo" },
  { icao: "VHHH", iata: "HKG", name: "Hong Kong International Airport", city: "Hong Kong", country: "HK", lat: 22.308, lon: 113.9185, timezone: "Asia/Hong_Kong" },
  { icao: "YSSY", iata: "SYD", name: "Sydney Kingsford Smith Airport", city: "Sydney", country: "AU", lat: -33.9399, lon: 151.1753, timezone: "Australia/Sydney" },
  { icao: "CYYZ", iata: "YYZ", name: "Toronto Pearson International Airport", city: "Toronto", country: "CA", lat: 43.6777, lon: -79.6248, timezone: "America/Toronto" },
  { icao: "LTFM", iata: "IST", name: "Istanbul Airport", city: "Istanbul", country: "TR", lat: 41.2753, lon: 28.7519, timezone: "Europe/Istanbul" },
  { icao: "ZSPD", iata: "PVG", name: "Shanghai Pudong International Airport", city: "Shanghai", country: "CN", lat: 31.1443, lon: 121.8083, timezone: "Asia/Shanghai" },
  { icao: "RKSI", iata: "ICN", name: "Incheon International Airport", city: "Seoul", country: "KR", lat: 37.4602, lon: 126.4407, timezone: "Asia/Seoul" },
];

const SEED_AIRLINES: Omit<IAirlineAsset, "createdAt" | "updatedAt">[] = [
  { operatorCode: "AIC", name: "Air India", tailLogoUrl: "https://images.kiwi.com/airlines/64/AI.png" },
  { operatorCode: "IGO", name: "IndiGo", tailLogoUrl: "https://images.kiwi.com/airlines/64/6E.png" },
  { operatorCode: "AXB", name: "Air India Express", tailLogoUrl: "https://images.kiwi.com/airlines/64/IX.png" },
  { operatorCode: "AKJ", name: "Akasa Air", tailLogoUrl: "https://images.kiwi.com/airlines/64/QP.png" },
  { operatorCode: "SEJ", name: "SpiceJet", tailLogoUrl: "https://images.kiwi.com/airlines/64/SG.png" },
  { operatorCode: "VTI", name: "Vistara", tailLogoUrl: "https://images.kiwi.com/airlines/64/UK.png" },
  { operatorCode: "LLR", name: "Alliance Air", tailLogoUrl: "https://images.kiwi.com/airlines/64/9I.png" },
  { operatorCode: "EZY", name: "easyJet", tailLogoUrl: "https://images.kiwi.com/airlines/64/U2.png" },
  { operatorCode: "BAW", name: "British Airways", tailLogoUrl: "https://images.kiwi.com/airlines/64/BA.png" },
  { operatorCode: "UAE", name: "Emirates", tailLogoUrl: "https://images.kiwi.com/airlines/64/EK.png" },
  { operatorCode: "QTR", name: "Qatar Airways", tailLogoUrl: "https://images.kiwi.com/airlines/64/QR.png" },
  { operatorCode: "SIA", name: "Singapore Airlines", tailLogoUrl: "https://images.kiwi.com/airlines/64/SQ.png" },
  { operatorCode: "DLH", name: "Lufthansa", tailLogoUrl: "https://images.kiwi.com/airlines/64/LH.png" },
  { operatorCode: "AFR", name: "Air France", tailLogoUrl: "https://images.kiwi.com/airlines/64/AF.png" },
  { operatorCode: "KLM", name: "KLM Royal Dutch Airlines", tailLogoUrl: "https://images.kiwi.com/airlines/64/KL.png" },
  { operatorCode: "DAL", name: "Delta Air Lines", tailLogoUrl: "https://images.kiwi.com/airlines/64/DL.png" },
  { operatorCode: "UAL", name: "United Airlines", tailLogoUrl: "https://images.kiwi.com/airlines/64/UA.png" },
  { operatorCode: "AAL", name: "American Airlines", tailLogoUrl: "https://images.kiwi.com/airlines/64/AA.png" },
  { operatorCode: "RYR", name: "Ryanair", tailLogoUrl: "https://images.kiwi.com/airlines/64/FR.png" },
  { operatorCode: "ANA", name: "All Nippon Airways", tailLogoUrl: "https://images.kiwi.com/airlines/64/NH.png" },
  { operatorCode: "JAL", name: "Japan Airlines", tailLogoUrl: "https://images.kiwi.com/airlines/64/JL.png" },
  { operatorCode: "QFA", name: "Qantas", tailLogoUrl: "https://images.kiwi.com/airlines/64/QF.png" },
  { operatorCode: "THY", name: "Turkish Airlines", tailLogoUrl: "https://images.kiwi.com/airlines/64/TK.png" },
];

export async function seedV2Data(): Promise<{
  airports: number;
  airlines: number;
}> {
  await connectToDatabase();

  const airportOps = SEED_AIRPORTS.map((airport) => ({
    updateOne: {
      filter: { icao: airport.icao },
      update: { $set: airport },
      upsert: true,
    },
  }));

  const airlineOps = SEED_AIRLINES.map((airline) => ({
    updateOne: {
      filter: { operatorCode: airline.operatorCode },
      update: { $set: airline },
      upsert: true,
    },
  }));

  await Promise.all([
    Airport.bulkWrite(airportOps, { ordered: false }),
    AirlineAsset.bulkWrite(airlineOps, { ordered: false }),
  ]);

  return {
    airports: SEED_AIRPORTS.length,
    airlines: SEED_AIRLINES.length,
  };
}

const isDirectRun =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1]?.endsWith("seed-v2-data.ts");

if (isDirectRun) {
  seedV2Data()
    .then(({ airports, airlines }) => {
      console.log(
        `Seeded ${airports} airports and ${airlines} airline assets into MongoDB.`
      );
      process.exit(0);
    })
    .catch((err: unknown) => {
      console.error("Failed to seed v2 data:", err);
      process.exit(1);
    });
}
