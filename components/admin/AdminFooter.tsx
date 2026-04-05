import React from "react";

export default function AdminFooter() {
  return (
    <footer className="sticky-footer bg-white">
      <div className="container my-auto">
        <div className="copyright text-center my-auto">
          <span>
            Copyright &copy; NextGen IT Academy {new Date().getFullYear()}
          </span>
        </div>
      </div>
    </footer>
  );
}
