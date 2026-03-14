import { PlatformShell } from "@/components/platform/platform-shell";
import { requireServerSession } from "@/lib/auth";

export default function PlatformLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = requireServerSession();
  return <PlatformShell session={session}>{children}</PlatformShell>;
}
