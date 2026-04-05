export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-surface text-white">
      <div className="p-8">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
        {children}
      </div>
    </div>
  );
}
