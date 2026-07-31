import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Star, Clock, MapPin, ArrowLeft, ShoppingCart, MessageSquare } from "lucide-react";
import MenuItemCard from "../components/MenuItemCard";
import FilterChips from "../components/FilterChips";
import CartBadge from "../components/CartBadge";
import StarRating from "../components/StarRating";

const categories = ["Appetizers", "Main Course", "Desserts", "Beverages", "Sides", "Breakfast", "Lunch Specials", "Dinner Specials"];

export default function RestaurantDetail() {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(null);
  const [vegOnly, setVegOnly] = useState(false);

  useEffect(() => {
    const load = async () => {
      const [restos, items, revs] = await Promise.all([
        base44.entities.Restaurant.filter({ id }),
        base44.entities.MenuItem.filter({ restaurant_id: id }, "category", 100),
        base44.entities.Review.filter({ restaurant_id: id }, "-created_date", 20)
      ]);
      setRestaurant(restos[0] || null);
      setMenuItems(items);
      setReviews(revs);
      setLoading(false);
    };
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-4">
        <div className="h-56 rounded-2xl skeleton-shimmer mb-6" />
        <div className="h-8 w-1/2 rounded skeleton-shimmer mb-4" />
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="max-w-4xl mx-auto px-4 md:px-6 py-16 text-center">
        <h2 className="text-xl font-bold">Restaurant not found</h2>
        <Link to="/explore" className="text-primary text-sm mt-2 inline-block">← Back to Explore</Link>
      </div>
    );
  }

  const fallbackImage = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&q=80";
  const filteredItems = menuItems.filter((item) => {
    if (category && item.category !== category) return false;
    if (vegOnly && !item.is_vegetarian) return false;
    return true;
  });

  const availableCategories = [...new Set(menuItems.map((i) => i.category).filter(Boolean))];

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-4">
      {/* Back + Cart */}
      <div className="flex items-center justify-between mb-4">
        <Link to="/explore" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <Link to="/cart" className="relative flex items-center gap-2 text-sm font-medium hover:text-primary transition-colors">
          <ShoppingCart className="w-4 h-4" />
          Cart <CartBadge />
        </Link>
      </div>

      {/* Hero */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="relative h-48 md:h-64 rounded-2xl overflow-hidden mb-6"
      >
        <img
          src={restaurant.image_url || fallbackImage}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h1 className="text-2xl md:text-3xl font-bold">{restaurant.name}</h1>
          <p className="text-sm opacity-80 mt-1">{restaurant.description}</p>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="font-semibold text-sm">{restaurant.rating?.toFixed(1)}</span>
            </div>
            <div className="flex items-center gap-1 opacity-80">
              <Clock className="w-4 h-4" />
              <span className="text-sm">{restaurant.delivery_time}</span>
            </div>
            <span className="text-sm opacity-80">{restaurant.price_range}</span>
            <span className="text-sm opacity-80">{restaurant.cuisine}</span>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <div className="space-y-3 mb-6">
        <FilterChips options={availableCategories} selected={category} onSelect={setCategory} label="Category" />
        <div className="flex items-center gap-2">
          <button
            onClick={() => setVegOnly(!vegOnly)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 ${
              vegOnly ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-muted text-muted-foreground"
            }`}
          >
            <span className="w-3 h-3 border-2 border-green-500 rounded-sm flex items-center justify-center">
              {vegOnly && <span className="w-1.5 h-1.5 rounded-full bg-green-500" />}
            </span>
            Veg Only
          </button>
        </div>
      </div>

      {/* Menu */}
      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <p className="text-center text-muted-foreground py-8">No items found in this category</p>
        ) : (
          filteredItems.map((item, i) => (
            <MenuItemCard key={item.id} item={item} restaurant={restaurant} index={i} />
          ))
        )}
      </div>

      {/* Reviews Section */}
      {reviews.length > 0 && (
        <div className="mt-8 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-bold">Reviews</h2>
            <span className="text-sm text-muted-foreground">({reviews.length})</span>
          </div>
          <div className="space-y-3">
            {reviews.map((review) => (
              <div key={review.id} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="text-sm font-semibold">{review.user_name || review.user_email}</p>
                    <p className="text-xs text-muted-foreground">{new Date(review.created_date).toLocaleDateString()}</p>
                  </div>
                  <StarRating value={review.restaurant_rating} readonly size="sm" />
                </div>
                {review.review_text && (
                  <p className="text-sm text-muted-foreground">{review.review_text}</p>
                )}
                {review.item_ratings?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border flex flex-wrap gap-2">
                    {review.item_ratings.map((ir, i) => (
                      <div key={i} className="flex items-center gap-1.5 bg-muted rounded-lg px-2.5 py-1">
                        <span className="text-xs font-medium">{ir.name}</span>
                        <StarRating value={ir.rating} readonly size="sm" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}