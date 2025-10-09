"use client";

import React, { useState, useEffect } from "react";
import { db } from "../../../firebase";
import { doc, getDoc, deleteDoc, Timestamp } from "firebase/firestore";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  summary: string;
  intent: string;
  confidence: number;
  recommended_action: string;
  submittedAt: Timestamp;
  message: string;
}

// --- SVG ICONS ---
const UserIcon = () => (
  <svg
    className="w-5 h-5 text-slate-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);
const MailIcon = () => (
  <svg
    className="w-5 h-5 text-slate-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
    />
  </svg>
);
const PhoneIcon = () => (
  <svg
    className="w-5 h-5 text-slate-400"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
    />
  </svg>
);

interface PageProps {
  params: {
    id: string;
  };
}

const LeadDetailPage = ({ params }: PageProps) => {
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (params.id) {
      const fetchLead = async () => {
        try {
          const docRef = doc(db, "leadDetails", params.id);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            setLead({ id: docSnap.id, ...docSnap.data() } as Lead);
          } else {
            setError("No such lead found!");
          }
        } catch (err) {
          console.error("Error fetching lead:", err);
          setError("Failed to fetch lead details.");
        } finally {
          setLoading(false);
        }
      };

      fetchLead();
    }
  }, [params.id]);

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.8) return "text-green-500";
    if (confidence > 0.6) return "text-yellow-500";
    return "text-red-500";
  };

  const handleDelete = async () => {
    if (!lead) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this lead? This action cannot be undone."
    );

    if (confirmed) {
      setIsDeleting(true);
      try {
        await deleteDoc(doc(db, "leadDetails", lead.id));
        router.push("/dashboard");
      } catch (err) {
        console.error("Error deleting lead:", err);
        setError("Failed to delete lead. Please try again.");
      } finally {
        setIsDeleting(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading lead details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  if (!lead) return null;

  return (
    <div className="bg-slate-50 dark:bg-slate-900 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link
            href="/dashboard"
            className="text-blue-600 dark:text-blue-400 hover:underline"
          >
            &larr; Back to Dashboard
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-800 shadow-xl rounded-2xl overflow-hidden">
          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                {lead.name}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 sm:mt-0">
                Submitted on{" "}
                {lead.submittedAt?.toDate().toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>

            {/* Contact Info */}
            <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-6">
              <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">
                Contact Information
              </h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <MailIcon />
                  <span className="text-slate-800 dark:text-slate-200">
                    {lead.email}
                  </span>
                </div>
                {lead.phone && (
                  <div className="flex items-center gap-3">
                    <PhoneIcon />
                    <span className="text-slate-800 dark:text-slate-200">
                      {lead.phone}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* User Message */}
            {lead.message && (
              <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-6">
                <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">
                  User Message
                </h2>
                <div className="bg-slate-50 dark:bg-slate-900/70 p-4 rounded-lg">
                  <p className="text-slate-800 dark:text-slate-200 whitespace-pre-line">
                    {lead.message}
                  </p>
                </div>
              </div>
            )}

            {/* AI Analysis */}
            <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-6">
              <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">
                AI Analysis
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Summary Card */}
                <div className="bg-slate-50 dark:bg-slate-900/70 p-4 rounded-lg">
                  <h3 className="font-semibold text-slate-600 dark:text-slate-400 mb-2">
                    Summary
                  </h3>
                  <p className="text-slate-800 dark:text-slate-200">
                    {lead.summary}
                  </p>
                </div>
                {/* Details Card */}
                <div className="bg-slate-50 dark:bg-slate-900/70 p-4 rounded-lg space-y-4">
                  <div>
                    <h3 className="font-semibold text-slate-600 dark:text-slate-400">
                      Intent
                    </h3>
                    <p className="text-slate-800 dark:text-slate-200">
                      {lead.intent}
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-600 dark:text-slate-400">
                      Confidence Score
                    </h3>
                    <p
                      className={`text-xl font-bold ${getConfidenceColor(
                        lead.confidence
                      )}`}
                    >
                      {(lead.confidence * 100).toFixed(0)}%
                    </p>
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-600 dark:text-slate-400">
                      Recommended Action
                    </h3>
                    <p className="text-slate-800 dark:text-slate-200">
                      {lead.recommended_action}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-4">
                Actions
              </h2>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="bg-red-600 text-white font-semibold py-2 px-5 rounded-lg hover:bg-red-700 transition-colors disabled:bg-slate-400 dark:disabled:bg-slate-600 disabled:cursor-not-allowed"
              >
                {isDeleting ? "Deleting..." : "Delete Lead"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailPage;
