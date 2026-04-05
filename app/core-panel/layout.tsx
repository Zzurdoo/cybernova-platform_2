"use client";
import React, { useEffect } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import AdminFooter from "@/components/admin/AdminFooter";

// We import the CSS globally but only for this layout tree.
// Note: In Next.js App Router, importing CSS in a nested layout applies it globally.
// To truly isolate it, we can inject a link tag, or scope it.
// The easiest isolation is to load it via a <link> tag since the template relies on global classNames.

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // Load scripts dynamically to prevent Next.js hydration and navigation Event crashes
    const loadScript = (src: string) => {
      return new Promise<void>((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) {
          resolve();
          return;
        }
        const script = document.createElement("script");
        script.src = src;
        script.async = false; // load sequentially
        script.onload = () => resolve();
        script.onerror = () =>
          reject(new Error(`Failed to load script ${src}`));
        document.body.appendChild(script);
      });
    };

    const loadAdminScripts = async () => {
      try {
        await loadScript("/admin-assets/vendor/jquery/jquery.min.js");
        await loadScript(
          "/admin-assets/vendor/bootstrap/js/bootstrap.bundle.min.js",
        );
        await loadScript(
          "/admin-assets/vendor/jquery-easing/jquery.easing.min.js",
        );
        await loadScript("/admin-assets/js/sb-admin-2.min.js");
      } catch (error) {
        console.error("Admin Panel Scripts Error:", error);
      }
    };

    loadAdminScripts();
  }, []);

  return (
    <div id="page-top" className="bg-white" style={{ minHeight: "100vh" }}>
      {/* Global Admin Styles */}
      <link
        href="/admin-assets/vendor/fontawesome-free/css/all.min.css"
        rel="stylesheet"
        type="text/css"
        precedence="default"
      />
      <link
        href="https://fonts.googleapis.com/css?family=Nunito:200,200i,300,300i,400,400i,600,600i,700,700i,800,800i,900,900i"
        rel="stylesheet"
        precedence="default"
      />
      <link
        href="/admin-assets/css/sb-admin-2.min.css"
        rel="stylesheet"
        precedence="default"
      />

      <div id="wrapper">
        <AdminSidebar />

        <div id="content-wrapper" className="d-flex flex-column">
          <div id="content">
            <AdminTopbar />
            {children}
          </div>
          <AdminFooter />
        </div>
      </div>

      <a className="scroll-to-top rounded" href="#page-top">
        <i className="fas fa-angle-up"></i>
      </a>
    </div>
  );
}
