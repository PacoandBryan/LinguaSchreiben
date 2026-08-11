# SchreibFluss C1

> An executive-grade, ultra-premium desktop writing assistant for German C1 CEFR preparation, built with **Tauri 2.0**, **Rust**, **React**, **Tailwind CSS**, and **Vite**.

---

## Executive Overview
**SchreibFluss C1** elevates digital writing guidance to an art form. Tailored for advanced German learners targeting professional-grade fluency, it combines real-time cryptographic offline license authorization, distraction-free **Focus Mode**, dynamic visual theme unlocking (Schiefergrau, Saphirnacht, Königspurpur, Kaiserlich Gold), and robust local file synchronization.

---

## 1. Vault Architecture & Local Storage
Unlike cloud-locked SaaS platforms, **SchreibFluss C1** operates on a philosophy of absolute data sovereignty. All documents, historical draft records, and metrics are written as plain text Markdown files with structured YAML frontmatter inside your local home directory:

```bash
~/Documents/SchreibFlussVault/
```

### Document Anatomy
Each `.md` document preserves your text alongside serialized evaluation metadata using the following frontmatter schema:

```markdown
---
title: "Leserbrief: Digitale Medien im Unterricht"
category: "C1 Schreibaufgabe 1"
last_updated: 2026-08-10T11:05:00Z
draft_logs:
  - draft_index: 1
    timestamp: "2026-08-09T14:22:00Z"
    text: "..."
    cefr_data:
      cefr_level: "B2"
      score: 72
      aufgabe: 65
      cohesion: 68
      vocabulary: 75
      grammar: 70
      spelling: 76
      errors:
        - category: "Wortstellung"
          original: "ich schreibe wegen Artikel"
          replacement: "ich schreibe Ihnen bezüglich Ihres Artikels"
          explanation: "Grammatik-Präzision..."
---
Sehr geehrte Redaktion,
ich schreibe Ihnen bezüglich Ihres Artikels 'Lernen mit dem Tablet'...
```

---

## 2. Connecting Model Context Protocol (MCP) Clients
**SchreibFluss C1** acts as an elegant host for an embedded **MCP Server Engine** in Rust, supporting both **Stdio** and **SSE** (`127.0.0.1:8080/sse`) endpoints.

To connect executive-grade IDE clients such as **Cursor** or **Claude Desktop** to your local vault, add the following configuration block:

### Claude Desktop Configuration
Add this to your `claude_desktop_config.json` (located at `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "schreibfluss-c1": {
      "command": "/Applications/SchreibFluss C1.app/Contents/MacOS/schreibfluss-mcp",
      "args": ["--mode", "stdio"]
    }
  }
}
```

### Cursor IDE Configuration
1. Navigate to **Cursor Settings** > **Features** > **MCP**.
2. Click **+ Add New MCP Server**.
3. Fill in the parameters:
   - **Name:** `SchreibFlussC1`
   - **Type:** `sse`
   - **URL:** `http://127.0.0.1:8080/sse`

---

## 3. Keyboard Shortcuts Cheat Sheet
Navigate the application with high-efficiency desktop keyboard workflows.

| Shortcut | Action | Description |
| :--- | :--- | :--- |
| <kbd>Cmd</kbd> + <kbd>B</kbd> | **Toggle Sidebar** | Collapses/expands the left file explorer to maximize screen space. |
| <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>F</kbd> | **Focus Mode** | Toggles a pristine, distraction-free dark writing space. |
| <kbd>Cmd</kbd> + <kbd>N</kbd> | **New Document** | Summons the overlay modal to create a new German C1 template. |
| <kbd>Cmd</kbd> + <kbd>,</kbd> | **Settings Modal** | Accesses the MCP Server configuration, SSE logs, and status info. |
| <kbd>Esc</kbd> | **Exit / Dismiss** | Closes any active modal overlays or exits Focus Mode. |

---

## 4. Cryptographic License Activation Guide
**SchreibFluss C1** features a state-of-the-art offline Ed25519 signature validator.

### Why Offline?
No remote telemetry, no server dependence, and absolute resilience.

### Step-by-Step Activation
1. Click **UNLIZENZIERT (Premium freischalten)** on the top header bar.
2. Under **Tester & Evaluator Lizenz-Generator**, click **Auto-Fill** (or copy and paste the provided cryptographic block).
3. Click **Offline-Lizenz prüfen & Aktivieren**.
4. The offline signature verification immediately validates the license, unlocks historical CSV analytics exports, and turns the header indicator to **AKTIVIERT**.
