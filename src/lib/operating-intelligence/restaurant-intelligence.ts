import type { InventoryItem, MenuItem, PurchaseOrder, SalesHistoryRow, WasteEntry } from "@/types";

export type RestaurantDay = {
  date: string;
  revenue: number;
  orders: number;
  itemsSold: number;
  averageOrderValue: number;
  dineInRevenue: number;
  deliveryRevenue: number;
  takeawayRevenue: number;
  foodCost: number;
  laborCost: number;
  grossProfit: number;
  netProfit: number;
  ebitda: number;
  foodCostPct: number;
  laborCostPct: number;
  operatingMargin: number;
  occupancyPct: number;
  tableTurns: number;
  avgPrepMinutes: number;
  avgWaitMinutes: number;
  cancellations: number;
  refunds: number;
  repeatCustomers: number;
  newCustomers: number;
  clv: number;
  wasteCost: number;
  kitchenLoad: number;
  staffHours: number;
  revenuePerLaborHour: number;
};

export type DishPerformance = {
  menuItemId: string;
  name: string;
  category: string;
  quantity: number;
  revenue: number;
  foodCost: number;
  grossMargin: number;
  marginPct: number;
  avgPrepMinutes: number;
  trend: "Growing" | "Stable" | "Declining";
};

export type HourlyServicePoint = {
  hour: string;
  revenue: number;
  orders: number;
  kitchenLoad: number;
  waitMinutes: number;
  channel: "Dine-in" | "Delivery" | "Takeaway";
};

export type FinanceStatement = {
  revenue: number;
  refunds: number;
  netRevenue: number;
  tips: number;
  ingredientCosts: number;
  supplierInvoices: number;
  payroll: number;
  taxes: number;
  rent: number;
  utilities: number;
  marketing: number;
  operationalExpenses: number;
  grossProfit: number;
  ebitda: number;
  netProfit: number;
  foodCostPct: number;
  laborCostPct: number;
  grossMarginPct: number;
  operatingMarginPct: number;
};

export type OperationalInsight = {
  severity: "Critical" | "Warning" | "Info" | "Positive";
  title: string;
  explanation: string;
  action: string;
};

export type RestaurantIntelligence = {
  daily: RestaurantDay[];
  hourly: HourlyServicePoint[];
  dishPerformance: DishPerformance[];
  finance: FinanceStatement;
  insights: OperationalInsight[];
  liveOps: {
    activeOrders: number;
    kitchenQueue: number;
    occupiedTables: number;
    totalTables: number;
    onTimeDeliveries: number;
    delayedDeliveries: number;
    revenuePace: number;
    currentServiceState: "Calm" | "Building" | "Peak rush" | "Recovery";
    activityFeed: string[];
  };
  summary: {
    revenue: number;
    orders: number;
    averageOrderValue: number;
    repeatRate: number;
    tableTurnover: number;
    avgPrepMinutes: number;
    avgWaitMinutes: number;
    wasteCost: number;
    foodCostPct: number;
    laborCostPct: number;
    netProfit: number;
    operatingMargin: number;
  };
};

const dayWeight = [0.74, 0.82, 0.91, 1.03, 1.28, 1.42, 1.16];
const lunchHours = [11, 12, 13, 14];
const dinnerHours = [18, 19, 20, 21];

