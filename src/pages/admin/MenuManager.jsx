import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { AnimatePresence, motion } from "framer-motion";

const emptyItem = {
  name: "", description: "", price: 0, image_url: "", category: "Main Course",
  is_vegetarian: false, is_vegan: false, spice_level: "Mild",
  is_available: true, calories: 0, meal_type: []
};

const categories = ["Appetizers", "Main Course", "Desserts", "Beverages", "Sides", "Breakfast", "Lunch Specials", "Dinner Specials"];
const spiceLevels = ["Mild", "Medium", "Hot", "Extra Hot"];
const mealTypes = ["Breakfast", "Lunch", "Dinner", "Snack"];

export default function MenuManager({ restaurantId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyItem);
  const { toast } = useToast();

  const load = async () => {
    const data = await base44.entities.MenuItem.filter({ restaurant_id: restaurantId }, "category", 100);
    setItems(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [restaurantId]);

  const toggleMealType = (type) => {
    const current = form.meal_type || [];
    setForm({
      ...form,
      meal_type: current.includes(type) ? current.filter((t) => t !== type) : [...current, type]
    });
  };

  const save = async () => {
    if (!form.name.trim()) {
      toast({ title: "Name required", variant: "destructive" });
      return;
    }
    const data = { ...form, restaurant_id: restaurantId };
    if (editing) {
      await base44.entities.MenuItem.update(editing, data);
      toast({ title: "Item updated" });
    } else {
      await base44.entities.MenuItem.create(data);
      toast({ title: "Item created" });
    }
    setShowForm(false);
    setEditing(null);
    setForm(emptyItem);
    load();
  };

  const remove = async (id) => {
    await base44.entities.MenuItem.delete(id);
    toast({ title: "Item deleted" });
    load();
  };

  const edit = (item) => {
    setForm({
      name: item.name || "", description: item.description || "", price: item.price || 0,
      image_url: item.image_url || "", category: item.category || "Main Course",
      is_vegetarian: item.is_vegetarian || false, is_vegan: item.is_vegan || false,
      spice_level: item.spice_level || "Mild", is_available: item.is_available !== false,
      calories: item.calories || 0, meal_type: item.meal_type || []
    });
    setEditing(item.id);
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium">Menu Items ({items.length})</h4>
        <Button size="sm" variant="outline" onClick={() => { setForm(emptyItem); setEditing(null); setShowForm(true); }}>
          <Plus className="w-3.5 h-3.5 mr-1" /> Add Item
        </Button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="rounded-lg border border-border p-3 mb-3 bg-muted/30 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold">{editing ? "Edit Item" : "New Item"}</span>
              <button onClick={() => setShowForm(false)}><X className="w-3.5 h-3.5" /></button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input placeholder="Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-9 px-3 rounded-lg bg-background border border-border text-xs" />
              <input placeholder="Price *" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} className="h-9 px-3 rounded-lg bg-background border border-border text-xs" />
              <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="h-9 px-3 rounded-lg bg-background border border-border text-xs sm:col-span-2" />
              <input placeholder="Image URL" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} className="h-9 px-3 rounded-lg bg-background border border-border text-xs sm:col-span-2" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="h-9 px-3 rounded-lg bg-background border border-border text-xs">
                {categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={form.spice_level} onChange={(e) => setForm({ ...form, spice_level: e.target.value })} className="h-9 px-3 rounded-lg bg-background border border-border text-xs">
                {spiceLevels.map((s) => <option key={s}>{s}</option>)}
              </select>
              <input placeholder="Calories" type="number" value={form.calories} onChange={(e) => setForm({ ...form, calories: parseInt(e.target.value) || 0 })} className="h-9 px-3 rounded-lg bg-background border border-border text-xs" />
              <div className="flex flex-wrap gap-2 items-center sm:col-span-2">
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={form.is_vegetarian} onChange={(e) => setForm({ ...form, is_vegetarian: e.target.checked })} /> Veg</label>
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={form.is_vegan} onChange={(e) => setForm({ ...form, is_vegan: e.target.checked })} /> Vegan</label>
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} /> Available</label>
              </div>
              <div className="sm:col-span-2">
                <p className="text-[10px] text-muted-foreground mb-1">Meal Type</p>
                <div className="flex flex-wrap gap-1">
                  {mealTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => toggleMealType(type)}
                      className={`px-2 py-1 rounded text-[10px] font-medium transition-all ${
                        form.meal_type?.includes(type) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              <Button size="sm" className="h-8 text-xs" onClick={save}>{editing ? "Update" : "Create"}</Button>
              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => setShowForm(false)}>Cancel</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-12 rounded-lg skeleton-shimmer" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="text-xs text-muted-foreground text-center py-4">No menu items yet</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2 p-2 rounded-lg border border-border bg-background">
              <img
                src={item.image_url || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100&q=80"}
                alt={item.name}
                className="w-10 h-10 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{item.name}</p>
                <p className="text-[10px] text-muted-foreground">{item.category} • ${item.price?.toFixed(2)}</p>
              </div>
              <div className="flex gap-0.5">
                <button onClick={() => edit(item)} className="p-1.5 rounded hover:bg-muted"><Pencil className="w-3 h-3" /></button>
                <button onClick={() => remove(item.id)} className="p-1.5 rounded hover:bg-destructive/10 text-destructive"><Trash2 className="w-3 h-3" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}