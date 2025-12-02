export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.2),_transparent_55%)]" />
      <div className="relative z-10 w-full max-w-4xl rounded-3xl bg-slate-900/60 p-8 backdrop-blur">
        {children}
      </div>
    </div>
  );
}

