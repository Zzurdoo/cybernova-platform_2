import React from "react";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

export default async function EveLabsListPage() {
  const labs = await prisma.eveLab.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container-fluid">
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">EVE-NG Topology Labs</h1>
        <Link
          href="/core-panel/eve-labs/new"
          className="d-none d-sm-inline-block btn btn-sm btn-primary shadow-sm"
        >
          <i className="fas fa-upload fa-sm text-white-50"></i> Upload New Lab
        </Link>
      </div>

      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">All Uploaded Labs</h6>
        </div>
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-bordered" width="100%" cellSpacing="0">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Description</th>
                  <th>.unl File</th>
                  <th>Golden Config Folder</th>
                  <th>Created At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {labs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center">
                      No Eve-NG labs found. Upload one to get started!
                    </td>
                  </tr>
                ) : (
                  labs.map((lab) => (
                    <tr key={lab.id}>
                      <td className="font-weight-bold">{lab.title}</td>
                      <td>{lab.description || "-"}</td>
                      <td>
                        {lab.unlFilePath ? (
                          <span className="badge badge-success">Uploaded</span>
                        ) : (
                          <span className="badge badge-danger">Missing</span>
                        )}
                      </td>
                      <td>
                        {lab.goldenFolder ? (
                          <span className="badge badge-info">{lab.goldenFolder}</span>
                        ) : (
                          <span className="badge badge-warning">None</span>
                        )}
                      </td>
                      <td>{lab.createdAt.toLocaleDateString()}</td>
                      <td>
                        <form
                          action={async () => {
                            "use server";
                            await prisma.eveLab.delete({ where: { id: lab.id } });
                            revalidatePath("/core-panel/eve-labs");
                          }}
                        >
                          <button type="submit" className="btn btn-sm btn-danger">
                            <i className="fas fa-trash"></i>
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
