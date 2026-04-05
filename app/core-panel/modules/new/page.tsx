import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import GlobalNewModuleForm from "./GlobalNewModuleForm";

export const dynamic = "force-dynamic";

export default async function NewModulePage() {
  // Fetch all courses so the admin can pick which course this new module belongs to
  const courses = await prisma.learningPath.findMany({
    select: { id: true, title: true },
    orderBy: { title: "asc" },
  });

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Add New Module</h1>
        <Link
          href="/core-panel/modules"
          className="d-none d-sm-inline-block btn btn-sm btn-secondary shadow-sm"
        >
          <i className="fas fa-arrow-left fa-sm text-white-50"></i> Back to
          Modules
        </Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-6">
          <GlobalNewModuleForm courses={courses} />
        </div>
      </div>
    </div>
  );
}
