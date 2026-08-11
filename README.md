# SchreibFluss C1 (LinguaSchreiben)

SchreibFluss C1 is a native premium desktop markdown writing assistant specifically designed to help learners master German C1-level writing. Combining a beautiful dark glassmorphic interface with real-time analysis tools and an embedded Model Context Protocol (MCP) server, it acts as a private, highly-integrated tutor for advanced German composition.

---

## 📸 Interface Preview

Below is a render of the SchreibFluss C1 interface, showcasing the premium dark workspace, custom CEFR gauge, criteria metrics status bars, and real-time correction indicators:

![SchreibFluss C1 UI](docs/render.png)

---

## ✨ End-User Features & Workflow

As an end user, SchreibFluss C1 provides an immersive, distraction-free environment tailored for writing *Schreibaufgaben* (essays, formal letters, or forum posts):

1. **Premium Dark Workspace**: A luxury design using a deep void black canvas, midnight glassmorphic panels, and elegant micro-interaction scale feedback to prevent fatigue during long writing sessions.
2. **Dynamic Schedule Manager (`ScheduleLock.jsx`)**: Establish weekly writing days and target daily word counts. To enforce commitment, target modifications are dynamically locked on the 1st day of every calendar month.
3. **CEFR SVG Dial Gauge (`CefrGauge`)**: Visually tracks and displays overall German proficiency from A1 through C2 based on active evaluations. Reaching higher tiers unlocks progressive visual themes:
   - **A1 / A2**: *Schiefergrau* (Slate Grey)
   - **B1 / B2**: *Saphirnacht* (Sapphire Night)
   - **C1**: *Königspurpur* (Royal Purple)
   - **C2**: *Kaiserlich Gold* (Imperial Gold) *(Note: Retroactive theme selection is supported).*
4. **Real-time Metrics**: Live tracking of word count targets and current typing tempo measured in Words Per Minute (WPM).
5. **C1 Criteria Performance Bars**: Detailed evaluation charts checking your writing across four essential CEFR criteria—**Aufgabe** (Task Achievement), **Kohärenz & Logik** (Cohesion & Structure), **Wortschatz** (Lexical Resource), and **Grammatik** (Accuracy)—with progress markers showing your progress against an 80% benchmark target.
6. **Focus Mode**: Activated via standard hotkeys, this removes all surrounding sidebars and side panels, leaving you with only the pure markdown editor.
7. **Offline Cryptographic Licensing & Analytics Export**: Input your offline Ed25519 signature license key to unlock the raw historical progress analytics as a CSV export.

---

## 🛠 Under the Hood: System Architecture

SchreibFluss C1 leverages a hybrid desktop stack combining high-performance Rust with a responsive React/Vite web application:

```
+-------------------------------------------------------------+
|                     REACT FRONTEND (Vite)                   |
|  - Workspace UI / Theme Manager / Synchronized Overlay      |
|  - State management & Tauri Events (mcp-highlight-errors)   |
+------------------------------+------------------------------+
                               |
                        IPC Commands / Events
                               |
+------------------------------v------------------------------+
|                    TAURI RUST CORE BACKEND                  |
|  - Local Document Vault System                              |
|  - Ed25519 Offline License Validator                        |
|  - Embedded Stdio & SSE Model Context Protocol (MCP) Server |
+-------------------------------------------------------------+
```

### 1. The Core Document Vault (`vault.rs`)
Your documents are stored locally in plain Markdown files under:
`~/Documents/SchreibFlussVault/`

Each document separates its raw text content from metrics metadata using **YAML Frontmatter** (parsed and serialized in Rust using the `gray_matter` and `serde_yaml` libraries). This allows the application to persist the history of all draft iterations, dates, and CEFR feedback scores directly in the file itself, without relying on an external database.

### 2. The Synced-Scroll Correction Overlay (`EditorOverlay.jsx`)
Highlights grammar, lexical, style, or punctuation errors directly on top of your text. It maps mistakes into 4 precise color-coded error categories:
- **Wortstellung** (Word Order)
- **Kasus & Deklination** (Case & Declension)
- **Semantik & Register** (Semantics & Tone)
- **Konnektoren** (Connectors)

