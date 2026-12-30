# FIOverlay

FIOverlay gives file upload fields a better picker. Paste, drop, or download a file, review it before uploading, then send it to the site as usual.

Works in Chrome and Firefox. Completely AI-generated. I don't take feature requests. Install from Releases section, needs a browser that doesn't enforce "signing".

## What you can do

- Paste files, copied images and image links with <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>V</kbd>.
- Drop files anywhere on the page while the picker is open.
- Add a file from a URL.
- Open each source with a single key, shown next to it (in English: <kbd>B</kbd>rowse, <kbd>C</kbd>amera, <kbd>U</kbd>RL).
- Take a photo with your camera when the field asks for one.
- Choose files from your device.
- Check image previews, file sizes, and dimensions before uploading.
- Crop, rotate, and scale an image right in the picker.
- Rename a file by clicking its name in the list.
- Overwrite the date with the current date, per file or for all files at once.
- Give images a different file hash, one by one or all at once. The picture is written again with a pixel change you cannot see, so the upload does not match a copy you sent somewhere else.
- Drag the entries to change the order they are handed over in.
- Get an image converted automatically when the field only accepts other formats.
- Confirm the selection with <kbd>Enter</kbd>, close the overlay with <kbd>Esc</kbd>.
- Use <kbd>Alt</kbd>/<kbd>Option</kbd>+click when you want to open the browser's normal file picker.
- Let FIOverlay strip EXIF, GPS positions, and XMP from JPEG, PNG, and WebP uploads. This is on by default and can be switched off in the settings.
- Turn FIOverlay off for individual websites from the toolbar icon. Your disabled-site list syncs between browsers and can be exported from the settings page.

## Development

```bash
npm install
npm run dev
```

`npm run dev:firefox` starts Firefox instead. `npm run check` runs type checks, Oxlint, the formatting check, the tests and `web-ext lint`.

### Test page

`npm run testpage` serves a test page at <http://localhost:8765/>. It has file inputs for the
supported cases and payloads to paste into them: files with metadata, links to images on the local
network, slow and oversized downloads. For every file a page receives, it shows the date, SHA-256
and metadata, compared with the original.

`npm run build:e2e` (or `build:e2e:firefox`) builds to `.output/<browser>-e2e`, where the
overlay uses an open shadow root so browser automation can reach it. The test page exposes
`window.fio` for scripts: `await fio.paste('jpeg-meta', 'images')` opens the overlay on an input and
pastes a payload, `fio.results` holds what the inputs received.

## Release

Write the changes under `## Unreleased` in `CHANGES.md`, then run `npm run release -- <version>`. `npm run release -- --dry-run <version>` builds the packages into `output/` without committing anything.

The release packs a CRX (signed with `public.pem`, which must never be regenerated because the Chrome extension ID derives from it) and an unsigned XPI, writes `updates.xml` and `updates.json`, pushes the commit and tag and creates a GitHub release with both files. Installed copies update through these manifests.

## Screenshots

Click an image for the full size.

<table>
  <tr>
    <td width="50%"><a href="screenshots/picker.png"><img src="screenshots/picker.png" alt="The empty picker with its four sources"></a><br><sub>Paste, browse, camera or URL, each with its own key</sub></td>
    <td width="50%"><a href="screenshots/files.png"><img src="screenshots/files.png" alt="Three files in the list, two of them converted to JPG"></a><br><sub>Files are converted when the field wants another format</sub></td>
  </tr>
  <tr>
    <td><a href="screenshots/url.png"><img src="screenshots/url.png" alt="An image downloading from a URL with a progress bar"></a><br><sub>Download a file from a URL</sub></td>
    <td><a href="screenshots/editor.png"><img src="screenshots/editor.png" alt="The image editor with a crop frame"></a><br><sub>Crop, rotate and scale, with the file size shown live</sub></td>
  </tr>
  <tr>
    <td><a href="screenshots/preview.png"><img src="screenshots/preview.png" alt="The large image preview"></a><br><sub>Large preview</sub></td>
    <td><a href="screenshots/discard.png"><img src="screenshots/discard.png" alt="The question whether to discard the selection"></a><br><sub>Closing asks before your files are thrown away</sub></td>
  </tr>
  <tr>
    <td><a href="screenshots/dark.png"><img src="screenshots/dark.png" alt="The picker in dark mode"></a><br><sub>Dark mode</sub></td>
    <td><a href="screenshots/options.png"><img src="screenshots/options.png" alt="The settings page"></a><br><sub>Settings</sub></td>
  </tr>
</table>
