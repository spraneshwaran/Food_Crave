import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Pencil, Trash2, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import MenuManager from "./MenuManager";

const emptyRestaurant = {
  name: "", description: "", image_url: "", cuisine: "Indian",
  rating: 4.0, delivery_time: "20-30 min", price_range: "$$",
  address: "", is_open: true, tags: []
};

const cuisines = ["Indian", "Chinese", "Italian", "Mexican", "Japanese", "Thai", "American", "Mediterranean", "Korean", "French"];
const deliveryTimes = ["15-20 min", "20-30 min", "30-40 min", "40-50 min", "50-60 min"];
const priceRanges = ["$", "$$", "$$$", "$$$$"];

export default function RestaurantManager() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyRestaurant);
  const [showForm, setShowForm] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState(null);
  const { toast } = useToast();

  const load = async () => {
    const data = await base44.entities.Restaurant.list("-created_date", 50);
    setRestaurants(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!form.name.trim()) {
      toast({ title: "Name required", variant: "destructive" });
      return;
    }
    if (editing) {
      await base44.entities.Restaurant.update(editing, form);
      toast({ title: "Restaurant updated" });
    } else {
      await base44.entities.Restaurant.create(form);
      toast({ title: "Restaurant created" });
    }
    setShowForm(false);
    setEditing(null);
    setForm(emptyRestaurant);
    load();
  };

  const remove = async (id) => {
    await base44.entities.Restaurant.delete(id);
    // Also delete menu items
    const items = await base44.entities.MenuItem.filter({ restaurant_id: id });
    await Promise.all(items.map((i) => base44.entities.MenuItem.delete(i.id)));
    toast({ title: "Restaurant deleted" });
    load();
  };

  const edit = (r) => {
    setForm({
      name: r.name || "", description: r.description || "", image_url: r.image_url || "",
      cuisine: r.cuisine || "Indian", rating: r.rating || 4.0, delivery_time: r.delivery_time || "20-30 min",
      price_range: r.price_range || "$$", address: r.address || "", is_open: r.is_open !== false, tags: r.tags || []
    });
    setEditing(r.id);
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold">Restaurants ({restaurants.length})</h2>
        <Button size="sm" onClick={() => { setForm(emptyRestaurant); setEditing(null); setShowForm(true); }}>
          <Plus className="w-4 h-4 mr-1" /> Add Restaurant
        </Button>
      </div>

      {/* Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-xl border border-border bg-card p-4 mb-4 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-sm">{editing ? "Edit Restaurant" : "New Restaurant"}</h3>
              <button onClick={() => setShowForm(false)}><X className="w-4 h-4" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-10 px-3 rounded-lg bg-muted/50 border border-border text-sm" />
              <input placeholder="Image URL" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="h-10 px-3 rounded-lg bg-muted/50 border border-border text-sm" />
              <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="h-10 px-3 rounded-lg bg-muted/50 border border-border text-sm sm:col-span-2" />
              <select value={form.cuisine} onChange={(e) => setForm({ ...form, cuisine: e.target.value })} className="h-10 px-3 rounded-lg bg-muted/50 border border-border text-sm">
                {cuisines.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={form.delivery_time} onChange={(e) => setForm({ ...form, delivery_time: e.target.value })} className="h-10 px-3 rounded-lg bg-muted/50 border border-border text-sm">
                {deliveryTimes.map((t) => <option key={t}>{t}</option>)}
              </select>
              <select value={form.price_range} onChange={(e) => setForm({ ...form, price_range: e.target.value })} className="h-10 px-3 rounded-lg bg-muted/50 border border-border text-sm">
                {priceRanges.map((p) => <option key={p}>{p}</option>)}
              </select>
              <input placeholder="Rating (0-5)" type="number" min="0" max="5" step="0.1" value={form.rating} onChange={(e) => setForm({ ...form, rating: parseFloat(e.target.value) || 0 })} className="h-10 px-3 rounded-lg bg-muted/50 border border-border text-sm" />
              <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="h-10 px-3 rounded-lg bg-muted/50 border border-border text-sm sm:col-span-2" />
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.is_open} onChange={(e) => setForm({ ...form, is_open: e.target.checked })} className="rounded" />
                Currently Open
              </label>
            </div>
            <div className="flex gap-2 mt-4">
              <Button size="sm" onClick={save}>{editing ? "Update" : "Create"}</Button>
              <Button size="sm" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl skeleton-shimmer" />
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {restaurants.map((r) => (
            <div key={r.id} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-3 p-3">
                <img
                  src={r.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100&q=80"}
                  alt={r.name}
                  className="w-14 h-14 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">{r.name}</h4>
                  <p className="text-xs text-muted-foreground">{r.cuisine} • {r.price_range} • {r.rating}★</p>
                  <p className="text-xs text-muted-foreground">{r.is_open ? "🟢 Open" : "🔴 Closed"}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setExpandedMenu(expandedMenu === r.id ? null : r.id)} className="p-2 rounded-lg hover:bg-muted">
                    {expandedMenu === r.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  <button onClick={() => edit(r)} className="p-2 rounded-lg hover:bg-muted"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => remove(r.id)} className="p-2 rounded-lg hover:bg-destructive/10 text-destructive"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
              <AnimatePresence>
                {expandedMenu === r.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-border overflow-hidden"
                  >
                    <div className="p-3">
                      <MenuManager restaurantId={r.id} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}