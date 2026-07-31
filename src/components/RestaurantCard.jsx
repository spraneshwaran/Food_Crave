import { Link } from "react-router-dom";
import { Star, Clock, MapPin } from "lucide-react";
import { motion } from "framer-motion";

export default function RestaurantCard({ restaurant, index = 0 }) {
  const fallbackImage = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&q=80";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/restaurant/${restaurant.id}`} className="group block">
        <div className="rounded-2xl overflow-hidden border border-border bg-card hover:shadow-lg hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1">
          <div className="relative h-44 overflow-hidden">
            <img
              src={restaurant.image_url || fallbackImage}
              alt={restaurant.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            {!restaurant.is_open && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="text-white font-semibold text-sm px-4 py-1.5 rounded-full bg-black/40 backdrop-blur-sm">
                  Currently Closed
                </span>
              </div>
            )}
            <div className="absolute top-3 left-3">
              <span className="px-2.5 py-1 rounded-full bg-card/90 backdrop-blur-sm text-xs font-semibold">
                {restaurant.cuisine}
              </span>
            </div>
            <div className="absolute top-3 right-3">
              <span className="px-2.5 py-1 rounded-full bg-card/90 backdrop-blur-sm text-xs font-medium">
                {restaurant.price_range}
              </span>
            </div>
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-base group-hover:text-primary transition-colors truncate">
              {restaurant.name}
            </h3>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
              {restaurant.description || "Delicious food, delivered fast"}
            </p>
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold">{restaurant.rating?.toFixed(1) || "4.0"}</span>
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-3.5 h-3.5" />
                <span className="text-xs">{restaurant.delivery_time || "20-30 min"}</span>
              </div>
              {restaurant.total_orders > 0 && (
                <span className="text-xs text-muted-foreground">
                  {restaurant.total_orders}+ orders
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}