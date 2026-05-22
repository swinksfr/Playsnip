# PlaySnip — Chrome Web Store listing copy

Use the fields below in the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole). Host `privacy-policy.html` at a public URL (GitHub Pages, your site, or a gist) and paste that URL into the **Privacy policy** field.

---

## Extension name

**PlaySnip**

*(Alternative subtitle for internal use: “Snip an app name → paste its Play link”)*

---

## Short description (max 132 characters)

**Option A (131 chars):**
```
Highlight any app name, right-click, and paste its US Google Play Store link. No hunting, no tab switching—just PlaySnip.
```

**Option B (128 chars):**
```
Snip an app name from any webpage and copy its US Google Play Store link in one right-click. Fast, simple, clipboard-ready.
```

---

## Detailed description

```
PlaySnip — snip an app name, paste its Play Store link.

Writing a doc, slide deck, or message and need the official Google Play link for an app? Stop opening new tabs and searching manually. PlaySnip does it in one gesture.

HOW IT WORKS
1. Highlight an app name on any webpage (e.g. “Google Keep”).
2. Right-click and choose “PlaySnip: Copy Play Store link”.
3. Paste anywhere — you get the direct US Google Play Store URL.

SMART MATCHING
• Works when your selection is shorter than the full store title (e.g. “Google Keep” still finds “Google Keep: Take notes on your phone”).
• Looks up the app on Google Play and picks the best match.
• Always returns US English store links (hl=en, gl=us), no matter where you are located.

PERFECT FOR
• Teachers and trainers sharing app recommendations
• IT teams documenting approved Android apps
• Bloggers, reviewers, and newsletter writers
• Anyone who mentions apps in Google Docs, Notion, Slack, or email

PRIVACY
• No accounts, no analytics, no ads.
• Data is not sent to the extension developer — only to play.google.com when you run a lookup.
• See our privacy policy for details.

PERMISSIONS (why we need them)
• Context menu — the right-click action
• Active tab — copy to your clipboard and show a quick confirmation
• play.google.com — look up the app by name

TIPS
• Select the recognizable app name (“Spotify”, not just “Music”).
• Reload the extension after updates from the Chrome Web Store.

Made for people who live in docs and links. Snip it. Store it. Paste it.
```

---

## Category

**Productivity** (primary)  
or **Shopping** (secondary option)

---

## Language

English

---

## Single purpose description (for review questionnaire)

```
PlaySnip lets users select text on a webpage and copy the corresponding US Google Play Store app URL to the clipboard via a context menu action.
```

---

## Permission justifications (if prompted)

| Permission | Justification |
|------------|---------------|
| `contextMenus` | Adds “PlaySnip: Copy Play Store link” when text is selected. |
| `activeTab` | Copies the URL to the clipboard on the current tab and shows a brief confirmation. |
| `scripting` | Clipboard fallback and on-page toast when the service worker cannot write to the clipboard directly. |
| `notifications` | Fallback confirmation if the on-page toast cannot be shown. |
| `https://play.google.com/*` | Searches Play Store by the selected app name and resolves the details URL. |

---

## Privacy practices (dashboard checklist)

- [ ] **No user data collected** by the extension publisher  
- [ ] **Remote network request** only to `play.google.com` when the user invokes the context menu  
- [ ] **Privacy policy URL** — required; host `privacy-policy.html` and enter the public URL  

Suggested privacy policy statement for the form:

> PlaySnip does not collect or store user data. When the user invokes the context menu, the selected text is sent to play.google.com to resolve an app URL. The URL is copied locally to the clipboard.

---

## Screenshots to capture (1280×800 or 640×400)

1. A webpage with an app name highlighted (e.g. “Google Keep”).
2. The right-click menu showing **PlaySnip: Copy Play Store link**.
3. The success toast (“Play Store link copied”).
4. A pasted link in Docs/Slack showing the `play.google.com/store/apps/details` URL.

Optional promo tile: 440×280 using the extension icon on green background.

---

## ZIP upload

Zip the **`PlaySnip`** folder inside `release/` (not the parent `release` folder):

```bash
cd release
zip -r PlaySnip-2.2.0.zip PlaySnip -x "*.DS_Store"
```

Upload `PlaySnip-2.2.0.zip` in the developer dashboard.

---

## Manual install (for testers — not for Web Store upload)

See `INSTALL.txt` in the `release/` folder.
