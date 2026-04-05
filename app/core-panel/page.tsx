import React from "react";
import { prisma } from "@/lib/prisma";
import AdminChart from "./AdminChart";

export const dynamic = "force-dynamic";

export default async function CorePanelDashboard() {
  // 1. Fetch Top-level aggregates
  const [usersCount, coursesCount, lessonsCount, activeEnrollments] =
    await Promise.all([
      prisma.user.count({ where: { role: "STUDENT" } }),
      prisma.learningPath.count(),
      prisma.lesson.count(),
      prisma.enrollment.count({ where: { completed: false } }),
    ]);

  // 2. Fetch Recent Registration Data for Chart (Last 6 months grouped - simplified logic for now)
  // In a real production app with massive data, grouping by month in raw SQL is better.
  // Here we'll just fetch recent users and group them in JS for the demo chart.
  const recentUsers = await prisma.user.findMany({
    where: { role: "STUDENT" },
    select: { createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 100, // Last 100 registrations
  });

  // Simple JS reduction to group by month name
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const chartDataMap = new Map<string, number>();

  // Initialize last 6 months to 0
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    chartDataMap.set(monthNames[d.getMonth()], 0);
  }

  recentUsers.forEach((user) => {
    const month = monthNames[user.createdAt.getMonth()];
    if (chartDataMap.has(month)) {
      chartDataMap.set(month, chartDataMap.get(month)! + 1);
    }
  });

  const chartData = Array.from(chartDataMap).map(([name, users]) => ({
    name,
    users,
  }));

  // 3. Fetch 5 Latest Registered Users for the Table
  const latestStudents = await prisma.user.findMany({
    where: { role: "STUDENT" },
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, name: true, email: true, xp: true, createdAt: true },
  });

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Dashboard Overview</h1>
      </div>

      {/* Content Row: Statistics */}
      <div className="row">
        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-primary shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-primary text-uppercase mb-1">
                    Total Students
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {usersCount}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-users fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-success shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-success text-uppercase mb-1">
                    Total Courses
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {coursesCount}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-book fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-info shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-info text-uppercase mb-1">
                    Total Labs
                  </div>
                  <div className="row no-gutters align-items-center">
                    <div className="col-auto">
                      <div className="h5 mb-0 font-weight-bold text-gray-800">
                        {lessonsCount}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-flask fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-left-warning shadow h-100 py-2">
            <div className="card-body">
              <div className="row no-gutters align-items-center">
                <div className="col mr-2">
                  <div className="text-xs font-weight-bold text-warning text-uppercase mb-1">
                    Active Enrollments
                  </div>
                  <div className="h5 mb-0 font-weight-bold text-gray-800">
                    {activeEnrollments}
                  </div>
                </div>
                <div className="col-auto">
                  <i className="fas fa-arrow-trend-up fa-2x text-gray-300"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Row: Charts and Tables */}
      <div className="row">
        {/* Area Chart: Registration Trends */}
        <div className="col-xl-7 col-lg-7 mb-4">
          <div className="card shadow mb-4 h-100">
            <div className="card-header py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">
                Student Registration Trends (Last 6 Months)
              </h6>
            </div>
            <div className="card-body">
              {/* We inject our Client-Side Recharts component here */}
              <AdminChart data={chartData} />
              <hr />
              <small className="text-muted">
                This chart fetches the `createdAt` timestamps of the `User`
                table grouped by month.
              </small>
            </div>
          </div>
        </div>

        {/* Table: Latest Users */}
        <div className="col-xl-5 col-lg-5 mb-4">
          <div className="card shadow mb-4 h-100">
            <div className="card-header py-3 d-flex flex-row align-items-center justify-content-between">
              <h6 className="m-0 font-weight-bold text-primary">
                Newest Registered Students
              </h6>
              <a
                href="/core-panel/users"
                className="btn btn-sm btn-primary shadow-sm text-white"
              >
                View All
              </a>
            </div>
            <div className="card-body p-0">
              {latestStudents.length === 0 ? (
                <p className="text-center text-muted my-4">
                  No students have registered yet.
                </p>
              ) : (
                <ul className="list-group list-group-flush">
                  {latestStudents.map((student) => (
                    <li
                      key={student.id}
                      className="list-group-item d-flex justify-content-between align-items-center"
                    >
                      <div className="d-flex align-items-center">
                        <div
                          className="bg-gradient-primary text-white rounded-circle d-flex align-items-center justify-content-center mr-3"
                          style={{ width: 40, height: 40, fontSize: "1.2rem" }}
                        >
                          {student.name?.charAt(0) ||
                            student.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-weight-bold text-gray-800">
                            {student.name || "Anonymous"}
                          </div>
                          <div className="text-xs text-muted">
                            {student.email}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-weight-bold text-success">
                          {student.xp} XP
                        </div>
                        <div className="text-xs text-muted">
                          {student.createdAt.toLocaleDateString()}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
