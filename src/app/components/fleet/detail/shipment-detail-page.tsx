import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { ArrowLeft } from "lucide-react";
import { SHIPMENTS } from "../../../data/mock-shipments";
import { getShipmentDetail, removeIncident, type Package } from "../../../data/shipment-details";
import { DetailHeader } from "./detail-header";
import { SummaryPanel } from "./summary-panel";
import { PackagesTable } from "./packages-table";
import { PackageDrawer } from "./package-drawer";
import { MiniMap } from "./mini-map";
import { CourierSection } from "./courier-section";
import { DocumentsSection } from "./documents-section";
import { IncidentsSection } from "./incidents-section";
import { HistoryModal } from "./history-modal";
import { IncidentFormModal } from "./incident-form-modal";
import { ExpandedMapModal } from "../map/expanded-map-modal";

export function ShipmentDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  // Auto-open history modal when navigated here with ?history=1 (e.g. from alert center).
  const [historyOpen, setHistoryOpen] = useState(searchParams.get("history") === "1");
  const [incidentFormOpen, setIncidentFormOpen] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);
  // Bumped after saving an incident to force detail (and its manual incidents) to recompute.
  const [refreshToken, setRefreshToken] = useState(0);

  const shipment = useMemo(() => SHIPMENTS.find((s) => s.id === id), [id]);
  const detail = useMemo(
    () => (shipment ? getShipmentDetail(shipment) : null),
    [shipment, refreshToken],
  );

  // Auto-open the package drawer when navigated here with ?package=<code> (e.g. from global search).
  const packageParam = searchParams.get("package");
  const [drawerPkg, setDrawerPkg] = useState<Package | null>(
    () => detail?.packages.find((p) => p.packageCode === packageParam) ?? null,
  );
  useEffect(() => {
    if (!packageParam || !detail) return;
    const match = detail.packages.find((p) => p.packageCode === packageParam);
    if (match) setDrawerPkg(match);
  }, [packageParam, detail]);

  if (!shipment || !detail) {
    return (
      <main className="mx-auto w-full max-w-[1400px] px-4 py-10 md:px-6">
        <p style={{ color: "var(--text-primary)", fontSize: 16 }}>Envío no encontrado.</p>
        <Link to="/" style={{ color: "var(--brand-blue)", fontSize: 14, fontWeight: 600 }}>
          Volver al panel
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-[1400px] px-4 py-5 md:px-6">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1.5"
        style={{ color: "var(--text-secondary)", fontSize: 13, fontWeight: 500 }}
      >
        <ArrowLeft size={15} />
        Volver al panel
      </Link>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        {/* Left column — full guía picture, visible without extra clicks. */}
        <div className="flex flex-col gap-4">
          <DetailHeader shipment={shipment} onOpenHistory={() => setHistoryOpen(true)} />
          <SummaryPanel shipment={shipment} detail={detail} />
          <PackagesTable packages={detail.packages} onRowClick={setDrawerPkg} />
          {shipment.modality === "courier" && detail.courier && (
            <CourierSection courier={detail.courier} />
          )}
          <MiniMap shipment={shipment} onExpand={() => setMapExpanded(true)} />
        </div>

        {/* Right column — metadata / audit trail. */}
        <div className="flex flex-col gap-4">
          <DocumentsSection documents={detail.documents} />
          <IncidentsSection
            incidents={detail.incidents}
            onRegister={() => setIncidentFormOpen(true)}
            onRemove={(incidentId) => {
              removeIncident(shipment.id, incidentId);
              setRefreshToken((t) => t + 1);
            }}
          />
        </div>
      </div>

      <HistoryModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        tracking={shipment.tracking}
        history={detail.history}
      />

      <PackageDrawer
        pkg={drawerPkg}
        modality={shipment.modality}
        shipmentStatus={shipment.status}
        onClose={() => setDrawerPkg(null)}
      />

      <IncidentFormModal
        open={incidentFormOpen}
        onClose={() => setIncidentFormOpen(false)}
        onSaved={() => {
          setIncidentFormOpen(false);
          setRefreshToken((t) => t + 1);
        }}
        shipment={shipment}
        packages={detail.packages}
      />

      <ExpandedMapModal
        open={mapExpanded}
        onClose={() => setMapExpanded(false)}
        shipments={SHIPMENTS}
        focusShipmentId={shipment.id}
      />
    </main>
  );
}
