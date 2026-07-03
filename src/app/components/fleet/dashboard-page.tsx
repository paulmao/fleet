import { useMemo, useState } from "react";
import { MetricCards } from "./metric-cards";
import { ModalityFilter, type ModalityFilterValue } from "./modality-filter";
import { ShipmentList } from "./shipment-list";
import { LiveMap } from "./live-map";
import { AlertsPanel } from "./alerts-panel";
import { ExpandedMapModal } from "./map/expanded-map-modal";
import { SHIPMENTS } from "../../data/mock-shipments";

export function DashboardPage() {
  // Single modality filter shared by the map and the shipment list.
  const [listFilter, setListFilter] = useState<ModalityFilterValue>("all");
  const [mapExpanded, setMapExpanded] = useState(false);

  const listShipments = useMemo(
    () => (listFilter === "all" ? SHIPMENTS : SHIPMENTS.filter((s) => s.modality === listFilter)),
    [listFilter],
  );

  const metrics = useMemo(() => {
    const closed = new Set(["delivered"]);
    const active = SHIPMENTS.filter((s) => !closed.has(s.status));
    return {
      total: active.length,
      inTransit: SHIPMENTS.filter((s) => s.status === "inTransit").length,
      attention: SHIPMENTS.filter((s) => s.attention).length,
      incidents: SHIPMENTS.filter((s) => s.status === "incident").length,
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-5 md:px-6">
      <MetricCards
        total={metrics.total}
        inTransit={metrics.inTransit}
        attention={metrics.attention}
        incidents={metrics.incidents}
      />

      <div className="mt-5">
        <ModalityFilter value={listFilter} onChange={setListFilter} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-4">
          <LiveMap shipments={listShipments} onExpand={() => setMapExpanded(true)} />
          <ShipmentList shipments={listShipments} />
        </div>

        <div className="lg:sticky lg:top-5 lg:self-start">
          <AlertsPanel />
        </div>
      </div>

      <ExpandedMapModal
        open={mapExpanded}
        onClose={() => setMapExpanded(false)}
        shipments={SHIPMENTS}
      />
    </main>
  );
}
