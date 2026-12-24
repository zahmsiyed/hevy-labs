---
name: hevy-ui
description: Design, build or critique one Hevy Labs competition app at a time. Use for a distinctive mobile experience, a clearer first action, a memorable product interaction, or review of the three submission screens. Covers all ten entries.
---

# Design one Hevy Labs entry

Work on the app and stage requested. A review delivers findings. A concept request delivers alternatives. An implementation request includes working code and verification. Keep deployment and contest submission separate.

## Establish the baseline

1. Read the selected entry in `hevy-goal/entries/` and its test and capture list in `hevy-goal/plan.json` if available. Read the matching section of [the design briefs](references/entries.md). Treat those directions as starting hypotheses. Preserve a stronger direction supplied by the user.
2. Locate the actual app, styles and shared account shell. Some checkouts contain only the planning packet. Check available branches for the implementation, including `hosting-candidates`, without discarding edits. Describe any limits on what you can inspect.
3. When a running sample is available, capture the initial phone screen, complete the main task, and capture the result. Use clearly labeled synthetic records for screenshots. Keep personal data, identifiers and credentials out of artifacts and design tools.
4. State the decision a lifter needs to make and the evidence they need to trust it. Identify one strength to preserve and one specific obstacle. Distinguish observed behavior from a hypothesis based on code.

## Choose the composition

For a substantial redesign, explore three arrangements of the same populated screen. Vary the first thing a person sees, where they act, and how they discover the supporting evidence. Compare the arrangements at phone size. Respect an already chosen direction or a narrow fix.

- Start with the actual content. A lifter should be able to point to the answer or first useful action in the opening view. Let the subject drive the layout. A court exhibit, a load comparison and a plate change need different structures.
- Hide the logo and mentally remove color. Compare the screen with another entry. Can someone tell which task each screen serves from its shape, information and controls? If the two could trade content unchanged, change the layout or interaction before choosing another typeface.
- Choose the strongest option by legibility, ease of completing the task, accuracy and distinctiveness. If the user requested alternatives only, show them with a recommendation. If asked to build autonomously, choose and implement.

## Build around one interaction

Use existing React components, domain calculations and fixtures wherever practical. Share authentication, focus management, formatting and accessibility behavior. Let each app decide how much room its header, navigation and content need. Preserve sample status, connection controls and access to privacy, support and judge guidance.

Give the most consequential number, verb or piece of evidence the strongest typographic treatment. Align comparable numbers by unit and place. Label marks directly when space allows. Use a border, badge or shadow only when it clarifies grouping, status or affordance. Replace generic promotional copy with the actual question or result.

Use motion to show a change the user initiated. Make the final state equally clear with reduced motion. Keep direct actions comfortable for a thumb, aim for 44 CSS px on frequent controls and provide a keyboard path. Keep error recovery beside the affected input. Avoid hover-only evidence and color-only distinctions.

## Verify and refine

- Inspect the rendered experience around 390 × 844 and 1440 × 900, plus a narrow phone around 320 CSS px. Use the same synthetic data and state before and after. Check zoom, long names, focus order, dialog return focus, reduced motion, and whether controls obscure the selected item.
- Run the entry's decisive test and one sparse or failure case. Run relevant repository tests and accessibility checks when available. Review the actual screenshots after tests pass. Fix the most distracting remaining issue and capture again when implementation is in scope.
- Give the opening screen a five-second review. Can a newcomer identify what happened, where to act and whether the data is a sample? Name any uncertainty. Avoid claiming a usability study unless people actually participated.
- Return the three requested shots from the working UI, when available, with the task each demonstrates. For a critique, rank changes by effect on the lifter. For a build, summarize the change, the checks actually run and any unverified behavior. Never present concept art as a working release.
