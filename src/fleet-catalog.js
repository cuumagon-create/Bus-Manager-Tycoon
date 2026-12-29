// Indonesian fleet taxonomy and operating capacities.
// The first production target is a Big Bus AKAP executive coach.
export const BUS_CATEGORIES = {
  size: [
    { id: 'micro', label: 'Micro Bus / Mini Bus', seats: [11, 19], use: 'Antar-jemput, wisata kecil, rute pendek' },
    { id: 'medium', label: 'Medium Bus (3/4)', seats: [25, 35], use: 'Wisata rombongan dan jalur lebih sempit' },
    { id: 'big', label: 'Big Bus', seats: [36, 59], use: 'AKAP, AKDP dan pariwisata jarak jauh' },
    { id: 'articulated', label: 'Bus Gandeng', seats: [100, 150], use: 'BRT dan angkutan massal perkotaan' },
    { id: 'low-entry', label: 'Low-Entry', seats: [50, 90], use: 'Bus kota dengan akses naik-turun rendah' }
  ],
  body: [
    { id: 'normal-deck', label: 'Normal Deck', height: 3.2, luggage: 'Terbatas' },
    { id: 'hd', label: 'HD (High Decker)', height: 3.5, luggage: 'Sedang' },
    { id: 'hdd', label: 'HDD (High Decker Double Glass)', height: 3.7, luggage: 'Sedang' },
    { id: 'shd', label: 'SHD (Super High Decker)', height: 3.9, luggage: 'Besar' },
    { id: 'uhd', label: 'UHD (Ultra High Decker)', height: 4.0, luggage: 'Besar, area kru terpisah' },
    { id: 'double-decker', label: 'Double Decker', height: 4.15, luggage: 'Bagasi bawah, dua dek penumpang' }
  ],
  service: [
    { id: 'akap', label: 'AKAP', description: 'Antar Kota Antar Provinsi' },
    { id: 'akdp', label: 'AKDP', description: 'Antar Kota Dalam Provinsi' },
    { id: 'city-brt', label: 'Bus Kota / BRT', description: 'Angkutan massal perkotaan' },
    { id: 'tourism', label: 'Pariwisata', description: 'Charter dan wisata' }
  ]
};

export const CABIN_CAPACITY = {
  Economy: 59,
  Reguler: 59,
  Executive: 48,
  'Super Executive': 36,
  Luxury: 24,
  Sleeper: 24
};

export const INITIAL_BIG_BUS_AKAP = {
  size: 'big',
  body: 'shd',
  service: 'akap',
  cabin: 'Executive',
  seatLayout: '2-2',
  seats: CABIN_CAPACITY.Executive,
  lengthMeters: 12,
  widthMeters: 2.5,
  heightMeters: 3.9,
  axles: 3,
  luggage: 'Bagasi bawah besar'
};

export function getSeatCapacity(service) {
  return CABIN_CAPACITY[service] || CABIN_CAPACITY.Executive;
}
