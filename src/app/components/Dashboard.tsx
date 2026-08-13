import React, { useState } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  RefreshCw, 
  Calendar as CalendarIcon, 
  Download, 
  Search, 
  AlertTriangle, 
  Cpu, 
  Database, 
  Activity, 
  TrendingUp, 
  Inbox, 
  Filter, 
  DollarSign, 
  ShieldCheck, 
  Sparkles 
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";
import { cn } from "./ui/utils";
import { PageHeader } from "./hb/listing/PageHeader";
import { SunburstChartCard, SunburstNode } from "./SunburstChartCard";
import { toast } from "sonner";

// ==========================================
// 1. TYPES & MOCK DATA DEFINITIONS
// ==========================================

export type DashboardState = 'normal' | 'loading' | 'empty' | 'error';
export type DashboardTab = 'overview' | 'spend' | 'requests' | 'tokens' | 'reliability' | 'capacity';

// KPI Metrics Mock Data (User Scoped)
const overviewKpis = [
  { id: 'spend', title: 'Total Spend', value: '$142.50', change: '+12.4%', trend: 'up', sparkline: [18, 22, 28, 35, 42, 60, 142.5], desc: 'vs last month' },
  { id: 'requests', title: 'Total Requests', value: '14,250', change: '+8.4%', trend: 'up', sparkline: [1000, 1500, 2200, 4500, 8900, 12200, 14250], desc: 'vs last week' },
  { id: 'success_rate', title: 'Success Rate', value: '99.2%', change: '+0.4%', trend: 'up', sparkline: [98.5, 98.8, 99.0, 98.9, 99.1, 99.2, 99.2], desc: '30-day average' },
  { id: 'latency', title: 'Average Latency', value: '124 ms', change: '-12ms', trend: 'down', sparkline: [142, 138, 135, 130, 126, 125, 124], desc: 'Gateway response time' },
  { id: 'tokens', title: 'Total Tokens', value: '382,900', change: '+18.6%', trend: 'up', sparkline: [40, 80, 120, 180, 260, 310, 382.9], desc: 'Prompt + Completion' },
  { id: 'active_keys', title: 'Assigned Virtual Keys', value: '2 Keys', change: 'Active', trend: 'up', sparkline: [1, 1, 1, 2, 2, 2, 2], desc: 'In production' },
  { id: 'tpm_peak', title: 'TPM Peak Throughput', value: '42.5k', change: 'Normal', trend: 'up', sparkline: [20, 25, 30, 38, 40, 42, 42.5], desc: 'Tokens / min peak' },
  { id: 'throttle_risk', title: 'Throttle Risk', value: '0 Event', change: 'Low Risk', trend: 'down', sparkline: [0, 0, 1, 0, 0, 0, 0], desc: 'No breaches' },
];

// Recharts Datasets (User Scoped Data)
const monthlyTrend = [
  { name: 'Jan', revenue: 140, users: 1200, budget: 500, tokens: 28000 },
  { name: 'Feb', revenue: 190, users: 1800, budget: 500, tokens: 39000 },
  { name: 'Mar', revenue: 240, users: 2400, budget: 500, tokens: 52000 },
  { name: 'Apr', revenue: 310, users: 3900, budget: 500, tokens: 78000 },
  { name: 'May', revenue: 420, users: 5800, budget: 500, tokens: 110000 },
  { name: 'Jun', revenue: 580, users: 8900, budget: 500, tokens: 180000 },
  { name: 'Jul', revenue: 890, users: 11200, budget: 500, tokens: 260000 },
  { name: 'Aug', revenue: 1150, users: 14250, budget: 500, tokens: 382900 },
];

const modelUsageDistribution = [
  { model: 'gpt-4o', requests: 9260, spend: 92.60, color: '#3b82f6' },
  { model: 'claude-3-5-sonnet', requests: 3560, spend: 35.60, color: '#8b5cf6' },
  { model: 'gemini-2.5-flash', requests: 1430, spend: 14.30, color: '#10b981' },
];

const tokenSplitData = [
  { name: 'Mon', prompt: 14000, completion: 28000 },
  { name: 'Tue', prompt: 18000, completion: 36000 },
  { name: 'Wed', prompt: 22000, completion: 44000 },
  { name: 'Thu', prompt: 19000, completion: 38000 },
  { name: 'Fri', prompt: 31000, completion: 62000 },
  { name: 'Sat', prompt: 8000, completion: 16000 },
  { name: 'Sun', prompt: 6000, completion: 12000 },
];

const reliabilityPerformance = [
  { time: '00:00', success: 99.8, failure: 0.2, latency: 120 },
  { time: '04:00', success: 99.9, failure: 0.1, latency: 118 },
  { time: '08:00', success: 99.1, failure: 0.9, latency: 132 },
  { time: '12:00', success: 98.8, failure: 1.2, latency: 140 },
  { time: '16:00', success: 99.4, failure: 0.6, latency: 126 },
  { time: '20:00', success: 99.7, failure: 0.3, latency: 122 },
];

