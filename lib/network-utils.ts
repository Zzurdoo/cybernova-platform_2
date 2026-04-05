export function isValidIPv4(ip: string): boolean {
  const parts = ip.split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    const num = parseInt(part, 10);
    return !isNaN(num) && num >= 0 && num <= 255 && part === num.toString();
  });
}

export function isValidIPv6(ip: string): boolean {
  const regex =
    /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^(([0-9a-fA-F]{1,4}:){0,7}|:):(([0-9a-fA-F]{1,4}:){0,7}|:)$/i;
  return regex.test(ip);
}

export function ipv4ToBinary(ip: string): string[] {
  if (!isValidIPv4(ip)) return ["00000000", "00000000", "00000000", "00000000"];
  return ip
    .split(".")
    .map((part) => parseInt(part, 10).toString(2).padStart(8, "0"));
}

export function calculateIPv4Subnet(ip: string, cidr: number) {
  if (!isValidIPv4(ip) || cidr < 0 || cidr > 32) return null;

  const ipParts = ip.split(".").map(Number);
  const maskBinary = "1".repeat(cidr).padEnd(32, "0");
  const maskParts = [
    parseInt(maskBinary.slice(0, 8), 2),
    parseInt(maskBinary.slice(8, 16), 2),
    parseInt(maskBinary.slice(16, 24), 2),
    parseInt(maskBinary.slice(24, 32), 2),
  ];

  const networkParts = ipParts.map((part, i) => part & maskParts[i]);
  const broadcastParts = networkParts.map(
    (part, i) => part | (~maskParts[i] & 255),
  );

  const totalHosts = Math.pow(2, 32 - cidr) - 2;
  const firstHostParts = [...networkParts];
  if (totalHosts > 0) firstHostParts[3]++;

  const lastHostParts = [...broadcastParts];
  if (totalHosts > 0) lastHostParts[3]--;

  return {
    networkAddress: networkParts.join("."),
    broadcastAddress: broadcastParts.join("."),
    firstHost: totalHosts > 0 ? firstHostParts.join(".") : "N/A",
    lastHost: totalHosts > 0 ? lastHostParts.join(".") : "N/A",
    totalHosts: totalHosts > 0 ? totalHosts : 0,
    subnetMask: maskParts.join("."),
    wildcardMask: maskParts.map((part) => 255 - part).join("."),
  };
}

export function expandIPv6(ip: string): string {
  if (!isValidIPv6(ip)) return "";

  // Simple expansion logic (handling ::)
  let expanded = ip;
  if (ip.includes("::")) {
    const [left, right] = ip.split("::");
    const leftParts = left ? left.split(":") : [];
    const rightParts = right ? right.split(":") : [];
    const missing = 8 - (leftParts.length + rightParts.length);
    const zeros = Array(missing).fill("0000");
    expanded = [...leftParts, ...zeros, ...rightParts].join(":");
  }

  return expanded
    .split(":")
    .map((part) => part.padStart(4, "0"))
    .join(":");
}

export function compressIPv6(ip: string): string {
  // Basic compression: remove leading zeros, replace longest sequence of 0:0 with ::
  // For this mvp, we can focus on simple normalization or rely on a library if needed.
  // Implementing a basic heuristic here.
  const parts = ip.split(":").map((p) => p.replace(/^0+/, "") || "0");

  // Detect longest sequence of zeros
  let bestStart = -1;
  let bestLen = 0;
  let currentStart = -1;
  let currentLen = 0;

  for (let i = 0; i < 8; i++) {
    if (parts[i] === "0") {
      if (currentStart === -1) currentStart = i;
      currentLen++;
    } else {
      if (currentLen > bestLen) {
        bestLen = currentLen;
        bestStart = currentStart;
      }
      currentStart = -1;
      currentLen = 0;
    }
  }
  if (currentLen > bestLen) {
    bestLen = currentLen;
    bestStart = currentStart;
  }

  if (bestLen > 1) {
    parts.splice(bestStart, bestLen, "");
    return parts.join(":").replace(/^:|:$/g, "::");
  }

  return parts.join(":");
}