Under the hood, a dynamic `EditorOverlay` aligns a hidden scrollable backdrop wrapper exactly with the textarea's layout, ensuring text highlights, hover triggers, and detailed tooltips scroll perfectly in sync without layout shifts.

### 3. The Embedded Model Context Protocol (MCP) Server (`mcp_server.rs`)
SchreibFluss C1 embeds a robust local Model Context Protocol (MCP) server written in Rust, which can operate over **both Stdio and HTTP Server-Sent Events (SSE)** transports running on port `8080`.

This MCP server acts as a direct bridge enabling AI agents, LLMs, or custom clients to read, evaluate, and highlight mistakes in your active workspace in real-time. It exposes the following powerful tool suite:
- `get_active_draft_content`: Reads the raw text of the open document (excluding YAML frontmatter).
- `get_draft_diff_history`: Computes and returns a word-level diff visualization (deltas) comparing any two draft versions.
- `highlight_errors_in_draft`: Synchronously pushes an array of error objects to highlight them on the frontend overlay.
- `populate_sidebar_tasklist`: Populates the sidebar correction tasklist in real-time.
- `set_draft_cefr_evaluation`: Updates overall CEFR tiers and status bars.
- `list_inactive_documents`: Searches and lists other files in the user vault.
- `append_session_behavioral_log`: Logs performance summaries, emotional markers, and learning indicators in `user_profile_context.md`.

*How MCP Bridges directly to React State:*
When an AI tool is invoked on the MCP server, Tauri emits standard backend-to-frontend events (such as `mcp-highlight-errors`, `mcp-update-tasklist`, and `mcp-update-cefr`). The React workspace listens to these events globally, instantly refreshing the highlight overlay and criteria sidebar status bars.

---

## 🚀 Running the Web Preview Server

If you are developing or testing only the frontend UI without compiling the full Tauri binary, you can run a local Vite preview server.

1. **Install JavaScript dependencies**:
   ```bash
   npm install
   ```

2. **Start the Vite development server**:
   ```bash
   npm run dev
   ```
   *The server runs locally on **`http://localhost:1420/`**.*

3. **Run a static build preview**:
   ```bash
   npm run build
   npm run preview
   ```

---

## 🏗 Multi-Platform Compilation Guide

To compile SchreibFluss C1 into a standalone desktop application for your respective platform, you must have Rust (`cargo`), Node.js (`npm`), and platform-dependent development tools installed.

### 🌐 Linux (Debian / Ubuntu) Compilation

Building or running Tauri tests on Linux requires several GTK, WebKit, and compiler packages.

1. **Install Native Dependencies**:
   ```bash
   sudo apt-get update
   sudo apt-get install -y \
     build-essential \
     curl \
     wget \
     file \
     libssl-dev \
     libgtk-3-dev \
     libayatana-appindicator3-dev \
     librsvg2-dev \
     libglib2.0-dev \
     libwebkit2gtk-4.1-dev \
     pkg-config
   ```

2. **Compile the Desktop App**:
   ```bash
   npm run tauri build
   ```
   *The output installer/binary will be generated inside: `src-tauri/target/release/bundle/`*

---

### 🍎 macOS Compilation

SchreibFluss C1 includes macOS specific window tweaks, including standard transparent title bar overlays and seamless background blending.

1. **Install Xcode Command Line Tools**:
   ```bash
   xcode-select --install
   ```

2. **Compile the Desktop App**:
   ```bash
   npm run tauri build
   ```
   *The output will generate a `.dmg` and a `.app` bundle inside: `src-tauri/target/release/bundle/macos/`*

---

### 🪟 Windows Compilation

Building on Windows requires Visual Studio Build Tools and the WebView2 runtime.

1. **Install Visual Studio Build Tools**:
   Ensure you install the **C++ Build Tools** workload.
2. **Install WebView2**:
   (Pre-installed on modern Windows 10/11 platforms).
3. **Compile the Desktop App**:
   ```cmd
   npm run tauri build
   ```
   *The output will generate a `.msi` and a `.exe` installer inside: `src-tauri\target\release\bundle\msi\`*
