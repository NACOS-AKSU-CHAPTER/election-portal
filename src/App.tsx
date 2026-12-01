import React, { Suspense, lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { ElectionProvider } from "@/context/ElectionContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

// Route-level lazy loading so voters only download the code for the page they visit
const HomePage = lazy(() => import("@/pages/HomePage").then((m) => ({ default: m.HomePage })));
const VerifyVoterPage = lazy(() =>
  import("@/pages/VerifyVoterPage").then((m) => ({ default: m.VerifyVoterPage }))
);
const CandidatesPage = lazy(() =>
  import("@/pages/CandidatesPage").then((m) => ({ default: m.CandidatesPage }))
);
const VotingBoothPage = lazy(() =>
  import("@/pages/VotingBoothPage").then((m) => ({ default: m.VotingBoothPage }))
);
const ResultsPage = lazy(() =>
  import("@/pages/ResultsPage").then((m) => ({ default: m.ResultsPage }))
);
const VerifyReceiptPage = lazy(() =>
  import("@/pages/VerifyReceiptPage").then((m) => ({ default: m.VerifyReceiptPage }))
);
const ElcomBoardPage = lazy(() =>
  import("@/pages/ElcomBoardPage").then((m) => ({ default: m.ElcomBoardPage }))
);
const CandidateDashboardPage = lazy(() =>
  import("@/pages/CandidateDashboardPage").then((m) => ({ default: m.CandidateDashboardPage }))
);
const AdminPage = lazy(() => import("@/pages/AdminPage").then((m) => ({ default: m.AdminPage })));

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-muted-foreground">
    <div className="h-7 w-7 rounded-full border-2 border-primary/25 border-t-primary animate-spin" />
    <span className="text-xs font-mono tracking-wider uppercase">Loading...</span>
  </div>
);

const AppLayout: React.FC = () => {
  const location = useLocation();
  const isDedicatedDashboard =
    location.pathname === "/elcom" ||
    location.pathname.startsWith("/elcom/") ||
    location.pathname === "/candidate" ||
    location.pathname.startsWith("/candidate/") ||
    location.pathname === "/admin" ||
    location.pathname.startsWith("/admin/");

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {!isDedicatedDashboard && <Navbar />}
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/verify" element={<VerifyVoterPage />} />
            <Route path="/candidates" element={<CandidatesPage />} />
            <Route path="/vote" element={<VotingBoothPage />} />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/verify-receipt" element={<VerifyReceiptPage />} />
            <Route path="/elcom" element={<ElcomBoardPage />} />
            <Route path="/candidate" element={<CandidateDashboardPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </main>
      {!isDedicatedDashboard && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ElectionProvider>
      <BrowserRouter>
        <AppLayout />
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </ElectionProvider>
  );
};

export default App;
