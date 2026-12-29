import { NonRetriableError } from "inngest";
import { RepoFile } from "../types";
import { prisma } from "@/lib/db";
import { CodeChunk } from "@/features/reviews/types/review";
import { inngest } from "@/features/inngest/client";
import { getPineconeIndex } from "@/features/pinecone/client";
import { getGithubApp } from "@/features/github/utils/github-app";

const MAX_FILE_SIZE_BYTES = 100_000;
const MAX_FILES = 200;
const MAX_CHUNK_LINES = 80;
const UPSERT_BATCH_SIZE = 90;
const STALE_SYNC_MS = 30 * 60 * 1000;

const CODE_EXTENSIONS = [
  // JavaScript / TypeScript / Web
  ".ts", ".tsx", ".mts", ".cts", ".js", ".jsx", ".mjs", ".cjs",
  ".vue", ".svelte", ".astro", ".coffee", ".litcoffee",

  // Web markup, styles & templates
  ".html", ".htm", ".xhtml", ".css", ".scss", ".sass", ".less", ".styl",
  ".ejs", ".hbs", ".handlebars", ".mustache", ".pug", ".jade", ".njk",
  ".twig", ".erb", ".jinja", ".jinja2", ".j2", ".liquid", ".heex",
  ".cshtml", ".razor",

  // Python
  ".py", ".pyi", ".pyx", ".pxd", ".pxi", ".pyw", ".ipynb",

  // Systems / compiled languages
  ".go", ".rs", ".zig", ".nim", ".cr", ".d", ".odin", ".v",
  ".c", ".h", ".cpp", ".cc", ".cxx", ".c++", ".hpp", ".hh", ".hxx",
  ".tcc", ".cu", ".cuh", ".inl",
  ".asm", ".s", ".ll", ".sol", ".move", ".cairo",

  // JVM
  ".java", ".kt", ".kts", ".scala", ".sc", ".groovy", ".gvy", ".gradle",
  ".clj", ".cljs", ".cljc", ".edn",

  // .NET
  ".cs", ".csx", ".fs", ".fsi", ".fsx", ".fsscript", ".vb", ".vbs",

  // Mobile / Apple
  ".swift", ".dart", ".m", ".mm",

  // Scripting / dynamic languages
  ".rb", ".rake", ".gemspec", ".ru", ".php", ".phtml",
  ".pl", ".pm", ".t", ".lua", ".r", ".jl", ".tcl",

  // Functional languages
  ".hs", ".lhs", ".ml", ".mli", ".mll", ".elm", ".purs",
  ".erl", ".hrl", ".ex", ".exs", ".gleam",
  ".lisp", ".lsp", ".cl", ".scm", ".ss", ".rkt", ".fnl", ".janet",
  ".idr", ".lidr", ".agda", ".lagda", ".lean", ".dhall",

  // Shell / system scripting
  ".sh", ".bash", ".zsh", ".fish", ".ksh",
  ".ps1", ".psm1", ".psd1", ".bat", ".cmd", ".awk", ".sed",

  // Legacy / scientific / other languages
  ".pas", ".dpr", ".f", ".for", ".f90", ".f95", ".f03", ".f08",
  ".ada", ".adb", ".ads", ".cob", ".cbl",
  ".sv", ".svh", ".vhd", ".vhdl",

  // Queries, schemas & APIs
  ".sql", ".prisma", ".graphql", ".gql", ".proto", ".thrift",
  ".cypher", ".sparql", ".rq", ".cue",

  // Config, data & IaC (often treated as code)
  ".json", ".jsonc", ".json5", ".xml", ".xsd", ".xsl", ".xslt", ".svg",
  ".yml", ".yaml", ".toml", ".ini", ".cfg", ".conf", ".properties",
  ".tf", ".tfvars", ".hcl", ".nomad", ".nix", ".bzl", ".star",

  // Docs / markup
  ".md", ".mdx", ".markdown", ".rst", ".txt", ".tex", ".bib",
  ".org", ".adoc", ".asciidoc",
];

