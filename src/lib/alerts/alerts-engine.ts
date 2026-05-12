import type { Alert, InventoryItem, PurchaseOrder } from "@/types";

export function generateOperationalAlerts(params: {
  businessId: string;
  locationId: string;
  inventory: InventoryItem[];
  purchaseOrders: PurchaseOrder[];
  lowConfidenceItems: number;
  importQualityLow?: boolean;
}) {
  const alerts: Alert[] = [];

  params.inventory.forEach((item) => {
    if (item.currentStock <= 0) {
      alerts.push({
        id: `alert-out-${item.id}`,
        businessId: params.businessId,
        locationId: params.locationId,
        category: "Stock",
        severity: "Critical",
        title: `${item.name} out of stock`,
        description: "Current stock is zero. Reorder immediately.",
        relatedItem: item.name,
        status: "New",
        createdAt: new Date().toISOString(),
      });
    } else if (item.currentStock <= item.reorderPoint) {
      alerts.push({
        id: `alert-low-${item.id}`,
        businessId: params.businessId,
        locationId: params.locationId,
        category: "Stock",
        severity: "Warning",
        title: `${item.name} low stock`,
        description: "Current stock is at or below reorder point.",
        relatedItem: item.name,
        status: "New",
        createdAt: new Date().toISOString(),
      });
    }
  });

  params.purchaseOrders
    .filter((po) => po.status === "Pending approval")
    .forEach((po) => {
      alerts.push({
        id: `alert-po-${po.id}`,
        businessId: params.businessId,
        locationId: params.locationId,
        category: "Purchasing",
        severity: "Warning",
        title: `${po.number} requires approval`,
        description: "Purchase order is pending approval.",
        relatedItem: po.number,
        status: "New",
        createdAt: new Date().toISOString(),
      });
    });

  if (params.lowConfidenceItems > 0) {
    alerts.push({
      id: `alert-fc-${Date.now()}`,
      businessId: params.businessId,
      locationId: params.locationId,
      category: "Forecast",
      severity: "Warning",
      title: "Low forecast confidence items",
      description: `${params.lowConfidenceItems} forecast items are below confidence threshold.`,
      status: "New",
      createdAt: new Date().toISOString(),
    });
  }

  if (params.importQualityLow) {
    alerts.push({
      id: `alert-import-${Date.now()}`,
      businessId: params.businessId,
      locationId: params.locationId,
      category: "Imports",
      severity: "Warning",
      title: "Import quality low",
      description: "Recent import quality score is below 70.",
      status: "New",
      createdAt: new Date().toISOString(),
    });
  }

  return alerts;
}
