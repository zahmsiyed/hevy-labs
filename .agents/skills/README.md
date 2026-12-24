# Hevy Labs design skills

These skills belong to this repository. In a trusted checkout, open a Codex thread at the repository root. Use `/skills` to check discovery and name the skill with `$` in your prompt. If an existing thread has a stale list, it can still read the matching `SKILL.md` and its references directly.

**Start with one task.** For example, “Use $hevy-ui on Gym Court. Make the charge and the action to inspect its evidence legible on the opening phone screen. Build and compare the current sample before and after.”

| Use | Scope |
| --- | --- |
| [`$hevy-ui`](hevy-ui/SKILL.md) | Start with the [ten entry briefs](hevy-ui/references/entries.md). Use the sample data, acceptance test and three capture states for one app. |
| [`$interface-design`](interface-design/SKILL.md) | Establish the screen hierarchy, distinctive interaction, components and states. Keep decisions local to the app. |
| [`$impeccable`](impeccable/SKILL.md) | Use `distill` to remove clutter, `adapt` to rethink a phone layout, and `polish` once the design works. |
| [`$web-design-guidelines`](web-design-guidelines/SKILL.md) | Review the changed source and resolve relevant keyboard, motion, touch, form and typography findings. Verify fixes in the browser. |
| [`$design-taste-frontend`](design-taste-frontend/SKILL.md) | Optional visual exploration when compositions still look interchangeable. For these interactive tools, use the dashboard guidance. |
| [`$ui-ux-pro-max`](ui-ux-pro-max/SKILL.md) | Optional local reference for a specific chart, interaction or accessibility decision. |

Product Design is a connected Codex plugin. Its audit and ideation tools can help with visual review or variants when available. A thread without the plugin can compare browser captures and local prototypes using the briefs above.

## How this checkout works

- The six skills and Taste's ten supporting guides use explicit invocation to keep unrelated instructions out of the same design decision. No global configuration, automatic hooks or app dependencies are required.
- The project uses Node 24. Taste's scripts use Node 22 or later. UI UX Pro Max uses Python 3. Run the examples below from the repo root. Taste may save local study files under `.taste-skill/`.
- The first Impeccable CLI run may download a platform-specific engine and verify it against the included checksums before caching it. The binary is outside the repository. With downloads unavailable, the [mobile](impeccable/reference/adapt.md), [simplification](impeccable/reference/distill.md) and [polish](impeccable/reference/polish.md) guides are readable independently.
- Use public examples or clearly labeled synthetic fixtures. Keep personal workout data, credentials, account identifiers, browser profiles and private captures out of the repository and external design tools.

```sh
python3 -B .agents/skills/ui-ux-pro-max/scripts/search.py "scatter correlation" --domain chart -n 1
node .agents/skills/design-taste-frontend/scripts/style.mjs dashboard "compare reps at the same weight"
IMPECCABLE_OFFLINE=1 DO_NOT_TRACK=1 .agents/skills/impeccable/scripts/impeccable detect --list-rules
```

## Sources and updates

The Hevy skill is original to this project. The other directories are snapshots of upstream distributions with repository-specific `agents/openai.yaml` metadata. The table links to the exact sources. Preserve licenses, notices, supporting files and explicit invocation settings when refreshing them. If using bundled fonts in a shipped app, carry their license notices into that release.

| Directory | Upstream snapshot | License and packaging |
| --- | --- | --- |
| `interface-design` | [Dammyjay93/interface-design · 2f9be32](https://github.com/Dammyjay93/interface-design/tree/2f9be3206855bcb2d1d0af262c8bae25cba6658d/.claude/skills/interface-design) | [MIT](interface-design/LICENSE). Codex metadata adjusted for explicit use. |
| `impeccable` | [pbakaus/impeccable · dfc1d23](https://github.com/pbakaus/impeccable/tree/dfc1d237aa85aace4f0a0b5d3dfd14a41626803a/.agents/skills/impeccable) | [Apache 2.0](impeccable/LICENSE), [notices](impeccable/NOTICE.md) and [additional licenses](impeccable/licenses/). Codex skill 4.13.20 with engine 0.1.55. Only invocation metadata changed. |
| `web-design-guidelines` | [vercel-labs/agent-skills · 18e8440](https://github.com/vercel-labs/agent-skills/tree/18e8440f8e9eebe072fe1617bf19af957e942a97/skills/web-design-guidelines) | [MIT](web-design-guidelines/LICENSE). Includes Vercel Labs' pinned [Web Interface Guidelines](web-design-guidelines/references/command.md). |
| `design-taste-frontend` | [Leonxlnx/taste-skill · bada7b7](https://github.com/Leonxlnx/taste-skill/tree/bada7b70eb0c0f0d59ebfeac5c3022d54646b0eb) | [MIT](design-taste-frontend/LICENSE). Compact 2.6.0 distribution built with upstream `node tools/pack.mjs`. OFL notices accompany each font. |
| `ui-ux-pro-max` | [nextlevelbuilder/ui-ux-pro-max-skill · 26c1ca9](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/26c1ca9b3fe6dd9fc50f51f924ee179800bd9444/.claude/skills/ui-ux-pro-max) | [MIT](ui-ux-pro-max/LICENSE). Includes the offline catalogs, search scripts, references and tests. |
