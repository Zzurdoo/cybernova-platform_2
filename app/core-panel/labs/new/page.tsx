import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import GlobalNewLabForm from "./GlobalNewLabForm";

export const dynamic = "force-dynamic";

export default async function NewLabPage() {
  // Fetch all modules, including their course titles, for easy selection
  const modules = await prisma.module.findMany({
    select: {
      id: true,
      title: true,
      learningPath: {
        select: { title: true },
      },
    },
    orderBy: [{ learningPath: { title: "asc" } }, { order: "asc" }],
  });

  return (
    <div className="container-fluid">
      {/* Page Heading */}
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Assign New Lab / Lesson</h1>
        <Link
          href="/core-panel/labs"
          className="d-none d-sm-inline-block btn btn-sm btn-secondary shadow-sm"
        >
          <i className="fas fa-arrow-left fa-sm text-white-50"></i> Back to Labs
        </Link>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-8">
          <GlobalNewLabForm modules={modules} />
        </div>
      </div>
    </div>
  );
}
