import { parseISO, isValid, subYears } from "date-fns";

export type ParsedSalesRow = {
  date: string;
  time?: string;
  orderId?: string;
  productId?: string;
  productName: string;
  category?: string;
  quantitySold: number;
  unitPrice: number;
  totalSales: number;
  discount?: number;
  tax?: number;
  paymentMethod?: string;
  employee?: string;
};

export type RowIssue = { rowNumber: number; issue: string; severity: "error" | "warning"; value?: string };

type RawRow = Record<string, string>;

const aliases: Record<keyof ParsedSalesRow, string[]> = {
  date: ["date", "Date", "sale_date", "business_date", "order_date", "created_at"],
  time: ["time", "Time", "sale_time", "order_time"],
  orderId: ["order_id", "orderId", "receipt_id", "ticket_id", "check_id", "bill_id"],
  productId: ["product_id", "productId", "item_id", "sku", "pos_product_id"],
  productName: ["product_name", "product", "item", "item_name", "name", "dish", "menu_item"],
  category: ["category", "group", "department", "menu_category"],
  quantitySold: ["quantity", "qty", "quantity_sold", "sold", "count"],
  unitPrice: ["unit_price", "price", "item_price", "gross_price"],
  totalSales: ["total", "total_sales", "amount", "revenue", "line_total", "net_sales"],
  discount: ["discount", "discount_amount"],
  tax: ["tax", "vat", "tax_amount"],
  paymentMethod: ["payment_method", "payment", "tender"],
  employee: ["employee", "waiter", "cashier", "staff"],
};

export function autoMapSalesColumns(headers: string[]) {
  const norm = headers.map((h) => h.trim().toLowerCase());
  const mapping: Partial<Record<keyof ParsedSalesRow, string>> = {};
  (Object.keys(aliases) as Array<keyof ParsedSalesRow>).forEach((field) => {
    const found = aliases[field].find((alias) => norm.includes(alias.toLowerCase()));
    if (found) {
      const idx = norm.findIndex((h) => h === found.toLowerCase());
      mapping[field] = headers[idx];
    }
  });
  return mapping;
}

function read(row: RawRow, key?: string) {
  if (!key) return "";
  return row[key] ?? "";
}

function toNumber(raw: string) {
  if (!raw) return NaN;
  return Number(raw.toString().replace(/\s/g, "").replace(",", "."));
}

export function validateSalesRows(rows: RawRow[], mapping: Partial<Record<keyof ParsedSalesRow, string>>) {
  const errors: RowIssue[] = [];
  const warnings: RowIssue[] = [];
  const normalized: ParsedSalesRow[] = [];

  rows.forEach((row, idx) => {
    const rowNumber = idx + 2;
    const dateRaw = read(row, mapping.date);
    const productName = read(row, mapping.productName).trim();
    const quantity = toNumber(read(row, mapping.quantitySold));
    let unitPrice = toNumber(read(row, mapping.unitPrice));
    let totalSales = toNumber(read(row, mapping.totalSales));

    const parsedDate = parseISO(dateRaw);
    if (!dateRaw || !isValid(parsedDate)) errors.push({ rowNumber, issue: "Invalid date", severity: "error", value: dateRaw });
    if (!productName) errors.push({ rowNumber, issue: "Missing product name", severity: "error" });
    if (!Number.isFinite(quantity) || quantity <= 0) errors.push({ rowNumber, issue: "Quantity must be greater than 0", severity: "error", value: String(quantity) });

    if (!Number.isFinite(totalSales) && Number.isFinite(quantity) && Number.isFinite(unitPrice)) {
      totalSales = quantity * unitPrice;
    }
    if (!Number.isFinite(unitPrice) && Number.isFinite(quantity) && Number.isFinite(totalSales) && quantity > 0) {
      unitPrice = totalSales / quantity;
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0) errors.push({ rowNumber, issue: "Invalid unit price", severity: "error", value: String(unitPrice) });
    if (!Number.isFinite(totalSales) || totalSales < 0) errors.push({ rowNumber, issue: "Invalid total sales", severity: "error", value: String(totalSales) });

    if (!read(row, mapping.category)) warnings.push({ rowNumber, issue: "Missing category", severity: "warning" });
    if (!read(row, mapping.orderId)) warnings.push({ rowNumber, issue: "Missing order ID", severity: "warning" });
    if (isValid(parsedDate) && parsedDate < subYears(new Date(), 2)) warnings.push({ rowNumber, issue: "Date older than 2 years", severity: "warning" });
    if (isValid(parsedDate) && parsedDate > new Date()) warnings.push({ rowNumber, issue: "Future date", severity: "warning" });
    if (quantity > 100) warnings.push({ rowNumber, issue: "Very high quantity", severity: "warning" });
    if (unitPrice > 500) warnings.push({ rowNumber, issue: "Very high unit price", severity: "warning" });

    normalized.push({
      date: isValid(parsedDate) ? parsedDate.toISOString() : new Date().toISOString(),
      time: read(row, mapping.time) || undefined,
      orderId: read(row, mapping.orderId) || undefined,
      productId: read(row, mapping.productId) || undefined,
      productName,
      category: read(row, mapping.category) || undefined,
      quantitySold: Number.isFinite(quantity) ? quantity : 0,
      unitPrice: Number.isFinite(unitPrice) ? Number(unitPrice.toFixed(2)) : 0,
      totalSales: Number.isFinite(totalSales) ? Number(totalSales.toFixed(2)) : 0,
      discount: Number.isFinite(toNumber(read(row, mapping.discount))) ? toNumber(read(row, mapping.discount)) : undefined,
      tax: Number.isFinite(toNumber(read(row, mapping.tax))) ? toNumber(read(row, mapping.tax)) : undefined,
      paymentMethod: read(row, mapping.paymentMethod) || undefined,
      employee: read(row, mapping.employee) || undefined,
    });
  });

  return {
    normalized,
    errors,
    warnings,
    validRows: normalized.filter((_, idx) => !errors.some((e) => e.rowNumber === idx + 2)),
  };
}
