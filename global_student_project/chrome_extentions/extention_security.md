# 06 - Testing, Review and Documentation

## Final security checklist

### Permissions
- [ ] Every permission has a documented reason
- [ ] No `<all_urls>` unless truly required
- [ ] Rare features use `optional_permissions`

### Content scripts
- [ ] Narrow `matches` or on-demand injection
- [ ] No `innerHTML` with page data
- [ ] Nothing exposed to the page's main world

### Service worker
- [ ] No important global state
- [ ] Listeners at top level
- [ ] `sender.id` and message shape validated

### Storage
- [ ] No passwords or secrets
- [ ] Inputs length-limited and type-checked
- [ ] Displayed with `textContent`
- [ ] "Clear all data" button exists

### Code
- [ ] No `eval`, `new Function`, inline scripts
- [ ] Default CSP unchanged
- [ ] Libraries bundled locally

## Testing steps
1. Load unpacked in a **clean Chrome profile**.
2. Open popup, and service worker consoles; fix every error.
3. Try hostile input in notes/tasks: `<img src=x onerror=alert(1)>`, `<script>alert(1)</script>`, very long strings.
4. Test on pages with odd titles and URLs.
5. Check `chrome://extensions` for warnings.

## SECURITY.md template
```markdown
# Security Notes - Smart Student

## Permissions
| Permission | Why it is needed |
|---|---|
| storage | Save notes, tasks, settings |
| activeTab | Save the current page when the user clicks |
| scripting | Inject the page-saving script on demand |

## Data handling
- All data is stored locally in the browser.
- No data is sent to any server.
- Users can delete everything with "Clear all data".

## Practices
- No eval or inline scripts
- User and page data rendered with textContent
- Messages validated in the service worker
```

## Next steps
- Review your `manifest.json` and scripts .
- Explore Chrome's official docs: *Extensions > Security* and *Permissions* guides.
- Consider publishing to the Chrome Web Store as a portfolio piece.
