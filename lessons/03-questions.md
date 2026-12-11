# Writing questions

A question is a block that starts with ` ```quiz ` and ends with ` ``` `. Inside it, write the question, then the answers. Mark the right answer with `[x]` and the others with `[ ]`.

~~~markdown
```quiz
What does Markdown turn into on this site?
- [ ] A PDF
- [x] A web page
- [ ] A Word document
> Each Markdown file is turned into a web page when someone opens it.
```
~~~

The line starting with `>` is the explanation. Answers are marked the moment they're clicked, and the explanation appears straight after, whether the learner got it right or not. Try it:

```quiz
What does Markdown turn into on this site?
- [ ] A PDF
- [x] A web page
- [ ] A Word document
> Each Markdown file is turned into a web page when someone opens it.
```

## Questions with more than one right answer

Mark more than one answer with `[x]` and the question becomes "choose all that apply". Each answer is marked as soon as it's clicked, and the explanation appears once all the right answers have been found.

```quiz
Which of these can you put in a lesson?
- [x] Embedded YouTube videos
- [x] Tables
- [ ] Live chat with other learners
- [x] Callout boxes
> Video, tables and callouts are all supported. Live chat would need a server, and this site is just files.
```

## Writing good questions

- **Test one idea per question.** If a learner gets it wrong, they should know what to revisit.
- **Make wrong answers believable.** Use the mistakes people actually make, not obvious jokes.
- **Always add an explanation.** It's where most of the learning happens, especially for wrong answers.
- **Keep answers a similar length.** The longest, most detailed option is often guessed as the right one.

> [!TIP]
> You can use formatting inside questions and answers, such as `**bold**` or `` `code` ``.
