export interface ChargingPoint {
  id: string;
  name: string;
  address: string;
  city: string;
  lat: number;   // normalized x coordinate on custom mock map
  lng: number;   // normalized y coordinate on custom mock map
  pricePerKWh: number; // in COP (colombian pesos)
  chargerType: string;
  rating: number;
  reviewsCount: number;
  hostName: string;
  hostRating: number;
  hostResponseTime: string;
  availableHours: string[];
  availabilityStatus: 'disponible' | 'bajo_uso' | 'ocupado';
  distanceKm: number;
  accessCode: string;
  hostWhatsApp: string;
  images: string[];
  description: string;
}

export type PaymentMethodType = 'Tarjeta' | 'Nequi' | 'PSE';

export interface PaymentMethod {
  type: PaymentMethodType;
  details: {
    cardName?: string;
    cardNumber?: string;
    cardExpiry?: string;
    cardCvv?: string;
    nequiPhone?: string;
    pseBank?: string;
    pseEmail?: string;
  };
  saveForFuture: boolean;
}

export interface ReservationState {
  point: ChargingPoint | null;
  date: string;
  timeSlot: string;
  startSoc: number; // e.g. 20
  endSoc: number;   // e.g. 80
  estimatedKWh: number;
  totalCost: number;
  paymentMethod: PaymentMethod | null;
  status: 'pending' | 'confirmed' | 'active' | 'completed';
}

export interface Filters {
  maxDistance: number;
  maxPrice: number;
}
