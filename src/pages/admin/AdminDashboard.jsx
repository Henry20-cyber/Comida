import React from "react";

export default function AdminDashboard() {
  return (
    <div>
      <div className="mb-[30px]">
        <h1 className="m-0 text-[28px] font-bold">
          Overview
        </h1>

        <p className="my-4 text-[#776b63]">
          Here's what's happening across Comida.
        </p>
      </div>

      <div className="rounded-[14px] border border-[#eae2da] bg-white p-[25px]">
        <h2 className="my-[19.92px] text-[24px] font-bold">Welcome to Comida.</h2>

        <p className="my-4 text-[#776b63]">
          Your marketplace administration workspace is ready.
        </p>

        <p className="my-[13px] text-[13px] text-[#776b63]">
          Your vendor, menu, order and dispatch operations
          will appear here as we connect each module.
        </p>
      </div>
    </div>
  );
}
