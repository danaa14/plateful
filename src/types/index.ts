export type Role = "owner" | "admin" | "manager" | "chef" | "purchaser" | "accountant" | "viewer";
export type PermissionAction = "view" | "create" | "edit" | "delete" | "approve" | "export";
export type BusinessType = "Restaurant" | "Cafe" | "Bakery" | "Bar" | "Fast food" | "Catering" | "Chain";

export type Business = {
  id: string;
  name: string;
  type: BusinessType;
  country: string;
  currency: string;
  timezone: string;
  createdAt: string;
};

export type OpeningHours = { day: string; open: string; close: string; isOpen: boolean };

export type Location = {
  id: string;
  businessId: string;
  name: string;
  address: string;
  city: string;
  timezone: string;
  openingHours: OpeningHours[];
  createdAt: string;
};

export type User = {
  id: string;
  businessId: string;
  name: string;
  email: string;
  role: Role;
  locationIds: string[];
  status: "active" | "invited" | "disabled";
  lastActiveAt: string;
};

export type POSIntegration = {
  id: string;
  businessId: string;
  provider: "CSV" | "Poster POS" | "Square" | "iiko" | "R-Keeper";
  status: "Connected" | "Not connected" | "Coming soon" | "Error";
  lastSyncAt?: string;
};

export type ImportRowError = { rowNumber: number; field: string; message: string; severity: "warning" | "error" };

export type ImportJob = {
  id: string;
  businessId: string;
  locationId: string;
  dataType: "Sales" | "Inventory" | "Recipes" | "Suppliers" | "Purchase history" | "Waste history";
  fileName: string;
  qualityScore: number;
  rowsImported: number;
  warningCount: number;
  errorCount: number;
  status: "Completed" | "Failed" | "Running";
  importedBy: string;
  createdAt: string;
  errors: ImportRowError[];
  mapping?: Record<string, string>;
  warningSummary?: string[];
  rollbackSnapshot?: {
    createdSalesIds?: string[];
    createdInventoryIds?: string[];
    updatedInventoryBefore?: InventoryItem[];
    createdMenuItemIds?: string[];
  };
  rolledBackAt?: string;
};

export type MenuCategory = "Pizza" | "Burgers" | "Salads" | "Pasta" | "Desserts" | "Coffee" | "Soft drinks" | "Cocktails";

export type MenuItem = {
  id: string;
  businessId: string;
  locationId: string;
  name: string;
  posProductId: string;
  category: MenuCategory;
  sellingPrice: number;
  cost: number;
  quantitySold: number;
  active: boolean;
  seasonal: boolean;
  station: string;
  description: string;
};

export type Modifier = { id: string; name: string; priceChange: number };
export type InventoryStatus = "OK" | "Low stock" | "Out of stock" | "Overstock" | "Expiring soon" | "Needs count";

export type InventoryItem = {
  id: string;
  businessId: string;
  locationId: string;
  name: string;
  sku?: string;
  category: string;
  unit: string;
  currentStock: number;
  minimumStock: number;
  reorderPoint: number;
  safetyStock: number;
  costPerUnit: number;
  supplierId?: string;
  storageLocationId?: string;
  expiryDate?: string;
  status: InventoryStatus;
  lastCountedAt?: string;
};

export type StorageLocation = { id: string; businessId: string; locationId: string; name: string };

export type StockMovementType =
  | "sale_deduction"
  | "purchase_received"
  | "manual_adjustment"
  | "waste"
  | "spoilage"
  | "staff_meal"
  | "theft_loss"
  | "transfer_in"
  | "transfer_out"
  | "count_correction"
  | "recipe_manufacture"
  | "import_correction";

export type StockMovement = {
  id: string;
  businessId: string;
  locationId: string;
  inventoryItemId: string;
  type: StockMovementType;
  quantityChange: number;
  unit: string;
  beforeQuantity: number;
  afterQuantity: number;
  reason: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  createdBy: string;
  createdAt: string;
};

