import { Outlet } from "react-router";
import { Header } from "./header";

export function RootLayout() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--app-bg)" }}>
      <Header />
      <Outlet />
    </div>
  );
}
