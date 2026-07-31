import { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { motion } from "framer-motion";
import { DollarSign, ShoppingCart, Store, Users, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const COLORS = ["hsl(24,95%,53%)", "hsl(160,60%,45%)", "hsl(197,37%,24%)", "hsl(43,74%,66%)", "hsl(340,75%,55%)"];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ orders: 0, revenue: 0, restaurants: 0, avgOrder: 0 });
  const [orders, setOrders] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [allOrders, allRestos] = await Promise.all([
        base44.entities.Order.list("-created_date", 100),
        base44.entities.Restaurant.list("-created_date", 100)
      ]);

      const totalRevenue = allOrders.reduce((sum, o) => sum + (o.total || 0), 0);

      setStats({
        orders: allOrders.length,
        revenue: totalRevenue,
        restaurants: allRestos.length,
        avgOrder: allOrders.length > 0 ? totalRevenue / allOrders.length : 0
      });
      setOrders(allOrders);
      setRestaurants(allRestos);
      setLoading(false);
    };
    load();
  }, []);

  // Orders by status for pie chart
  const statusCounts = {};
  orders.forEach((o) => {
    statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
  });
  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  // Revenue by day for bar chart
  const revenueByDay = {};
  orders.forEach((o) => {
    const day = new Date(o.created_date).toLocaleDateString("en-US", { weekday: "short" });
    revenueByDay[day] = (revenueByDay[day] || 0) + (o.total || 0);
  });
  const barData = Object.entries(revenueByDay).map(([day, revenue]) => ({ day, revenue: Math.round(revenue * 100) / 100 }));

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-xl skeleton-shimmer" />
        ))}
      </div>
    );
  }

  const statCards = [
    { label: "Total Orders", value: stats.orders, icon: ShoppingCart, color: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" },
    { label: "Revenue", value: `$${stats.revenue.toFixed(2)}`, icon: DollarSign, color: "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" },
    { label: "Restaurants", value: stats.restaurants, icon: Store, color: "bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" },
    { label: "Avg Order", value: `$${stats.avgOrder.toFixed(2)}`, icon: TrendingUp, color: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl border border-border bg-card p-4"
          >
            <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {barData.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-semibold mb-4">Revenue by Day</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="revenue" fill="hsl(24,95%,53%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {pieData.length > 0 && (
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="font-semibold mb-4">Orders by Status</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value" label>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-3 justify-center mt-2">
              {pieData.map((entry, i) => (
                <div key={entry.name} className="flex items-center gap-1.5 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  {entry.name} ({entry.value})
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Top Restaurants */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h3 className="font-semibold mb-4">Top Restaurants</h3>
        <div className="space-y-3">
          {restaurants
            .sort((a, b) => (b.total_orders || 0) - (a.total_orders || 0))
            .slice(0, 5)
            .map((r, i) => (
              <div key={r.id} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold">{i + 1}</span>
                <img
                  src={r.image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=100&q=80"}
                  alt={r.name}
                  className="w-10 h-10 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{r.name}</p>
                  <p className="text-xs text-muted-foreground">{r.cuisine} • {r.total_orders || 0} orders</p>
                </div>
                <span className="text-sm font-semibold">{r.rating?.toFixed(1)} ★</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}