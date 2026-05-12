export default function StatCard({ label, value, icon, color = '#1A6B3C', delta, loading }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-500">{label}</span>
        <span className="text-2xl">{icon}</span>
      </div>
      {loading ? (
        <div className="h-8 w-24 bg-gray-100 animate-pulse rounded" />
      ) : (
        <p className="text-3xl font-bold" style={{ color }}>{value}</p>
      )}
      {delta !== undefined && (
        <p className={`text-xs font-medium ${delta >= 0 ? 'text-green-600' : 'text-red-500'}`}>
          {delta >= 0 ? '▲' : '▼'} {Math.abs(delta).toFixed(1)}% vs last month
        </p>
      )}
    </div>
  );
}
