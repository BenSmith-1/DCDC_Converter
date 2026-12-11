# Course site

A small website for a short online course. Lessons are Markdown files; there's no build step and nothing to install.

## Files

```
course.md        Overview page. The lesson links in it set the order of the top bar.
lessons/         One .md file per lesson.
images/          Pictures used in lessons.
index.html       Loads everything. You shouldn't need to edit it.
assets/          style.css (colours and fonts), app.js, the Markdown library and fonts.
.nojekyll        Tells GitHub Pages to serve the files as they are.
```

## Adding or reordering lessons

1. Create a file in `lessons/`, for example `lessons/05-wrap-up.md`, starting with a `# Title`.
2. Add a link to it in the list in `course.md`:
   ```markdown
   5. [Wrap-up](lessons/05-wrap-up.md)
   ```

The top bar uses the link text and follows the order of the links in `course.md`.

## Writing syntax

Everything in normal Markdown works: headings, **bold**, *italic*, lists, links, tables, code, images, and `<mark>highlighted text</mark>`.

### Video

Write it like an image, with the video's address. The text in brackets is the caption.

```markdown
![What to watch for](https://www.youtube.com/watch?v=VIDEO_ID)
![Starts 90 seconds in](https://youtu.be/VIDEO_ID?t=90)
![A Vimeo video](https://vimeo.com/76979871)
![Your own file](../videos/intro.mp4)
```

GitHub won't accept files over 100 MB, so host longer videos on YouTube or Vimeo (unlisted is fine).

### Multiple-choice questions

````markdown
```quiz
What is the capital of France?
- [ ] Berlin
- [x] Paris
- [ ] Madrid
> Paris has been the capital since the 10th century.
```
````

- `[x]` marks the right answer, `[ ]` the wrong ones.
- Answers are marked as soon as they're clicked; there's no check button.
- Mark more than one `[x]` to make it a "choose all that apply" question. Learners keep picking until they've found every right answer.
- Lines starting with `>` are the explanation, shown after answering. Optional.

### Callout boxes

```markdown
> [!NOTE]
> Background information.

> [!TIP]
> A shortcut or better way to do something.

> [!IMPORTANT]
> Something learners need to know.

> [!WARNING]
> A common mistake.
```

### Images

Put images in `images/` and link to them from a lesson with `../images/name.png`. Paths are relative to the Markdown file, so they also display when you view the file on GitHub.

## Previewing on your computer

Opening `index.html` directly won't work, because browsers block it from reading the lesson files. In the course folder, run:

```
python3 -m http.server
```

and open http://localhost:8000. Any other simple local server works too, as does the VS Code "Live Server" extension.

## Publishing on GitHub Pages

1. Push these files to a GitHub repository, keeping the folders as they are.
2. In the repository, go to **Settings → Pages**.
3. Set **Source** to *Deploy from a branch*, pick your main branch and `/ (root)`, and save.
4. After a minute or so your site is at `https://<your-username>.github.io/<repo-name>/`.

Every change you push goes live within a minute or two. File names are case-sensitive on GitHub Pages, so links must match exactly.

## Changing the look

Colours, the font and the reading width are set at the top of `assets/style.css`. Changing `--accent` and `--highlight` is usually enough to make it your own.

## Progress

Learners' progress is stored in their own browser (`localStorage`). A lesson counts as complete once they scroll to the bottom of it. Nothing is sent anywhere, and there are no accounts.

## Credits

- [marked](https://github.com/markedjs/marked) for Markdown (MIT licence).
- [Figtree](https://github.com/erikdkennedy/figtree) font (SIL Open Font Licence).
