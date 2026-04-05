import React from "react";
import Link from "next/link";

export default function AdminSidebar() {
  return (
    <ul
      className="navbar-nav bg-gradient-primary sidebar sidebar-dark accordion"
      id="accordionSidebar"
    >
      {/* Sidebar - Brand */}
      <Link
        className="sidebar-brand d-flex align-items-center justify-content-center"
        href="/core-panel"
      >
        <div className="sidebar-brand-icon rotate-n-15">
          <i className="fas fa-shield-alt"></i>
        </div>
        <div className="sidebar-brand-text mx-3">
          NetSec <sup>CMS</sup>
        </div>
      </Link>

      <hr className="sidebar-divider my-0" />

      {/* Dashboard */}
      <li className="nav-item active">
        <Link className="nav-link" href="/core-panel">
          <i className="fas fa-fw fa-tachometer-alt"></i>
          <span>Dashboard</span>
        </Link>
      </li>

      <hr className="sidebar-divider" />
      <div className="sidebar-heading">Content Management</div>

      {/* Learning Paths / Courses */}
      <li className="nav-item">
        <Link className="nav-link" href="/core-panel/courses">
          <i className="fas fa-fw fa-graduation-cap"></i>
          <span>Learning Paths</span>
        </Link>
      </li>

      {/* Modules */}
      <li className="nav-item">
        <Link className="nav-link" href="/core-panel/modules">
          <i className="fas fa-fw fa-layer-group"></i>
          <span>Modules</span>
        </Link>
      </li>

      {/* Labs / Lessons */}
      <li className="nav-item">
        <Link className="nav-link" href="/core-panel/labs">
          <i className="fas fa-fw fa-book-open"></i>
          <span>Lessons</span>
        </Link>
      </li>

      {/* Eve-NG Labs */}
      <li className="nav-item">
        <Link className="nav-link" href="/core-panel/eve-labs">
          <i className="fas fa-fw fa-network-wired"></i>
          <span>Labs</span>
        </Link>
      </li>

      {/* Quizzes */}
      <li className="nav-item">
        <Link className="nav-link" href="/core-panel/quizzes">
          <i className="fas fa-fw fa-question-circle"></i>
          <span>Quizzes</span>
        </Link>
      </li>

      <hr className="sidebar-divider" />
      <div className="sidebar-heading">Engagement</div>

      {/* Articles / Blog */}
      <li className="nav-item">
        <Link className="nav-link" href="/core-panel/blog">
          <i className="fas fa-fw fa-newspaper"></i>
          <span>Blog Articles</span>
        </Link>
      </li>

      {/* User Management */}
      <li className="nav-item">
        <Link className="nav-link" href="/core-panel/users">
          <i className="fas fa-fw fa-users"></i>
          <span>Registered Users</span>
        </Link>
      </li>

      <hr className="sidebar-divider d-none d-md-block" />

      {/* Sidebar Toggler */}
      <div className="text-center d-none d-md-inline">
        <button className="rounded-circle border-0" id="sidebarToggle"></button>
      </div>
    </ul>
  );
}
