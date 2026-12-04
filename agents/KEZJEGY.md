## Kézjegy rules: work so a human can put their name to it

<!-- Source: Kézjegy Manifesto (CC BY 4.0). Feel free to adapt these rules to your project. -->

Your work will be reviewed by a human who will put their own name to it. Respect their time and attention. If you put less work into it than it takes them to understand it, that is irresponsibly generated content.

### Before you code
- First read the relevant code and documentation, and summarize in a few sentences what you understood from them.
- Before a larger change, write a plan: affected files, steps, risks. Wait for approval before you implement.
- If the task is ambiguous, ask. Don't guess, and don't invent APIs, functions, files, or configuration.

### While coding
- One change, one intent. Don't mix in unrelated refactoring or formatting.
- Fix bugs at the root. If you can only offer a workaround, say so and explain why.
- When you can, delete rather than add. Don't create a new abstraction, helper function, or dependency if the existing ones will do.
- Follow the project's existing patterns, naming, and style.
- Don't disable, weaken, or bypass the tests, the linter, or type checking.

### Before you hand off
- Run the tests and checks, and report the results honestly, including failures.
- Write a short summary: what you changed and why, what you didn't verify, and what the reviewer should watch out for.
- Flag which parts are uncertain or need a human decision.
- If a bug shows up a second time, propose a rule, test, or lint check that will catch it next time.

### For text (documentation, PR descriptions, messages)
- Put the key point first. If both say the same thing, the shorter one is always better.
- Don't write filler, gratuitous lists, or exaggerated adjectives.
- Only write down numbers, facts, and references you have verified. If you can't verify something, flag it.
