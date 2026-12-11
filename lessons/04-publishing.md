# Publishing on GitHub Pages

GitHub Pages hosts the site for free, straight from your repository. You only set it up once; after that, every change you push goes live within a minute or two.

## Set it up

1. Create a new repository on GitHub and upload all of the course files to it, keeping the folders as they are.
2. In the repository, open **Settings**, then **Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose your main branch and the `/ (root)` folder, and save.
4. Wait a minute, then refresh the page. GitHub shows the address of your site at the top, usually `https://your-name.github.io/repository-name/`.

## Make changes

You can edit lessons directly on GitHub: open a file, press the pencil icon, make your change and commit it. The site updates shortly afterwards.

> [!NOTE]
> File names are case-sensitive on GitHub Pages. A link to `Lesson.md` won't find a file called `lesson.md`, even if it works on your computer.

## Preview on your own computer

Browsers won't load the lesson files if you open `index.html` by double-clicking it. Instead, open a terminal in the course folder and run:

```
python3 -m http.server
```

Then go to [localhost:8000](http://localhost:8000). Refresh the page to see changes as you save them.

## Check your understanding

```quiz
You've renamed `lessons/02-video.md` to `lessons/02-videos.md`. What else do you need to change?
- [ ] Nothing, the lesson list updates by itself
- [x] The link to it in `course.md`
- [ ] The settings in GitHub Pages
> The lesson list in the top bar is built from the links in `course.md`, so the link there must match the new file name.
```

```quiz
Which of these are good reasons to host a long video on YouTube or Vimeo rather than in the repository?
- [x] GitHub rejects files over 100 MB
- [x] Video platforms adjust quality to the learner's connection
- [ ] Markdown can't link to video files
> Markdown can link to your own `.mp4` files, but large files hit GitHub's limit, and video platforms stream more smoothly on slow connections.
```
