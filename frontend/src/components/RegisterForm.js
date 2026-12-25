
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import api from "@/lib/api";

const GSTIN_PATTERN =
  "[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]";

const businessFields = [
  {
    name: "gstin",
    label: "GSTIN",
    maxLength: 15,
    pattern: GSTIN_PATTERN,
    title: "Enter a valid 15-character GSTIN",
  },
];

const adminFields = [
  {
    name: "adminName",
    label: "Your name",
    autoComplete: "name",
  },
  {
    name: "adminEmail",
    label: "Email",
    type: "email",
    autoComplete: "email",
  },
  {
    name: "password",
    label: "Password (at least 8 characters)",
    type: "password",
    minLength: 8,
    autoComplete: "new-password",
  },
  {
    name: "confirmPassword",
    label: "Confirm password",
    type: "password",
    autoComplete: "new-password",
  },
];

const emptyForm = {
  gstin: "",
  adminName: "",
  adminEmail: "",
  password: "",
  confirmPassword: "",
};

export default function RegisterForm() {
  const router = useRouter();
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [gstLoading, setGstLoading] = useState(false);

  const [verificationToken, setVerificationToken] = useState("");
  const [verifiedBusiness, setVerifiedBusiness] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;

    const newValue =
      name === "gstin" ? value.toUpperCase() : value;

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    if (name === "gstin") {
      setVerificationToken("");
      setVerifiedBusiness(null);
    }

    setError("");
  }

  async function handleVerifyGST() {
    setError("");

    if (!new RegExp(`^${GSTIN_PATTERN}$`).test(formData.gstin)) {
      setError("Please enter a valid 15-character GSTIN.");
      return;
    }

    try {
      setGstLoading(true);

      const response = await api.post("/gst/verify", {
        gstin: formData.gstin,
      });

      setVerificationToken(response.data.verificationToken);
      setVerifiedBusiness(response.data.business);

    } catch (err) {
      setVerificationToken("");
      setVerifiedBusiness(null);

      setError(
        err.response?.data?.message || "GST verification failed. Please try again."
      );
    } finally {
      setGstLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!verificationToken) {
      setError("Please verify your GSTIN before registering.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/register", {
        verificationToken,
        adminName: formData.adminName,
        adminEmail: formData.adminEmail.trim().toLowerCase(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      if (response.status === 201) {
        router.push("/login");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function renderField({ name, label, type = "text", ...rest }) {
    return (
      <div key={name}>
        <label
          htmlFor={name}
          className="mb-1 block text-sm font-medium text-slate-700"
        >
          {label}
        </label>

        <input
          id={name}
          name={name}
          type={type}
          value={formData[name]}
          onChange={handleChange}
          required
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-200"
          {...rest}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold">
        Register your business
      </h1>

      <p className="mt-1 text-sm text-slate-500">
        Create your company workspace and Admin account.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <fieldset className="space-y-4">
          <legend className="mb-3 font-semibold">
            Business details
          </legend>

          {businessFields.map(renderField)}

          <button
            type="button"
            onClick={handleVerifyGST}
            disabled={gstLoading || !!verificationToken}
            className="w-full rounded-lg border border-indigo-600 py-2.5 font-semibold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {gstLoading
              ? "Verifying GSTIN..."
              : verificationToken
                ? "GSTIN Verified"
                : "Verify GSTIN"}
          </button>

          {verifiedBusiness && (
            <div className="space-y-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm">
              <p className="font-semibold text-green-700">
                GSTIN verified successfully
              </p>

              <p>
                <strong>Legal name:</strong>{" "}
                {verifiedBusiness.legal_name || "N/A"}
              </p>

              <p>
                <strong>Trade name:</strong>{" "}
                {verifiedBusiness.trade_name || "N/A"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {verifiedBusiness.status || "N/A"}
              </p>

              <p>
                <strong>Address:</strong>{" "}
                {verifiedBusiness.address || "N/A"}
              </p>
            </div>
          )}
        </fieldset>

        <fieldset className="space-y-4 border-t border-slate-200 pt-5">
          <legend className="font-semibold">
            Admin account
          </legend>

          {adminFields.map(renderField)}
        </fieldset>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading || gstLoading || !verificationToken}
          className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Registering..." : "Register business"}
        </button>
      </form>

      <p className="mt-5 text-center text-sm text-slate-500">
        Already registered?{" "}
        <Link
          href="/login"
          className="font-semibold text-indigo-700 hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
