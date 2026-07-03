import { createBrowserRouter } from "react-router";
import { RootLayout } from "./components/fleet/root-layout";
import { DashboardPage } from "./components/fleet/dashboard-page";
import { ShipmentDetailPage } from "./components/fleet/detail/shipment-detail-page";
import { LotGuidePage } from "./components/fleet/lot-guide/lot-guide-page";
import { AlertsPage } from "./components/fleet/alerts/alerts-page";
import { ReportsPage } from "./components/fleet/reports/reports-page";
import { ManagerialDashboardPage } from "./components/fleet/managerial/managerial-dashboard-page";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: DashboardPage },
      { path: "shipment/:id", Component: ShipmentDetailPage },
      { path: "lot/:id", Component: LotGuidePage },
      { path: "alerts", Component: AlertsPage },
      { path: "reports", Component: ReportsPage },
      { path: "management", Component: ManagerialDashboardPage },
    ],
  },
]);
