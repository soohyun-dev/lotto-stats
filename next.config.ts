import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 사이트를 마지막으로 빌드(=데이터 반영 후 재배포)한 시각. 홈의 "업데이트" 표시에 쓴다
  env: { SITE_BUILT_AT: new Date().toISOString() },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
