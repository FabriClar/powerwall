import { useState, useEffect, useRef } from 'react';
import { MOCK_CHARGING_POINTS } from './data';
import { ChargingPoint, PaymentMethod, ReservationState, Filters, PaymentMethodType } from './types';
import MapMock from './components/MapMock';
import {
  MapPin,
  BatteryCharging,
  Star,
  Zap,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Clock,
  Smartphone,
  Share2,
  CheckCircle,
  MessageSquare,
  Plus,
  Minus,
  Calendar,
  Activity,
  AlertCircle,
  TrendingUp,
  X,
  FileText,
  Heart,
  Navigation,
  ThumbsUp,
  SlidersHorizontal,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Navigation & Stepper state
  const [step, setStep] = useState<number>(1);
  const [selectedPoint, setSelectedPoint] = useState<ChargingPoint | null>(null);

  // Filters state (Screen 1)
  const [filters, setFilters] = useState<Filters>({
    maxDistance: 6,
    maxPrice: 2000
  });

  // State with data vs. Empty state preview selector
  const [isDataEmptyOverride, setIsDataEmptyOverride] = useState<boolean>(false);

  // Active reservation payload
  const [reservation, setReservation] = useState<ReservationState>({
    point: null,
    date: new Date().toISOString().split('T')[0],
    timeSlot: '',
    startSoc: 20,
    endSoc: 80,
    estimatedKWh: 0,
    totalCost: 0,
    paymentMethod: null,
    status: 'pending'
  });

  // Payment form states
  const [payType, setPayType] = useState<PaymentMethodType>('Tarjeta');
  const [cardHolder, setCardHolder] = useState<string>('');
  const [cardNumber, setCardNumber] = useState<string>('');
  const [cardExpiry, setCardExpiry] = useState<string>('');
  const [cardCvv, setCardCvv] = useState<string>('');
  const [nequiPhone, setNequiPhone] = useState<string>('');
  const [pseBank, setPseBank] = useState<string>('');
  const [pseEmail, setPseEmail] = useState<string>('');
  const [savePayment, setSavePayment] = useState<boolean>(true);

  // Simulator controls
  const [shouldSimulateFail, setShouldSimulateFail] = useState<boolean>(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState<boolean>(false);
  const [paymentFailCount, setPaymentFailCount] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Active charging session live stats (Screen 7)
  const [currentSoc, setCurrentSoc] = useState<number>(20);
  const [chargedKWh, setChargedKWh] = useState<number>(0);
  const [timeElapsedSec, setTimeElapsedSec] = useState<number>(0);
  const [costAccumulated, setCostAccumulated] = useState<number>(0);
  const [isChargingFinished, setIsChargingFinished] = useState<boolean>(false);
  const chargeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Rating & Review state (Screen 8)
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [isReviewSubmitted, setIsReviewSubmitted] = useState<boolean>(false);

  // Filter application
  const filteredPoints = isDataEmptyOverride
    ? []
    : MOCK_CHARGING_POINTS.filter(
        (pt) => pt.distanceKm <= filters.maxDistance && pt.pricePerKWh <= filters.maxPrice
      );

  // Estimate calculations when target SOC changes
  useEffect(() => {
    if (selectedPoint) {
      const batteryCapacity = 75; // Average Tesla battery
      const deltaSoc = Math.max(0, reservation.endSoc - reservation.startSoc);
      const calculatedKWh = parseFloat(((deltaSoc / 100) * batteryCapacity).toFixed(1));
      const calculatedCost = Math.round(calculatedKWh * selectedPoint.pricePerKWh);

      setReservation((prev) => ({
        ...prev,
        estimatedKWh: calculatedKWh,
        totalCost: calculatedCost
      }));
    }
  }, [reservation.startSoc, reservation.endSoc, selectedPoint]);

  // Set default hour slot if none selected when entering screen 3
  useEffect(() => {
    if (selectedPoint && !reservation.timeSlot) {
      setReservation((prev) => ({
        ...prev,
        timeSlot: selectedPoint.availableHours[0] || '10:00 - 12:00'
      }));
    }
  }, [selectedPoint]);

  // Charging simulation tick (Screen 7)
  useEffect(() => {
    if (step === 7) {
      // Initialize charging parameters
      setCurrentSoc(reservation.startSoc);
      setChargedKWh(0);
      setTimeElapsedSec(0);
      setCostAccumulated(0);
      setIsChargingFinished(false);

      const isFastCharger = selectedPoint?.chargerType.includes('Supercharger');
      const speedFactor = isFastCharger ? 1.4 : 0.4; // KWh per second in mock fast speed for beautiful visualization

      chargeIntervalRef.current = setInterval(() => {
        setTimeElapsedSec((prev) => prev + 1);

        setChargedKWh((prevKWh) => {
          const nextKWh = prevKWh + speedFactor;
          const targetKWh = reservation.estimatedKWh;

          if (nextKWh >= targetKWh) {
            // Charging complete automatically!
            if (chargeIntervalRef.current) clearInterval(chargeIntervalRef.current);
            setIsChargingFinished(true);
            setCurrentSoc(reservation.endSoc);
            setCostAccumulated(reservation.totalCost);
            return targetKWh;
          }

          // Calculate current percentage based on kWh added
          const currentProgress = nextKWh / targetKWh;
          const batteryPercentage = Math.min(
            reservation.endSoc,
            Math.round(reservation.startSoc + currentProgress * (reservation.endSoc - reservation.startSoc))
          );
          setCurrentSoc(batteryPercentage);

          const currentCost = Math.round(nextKWh * (selectedPoint?.pricePerKWh || 1200));
          setCostAccumulated(currentCost);

          return parseFloat(nextKWh.toFixed(1));
        });
      }, 1000);
    } else {
      if (chargeIntervalRef.current) {
        clearInterval(chargeIntervalRef.current);
      }
    }

    return () => {
      if (chargeIntervalRef.current) clearInterval(chargeIntervalRef.current);
    };
  }, [step, selectedPoint, reservation.estimatedKWh]);

  // Switch between screens
  const goToStep = (targetStep: number) => {
    setStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Select point and go to Screen 2
  const handleSelectPoint = (point: ChargingPoint) => {
    setSelectedPoint(point);
    setReservation((prev) => ({
      ...prev,
      point: point
    }));
  };

  const handleViewPointDetails = (point: ChargingPoint) => {
    setSelectedPoint(point);
    setReservation((prev) => ({
      ...prev,
      point: point
    }));
    goToStep(2);
  };

  // Execute payment processor
  const handleProcessPayment = () => {
    setIsProcessingPayment(true);
    setErrorMessage('');

    // Simulate Network Request
    setTimeout(() => {
      setIsProcessingPayment(false);
      if (shouldSimulateFail) {
        setPaymentFailCount((prev) => prev + 1);
        setErrorMessage('Transacción rechazada por fondos insuficientes o error de validación bancaria.');
      } else {
        // Success payment state! Update reservation
        const selectedDetails =
          payType === 'Tarjeta'
            ? {
                cardNumber: `•••• •••• •••• ${cardNumber.slice(-4) || '4242'}`,
                cardName: cardHolder || 'Consumidor Final'
              }
            : payType === 'Nequi'
            ? { nequiPhone }
            : { pseBank, pseEmail };

        setReservation((prev) => ({
          ...prev,
          paymentMethod: {
            type: payType,
            details: selectedDetails,
            saveForFuture: savePayment
          },
          status: 'confirmed'
        }));
        goToStep(6);
      }
    }, 1500);
  };

  // Clear data filters
  const resetFilters = () => {
    setFilters({ maxDistance: 6, maxPrice: 2000 });
    setIsDataEmptyOverride(false);
  };

  // PSE Banks mock list
  const COLOMBIAN_BANKS = [
    'Bancolombia',
    'Banco de Bogotá',
    'Davivienda',
    'BBVA Colombia',
    'Banco de Occidente',
    'Banco Popular',
    'Nequi / Daviplata PSE',
    'Scotiabank Colpatria'
  ];

  return (
    <div className="min-h-screen bg-white flex flex-col antialiased">
      {/* Dynamic Stepper Bar for testing context */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-100 px-4 py-3 md:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold tracking-widest text-lg text-neutral-900 flex items-center gap-1">
              TESLA <span className="text-[#e82127] font-sans font-light">| POWERWALL</span>
            </span>
          </div>

          {/* Minimal visual step tracker */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-gray-400 font-medium">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => {
              const names = [
                'Mapa',
                'Detalle',
                'Horario',
                'Pago',
                'Confirmación',
                'Aprobado',
                'En Carga',
                'Recibo'
              ];
              const isCurrent = step === num;
              const isPassed = step > num;
              return (
                <div key={num} className="flex items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded transition-all duration-300 ${
                      isCurrent
                        ? 'bg-[#171a20] text-white font-semibold'
                        : isPassed
                        ? 'text-gray-800 font-semibold'
                        : 'text-gray-300'
                    }`}
                  >
                    {names[num - 1]}
                  </span>
                  {num < 8 && <span className="text-gray-200">/</span>}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-gray-500 font-mono hidden sm:inline bg-gray-50 border border-gray-100 px-2 py-0.5 rounded">
              Paso {step} de 8
            </span>
            <button
              onClick={() => {
                // Reset state entirely
                setStep(1);
                setSelectedPoint(null);
                setCardHolder('');
                setCardNumber('');
                setCardCvv('');
                setNequiPhone('');
                setComment('');
                setIsReviewSubmitted(false);
                setShouldSimulateFail(false);
              }}
              className="p-1 px-2.5 bg-[#f4f4f4] hover:bg-[#e2e2e2] text-xs font-semibold text-[#171a20] transition-colors rounded uppercase tracking-wider scale-95"
            >
              Reiniciar Flujo
            </button>
          </div>
        </div>

        {/* Mobile thin Progress bar */}
        <div className="w-full bg-gray-100 h-1 mt-3 rounded-full overflow-hidden block md:hidden">
          <div
            className="bg-[#e82127] h-full transition-all duration-300"
            style={{ width: `${(step / 8) * 100}%` }}
          />
        </div>
      </header>

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col justify-stretch">
        <AnimatePresence mode="wait">
          {/* =======================================================================
              SCREEN 1 - EXPLORAR MAPA
              ======================================================================= */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 md:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Sidebar filter controls */}
              <div className="lg:col-span-4 space-y-6 flex flex-col justify-between">
                <div>
                  <div className="space-y-1">
                    <h1 className="font-display font-bold tracking-tight text-neutral-900 text-3xl">
                      Carga Residencial y Comercial
                    </h1>
                    <p className="text-gray-500 text-sm">
                      Encuentra wall connectors y superchargers listados por anfitriones residenciales y aliados comerciales.
                    </p>
                  </div>

                  {/* Empty state toggles for testing */}
                  <div className="bg-amber-50/50 border border-amber-100 rounded-lg p-3.5 mt-5 space-y-2">
                    <div className="flex items-start gap-2.5">
                      <SlidersHorizontal size={16} className="text-amber-600 mt-0.5 shrink-0" />
                      <div>
                        <h4 className="text-xs font-semibold text-amber-900">Configuración de Visualización</h4>
                        <p className="text-[11px] text-amber-700">Probador de anfitrión: cambia el dataset para evaluar estados de la app.</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 mt-2 pt-1 border-t border-amber-200/40">
                      <button
                        onClick={() => setIsDataEmptyOverride(false)}
                        className={`text-[10px] font-bold px-3 py-1 rounded transition-all flex-1 text-center ${
                          !isDataEmptyOverride
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'bg-white hover:bg-neutral-50 text-neutral-700 border border-amber-200'
                        }`}
                      >
                        Dataset con Datos (4)
                      </button>
                      <button
                        onClick={() => {
                          setIsDataEmptyOverride(true);
                          setSelectedPoint(null);
                        }}
                        className={`text-[10px] font-bold px-3 py-1 rounded transition-all flex-1 text-center ${
                          isDataEmptyOverride
                            ? 'bg-amber-600 text-white shadow-sm'
                            : 'bg-white hover:bg-neutral-50 text-neutral-700 border border-amber-200'
                        }`}
                      >
                        Simular Estado Vacío
                      </button>
                    </div>
                  </div>

                  {/* Sliders de Filtro */}
                  <div className="space-y-4 pt-5 mt-4 border-t border-gray-100">
                    <h3 className="font-semibold text-xs text-[#171a20] uppercase tracking-wider">Filtros Activos</h3>

                    {/* Slider Distancia */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium">Distancia máxima</span>
                        <span className="font-bold text-gray-800 font-mono">{filters.maxDistance} km</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        step="0.5"
                        value={filters.maxDistance}
                        onChange={(e) => setFilters((prev) => ({ ...prev, maxDistance: parseFloat(e.target.value) }))}
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#171a20]"
                      />
                    </div>

                    {/* Slider Precio */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-gray-500 font-medium">Precio máximo / kWh</span>
                        <span className="font-bold text-gray-800 font-mono">${filters.maxPrice} COP</span>
                      </div>
                      <input
                        type="range"
                        min="1000"
                        max="2000"
                        step="50"
                        value={filters.maxPrice}
                        onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: parseInt(e.target.value) }))}
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#171a20]"
                      />
                    </div>
                  </div>
                </div>

                {/* Sidebar charging list under status */}
                <div className="pt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#171a20] uppercase tracking-wider">
                      Resultados ({filteredPoints.length})
                    </span>
                    {(filters.maxDistance !== 6 || filters.maxPrice !== 2000 || isDataEmptyOverride) && (
                      <button
                        onClick={resetFilters}
                        className="text-xs text-[#e82127] font-semibold hover:underline"
                      >
                        Restablecer filtros
                      </button>
                    )}
                  </div>

                  {/* Empty state conditional */}
                  {filteredPoints.length === 0 ? (
                    <div className="bg-neutral-50 rounded-lg p-6 text-center border border-dashed border-gray-200 space-y-3">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
                        <MapPin size={20} className="text-gray-400" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-display font-bold text-[#171a20] text-sm">No hay puntos cercanos</h4>
                        <p className="text-xs text-gray-500">
                          Intenta ampliar tu radio de distancia o aumentar el rango de tarifas.
                        </p>
                      </div>
                      <button
                        onClick={resetFilters}
                        className="text-xs font-bold uppercase tracking-wider bg-[#171a20] text-white px-4 py-2 rounded shadow hover:bg-black w-full"
                      >
                        Restablecer Filtros
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[220px] lg:max-h-[280px] overflow-y-auto pr-1">
                      {filteredPoints.map((pt) => {
                        const isSelected = selectedPoint?.id === pt.id;
                        return (
                          <div
                            key={pt.id}
                            onClick={() => handleSelectPoint(pt)}
                            className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                              isSelected
                                ? 'border-[#171a20] bg-gray-50/50 shadow-sm'
                                : 'border-gray-100 hover:border-gray-300'
                            }`}
                          >
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="font-semibold text-xs text-[#171a20] truncate">{pt.name}</h4>
                              <span className="text-[10px] font-mono text-gray-500 shrink-0 font-semibold">{pt.distanceKm} km</span>
                            </div>
                            <div className="flex items-center justify-between mt-2">
                              <span className="text-[11px] font-mono font-bold text-gray-800">
                                ${pt.pricePerKWh.toLocaleString('es-CO')} <span className="text-gray-400 font-normal">/kWh</span>
                              </span>
                              <div className="flex items-center gap-1">
                                <Star fill="#ef4444" stroke="none" size={11} />
                                <span className="text-[10px] text-gray-700 font-bold">{pt.rating}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Central Map Workspace */}
              <div className="lg:col-span-8 flex flex-col justify-between">
                <div className="space-y-3 mb-3">
                  <div className="flex justify-between items-center bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                    <p className="text-[11px] text-gray-600 font-medium flex items-center gap-1.5">
                      <Info size={14} className="text-gray-400 shrink-0" />
                      Haz clic en cualquier cargador o pin en el mapa interactivo para ver detalles e iniciar tu happy-path.
                    </p>
                  </div>
                </div>

                {/* Simulated Interactive Map */}
                <MapMock
                  points={filteredPoints}
                  selectedPoint={selectedPoint}
                  onSelectPoint={handleSelectPoint}
                  onViewDetails={handleViewPointDetails}
                />
              </div>
            </motion.div>
          )}

          {/* =======================================================================
              SCREEN 2 - DETALLE DEL PUNTO
              ======================================================================= */}
          {step === 2 && selectedPoint && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 space-y-8"
            >
              {/* Back navigation */}
              <button
                onClick={() => goToStep(1)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-black uppercase tracking-wider cursor-pointer"
              >
                <ChevronLeft size={16} /> Volver al Explorador
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Images grid left side */}
                <div className="md:col-span-7 space-y-4">
                  <div className="h-64 md:h-80 w-full rounded-xl overflow-hidden bg-gray-100 relative shadow">
                    <img
                      src={selectedPoint.images[0]}
                      alt={selectedPoint.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="h-28 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={selectedPoint.images[1]}
                        alt={selectedPoint.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {/* Visual indicators of Tesla supercharger design */}
                    <div className="bg-[#171a20] rounded-lg p-4 flex flex-col justify-center text-white space-y-1">
                      <span className="text-[10px] font-mono tracking-widest text-[#e82127] font-semibold uppercase">Hardware</span>
                      <p className="font-display font-medium text-xs leading-tight">
                        Powerwall Certificado por Tesla
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-[11px] text-gray-400">
                        <TrendingUp size={12} className="text-emerald-400" /> Carga compensada con solar
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl space-y-2 border border-gray-100">
                    <h3 className="font-bold text-[#171a20] text-sm">Descripción del Punto de Carga</h3>
                    <p className="text-xs text-gray-600 leading-relaxed">{selectedPoint.description}</p>
                  </div>
                </div>

                {/* Details side right side */}
                <div className="md:col-span-5 space-y-6">
                  <div>
                    <span className="text-[10px] font-bold text-[#e82127] tracking-widest uppercase">Estación de carga</span>
                    <h2 className="font-display font-bold text-gray-900 text-2xl tracking-tight leading-tight mt-0.5">
                      {selectedPoint.name}
                    </h2>
                    <p className="text-gray-500 text-xs mt-1.5 flex items-start gap-1">
                      <MapPin size={14} className="text-gray-400 shrink-0 mt-0.5" />
                      {selectedPoint.address}, {selectedPoint.city}
                    </p>
                  </div>

                  {/* Rating block */}
                  <div className="flex items-center justify-between border-y border-gray-100 py-3">
                    <div className="flex items-center gap-1.5">
                      <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded flex items-center gap-1">
                        <Star fill="#d97706" stroke="none" size={12} /> {selectedPoint.rating}
                      </span>
                      <span className="text-gray-400 text-xs">({selectedPoint.reviewsCount} reseñas de usuarios)</span>
                    </div>
                  </div>

                  {/* Pricing and parameters card */}
                  <div className="bg-gray-50 rounded-xl p-4 space-y-3 border border-gray-100">
                    <div className="flex justify-between items-center border-b border-gray-200/50 pb-2">
                      <span className="text-xs text-gray-500 font-medium">TARIFA DE CARGA</span>
                      <span className="font-mono font-bold text-[#171a20] text-base">
                        ${selectedPoint.pricePerKWh.toLocaleString('es-CO')} <span className="text-xs font-light text-gray-500">/kWh</span>
                      </span>
                    </div>

                    <div className="flex justify-between items-center border-b border-gray-200/50 pb-2">
                      <span className="text-xs text-gray-500 font-medium">TIPO DE CARGADOR</span>
                      <span className="text-xs font-semibold text-gray-800 text-right max-w-[180px] truncate">
                        {selectedPoint.chargerType}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Horas disponibles hoy</span>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {selectedPoint.availableHours.map((hr, idx) => (
                          <span
                            key={idx}
                            className="bg-white text-gray-700 border border-gray-200 rounded px-2 py-0.5 text-[10px] font-mono font-medium"
                          >
                            {hr}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Host Section */}
                  <div className="p-4 bg-white border border-gray-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-[#171a20] rounded-full text-white font-bold flex items-center justify-center uppercase shadow-sm">
                        {selectedPoint.hostName[0]}
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">{selectedPoint.hostName}</h4>
                        <p className="text-[10px] text-gray-500">Tiempo de resp. {selectedPoint.hostResponseTime}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-neutral-100 px-2 py-0.5 rounded text-[10px] font-semibold text-neutral-800">
                      <Heart size={10} className="text-[#e82127]" fill="#e82127" /> Host Certificado
                    </div>
                  </div>

                  {/* CTA RESERVATION BUTTON - Tesla classic Supercharger Red */}
                  <button
                    id="cta-reserve"
                    onClick={() => goToStep(3)}
                    className="w-full bg-[#e82127] hover:bg-[#c61a1f] text-white py-3.5 px-6 font-display font-bold uppercase tracking-widest text-xs transition-colors rounded shadow-sm hover:shadow cursor-pointer flex items-center justify-center gap-2"
                  >
                    <BatteryCharging size={16} />
                    Comenzar Reserva
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* =======================================================================
              SCREEN 3 - SELECCIONAR HORARIO Y CARGA
              ======================================================================= */}
          {step === 3 && selectedPoint && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 space-y-8"
            >
              {/* Back navigation */}
              <button
                onClick={() => goToStep(2)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-black uppercase tracking-wider cursor-pointer"
              >
                <ChevronLeft size={16} /> Volver a Detalles
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                {/* Configuration controls */}
                <div className="md:col-span-7 space-y-6">
                  <div>
                    <span className="text-[10px] font-bold text-[#e82127] tracking-widest uppercase">Planificador</span>
                    <h2 className="font-display font-bold text-gray-900 text-2xl tracking-tight leading-tight mt-0.5">
                      Configura tu carga y horario
                    </h2>
                    <p className="text-gray-500 text-xs mt-1">
                      Elige el momento exacto y cuánta energía necesita tu vehículo para optimizar costos de anfitrión.
                    </p>
                  </div>

                  {/* Date and Time selectors */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                        <Calendar size={14} className="text-gray-400" /> Fecha del Servicio
                      </label>
                      <input
                        type="date"
                        min={new Date().toISOString().split('T')[0]}
                        value={reservation.date}
                        onChange={(e) => setReservation((prev) => ({ ...prev, date: e.target.value }))}
                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs font-mono font-medium text-gray-800 focus:outline-none focus:border-[#171a20]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                        <Clock size={14} className="text-gray-400" /> Hora de Inicio Disponibles
                      </label>
                      <select
                        value={reservation.timeSlot}
                        onChange={(e) => setReservation((prev) => ({ ...prev, timeSlot: e.target.value }))}
                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs font-mono font-medium text-gray-800 focus:outline-none focus:border-[#171a20]"
                      >
                        {selectedPoint.availableHours.map((slot, index) => (
                          <option key={index} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Interactive SoC battery range slider */}
                  <div className="bg-neutral-50 rounded-xl p-5 border border-gray-200/60 space-y-6">
                    <div className="flex justify-between items-center">
                      <h4 className="font-bold text-[#171a20] text-xs uppercase tracking-wider flex items-center gap-1.5">
                        <BatteryCharging className="text-[#e82127]" size={16} /> Porcentaje de Carga Deseado
                      </h4>
                      <span className="text-[10px] text-gray-400 bg-white border border-gray-100 px-2.5 py-0.5 rounded font-bold uppercase">
                        Batería EV estándar: 75kWh
                      </span>
                    </div>

                    {/* Dual visual representation of battery */}
                    <div className="relative pt-2">
                      <div className="h-6 w-full bg-gray-200 rounded-lg overflow-hidden flex relative shadow-inner border border-gray-300">
                        {/* Selected charging zone */}
                        <div
                          className="h-full bg-emerald-500/20 border-r-2 border-dashed border-emerald-600 transition-all duration-150 absolute"
                          style={{
                            left: `${reservation.startSoc}%`,
                            width: `${Math.max(0, reservation.endSoc - reservation.startSoc)}%`
                          }}
                        />
                        {/* Start indicator line */}
                        <div
                          className="h-full bg-[#171a20] absolute w-1"
                          style={{ left: `${reservation.startSoc}%` }}
                        />

                        {/* Text marker inside battery */}
                        <div className="absolute inset-0 flex items-center justify-between px-3 text-[10px] font-bold text-gray-800 pointer-events-none">
                          <span>Inicial: {reservation.startSoc}%</span>
                          <span className="text-emerald-700">Meta: {reservation.endSoc}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Left control (Batería de inicio) */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Carga al llegar:</span>
                          <span className="font-bold font-mono text-gray-800">{reservation.startSoc}%</span>
                        </div>
                        <input
                          type="range"
                          min="5"
                          max={reservation.endSoc - 10}
                          value={reservation.startSoc}
                          onChange={(e) =>
                            setReservation((prev) => ({ ...prev, startSoc: parseInt(e.target.value) }))
                          }
                          className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#171a20]"
                        />
                      </div>

                      {/* Right control (Batería final) */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Carga objetivo:</span>
                          <span className="font-bold font-mono text-emerald-600">{reservation.endSoc}%</span>
                        </div>
                        <input
                          type="range"
                          min={reservation.startSoc + 10}
                          max="100"
                          value={reservation.endSoc}
                          onChange={(e) =>
                            setReservation((prev) => ({ ...prev, endSoc: parseInt(e.target.value) }))
                          }
                          className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Estimate calculations card right side */}
                <div className="md:col-span-5 space-y-6">
                  <div className="bg-[#171a20] text-white rounded-xl p-5 space-y-5 shadow-lg relative overflow-hidden">
                    {/* Glow effect */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none" />

                    <h3 className="font-display font-bold uppercase tracking-widest text-[#e82127] text-[10px]">
                      Cálculos Estimados del Viaje
                    </h3>

                    <div className="space-y-4">
                      <div className="flex justify-between items-center border-b border-white/10 pb-3">
                        <span className="text-xs text-gray-400">Energía requerida</span>
                        <span className="font-mono font-bold text-gray-100 text-sm">
                          {reservation.estimatedKWh} kWh
                        </span>
                      </div>

                      <div className="flex justify-between items-center border-b border-white/10 pb-3">
                        <span className="text-xs text-gray-400">Velocidad del cargador</span>
                        <span className="text-xs text-semibold text-emerald-400">
                          {selectedPoint.chargerType.includes('Supercharger') ? 'Ultrarrápido V3' : 'Media AC'}
                        </span>
                      </div>

                      <div className="flex justify-between items-center border-b border-white/10 pb-3">
                        <span className="text-xs text-gray-400">Tiempo de carga aproximado</span>
                        <span className="font-bold text-gray-100 text-sm font-mono flex items-center gap-1">
                          <Clock size={13} className="text-gray-400" />
                          {selectedPoint.chargerType.includes('Supercharger')
                            ? `${Math.round((reservation.estimatedKWh / 250) * 60)} min`
                            : `${Math.floor((reservation.estimatedKWh / 22) * 60 / 60)}h ${Math.round(((reservation.estimatedKWh / 22) * 60) % 60)}min`}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <span className="text-xs text-gray-400 uppercase tracking-wider">Costo total estimado</span>
                        <div className="text-right">
                          <span className="font-mono font-bold text-[#e82127] text-lg">
                            ${reservation.totalCost.toLocaleString('es-CO')} COP
                          </span>
                          <span className="block text-[9px] text-gray-400">Tarifa fija garantizada</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Proceed button */}
                  <button
                    id="cta-go-payment"
                    onClick={() => goToStep(4)}
                    className="w-full bg-[#171a20] hover:bg-black text-white py-3.5 px-6 font-display font-medium uppercase tracking-widest text-xs transition-colors rounded shadow-sm cursor-pointer flex items-center justify-center gap-2"
                  >
                    Proceder al Método de Pago
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* =======================================================================
              SCREEN 4 - SELECCIONAR METODO DE PAGO
              ======================================================================= */}
          {step === 4 && selectedPoint && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 w-full max-w-xl mx-auto px-4 py-8 space-y-6"
            >
              {/* Back navigation */}
              <button
                onClick={() => goToStep(3)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-black uppercase tracking-wider cursor-pointer"
              >
                <ChevronLeft size={16} /> Atrás
              </button>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-[#e82127] tracking-widest uppercase">Pago Seguro</span>
                <h2 className="font-display font-bold text-gray-900 text-2xl tracking-tight">
                  Selecciona tu Método de Pago
                </h2>
                <p className="text-gray-500 text-xs">
                  Guest checkout — continúa sin registrarte. Los datos bancarios se tokenizan localmente.
                </p>
              </div>

              {/* Bank selector options tabs */}
              <div className="grid grid-cols-3 gap-2 border-b border-gray-200 pb-3 mt-4">
                {(['Tarjeta', 'Nequi', 'PSE'] as PaymentMethodType[]).map((type) => {
                  const isSelected = payType === type;
                  return (
                    <button
                      key={type}
                      onClick={() => setPayType(type)}
                      className={`py-2 px-3 text-xs font-bold transition-all rounded cursor-pointer text-center uppercase tracking-wider border ${
                        isSelected
                          ? 'bg-[#171a20] text-white border-black shadow'
                          : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>

              {/* Dynamic input fields depending on selection */}
              <div className="bg-gray-50 rounded-xl p-5 border border-gray-200/60 pb-6 space-y-4">
                {payType === 'Tarjeta' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Detalles de Tarjeta</span>
                      <CreditCard size={18} className="text-gray-400" />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-gray-500">Nombre en Tarjeta</label>
                      <input
                        type="text"
                        placeholder="Ej. Juan Pérez"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-black font-semibold text-gray-800"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-gray-500">Número de Tarjeta</label>
                      <input
                        type="text"
                        maxLength={16}
                        placeholder="4111 2222 3333 4444"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-black font-semibold text-gray-800"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-gray-500">Vence (MM/AA)</label>
                        <input
                          type="text"
                          maxLength={5}
                          placeholder="12/28"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs font-mono text-center focus:outline-none focus:border-black font-semibold text-gray-800"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-gray-500">CVC</label>
                        <input
                          type="password"
                          maxLength={3}
                          placeholder="***"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs font-mono text-center focus:outline-none focus:border-black font-semibold text-gray-800"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {payType === 'Nequi' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Cuenta Nequi Celular</span>
                      <Smartphone size={18} className="text-gray-400" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-gray-500">Número celular asociado</label>
                      <div className="flex gap-2">
                        <span className="bg-gray-200 border border-gray-300 text-gray-700 text-xs px-3 py-2 rounded select-none font-bold">
                          +57
                        </span>
                        <input
                          type="tel"
                          maxLength={10}
                          placeholder="312 456 7890"
                          value={nequiPhone}
                          onChange={(e) => setNequiPhone(e.target.value.replace(/\D/g, ''))}
                          className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs font-mono focus:outline-none focus:border-[#171a20] font-semibold text-gray-800"
                        />
                      </div>
                      <p className="text-[10px] text-gray-400">
                        Te enviaremos una notificación push directa a tu app Nequi para aprobar el débito inmediatamente.
                      </p>
                    </div>
                  </div>
                )}

                {payType === 'PSE' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Transferencia PSE</span>
                      <Activity size={18} className="text-gray-400" />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-gray-500">Selecciona tu Entidad Financiera</label>
                      <select
                        value={pseBank}
                        onChange={(e) => setPseBank(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs font-medium text-gray-800 focus:outline-none focus:border-black"
                      >
                        <option value="">-- Elige Banco --</option>
                        {COLOMBIAN_BANKS.map((b, idx) => (
                          <option key={idx} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-gray-500">Correo registrado en PSE</label>
                      <input
                        type="email"
                        placeholder="ejemplo@correo.com"
                        value={pseEmail}
                        onChange={(e) => setPseEmail(e.target.value)}
                        className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-xs focus:outline-none focus:border-black font-semibold text-gray-800"
                      />
                    </div>
                  </div>
                )}

                {/* Save details checkbox */}
                <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                  <input
                    type="checkbox"
                    id="savePaymentCheckbox"
                    checked={savePayment}
                    onChange={(e) => setSavePayment(e.target.checked)}
                    className="w-4 h-4 text-[#e82127] border-gray-300 rounded focus:ring-[#e82127] accent-[#171a20]"
                  />
                  <label htmlFor="savePaymentCheckbox" className="text-xs text-gray-600 font-medium select-none">
                    Guardar método seleccionado para futuras recargas Powerwall
                  </label>
                </div>
              </div>

              {/* Developer testing simulation options for happy path approval & error */}
              <div className="bg-amber-50 rounded-lg p-3.5 border border-amber-200 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-amber-900">Configuración del Happy Path de Pago</h4>
                    <p className="text-[10px] text-amber-700">Prueba el flujo de error y el flujo de éxito con este toggle.</p>
                  </div>
                  <input
                    type="checkbox"
                    id="failSimToggle"
                    checked={shouldSimulateFail}
                    onChange={(e) => setShouldSimulateFail(e.target.checked)}
                    className="w-4 h-4 bg-amber-200 text-amber-900 border-amber-400 focus:ring-amber-500 accent-amber-600 shrink-0"
                  />
                </div>
                <label htmlFor="failSimToggle" className="text-[10px] text-amber-800 font-semibold cursor-pointer flex items-center gap-1">
                  <AlertCircle size={12} className="text-amber-600 shrink-0" />
                  {shouldSimulateFail
                    ? 'Simulador activo: Se generará un ERROR DE CARGO BANCO en el siguiente paso.'
                    : 'Simulador desactivado: El pago se procesará y aprobará con ÉXITO.'}
                </label>
              </div>

              {/* Navigation button */}
              <button
                id="cta-continue-summary"
                disabled={
                  (payType === 'Tarjeta' && (!cardNumber || !cardHolder)) ||
                  (payType === 'Nequi' && !nequiPhone) ||
                  (payType === 'PSE' && (!pseBank || !pseEmail))
                }
                onClick={() => goToStep(5)}
                className={`w-full py-3.5 px-6 font-display font-medium uppercase tracking-widest text-xs transition-all rounded shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                  (payType === 'Tarjeta' && (!cardNumber || !cardHolder)) ||
                  (payType === 'Nequi' && !nequiPhone) ||
                  (payType === 'PSE' && (!pseBank || !pseEmail))
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-[#171a20] hover:bg-black text-white'
                }`}
              >
                Continuar al Resumen
                <ChevronRight size={16} />
              </button>
            </motion.div>
          )}

          {/* =======================================================================
              SCREEN 5 - CONFIRMAR Y PAGAR (RESUMEN COMPLETÍSIMO)
              ======================================================================= */}
          {step === 5 && selectedPoint && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 w-full max-w-xl mx-auto px-4 py-8 space-y-6"
            >
              {/* Back navigation */}
              <button
                onClick={() => goToStep(4)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-black uppercase tracking-wider cursor-pointer"
              >
                <ChevronLeft size={16} /> Volver a Pago
              </button>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-[#e82127] tracking-widest uppercase">Paso Final</span>
                <h2 className="font-display font-bold text-gray-900 text-2xl tracking-tight">
                  Verifica tu pedido de carga
                </h2>
                <p className="text-gray-500 text-xs">
                  Resumen de tarifas transparente, sin cargos ocultos de intermediación.
                </p>
              </div>

              {/* Detailed Summary Cards grouped elegantly */}
              <div className="space-y-4">
                {/* Station card */}
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 flex gap-4 items-center">
                  <div className="w-12 h-12 rounded bg-gray-200 overflow-hidden shrink-0">
                    <img
                      src={selectedPoint.images[0]}
                      alt="Station"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wide">{selectedPoint.name}</h3>
                    <p className="text-[10px] text-gray-500">{selectedPoint.address}</p>
                    <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">{selectedPoint.chargerType}</p>
                  </div>
                </div>

                {/* Date slot load capacity */}
                <div className="bg-white border border-gray-100 rounded-xl p-4 space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500 font-medium">Fecha y Bloque Horario</span>
                    <span className="font-bold text-gray-800 font-mono">
                      {reservation.date} / {reservation.timeSlot}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500 font-medium">Capacidad de carga prevista</span>
                    <span className="font-bold text-emerald-600 font-mono">
                      {reservation.startSoc}% → {reservation.endSoc}% ({reservation.estimatedKWh} kWh)
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs border-t border-gray-100 pt-2.5">
                    <span className="text-gray-500 font-medium">Forma de pago seleccionada</span>
                    <span className="font-semibold text-gray-800 uppercase tracking-wider text-[11px] flex items-center gap-1">
                      <CreditCard size={13} className="text-gray-400" />
                      {payType} {payType === 'Tarjeta' ? `(•••• ${cardNumber.slice(-4) || '4242'})` : ''}
                    </span>
                  </div>
                </div>

                {/* Sub-charges transparent layout */}
                <div className="bg-neutral-50 rounded-xl p-4 space-y-2 border border-gray-200/50">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Carga estimada ({reservation.estimatedKWh} kWh x ${selectedPoint.pricePerKWh}/kWh)</span>
                    <span className="font-mono font-medium">${reservation.totalCost.toLocaleString('es-CO')} COP</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Servicio de Red Tesla Powerwall</span>
                    <span className="font-mono text-emerald-600 font-semibold">$0 COP (Gratis)</span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>IVA Equivalente (19% Incluido)</span>
                    <span className="font-mono font-medium">${Math.round(reservation.totalCost * 0.19).toLocaleString('es-CO')} COP</span>
                  </div>

                  <div className="flex justify-between text-sm text-[#171a20] font-bold border-t border-gray-200 pt-2">
                    <span>TOTAL FACTURADO</span>
                    <span className="font-mono pb-0.5 border-b border-gray-900 border-double">
                      ${reservation.totalCost.toLocaleString('es-CO')} COP
                    </span>
                  </div>
                </div>
              </div>

              {/* Error messages feedback logic */}
              {errorMessage && (
                <div className="bg-red-50 border border-red-200 text-red-900 rounded-lg p-3.5 flex items-start gap-2.5">
                  <AlertCircle className="text-red-600 shrink-0 mt-0.5 animate-bounce" size={16} />
                  <div>
                    <h5 className="text-xs font-bold uppercase tracking-wide">Transacción Rechazada</h5>
                    <p className="text-[11px] text-red-700 leading-normal mt-0.5">{errorMessage}</p>
                    <button
                      onClick={() => {
                        setShouldSimulateFail(false);
                        setErrorMessage('');
                      }}
                      className="text-[10px] text-red-900 underline font-bold mt-1 block"
                    >
                      Desactivar simulación de fallo de pago y reintentar
                    </button>
                  </div>
                </div>
              )}

              {/* CTA button with loading states */}
              <button
                id="cta-confirm-pay"
                disabled={isProcessingPayment}
                onClick={handleProcessPayment}
                className={`w-full py-4 px-6 font-display font-medium uppercase tracking-widest text-xs transition-all rounded shadow cursor-pointer flex items-center justify-center gap-2 ${
                  isProcessingPayment ? 'bg-gray-700 text-gray-300 cursor-wait' : 'bg-[#e82127] hover:bg-[#c61a1f] text-white'
                }`}
              >
                {isProcessingPayment ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Procesando pago seguro...
                  </>
                ) : (
                  <>
                    Confirmar y Pagar ${reservation.totalCost.toLocaleString('es-CO')} COP
                  </>
                )}
              </button>
            </motion.div>
          )}

          {/* =======================================================================
              SCREEN 6 - RESERVA CONFIRMADA (ACCESO & WA FALLBACK)
              ======================================================================= */}
          {step === 6 && selectedPoint && (
            <motion.div
              key="step-6"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 w-full max-w-md mx-auto px-4 py-12 text-center space-y-6"
            >
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle size={36} />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-emerald-600 tracking-widest uppercase">Pago Exitoso</span>
                <h1 className="font-display font-bold text-gray-900 text-3xl tracking-tight leading-tight">
                  ¡Reserva Confirmada!
                </h1>
                <p className="text-gray-500 text-xs max-w-sm mx-auto">
                  Tu cajón de carga Powerwall en {selectedPoint.name} te espera. El anfitrión ha sido notificado a través de SMS y App Push.
                </p>
              </div>

              {/* Prominent Access Code Card */}
              <div className="bg-[#171a20] text-white rounded-xl p-6 space-y-4 shadow-lg border border-gray-800">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-[#e82127] font-bold tracking-widest uppercase">CÓDIGO DE PIN DE ACCESO</span>
                  <div className="text-3xl font-mono tracking-widest font-bold text-gray-100">{selectedPoint.accessCode}</div>
                  <p className="text-[10px] text-gray-400">Digita este código en la caja del terminal anfitrión para liberar el Wall Connector.</p>
                </div>

                <div className="border-t border-white/10 pt-4 space-y-2 text-left text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Vehículo Registrado</span>
                    <span className="font-semibold text-gray-100">Carga Libre Certificada</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Horario Asignado</span>
                    <span className="font-semibold font-mono text-emerald-400">{reservation.date} • {reservation.timeSlot}</span>
                  </div>
                </div>
              </div>

              {/* Host Support and Fallbacks */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-4 space-y-3.5 text-left">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-[#171a20]">
                    {selectedPoint.hostName[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between">
                      <h4 className="text-xs font-bold text-gray-900">{selectedPoint.hostName}</h4>
                      <span className="text-[9px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-bold uppercase">Online</span>
                    </div>
                    <p className="text-[10px] text-gray-500">¿Tienes dudas con el acceso o el portón? Escríbele directamente.</p>
                  </div>
                </div>

                {/* WhatsApp Direct fall-back button as requested */}
                <a
                  href={`https://wa.me/${selectedPoint.hostWhatsApp.replace('+', '')}?text=Hola%20${encodeURIComponent(selectedPoint.hostName)},%20acabo%20de%20reservar%20tu%20punto%20Powerwall%20en%20los%20Rosales.%20Voy%20en%20camino.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white py-2.5 px-4 font-semibold text-xs rounded transition-all flex items-center justify-center gap-2"
                >
                  <MessageSquare size={14} className="fill-current" />
                  Chat directo por WhatsApp Fallback
                </a>
              </div>

              {/* NEXT STEP CTA */}
              <button
                id="cta-start-charging"
                onClick={() => goToStep(7)}
                className="w-full bg-[#171a20] hover:bg-black text-white py-3.5 px-6 font-display font-medium uppercase tracking-widest text-xs transition-colors rounded shadow-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Zap size={15} />
                Llegué y la manguera está conectada
              </button>
            </motion.div>
          )}

          {/* =======================================================================
              SCREEN 7 - SESIÓN ACTIVA (LIVE CHARGING COUNTER)
              ======================================================================= */}
          {step === 7 && selectedPoint && (
            <motion.div
              key="step-7"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 w-full max-w-md mx-auto px-4 py-8 space-y-6 text-center"
            >
              <div className="space-y-1">
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider inline-flex items-center gap-1">
                  <Activity size={12} className="animate-pulse" /> Sesión de Carga en Vivo
                </span>
                <h2 className="font-display font-bold text-gray-900 text-2xl tracking-tight mt-1.5">
                  Alimentando tu EV
                </h2>
                <p className="text-gray-500 text-xs">
                  Tu coche se está cargando utilizando la red inteligente del anfitrión. Valores simulados en tiempo real.
                </p>
              </div>

              {/* Large Battery and current level Visual widget */}
              <div className="bg-gray-50 rounded-2xl p-6 border border-gray-200/60 shadow space-y-6 relative overflow-hidden">
                <div className="absolute top-3 right-3 text-[10px] font-mono text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1 bg-white border border-gray-100 px-2 py-0.5 rounded shadow-sm">
                  <ChargeSignalIcon /> {selectedPoint.chargerType.includes('Supercharger') ? '250 kW Super' : '22 kW AC'}
                </div>

                <div className="relative flex justify-center items-center py-6">
                  {/* Glowing aura under battery */}
                  <div className="absolute w-44 h-44 bg-emerald-400/20 rounded-full blur-3xl" />

                  {/* Elegant big percentage display */}
                  <div className="relative flex flex-col items-center">
                    <span className="text-6xl font-mono font-bold text-[#171a20] relative">
                      {currentSoc}
                      <span className="text-2xl text-emerald-500 font-sans font-medium absolute top-1 -right-7">%</span>
                    </span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-semibold mt-1">
                      Nivel de Batería
                    </span>
                  </div>
                </div>

                {/* Simulated ticking stats grid */}
                <div className="grid grid-cols-3 gap-2.5 pt-4 border-t border-gray-200/70">
                  <div className="space-y-0.5 text-center">
                    <span className="text-[9px] text-gray-400 uppercase font-semibold">ENERGÍA</span>
                    <p className="font-mono font-bold text-neutral-800 text-sm md:text-base">
                      {chargedKWh} <span className="text-[10px] text-gray-500 font-sans font-normal">kWh</span>
                    </p>
                  </div>

                  <div className="space-y-0.5 text-center border-x border-gray-200/70">
                    <span className="text-[9px] text-gray-400 uppercase font-semibold">TIEMPO ELAP.</span>
                    <p className="font-mono font-bold text-neutral-800 text-sm md:text-base">
                      {Math.floor(timeElapsedSec / 60)}m {timeElapsedSec % 60}s
                    </p>
                  </div>

                  <div className="space-y-0.5 text-center">
                    <span className="text-[9px] text-gray-400 uppercase font-semibold">COSTO</span>
                    <p className="font-mono font-bold text-neutral-800 text-sm md:text-base">
                      ${costAccumulated.toLocaleString('es-CO')}
                    </p>
                  </div>
                </div>

                {/* Progress bar to target SoC */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>Lanzamiento: {reservation.startSoc}%</span>
                    <span>Meta establecida: {reservation.endSoc}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{
                        width: `${
                          ((currentSoc - reservation.startSoc) / Math.max(1, reservation.endSoc - reservation.startSoc)) * 100
                        }%`
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Guidance alerts */}
              <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-xl text-left text-[11px] flex items-start gap-2">
                <Info size={14} className="text-emerald-500 shrink-0 mt-0.5" />
                <p>
                  El simulador de carga en vivo ha acelerado el flujo para fines de demo. Espera a que termine la carga o dale clic al botón para pararlo manualmente.
                </p>
              </div>

              {/* Stop charge command trigger */}
              <button
                id="cta-stop-charge"
                onClick={() => {
                  if (chargeIntervalRef.current) clearInterval(chargeIntervalRef.current);
                  setIsChargingFinished(true);
                  // Force state values to target estimates for a clean receipt experience
                  setChargedKWh(reservation.estimatedKWh);
                  setCostAccumulated(reservation.totalCost);
                  goToStep(8);
                }}
                className="w-full bg-[#171a20] hover:bg-black text-white py-3.5 px-6 font-display font-medium uppercase tracking-widest text-xs transition-colors rounded shadow-sm cursor-pointer flex items-center justify-center gap-1.5"
              >
                <X size={15} />
                Finalizar Carga y Recibir Recibo
              </button>
            </motion.div>
          )}

          {/* =======================================================================
              SCREEN 8 - RECIBO + CALIFICACIÓN (INVOICE & RATING WIDGET)
              ======================================================================= */}
          {step === 8 && selectedPoint && (
            <motion.div
              key="step-8"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex-1 w-full max-w-md mx-auto px-4 py-8 space-y-6"
            >
              <div className="text-center space-y-1">
                <span className="text-[10px] font-bold text-emerald-600 tracking-widest uppercase">Servicio Finalizado</span>
                <h2 className="font-display font-bold text-gray-900 text-2xl tracking-tight">
                  Recibo Digital Oficial
                </h2>
                <p className="text-gray-500 text-xs">
                  Tu factura se enviará asimismo a tu celular y correo. Gracias por cargar en Powerwall Network.
                </p>
              </div>

              {/* Real PDF invoice-style render */}
              <div className="bg-white border-2 border-gray-100 rounded-2xl shadow-lg overflow-hidden">
                {/* Header pattern banner */}
                <div className="bg-gray-50 px-5 py-4 border-b border-gray-100 flex justify-between items-center">
                  <div className="flex items-center gap-1">
                    <FileText size={16} className="text-gray-400" />
                    <span className="text-xs font-bold text-gray-800 font-mono">Invoice #PW-983192</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-mono font-bold leading-none">{reservation.date}</span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Detailed receipt breakdown */}
                  <div className="text-xs space-y-2.5 pb-4 border-b border-gray-100">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Punto de Carga</span>
                      <span className="font-bold text-gray-800">{selectedPoint.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Dirección de entrega</span>
                      <span className="text-gray-600 font-medium">{selectedPoint.address}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Energía suministrada</span>
                      <span className="font-bold text-gray-800 font-mono">{reservation.estimatedKWh} kWh</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Costo total pagado</span>
                      <span className="font-extrabold text-emerald-600 font-mono">${reservation.totalCost.toLocaleString('es-CO')} COP</span>
                    </div>
                  </div>

                  {/* Rating widget block as required (1-5 stars + optional comment) */}
                  {!isReviewSubmitted ? (
                    <div className="space-y-4 pt-1 text-center">
                      <h4 className="text-xs font-semibold text-gray-800 uppercase tracking-wider">
                        Califica tu experiencia con el host {selectedPoint.hostName}
                      </h4>

                      {/* Stars system */}
                      <div className="flex justify-center gap-2">
                        {[1, 2, 3, 4, 5].map((starIdx) => {
                          const isLit = rating >= starIdx;
                          return (
                            <button
                              key={starIdx}
                              onClick={() => setRating(starIdx)}
                              className="focus:outline-none transition-transform hover:scale-110 cursor-pointer"
                            >
                              <Star
                                size={28}
                                fill={isLit ? '#e82127' : 'none'}
                                stroke={isLit ? '#e82127' : '#d1d1d6'}
                                strokeWidth={isLit ? 1.5 : 2}
                              />
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-1.5 text-left">
                        <label className="text-[10px] text-gray-400 font-bold uppercase">Añade un comentario opcional</label>
                        <textarea
                          placeholder="Cuéntale a otros cargadores si fue fácil acceder, si el puerto de carga funcionó bien o cualquier detalle..."
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          rows={2}
                          className="w-full bg-white border border-gray-300 rounded p-2 text-xs focus:outline-none focus:border-black font-medium text-gray-700"
                        />
                      </div>

                      <button
                        onClick={() => setIsReviewSubmitted(true)}
                        className="w-full bg-[#171a20] hover:bg-black text-white py-2 px-4 rounded text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Enviar Calificación
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl space-y-2 text-center animate-pulse">
                      <ThumbsUp size={24} className="mx-auto text-emerald-600" />
                      <h4 className="text-xs font-semibold">¡Muchísimas gracias por calificar!</h4>
                      <p className="text-[11px] text-emerald-700 leading-normal">
                        Tu reseña ayudará a miles de cargadores en la red Powerwall de Colombia a encontrar espacios seguros y de alta confianza.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* End of flow and reset back to main map */}
              <button
                 id="cta-back-map"
                 onClick={() => {
                   // Clean up
                   setStep(1);
                   setSelectedPoint(null);
                   setCardHolder('');
                   setCardNumber('');
                   setCardCvv('');
                   setNequiPhone('');
                   setComment('');
                   setIsReviewSubmitted(false);
                   setShouldSimulateFail(false);
                 }}
                className="w-full bg-[#171a20] hover:bg-black text-white py-3.5 px-6 font-display font-medium uppercase tracking-widest text-xs transition-colors rounded shadow cursor-pointer flex items-center justify-center gap-2"
              >
                Volver a la Red principal (Paso 1)
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Tesla minimal footer */}
      <footer className="bg-[#171a20] text-gray-400 text-center py-5 border-t border-gray-800 text-[10px] space-y-1">
        <p className="font-mono tracking-wider text-[9px] uppercase">Tesla Powerwall Red LatAm • Bogotá DC, Colombia</p>
        <p className="opacity-60">© {new Date().getFullYear()} Tesla. Todos los derechos reservados. Red de carga distribuida.</p>
      </footer>
    </div>
  );
}

// Sub components helpers or icons
function ChargeSignalIcon() {
  return (
    <svg className="w-3 h-3 text-emerald-500 mr-1 animate-pulse fill-current" viewBox="0 0 24 24">
      <path d="M12 2L2 13h10v9l10-11H12V2z" />
    </svg>
  );
}
