import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";

import { base44 } from "@/api/base44Client";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";

const DELIVERY_FEE = 4.99;
const TAX_RATE = 0.05;
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80";

export default function Cart() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [cartItems, setCartItems] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.price || 0) * (item.quantity || 1),
    0
  );
  const deliveryFee = cartItems.length > 0 ? DELIVERY_FEE : 0;
  const tax = subtotal * TAX_RATE;
  const total = subtotal + deliveryFee + tax;
  const restaurantName = cartItems[0]?.restaurant_name;

  const loadCart = async () => {
    try {
      const currentUser = await base44.auth.me();
      const items = await base44.entities.CartItem.filter({
        user_email: currentUser.email,
      });

      setUser(currentUser);
      setCartItems(items);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();

    const unsubscribe = base44.entities.CartItem.subscribe(() => {
      loadCart();
    });

    return unsubscribe;
  }, []);

  const updateQuantity = async (item, delta) => {
    const nextQuantity = (item.quantity || 1) + delta;

    if (nextQuantity <= 0) {
      await base44.entities.CartItem.delete(item.id);
      return;
    }

    await base44.entities.CartItem.update(item.id, {
      quantity: nextQuantity,
    });
  };

  const removeItem = async (itemId) => {
    await base44.entities.CartItem.delete(itemId);
  };

  const clearCart = async () => {
    await Promise.all(cartItems.map((item) => base44.entities.CartItem.delete(item.id)));
    toast({
      title: "Cart cleared",
      description: "Your cart is now empty.",
    });
  };

  const placeOrder = async () => {
    if (!user || cartItems.length === 0) {
      return;
    }

    if (!deliveryAddress.trim()) {
      toast({
        title: "Address needed",
        description: "Please add a delivery address before placing the order.",
        variant: "destructive",
      });
      return;
    }

    setPlacingOrder(true);

    try {
      const order = await base44.entities.Order.create({
        user_email: user.email,
        restaurant_id: cartItems[0].restaurant_id,
        restaurant_name: cartItems[0].restaurant_name,
        items: cartItems.map((item) => ({
          menu_item_id: item.menu_item_id,
          name: item.name,
          price: item.price,
          quantity: item.quantity || 1,
          image_url: item.image_url,
        })),
        subtotal,
        delivery_fee: deliveryFee,
        tax,
        total,
        status: "Placed",
        delivery_address: deliveryAddress.trim(),
        payment_method: "Cash on Delivery",
        estimated_delivery: new Date(
          Date.now() + 35 * 60 * 1000
        ).toISOString(),
        special_instructions: specialInstructions.trim(),
      });

      await Promise.all(cartItems.map((item) => base44.entities.CartItem.delete(item.id)));

      toast({
        title: "Order placed",
        description: "Your food is on the way.",
      });

      navigate(`/order/${order.id}`);
    } catch (error) {
      toast({
        title: "Could not place order",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 md:px-6 py-4">
        <div className="h-8 w-32 rounded-lg skeleton-shimmer mb-6" />
        <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-28 rounded-xl skeleton-shimmer" />
            ))}
          </div>
          <div className="h-80 rounded-2xl skeleton-shimmer" />
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 md:px-6 py-4">
        <h1 className="text-2xl font-bold mb-6">Your Cart</h1>
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Browse restaurants and add a few dishes to get started."
          action={
            <Button asChild>
              <Link to="/explore">Explore restaurants</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-4">
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue shopping
          </Link>
          <h1 className="text-2xl font-bold">Your Cart</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {restaurantName ? `Ordering from ${restaurantName}` : "Review your order"}
          </p>
        </div>
        <Button variant="outline" onClick={clearCart}>
          <Trash2 className="w-4 h-4" />
          Clear cart
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="space-y-3">
          {cartItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
              className="rounded-2xl border border-border bg-card p-4"
            >
              <div className="flex gap-4">
                <img
                  src={item.image_url || FALLBACK_IMAGE}
                  alt={item.name}
                  className="w-24 h-24 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        ${Number(item.price || 0).toFixed(2)} each
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div className="inline-flex items-center rounded-xl border border-border bg-background">
                      <button
                        onClick={() => updateQuantity(item, -1)}
                        className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={`Decrease ${item.name}`}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-semibold">
                        {item.quantity || 1}
                      </span>
                      <button
                        onClick={() => updateQuantity(item, 1)}
                        className="p-2 text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={`Increase ${item.name}`}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <span className="font-bold">
                      ${((item.price || 0) * (item.quantity || 1)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 h-fit lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold mb-4">Checkout</h2>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Delivery address</label>
              <Input
                value={deliveryAddress}
                onChange={(event) => setDeliveryAddress(event.target.value)}
                placeholder="Enter your delivery address"
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">
                Special instructions
              </label>
              <Textarea
                value={specialInstructions}
                onChange={(event) => setSpecialInstructions(event.target.value)}
                placeholder="Add notes for the restaurant or rider"
                className="min-h-24"
              />
            </div>
          </div>

          <div className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Delivery fee</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="pt-3 border-t border-border flex items-center justify-between text-base font-bold">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <Button className="w-full mt-6" onClick={placeOrder} disabled={placingOrder}>
            {placingOrder ? "Placing order..." : "Place order"}
          </Button>

          <p className="text-xs text-muted-foreground mt-3">
            Orders are placed as cash on delivery in the current local flow.
          </p>
        </div>
      </div>
    </div>
  );
}
