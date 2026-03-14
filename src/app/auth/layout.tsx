export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-hero-glow">
      <div className="section-shell flex min-h-screen items-center justify-center py-12">
        <div className="w-full max-w-[980px]">
          {children}
        </div>
      </div>
    </div>
  );
}
