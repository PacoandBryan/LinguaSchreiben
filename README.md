# SchreibFluss C1

> An executive-grade, ultra-premium desktop writing assistant for German C1 CEFR preparation, built with **Tauri 2.0**, **Rust**, **React**, **Tailwind CSS**, and **Vite**.

---

## Executive Overview
**SchreibFluss C1** elevates digital writing guidance to an art form. Tailored for advanced German learners targeting professional-grade fluency, it combines real-time cryptographic offline license authorization, distraction-free **Focus Mode**, dynamic visual theme unlocking (Schiefergrau, Saphirnacht, Königspurpur, Kaiserlich Gold), and robust local file synchronization.

---

## Visual Walkthrough & Renders

### 1. Main Workspace View
The main interface features a dual-pane layout designed for focused drafting and comprehensive criteria evaluations.

![Main Workspace View](docs/images/schreibfluss_default.png)

### 2. Focus Mode
Enter an absolute flow-state with a void black backdrop designed to eliminate cognitive fatigue and keep you locked on your words.

![Focus Mode View](docs/images/schreibfluss_focus_mode.png)

### 3. Document Creation Modal
Quickly create new documents pre-configured with C1 templates while automatically sanitizing titles for native file system safety.

![New Document Creator](docs/images/schreibfluss_new_doc_modal.png)

### 4. Theme & Schedule Customization Panel
Tailor your target write schedules and unlock luxurious themes tied to progressive CEFR levels.

![Premium Settings and Theme Manager](docs/images/schreibfluss_premium_tab.png)

---

## 1. Under the Hood: Architectural Deep-Dive

SchreibFluss C1 operates on a hybrid architecture that pairs a high-performance **Rust Kernel** with a responsive **React (TypeScript/Tailwind)** frontend web shell. Communication is powered by Tauri 2.0’s robust IPC bindings and custom background event streams.

```
+-------------------------------------------------------------------------------+
|                            React Frontend (UI/UX)                             |
|                                                                               |
|  - Text Editor Area with synchronized scrolling background highlight layer    |
|  - CEFR SVG Gauge Needle Animation & C1 Criterion Status Progress Indicators  |
|  - Settings & Theme Customization Modal                                       |
+-------------------------------------------------------------------------------+
         ^                                                              ^
         | IPC Commands (Invokes)                                       | Push Events (Listeners)
         v                                                              |
+-------------------------------------------------------------------------------+
|                       Tauri 2.0 Rust Core Backend Kernel                      |
|                                                                               |
|  - [vault.rs] Plain-Text Markdown Synchronizer (Frontmatter split-parsing)    |
|  - [license.rs] Cryptographic Offline Ed25519 Validator                       |
|  - [mcp_server.rs] Embedded MCP Server engine (runs Stdio & SSE on port 8080) |
+-------------------------------------------------------------------------------+
         |                                                              ^
         | File I/O                                                     | HTTP POST / SSE
         v                                                              v
+-----------------------------+                               +-----------------+
| ~/Documents/SchreibFluss... |                               |  IDE Clients    |
|   - user_profile_context.md |                               | (Cursor/Claude) |
+-----------------------------+                               +-----------------+
```

### Key Technical Subsystems

* **Plain-Text Markdown Vault (`vault.rs`):** Writes files directly to `~/Documents/SchreibFlussVault/`. The Rust backend uses the `gray_matter` crate to cleanly extract, serialize, and deserialize YAML frontmatter metadata (including historical drafts and criteria metrics) while preserving raw Markdown body text.
* **Cryptographic Offline Licensing (`license.rs`):** Uses Ed25519 signatures (`ed25519-dalek`) to validate license keys entirely offline. High-end functions like CSV history exports are structurally locked in the UI until a mathematically valid license block is supplied.
* **Embedded Model Context Protocol Server (`mcp_server.rs`):** Launches alongside the main Tauri window. It listens concurrently over **Stdio** and **HTTP SSE (port 8080)**. LLM clients like Cursor or Claude can read the active draft, compute diffs, suggest inline corrections, and populate the correction task lists in real time.
* **Real-time Event Bridge:** The MCP server pushes parsed corrections and criteria changes directly to the React layer using Tauri’s `.emit()` listener network (`mcp-highlight-errors`, `mcp-update-tasklist`, `mcp-update-cefr`), generating instantaneous GUI re-renders.
* **State Sync Race Guard:** To prevent asynchronous race conditions when switching files quickly, the frontend coordinates read/write chains using a persistent `activeDocIdRef` that matches callbacks against the active file identifier before updating local state.
* **Umlaut Sanitizer:** String inputs are dynamically scrubbed in the frontend to cleanly map German special characters (`ä`, `ö`, `ü`, `ß`) to system-safe equivalents (`ae`, `oe`, `ue`, `ss`) before hitting the Rust file system handlers.

---

## 2. End-User Walkthrough

SchreibFluss C1 is engineered to guide advanced learners toward stylistic perfection.

### Writing German C1 Compositions
Select one of the default tasks (e.g., *Leserbrief: Digitale Medien im Unterricht*) or create a custom text file. Start writing inside the central editor. Your word count and writing velocity (Words Per Minute) are tracked live on the head-up status bar.

### Dynamic C1 Criterion Ratings
The evaluation sidebar grades your writing across four core C1 metrics:
* **Aufgabe (Task Achievement)** — Measures topic alignment and completeness.
* **Kohärenz & Logik (Structure)** — Monitors flow, transitions, and structural progression.
* **Wortschatz (Lexical Resource)** — Assesses C1 vocabulary density and precision.
* **Grammatik (Accuracy)** — Rates complex structure handling and conjugations.

