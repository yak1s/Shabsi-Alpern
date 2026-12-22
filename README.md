# Rabbi Shabsi Alpern · The São Paulo Study

Editable website, version 5, with the December 2026 lighting and materials upgrade. The files beside this guide are the source that the browser runs. The room is built in JavaScript with Three.js. No build, dependency installation, account, database or API key is needed.

## Give the project to another AI

Send the ZIP to a tool that supports ZIP files. If it needs a folder or repository, extract the ZIP first. You can start with this request and add your changes at the end.

> Open the project and read README.md. Edit this existing interactive biography in place. Keep the full 3D room, tour, albums, original image files, watermarks, credits, publication pages and reading version. Keep all local paths relative so the site also runs under a GitHub Pages repository path. Test the changes on desktop and mobile, describe anything untested, and return the complete updated project with index.html at its root.

## Preview locally

Extract all files together. Open a terminal in the folder containing index.html. With Python 3 installed, run the following on Windows.

```sh
py -m http.server 8000 --bind 127.0.0.1
```

On macOS or Linux use `python3 -m http.server 8000 --bind 127.0.0.1`. Visit [the local preview](http://127.0.0.1:8000/) in a modern web browser with WebGL 2. Press Ctrl+C to stop the server. Opening index.html directly from disk can block JavaScript modules.

## Publish on GitHub Pages

1. Create a new repository and clone it with GitHub Desktop. Using the desktop app makes it easier to upload the hundreds of files together.
2. Copy the extracted contents into the repository. Check that index.html, main.js, assets/, read/ and vendor/ are together at the top level. Include the hidden .nojekyll file.
3. Commit the files and push to GitHub. In the repository’s **Settings → Pages**, choose **Deploy from a branch**. Select the branch you pushed, usually **main**, select **/ (root)** and save.
4. Open the address GitHub displays when deployment finishes. Test the tour, a photo, a publication and a video. Later edits can be committed and pushed to the same branch.

[GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

For another static host, serve this folder as the site root with no build command. Keep filename capitalization intact. Serve JavaScript as modules with a JavaScript MIME type. The export is independent of the existing live site. Edits here do not synchronize with it.

## Where to edit

| Area | Files |
| --- | --- |
| Homepage, controls and layout | index.html, design.css, study.css |
| Loading milestones, navigation, albums and viewer | main.js, including lifeYears |
| Guided visit, biography, object text and references | guide.js, content.js |
| Models of the story keepsakes (key, bell, shoes, ticket, bottle, honours case) and the light tables | keepsakes.js |
| Room geometry, camera, object interactions and materials | scene.js, tailoring.js, light.js and the texture images in this folder |
| Picture quality: anti-aliasing, ambient occlusion, bloom, exposure, tone and grain | pipeline.js |
| Light that bounces around the room, reflections in glass and metal | realism.js, baked/gi.bin |
| Map | atlas.js and scene.js |
| Sounds | ambience.js |
| Object finder and archive displays | directory.js, exhibits.js |
| Photographs and JEM captions | assets/photos/, rebbe-photos.js, content.js |
| Three publications, 516 page images | reader.js and read/ |
| Three.js and its license | vendor/ |

Keep object IDs consistent across the scene, tour and interface. Each story has one object. An ID that was merged into another is listed in ALIAS in main.js, so old links still open. The 3D room is generated in code. Look in scene.js to change furniture positions. For large layout changes, check light and shadow placement, collision boundaries and close-up camera positions too.

## Baked light

The light that bounces between the walls, floor and furniture, by day and at night, is worked out ahead of time and stored in baked/gi.bin. The room runs without that file, with simpler lighting. After moving furniture, walls, windows or lights, bake it again.

1. In a terminal in the folder containing index.html, run `py tools/bake-server.py . 8651`. It serves the folder like the preview server and can also save the result.
2. Open `http://127.0.0.1:8651/?debug&bake` in a desktop browser with a capable graphics card and wait for the room to load.
3. Open the browser's developer console and run `__dbg.bakeGI()`. Leave the tab visible and untouched until it reports that baked/gi.bin was saved. This takes about a quarter of an hour.
4. Reload `http://127.0.0.1:8651/` to check the result, then publish baked/gi.bin with the other files.

Phones and computers without suitable graphics support skip the advanced effects and use the simpler lighting automatically.

## Media and testing

The project includes the files of the published website, plus this guide and .nojekyll. The original hosting account configuration is omitted. The three local publications use WebP pages. Embedded YouTube films and some archive documents depend on the internet and their publishers. No video downloads are included.

Keep photographer and publisher credits, archive IDs, original watermarks and reconstruction labels. The 34 JEM album images are in assets/photos/rebbe/. The Kinus and Tanya photographs also appear in assets/photos/. The Tanya image is a second copy of JEM 236496. Preserve both paths. This export includes no new permissions for third-party materials.

After editing, test Explore and the tour, the portrait transition, movement around furniture, opening and closing drawers, album switching, page turning, sound, the light switch by day and at night, and the reading version. Check a narrow phone view and a desktop view. Check for failed local requests after hosting in a subfolder.

Based on published source revision `6855215988960373e0b73059e02f9da668efa908`, updated in December 2026.
