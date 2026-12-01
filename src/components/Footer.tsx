import React from "react";
import { Link } from "react-router-dom";
import { Award, Gavel, Lock, ShieldCheck } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border bg-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <ShieldCheck className="h-5 w-5 text-primary" />
            NACOS &amp; Faculty Electoral Committee (ELCOM)
          </div>
          <p className="text-xs text-muted-foreground max-w-md">
            Independent Departmental (NACOS) &amp; Faculty of Physical Sciences electronic voting
            platform. One accredited student, one secret verifiable ballot.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-muted-foreground">
          <Link to="/candidates" className="hover:text-primary transition-colors">
            Candidates
          </Link>
          <Link to="/results" className="hover:text-primary transition-colors">
            Live Results
          </Link>
          <Link to="/verify-receipt" className="hover:text-primary transition-colors">
            Verify Receipt
          </Link>
          <Link to="/elcom" className="hover:text-primary transition-colors flex items-center gap-1">
            <Gavel className="h-3.5 w-3.5" /> ELCOM Board
          </Link>
          <Link to="/candidate" className="hover:text-primary transition-colors flex items-center gap-1">
            <Award className="h-3.5 w-3.5" /> Candidate Portal
          </Link>
          <Link to="/admin" className="hover:text-primary transition-colors flex items-center gap-1">
            <Lock className="h-3.5 w-3.5" /> System Admin
          </Link>
        </div>
      </div>
    </footer>
  );
};