Progress bars light up, featuring an 80% benchmark target. If a criteria drops below, the status bar turns amber to signal revision areas.

### Real-Time Error Correction Overlays
When an LLM review is triggered via MCP, corrections are highlighted inline in the text view with beautiful hover-sensitive tooltips categorized into:
* **Wortstellung (Word Order)**
* **Kasus & Deklination (Case & Declension)**
* **Semantik & Register (Semantics & Register)**
* **Konnektoren (Connectors)**

Clicking on a tooltip's **Anwenden (Apply)** button replaces the target block in-place and recalculates criteria scores in real time.

### Visual Theme Unlocking
Themes represent milestones in your learning progress. Earn A1/A2 to unlock *Schiefergrau* (Slate), B1/B2 for *Saphirnacht* (Sapphire), and reach C1 to select the royal *Königspurpur* (Royal Purple). Perfecting a document with an overall score above 95% awards you the ultimate *Kaiserlich Gold* (Imperial Gold) theme. High-end glassmorphism with heavy backdrop blur filters ensures a luxury, high-legibility desktop experience.

---

## 3. Keyboard Shortcuts Cheat Sheet

| Shortcut | Action | Description |
| :--- | :--- | :--- |
| <kbd>Cmd</kbd> + <kbd>B</kbd> or <kbd>Ctrl</kbd> + <kbd>B</kbd> | **Toggle Sidebar** | Collapses/expands the left file explorer to maximize screen space. |
| <kbd>Cmd</kbd> + <kbd>Shift</kbd> + <kbd>F</kbd> or <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>F</kbd> | **Focus Mode** | Toggles a pristine, distraction-free dark writing space. |
| <kbd>Cmd</kbd> + <kbd>N</kbd> or <kbd>Ctrl</kbd> + <kbd>N</kbd> | **New Document** | Summons the overlay modal to create a new German C1 template. |
| <kbd>Cmd</kbd> + <kbd>,</kbd> or <kbd>Ctrl</kbd> + <kbd>,</kbd> | **Settings Modal** | Accesses the MCP Server configuration, SSE logs, and status info. |
| <kbd>Esc</kbd> | **Exit / Dismiss** | Closes any active modal overlays or exits Focus Mode. |

---

## 4. Setup, Run & Compilation Guide

### Local Development & Preview Mode (Web)

You can run the web-based preview mode of SchreibFluss C1 locally inside your web browser. This mode mocks out physical file system directories using browser LocalStorage and lets you interact with the beautiful premium UI immediately.

1. **Install Node.js dependencies:**
   ```bash
   npm install
   ```
2. **Run the Vite development server:**
   ```bash
   npm run dev
   ```
   *The server spins up instantly, typically at `http://localhost:1420`.*

---

### Native Compilation Guides (Tauri 2.0)

#### Prerequisites (All Operating Systems)
Ensure you have the latest **Rust compiler (Cargo)** installed via [rustup.rs](https://rustup.rs/).

---

### 1. Compiling for macOS (Apple Silicon & Intel)

#### System Requirements
* Xcode Command Line Tools: `xcode-select --install`
* A macOS machine (macOS 12+ recommended).

#### Build Commands
To generate native Apple Silicon (`aarch64-apple-darwin`) or Intel (`x86_64-apple-darwin`) release bundles, execute:

1. **Clean build directories:**
   ```bash
   cargo clean --manifest-path src-tauri/Cargo.toml
   ```
2. **Compile production build:**
   ```bash
   npm run tauri build
   ```
   *To target a specific CPU architecture directly from macOS:*
   ```bash
   npm run tauri build -- --target aarch64-apple-darwin  # For Apple Silicon
   npm run tauri build -- --target x86_64-apple-darwin   # For Intel Core
   ```
3. **Artifact Location:**
   Native installers (`.dmg` and standalone `.app` packages) are placed at:
   ```bash
   src-tauri/target/release/bundle/dmg/
   src-tauri/target/release/bundle/macos/
   ```

---

### 2. Compiling for Windows

#### System Requirements
* **Visual Studio Build Tools 2022** (Ensure the "Desktop development with C++" workload is checked).

#### Build Commands
1. **Compile production build:**
   ```bash
   npm run tauri build
   ```
2. **Artifact Location:**
   The offline installer (`.msi` and standalone `.exe`) is built and located at:
   ```bash
   src-tauri/target/release/bundle/msi/
   ```

---

### 3. Compiling for Linux

#### System Requirements (Debian/Ubuntu-based)
You must install native Linux development headers prior to compilation:

```bash
sudo apt-get update
sudo apt-get install -y \
  libglib2.0-dev \
  libgtk-3-dev \
  libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  pkg-config \
  libssl-dev
```

#### Build Commands
1. **Compile production build:**
   ```bash
   npm run tauri build
   ```
2. **Artifact Location:**
   Platform packages (`.deb` and standalone `.AppImage`) are generated under:
   ```bash
   src-tauri/target/release/bundle/deb/
   src-tauri/target/release/bundle/appimage/
   ```

---

## 5. Connecting Model Context Protocol (MCP) Clients

To feed your active composition directly into IDE assistants, link your system using the following configurations:

### Claude Desktop Configuration
Add this block inside your `claude_desktop_config.json` (macOS: `~/Library/Application Support/Claude/claude_desktop_config.json`):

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
1. Go to **Cursor Settings** > **Features** > **MCP**.
2. Click **+ Add New MCP Server**.
3. Fill in the parameters:
   - **Name:** `SchreibFlussC1`
   - **Type:** `sse`
   - **URL:** `http://127.0.0.1:8080/sse`
