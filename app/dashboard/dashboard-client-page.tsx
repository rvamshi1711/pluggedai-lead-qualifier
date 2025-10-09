"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { db } from "../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
} from "firebase/firestore";

interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  intent: string;
  confidence: number;
  submittedAt: Timestamp;
}

const PAGE_SIZE = 10;

const DashboardClientPage = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.8)
      return "bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300";
    if (confidence > 0.6)
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300";
    return "bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300";
  };

  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, "leadDetails"),
      orderBy("submittedAt", sortOrder)
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const leadsData: Lead[] = [];
      querySnapshot.forEach((doc) => {
        leadsData.push({ id: doc.id, ...doc.data() } as Lead);
      });
      setLeads(leadsData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [sortOrder]);

  const totalPages = Math.ceil(leads.length / PAGE_SIZE);
  const paginatedLeads = leads.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <p>Loading leads...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#0d0d0d] min-h-screen w-full flex flex-col items-center justify-center p-4 sm:p-6 md:p-12 font-sans relative overflow-hidden">
      {/* Leads Dashboard Section */}
      <div className="w-4/5">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-8">
          Leads Dashboard
        </h1>
        <div className="flex items-center justify-between mb-4">
          <button
            className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow hover:bg-indigo-700"
            onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
          >
            Sort by Date: {sortOrder === "desc" ? "Newest" : "Oldest"}
          </button>
          <div className="flex gap-2">
            <button
              className="px-3 py-1 bg-slate-200 dark:bg-slate-700 rounded text-slate-700 dark:text-slate-200"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </button>
            <span className="px-2 text-slate-700 dark:text-slate-300">
              Page {page} of {totalPages}
            </span>
            <button
              className="px-3 py-1 bg-slate-200 dark:bg-slate-700 rounded text-slate-700 dark:text-slate-200"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </button>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-800 shadow-xl rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider"
                  >
                    Contact
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider"
                  >
                    Intent
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider"
                  >
                    Confidence
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider"
                  >
                    Submitted
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                {paginatedLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <Link href={`/dashboard/lead/${lead.id}`}>
                        <div className="font-medium text-blue-600 dark:text-blue-400 hover:underline">
                          {lead.name}
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 dark:bg-blue-500/20 text-blue-800 dark:text-blue-300">
                        {lead.intent}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getConfidenceColor(
                          lead.confidence
                        )}`}
                      >
                        {(lead.confidence * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                      {lead.submittedAt?.toDate().toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardClientPage;
