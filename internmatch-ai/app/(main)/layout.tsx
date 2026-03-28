import { AppSidebar } from "@/components/app-sidebar";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh w-full bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <AppSidebar />
      <main className="flex min-h-svh flex-1 flex-col overflow-auto">
        <div className="mx-auto w-full max-w-6xl flex-1 px-6 py-8 md:px-10">{children}</div>
      </main>
    </div>
  );
}
