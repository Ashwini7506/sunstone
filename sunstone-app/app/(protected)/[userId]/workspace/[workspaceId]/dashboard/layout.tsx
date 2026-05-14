/**
 * Sidebar lives in the parent workspace layout. Dashboard sub-routes just
 * render in the content area.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
