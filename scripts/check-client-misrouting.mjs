#!/usr/bin/env node
/**
 * Client misrouting guard — static, local, dependency-free.
 *
 * The single most damaging mistake when cloning this frontend for a new client
 * is shipping a site whose lead system still points at the Monsoni baseline:
 * the client's public form would post leads to Monsoni's backend, the dashboard
 * would store the admin token under Monsoni's key, and CSV exports would carry
 * Monsoni's filename prefix. See:
 *   - docs/new-client-cross-repo-provisioning-checklist.md (§3, §4)
 *   - docs/full-client-smart-website-deployment.md ("Lead misrouting prevention")
 *
 * This guard reads a small fixed set of production-facing frontend lead files
 * and reports any leftover Monsoni baseline lead-system values. It is a
 * convenience wrapper around the manual `grep` checks already documented.
 *
 * It is deliberately limited and honest about what it is:
 *   - It does NOT call the network or contact any backend.
 *   - It does NOT read, open, or require any `.env` file.
 *   - It does NOT submit leads or send email.
 *   - It does NOT mutate any file.
 *   - It does NOT prove the backend works or replace live QA.
 *   - It only catches obvious leftover Monsoni routing/config values.
 *
 * It is manual-only: it is not wired into build/dev/start/deploy/lifecycle.
 *
 * Usage:
 *   node scripts/check-client-misrouting.mjs            # strict client mode
 *   node scripts/check-client-misrouting.mjs --allow-monsoni-baseline
 *   node scripts/check-client-misrouting.mjs --help
 *
 * Exit codes:
 *   0  no baseline values found, OR baseline allowed via the flag, OR --help
 *   1  baseline values found while in strict client mode (misrouting risk)
 *   2  usage error (e.g. an unknown flag)
 *
 * NOTE: This script intentionally contains the Monsoni baseline lead-system
 * identifiers below, because they are the patterns it searches for. They are
 * PUBLIC, NON-SECRET config values — the same ones already in
 * src/_data/leadSystem.js. Never add real secrets here (admin tokens,
 * Supabase/Resend keys, passwords). The script does not scan itself.
 */

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, "..");

/**
 * Production-facing frontend files that route or display leads. These are the
 * only places where a cloned client site could carry Monsoni lead-system values
 * into runtime behaviour. Paths are repo-root relative.
 *
 * Docs are intentionally NOT scanned: they mention Monsoni paths and warnings on
 * purpose, so scanning them would only produce false positives. This guard
 * script is also not in the list, because it necessarily contains the baseline
 * patterns it searches for. Missing files are skipped gracefully so the guard
 * still works on a clone that has renamed or removed a page.
 */
const TARGET_FILES = [
    "src/_data/leadSystem.js",
    "src/assets/js/internal-leads.js",
    "src/internal/leads.html",
    "src/content/pages/contact.html",
];

/**
 * Public, non-secret Monsoni baseline identifiers. These mirror the values in
 * src/_data/leadSystem.js and the per-client values listed in the provisioning
 * checklist (§3 "What must be unique per client" / §4 "What must never be
 * reused from Monsoni"). Matching is case-insensitive.
 */
const RISKY_PATTERNS = [
    {
        value: "monsoni-lead-engine.onrender.com",
        label: "Monsoni backend endpoint host",
        fix: "Set `endpoint` in src/_data/leadSystem.js to the client's own backend, ending /api/leads.",
    },
    {
        value: "monsoniAdminToken",
        label: "Monsoni admin token storage key",
        fix: "Set `tokenStorageKey` in src/_data/leadSystem.js to a client-specific key, e.g. <client>AdminToken.",
    },
    {
        value: "monsoni-leads",
        label: "Monsoni CSV filename prefix",
        fix: "Set `csvFilenamePrefix` in src/_data/leadSystem.js to a client-specific prefix, e.g. <client>-leads.",
    },
];

const HELP = `Client misrouting guard — static, local, dependency-free.

Scans a small fixed set of production-facing frontend lead files for leftover
Monsoni baseline lead-system values (endpoint host, admin token storage key,
CSV filename prefix). Run it after re-pointing a client clone at its own backend.

Usage:
  node scripts/check-client-misrouting.mjs            Strict client mode (default).
                                                      Fails (exit 1) if any
                                                      Monsoni baseline value is found.
  node scripts/check-client-misrouting.mjs --allow-monsoni-baseline
                                                      Baseline-allow mode. Reports
                                                      findings but exits 0. Use this
                                                      ONLY in the original Monsoni
                                                      baseline repo, where these
                                                      values are expected.
  node scripts/check-client-misrouting.mjs --help     Show this help and exit 0.

Exit codes:
  0  clean, or baseline allowed via --allow-monsoni-baseline, or --help
  1  Monsoni baseline values found in strict client mode (misrouting risk)
  2  usage error (unknown flag)

This guard is static and local only. It does NOT call the backend, read .env,
submit leads, send email, or mutate files. It does not prove the backend works
and does not replace live QA. It is manual-only and is not wired into any
build/dev/start/deploy command.

Files scanned:
${TARGET_FILES.map((file) => `  - ${file}`).join("\n")}

Baseline values checked:
${RISKY_PATTERNS.map((pattern) => `  - ${pattern.value}  (${pattern.label})`).join("\n")}
`;

