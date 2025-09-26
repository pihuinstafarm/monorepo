import withFlowbiteReact from "flowbite-react/plugin/nextjs";
import { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["pg"],
typescript: {
    ignoreBuildErrors: true,
  },

 
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default withFlowbiteReact(nextConfig);
