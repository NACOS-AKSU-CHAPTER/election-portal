import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, FileCheck2, Search, ShieldCheck, XCircle } from "lucide-react";
import { useElection } from "@/context/ElectionContext";

export const VerifyReceiptPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { lookupReceipt, receipts, elections } = useElection();

  const [hashInput, setHashInput] = useState(searchParams.get("hash") || "");
  const [searched, setSearched] = useState(Boolean(searchParams.get("hash")));

  const result = searched && hashInput.trim() ? lookupReceipt(hashInput) : null;

  const getElectionTitle = (id: string) =>
    elections.find((e) => e.id === id)?.title || "Election";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-2">
        <div className="h-12 w-12 rounded-2xl bg-primary/10 text-primary mx-auto flex items-center justify-center">
          <FileCheck2 className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-foreground">
          Public Ballot Receipt Verification
        </h1>
        <p className="text-sm text-muted-foreground max-w-xl mx-auto">
          Enter your anonymous SHA-256 voting receipt hash to confirm your ballot is recorded in
          the official ELCOM tally. Candidate selections are never disclosed.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="bg-white border border-border rounded-2xl p-6 card-shadow flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-muted-foreground absolute left-3.5 top-3.5" />
          <input
            type="text"
            required
            value={hashInput}
            onChange={(e) => {
              setHashInput(e.target.value);
              setSearched(false);
            }}
            placeholder="Enter receipt hash e.g. ELC-4A9F-..."
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-input font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors"
        >
          Verify Hash
        </button>
      </form>

      {searched && hashInput.trim() && (
        result ? (
          <div className="bg-emerald-50 border-2 border-emerald-500/40 rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-900 font-extrabold text-lg">
              <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              Verified Official Ballot Receipt
            </div>
            <div className="grid sm:grid-cols-2 gap-3 text-xs pt-2">
              <div className="bg-white rounded-xl p-3 border border-emerald-200">
                <div className="text-muted-foreground">Receipt Hash</div>
                <div className="font-mono font-bold text-primary text-sm mt-0.5">
                  {result.receipt_hash}
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 border border-emerald-200">
                <div className="text-muted-foreground">Election</div>
                <div className="font-bold text-foreground mt-0.5">
                  {getElectionTitle(result.election_id)}
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 border border-emerald-200">
                <div className="text-muted-foreground">Department Code &amp; Positions</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {result.department_code} • {result.positions_count} positions voted
                </div>
              </div>
              <div className="bg-white rounded-xl p-3 border border-emerald-200">
                <div className="text-muted-foreground">Timestamp Recorded</div>
                <div className="font-semibold text-foreground mt-0.5">
                  {new Date(result.cast_at).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-3 text-red-900">
            <XCircle className="h-6 w-6 text-red-600 shrink-0" />
            <div>
              <div className="font-bold">Receipt Not Found</div>
              <p className="text-xs mt-0.5">
                No ballot receipt matches <span className="font-mono font-bold">{hashInput}</span>.
                Double-check for typos and try again.
              </p>
            </div>
          </div>
        )
      )}

      {/* Recent public ledger hashes */}
      <div className="bg-white border border-border rounded-2xl p-6 card-shadow space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-foreground">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Recent Public Ledger Receipts
          </div>
          <span className="text-xs text-muted-foreground">
            Showing latest 8 of {receipts.length}
          </span>
        </div>

        <div className="divide-y divide-border">
          {receipts.slice(0, 8).map((r) => (
            <div
              key={r.receipt_hash}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setHashInput(r.receipt_hash);
                    setSearched(true);
                  }}
                  className="font-mono font-bold text-primary hover:underline"
                >
                  {r.receipt_hash}
                </button>
                <div className="text-muted-foreground">{getElectionTitle(r.election_id)}</div>
              </div>
              <div className="flex items-center gap-3 text-muted-foreground">
                <span className="font-mono bg-secondary text-primary px-2 py-0.5 rounded font-semibold">
                  {r.department_code}
                </span>
                <span>{new Date(r.cast_at).toLocaleTimeString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
