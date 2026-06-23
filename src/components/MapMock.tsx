import { useState } from 'react';
import { ChargingPoint } from '../types';
import { MapPin, Star, Shield, BatteryCharging, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MapMockProps {
  points: ChargingPoint[];
  selectedPoint: ChargingPoint | null;
  onSelectPoint: (point: ChargingPoint) => void;
  onViewDetails: (point: ChargingPoint) => void;
}

export default function MapMock({
  points,
  selectedPoint,
  onSelectPoint,
  onViewDetails,
}: MapMockProps) {
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);

  return (
    <div className="relative w-full h-[480px] md:h-[600px] bg-[#f8f9fa] border border-gray-200 rounded-xl overflow-hidden shadow-inner select-none">
      {/* Dynamic Background SVG Map representing streets & zones of Bogota North */}
      <svg
        className="absolute inset-0 w-full h-full object-cover"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#e9ecef" strokeWidth="0.5" />
          </pattern>
        </defs>
        {/* Grid pattern */}
        <rect width="100" height="100" fill="url(#grid)" />

        {/* Parks & green zones */}
        <rect x="15" y="10" width="18" height="25" rx="2" fill="#e8f5e9" opacity="0.8" />
        <rect x="45" y="40" width="22" height="15" rx="3" fill="#e8f5e9" opacity="0.8" />
        <rect x="30" y="75" width="25" height="12" rx="2" fill="#e8f5e9" opacity="0.8" />

        {/* Water body / Canal */}
        <path d="M -5,55 Q 30,58 50,65 T 105,75" fill="none" stroke="#e3f2fd" strokeWidth="4" />

        {/* Roads & Highways */}
        {/* Carrera 7 */}
        <line x1="10" y1="0" x2="10" y2="100" stroke="#dee2e6" strokeWidth="1.5" />
        {/* Autopista Norte */}
        <line x1="85" y1="0" x2="85" y2="100" stroke="#dee2e6" strokeWidth="2.5" />
        {/* Av Pepe Sierra (Calle 116) */}
        <line x1="0" y1="25" x2="100" y2="25" stroke="#dee2e6" strokeWidth="1.8" />
        {/* Calle 93 */}
        <line x1="0" y1="52" x2="100" y2="52" stroke="#dee2e6" strokeWidth="1.8" />
        {/* Calle 82 */}
        <line x1="0" y1="72" x2="100" y2="72" stroke="#dee2e6" strokeWidth="1.5" />

        {/* Minor local streets */}
        <line x1="30" y1="0" x2="30" y2="100" stroke="#f1f3f5" strokeWidth="1" strokeDasharray="2,2" />
        <line x1="60" y1="0" x2="60" y2="100" stroke="#f1f3f5" strokeWidth="1" strokeDasharray="2,2" />
        <line x1="0" y1="12" x2="100" y2="12" stroke="#f1f3f5" strokeWidth="1" strokeDasharray="2,2" />
        <line x1="0" y1="38" x2="100" y2="38" stroke="#f1f3f5" strokeWidth="1" strokeDasharray="2,2" />
        <line x1="0" y1="85" x2="100" y2="85" stroke="#f1f3f5" strokeWidth="1" strokeDasharray="2,2" />
      </svg>

      {/* Map Key / Information Box */}
      <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-4 py-3 rounded-lg border border-gray-100 shadow-lg text-xs space-y-2 max-w-[200px] z-10 transition-all duration-300">
        <p className="font-semibold text-[#171a20] uppercase tracking-wider text-[10px]">Indicadores de Carga</p>
        <div className="flex items-center space-y-1.5 flex-col align-start">
          <div className="flex items-center gap-2 w-full">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>
            <span className="text-gray-600 font-medium text-[11px]">Disponible</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 block"></span>
            <span className="text-gray-600 font-medium text-[11px]">Bajo Uso</span>
          </div>
          <div className="flex items-center gap-2 w-full">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 block"></span>
            <span className="text-gray-600 font-medium text-[11px]">Ocupado</span>
          </div>
        </div>
      </div>

      {/* Map Pins */}
      {points.map((point) => {
        const isSelected = selectedPoint?.id === point.id;
        const isOcupado = point.availabilityStatus === 'ocupado';
        const isBajoUso = point.availabilityStatus === 'bajo_uso';

        // Pin color logic
        let markerColor = 'bg-emerald-500';
        let markerRingColor = 'rgba(16, 185, 129, 0.4)';
        let markerBorderColor = 'border-emerald-600';
        
        if (isOcupado) {
          markerColor = 'bg-red-500';
          markerRingColor = 'rgba(239, 68, 68, 0.4)';
          markerBorderColor = 'border-red-600';
        } else if (isBajoUso) {
          markerColor = 'bg-amber-500';
          markerRingColor = 'rgba(245, 158, 11, 0.4)';
          markerBorderColor = 'border-amber-600';
        }

        return (
          <div
            key={point.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-300"
            style={{ top: `${point.lat}%`, left: `${point.lng}%` }}
          >
            {/* Pulsing ring animation for selected or available pins */}
            {!isOcupado && (
              <div
                className="absolute inset-0 rounded-full animate-ping opacity-75"
                style={{
                  backgroundColor: markerRingColor,
                  animationDuration: isSelected ? '1.5s' : '3s',
                }}
              />
            )}

            {/* Main Pin button */}
            <button
              onClick={() => onSelectPoint(point)}
              onMouseEnter={() => setHoveredPointId(point.id)}
              onMouseLeave={() => setHoveredPointId(null)}
              className={`relative z-20 flex flex-col items-center justify-center cursor-pointer outline-none focus:outline-none`}
            >
              <div
                className={`flex items-center justify-center p-2 rounded-full shadow-md text-white transition-all transform duration-300 ${markerColor} ${markerBorderColor} border-2 ${
                  isSelected ? 'scale-125 ring-4 ring-white/90 shadow-xl' : 'hover:scale-110'
                }`}
              >
                <Zap size={isSelected ? 16 : 13} className="fill-current" />
              </div>

              {/* Price Tag Bubble above pin */}
              <div
                className={`absolute bottom-full transform translate-y-[-4px] whitespace-nowrap px-1.5 py-0.5 rounded text-[10px] font-bold shadow transition-all duration-300 ${
                  isSelected
                    ? 'bg-[#171a20] text-white scale-110 !z-30'
                    : 'bg-white text-gray-800 border border-gray-200'
                }`}
              >
                ${point.pricePerKWh.toLocaleString('es-CO')}
              </div>
            </button>
          </div>
        );
      })}

      {/* Floating Panel for Selected Point Details */}
      <AnimatePresence>
        {selectedPoint && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-30"
          >
            {/* Quick image background header */}
            <div className="relative h-28 bg-gray-900">
              <img
                src={selectedPoint.images[0]}
                alt={selectedPoint.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute top-2 right-2 bg-[#171a20]/80 backdrop-blur-md px-2.5 py-0.5 rounded text-[10px] font-medium text-white tracking-wide uppercase">
                {selectedPoint.distanceKm} km cerca
              </div>
              <div className="absolute bottom-2 left-3 text-white">
                <span className="bg-emerald-600/90 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">
                  {selectedPoint.availabilityStatus === 'ocupado'
                    ? 'Ocupado'
                    : selectedPoint.availabilityStatus === 'bajo_uso'
                    ? 'Bajo Uso'
                    : 'Disponible'}
                </span>
              </div>
            </div>

            {/* Quick details */}
            <div className="p-4 space-y-3">
              <div>
                <h3 className="font-display font-bold text-gray-900 text-sm md:text-base leading-tight">
                  {selectedPoint.name}
                </h3>
                <p className="text-gray-500 text-xs mt-0.5">{selectedPoint.address}</p>
              </div>

              <div className="flex items-center justify-between text-xs border-y border-gray-100 py-2">
                <div className="space-y-0.5">
                  <span className="text-gray-400 block text-[10px]">PRECIO</span>
                  <span className="font-bold text-gray-900">${selectedPoint.pricePerKWh} COP <span className="text-gray-500 font-normal">/kWh</span></span>
                </div>
                <div className="space-y-0.5 text-right">
                  <span className="text-gray-400 block text-[10px]">CONECTOR</span>
                  <span className="font-medium text-gray-800 text-[11px] truncate max-w-[150px] block">
                    {selectedPoint.chargerType.split('(')[0]}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Star fill="#ef4444" stroke="none" size={14} />
                  <span className="font-bold text-gray-900 text-xs">{selectedPoint.rating.toFixed(1)}</span>
                  <span className="text-gray-400 text-[10px]">({selectedPoint.reviewsCount} reviews)</span>
                </div>

                <button
                  id={`cta-details-${selectedPoint.id}`}
                  onClick={() => onViewDetails(selectedPoint)}
                  className="bg-[#171a20] hover:bg-black text-white px-4 py-2 text-xs font-semibold rounded flex items-center gap-1.5 transition-colors cursor-pointer group uppercase tracking-wider"
                >
                  Ver Detalles
                  <ChevronRight size={14} className="transform group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