function toDay(date: string) {
  return date.slice(0, 10);
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function pct(value: number, denominator: number) {
  return denominator ? (value / denominator) * 100 : 0;
}

function round(value: number, digits = 1) {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

function deterministicRatio(seed: string, min: number, max: number) {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 10000;
  return min + (hash / 10000) * (max - min);
}

function getDateRange(sales: SalesHistoryRow[]) {
  const days = Array.from(new Set(sales.map((sale) => toDay(sale.date)))).sort();
  if (days.length) return days;
  return Array.from({ length: 21 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (20 - index));
    return date.toISOString().slice(0, 10);
  });
}

function channelMix(day: string) {
  const dow = new Date(day).getDay();
  const weekend = dow === 5 || dow === 6 || dow === 0;
  return weekend
    ? { dineIn: 0.48, delivery: 0.39, takeaway: 0.13 }
    : { dineIn: 0.56, delivery: 0.29, takeaway: 0.15 };
}

function buildHourly(day: string, revenue: number, orders: number): HourlyServicePoint[] {
  const dow = new Date(day).getDay();
  return Array.from({ length: 15 }, (_, index) => index + 9).map((hour) => {
    const isLunch = lunchHours.includes(hour);
    const isDinner = dinnerHours.includes(hour);
    const base = isDinner ? 0.12 : isLunch ? 0.075 : 0.025;
    const weekendBoost = (dow === 5 || dow === 6) && isDinner ? 1.28 : 1;
    const share = base * weekendBoost;
    const hourRevenue = revenue * share;
    const hourOrders = Math.round(orders * share);
    const kitchenLoad = Math.min(100, Math.round(hourOrders * (isDinner ? 3.6 : 2.7)));
    return {
      hour: `${String(hour).padStart(2, "0")}:00`,
      revenue: round(hourRevenue, 0),
      orders: hourOrders,
      kitchenLoad,
      waitMinutes: round(5 + kitchenLoad * 0.18 + (isDinner ? 3 : 0), 1),
      channel: hour >= 18 ? "Delivery" : hour >= 11 && hour <= 14 ? "Dine-in" : "Takeaway",
    };
  });
}

export function buildRestaurantIntelligence(input: {
  sales: SalesHistoryRow[];
  menuItems: MenuItem[];
  inventory: InventoryItem[];
  wasteEntries: WasteEntry[];
  purchaseOrders: PurchaseOrder[];
}): RestaurantIntelligence {
  const { sales, menuItems, inventory, wasteEntries, purchaseOrders } = input;
  const menuById = new Map(menuItems.map((item) => [item.id, item]));
  const days = getDateRange(sales);
  const wasteByDay = new Map<string, number>();
  wasteEntries.forEach((entry) => wasteByDay.set(toDay(entry.createdAt), (wasteByDay.get(toDay(entry.createdAt)) ?? 0) + entry.cost));

  const salesByDay = new Map<string, SalesHistoryRow[]>();
  sales.forEach((sale) => {
    const day = toDay(sale.date);
    salesByDay.set(day, [...(salesByDay.get(day) ?? []), sale]);
  });

  const averageKnownRevenue = sales.length ? sum(sales.map((sale) => sale.revenue)) / Math.max(1, days.length) : 4200;
  const daily = days.map((day, index) => {
    const rows = salesByDay.get(day) ?? [];
    const dow = new Date(day).getDay();
    const simulatedRevenue = averageKnownRevenue * dayWeight[dow] * deterministicRatio(day, 0.92, 1.08);
    const revenue = rows.length ? sum(rows.map((sale) => sale.revenue)) : simulatedRevenue;
    const itemsSold = rows.length ? sum(rows.map((sale) => sale.quantity)) : Math.round(revenue / 16.8);
    const orders = Math.max(1, Math.round(itemsSold / deterministicRatio(day, 1.65, 2.15)));
    const averageOrderValue = revenue / orders;
    const mix = channelMix(day);
    const kitchenLoad = Math.min(100, Math.round((orders / (dow === 5 || dow === 6 ? 185 : 135)) * 100));
    const avgPrepMinutes = round(11 + kitchenLoad * 0.11 + (dow === 5 || dow === 6 ? 2.5 : 0), 1);
    const avgWaitMinutes = round(4 + kitchenLoad * 0.09 + (avgPrepMinutes > 20 ? 3 : 0), 1);
    const foodCost = revenue * deterministicRatio(day, 0.285, 0.342);
    const staffHours = round(36 + orders * 0.11 + kitchenLoad * 0.15, 1);
    const laborCost = staffHours * deterministicRatio(day, 17.5, 22.5);
    const wasteCost = wasteByDay.get(day) ?? revenue * deterministicRatio(`${day}-waste`, 0.009, 0.028);
    const refunds = revenue * deterministicRatio(`${day}-refunds`, 0.004, 0.018);
    const cancellations = Math.round(orders * deterministicRatio(`${day}-cancel`, 0.006, 0.028));
    const variableOpex = revenue * 0.075;
    const fixedDailyOpex = 610;
    const grossProfit = revenue - foodCost - refunds;
    const ebitda = grossProfit - laborCost - variableOpex - fixedDailyOpex;
    const netProfit = ebitda - revenue * 0.035;
    return {
      date: day,
      revenue: round(revenue, 0),
      orders,
      itemsSold,
      averageOrderValue: round(averageOrderValue, 2),
      dineInRevenue: round(revenue * mix.dineIn, 0),
      deliveryRevenue: round(revenue * mix.delivery, 0),
      takeawayRevenue: round(revenue * mix.takeaway, 0),
      foodCost: round(foodCost, 0),
      laborCost: round(laborCost, 0),
      grossProfit: round(grossProfit, 0),
      netProfit: round(netProfit, 0),
      ebitda: round(ebitda, 0),
      foodCostPct: round(pct(foodCost, revenue), 1),
      laborCostPct: round(pct(laborCost, revenue), 1),
      operatingMargin: round(pct(netProfit, revenue), 1),
      occupancyPct: Math.min(100, Math.round(44 + kitchenLoad * 0.48 + (dow === 5 || dow === 6 ? 12 : 0))),
      tableTurns: round(1.6 + orders / 85, 1),
      avgPrepMinutes,
      avgWaitMinutes,
      cancellations,
      refunds: round(refunds, 0),
      repeatCustomers: Math.round(orders * deterministicRatio(`${day}-repeat`, 0.46, 0.62)),
      newCustomers: Math.round(orders * deterministicRatio(`${day}-new`, 0.18, 0.31)),
      clv: round(averageOrderValue * deterministicRatio(`${day}-clv`, 4.8, 7.4), 0),
      wasteCost: round(wasteCost, 0),
      kitchenLoad,
      staffHours,
      revenuePerLaborHour: round(revenue / staffHours, 0),
    };
  });

  const hourly = daily.slice(-7).flatMap((day) => buildHourly(day.date, day.revenue, day.orders));
  const salesByDish = new Map<string, SalesHistoryRow[]>();
  sales.forEach((sale) => salesByDish.set(sale.menuItemId, [...(salesByDish.get(sale.menuItemId) ?? []), sale]));
  const dishPerformance = Array.from(salesByDish.entries()).map(([menuItemId, rows]) => {
    const item = menuById.get(menuItemId);
    const revenue = sum(rows.map((sale) => sale.revenue));
    const quantity = sum(rows.map((sale) => sale.quantity));
    const fallbackCost = revenue * deterministicRatio(menuItemId, 0.24, 0.38);
    const foodCost = item ? quantity * item.cost : fallbackCost;
    const firstHalf = sum(rows.slice(0, Math.ceil(rows.length / 2)).map((sale) => sale.revenue));
    const secondHalf = sum(rows.slice(Math.ceil(rows.length / 2)).map((sale) => sale.revenue));
    return {
      menuItemId,
      name: item?.name ?? menuItemId,
      category: item?.category ?? "Menu",
      quantity,
      revenue: round(revenue, 0),
      foodCost: round(foodCost, 0),
      grossMargin: round(revenue - foodCost, 0),
      marginPct: round(pct(revenue - foodCost, revenue), 1),
      avgPrepMinutes: round(8 + deterministicRatio(menuItemId, 2, 9), 1),
      trend: secondHalf > firstHalf * 1.08 ? "Growing" : secondHalf < firstHalf * 0.92 ? "Declining" : "Stable",
    } satisfies DishPerformance;
  }).sort((a, b) => b.revenue - a.revenue);

  const revenue = sum(daily.map((day) => day.revenue));
  const refunds = sum(daily.map((day) => day.refunds));
  const ingredientCosts = sum(daily.map((day) => day.foodCost));
  const payroll = sum(daily.map((day) => day.laborCost));
  const tips = revenue * 0.087;
  const supplierInvoices = Math.max(ingredientCosts * 1.04, sum(purchaseOrders.map((po) => po.subtotal)));
  const taxes = revenue * 0.082;
  const rent = 18500;
  const utilities = 4200 + revenue * 0.011;
  const marketing = revenue * 0.026;
  const operationalExpenses = rent + utilities + marketing + revenue * 0.034;
  const netRevenue = revenue - refunds;
  const grossProfit = netRevenue - ingredientCosts;
  const ebitda = grossProfit - payroll - operationalExpenses;
  const netProfit = ebitda - taxes;
  const finance = {
    revenue: round(revenue, 0),
    refunds: round(refunds, 0),
    netRevenue: round(netRevenue, 0),
    tips: round(tips, 0),
    ingredientCosts: round(ingredientCosts, 0),
    supplierInvoices: round(supplierInvoices, 0),
    payroll: round(payroll, 0),
    taxes: round(taxes, 0),
    rent,
    utilities: round(utilities, 0),
    marketing: round(marketing, 0),
    operationalExpenses: round(operationalExpenses, 0),
    grossProfit: round(grossProfit, 0),
    ebitda: round(ebitda, 0),
    netProfit: round(netProfit, 0),
    foodCostPct: round(pct(ingredientCosts, netRevenue), 1),
    laborCostPct: round(pct(payroll, netRevenue), 1),
    grossMarginPct: round(pct(grossProfit, netRevenue), 1),
    operatingMarginPct: round(pct(netProfit, netRevenue), 1),
  } satisfies FinanceStatement;

  const latest = daily[daily.length - 1];
  const previous = daily[daily.length - 2] ?? latest;
  const lowStock = inventory.filter((item) => item.currentStock <= item.reorderPoint);
  const slowDish = [...dishPerformance].reverse().find((dish) => dish.revenue > 0);
  const bestDish = dishPerformance[0];
  const insights: OperationalInsight[] = [
    latest.avgPrepMinutes > 19
      ? { severity: "Warning", title: "Kitchen delays are constraining table turns", explanation: `Average prep time reached ${latest.avgPrepMinutes} min while kitchen load hit ${latest.kitchenLoad}%. This likely reduced table turnover by ${round(Math.max(3, latest.avgWaitMinutes - 8), 1)}%.`, action: "Add one expo/runner during dinner rush and pre-batch top ingredients before 18:00." }
      : { severity: "Positive", title: "Kitchen flow is healthy", explanation: `Prep time is ${latest.avgPrepMinutes} min with ${latest.tableTurns} table turns, supporting revenue pace without excessive wait time.`, action: "Maintain current staffing pattern and watch delivery spikes." },
    lowStock.length
      ? { severity: "Critical", title: `${lowStock[0].name} may stock out within 24 hours`, explanation: `${lowStock[0].name} is at ${lowStock[0].currentStock} ${lowStock[0].unit}, below reorder point ${lowStock[0].reorderPoint}. Forecasted weekend demand increases depletion risk.`, action: "Create or approve supplier order before the next delivery cutoff." }
      : { severity: "Info", title: "Inventory coverage is stable", explanation: "No core ingredients are below reorder point, but waste and high-velocity SKUs should remain monitored.", action: "Review expiring items and update counts after close." },
    finance.foodCostPct > 33
      ? { severity: "Warning", title: "Food cost is above target", explanation: `Food cost is ${finance.foodCostPct}% versus a healthy 28–32% range. Waste and supplier price variance are likely compressing margin.`, action: "Audit recipes for top dishes and negotiate high-volume supplier items." }
      : { severity: "Positive", title: "Food cost is within operating range", explanation: `Food cost is ${finance.foodCostPct}%, leaving ${finance.grossMarginPct}% gross margin after refunds.`, action: "Keep current purchasing controls and monitor premium ingredients." },
    latest.deliveryRevenue > latest.dineInRevenue * 0.7
      ? { severity: "Info", title: "Delivery demand is shaping the evening rush", explanation: `Delivery contributed ${round(pct(latest.deliveryRevenue, latest.revenue), 1)}% of latest revenue, increasing kitchen load without improving table occupancy.`, action: "Separate delivery prep queue from dine-in tickets between 19:00–21:00." }
      : { severity: "Info", title: "Dine-in remains the strongest channel", explanation: `Dine-in generated ${round(pct(latest.dineInRevenue, latest.revenue), 1)}% of revenue, so table turnover is the main growth lever.`, action: "Optimize host seating and payment handoff during peak hours." },
    bestDish
      ? { severity: "Positive", title: `${bestDish.name} is the current demand anchor`, explanation: `${bestDish.name} generated ${round(pct(bestDish.revenue, revenue), 1)}% of tracked revenue with ${bestDish.marginPct}% margin.`, action: "Feature it in bundles, but protect margin through ingredient availability." }
      : { severity: "Info", title: "Import sales data to unlock dish-level intelligence", explanation: "Dish performance insights become more precise once POS sales history is connected.", action: "Upload a sales CSV or connect POS integration." },
    slowDish
      ? { severity: "Warning", title: `${slowDish.name} is underperforming`, explanation: `${slowDish.name} has low revenue contribution and ${slowDish.trend.toLowerCase()} demand, tying menu complexity to limited margin.`, action: "Test removal, repricing, or staff upsell guidance for one week." }
      : { severity: "Info", title: "Menu profitability needs more sales history", explanation: "Low-performing dish detection needs a broader sales sample.", action: "Import at least two weeks of sales history." },
  ];

  const activeOrders = Math.max(6, Math.round((latest.orders / 12) * deterministicRatio(latest.date, 0.7, 1.25)));
  const delayedDeliveries = Math.round(activeOrders * (latest.avgPrepMinutes > 20 ? 0.22 : 0.08));
  const summary = {
    revenue: finance.revenue,
    orders: sum(daily.map((day) => day.orders)),
    averageOrderValue: round(finance.revenue / Math.max(1, sum(daily.map((day) => day.orders))), 2),
    repeatRate: round(pct(sum(daily.map((day) => day.repeatCustomers)), sum(daily.map((day) => day.repeatCustomers + day.newCustomers))), 1),
    tableTurnover: round(sum(daily.map((day) => day.tableTurns)) / daily.length, 1),
    avgPrepMinutes: round(sum(daily.map((day) => day.avgPrepMinutes)) / daily.length, 1),
    avgWaitMinutes: round(sum(daily.map((day) => day.avgWaitMinutes)) / daily.length, 1),
    wasteCost: round(sum(daily.map((day) => day.wasteCost)), 0),
    foodCostPct: finance.foodCostPct,
    laborCostPct: finance.laborCostPct,
    netProfit: finance.netProfit,
    operatingMargin: finance.operatingMarginPct,
  };

  return {
    daily,
    hourly,
    dishPerformance,
    finance,
    insights,
    liveOps: {
      activeOrders,
      kitchenQueue: Math.round(activeOrders * 0.68),
      occupiedTables: Math.min(38, Math.round((latest.occupancyPct / 100) * 38)),
      totalTables: 38,
      onTimeDeliveries: Math.max(0, activeOrders - delayedDeliveries),
      delayedDeliveries,
      revenuePace: round(latest.revenue / Math.max(1, previous.revenue) * 100 - 100, 1),
      currentServiceState: latest.kitchenLoad > 82 ? "Peak rush" : latest.kitchenLoad > 62 ? "Building" : latest.kitchenLoad > 42 ? "Recovery" : "Calm",
      activityFeed: [
        `${bestDish?.name ?? "Top item"} is leading demand with ${bestDish?.quantity ?? latest.itemsSold} items sold in the tracked period.`,
        `Kitchen queue is ${Math.round(activeOrders * 0.68)} tickets with ${latest.avgPrepMinutes} min average prep time.`,
        `${lowStock[0]?.name ?? "Core inventory"} ${lowStock.length ? "requires reorder review" : "coverage remains healthy"}.`,
        `Revenue pace is ${round(latest.revenue / Math.max(1, previous.revenue) * 100 - 100, 1)}% versus previous operating day.`,
      ],
    },
    summary,
  };
}