export type RecipeIngredient = {
  id: string;
  recipeId: string;
  inventoryItemId: string;
  quantity: number;
  unit: string;
  wastePercentage: number;
};

export type Recipe = {
  id: string;
  businessId: string;
  locationId: string;
  menuItemId: string;
  name: string;
  ingredients: RecipeIngredient[];
  completeness: number;
  updatedAt: string;
};

export type Supplier = {
  id: string;
  businessId: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  whatsapp: string;
  deliveryDays: string[];
  leadTimeDays: number;
  minimumOrderAmount: number;
  reliability: number;
  status: "Active" | "Inactive";
};

export type SupplierCatalogItem = {
  id: string;
  supplierId: string;
  inventoryItemId: string;
  supplierProductName: string;
  supplierSku: string;
  packSize: string;
  unit: string;
  price: number;
  minimumQuantity: number;
  preferred: boolean;
  lastPriceUpdate: string;
};

export type PurchaseOrderStatus = "Draft" | "Pending approval" | "Approved" | "Sent" | "Partially received" | "Received" | "Cancelled";

export type PurchaseOrderItem = {
  id: string;
  purchaseOrderId: string;
  inventoryItemId: string;
  recommendedQuantity: number;
  adjustedQuantity: number;
  unit: string;
  unitPrice: number;
  reason: string;
};

export type PurchaseOrder = {
  id: string;
  number: string;
  businessId: string;
  locationId: string;
  supplierId: string;
  status: PurchaseOrderStatus;
  deliveryDate: string;
  subtotal: number;
  notes?: string;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  items: PurchaseOrderItem[];
};

export type SalesHistoryRow = {
  id: string;
  businessId: string;
  locationId: string;
  date: string;
  menuItemId: string;
  quantity: number;
  revenue: number;
};

export type ForecastRun = { id: string; businessId: string; locationId: string; horizonDays: number; createdAt: string };

export type ForecastItem = {
  id: string;
  forecastRunId: string;
  type: "sales" | "menu_item" | "ingredient" | "prep";
  entityId: string;
  date: string;
  forecastQuantity: number;
  lowerBound: number;
  upperBound: number;
  confidence: number;
  explanation: string;
};

export type ForecastOverride = {
  id: string;
  forecastItemId: string;
  newForecast: number;
  reason: string;
  scope: "One day" | "Date range" | "This item only" | "Category";
  createdAt: string;
};

export type AlertCategory = "Stock" | "Forecast" | "Purchasing" | "Recipes" | "Imports" | "Finance" | "Waste" | "System";

export type Alert = {
  id: string;
  businessId: string;
  locationId: string;
  category: AlertCategory;
  severity: "Critical" | "Warning" | "Info";
  title: string;
  description: string;
  relatedItem?: string;
  status: "New" | "Acknowledged" | "Resolved" | "Dismissed";
  createdAt: string;
};

export type NotificationSetting = { id: string; channel: "In-app" | "Email" | "WhatsApp" | "Telegram" | "Push"; enabled: boolean };

export type WasteEntry = { id: string; businessId: string; locationId: string; inventoryItemId: string; reason: string; quantity: number; cost: number; createdAt: string };

export type InventoryCountItem = { inventoryItemId: string; expected: number; actual: number; variance: number };
export type InventoryCount = { id: string; businessId: string; locationId: string; storageLocationId: string; createdAt: string; items: InventoryCountItem[] };

export type ActivityLog = { id: string; entityType: string; entityId: string; action: string; actorName: string; createdAt: string };

export type SubscriptionPlan = "Free / Demo" | "Starter" | "Pro" | "Chain";

export type BillingAccount = {
  id: string;
  businessId: string;
  currentPlan: SubscriptionPlan;
  locationsUsed: number;
  importsThisMonth: number;
  forecastRuns: number;
};
