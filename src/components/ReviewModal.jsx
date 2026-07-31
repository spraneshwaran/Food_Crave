import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, CheckCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import StarRating from "./StarRating";
import { useToast } from "@/components/ui/use-toast";

export default function ReviewModal({ order, onClose, onSubmitted }) {
  const [restaurantRating, setRestaurantRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [itemRatings, setItemRatings] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const { toast } = useToast();

  const setItemRating = (itemId, field, value) => {
    setItemRatings((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], [field]: value }
    }));
  };

  const handleSubmit = async () => {
    if (!restaurantRating) {
      toast({ title: "Please rate the restaurant", variant: "destructive" });
      return;
    }
    setSubmitting(true);

    const user = await base44.auth.me();

    const itemRatingsArray = order.items?.map((item) => ({
      menu_item_id: item.menu_item_id,
      name: item.name,
      rating: itemRatings[item.menu_item_id]?.rating || 0,
      comment: itemRatings[item.menu_item_id]?.comment || ""
    })).filter((ir) => ir.rating > 0);

    await base44.entities.Review.create({
      user_email: user.email,
      user_name: user.full_name || user.email,
      restaurant_id: order.restaurant_id,
      restaurant_name: order.restaurant_name,
      order_id: order.id,
      restaurant_rating: restaurantRating,
      review_text: reviewText,
      item_ratings: itemRatingsArray
    });

    // Recalculate restaurant average rating
    const allReviews = await base44.entities.Review.filter({ restaurant_id: order.restaurant_id });
    const avgRating = allReviews.reduce((sum, r) => sum + (r.restaurant_rating || 0), 0) / allReviews.length;
    await base44.entities.Restaurant.update(order.restaurant_id, {
      rating: Math.round(avgRating * 10) / 10
    });

    setDone(true);
    setSubmitting(false);
    setTimeout(() => {
      onSubmitted?.();
      onClose();
    }, 1500);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full sm:max-w-lg bg-card rounded-t-3xl sm:rounded-2xl border border-border shadow-2xl max-h-[90vh] overflow-y-auto"
        >
          {/* Handle bar (mobile) */}
          <div className="flex justify-center pt-3 sm:hidden">
            <div className="w-10 h-1 rounded-full bg-border" />
          </div>

          <div className="p-5">
            {/* Header */}
            <div className="flex items-start justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold">Rate Your Order</h2>
                <p className="text-sm text-muted-foreground">{order.restaurant_name}</p>
              </div>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {done ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center py-8 gap-3 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-lg">Thanks for your review!</h3>
                <p className="text-sm text-muted-foreground">Your feedback helps improve the experience for everyone.</p>
              </motion.div>
            ) : (
              <>
                {/* Restaurant Rating */}
                <div className="mb-5">
                  <p className="text-sm font-semibold mb-2">Overall Experience</p>
                  <StarRating value={restaurantRating} onChange={setRestaurantRating} size="lg" />
                  <div className="mt-1.5 text-xs text-muted-foreground h-4">
                    {restaurantRating === 1 && "Poor"}
                    {restaurantRating === 2 && "Fair"}
                    {restaurantRating === 3 && "Good"}
                    {restaurantRating === 4 && "Very Good"}
                    {restaurantRating === 5 && "Excellent!"}
                  </div>
                </div>

                {/* Review Text */}
                <div className="mb-5">
                  <p className="text-sm font-semibold mb-2">Your Review</p>
                  <textarea
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Tell others about your experience — food quality, delivery time, packaging..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl bg-muted/50 border border-border text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all placeholder:text-muted-foreground"
                  />
                </div>

                {/* Item Ratings */}
                {order.items?.length > 0 && (
                  <div className="mb-5">
                    <p className="text-sm font-semibold mb-3">Rate Individual Items</p>
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.menu_item_id} className="rounded-xl border border-border p-3">
                          <div className="flex items-center gap-3 mb-2">
                            {item.image_url && (
                              <img src={item.image_url} alt={item.name} className="w-10 h-10 rounded-lg object-cover" />
                            )}
                            <span className="text-sm font-medium flex-1 truncate">{item.name}</span>
                            <StarRating
                              value={itemRatings[item.menu_item_id]?.rating || 0}
                              onChange={(v) => setItemRating(item.menu_item_id, "rating", v)}
                              size="sm"
                            />
                          </div>
                          {(itemRatings[item.menu_item_id]?.rating || 0) > 0 && (
                            <input
                              placeholder="Optional comment..."
                              value={itemRatings[item.menu_item_id]?.comment || ""}
                              onChange={(e) => setItemRating(item.menu_item_id, "comment", e.target.value)}
                              className="w-full h-8 px-3 rounded-lg bg-muted/50 border border-border text-xs focus:outline-none focus:ring-1 focus:ring-primary/20"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <Button
                  onClick={handleSubmit}
                  disabled={submitting || !restaurantRating}
                  className="w-full h-11 font-semibold rounded-xl"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                      Submitting...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Send className="w-4 h-4" /> Submit Review
                    </span>
                  )}
                </Button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}