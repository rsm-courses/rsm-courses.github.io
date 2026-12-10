# RSM Courses

Source of [rsm-courses.github.io](https://rsm-courses.github.io): guidance,
support and courses for software development at Amsterdam UMC, from the
Research Software Management team. The site is built with [Quarto](https://quarto.org) and
published to GitHub Pages by `.github/workflows/publish.yml` on every push to
`main`.

## Editing the site

| What | Where |
|------|-------|
| Add or change a course | `courses/<course-id>/index.qmd`. Front matter fields `status`, `level`, `course-format`, `partners` and `order` feed the course cards and the fact box. |
| Add a session to the agenda | `agenda/sessions.yml`. Set `course:` to the course folder name and the next session appears on that course's card and page. Past sessions move to "Past" automatically. |
| Add a self-guided lesson | Copy `materials/lesson-template/index.qmd`. It shows exercise and solution callouts and R/Python code tabs. |
| Change the license chooser | All questions and suggested licenses are in the `TREE` object at the top of `assets/license-chooser.js`. |
| Add a guide | Add a page under `guides/` and a card for it in `guides/index.qmd`. |
| Colours and layout | `assets/theme.scss` (Amsterdam UMC palette at the top). |
| Navigation | `_quarto.yml` |

## Preview locally

Install Quarto, then run:

```sh
quarto preview
```

## First-time GitHub Pages setup

In the repository settings, under **Pages**, set **Source** to **GitHub Actions**.
