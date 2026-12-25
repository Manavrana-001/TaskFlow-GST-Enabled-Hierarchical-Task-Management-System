"use client";

import { useEffect, useState } from "react";
import api from "@/lib/api";

function Section({ title, fields }) {
  return (
    <section className="border-t border-slate-200 p-6">
      <h3 className="font-semibold">{title}</h3>
      <dl className="mt-4 grid gap-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.label} className={field.wide ? "sm:col-span-2" : ""}>
            <dt className="text-sm text-slate-500">{field.label}</dt>
            <dd className="mt-1 break-words font-medium">{field.value || "N/A"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function CompanyDetails() {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchCompany() {
      try {
        const response = await api.get("/company/me");
        setCompany(response.data.company);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load company details.");
      } finally {
        setLoading(false);
      }
    }

    fetchCompany();
  }, []);

  if (loading) return <p className="p-6 text-center text-slate-500">Loading company details...</p>;
  if (error) return <p role="alert" className="p-6 text-center text-red-600">{error}</p>;
  if (!company) return <p className="p-6 text-center">Company details not found.</p>;

  const activities = Array.isArray(company.natureOfBusiness)
    ? company.natureOfBusiness
    : [company.natureOfBusiness].filter(Boolean);

  const registration = [
    { label: "Legal name", value: company.legalName },
    { label: "Trade name", value: company.tradeName },
    { label: "Business constitution", value: company.businessConstitution },
    { label: "Taxpayer type", value: company.taxpayerType },
    { label: "Registration date", value: company.registrationDate },
    { label: "E-invoice status", value: company.einvoiceStatus },
    { label: "Block status", value: company.blockStatus },
  ];

  const location = [
    { label: "Business address", value: company.address, wide: true },
    { label: "Pincode", value: company.pincode },
  ];

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 text-slate-900">
      <h1 className="text-2xl font-bold">Company Details</h1>
      <p className="mt-1 text-sm text-slate-500">Registered business information.</p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="p-6">
          <h2 className="text-xl font-bold">{company.tradeName || company.legalName || "Company"}</h2>
          <p className="mt-1 text-sm text-slate-500">GSTIN: {company.gstin || "N/A"}</p>

          <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
            <span className={`rounded-full px-3 py-1 ${company.gstVerified ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-800"}`}>
              GST {company.gstVerified ? "Verified" : "Not Verified"}
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-700">
              Status: {company.gstStatus || "N/A"}
            </span>
          </div>
        </div>

        <Section title="Registration" fields={registration} />
        <Section title="Address" fields={location} />

        <section className="border-t border-slate-200 p-6">
          <h3 className="font-semibold">Nature of business</h3>
          {activities.length > 0 ? (
            <ul className="mt-4 flex flex-wrap gap-2">
              {activities.map((activity) => (
                <li key={activity} className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm">
                  {activity}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">N/A</p>
          )}
        </section>
      </div>
    </div>
  );
}