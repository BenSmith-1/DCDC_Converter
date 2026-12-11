# How this course works

Every page you see is a plain text file written in **Markdown**. There is no build step and nothing to install: edit a file, save it, and refresh the page.

## Where things live

![The files that make up the course](../images/structure.svg)

The highlighted files and folders are the ones you'll edit. You can leave the rest alone.

- `course.md` is the overview page. The lesson links in it set the order of the lessons in the top bar.
- `lessons/` holds one file per lesson.
- `images/` holds pictures. Link to them from a lesson with `../images/name.png`.

To add a lesson, create a new file in `lessons/` and add a link to it in `course.md`. To reorder lessons, reorder the links.

## Formatting text

Standard Markdown works as you'd expect:

| You type | You get |
| --- | --- |
| `**bold**` | **bold** |
| `*italic*` | *italic* |
| `[a link](https://example.com)` | [a link](https://example.com) |
| `<mark>highlighted</mark>` | <mark>highlighted</mark> |
| `` `code` `` | `code` |

Start a line with `#` for a heading, `-` for a bullet, or `1.` for a numbered list. Leave a blank line between paragraphs.

## Callout boxes

Use a callout to pull out something learners shouldn't miss. There are four kinds:

> [!NOTE]
> Useful background that adds to the lesson.

> [!TIP]
> A shortcut or a better way to do something.

> [!IMPORTANT]
> Something learners need to know to succeed.

> [!WARNING]
> A common mistake, or something that can go wrong.

This is how the tip above is written:

~~~markdown
> [!TIP]
> A shortcut or a better way to do something.
~~~

> An ordinary quote, without the `[!TIP]` marker, looks like this.