const SKIPPED_FOLDERS = [
  // Dependencies / package managers
  "node_modules/", "bower_components/", "jspm_packages/",
  "vendor/", "site-packages/", "deps/", "Pods/",
  ".venv/", "venv/", "__pycache__/",

  // Common build outputs
  "dist/", "build/", "out/", "output/", "target/",
  "bin/", "obj/", "artifacts/", "release/", "debug/",
  "tmp/", "temp/", "zig-out/", "_build/", "_site/", "_gen/",

  // Generated code
  "generated/", "__generated__/", "gen/", ".generated/",
  "generated-sources/", "auto-generated/",

  // Frameworks & build-tool caches
  ".next/", ".nuxt/", ".svelte-kit/", ".astro/", ".output/",
  ".vercel/", ".netlify/", ".turbo/", ".parcel-cache/",
  ".docusaurus/", ".expo/", ".cache/", ".yarn/",
  ".gradle/", ".terraform/", ".dart_tool/", ".pub-cache/",

  // Python tooling
  ".pytest_cache/", ".mypy_cache/", ".ruff_cache/", ".tox/",
  ".eggs/", "htmlcov/", ".ipynb_checkpoints/",

  // Native / mobile / other ecosystems
  ".build/", ".swiftpm/", "DerivedData/",
  "cmake-build-debug/", "cmake-build-release/",
  ".stack-work/", "dist-newstack/", ".zig-cache/",

  // Cloud / IaC tooling
  "cdk.out/", ".serverless/", ".aws-sam/", ".pulumi/",

  // Testing, coverage & logs
  "coverage/", ".nyc_output/", "TestResults/",
  "test-results/", "playwright-report/", "allure-results/",
  "logs/", "log/", "reports/",

  // Static / generated sites & assets-only output
  "public/", "storybook-static/",

  // VCS / IDE / OS
  ".git/", ".hg/", ".svn/", ".idea/", ".vs/", ".vscode/",
];

type TreeEntry = {
  path?: string;
  type?: string;
  sha?: string;
  size?: number;
};

export function buildRepoNamespace(repoFullName: string) {
  return `${repoFullName.replace("/", "--")}--codebase`;
}

function hasCodeExtension(path: string) {
  return CODE_EXTENSIONS.some((extension) => path.endsWith(extension));
}

function isSkippedPath(path: string) {
  return SKIPPED_FOLDERS.some((folder) => path.includes(folder));
}

function isIndexableFile(entry: TreeEntry) {
  if (entry.type !== "blob" || !entry.path || !entry.sha) {
    return false;
  }

  if (entry.size && entry.size > MAX_FILE_SIZE_BYTES) {
    return false;
  }

  if (isSkippedPath(entry.path)) {
    return false;
  }

  return hasCodeExtension(entry.path);
}

function buildChunkId(filePath: string, part: number) {
  return `repo--${filePath}--part-${part}`;
}

function getErrorStatus(error: unknown) {
  if (typeof error === "object" && error !== null && "status" in error) {
    return typeof error.status === "number" ? error.status : null;
  }

  return null;
}

function isPermanentGithubError(status: number | null) {
  return status === 401 || status === 403 || status === 404;
}

export function chunkRepoFiles(files: RepoFile[]): CodeChunk[] {
  const chunks: CodeChunk[] = [];

  for (const file of files) {
    const lines = file.content.split("\n");

    for (let start = 0; start < lines.length; start += MAX_CHUNK_LINES) {
      const part = start / MAX_CHUNK_LINES;
      const text = lines.slice(start, start + MAX_CHUNK_LINES).join("\n");

      if (!text.trim()) {
        continue;
      }

      chunks.push({
        id: buildChunkId(file.filePath, part),
        filePath: file.filePath,
        text,
      });
    }
  }

  return chunks;
}


