# Richard C. Adleta’s resume

The [personal site](https://resume.richardadleta.com/) hosts a public JSON Resume and a small HTML page. The [shared Resume Viewer](https://github.com/radleta/resume-viewer) supplies the interactive Reader, Timeline, Connections, Projects and JSON views.

## Content and presentation

- [data/resume.json](data/resume.json) is the source visitors can download. Only put information intended for public viewing in this checkout.
- [data/viewer.json](data/viewer.json) supplies display settings, the introduction, selected projects and additional context. It is a presentation layer. Changing it leaves the original document intact.
- [index.html](index.html) provides the page title, a visible name, location and links to the full resume, PDF and JSON. These work before React starts and with JavaScript disabled.
- [assets/js/scripts.js](assets/js/scripts.js) reads the Vite manifest, waits for its styles and loads the module. The static page remains visible until the Viewer signals readiness. A failed request offers a retry.

### Keeping links in sync

The introduction and selected examples refer to keys from Reader detail URLs. Match roles by organization and start date. Match projects by their full source name. When renaming or reordering records, check the introductory links, project details and both skill stories against the correct source entry. A missing or invalid presentation file leaves a neutral Reader with the original content.

## Preview

To preview both sites from sibling checkouts, run the following from this directory.

```sh
(cd ../resume-viewer && bash build.sh)
node ../resume-viewer/scripts/preview.mjs .
```

Try [Reader](http://127.0.0.1:4006/#reader), the [AI development examples](http://127.0.0.1:4006/#connections?topic=story-ai), the [timeline](http://127.0.0.1:4006/#timeline) and the [general Viewer](http://127.0.0.1:4005/). The preview rewrites the manifest and example addresses on the fly. The checked-in HTML keeps its published URL.

For an independent check with the currently hosted Viewer, run `npm ci` and `npm start` here. Open [port 8080](http://localhost:8080/). That bundle can be an earlier version. If you are adapting this template, replace the fallback text, links, tab icon, page metadata and source file. Omit `data-viewer-profile` to leave out Richard’s artwork and editorial selections.

## Deployment

The [Pages workflow](.github/workflows/static.yml) deploys a push to `main`. The two sites use separate deployments. This host loads the Viewer’s current manifest at runtime, so a Viewer release can also change this page. Verify both hosts and their previous versions with the same data. Keep the previous build available for rollback.

[License](LICENSE)
