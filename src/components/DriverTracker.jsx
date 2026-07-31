import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Navigation, Clock, Bike, Phone } from "lucide-react";
import DeliveryMap from "./DeliveryMap";

// Simulate a route between two lat/lng points over N steps
function interpolate(start, end, t) {
  return [
    start[0] + (end[0] - start[0]) * t,
    start[1] + (end[1] - start[1]) * t,
  ];
}

// Generate a stable pseudo-random offset from an order ID
function seedOffset(str, idx) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) | 0;
  const offsets = [
    [0.018, 0.022], [0.025, -0.015], [-0.012, 0.030],
    [0.030, 0.010], [-0.020, -0.025], [0.015, 0.035],
  ];
  return offsets[Math.abs(hash + idx) % offsets.length];
}

const DRIVER_NAMES = ["Alex M.", "Jordan K.", "Sam R.", "Riley T.", "Casey L."];
const DRIVER_PHONES = ["(555) 0101", "(555) 0202", "(555) 0303", "(555) 0404", "(555) 0505"];

export default function DriverTracker({ order }) {
  const [progress, setProgress] = useState(0); // 0 to 1
  const [eta, setEta] = useState(null);
  const intervalRef = useRef(null);

  // Base map center — NYC area (demo). Offset by order ID for variety.
  const BASE = [40.7128, -74.006];
  const off1 = seedOffset(order.id, 0);
  const off2 = seedOffset(order.id, 1);

  const restaurantPos = [BASE[0] + off1[0], BASE[1] + off1[1]];
  const destinationPos = [BASE[0] + off2[0], BASE[1] + off2[1]];

  // Driver name/phone derived from order
  const driverIdx = Math.abs(order.id.charCodeAt(0) + order.id.charCodeAt(1)) % DRIVER_NAMES.length;
  const driverName = DRIVER_NAMES[driverIdx];
  const driverPhone = DRIVER_PHONES[driverIdx];

  // Restore or start simulation
  useEffect(() => {
    const storageKey = `driver_progress_${order.id}`;
    const stored = parseFloat(localStorage.getItem(storageKey) || "0");
    setProgress(stored < 1 ? stored : 0.98);

    const TOTAL_SECONDS = 120; // simulate 2 min delivery
    const TICK_MS = 1500;
    const increment = TICK_MS / (TOTAL_SECONDS * 1000);

    intervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + increment + Math.random() * 0.004, 0.98);
        localStorage.setItem(storageKey, next.toString());
        const remaining = Math.round(((1 - next) * TOTAL_SECONDS) / 60);
        setEta(remaining <= 0 ? "Arriving now" : `${remaining} min away`);
        return next;
      });
    }, TICK_MS);

    return () => clearInterval(intervalRef.current);
  }, [order.id]);

  const driverPos = interpolate(restaurantPos, destinationPos, progress);

  const progressPct = Math.round(progress * 100);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card overflow-hidden mb-6"
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <Navigation className="w-4 h-4 text-primary animate-pulse" />
            </div>
            <div>
              <p className="text-sm font-semibold">Live Tracking</p>
              <p className="text-xs text-muted-foreground">Driver is on the way</p>
            </div>
          </div>
          {eta && (
            <div className="flex items-center gap-1.5 bg-primary/10 text-primary rounded-full px-3 py-1">
              <Clock className="w-3.5 h-3.5" />
              <span className="text-xs font-semibold">{eta}</span>
            </div>
          )}
        </div>
      </div>

      {/* Map */}
      <div className="p-3">
        <DeliveryMap
          driverPos={driverPos}
          restaurantPos={restaurantPos}
          destinationPos={destinationPos}
        />
      </div>

      {/* Progress bar */}
      <div className="px-4 pb-2">
        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
          <span>🍽️ Restaurant</span>
          <span>🏠 Your door</span>
        </div>
        <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1.5 text-center">
          {progressPct < 30 ? "Picking up your order" : progressPct < 70 ? "On the way to you" : "Almost there!"}
        </p>
      </div>

      {/* Driver info */}
      <div className="mx-4 mb-4 mt-2 flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border">
        <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
          <Bike className="w-5 h-5 text-primary-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold">{driverName}</p>
          <p className="text-xs text-muted-foreground">Your delivery driver</p>
        </div>
        <a
          href={`tel:${driverPhone}`}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          <Phone className="w-3.5 h-3.5" /> Call
        </a>
      </div>
    </motion.div>
  );
}