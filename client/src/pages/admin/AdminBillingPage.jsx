import React, { useState } from "react";
import {
  IndianRupee,
  CreditCard,
  Building2,
  AlertCircle,
  Search,
  Download,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
  Edit3,
  Plus,
} from "lucide-react";

const ADMIN_STATS = [
  {
    label: "Monthly Recurring Revenue",
    value: "₹84,500",
    change: "+12.4% vs last month",
    icon: IndianRupee,
    colorClass: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400",
  },
  {
    label: "Active Paid Workspaces",
    value: "42",
    change: "6 new this week",
    icon: Building2,
    colorClass: "bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400",
  },
  {
    label: "Pending Invoices",
    value: "₹11,990",
    change: "4 due soon",
    icon: Clock,
    colorClass: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400",
  },
  {
    label: "Failed Payments",
    value: "2",
    change: "Action required",
    icon: AlertCircle,
    colorClass: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400",
  },
];

const INITIAL_SUBSCRIPTIONS = [
  {
    id: "INV-2026-1208",
    organization: "GEC Vaishali - CSE Dept",
    email: "tpo.cse@gecvaishali.ac.in",
    plan: "Department / Faculty",
    cycle: "Yearly",
    amount: 14999,
    status: "Paid",
    date: "22 Dec 2026",
  },
  {
    id: "INV-2026-1207",
    organization: "Research Group #14 (Batch 2027)",
    email: "team14@student.org",
    plan: "Researcher Pro",
    cycle: "Monthly",
    amount: 299,
    status: "Paid",
    date: "19 Dec 2026",
  },
  {
    id: "INV-2026-1206",
    organization: "MIT Muzaffarpur - AI Lab",
    email: "ailab@mitmuzaffarpur.org",
    plan: "Department / Faculty",
    cycle: "Monthly",
    amount: 1499,
    status: "Pending",
    date: "18 Dec 2026",
  },
  {
    id: "INV-2026-1205",
    organization: "Ritik & Team (Final Year)",
    email: "ritik.team@student.org",
    plan: "Researcher Pro",
    cycle: "Monthly",
    amount: 299,
    status: "Failed",
    date: "15 Dec 2026",
  },
];

const PLAN_CONFIGS = [
  { id: "student-free", name: "Student Starter", monthly: 0, yearly: 0, activeUsers: 184 },
  { id: "pro", name: "Researcher Pro", monthly: 299, yearly: 2499, activeUsers: 34 },
  { id: "faculty-dept", name: "Department / Faculty", monthly: 1499, yearly: 14999, activeUsers: 8 },
];

export default function AdminBillingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [subscriptions] = useState(INITIAL_SUBSCRIPTIONS);

  const filteredSubs = subscriptions.filter((sub) => {
    const matchesSearch =
      sub.organization.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const renderStatusBadge = (status) => {
    if (status === "Paid") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
          <CheckCircle2 className="w-3 h-3" /> Paid
        </span>
      );
    }
    if (status === "Pending") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
          <Clock className="w-3 h-3" /> Pending
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-400">
        <XCircle className="w-3 h-3" /> Failed
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Admin Billing Console
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Manage platform revenue, college/department subscriptions, and payment invoices.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-violet-600 hover:bg-violet-700 text-white shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create Invoice
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ADMIN_STATS.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {stat.label}
                  </span>
                  <div className={`p-2 rounded-xl ${stat.colorClass}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  {stat.change}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Plan Pricing Overview */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Platform Plans & Active Seats</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Total active workspaces: 226
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PLAN_CONFIGS.map((plan) => (
              <div
                key={plan.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex items-center justify-between"
              >
                <div>
                  <h3 className="text-sm font-semibold">{plan.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    ₹{plan.monthly}/mo · ₹{plan.yearly}/yr
                  </p>
                  <p className="text-xs font-medium text-violet-600 dark:text-violet-400 mt-1.5">
                    {plan.activeUsers} active users
                  </p>
                </div>
                <button
                  type="button"
                  title="Edit Plan"
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Subscriptions & Invoices Table */}
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                <CreditCard className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold">Recent Transactions & Invoices</h2>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search invoice, college..."
                  className="pl-9 pr-4 py-1.5 w-full sm:w-56 rounded-full text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                />
              </div>

              {/* Filter Pills */}
              <div className="inline-flex items-center p-1 rounded-full bg-slate-100 dark:bg-slate-800">
                {["All", "Paid", "Pending", "Failed"].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                      statusFilter === status
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Invoice ID</th>
                  <th className="py-2.5 px-4">Workspace / Organization</th>
                  <th className="py-2.5 px-4">Plan</th>
                  <th className="py-2.5 px-4">Amount</th>
                  <th className="py-2.5 px-4">Date</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 pl-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredSubs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                    >
                      No matching invoices found.
                    </td>
                  </tr>
                ) : (
                  filteredSubs.map((sub) => (
                    <tr
                      key={sub.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-3 pr-4 font-medium whitespace-nowrap">
                        {sub.id}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium whitespace-nowrap">
                          {sub.organization}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {sub.email}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span>{sub.plan}</span>
                        <span className="text-xs text-slate-400 ml-1">
                          ({sub.cycle})
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold whitespace-nowrap">
                        ₹{sub.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {sub.date}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {renderStatusBadge(sub.status)}
                      </td>
                      <td className="py-3 pl-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-400 hover:underline text-xs font-medium"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Receipt
                        </button>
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