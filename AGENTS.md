<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- The selected Day/Night presentation is managed by the root `ViewModeProvider` so every route retains the chosen theme.
- GitHub Pages: static SPA build via GITHUB_PAGES=true env (Lovable hosting stays SSR); 404.html = SPA shell for deep links.
