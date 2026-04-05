"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createEveLab } from "@/actions/evelab";

export default function NewEveLabForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const result = await createEveLab(formData);

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/core-panel/eve-labs");
    }
  }

  return (
    <div className="container-fluid">
      <div className="d-sm-flex align-items-center justify-content-between mb-4">
        <h1 className="h3 mb-0 text-gray-800">Upload New EVE-NG Lab</h1>
        <Link
          href="/core-panel/eve-labs"
          className="d-none d-sm-inline-block btn btn-sm btn-secondary shadow-sm"
        >
          <i className="fas fa-arrow-left fa-sm text-white-50"></i> Back to Labs
        </Link>
      </div>

      <div className="card shadow mb-4">
        <div className="card-header py-3">
          <h6 className="m-0 font-weight-bold text-primary">Lab Details</h6>
        </div>
        <div className="card-body">
          {error && <div className="alert alert-danger">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group mb-3">
              <label>Lab Title *</label>
              <input
                type="text"
                name="title"
                className="form-control"
                placeholder="e.g. Cisco CCNA Initial Configuration"
                required
              />
            </div>
            
            <div className="form-group mb-3">
              <label>Description</label>
              <textarea
                name="description"
                className="form-control"
                rows={3}
                placeholder="Brief guidelines or objectives..."
              />
            </div>

            <div className="form-group mb-3">
              <label>EVE-NG Topology File (.unl) *</label>
              <input
                type="file"
                name="unlFile"
                className="form-control"
                accept=".unl"
                required
              />
              <small className="text-muted">This file will be stored on the server for initialization.</small>
            </div>

            <div className="form-group mb-4">
              <label>Golden Config Folder Name</label>
              <input
                type="text"
                name="goldenFolder"
                className="form-control"
                placeholder="e.g. CCNA_Ilk_Imtahan_Cavablari"
              />
              <small className="text-muted">Reference the expected local folder inside `labs_golden_configs` directory.</small>
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary px-4">
              {loading ? "Uploading..." : "Save Lab"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
