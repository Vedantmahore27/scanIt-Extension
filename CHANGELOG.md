# 📄 Changelog – ScanIt AI Code Fixer

All notable changes to this project will be documented here.  
This project follows **semantic versioning** and **Keep a Changelog** format.

---

## [0.1.0] - 2025-01-05
### 🚀 Major Release – Public Launch
- Introduced **ScanIt AI Code Review & Auto-Fix Extension**
- Integrated **Google Gemini 2.5 Flash** model for multi-language support
- AI improves & fixes code with **no explanation output**
- Side-by-side **diff preview panel** added
- "⚡ Apply Fix" now **patches changes directly into the original file**
- Status bar buttons always visible → `🔍 ScanIt Review`, `⚡ Apply Fix`
- **5 free trial runs** using developer API key
- After trials, extension asks user to add their own API key
- Key validation fallback added when dev key limit is reached
- Added smart diff patching using `diffLines`
- Improved UX: no extra files generated, original file is edited in place

---

## [0.0.4] - Beta Internal Build
### Improvements
- Added user API key input modal instead of settings only
- Developer remote key support added (GitHub JSON source)
- Command performance improvements
- Reduced unnecessary new file creation during review

---

## [0.0.3] - First Marketplace Publish (Early)
### Added
- Core review & apply fix commands
- Integration with Gemini API for code improvement
- Basic UI buttons + trial counter

---

## [0.0.1 - 0.0.2] - Prototype Stage
### Testing phase
- Initial experiments
- Local development version
