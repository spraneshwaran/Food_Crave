import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, CreditCard, Clock, CheckCircle } from "lucide-react";
import OrderStatusBadge from "../components/OrderStatusBadge";
import DriverTracker from "../components/DriverTracker";

const statusSteps = ["Placed", "Confirmed", "Preparing", "Out for Delivery", "Delivered"];

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const orders = await base44.entities.Order.filter({ id });
      setOrder(orders[0] || null);
      setLoading(false);
    };
    load();

    const unsub = base44.entities.Order.subscribe((event) => {
      if (event.id === id && event.type === "update") {
        setOrder(event.data);
      }
    });
    return unsub;
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
        <div className="h-8 w-1/2 rounded skeleton-shimmer mb-6" />
        <div className="h-40 rounded-xl skeleton-shimmer mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-16 text-center">
        <h2 className="text-xl font-bold">Order not found</h2>
        <Link to="/orders" className="text-primary text-sm mt-2 inline-block">← Back to Orders</Link>
      </div>
    );
  }

  const currentStepIndex = statusSteps.indexOf(order.status);
  const isCancelled = order.status === "Cancelled";
  const fallbackImage = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&q=80";

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
      <Link to="/orders" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{order.restaurant_name}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Order #{order.id?.slice(-8)} • {new Date(order.created_date).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Live Driver Tracking — shown when Out for Delivery */}
      {order.status === "Out for Delivery" && (
        <DriverTracker order={order} />
      )}

      {/* Order Tracking Steps */}
      {!isCancelled && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-border bg-card p-5 mb-6"
        >
          <h3 className="font-semibold mb-4">Order Tracking</h3>
          <div className="relative">
            {statusSteps.map((step, i) => {
              const isCompleted = i <= currentStepIndex;
              const isCurrent = i === currentStepIndex;
              return (
                <div key={step} className="flex items-start gap-3 mb-4 last:mb-0">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                      isCompleted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    } ${isCurrent ? "ring-4 ring-primary/20" : ""}` }>
                      {isCompleted ? <CheckCircle className="w-4 h-4" /> : <span className="text-xs font-bold">{i + 1}</span>}
                    </div>
                    {i < statusSteps.length - 1 && (
                      <div className={`w-0.5 h-6 ${i < currentStepIndex ? "bg-primary" : "bg-muted"}`} />
                    )}
                  </div>
                  <div className="pt-1">
                    <p className={`text-sm font-medium ${isCompleted ? "text-foreground" : "text-muted-foreground"}`}>
                      {step}
                    </p>
                    {isCurrent && (
                      <p className="text-xs text-primary mt-0.5">Current status</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {order.estimated_delivery && (
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-border text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              Estimated delivery: {order.estimated_delivery}
            </div>
          )}
        </motion.div>
      )}

      {/* Items */}
      <div className="rounded-xl border border-border bg-card p-4 mb-4">
        <h3 className="font-semibold mb-3">Items Ordered</h3>
        <div className="space-y-3">
          {order.items?.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <img src={item.image_url || fallbackImage} alt={item.name} className="w-12 h-12 rounded-lg object-cover" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
              </div>
              <span className="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="rounded-xl border border-border bg-card p-4 mb-4">
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>${order.subtotal?.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Delivery Fee</span><span>{order.delivery_fee === 0 ? "Free" : `$${order.delivery_fee?.toFixed(2)}`}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Tax</span><span>${order.tax?.toFixed(2)}</span></div>
          <div className="flex justify-between font-bold text-base pt-2 border-t border-border"><span>Total</span><span className="text-primary">${order.total?.toFixed(2)}</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        {order.delivery_address && (
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-sm font-medium mb-1">
              <MapPin className="w-4 h-4 text-primary" /> Delivery Address
            </div>
            <p className="text-sm text-muted-foreground">{order.delivery_address}</p>
          </div>
        )}
        {order.payment_method && (
          <div className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-sm font-medium mb-1">
              <CreditCard className="w-4 h-4 text-primary" /> Payment
            </div>
            <p className="text-sm text-muted-foreground">{order.payment_method}</p>
          </div>
        )}
      </div>
    </div>
  );
}