import { ChargingPoint } from './types';

export const MOCK_CHARGING_POINTS: ChargingPoint[] = [
  {
    id: 'pt-1',
    name: 'Powerwall Residencial Rosales',
    address: 'Calle 78 #4-25, Rosales',
    city: 'Bogotá',
    lat: 35, // map coordinate % from top
    lng: 40, // map coordinate % from left
    pricePerKWh: 1200,
    chargerType: 'Tesla Wall Connector Gen 3 (22 kW)',
    rating: 4.9,
    reviewsCount: 42,
    hostName: 'Ana María Gómez',
    hostRating: 4.8,
    hostResponseTime: 'Menos de 5 minutos',
    availableHours: ['08:00 - 10:00', '10:00 - 12:00', '14:00 - 16:00', '16:00 - 18:00', '18:00 - 20:00'],
    availabilityStatus: 'disponible',
    distanceKm: 1.2,
    accessCode: 'PW-4932',
    hostWhatsApp: '+573124567890',
    images: [
      'https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=600&auto=format&fit=crop', // Tesla garage
      'https://images.unsplash.com/photo-1620714223084-8fcacc6dfd8d?q=80&w=600&auto=format&fit=crop'  // Wall connector charger
    ],
    description: 'Estación privada ideal para carga residencial tranquila en el exclusivo sector de Rosales. Cuenta con bahía de parqueo videovigilada 24/7, acceso fácil y zona de café a 50 metros.'
  },
  {
    id: 'pt-2',
    name: 'Supercharger Comercial Parque de la 93',
    address: 'Cra. 13 #93-40',
    city: 'Bogotá',
    lat: 52,
    lng: 55,
    pricePerKWh: 1850,
    chargerType: 'Tesla Supercharger V3 (250 kW)',
    rating: 5.0,
    reviewsCount: 156,
    hostName: 'Red Tesla Oficial',
    hostRating: 5.0,
    hostResponseTime: 'Respuesta inmediata',
    availableHours: ['06:00 - 08:00', '08:00 - 10:00', '10:00 - 12:00', '12:00 - 14:00', '14:00 - 16:00', '16:00 - 18:00', '18:00 - 20:00', '20:00 - 22:00'],
    availabilityStatus: 'bajo_uso',
    distanceKm: 2.8,
    accessCode: 'TS-9300',
    hostWhatsApp: '+573007654321',
    images: [
      'https://images.unsplash.com/photo-1548883354-7622d03aca27?q=80&w=600&auto=format&fit=crop', // Supercharger stall row
      'https://images.unsplash.com/photo-1558441719-ff34b0524a24?q=80&w=600&auto=format&fit=crop'  // Charger plugging
    ],
    description: 'Supercargador ultrarrápido original de Tesla ubicado en el sótano 1 del Centro Comercial Parque 93. Tarifas especiales para parqueadero durante la carga. Carga del 20% al 85% en solo 20-30 minutos.'
  },
  {
    id: 'pt-3',
    name: 'Carga Comercial Usaquén Plaza',
    address: 'Av. Carrera 7 #120-20',
    city: 'Bogotá',
    lat: 20,
    lng: 48,
    pricePerKWh: 1450,
    chargerType: 'Tesla Destination Charger (11 kW)',
    rating: 4.7,
    reviewsCount: 18,
    hostName: 'Carlos Restrepo',
    hostRating: 4.6,
    hostResponseTime: 'Menos de 15 minutos',
    availableHours: ['09:00 - 11:00', '11:00 - 13:00', '13:00 - 15:00', '15:00 - 17:00', '17:00 - 19:00'],
    availabilityStatus: 'disponible',
    distanceKm: 5.4,
    accessCode: 'PW-7721',
    hostWhatsApp: '+573159876543',
    images: [
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=600&auto=format&fit=crop', // Electric car charging plug
      'https://images.unsplash.com/photo-1593941707882-a5bba1491017?q=80&w=600&auto=format&fit=crop'  // Destination wall box
    ],
    description: 'Punto de recarga estratégico en Usaquén Plaza. Disfruta de la variedad gastronómica y centros comerciales coloniales del sector mientras tu carro se carga de forma segura.'
  },
  {
    id: 'pt-4',
    name: 'Powerwall Eco-Hogar Chicó',
    address: 'Calle 90 #11-64, El Chicó',
    city: 'Bogotá',
    lat: 70,
    lng: 35,
    pricePerKWh: 1100,
    chargerType: 'Tesla Wall Connector Gen 3 (22 kW)',
    rating: 4.8,
    reviewsCount: 29,
    hostName: 'Diana de Francisco',
    hostRating: 4.9,
    hostResponseTime: 'Menos de 10 minutos',
    availableHours: ['07:00 - 09:00', '09:00 - 11:00', '16:00 - 18:00', '18:00 - 20:00', '20:00 - 22:00'],
    availabilityStatus: 'ocupado',
    distanceKm: 3.5,
    accessCode: 'PW-1104',
    hostWhatsApp: '+573102223344',
    images: [
      'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?q=80&w=600&auto=format&fit=crop', // Clean residential garage interior
      'https://images.unsplash.com/photo-1558441719-2a46a8148f99?q=80&w=600&auto=format&fit=crop'  // Connector plugged
    ],
    description: 'Estación alimentada con paneles solares residenciales y almacenamiento inteligente Powerwall en el vecindario Chicó Reservado. Contribuye al medio ambiente cargando con energía 100% limpia.'
  }
];