const capacityMetrics = [
  { time: '00:00', tpm: 12000, rpm: 120 },
  { time: '04:00', tpm: 8000, rpm: 80 },
  { time: '08:00', tpm: 28000, rpm: 280 },
  { time: '12:00', tpm: 42500, rpm: 420 },
  { time: '16:00', tpm: 34000, rpm: 340 },
  { time: '20:00', tpm: 22000, rpm: 220 },
];

// Data Table Mock Rows for User Requests
const userRequestRows = [
  { id: 'req-9021-f3a', key: 'prod-ai-service', model: 'gpt-4o', provider: 'OpenAI', tokens: '2,450', cost: '$0.024', date: 'Jul 31, 2026 14:20', status: 'completed', latency: '124 ms' },
  { id: 'req-9022-8b1', key: 'prod-ai-service', model: 'claude-3-5-sonnet', provider: 'Anthropic', tokens: '1,120', cost: '$0.012', date: 'Jul 30, 2026 18:45', status: 'completed', latency: '95 ms' },
  { id: 'req-9023-99a', key: 'qa-regression-sandbox', model: 'gemini-2.5-flash', provider: 'Google', tokens: '890', cost: '$0.004', date: 'Jul 29, 2026 12:42', status: 'completed', latency: '88 ms' },
  { id: 'req-9024-c10', key: 'prod-ai-service', model: 'gpt-4o', provider: 'OpenAI', tokens: '3,800', cost: '$0.038', date: 'Jul 28, 2026 09:15', status: 'completed', latency: '142 ms' },
  { id: 'req-9025-a4b', key: 'qa-regression-sandbox', model: 'gpt-4o', provider: 'OpenAI', tokens: '0', cost: '$0.000', date: 'Jul 27, 2026 21:22', status: 'failed', latency: '0 ms' },
  { id: 'req-9026-d99', key: 'prod-ai-service', model: 'claude-3-5-sonnet', provider: 'Anthropic', tokens: '1,950', cost: '$0.019', date: 'Jul 26, 2026 16:10', status: 'completed', latency: '110 ms' },
];

// User Virtual Keys Table Rows
const userVirtualKeyRows = [
  { alias: 'prod-ai-service', keyId: '51236037...', model: 'gpt-4o, claude-3-5-sonnet', budget: '$500.00', spend: '$142.50', progress: 28.5, status: 'Active', tpm: '100,000', rpm: '1,000' },
  { alias: 'qa-regression-sandbox', keyId: '9b8a7c6d...', model: 'gpt-4o, llama-3-70b', budget: '$100.00', spend: '$100.00', progress: 100.0, status: 'Expired', tpm: '20,000', rpm: '200' },
];

// Hierarchical Spend Data for Sunburst Chart Card
const userBudgetHierarchyData: SunburstNode = {
  name: "User AI Spend",
  children: [
    {
      name: "prod-ai-service",
      color: "#3b82f6",
      children: [
        {
          name: "OpenAI gpt-4o",
          children: [
            { name: "Completions", value: 65000 },
            { name: "Embeddings", value: 15000 }
          ]
        },
        {
          name: "Anthropic Claude",
          children: [
            { name: "Claude 3.5 Sonnet", value: 35000 }
          ]
        }
      ]
    },
    {
      name: "qa-regression-sandbox",
      color: "#10b981",
      children: [
        {
          name: "Google Gemini",
          children: [
            { name: "Gemini 2.5 Flash", value: 14300 }
          ]
        },
        {
          name: "Meta Llama",
          children: [
            { name: "Llama 3 70B", value: 13200 }
          ]
        }
      ]
    }
  ]
};

// ==========================================
// 2. HELPER COMPONENTS & SKELETON LOADERS
// ==========================================

