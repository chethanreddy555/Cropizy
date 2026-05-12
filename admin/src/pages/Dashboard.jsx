import { useState, useEffect } from 'react';
import {
  collection, getCountFromServer, query, where,
  getDocs, orderBy, limit, Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import StatCard from '../components/StatCard';
import Badge from '../components/Badge';

const fmt = (n) => n >= 1_00_000 ? `₹${(n / 1_00_000).toFixed(1)}L` : n >= 1000 ? `₹${(n / 1000).toFixed(1)}K` : `₹${n}`;

export default function Dashboard() {
  const [stats, setStats] = useState({ users: 0, listings: 0, orders: 0, disputes: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const [orderTrend, setOrderTrend] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [usersSnap, listingsSnap, ordersSnap, disputesSnap] = await Promise.all([
          getCountFromServer(collection(db, 'users')),
          getCountFromServer(collection(db, 'listings')),
          getCountFromServer(collection(db, 'orders')),
          getCountFromServer(collection(db, 'disputes')),
        ]);

        setStats({
          users: usersSnap.data().count,
          listings: listingsSnap.data().count,
          orders: ordersSnap.data().count,
          disputes: disputesSnap.data().count,
        });

        // Recent orders
        const ordersQ = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(8));
        const ordersData = await getDocs(ordersQ);
        setRecentOrders(ordersData.docs.map(d => ({ id: d.id, ...d.data() })));

        // Order trend last 7 days
        const days = [];
        for (let i = 6; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          days.push(d);
        }
        const trend = await Promise.all(days.map(async d => {
          const start = new Date(d); start.setHours(0, 0, 0, 0);
          const end = new Date(d); end.setHours(23, 59, 59, 999);
          const snap = await getCountFromServer(query(
            collection(db, 'orders'),
            where('createdAt', '>=', Timestamp.fromDate(start)),
            where('createdAt', '<=', Timestamp.fromDate(end)),
          ));
          return {
            day: d.toLocaleDateString('en-IN', { weekday: 'short' }),
            orders: snap.data().count,
          };
        }));
        setOrderTrend(trend);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Users" value={loading ? '—' : stats.users.toLocaleString()} icon="👥" color="#1A6B3C" loading={loading} />
        <StatCard label="Active Listings" value={loading ? '—' : stats.listings.toLocaleString()} icon="🌾" color="#2563EB" loading={loading} />
        <StatCard label="Total Orders" value={loading ? '—' : stats.orders.toLocaleString()} icon="📦" color="#D97706" loading={loading} />
        <StatCard label="Open Disputes" value={loading ? '—' : stats.disputes.toLocaleString()} icon="⚖️" color="#DC2626" loading={loading} />
      </div>

      {/* Order trend chart */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Orders This Week</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={orderTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="orders" fill="#1A6B3C" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Section distribution — static for now */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-base font-semibold text-gray-700 mb-4">Platform Health</h2>
          <div className="space-y-3">
            {[
              { label: 'Listings pending review', value: stats.listings, color: 'bg-blue-500' },
              { label: 'Disputes open', value: stats.disputes, color: 'bg-red-500' },
              { label: 'Registered users', value: stats.users, color: 'bg-green-500' },
              { label: 'Total orders', value: stats.orders, color: 'bg-amber-500' },
            ].map(item => (
              <div key={item.label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{item.label}</span>
                  <span className="font-semibold text-gray-900">{loading ? '...' : item.value.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-2 rounded-full ${item.color}`}
                    style={{ width: loading ? '0%' : `${Math.min((item.value / Math.max(stats.users, 1)) * 100, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent orders table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-base font-semibold text-gray-700 mb-4">Recent Orders</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-2 px-3 font-semibold text-gray-500">Order ID</th>
                <th className="text-left py-2 px-3 font-semibold text-gray-500">Item</th>
                <th className="text-left py-2 px-3 font-semibold text-gray-500">Amount</th>
                <th className="text-left py-2 px-3 font-semibold text-gray-500">Status</th>
                <th className="text-left py-2 px-3 font-semibold text-gray-500">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="py-2.5 px-3">
                        <div className="h-4 bg-gray-100 animate-pulse rounded w-24" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-8 text-gray-400">No orders yet</td>
                </tr>
              ) : recentOrders.map(order => (
                <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="py-2.5 px-3 font-mono text-xs text-gray-500">#{order.id?.slice(-6).toUpperCase()}</td>
                  <td className="py-2.5 px-3 text-gray-800 max-w-[160px] truncate">{order.listingTitle || '—'}</td>
                  <td className="py-2.5 px-3 font-semibold text-green-700">
                    {order.totalAmount ? fmt(order.totalAmount) : '—'}
                  </td>
                  <td className="py-2.5 px-3"><Badge status={order.status} /></td>
                  <td className="py-2.5 px-3 text-gray-500 text-xs">
                    {order.createdAt?.toDate?.()?.toLocaleDateString('en-IN') || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
