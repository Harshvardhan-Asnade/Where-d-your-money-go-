import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import { Lightbulb, TrendingUp } from 'lucide-react';
import { Transaction } from '@/types/expense';

interface SpendingChartsProps {
  transactions: Transaction[];
  selectedMonth: number;
  selectedYear: number;
}

const COLORS = ['#3B82F6', '#8B5CF6', '#F59E0B', '#EF4444', '#10B981'];

export const SpendingCharts = ({ transactions, selectedMonth, selectedYear }: SpendingChartsProps) => {
  // Daily spending data
  const dailyData = useMemo(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const data = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      amount: 0,
    }));

    transactions.forEach((t) => {
      if (t.type === 'expense') {
        const date = new Date(t.date);
        if (date.getMonth() === selectedMonth && date.getFullYear() === selectedYear) {
          const day = date.getDate();
          data[day - 1].amount += t.amount;
        }
      }
    });

    return data;
  }, [transactions, selectedMonth, selectedYear]);

  // Category data for pie chart
  const categoryData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    let total = 0;

    transactions.forEach((t) => {
      if (t.type === 'expense') {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
        total += t.amount;
      }
    });

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value,
      percentage: total > 0 ? Math.round((value / total) * 100) : 0,
    }));
  }, [transactions]);

  // Weekly spending
  const weeklyData = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const data = days.map((day) => ({ day, amount: 0 }));

    transactions.forEach((t) => {
      if (t.type === 'expense') {
        const dayOfWeek = new Date(t.date).getDay();
        data[dayOfWeek].amount += t.amount;
      }
    });

    return data;
  }, [transactions]);

  // Stats
  const stats = useMemo(() => {
    const amounts = dailyData.map((d) => d.amount).filter((a) => a > 0);
    const total = amounts.reduce((a, b) => a + b, 0);
    const avg = amounts.length > 0 ? total / dailyData.length : 0;
    const highest = Math.max(...amounts, 0);

    const weekdayTotal = weeklyData.slice(1, 6).reduce((a, b) => a + b.amount, 0);
    const weekendTotal = weeklyData[0].amount + weeklyData[6].amount;

    return { avg, highest, total, weekdayTotal, weekendTotal };
  }, [dailyData, weeklyData]);

  const totalSpent = categoryData.reduce((a, b) => a + b.value, 0);

  // Top expenses by person
  const topExpenses = useMemo(() => {
    const personTotals: Record<string, { amount: number; count: number }> = {};

    transactions.forEach((t) => {
      if (t.type === 'expense') {
        if (!personTotals[t.person]) {
          personTotals[t.person] = { amount: 0, count: 0 };
        }
        personTotals[t.person].amount += t.amount;
        personTotals[t.person].count += 1;
      }
    });

    return Object.entries(personTotals)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [transactions]);

  // Find busiest spending day
  const busiestDay = useMemo(() => {
    const maxDay = weeklyData.reduce((prev, current) =>
      prev.amount > current.amount ? prev : current
    );
    return maxDay.day;
  }, [weeklyData]);

  if (transactions.length === 0) {
    return (
      <div className="px-4 pb-6">
        <div className="text-center py-16 px-4">
          <div className="w-20 h-20 mx-auto mb-5 bg-[hsl(var(--primary)/0.1)] rounded-[2rem] flex items-center justify-center -rotate-6 hover:rotate-0 transition-transform duration-300">
            <TrendingUp className="w-10 h-10 text-primary" />
          </div>
          <h3 className="text-xl font-bold mb-2 text-foreground/90">No Spending Yet</h3>
          <p className="text-muted-foreground mb-8 max-w-[260px] mx-auto text-sm leading-relaxed">
            Record your expenses to see spending trends, patterns, and insights over time.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-6 space-y-4">
      {/* Budget Usage */}
      <div className="bg-card rounded-[28px] p-6 card-shadow">
        <h3 className="font-bold mb-4">Budget</h3>
        <div className="relative w-32 h-32 mx-auto mb-4">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              fill="none"
              stroke="hsl(var(--muted))"
              strokeWidth="12"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              fill="none"
              stroke="hsl(var(--destructive))"
              strokeWidth="12"
              strokeDasharray={`${0} ${2 * Math.PI * 56}`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold text-destructive">0%</span>
            <span className="text-xs text-muted-foreground">used</span>
          </div>
        </div>
        <div className="flex justify-around text-center">
          <div>
            <p className="text-xs text-muted-foreground">Spent</p>
            <p className="font-bold text-primary">₹ {totalSpent.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Remaining</p>
            <p className="font-bold text-destructive">-₹ {totalSpent.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Daily Spending Chart */}
      <div className="bg-card rounded-[28px] p-6 card-shadow">
        <h3 className="font-bold mb-4">Daily Spending</h3>
        <ResponsiveContainer width="100%" height={120}>
          <AreaChart data={dailyData}>
            <defs>
              <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
            <YAxis hide />
            <Area
              type="monotone"
              dataKey="amount"
              stroke="hsl(var(--primary))"
              strokeWidth={2}
              fill="url(#colorAmount)"
            />
          </AreaChart>
        </ResponsiveContainer>
        <div className="flex justify-around text-center mt-4 pt-4 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Average</p>
            <p className="font-bold text-primary">₹ {stats.avg.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Highest</p>
            <p className="font-bold text-destructive">₹ {stats.highest.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total</p>
            <p className="font-bold text-foreground">₹ {stats.total.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Category Pie Chart */}
      <div className="bg-card rounded-[28px] p-6 card-shadow">
        <h3 className="font-bold mb-4">Spending by Category</h3>
        <div className="relative w-40 h-40 mx-auto mb-4">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
              >
                {categoryData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold">₹ {totalSpent.toFixed(2)}</span>
            <span className="text-xs text-muted-foreground">Total</span>
          </div>
        </div>
        <div className="space-y-2">
          {categoryData.map((cat, index) => (
            <div key={cat.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-sm">{cat.name}</span>
              </div>
              <span className="text-sm text-muted-foreground">{cat.percentage}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Spending by Day */}
      <div className="bg-card rounded-[28px] p-6 card-shadow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">Spending by Day</h3>
          <span className="text-xs text-primary bg-secondary px-2 py-1 rounded">📅 Weekly</span>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={weeklyData}>
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
            <YAxis hide />
            <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-2 mt-4 p-3 bg-warning/10 rounded-lg">
          <Lightbulb className="w-4 h-4 text-warning" />
          <span className="text-sm">{busiestDay} is your busiest spending day</span>
        </div>
        <div className="flex justify-around text-center mt-4 pt-4 border-t border-border">
          <div>
            <p className="text-xs text-muted-foreground">Weekdays</p>
            <p className="font-bold">₹ {stats.weekdayTotal.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Weekends</p>
            <p className="font-bold">₹ {stats.weekendTotal.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Top Expenses */}
      <div className="bg-card rounded-[28px] p-6 card-shadow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">Top Expenses</h3>
          <span className="text-xs text-primary flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> By amount
          </span>
        </div>
        <div className="space-y-3">
          {topExpenses.map((person, index) => (
            <div key={person.name} className="flex items-center gap-3">
              <span className="text-sm font-bold text-muted-foreground w-4">{index + 1}</span>
              <div className="flex-1">
                <p className="font-medium">{person.name}</p>
                <p className="text-xs text-muted-foreground">
                  {person.count} transaction{person.count > 1 ? 's' : ''}
                </p>
              </div>
              <p className="font-bold">₹ {person.amount.toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Insights */}
      <div className="bg-card rounded-[28px] p-6 card-shadow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold">Insights</h3>
          <span className="text-xs text-warning">⭐ 3</span>
        </div>
        <div className="bg-destructive/10 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-destructive" />
            <span className="font-semibold text-destructive">Spending Increased</span>
          </div>
          <p className="text-sm text-muted-foreground">Up 103% compared to last period</p>
        </div>
      </div>
    </div>
  );
};
