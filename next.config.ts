import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["docx", "exceljs", "apify-client"],
};

export default nextConfig;
