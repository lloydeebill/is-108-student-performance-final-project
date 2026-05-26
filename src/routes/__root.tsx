import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import {
  LayoutDashboard,
  Database,
  SlidersHorizontal,
  Brain,
  LineChart,
  Search,
  Bell,
} from "lucide-react";
import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <p className="mt-2 text-sm text-muted-foreground">Page not found.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ClarityEdu — Student Performance Predictive Modeling" },
      {
        name: "description",
        content:
          "Predictive BI dashboard for student performance using KNN, SVM and ANN classifiers.",
      },
      { property: "og:title", content: "ClarityEdu — Student Performance Predictive Modeling" },
      { name: "twitter:title", content: "ClarityEdu — Student Performance Predictive Modeling" },
      {
        property: "og:description",
        content:
          "Predictive BI dashboard for student performance using KNN, SVM and ANN classifiers.",
      },
      {
        name: "twitter:description",
        content:
          "Predictive BI dashboard for student performance using KNN, SVM and ANN classifiers.",
      },

      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/dataset", label: "Dataset Explorer", icon: Database },
  { to: "/preprocessing", label: "Preprocessing", icon: SlidersHorizontal },
  { to: "/training", label: "Model Training", icon: Brain },
  { to: "/evaluation", label: "Evaluation & BI", icon: LineChart },
] as const;

function Sidebar() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });
  return (
    <aside className="hidden lg:flex w-64 shrink-0 flex-col border-r border-slate-100 bg-sidebar h-screen sticky top-0">
      <div className="px-6 pt-6 pb-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="h-9 w-9 rounded-xl bg-primary grid place-items-center text-primary-foreground font-bold">
            C
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight">ClarityEdu</div>
            <div className="text-[11px] text-muted-foreground -mt-0.5">Predictive BI Suite</div>
          </div>
        </Link>
      </div>
      <div className="px-4 mb-3">
        <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            placeholder="Search here..."
            className="bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none w-full"
          />
        </div>
      </div>
      <nav className="px-3 flex-1 space-y-1">
        <div className="px-3 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Workspace
        </div>
        {NAV.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "bg-primary text-primary-foreground font-medium shadow-sm shadow-primary/20"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${active ? "" : "text-slate-400 group-hover:text-slate-600"}`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 m-3 rounded-xl border border-slate-100 bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-chart-5 grid place-items-center text-primary-foreground text-xs font-bold">
            PR
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate">Prof. Reyes</div>
            <div className="text-[11px] text-muted-foreground truncate">prof.reyes@uni.edu</div>
          </div>
        </div>
      </div>
    </aside>
  );
}

function Topbar() {
  return (
    <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
      <Link to="/" className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-primary grid place-items-center text-primary-foreground font-bold text-sm">
          C
        </div>
        <span className="text-sm font-bold">ClarityEdu</span>
      </Link>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Bell className="h-4 w-4" />
      </div>
    </div>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex bg-background">
        <Sidebar />
        <div className="flex-1 min-w-0 flex flex-col">
          <Topbar />
          <main className="flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </QueryClientProvider>
  );
}
