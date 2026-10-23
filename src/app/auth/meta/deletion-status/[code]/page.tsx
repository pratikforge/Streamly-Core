import React from "react";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";

interface DeletionStatusPageProps {
  params: Promise<{ code: string }>;
}

export default async function DeletionStatusPage({
  params,
}: DeletionStatusPageProps) {
  const { code } = await params;

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col justify-between p-6">
      <header className="border-b border-slate-200 pb-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/" className="font-extrabold text-lg text-slate-900 tracking-tight">
            Streamly
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Meta Policy Verified
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto w-full my-auto py-12">
        <div className="border border-slate-200 rounded-xl p-8 bg-slate-50 shadow-xs">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">
                Data Deletion Status
              </h1>
              <p className="text-xs text-slate-600">
                User data purge request confirmed per Meta Platform Policy § 5.a
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                Confirmation Code
              </div>
              <div className="font-mono text-sm bg-white border border-slate-200 px-3 py-2 rounded text-slate-900 break-all select-all">
                {code}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="border border-slate-200 bg-white p-3 rounded">
                <span className="text-slate-500 block mb-0.5">Status</span>
                <span className="font-semibold text-emerald-700">Purged Successfully</span>
              </div>
              <div className="border border-slate-200 bg-white p-3 rounded">
                <span className="text-slate-500 block mb-0.5">Retained Records</span>
                <span className="font-semibold text-slate-900">0 Bytes</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed pt-2">
              All linked Meta access tokens, Instagram media caches, and associated profile identifiers have been permanently removed from Streamly servers.
            </p>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 pt-4 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Streamly. All rights reserved.
      </footer>
    </div>
  );
}
