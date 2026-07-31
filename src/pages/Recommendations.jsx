import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { Sparkles, Loader2, RefreshCw, Sun, CloudSun, Moon } from "lucide-react";
import MenuItemCard from "../components/MenuItemCard";
import { Button } from "@/components/ui/button";

function getMealTime() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 11) return { name: "Breakfast", icon: Sun, color: "text-amber-500" };
  if (hour >= 11 && hour < 16) return { name: "Lunch", icon: CloudSun, color: "text-orange-500" };
  return { name: "Dinner", icon: Moon, color: "text-indigo-500" };
}

export default function Recommendations() {
  const [recommendations, setRecommendations] = useState([]);
  const [restaurants, setRestaurants] = useState({});
  const [loading, setLoading] = useState(true);
  const [aiPicks, setAiPicks] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const mealTime = getMealTime();
  const MealIcon = mealTime.icon;

  useEffect(() => {
    loadRecommendations();
  }, []);

  const loadRecommendations = async () => {
    setLoading(true);
    const user = await base44.auth.me();

    // Get user's past orders for preference analysis
    const pastOrders = await base44.entities.Order.filter(
      { user_email: user.email },
      "-created_date",
      10
    );

    // Get menu items matching current meal time
    const allItems = await base44.entities.MenuItem.filter(
      { is_available: true },
      "-created_date",
      100
    );

    // Filter items by meal type matching current time of day
    const mealType = mealTime.name;
    let timeMatched = allItems.filter((item) =>
      item.meal_type?.includes(mealType)
    );

    // If no meal_type tagged items, use category-based matching
    if (timeMatched.length === 0) {
      const breakfastCats = ["Breakfast"];
      const lunchCats = ["Main Course", "Lunch Specials", "Appetizers"];
      const dinnerCats = ["Main Course", "Dinner Specials", "Appetizers", "Desserts"];

      const relevantCats = mealType === "Breakfast" ? breakfastCats : mealType === "Lunch" ? lunchCats : dinnerCats;
      timeMatched = allItems.filter((item) => relevantCats.includes(item.category));
    }

    // If still empty, use all items
    if (timeMatched.length === 0) timeMatched = allItems;

    // Analyze past order preferences
    const orderedItemNames = new Set();
    const orderedRestaurants = new Set();
    pastOrders.forEach((o) => {
      orderedRestaurants.add(o.restaurant_id);
      o.items?.forEach((i) => orderedItemNames.add(i.name));
    });

    // Score items: previously ordered restaurants get a boost
    const scored = timeMatched.map((item) => {
      let score = 0;
      if (orderedRestaurants.has(item.restaurant_id)) score += 2;
      if (orderedItemNames.has(item.name)) score += 1;
      score += Math.random(); // Add variety
      return { ...item, score };
    });

    scored.sort((a, b) => b.score - a.score);
    const topItems = scored.slice(0, 12);

    // Load restaurant data for these items
    const restaurantIds = [...new Set(topItems.map((i) => i.restaurant_id).filter(Boolean))];
    const restoMap = {};
    for (const rid of restaurantIds) {
      const r = await base44.entities.Restaurant.filter({ id: rid });
      if (r[0]) restoMap[rid] = r[0];
    }

    setRestaurants(restoMap);
    setRecommendations(topItems);
    setLoading(false);
  };

  const getAiRecommendations = async () => {
    setAiLoading(true);
    const user = await base44.auth.me();
    const pastOrders = await base44.entities.Order.filter(
      { user_email: user.email },
      "-created_date",
      5
    );

    const orderHistory = pastOrders.map((o) => ({
      restaurant: o.restaurant_name,
      items: o.items?.map((i) => i.name)
    }));

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a food recommendation AI. Based on the user's order history and the current time of day (${mealTime.name}), suggest 5 meal ideas with brief descriptions.

User's recent orders: ${JSON.stringify(orderHistory)}
Current time: ${new Date().toLocaleTimeString()}
Meal period: ${mealTime.name}

Provide personalized, creative suggestions that complement their taste but also introduce variety.`,
      response_json_schema: {
        type: "object",
        properties: {
          recommendations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                description: { type: "string" },
                reason: { type: "string" },
                cuisine: { type: "string" }
              }
            }
          },
          message: { type: "string" }
        }
      }
    });

    setAiPicks(result);
    setAiLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-4">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Recommended for You</h1>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MealIcon className={`w-4 h-4 ${mealTime.color}`} />
              <span>Perfect picks for {mealTime.name.toLowerCase()}</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* AI Suggestions Section */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-5 mb-8"
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <h2 className="font-semibold">AI Chef's Picks</h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={getAiRecommendations}
            disabled={aiLoading}
            className="text-xs"
          >
            {aiLoading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 mr-1" />
            )}
            {aiLoading ? "Thinking..." : "Get AI Picks"}
          </Button>
        </div>

        {aiPicks ? (
          <div>
            {aiPicks.message && (
              <p className="text-sm text-muted-foreground mb-3">{aiPicks.message}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {aiPicks.recommendations?.map((rec, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="p-3 rounded-xl bg-card border border-border"
                >
                  <h4 className="font-semibold text-sm">{rec.name}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{rec.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-medium">
                      {rec.cuisine}
                    </span>
                    <span className="text-[10px] text-muted-foreground italic">{rec.reason}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Click "Get AI Picks" for personalized meal recommendations based on your order history and current time of day.
          </p>
        )}
      </motion.div>

      {/* Time-based Recommendations */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">{mealTime.name} Picks</h2>
        <button
          onClick={loadRecommendations}
          className="text-sm text-primary font-medium hover:underline flex items-center gap-1"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      ) : recommendations.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No recommendations available yet.</p>
          <p className="text-sm mt-1">Check back when restaurants add menu items!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recommendations.map((item, i) => (
            <MenuItemCard
              key={item.id}
              item={item}
              restaurant={restaurants[item.restaurant_id] || { id: item.restaurant_id, name: "Restaurant" }}
              index={i}
            />
          ))}
        </div>
      )}
    </div>
  );
}