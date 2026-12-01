import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Copy, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useElection } from "@/context/ElectionContext";

export const VerifyReceiptPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { lookupReceipt, receipts, elections } = useElection();

  const [hashInput, setHashInput] = useState(searchParams.get("hash") || "");
  const [searched, setSearched] = useState(Boolean(searchParams.get("hash")));
  const [ledgerElectionFilter, setLedgerElectionFilter] = useState<string>("all");

  const result = searched && hashInput.trim() ? lookupReceipt(hashInput) : null;

  const filteredReceipts = useMemo(() => {
    if (ledgerElectionFilter === "all") return receipts;
    return receipts.filter((r) => r.election_id === ledgerElectionFilter);
  }, [receipts, ledgerElectionFilter]);

  const getElectionTitle = (id: string) =>
    elections.find((e) => e.id === id)?.title || "Election";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
  };

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    toast.success("Receipt hash copied.");
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#fafafa] pb-16">
      {/* Editorial Header */}
      <div className="bg-white border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-widest text-muted-foreground">
              Public Audit Ledger
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Verify Your Ballot Receipt
            </h1>
            <p className="text-sm text-muted-foreground max-w-2xl">
              Enter the anonymous SHA-256 hash you received after voting to confirm your ballot is
              included in the official tally. Your candidate choices remain completely secret.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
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
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-input bg-white font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-colors"
            >
              Verify Hash
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Verification Result Certificate */}
        {searched && hashInput.trim() && (
          result ? (
            <div className="bg-white border-2 border-primary rounded-2xl p-6 space-y-5 card-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
                <div className="flex items-center gap-2.5 text-foreground font-extrabold text-lg">
                  <CheckCircle2 className="h-6 w-6 text-primary shrink-0" />
                  Verified Official Ballot Receipt
                </div>
                <button
                  type="button"
                  onClick={() => copyHash(result.receipt_hash)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-border hover:border-foreground/30 self-start sm:self-auto"
                >
                  <Copy className="h-3.5 w-3.5" /> Copy Hash
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-[#fafafa] border border-border">
                  <div className="font-mono text-[10px] uppercase text-muted-foreground">
                    Receipt Hash
                  </div>
                  <div className="font-mono font-bold text-primary text-sm mt-1">
                    {result.receipt_hash}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#fafafa] border border-border">
                  <div className="font-mono text-[10px] uppercase text-muted-foreground">
                    Election
                  </div>
                  <div className="font-bold text-foreground mt-1">
                    {getElectionTitle(result.election_id)}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#fafafa] border border-border">
                  <div className="font-mono text-[10px] uppercase text-muted-foreground">
                    Department &amp; Scope
                  </div>
                  <div className="font-semibold text-foreground mt-1">
                    {result.department_code} · {result.positions_count} positions tallied
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#fafafa] border border-border">
                  <div className="font-mono text-[10px] uppercase text-muted-foreground">
                    Recorded At
                  </div>
                  <div className="font-semibold text-foreground mt-1">
                    {new Date(result.cast_at).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-destructive/40 rounded-2xl p-5 flex items-start gap-3 card-shadow">
              <XCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-sm text-foreground">Receipt Not Found</div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  No ballot receipt matches{" "}
                  <span className="font-mono font-bold text-foreground">{hashInput}</span>. Check
                  for typos and try again.
                </p>
              </div>
            </div>
          )
        )}

        {/* Filterable Public Receipt Ledger */}
        <div className="bg-white border border-border rounded-2xl overflow-hidden card-shadow">
          <div className="px-6 py-4 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-sm text-foreground">Recent Public Ledger Receipts</h2>
              <p className="text-xs text-muted-foreground">
                Showing latest 10 of {filteredReceipts.length} recorded ballots
              </p>
            </div>
            <select
              value={ledgerElectionFilter}
              onChange={(e) => setLedgerElectionFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-input bg-white text-xs font-semibold"
            >
              <option value="all">All Elections</option>
              {elections.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          </div>

          <div className="divide-y divide-border">
            {filteredReceipts.slice(0, 10).map((r) => (
              <div
                key={r.receipt_hash}
                className="px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#fafafa] transition-colors"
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
                  <div className="text-muted-foreground mt-0.5">
                    {getElectionTitle(r.election_id)}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-muted-foreground font-mono">
                  <span className="text-foreground font-semibold">{r.department_code}</span>
                  <span>·</span>
                  <span>{new Date(r.cast_at).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