function parseArgs(argv) {
    const options = { help: false, allowBaseline: false };

    for (const arg of argv) {
        switch (arg) {
            case "-h":
            case "--help":
                options.help = true;
                break;
            case "--allow-monsoni-baseline":
                options.allowBaseline = true;
                break;
            default:
                return { error: `Unknown argument: ${arg}` };
        }
    }

    return { options };
}

function scanFile(relPath) {
    const absPath = join(repoRoot, relPath);

    if (!existsSync(absPath)) {
        return { relPath, exists: false, findings: [] };
    }

    const lines = readFileSync(absPath, "utf8").split(/\r?\n/);
    const findings = [];

    lines.forEach((line, index) => {
        const haystack = line.toLowerCase();

        for (const pattern of RISKY_PATTERNS) {
            const column = haystack.indexOf(pattern.value.toLowerCase());

            if (column !== -1) {
                findings.push({
                    relPath,
                    line: index + 1,
                    column: column + 1,
                    label: pattern.label,
                    value: pattern.value,
                    fix: pattern.fix,
                    snippet: line.trim().slice(0, 160),
                });
            }
        }
    });

    return { relPath, exists: true, findings };
}

function main() {
    const parsed = parseArgs(process.argv.slice(2));

    if (parsed.error) {
        console.error(parsed.error);
        console.error("Run with --help for usage.");
        process.exit(2);
    }

    const { help, allowBaseline } = parsed.options;

    if (help) {
        console.log(HELP);
        process.exit(0);
    }

    const mode = allowBaseline ? "baseline-allow mode (--allow-monsoni-baseline)" : "strict client mode";

    console.log("Client misrouting guard — static local check (no network, no .env, no live calls).");
    console.log(`Repo:  ${repoRoot}`);
    console.log(`Mode:  ${mode}`);
    console.log("");

    const results = TARGET_FILES.map(scanFile);
    const scanned = results.filter((result) => result.exists);
    const skipped = results.filter((result) => !result.exists);

    console.log("Scanned files:");
    if (scanned.length) {
        scanned.forEach((result) => console.log(`  • ${result.relPath}`));
    } else {
        console.log("  (none found)");
    }

    if (skipped.length) {
        console.log("Skipped (not found in this checkout):");
        skipped.forEach((result) => console.log(`  • ${result.relPath}`));
    }
    console.log("");

    const findings = results.flatMap((result) => result.findings);
    const affectedFiles = new Set(findings.map((finding) => finding.relPath));

    if (!findings.length) {
        console.log("RESULT: PASS — no Monsoni baseline lead-system values found in scanned files.");
        if (allowBaseline) {
            console.log("(Baseline-allow mode was requested, but nothing needed allowing.)");
        }
        process.exit(0);
    }

    console.log(
        `Found ${findings.length} Monsoni baseline value(s) across ${affectedFiles.size} file(s):`,
    );
    console.log("");

    findings.forEach((finding) => {
        console.log(`  ✗ ${finding.relPath}:${finding.line}:${finding.column}  [${finding.label}]  "${finding.value}"`);
        console.log(`      line: ${finding.snippet}`);
        console.log(`      fix:  ${finding.fix}`);
    });
    console.log("");

    if (allowBaseline) {
        console.log(
            `RESULT: PASS (baseline allowed) — ${findings.length} Monsoni baseline value(s) found and`,
        );
        console.log("intentionally allowed via --allow-monsoni-baseline (original Monsoni baseline repo).");
        console.log("In a CLIENT clone these MUST be changed; run without the flag there to enforce it.");
        process.exit(0);
    }

    console.log("RESULT: FAIL — this frontend still carries Monsoni baseline lead-system values.");
    console.log("If this is a CLIENT clone, update src/_data/leadSystem.js before launch");
    console.log("(see docs/new-client-cross-repo-provisioning-checklist.md §3–§4).");
    console.log("If this IS the original Monsoni baseline repo, re-run with --allow-monsoni-baseline.");
    process.exit(1);
}

main();
