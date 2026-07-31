import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ClipboardList, Star } from "lucide-react";
import OrderStatusBadge from "../components/OrderStatusBadge";
import EmptyState from "../components/EmptyState";
import { Button } from "@/components/ui/button";
import ReviewModal from "../components/ReviewModal";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewOrder, setReviewOrder] = useState(null);
  const [reviewedOrderIds, setReviewedOrderIds] = useState(new Set());

  useEffect(() => {
    const load = async () => {
      const user = await base44.auth.me();
      const results = await base44.entities.Order.filter(
        { user_email: user.email },
        "-created_date",
        50
      );
      setOrders(results);

      // Check which delivered orders already have reviews
      const reviews = await base44.entities.Review.filter({ user_email: user.email });
      setReviewedOrderIds(new Set(reviews.map((r) => r.order_id)));
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
        <h1 className="text-2xl font-bold mb-6">Your Orders</h1>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
        <h1 className="text-2xl font-bold mb-6">Your Orders</h1>
        <EmptyState
          icon={ClipboardList}
          title="No orders yet"
          description="Your order history will appear here"
          action={<Link to="/explore"><Button>Order Now</Button></Link>}
        />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
      <h1 className="text-2xl font-bold mb-6">Your Orders</h1>
      <div className="space-y-3">
        {orders.map((order, i) => (
          <motion.div
            key={order.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <div className="rounded-xl border border-border bg-card hover:shadow-md transition-all overflow-hidden">
              <Link to={`/order/${order.id}`} className="block p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-sm">{order.restaurant_name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {order.items?.length} item{order.items?.length !== 1 && "s"} • ${order.total?.toFixed(2)}
                    </p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  {order.items?.slice(0, 3).map((item, idx) => (
                    <img
                      key={idx}
                      src={item.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&q=80"}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                  ))}
                  {order.items?.length > 3 && (
                    <span className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-xs font-medium">
                      +{order.items.length - 3}
                    </span>
                  )}
                  <span className="ml-auto text-xs text-muted-foreground">
                    {new Date(order.created_date).toLocaleDateString()}
                  </span>
                </div>
              </Link>
              {order.status === "Delivered" && (
                <div className="px-4 pb-3">
                  {reviewedOrderIds.has(order.id) ? (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      Review submitted
                    </div>
                  ) : (
                    <button
                      onClick={() => setReviewOrder(order)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
                    >
                      <Star className="w-3.5 h-3.5" /> Write a Review
                    </button>
                  )}
                </div>
              )}
            </div>
            </motion.div>
            ))}
            </div>

            {reviewOrder && (
            <ReviewModal
            order={reviewOrder}
            onClose={() => setReviewOrder(null)}
            onSubmitted={() => {
            setReviewedOrderIds((prev) => new Set([...prev, reviewOrder.id]));
            setReviewOrder(null);
            }}
            />
            )}
    </div>
  );
}