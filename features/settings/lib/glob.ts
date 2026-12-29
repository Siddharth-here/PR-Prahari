function globToRegExp(pattern: string) {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*\*/g, "::DOUBLE_STAR::")
    .replace(/\*/g, "[^/]*")
    .replace(/::DOUBLE_STAR::/g, ".*")
    .replace(/\?/g, "[^/]");

  return new RegExp(`^${escaped}$`);
}

export function matchesIgnoredGlob(filePath: string, patterns: string[]) {
  const normalizedPath = filePath.replace(/\\/g, "/");
  const fileName = normalizedPath.split("/").pop() ?? normalizedPath;

  return patterns.some((pattern) => {
    const regex = globToRegExp(pattern);
    return regex.test(normalizedPath) || regex.test(fileName);
  });
}
