import { useState } from "react";
import { Plus, Minus, Flame, Leaf } from "lucide-react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

export default function MenuItemCard({ item, restaurant, index = 0 }) {
  const [adding, setAdding] = useState(false);
  const { toast } = useToast();
  const fallbackImage = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80";

  const addToCart = async () => {
    setAdding(true);
    const user = await base44.auth.me();
    
    // Check if item already in cart
    const existing = await base44.entities.CartItem.filter({
      user_email: user.email,
      menu_item_id: item.id
    });

    if (existing.length > 0) {
      await base44.entities.CartItem.update(existing[0].id, {
        quantity: (existing[0].quantity || 1) + 1
      });
    } else {
      // Check if cart has items from different restaurant
      const cartItems = await base44.entities.CartItem.filter({ user_email: user.email });
      if (cartItems.length > 0 && cartItems[0].restaurant_id !== restaurant.id) {
        toast({
          title: "Different restaurant",
          description: "Your cart has items from another restaurant. Clear cart first.",
          variant: "destructive"
        });
        setAdding(false);
        return;
      }

      await base44.entities.CartItem.create({
        user_email: user.email,
        menu_item_id: item.id,
        restaurant_id: restaurant.id,
        restaurant_name: restaurant.name,
        name: item.name,
        price: item.price,
        quantity: 1,
        image_url: item.image_url || fallbackImage
      });
    }

    toast({ title: "Added to cart!", description: `${item.name} added successfully` });
    setAdding(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="flex gap-4 p-4 rounded-xl border border-border bg-card hover:shadow-md transition-all group"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          {item.is_vegetarian && (
            <span className="w-4 h-4 border-2 border-green-500 rounded-sm flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-green-500" />
            </span>
          )}
          {item.is_vegan && <Leaf className="w-4 h-4 text-green-500" />}
          {item.spice_level === "Hot" || item.spice_level === "Extra Hot" ? (
            <Flame className="w-4 h-4 text-red-500" />
          ) : null}
        </div>
        <h4 className="font-semibold text-sm truncate">{item.name}</h4>
        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.description}</p>
        <div className="flex items-center gap-3 mt-2">
          <span className="font-bold text-sm">${item.price?.toFixed(2)}</span>
          {item.calories && (
            <span className="text-xs text-muted-foreground">{item.calories} cal</span>
          )}
        </div>
        <Button
          size="sm"
          onClick={addToCart}
          disabled={adding || !item.is_available}
          className="mt-3 h-8 text-xs rounded-lg"
        >
          {adding ? (
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              Adding...
            </span>
          ) : !item.is_available ? "Unavailable" : (
            <span className="flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </span>
          )}
        </Button>
      </div>
      <div className="w-24 h-24 rounded-xl overflow-hidden flex-shrink-0">
        <img
          src={item.image_url || fallbackImage}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
      </div>
    </motion.div>
  );
}