"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const riskColors = ["#2563eb", "#14b8a6", "#f59e0b", "#ef4444"];

type RiskPoint = {
  category: string;
  count: number;
};

type TrendPoint = {
  period: string;
  submissions: number;
  approvals: number;
};

type ProductivityPoint = {
  underwriter: string;
  activeCases: number;
  approvalRate: number;
};

export function RiskDistributionChart({ data }: { data: RiskPoint[] }) {
  return (
    <div className="h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="category"
            innerRadius={62}
            outerRadius={92}
            paddingAngle={4}
          >
            {data.map((entry, index) => (
              <Cell key={entry.category} fill={riskColors[index % riskColors.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ApprovalTrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <div className="h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="submissions" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="approvals" x1="0" x2="0" y1="0" y2="1">
              <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#0f766e" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="4 4" stroke="#d9e2ec" />
          <XAxis dataKey="period" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="submissions"
            stroke="#0ea5e9"
            fill="url(#submissions)"
            strokeWidth={2}
          />
          <Area
            type="monotone"
            dataKey="approvals"
            stroke="#0f766e"
            fill="url(#approvals)"
            strokeWidth={2}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ProductivityChart({ data }: { data: ProductivityPoint[] }) {
  return (
    <div className="h-[260px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="4 4" stroke="#d9e2ec" />
          <XAxis dataKey="underwriter" tickLine={false} axisLine={false} />
          <YAxis tickLine={false} axisLine={false} />
          <Tooltip />
          <Bar dataKey="activeCases" fill="#0f766e" radius={[10, 10, 0, 0]} />
          <Bar dataKey="approvalRate" fill="#f59e0b" radius={[10, 10, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
