"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Maximize2, Minimize2, Network, Hash, Globe } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { expandIPv6, compressIPv6, isValidIPv6 } from "@/lib/network-utils";
import { toast } from "sonner";

export default function IPv6Calculator() {
  const { t } = useLanguage();
  const [ip, setIp] = useState("2001:0db8:85a3:0000:0000:8a2e:0370:7334");
  const [prefix, setPrefix] = useState(64);
  const [expanded, setExpanded] = useState("");
  const [compressed, setCompressed] = useState("");
  const [networkPrefix, setNetworkPrefix] = useState("");
  const [interfaceId, setInterfaceId] = useState("");
  const [isValid, setIsValid] = useState(false);

  useEffect(() => {
    if (isValidIPv6(ip)) {
      setIsValid(true);
      const exp = expandIPv6(ip);
      setExpanded(exp);
      setCompressed(compressIPv6(ip));

      // simple prefix/interface split calculation based on expanded form
      // expanded form is 8 groups of 4 chars (16 bits each) = 128 bits total
      // remove colons to get raw hex string
      const rawHex = exp.replace(/:/g, "");
      const prefixNibbles = Math.ceil(prefix / 4);
      const prefixHex = rawHex.substring(0, prefixNibbles);
      const interfaceHex = rawHex.substring(prefixNibbles);

      // Format back to groups of 4 for readability
      const formatHex = (hex: string) => hex.match(/.{1,4}/g)?.join(":") || "";

      setNetworkPrefix(formatHex(prefixHex) + "::/" + prefix);
      setInterfaceId("::" + formatHex(interfaceHex));
    } else {
      setIsValid(false);
      setExpanded("");
      setCompressed("");
      setNetworkPrefix("");
      setInterfaceId("");
    }
  }, [ip, prefix]);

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
            {t.tools.ipv6.address}
          </label>
          <div className="relative">
            <input
              type="text"
              value={ip}
              onChange={(e) => setIp(e.target.value)}
              className="w-full bg-[#0B0F1A] border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#06B6D4] focus:ring-1 focus:ring-[#06B6D4] transition-all font-mono"
              placeholder="2001:db8::1"
            />
            <div
              className={`absolute right-3 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full ${isValid ? "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]" : "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]"}`}
            />
          </div>
        </div>

        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            {t.tools.ipv6.prefix} (/{prefix})
          </label>
          <div className="flex items-center gap-4">
            <input
              type="range"
              min="0"
              max="128"
              value={prefix}
              onChange={(e) => setPrefix(parseInt(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#06B6D4]"
            />
            <span className="font-mono text-[#06B6D4] font-bold text-lg min-w-[3ch]">
              {prefix}
            </span>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {isValid && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {/* Expanded Form */}
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="col-span-1 md:col-span-2 bg-[#161E2E]/50 border border-slate-700/30 rounded-xl p-6 backdrop-blur-sm group hover:border-[#06B6D4]/30 transition-all"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#0B0F1A] border border-slate-700/50">
                    <Maximize2 className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="text-white font-medium">
                    {t.tools.ipv6.results.expanded}
                  </h3>
                </div>
                <button
                  onClick={() => handleCopy(expanded, "Expanded IP")}
                  className="p-2 text-slate-500 hover:text-white rounded-md hover:bg-white/5 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="font-mono text-slate-300 break-all bg-[#0B0F1A] p-4 rounded-lg border border-slate-800/50">
                {expanded}
              </p>
            </motion.div>

            {/* Compressed Form */}
            <div className="bg-[#161E2E]/50 border border-slate-700/30 rounded-xl p-6 backdrop-blur-sm hover:border-[#06B6D4]/30 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#0B0F1A] border border-slate-700/50">
                    <Minimize2 className="w-5 h-5 text-green-400" />
                  </div>
                  <h3 className="text-white font-medium">
                    {t.tools.ipv6.results.compressed}
                  </h3>
                </div>
                <button
                  onClick={() => handleCopy(compressed, "Compressed IP")}
                  className="p-2 text-slate-500 hover:text-white rounded-md hover:bg-white/5 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="font-mono text-slate-300 break-all bg-[#0B0F1A] p-4 rounded-lg border border-slate-800/50">
                {compressed}
              </p>
            </div>

            {/* Network Prefix */}
            <div className="bg-[#161E2E]/50 border border-slate-700/30 rounded-xl p-6 backdrop-blur-sm hover:border-[#06B6D4]/30 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#0B0F1A] border border-slate-700/50">
                    <Globe className="w-5 h-5 text-purple-400" />
                  </div>
                  <h3 className="text-white font-medium">
                    {t.tools.ipv6.results.prefix}
                  </h3>
                </div>
                <button
                  onClick={() => handleCopy(networkPrefix, "Network Prefix")}
                  className="p-2 text-slate-500 hover:text-white rounded-md hover:bg-white/5 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="font-mono text-slate-300 break-all bg-[#0B0F1A] p-4 rounded-lg border border-slate-800/50">
                {networkPrefix}
              </p>
            </div>

            {/* Interface ID */}
            <div className="bg-[#161E2E]/50 border border-slate-700/30 rounded-xl p-6 backdrop-blur-sm hover:border-[#06B6D4]/30 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-[#0B0F1A] border border-slate-700/50">
                    <Hash className="w-5 h-5 text-orange-400" />
                  </div>
                  <h3 className="text-white font-medium">
                    {t.tools.ipv6.results.interfaceId}
                  </h3>
                </div>
                <button
                  onClick={() => handleCopy(interfaceId, "Interface ID")}
                  className="p-2 text-slate-500 hover:text-white rounded-md hover:bg-white/5 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <p className="font-mono text-slate-300 break-all bg-[#0B0F1A] p-4 rounded-lg border border-slate-800/50">
                {interfaceId}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
