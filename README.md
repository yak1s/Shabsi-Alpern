# Rabbi Shabsi Alpern: his study

An interactive tribute to Rabbi Shabsi Alpern, the Rebbe's shliach to Brazil since 1961 and the founder of Beit Chabad Central in São Paulo.

Visitors look around a 3D recreation of his study and click what they see: the open Gemara, the letters in his desk drawers, the photographs on the walls. Each opens part of his story. There is a guided tour in 18 chapters, three albums (his life, the Alpern family, Beit Chabad Central), photographs of the family with the Rebbe, a timeline, and a reading version for anyone who prefers plain text.

## Running it

The site is static: plain HTML, CSS and JavaScript, with [Three.js](https://threejs.org) loaded from a CDN. There is no build step. To run it locally, serve this folder with any web server, for example:

```
python -m http.server 8000
```

Then open http://localhost:8000/. Opening `index.html` directly from disk does not work, because browsers block ES modules on `file://` pages.

## Photographs and sources

The photographs remain the property of their owners and are credited where they appear. They come from:
- JEM (Jewish Educational Media), with its watermarks intact;
- the Library of Agudas Chasidei Chabad and *A Chassidisher Derher*;
- Anash.org, beitchabad.org.br, Projeto Lev, COLlive and pt.chabad.org;
- Rabbi Pessach Kauffman (the group photo of the 17th Congresso de Shluchim do Rebe, São Paulo, March 2025);
- photographs of his office walls supplied for this site.

The site's Sources page lists every source for the text. The text is written for this site.
