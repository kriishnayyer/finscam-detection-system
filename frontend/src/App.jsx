import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import { AppShell } from "@/components/AppShell";
import { LoadingSpinner } from "@/components/LoadingSpinner";

const HomePage = lazy(() => import("@/pages/HomePage").then((module) => ({ default: module.HomePage })));
const LiveMonitoringPage = lazy(() =>
  import("@/pages/LiveMonitoringPage").then((module) => ({ default: module.LiveMonitoringPage })),
);
const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((module) => ({ default: module.DashboardPage })),
);
const CaseDetailsPage = lazy(() =>
  import("@/pages/CaseDetailsPage").then((module) => ({ default: module.CaseDetailsPage })),
);

function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Suspense fallback={<LoadingSpinner label="Loading page..." />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/monitor" element={<LiveMonitoringPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/cases/:caseId" element={<CaseDetailsPage />} />
          </Routes>
        </Suspense>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
