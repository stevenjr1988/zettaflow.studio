type Rule = { source: string; destination: string };
export function createNextConfig(
  name: string,
  defaultSegment: string,
): {
  transpilePackages: string[];
  rewrites(): Promise<{
    beforeFiles: Rule[];
    afterFiles: Rule[];
    fallback: Rule[];
  }>;
};
