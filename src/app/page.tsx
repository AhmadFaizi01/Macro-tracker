export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1>Dashboard</h1>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--amber-100)] px-3 py-1 text-[12px] font-[500] text-[var(--amber-800)]">
          🔥 3-day streak
        </span>
      </div>
      <p className="text-[var(--text-secondary)] text-[14px]">
        Dashboard will load here in step 3.
      </p>
    </div>
  );
}
