"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Calculator, Network, Binary, Grid } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import {
  calculateIPv4Subnet,
  ipv4ToBinary,
  isValidIPv4,
} from "@/lib/network-utils";
import { toast } from "sonner"; // Assuming sonner is used, or basic alert

export default function IPv4Calculator() {
  const { t } = useLanguage();
  const [ip, setIp] = useState("192.168.1.1");
  const [cidr, setCidr] = useState(24);
  const [results, setResults] = useState<any>(null);
  const [binaryIp, setBinaryIp] = useState<string[]>([]);

  useEffect(() => {
    if (isValidIPv4(ip)) {
      const res = calculateIPv4Subnet(ip, cidr);
      setResults(res);
      setBinaryIp(ipv4ToBinary(ip));
    } else {
      setResults(null);
      setBinaryIp([]);
    }
  }, [ip, cidr]);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied!`);
  };

  return (
    <div className="space-y-8">
      {/* Input Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            {t.tools.ipv4.ipAddress}
          </label>
          <div className="relative">
            <input
              type="text"
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              className="w-full bg-[#0B0F1A] border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] transition-all font-mono"
              placeholder="192.168.1.1"
            />
            <div
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${results ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" : "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"}`}
            />
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            {t.tools.ipv4.cidr} (/{cidr})
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="0"
              max="32"
              value={cidr}
              onChange={(e) => setCidr(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#06B6D4]"
            />
            <span className="font-mono text-[#06B6D4] font-bold text-lg min-w-[3ch]">
              {cidr}
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {results && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-8"
          >
            {/* Binary Visualization */}
            <div className="bg-[#161E2E]/50 border border-slate-700/30 rounded-2xl p-6 backdrop-blur-xl relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Binary className="w-5 h-5 text-[#06B6D4]" />
                {t.tools.ipv4.results.binary}
              </h3>

              <div className="flex flex-wrap gap-2 justify-center md:justify-start font-mono text-xs md:text-sm">
                {binaryIp.map((octet, i) => (
                  <div key={i} className="flex gap-0.5">
                    {octet.split("").map((bit, j) => {
                      const globalIndex = i * 8 + j;
                      const isNetwork = globalIndex < cidr;
                      return (
                        <div
                          key={`${i}-${j}`}
                          className={`w-6 h-8 md:w-8 md:h-10 flex items-center justify-center rounded border ${
                            isNetwork
                              ? "bg-[#06B6D4]/20 border-[#06B6D4]/30 text-[#06B6D4] shadow-[0_0_5px_rgba(6,182,212,0.2)]"
                              : "bg-slate-800/50 border-slate-700 text-slate-400"
                          }`}
                        >
                          {bit}
                        </div>
                      );
                    })}
                    {i < 3 && (
                      <div className="self-end text-slate-600 font-bold px-1">
                        .
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  label: t.tools.ipv4.results.network,
                  value: results.networkAddress,
                  icon: Network,
                  color: "text-blue-400",
                },
                {
                  label: t.tools.ipv4.results.broadcast,
                  value: results.broadcastAddress,
                  icon: Grid,
                  color: "text-purple-400",
                },
                {
                  label: t.tools.ipv4.results.mask,
                  value: results.subnetMask,
                  icon: Calculator,
                  color: "text-orange-400",
                },
                {
                  label: t.tools.ipv4.results.hosts,
                  value: results.totalHosts.toLocaleString(),
                  icon: Binary,
                  color: "text-green-400",
                },
                {
                  label: t.tools.ipv4.results.first,
                  value: results.firstHost,
                  icon: Network,
                  color: "text-slate-300",
                },
                {
                  label: t.tools.ipv4.results.last,
                  value: results.lastHost,
                  icon: Network,
                  color: "text-slate-300",
                },
                {
                  label: t.tools.ipv4.results.wildcard,
                  value: results.wildcardMask,
                  icon: Calculator,
                  color: "text-slate-300",
                },
              ].map((item, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ scale: 1.02 }}
                  className="bg-[#161E2E]/50 border border-slate-700/30 rounded-xl p-5 backdrop-blur-sm hover:border-[#06B6D4]/30 transition-all group"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="p-2 rounded-lg bg-[#0B0F1A] border border-slate-700/50">
                      <item.icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <button
                      onClick={() => handleCopy(item.value, item.label)}
                      className="p-1.5 text-slate-500 hover:text-white rounded-md hover:bg-white/5 transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-slate-400 text-xs font-medium uppercase tracking-wider mb-1">
                    {item.label}
                  </p>
                  <p className="text-white font-mono font-bold truncate">
                    {item.value}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
