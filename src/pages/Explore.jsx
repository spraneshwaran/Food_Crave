import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useLocation } from "react-router-dom";
import RestaurantCard from "../components/RestaurantCard";
import SearchBar from "../components/SearchBar";
import FilterChips from "../components/FilterChips";
import SkeletonCard from "../components/SkeletonCard";
import EmptyState from "../components/EmptyState";
import { Search } from "lucide-react";

const cuisines = ["Indian", "Chinese", "Italian", "Mexican", "Japanese", "Thai", "American", "Mediterranean", "Korean", "French"];
const priceRanges = ["$", "$$", "$$$", "$$$$"];
const ratings = ["4.5+", "4.0+", "3.5+"];
const sortOptions = [
  { label: "Rating", value: "-rating" },
  { label: "Newest", value: "-created_date" },
  { label: "Most Orders", value: "-total_orders" },
];

export default function Explore() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const initialCuisine = params.get("cuisine");

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState(initialCuisine);
  const [price, setPrice] = useState(null);
  const [minRating, setMinRating] = useState(null);
  const [sort, setSort] = useState("-rating");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const filter = {};
      if (cuisine) filter.cuisine = cuisine;
      if (price) filter.price_range = price;

      let results;
      if (Object.keys(filter).length > 0) {
        results = await base44.entities.Restaurant.filter(filter, sort, 50);
      } else {
        results = await base44.entities.Restaurant.list(sort, 50);
      }
      setRestaurants(results);
      setLoading(false);
    };
    load();
  }, [cuisine, price, sort]);

  const filtered = restaurants.filter((r) => {
    if (search && !r.name?.toLowerCase().includes(search.toLowerCase()) && !r.cuisine?.toLowerCase().includes(search.toLowerCase())) return false;
    if (minRating) {
      const min = parseFloat(minRating);
      if ((r.rating || 0) < min) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-4">
      <h1 className="text-2xl font-bold mb-4">Explore Restaurants</h1>

      <div className="space-y-4 mb-6">
        <SearchBar value={search} onChange={setSearch} />
        <FilterChips label="Cuisine" options={cuisines} selected={cuisine} onSelect={setCuisine} />
        <div className="flex gap-6 flex-wrap">
          <FilterChips label="Price" options={priceRanges} selected={price} onSelect={setPrice} />
          <FilterChips label="Rating" options={ratings.map(r => r)} selected={minRating} onSelect={setMinRating} />
        </div>
        <div className="flex gap-2">
          {sortOptions.map((s) => (
            <button
              key={s.value}
              onClick={() => setSort(s.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                sort === s.value ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:bg-muted/80"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Search} title="No restaurants found" description="Try adjusting your filters or search query" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r, i) => (
            <RestaurantCard key={r.id} restaurant={r} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}