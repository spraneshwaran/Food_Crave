import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import OrderStatusBadge from "../../components/OrderStatusBadge";
import { useToast } from "@/components/ui/use-toast";

const statuses = ["Placed", "Confirmed", "Preparing", "Out for Delivery", "Delivered", "Cancelled"];

export default function OrderManager() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(null);
  const { toast } = useToast();

  const load = async () => {
    let data;
    if (statusFilter) {
      data = await base44.entities.Order.filter({ status: statusFilter }, "-created_date", 50);
    } else {
      data = await base44.entities.Order.list("-created_date", 50);
    }
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [statusFilter]);

  const updateStatus = async (orderId, newStatus) => {
    await base44.entities.Order.update(orderId, { status: newStatus });
    toast({ title: `Order updated to ${newStatus}` });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Orders ({orders.length})</h2>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        <button
          onClick={() => setStatusFilter(null)}
          className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
            !statusFilter ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
          }`}
        >
          All
        </button>
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              statusFilter === s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <p className="text-center text-muted-foreground py-8">No orders found</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order, i) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className="rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-xs text-muted-foreground">#{order.id?.slice(-8)}</p>
                  <h4 className="font-medium text-sm">{order.restaurant_name}</h4>
                  <p className="text-xs text-muted-foreground">{order.user_email}</p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <div className="flex items-center gap-2 mb-3 text-xs text-muted-foreground">
                <span>{order.items?.length} items</span>
                <span>•</span>
                <span className="font-semibold text-foreground">${order.total?.toFixed(2)}</span>
                <span>•</span>
                <span>{new Date(order.created_date).toLocaleString()}</span>
              </div>
              {order.status !== "Delivered" && order.status !== "Cancelled" && (
                <div className="flex flex-wrap gap-2">
                  {statuses
                    .filter((s) => s !== order.status)
                    .map((s) => (
                      <button
                        key={s}
                        onClick={() => updateStatus(order.id, s)}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-muted text-muted-foreground hover:bg-muted/80 transition-all"
                      >
                        → {s}
                      </button>
                    ))}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}