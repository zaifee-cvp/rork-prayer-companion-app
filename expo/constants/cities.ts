export interface City {
  name: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
  /** Magnetic declination in degrees (east positive), WMM2025 at epoch 2026.9.
   * The phone compass reads magnetic north; the Qibla bearing is from true north,
   * so true heading = magnetic heading + declination. Changes ~0.1 deg/year. */
  declination: number;
}

const cities: City[] = [
  { name: 'Makkah', country: 'Saudi Arabia', lat: 21.4225, lng: 39.8262, timezone: 'Asia/Riyadh', declination: 3.5 },
  { name: 'Madinah', country: 'Saudi Arabia', lat: 24.4672, lng: 39.6112, timezone: 'Asia/Riyadh', declination: 3.9 },
  { name: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lng: 46.6753, timezone: 'Asia/Riyadh', declination: 3.1 },
  { name: 'Jeddah', country: 'Saudi Arabia', lat: 21.5433, lng: 39.1728, timezone: 'Asia/Riyadh', declination: 3.6 },
  { name: 'Dubai', country: 'UAE', lat: 25.2048, lng: 55.2708, timezone: 'Asia/Dubai', declination: 2.2 },
  { name: 'Abu Dhabi', country: 'UAE', lat: 24.4539, lng: 54.3773, timezone: 'Asia/Dubai', declination: 2.2 },
  { name: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357, timezone: 'Africa/Cairo', declination: 4.8 },
  { name: 'Istanbul', country: 'Turkey', lat: 41.0082, lng: 28.9784, timezone: 'Europe/Istanbul', declination: 6.1 },
  { name: 'Ankara', country: 'Turkey', lat: 39.9334, lng: 32.8597, timezone: 'Europe/Istanbul', declination: 6.2 },
  { name: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456, timezone: 'Asia/Jakarta', declination: 0.7 },
  { name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lng: 101.6869, timezone: 'Asia/Kuala_Lumpur', declination: 0.0 },
  { name: 'Islamabad', country: 'Pakistan', lat: 33.6844, lng: 73.0479, timezone: 'Asia/Karachi', declination: 2.8 },
  { name: 'Karachi', country: 'Pakistan', lat: 24.8607, lng: 67.0011, timezone: 'Asia/Karachi', declination: 1.3 },
  { name: 'Lahore', country: 'Pakistan', lat: 31.5204, lng: 74.3587, timezone: 'Asia/Karachi', declination: 2.2 },
  { name: 'Dhaka', country: 'Bangladesh', lat: 23.8103, lng: 90.4125, timezone: 'Asia/Dhaka', declination: -0.4 },
  { name: 'Amman', country: 'Jordan', lat: 31.9454, lng: 35.9284, timezone: 'Asia/Amman', declination: 5.0 },
  { name: 'Baghdad', country: 'Iraq', lat: 33.3152, lng: 44.3661, timezone: 'Asia/Baghdad', declination: 4.8 },
  { name: 'Tehran', country: 'Iran', lat: 35.6892, lng: 51.389, timezone: 'Asia/Tehran', declination: 5.0 },
  { name: 'Doha', country: 'Qatar', lat: 25.2854, lng: 51.531, timezone: 'Asia/Qatar', declination: 2.6 },
  { name: 'Kuwait City', country: 'Kuwait', lat: 29.3759, lng: 47.9774, timezone: 'Asia/Kuwait', declination: 3.7 },
  { name: 'Muscat', country: 'Oman', lat: 23.5880, lng: 58.3829, timezone: 'Asia/Muscat', declination: 1.7 },
  { name: 'Casablanca', country: 'Morocco', lat: 33.5731, lng: -7.5898, timezone: 'Africa/Casablanca', declination: -0.5 },
  { name: 'Tunis', country: 'Tunisia', lat: 36.8065, lng: 10.1815, timezone: 'Africa/Tunis', declination: 3.4 },
  { name: 'London', country: 'United Kingdom', lat: 51.5074, lng: -0.1278, timezone: 'Europe/London', declination: 1.2 },
  { name: 'Paris', country: 'France', lat: 48.8566, lng: 2.3522, timezone: 'Europe/Paris', declination: 2.1 },
  { name: 'Berlin', country: 'Germany', lat: 52.52, lng: 13.405, timezone: 'Europe/Berlin', declination: 5.2 },
  { name: 'New York', country: 'United States', lat: 40.7128, lng: -74.006, timezone: 'America/New_York', declination: -12.5 },
  { name: 'Los Angeles', country: 'United States', lat: 34.0522, lng: -118.2437, timezone: 'America/Los_Angeles', declination: 11.3 },
  { name: 'Toronto', country: 'Canada', lat: 43.6532, lng: -79.3832, timezone: 'America/Toronto', declination: -10.1 },
  { name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, timezone: 'Asia/Singapore', declination: 0.2 },
  { name: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, timezone: 'Asia/Tokyo', declination: -7.9 },
  { name: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093, timezone: 'Australia/Sydney', declination: 12.8 },
  { name: 'Beirut', country: 'Lebanon', lat: 33.8938, lng: 35.5018, timezone: 'Asia/Beirut', declination: 5.2 },
  { name: 'Damascus', country: 'Syria', lat: 33.5138, lng: 36.2765, timezone: 'Asia/Damascus', declination: 5.2 },
  { name: 'Rabat', country: 'Morocco', lat: 34.0209, lng: -6.8416, timezone: 'Africa/Casablanca', declination: -0.2 },
  { name: 'Algiers', country: 'Algeria', lat: 36.7538, lng: 3.0588, timezone: 'Africa/Algiers', declination: 2.2 },
  { name: 'Tripoli', country: 'Libya', lat: 32.8872, lng: 13.1913, timezone: 'Africa/Tripoli', declination: 3.5 },
  { name: 'Khartoum', country: 'Sudan', lat: 15.5007, lng: 32.5599, timezone: 'Africa/Khartoum', declination: 3.6 },
  { name: 'Mogadishu', country: 'Somalia', lat: 2.0469, lng: 45.3182, timezone: 'Africa/Mogadishu', declination: -0.7 },
  { name: 'Sarajevo', country: 'Bosnia', lat: 43.8563, lng: 18.4131, timezone: 'Europe/Sarajevo', declination: 5.2 },
];

export default cities;
