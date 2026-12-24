// SPDX-License-Identifier: Apache-2.0
import { SITE_CONFIG } from "./config.js";
import { initExplainer } from "./explainer.js?v=20261224c";

document.addEventListener("DOMContentLoaded", () => {
  initExplainer();
  initTabs();
  initInterestForm();
});

function initTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".tab-panel");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));
      panels.forEach((p) => p.classList.toggle("active", p.id === `tab-${target}`));
    });
  });
}

function initInterestForm() {
  const form = document.getElementById("interest-form");
  const statusEl = document.getElementById("form-status");
  const chips = document.querySelectorAll(".chip");
  if (!form || !statusEl) return;

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chip.classList.toggle("selected");
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("f-name").value.trim();
    const email = document.getElementById("f-email").value.trim();
    const org = document.getElementById("f-org").value.trim();
    const note = document.getElementById("f-note").value.trim();
    const roles = Array.from(document.querySelectorAll(".chip.selected")).map((c) =>
      c.textContent.trim()
    );

    const payload = {
      name,
      email,
      organization: org || "(not specified)",
      roles: roles.length ? roles : ["General Collaboration"],
      message: note,
      website: document.getElementById("f-website")?.value || "",
      source: "universalfoundries.org",
    };

    // Path 1: Direct Formspree / Tally / Cloudflare Pages Function endpoint configured
    if (SITE_CONFIG.FORM_ENDPOINT) {
      statusEl.className = "form-status show info";
      statusEl.textContent = "Submitting your interest…";
      try {
        const res = await fetch(SITE_CONFIG.FORM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        statusEl.className = "form-status show ok";
        statusEl.textContent =
          "Thanks — your interest has been recorded. We'll follow up as the working group organizes.";
        form.reset();
        chips.forEach((c) => c.classList.remove("selected"));
        return;
      } catch (err) {
        statusEl.className = "form-status show info";
        statusEl.textContent = `Direct form submission failed (${err.message}). Use the GitHub Issue button below to share your note.`;
      }
    }

    // Path 2: Zero-backend fallback — pre-filled GitHub issue or clipboard copy (no PII forced into public issue)
    const issueTitle = encodeURIComponent(
      `Collaborator Interest: ${roles.join(", ") || "General"} (${org || name})`
    );
    const issueBody = encodeURIComponent(
      [
        `### Collaborator Introduction`,
        `- **Name / Handle:** ${name}`,
        `- **Affiliation:** ${org || "Independent"}`,
        `- **Interest Areas:** ${payload.roles.join(", ")}`,
        "",
        "### Notes",
        note || "(Added via universalfoundries.org)",
        "",
        "*(Email omitted from public GitHub issue per SCOPE.md; reach out via GitHub handle.)*",
      ].join("\n")
    );
    const ghUrl = `${SITE_CONFIG.GITHUB_NEW_ISSUE_URL}?title=${issueTitle}&body=${issueBody}`;

    const summaryText = [
      `Universal Foundries Collaborator Interest`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Affiliation: ${org || "Independent"}`,
      `Roles: ${payload.roles.join(", ")}`,
      `Notes: ${note}`,
    ].join("\n");

    statusEl.className = "form-status show ok";
    statusEl.innerHTML = `
      <strong>Prepared your collaborator intro!</strong> This static preview does not yet have a private form endpoint configured in <code>site/js/config.js</code>. You can introduce yourself publicly on GitHub (email stripped automatically per <code>SCOPE.md</code>) or copy the formatted intro below:
      <div class="fallback-actions">
        <a class="btn btn-primary btn-sm" href="${ghUrl}" target="_blank" rel="noopener">Open Pre-Filled GitHub Issue</a>
        <button type="button" class="btn btn-outline btn-sm" id="btn-copy-intro">Copy Intro to Clipboard</button>
      </div>
    `;

    document.getElementById("btn-copy-intro")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(summaryText);
        document.getElementById("btn-copy-intro").textContent = "Copied!";
      } catch {
        document.getElementById("btn-copy-intro").textContent = "Copy failed";
      }
    });
  });
}
