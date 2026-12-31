# Pasteveil for Claude Code

Keeps the secrets you registered out of what Claude Code is given. You need no editor for it: it works in a terminal, over SSH and in any IDE that runs Claude Code.

**For macOS and Linux.** On Windows and on Alpine Linux it cannot start, and Claude Code then stops every prompt: do not install it there. Windows has an [editor extension](https://pasteveil.com/vscode-extension) of its own.

## Install

In Claude Code:

```
/plugin marketplace add pasteveil/pasteveil
/plugin install pasteveil@pasteveil
```

Then connect this computer, in a terminal of its own and not in the chat, because the link holds a key:

```bash
npx -p @pasteveil/cli pasteveil-connect
```

It asks for the invite link of your project from [pasteveil.com](https://pasteveil.com). Solo is free for one developer. `/pasteveil:status` says whether everything stands; the answer comes from your computer and costs no tokens.

You need Claude Code 2.1.295 or later and Node 20 or later; the command that connects needs Node 22.

## What it does

- **Before a prompt or a call,** and again on what a call returned, the text is checked against the fingerprints of the secrets you registered. A match is stopped, or handed over as a redacted copy when your workspace allows it.
- **It is the check of the Pasteveil editor extension,** the same file. If you have the extension as well and it protects Claude Code, the plugin stands aside so that nothing is checked twice.
- **An AI tool may not switch it off:** `claude plugin disable`, a settings file written without it, and changes to its files are refused.

## What leaves your computer

Your code, prompts, file names and secrets do not. The hook asks `pasteveil.com` for your workspace's list of fingerprints and its settings, and reports a stop: the secret's label and id, the tool, how it matched and when. If your workspace has it switched on, it also sends a daily count of keys nobody registered, by kind, without the key or the file.

While Claude Code is at work it also reports, at most every half hour, that this computer is checked, so that your admin does not take it for one that is not: the plugin's version, the operating system, whether Claude Code's sandbox is on, and a digest of the list of fingerprints with its length. Where the editor extension reports, the plugin does not. To switch this report off, put `"env": {"PASTEVEIL_PRESENCE": "off"}` into `~/.claude/settings.json`; the checks go on.

Every request is noted, names of fields and no values, in `~/.config/pasteveil/sent-log.jsonl`.

## What it does not do

- **It knows only what you registered.** A key nobody registered is at most warned about, when your workspace has that switched on.
- **A repository can switch hooks and plugins off** with one line in its own `.claude/settings.json`. In such a folder nothing is checked, and no message can say so. This is how Claude Code works, and it is so for every hook. An organization can switch the plugin on in Claude Code's managed settings, which a repository does not override.
- **It is a floor, not a wall.** A program that hides what it reads, Claude Code's own `!` commands, and the output of a command that failed can still pass.

## Take it out

`/plugin uninstall pasteveil@pasteveil`, and to disconnect this computer `npx -p @pasteveil/cli pasteveil-connect --logout`.

Questions and faults: [github.com/pasteveil/pasteveil/issues](https://github.com/pasteveil/pasteveil/issues). Security: security@pasteveil.com. Pasteveil is independent and not affiliated with Anthropic, OpenAI or Google.
