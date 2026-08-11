# Systemarchitektur & Datenflüsse

This document details the software topology, IPC communication patterns, and thread boundaries governing **SchreibFluss C1**.

---

## 1. System Topology Overview
The system is designed as a hybrid desktop ecosystem separating the **Rust OS Kernel Space** from the **React Glassmorphic Frontend**.

```
┌────────────────────────────────────────────────────────┐
│                   React UI Frontend                    │
│   (Vite + Tailwind CSS + Lucide + Custom SVG Gauge)    │
└───────────────────────────┬────────────────────────────┘
                            │
              Tauri IPC Channel (Commands & Events)
                            │
┌───────────────────────────▼────────────────────────────┐
│                    Tauri Core (Rust)                   │
│   ┌──────────────────────────────────────────────── fontmatter / YAML
│   │   Vault Core Engine (vault.rs)                     │
│   │   • Splits markdown body and frontmatter           │
│   │   • Local directory: ~/Documents/SchreibFlussVault │
│   ├────────────────────────────────────────────────────┤
│   │   License Validator (license.rs)                   │
│   │   • Cryptographic offline signature validation     │
│   │   • Ed25519-dalek public key verification          │
│   └────────────────────────────────────────────────────┘
│                            ▲
│               IPC / Channel Loop
│                            ▼
│   ┌────────────────────────────────────────────────────┐
│   │   Embedded MCP Server Engine (mcp_server.rs)       │
│   │   • Standard Stdio Interface                       │
│   │   • SSE Transport Loop (127.0.0.1:8080/sse)        │
│   └────────────────────────────────────────────────────┘
└────────────────────────────────────────────────────────┘
```

---

## 2. Core Modules Architecture

### A. Frontmatter & Local Storage (`vault.rs`)
The SchreibFluss vault uses a local directory `~/Documents/SchreibFlussVault/` as its persistent database.
- Uses `gray_matter` for high-performance extraction of YAML metadata logs.
- Uses `serde_yaml` for robust serialization and deserialization of CEFR metrics and draft histories.
- Sanitizes file paths to guard against illegal directory traversals and special character conflicts.

### B. Ed25519 Cryptographic Verification (`license.rs`)
An authentic offline licensing mechanism is embedded within the Tauri shell.
- A hardcoded 32-byte Ed25519 Public Key matches a private key held by SchreibFluss developers.
- License keys are formatted as `base64_json_payload.base64_signature`.
- The Rust kernel decodes the JSON payload (containing name, email, and date), executes an Ed25519 verification against the signature, and grants immediate local premium access without requiring internet connectivity.

### C. Embedded Model Context Protocol Server (`mcp_server.rs`)
A native Rust MCP implementation starts automatically when the app boots up.
- **SSE Transport Endpoint:** Listens on `127.0.0.1:8080/sse`.
- **Stdio Transport Endpoint:** Communicates directly with CLI processes.
- **Available Tools:**
  1. `get_active_draft_content`: Reads the current text.
  2. `get_draft_diff_history`: Traces revisions.
  3. `highlight_errors_in_draft`: Dispatches `mcp-highlight-errors` event to UI to display corrections.
  4. `populate_sidebar_tasklist`: Dispatches `mcp-update-tasklist` event to update checklist.
  5. `set_draft_cefr_evaluation`: Dispatches `mcp-update-cefr` event to update the CEFR Gauge.

---

## 3. State Synchronization Loop
To prevent memory leaks and racing conditions:
- **Ref-Based Document Locking:** The React layer uses an `activeDocIdRef` to track the active document state. If an MCP event returns or a disk-write resolves after the user has rapidly switched documents, the event is either discarded or redirected to the correct document ID, preventing state corruption.
- **Unmount Hook Cleanups:** Tauri event subscriptions returned via `listen` are assigned cancellation variables that execute when components unmount, eliminating leaks.
- **Isolated Error Boundaries:** Isolated layout panels (Sidebar, Gauge, Settings) are wrapped in custom React Error Boundaries to prevent a failure in one section from crashing the entire application window.