function Sparkline({ data, trend }: { data: number[]; trend: string }) {
  const width = 120;
  const height = 36;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min === 0 ? 1 : max - min;
  
  const points = data.map((val, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((val - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const strokeColor = trend === 'up' 
    ? 'stroke-success-500 dark:stroke-success-400' 
    : 'stroke-error-500 dark:stroke-error-400';

  return (
    <div className="h-9 w-24">
      <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${width} ${height}`}>
        <polyline
          fill="none"
          className={cn(strokeColor, "transition-all duration-200 group-hover:stroke-width-2.5")}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    </div>
  );
}

interface StateWrapperProps {
  state: DashboardState;
  loadingView?: React.ReactNode;
  emptyView?: React.ReactNode;
  errorView?: React.ReactNode;
  onRetry?: () => void;
  children: React.ReactNode;
}

function StateWrapper({
  state,
  loadingView,
  emptyView,
  errorView,
  onRetry,
  children
}: StateWrapperProps) {
  if (state === 'loading') {
    return <>{loadingView}</>;
  }
  if (state === 'empty') {
    return (
      <>{emptyView || (
        <Card className="min-h-[220px] flex flex-col items-center justify-center text-center p-6 border-dashed border-neutral-300 dark:border-neutral-800">
          <Inbox className="w-10 h-10 text-neutral-400 mb-3 stroke-[1.2]" />
          <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">No Data Available</h4>
          <p className="text-xs text-neutral-500 mt-1 max-w-[260px]">There is no analytics matching this period.</p>
        </Card>
      )}</>
    );
  }
  if (state === 'error') {
    return (
      <>{errorView || (
        <Card className="min-h-[220px] flex flex-col items-center justify-center text-center p-6 border-error-100 dark:border-error-950/20 bg-error-50/10">
          <AlertTriangle className="w-10 h-10 text-error-500 mb-3 stroke-[1.2]" />
          <h4 className="text-sm font-semibold text-neutral-800 dark:text-neutral-200">Execution Error</h4>
          <p className="text-xs text-neutral-500 mt-1 max-w-[260px] mb-4">Could not load dashboard data logs.</p>
          <Button size="sm" onClick={onRetry} variant="outline" className="border-error-200 text-error-600 hover:bg-error-50 dark:hover:bg-error-950/30 active:scale-95 transition-all">
            Retry Connection
          </Button>
        </Card>
      )}</>
    );
  }
  return <>{children}</>;
}

const KpiSkeleton = () => (
  <Card className="p-5 flex flex-col gap-3">
    <div className="flex justify-between items-center">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-6 w-6 rounded-md" />
    </div>
    <div className="flex items-end justify-between mt-2">
      <div className="space-y-2">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-3 w-16" />
      </div>
      <Skeleton className="h-9 w-20" />
    </div>
  </Card>
);

const ChartSkeleton = () => (
  <Card className="p-6 flex flex-col gap-4">
    <div className="flex justify-between items-center border-b border-neutral-100 dark:border-neutral-800 pb-3">
      <div className="space-y-1">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-48" />
      </div>
      <Skeleton className="h-8 w-8 rounded-md" />
    </div>
    <div className="h-[280px] w-full flex items-end justify-between gap-3 px-2 pt-6">
      <Skeleton className="h-[40%] w-[8%] rounded-sm" />
      <Skeleton className="h-[65%] w-[8%] rounded-sm" />
      <Skeleton className="h-[30%] w-[8%] rounded-sm" />
      <Skeleton className="h-[85%] w-[8%] rounded-sm" />
      <Skeleton className="h-[50%] w-[8%] rounded-sm" />
      <Skeleton className="h-[75%] w-[8%] rounded-sm" />
      <Skeleton className="h-[60%] w-[8%] rounded-sm" />
      <Skeleton className="h-[90%] w-[8%] rounded-sm" />
    </div>
  </Card>
);

const TableSkeleton = () => (
  <Card className="p-6 flex flex-col gap-4">
    <div className="flex justify-between items-center border-b border-neutral-100 dark:border-neutral-800 pb-4">
      <Skeleton className="h-5 w-36" />
      <Skeleton className="h-9 w-48" />
    </div>
    <div className="space-y-3">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  </Card>
);

// Custom Tooltip Formatter for Recharts
const CustomChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 shadow-lg text-xs space-y-1 z-50">
        <div className="font-bold text-neutral-900 dark:text-white border-b border-neutral-100 dark:border-neutral-800 pb-1 mb-1">
          {label}
        </div>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
              {entry.name || entry.dataKey}:
            </span>
            <span className="font-mono font-bold text-neutral-900 dark:text-white">
              {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

// ==========================================
// 3. MAIN USER DASHBOARD COMPONENT
// ==========================================

export default function Dashboard() {
  const [state, setState] = useState<DashboardState>('normal');
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  
  // Filter States (User Scoped)
  const [filterTeam, setFilterTeam] = useState('All');
  const [filterKey, setFilterKey] = useState('All');
  const [filterModel, setFilterModel] = useState('All');
  const [filterProvider, setFilterProvider] = useState('All');
  const [dateRange, setDateRange] = useState('30-days');

  const handleRetry = () => {
    setState('loading');
    setTimeout(() => {
      setState('normal');
      toast.success("Dashboard metrics synced successfully!");
    }, 1000);
  };

  const handleExport = () => {
    toast.success("Exported dashboard metrics report to CSV!");
  };

  return (
    <div className="p-6 bg-neutral-50 dark:bg-neutral-950 min-h-screen transition-colors duration-200">
      <div className="max-w-[100%] mx-auto space-y-6">

        {/* ================= 1. PAGE HEADER & REALTIME STATE MANAGER ================= */}
        <PageHeader
          pageId="dashboard"
          action="list"
          subtitle="Real-time AI gateway metrics, observability, cost analytics, and performance tracing for your assigned resources."
        >
          <div className="flex flex-wrap items-center gap-3">
            {/* Realtime State Toggler */}
            <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800/80 p-1 rounded-lg border border-neutral-200 dark:border-neutral-800 shadow-2xs">
              <span className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 px-2 select-none">State:</span>
              {(['normal', 'loading', 'empty', 'error'] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setState(s)}
                  className={cn(
                    "px-3 py-1 text-xs font-semibold rounded-md transition-all duration-150 capitalize cursor-pointer active:scale-95 select-none",
                    state === s
                      ? "bg-white dark:bg-neutral-900 shadow-sm text-neutral-900 dark:text-white font-bold"
                      : "text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300 hover:bg-neutral-200/50 dark:hover:bg-neutral-700/50"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Sync & Export */}
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleExport} 
                className="h-9 text-xs border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 active:scale-95 transition-all duration-150 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 mr-2 text-neutral-500 group-hover:text-neutral-900" />
                Export
              </Button>

              <Button 
                size="sm" 
                className="h-9 text-xs bg-primary-600 hover:bg-primary-700 text-white dark:bg-primary-500 dark:hover:bg-primary-600 active:scale-95 transition-all duration-150 cursor-pointer" 
                onClick={handleRetry}
              >
                <RefreshCw className={cn("w-3.5 h-3.5 mr-2", state === 'loading' && "animate-spin")} />
                Sync
              </Button>
            </div>
          </div>
        </PageHeader>

        {/* ================= 2. USER PERMISSION SCOPED FILTERS BAR ================= */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-xl p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs transition-all duration-200 hover:border-neutral-300 dark:hover:border-neutral-700">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 text-neutral-500 font-semibold pr-2 border-r border-neutral-200 dark:border-neutral-800">
              <Filter className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
              <span>Filters:</span>
            </div>

            {/* Team Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 font-medium">Team:</span>
              <select
                value={filterTeam}
                onChange={(e) => setFilterTeam(e.target.value)}
                className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 hover:border-primary-400 dark:hover:border-primary-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-all duration-200 outline-none cursor-pointer"
              >
                <option value="All">All Accessible Teams</option>
                <option value="Sales Team">Sales Team</option>
                <option value="AI Research">AI Research</option>
              </select>
            </div>

            {/* Virtual Key Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 font-medium">Virtual Key:</span>
              <select
                value={filterKey}
                onChange={(e) => setFilterKey(e.target.value)}
                className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 hover:border-primary-400 dark:hover:border-primary-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-all duration-200 outline-none cursor-pointer"
              >
                <option value="All">All Virtual Keys</option>
                <option value="prod-ai-service">prod-ai-service</option>
                <option value="qa-regression-sandbox">qa-regression-sandbox</option>
              </select>
            </div>

            {/* Model Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 font-medium">Model:</span>
              <select
                value={filterModel}
                onChange={(e) => setFilterModel(e.target.value)}
                className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 hover:border-primary-400 dark:hover:border-primary-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-all duration-200 outline-none cursor-pointer"
              >
                <option value="All">All Permitted Models</option>
                <option value="gpt-4o">gpt-4o</option>
                <option value="claude-3-5-sonnet">claude-3-5-sonnet</option>
                <option value="gemini-2.5-flash">gemini-2.5-flash</option>
              </select>
            </div>

            {/* Provider Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 font-medium">Provider:</span>
              <select
                value={filterProvider}
                onChange={(e) => setFilterProvider(e.target.value)}
                className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 hover:border-primary-400 dark:hover:border-primary-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-all duration-200 outline-none cursor-pointer"
              >
                <option value="All">All Providers</option>
                <option value="OpenAI">OpenAI</option>
                <option value="Anthropic">Anthropic</option>
                <option value="Google">Google / Gemini</option>
              </select>
            </div>
          </div>

          {/* Time Range Selector */}
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 hover:border-primary-400 dark:hover:border-primary-600 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 rounded-lg px-3 py-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 transition-all duration-200 outline-none cursor-pointer"
            >
              <option value="today">Today</option>
              <option value="7-days">Last 7 Days</option>
              <option value="30-days">Last 30 Days</option>
              <option value="90-days">Last 90 Days</option>
            </select>
          </div>
        </div>

        {/* ================= 3. TOP DASHBOARD NAVIGATION TABS (6 TABS) ================= */}
        <div className="border-b border-neutral-200 dark:border-neutral-800 flex items-center gap-3 text-xs font-medium overflow-x-auto pb-1">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboardIcon },
            { id: 'spend', label: 'Spend & Budget', icon: DollarSign },
            { id: 'requests', label: 'Requests', icon: Activity },
            { id: 'tokens', label: 'Tokens', icon: Database },
            { id: 'reliability', label: 'Reliability', icon: ShieldCheck },
            { id: 'capacity', label: 'Capacity', icon: Cpu },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as DashboardTab)}
                className={cn(
                  "px-3.5 py-2 font-semibold rounded-lg transition-all duration-200 flex items-center gap-2 whitespace-nowrap cursor-pointer select-none",
                  isActive
                    ? "bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 border border-primary-200 dark:border-primary-800/60 font-bold shadow-2xs"
                    : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800"
                )}
              >
                <Icon className={cn("w-4 h-4 transition-transform duration-150", isActive ? "text-primary-600 dark:text-primary-400 scale-110" : "text-neutral-400")} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: OVERVIEW TAB                                                       */}
        {/* ========================================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fadeIn">
            {/* 8 KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {overviewKpis.map((kpi) => (
                <StateWrapper
                  key={kpi.id}
                  state={state}
                  loadingView={<KpiSkeleton />}
                  emptyView={
                    <Card className="p-5 flex flex-col justify-center min-h-[116px] border-dashed border-neutral-200 dark:border-neutral-800">
                      <div className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">{kpi.title}</div>
                      <div className="text-xs text-neutral-400 mt-2">No tracking records</div>
                    </Card>
                  }
                  errorView={
                    <Card className="p-5 flex flex-col justify-center min-h-[116px] border-error-100 bg-error-50/5">
                      <div className="text-[11px] font-bold text-error-500 uppercase tracking-wider flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Load Error
                      </div>
                      <div className="text-xs text-neutral-500 mt-2">Metric payload failed</div>
                    </Card>
                  }
                >
                  <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 transition-all duration-200 hover:shadow-md hover:border-primary-300 dark:hover:border-primary-700 hover:-translate-y-0.5 cursor-pointer group relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div className="text-xs font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
                        {kpi.title}
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-neutral-50 dark:bg-neutral-800 border border-neutral-100 dark:border-neutral-700 flex items-center justify-center text-neutral-500 group-hover:bg-primary-50 dark:group-hover:bg-primary-950/50 group-hover:text-primary-600 dark:group-hover:text-primary-400 group-hover:border-primary-200 dark:group-hover:border-primary-800 group-hover:scale-110 transition-all duration-200">
                        {kpi.trend === 'up' ? <TrendingUp className="w-4 h-4 text-success-600 group-hover:scale-110 transition-transform" /> : <TrendingUp className="w-4 h-4 text-error-500 rotate-90 group-hover:scale-110 transition-transform" />}
                      </div>
                    </div>

                    <div className="flex items-end justify-between mt-4">
                      <div className="space-y-1">
                        <div className="text-2xl font-bold text-neutral-900 dark:text-white tracking-tight group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                          {kpi.value}
                        </div>
                        <div className="flex items-center gap-1 text-[11px]">
                          <span className={cn(
                            "font-semibold flex items-center",
                            kpi.trend === 'up' ? "text-success-600 dark:text-success-400" : "text-error-600 dark:text-error-400"
                          )}>
                            {kpi.change}
                          </span>
                          <span className="text-neutral-400 font-medium">
                            {kpi.desc}
                          </span>
                        </div>
                      </div>
                      <Sparkline data={kpi.sparkline} trend={kpi.trend} />
                    </div>
                  </Card>
                </StateWrapper>
              ))}
            </div>

            {/* Primary Charts (Area & Line) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StateWrapper state={state} loadingView={<ChartSkeleton />}>
                <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 transition-all duration-200 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700">
                  <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6 flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Spend & Billing Distribution</CardTitle>
                      <CardDescription className="text-xs text-neutral-500">Monthly AI spend tracked for your assigned keys.</CardDescription>
                    </div>
                  </CardHeader>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                        <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area type="monotone" dataKey="revenue" name="Spend ($)" stroke="#3b82f6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRev)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </StateWrapper>

              <StateWrapper state={state} loadingView={<ChartSkeleton />}>
                <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 transition-all duration-200 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700">
                  <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6 flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Request Volume Growth</CardTitle>
                      <CardDescription className="text-xs text-neutral-500">Cumulative API request volume executed by user.</CardDescription>
                    </div>
                  </CardHeader>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                        <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Line type="monotone" dataKey="users" name="Requests" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 7, strokeWidth: 2 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </StateWrapper>
            </div>

            {/* Sunburst Hierarchical Spend Distribution */}
            <SunburstChartCard
              title="Hierarchical Spend Distribution"
              description="Interactive enterprise budget allocations drill-down and segment share analysis."
              data={userBudgetHierarchyData}
              state={state}
              onRefresh={handleRetry}
            />

            {/* Audit Transactions Table */}
            <StateWrapper state={state} loadingView={<TableSkeleton />}>
              <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 transition-all duration-200 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700">
                <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6 flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">User Request Log Ledger</CardTitle>
                    <CardDescription className="text-xs text-neutral-500">Recent AI request executions and cost metrics.</CardDescription>
                  </div>
                </CardHeader>

                <div className="overflow-x-auto border border-neutral-200 dark:border-neutral-800 rounded-lg">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-semibold select-none">
                        <th className="px-4 py-3">Request ID</th>
                        <th className="px-4 py-3">Virtual Key</th>
                        <th className="px-4 py-3">Model</th>
                        <th className="px-4 py-3">Tokens</th>
                        <th className="px-4 py-3">Cost</th>
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 text-neutral-800 dark:text-neutral-200 bg-white dark:bg-neutral-900">
                      {userRequestRows.map((row) => (
                        <tr key={row.id} className="hover:bg-primary-50/40 dark:hover:bg-primary-950/20 transition-colors duration-150 cursor-pointer group">
                          <td className="px-4 py-3 font-mono font-semibold text-neutral-600 dark:text-neutral-400 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{row.id}</td>
                          <td className="px-4 py-3 font-semibold group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">{row.key}</td>
                          <td className="px-4 py-3 font-mono">{row.model}</td>
                          <td className="px-4 py-3 font-mono">{row.tokens}</td>
                          <td className="px-4 py-3 font-bold text-emerald-600">{row.cost}</td>
                          <td className="px-4 py-3 text-neutral-500">{row.date}</td>
                          <td className="px-4 py-3">
                            <span className={cn(
                              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-semibold uppercase group-hover:scale-105 transition-transform duration-150",
                              row.status === 'completed' 
                                ? 'bg-success-50/55 border-success-200 text-success-700 dark:bg-success-950/20 dark:border-success-800 dark:text-success-400'
                                : 'bg-error-50/55 border-error-200 text-error-700 dark:bg-error-950/20 dark:border-error-800 dark:text-error-400'
                            )}>
                              <span className={cn("w-1.5 h-1.5 rounded-full", row.status === 'completed' ? 'bg-success-500' : 'bg-error-500')} />
                              {row.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </StateWrapper>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: SPEND & BUDGET TAB                                                 */}
        {/* ========================================================================= */}
        {activeTab === 'spend' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Current Spend</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">$142.50</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-1">28.5% of $500 cap</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Monthly Budget Cap</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">$500.00</div>
                <div className="text-[11px] text-neutral-400 mt-1">Resets 1st of month</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Remaining Budget</div>
                <div className="text-2xl font-bold font-mono text-emerald-600 mt-2">$357.50</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-1">71.5% available</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-amber-300 dark:hover:border-amber-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Soft Cap Alert Threshold</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">80.0%</div>
                <div className="text-[11px] text-neutral-400 mt-1">Notify at $400.00</div>
              </Card>
            </div>

            {/* Cumulative Spend Trend & Model Cost Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StateWrapper state={state} loadingView={<ChartSkeleton />}>
                <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
                  <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                    <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Cumulative Monthly Spend Trend</CardTitle>
                    <CardDescription className="text-xs text-neutral-500">Tracked spend progression against monthly budget threshold.</CardDescription>
                  </CardHeader>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                        <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Area type="monotone" dataKey="revenue" name="Spend ($)" stroke="#10b981" strokeWidth={2.5} fill="#10b981" fillOpacity={0.15} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </StateWrapper>

              <StateWrapper state={state} loadingView={<ChartSkeleton />}>
                <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
                  <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                    <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Spend Breakdown by Model</CardTitle>
                    <CardDescription className="text-xs text-neutral-500">Proportional spend across permitted AI models.</CardDescription>
                  </CardHeader>
                  <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={modelUsageDistribution} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                        <XAxis dataKey="model" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                        <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                        <Tooltip content={<CustomChartTooltip />} />
                        <Bar dataKey="spend" name="Spend ($)" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={32} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </StateWrapper>
            </div>

            {/* Virtual Key Budget Consumption Table */}
            <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
              <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Assigned Virtual Key Budget Caps</CardTitle>
                <CardDescription className="text-xs text-neutral-500">Per-key budget allocations and consumption rates.</CardDescription>
              </CardHeader>
              <div className="overflow-x-auto border border-neutral-200 dark:border-neutral-800 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-semibold select-none">
                      <th className="px-4 py-3">Key Alias</th>
                      <th className="px-4 py-3">Key ID</th>
                      <th className="px-4 py-3">Assigned Models</th>
                      <th className="px-4 py-3">Budget Cap</th>
                      <th className="px-4 py-3">Current Spend</th>
                      <th className="px-4 py-3">Usage %</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 bg-white dark:bg-neutral-900">
                    {userVirtualKeyRows.map((k) => (
                      <tr key={k.alias} className="hover:bg-primary-50/40 dark:hover:bg-primary-950/20 transition-colors duration-150 cursor-pointer group">
                        <td className="px-4 py-3 font-semibold group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{k.alias}</td>
                        <td className="px-4 py-3 font-mono text-neutral-500">{k.keyId}</td>
                        <td className="px-4 py-3 text-neutral-500">{k.model}</td>
                        <td className="px-4 py-3 font-mono">{k.budget}</td>
                        <td className="px-4 py-3 font-mono font-bold text-emerald-600">{k.spend}</td>
                        <td className="px-4 py-3 font-mono">{k.progress}%</td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-bold border group-hover:scale-105 transition-transform duration-150 inline-block",
                            k.status === 'Active' ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-neutral-100 text-neutral-600 border-neutral-200"
                          )}>
                            {k.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: REQUESTS TAB                                                       */}
        {/* ========================================================================= */}
        {activeTab === 'requests' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-primary-300 dark:hover:border-primary-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Total Requests</div>
                <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-2">14,250</div>
                <div className="text-[11px] text-success-600 font-medium mt-1">+8.4% this week</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Success Rate</div>
                <div className="text-2xl font-bold text-emerald-600 mt-2">99.2%</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-1">14,136 successful</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Average Latency</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">124 ms</div>
                <div className="text-[11px] text-success-600 font-medium mt-1">-12ms optimization</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Peak RPS</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">142 req/s</div>
                <div className="text-[11px] text-neutral-400 mt-1">Peak throughput</div>
              </Card>
            </div>

            {/* Request Volume & Status Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200 lg:col-span-2">
                <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                  <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">API Request Throughput (Reqs/min)</CardTitle>
                  <CardDescription className="text-xs text-neutral-500">24-hour request traffic volume curve.</CardDescription>
                </CardHeader>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={capacityMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                      <XAxis dataKey="time" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Area type="monotone" dataKey="rpm" name="RPM" stroke="#3b82f6" strokeWidth={2.5} fill="#3b82f6" fillOpacity={0.15} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
                <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                  <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Request Status Breakdown</CardTitle>
                  <CardDescription className="text-xs text-neutral-500">Success vs Failure proportion.</CardDescription>
                </CardHeader>
                <div className="h-[180px] w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Success (99.2%)', value: 14136, color: '#10b981' },
                          { name: 'Failure (0.8%)', value: 114, color: '#ef4444' }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={65}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        <Cell fill="#10b981" />
                        <Cell fill="#ef4444" />
                      </Pie>
                      <Tooltip content={<CustomChartTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-2 pt-2 border-t border-neutral-100 text-xs">
                  <div className="flex justify-between font-semibold"><span className="text-emerald-600">Successful:</span><span>14,136</span></div>
                  <div className="flex justify-between font-semibold"><span className="text-rose-600">Failed / Errors:</span><span>114</span></div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: TOKENS TAB                                                         */}
        {/* ========================================================================= */}
        {activeTab === 'tokens' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Total Tokens</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">382,900</div>
                <div className="text-[11px] text-success-600 font-medium mt-1">+18.6% this month</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Prompt Tokens</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">124,500</div>
                <div className="text-[11px] text-neutral-400 mt-1">32.5% of total</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-purple-300 dark:hover:border-purple-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Completion Tokens</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">258,400</div>
                <div className="text-[11px] text-neutral-400 mt-1">67.5% of total</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Avg Tokens / Request</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">27 Tokens</div>
                <div className="text-[11px] text-neutral-400 mt-1">Efficiency metric</div>
              </Card>
            </div>

            {/* Token Consumption & Split */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
                <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                  <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Token Consumption Over Time</CardTitle>
                  <CardDescription className="text-xs text-neutral-500">Cumulative token throughput curve.</CardDescription>
                </CardHeader>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                      <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Area type="monotone" dataKey="tokens" name="Tokens" stroke="#8b5cf6" strokeWidth={2.5} fill="#8b5cf6" fillOpacity={0.15} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
                <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                  <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Prompt vs Completion Token Split</CardTitle>
                  <CardDescription className="text-xs text-neutral-500">Daily breakdown of prompt input vs output completion tokens.</CardDescription>
                </CardHeader>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tokenSplitData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                      <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Bar dataKey="prompt" name="Prompt Tokens" stackId="a" fill="#3b82f6" barSize={24} />
                      <Bar dataKey="completion" name="Completion Tokens" stackId="a" fill="#8b5cf6" radius={[4, 4, 0, 0]} barSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: RELIABILITY TAB                                                    */}
        {/* ========================================================================= */}
        {activeTab === 'reliability' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Platform Uptime</div>
                <div className="text-2xl font-bold font-mono text-emerald-600 mt-2">99.98%</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-1">30-day verified SLA</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Success Rate</div>
                <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-2">99.2%</div>
                <div className="text-[11px] text-neutral-400 mt-1">Optimal execution</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-rose-300 dark:hover:border-rose-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Total Error Events</div>
                <div className="text-2xl font-bold text-rose-600 mt-2">11</div>
                <div className="text-[11px] text-neutral-400 mt-1">401/429/500 total</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Mean Time to Recovery</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">1.2 s</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-1">Auto-failover active</div>
              </Card>
            </div>

            {/* Success vs Failure Rate & Error Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
                <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                  <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Success vs Failure Rate (%)</CardTitle>
                  <CardDescription className="text-xs text-neutral-500">24-hour SLA reliability tracking.</CardDescription>
                </CardHeader>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={reliabilityPerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                      <XAxis dataKey="time" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} domain={[98, 100]} />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Line type="monotone" dataKey="success" name="Success Rate %" stroke="#10b981" strokeWidth={2.5} dot={false} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
                <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                  <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Error Code Distribution</CardTitle>
                  <CardDescription className="text-xs text-neutral-500">Categorized error causes across gateway requests.</CardDescription>
                </CardHeader>
                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { code: '401 (Key Expired)', count: 6, fill: '#ef4444' },
                        { code: '429 (Rate Limit)', count: 3, fill: '#f59e0b' },
                        { code: '500 (Timeout)', count: 2, fill: '#8b5cf6' }
                      ]}
                      margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                      <XAxis dataKey="code" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip content={<CustomChartTooltip />} />
                      <Bar dataKey="count" name="Errors" radius={[4, 4, 0, 0]} barSize={32} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 6: CAPACITY TAB                                                       */}
        {/* ========================================================================= */}
        {activeTab === 'capacity' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Assigned Virtual Keys</div>
                <div className="text-2xl font-bold text-neutral-900 dark:text-white mt-2">2 Keys</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-1">Both operational</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Max TPM Cap</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">100,000</div>
                <div className="text-[11px] text-neutral-400 mt-1">Tokens per minute limit</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Max RPM Cap</div>
                <div className="text-2xl font-bold font-mono text-neutral-900 dark:text-white mt-2">1,000</div>
                <div className="text-[11px] text-neutral-400 mt-1">Requests per minute limit</div>
              </Card>

              <Card className="p-5 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-emerald-300 dark:hover:border-emerald-700 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer">
                <div className="text-xs text-neutral-500 font-semibold uppercase">Throttle Risk Level</div>
                <div className="text-2xl font-bold text-emerald-600 mt-2">Low Risk</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-1">Utilization at 42.5%</div>
              </Card>
            </div>

            {/* TPM & RPM Throughput Utilization Area Chart */}
            <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
              <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">TPM Throughput Utilization vs Cap</CardTitle>
                <CardDescription className="text-xs text-neutral-500">24-hour token throughput capacity curve.</CardDescription>
              </CardHeader>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={capacityMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(128,128,128,0.15)" />
                    <XAxis dataKey="time" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip content={<CustomChartTooltip />} />
                    <Area type="monotone" dataKey="tpm" name="TPM" stroke="#3b82f6" strokeWidth={2.5} fill="#3b82f6" fillOpacity={0.15} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Capacity Breakdown Table */}
            <Card className="p-6 border border-neutral-200 dark:border-neutral-800 rounded-xl bg-white dark:bg-neutral-900 hover:shadow-md hover:border-neutral-300 dark:hover:border-neutral-700 transition-all duration-200">
              <CardHeader className="px-0 pt-0 pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-6">
                <CardTitle className="text-base font-bold text-neutral-900 dark:text-white">Virtual Key Capacity Allocations</CardTitle>
                <CardDescription className="text-xs text-neutral-500">Per-key throughput limits and current peak utilization.</CardDescription>
              </CardHeader>
              <div className="overflow-x-auto border border-neutral-200 dark:border-neutral-800 rounded-lg">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-50 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 font-semibold select-none">
                      <th className="px-4 py-3">Key Alias</th>
                      <th className="px-4 py-3">TPM Limit</th>
                      <th className="px-4 py-3">Peak TPM</th>
                      <th className="px-4 py-3">RPM Limit</th>
                      <th className="px-4 py-3">Peak RPM</th>
                      <th className="px-4 py-3">Throttle Risk</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800 bg-white dark:bg-neutral-900 font-mono">
                    <tr className="hover:bg-primary-50/40 dark:hover:bg-primary-950/20 transition-colors duration-150 cursor-pointer group">
                      <td className="px-4 py-3 font-semibold font-sans group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">prod-ai-service</td>
                      <td className="px-4 py-3">100,000</td>
                      <td className="px-4 py-3 font-bold text-primary-600">42,500</td>
                      <td className="px-4 py-3">1,000</td>
                      <td className="px-4 py-3 font-bold text-primary-600">420</td>
                      <td className="px-4 py-3 font-sans"><span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] group-hover:scale-105 transition-transform inline-block">LOW</span></td>
                    </tr>
                    <tr className="hover:bg-primary-50/40 dark:hover:bg-primary-950/20 transition-colors duration-150 cursor-pointer group">
                      <td className="px-4 py-3 font-semibold font-sans group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">qa-regression-sandbox</td>
                      <td className="px-4 py-3">20,000</td>
                      <td className="px-4 py-3 font-bold text-neutral-500">0</td>
                      <td className="px-4 py-3">200</td>
                      <td className="px-4 py-3 font-bold text-neutral-500">0</td>
                      <td className="px-4 py-3 font-sans"><span className="px-2 py-0.5 rounded bg-neutral-100 text-neutral-600 font-bold text-[10px] group-hover:scale-105 transition-transform inline-block">EXPIRED</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

      </div>
    </div>
  );
}

// Icon helper for LayoutDashboard tab
function LayoutDashboardIcon(props: any) {
  return <Sparkles {...props} />;
}
