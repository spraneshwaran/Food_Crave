import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, TrendingUp, Sparkles, Clock } from "lucide-react";
import RestaurantCard from "../components/RestaurantCard";
import SearchBar from "../components/SearchBar";
import SkeletonCard from "../components/SkeletonCard";

const heroImages = [
  "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&q=80",
  "https://images.unsplash.com/photo-1493770348161-369560ae357d?w=800&q=80",
  "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?w=800&q=80",
];

const cuisineIcons = [
  { name: "Indian", emoji: "🍛" },
  { name: "Chinese", emoji: "🥡" },
  { name: "Italian", emoji: "🍕" },
  { name: "Mexican", emoji: "🌮" },
  { name: "Japanese", emoji: "🍣" },
  { name: "Thai", emoji: "🍜" },
  { name: "American", emoji: "🍔" },
  { name: "Korean", emoji: "🥘" },
];

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [greeting, setGreeting] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");

    const load = async () => {
      const [restos, me] = await Promise.all([
        base44.entities.Restaurant.list("-rating", 20),
        base44.auth.me()
      ]);
      setRestaurants(restos);
      setUser(me);
      setLoading(false);
    };
    load();
  }, []);

  const filtered = restaurants.filter((r) =>
    !search || r.name?.toLowerCase().includes(search.toLowerCase()) ||
    r.cuisine?.toLowerCase().includes(search.toLowerCase())
  );

  const topRated = [...restaurants].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 6);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative mt-4 rounded-3xl overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-transparent"
      >
        <div className="relative z-10 px-6 md:px-12 py-10 md:py-16">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-sm font-medium text-primary mb-2"
          >
            {greeting}{user ? `, ${user.full_name?.split(" ")[0] || ""}` : ""} 👋
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight"
          >
            What are you <br />
            <span className="text-primary">craving</span> today?
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6 max-w-md"
          >
            <SearchBar value={search} onChange={setSearch} />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex gap-3 mt-6"
          >
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity"
            >
              Explore All <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/recommendations"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-card border border-border rounded-xl text-sm font-semibold hover:bg-muted transition-colors"
            >
              <Sparkles className="w-4 h-4 text-primary" /> AI Picks
            </Link>
          </motion.div>
        </div>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 hidden lg:block">
          <img
            src={heroImages[0]}
            alt="Food"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent" />
        </div>
      </motion.section>

      {/* Cuisine Quick Filters */}
      <section className="mt-8">
        <h2 className="text-lg font-bold mb-4">Browse by Cuisine</h2>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
          {cuisineIcons.map((c, i) => (
            <Link
              key={c.name}
              to={`/explore?cuisine=${c.name}`}
              className="flex flex-col items-center gap-2 min-w-[72px]"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center text-2xl hover:bg-primary/10 hover:scale-105 transition-all cursor-pointer"
              >
                {c.emoji}
              </motion.div>
              <span className="text-xs font-medium text-muted-foreground">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Search Results or Top Rated */}
      {search ? (
        <section className="mt-8">
          <h2 className="text-lg font-bold mb-4">
            {filtered.length} result{filtered.length !== 1 && "s"} for "{search}"
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((r, i) => (
              <RestaurantCard key={r.id} restaurant={r} index={i} />
            ))}
          </div>
        </section>
      ) : (
        <>
          {/* Top Rated */}
          <section className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold">Top Rated</h2>
              </div>
              <Link to="/explore" className="text-sm text-primary font-medium hover:underline">
                View all
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
                : topRated.map((r, i) => <RestaurantCard key={r.id} restaurant={r} index={i} />)}
            </div>
          </section>

          {/* Quick Delivery */}
          <section className="mt-10 mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Clock className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-bold">Quick Delivery</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {restaurants
                .filter((r) => r.delivery_time === "15-20 min" || r.delivery_time === "20-30 min")
                .slice(0, 3)
                .map((r, i) => (
                  <RestaurantCard key={r.id} restaurant={r} index={i} />
                ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}