export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // This is a simple passthrough layout
  // Authentication is handled by the (dashboard) route group layout
  return <>{children}</>;
}