export async function getRepoFiles(
  installationId: number,
  repoFullName: string,
  branch: string
): Promise<RepoFile[]> {
  const [owner, repo] = repoFullName.split("/");

  try {
    const app = getGithubApp();
    const octokit = await app.getInstallationOctokit(installationId);

    let tree: TreeEntry[];

    try {
      const response = await octokit.request(
        "GET /repos/{owner}/{repo}/git/trees/{tree_sha}",
        { owner, repo, tree_sha: branch, recursive: "1" }
      );
      tree = response.data.tree;
    } catch (error) {
      if (getErrorStatus(error) === 409) {
        return [];
      }
      throw error;
    }

    const entries = tree.filter(isIndexableFile).slice(0, MAX_FILES);
    const files: RepoFile[] = [];

    for (const entry of entries) {
      const { data: blob } = await octokit.request(
        "GET /repos/{owner}/{repo}/git/blobs/{file_sha}",
        { owner, repo, file_sha: entry.sha! }
      );

      const content = Buffer.from(blob.content, "base64").toString("utf-8");
      files.push({ filePath: entry.path!, content });
    }

    return files;
  } catch (error) {
    const status = getErrorStatus(error);

    if (isPermanentGithubError(status)) {
      throw new NonRetriableError(
        `GitHub could not read ${repoFullName} (${status})`,
        { cause: error }
      );
    }

    throw error;
  }
}


export async function deleteRepoNamespace(namespace: string) {
  const index = getPineconeIndex();
  try {
    await index.deleteNamespace(namespace);
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      error.status === 404
    ) {
      return;
    }
    throw error;
  }
}

export async function saveRepoChunks(namespace: string, chunks: CodeChunk[]) {
  const validChunks = chunks.filter((chunk) => chunk.text?.trim().length > 0);

  if (validChunks.length === 0) {
    return;
  }

  const index = getPineconeIndex();

  for (let start = 0; start < validChunks.length; start += UPSERT_BATCH_SIZE) {
    const batch = validChunks.slice(start, start + UPSERT_BATCH_SIZE);

    const records = batch.map((chunk) => ({
      id: chunk.id,
      text: chunk.text,
      filePath: chunk.filePath,
    }));

    await index.namespace(namespace).upsertRecords({ records });
  }
}


export async function getRepoSyncStatuses(repoFullNames: string[]) {
  const syncs = await prisma.repoSync.findMany({
    where: { repoFullName: { in: repoFullNames } },
    select: { id: true, repoFullName: true, status: true, updatedAt: true },
  });

  const staleIds = syncs
    .filter((sync) => {
      const inProgress = sync.status === "pending" || sync.status === "syncing";
      return inProgress && Date.now() - sync.updatedAt.getTime() > STALE_SYNC_MS;
    })
    .map((sync) => sync.id);

  if (staleIds.length > 0) {
    await prisma.repoSync.updateMany({
      where: {
        id: { in: staleIds },
        status: { in: ["pending", "syncing"] },
      },
      data: { status: "failed" },
    });
  }

  const statusByRepo: Record<string, string> = {};

  for (const sync of syncs) {
    statusByRepo[sync.repoFullName] = staleIds.includes(sync.id)
      ? "failed"
      : sync.status;
  }

  return statusByRepo;
}

export async function triggerRepoSync(
  installationId: number,
  repoFullName: string,
  branch: string
) {
  const repoSync = await prisma.repoSync.upsert({
    where: { repoFullName },
    create: { installationId, repoFullName, branch, status: "pending" },
    update: { installationId, branch, status: "pending" },
  });

  try {
    await inngest.send({
      name: "repo/sync.requested",
      data: { repoSyncId: repoSync.id },
    });
  } catch (error) {
    await prisma.repoSync.update({
      where: { id: repoSync.id },
      data: { status: "failed" },
    });
    throw error;
  }
}