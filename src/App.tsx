import React from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Toaster } from "sonner";
import { ElectionProvider } from "@/context/ElectionContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomePage } from "@/pages/HomePage";
import { VerifyVoterPage } from "@/pages/VerifyVoterPage";
import { CandidatesPage } from "@/pages/CandidatesPage";
import { VotingBoothPage } from "@/pages/VotingBoothPage";
import { ResultsPage } from "@/pages/ResultsPage";
import { VerifyReceiptPage } from "@/pages/VerifyReceiptPage";
import { AdminPage } from "@/pages/AdminPage";
import { ElcomBoardPage } from "@/pages/ElcomBoardPage";
import { CandidateDashboardPage } from "@/pages/CandidateDashboardPage";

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
