---
title: "MSGHQ: working hundreds of Telegram groups from Claude or Codex"
description: "A Telegram MCP server for web3 partnership work: 3 jobs it has done, and what it still gets wrong."
pubDate: 2026-12-29
category: Build log
server: telegram-personal-proxy
---

In web3, every partner, client and investor seems to end up with their own Telegram group. I am in hundreds of them. Telegram shows me which ones have new messages. It does not show me who is waiting on an answer, or what I promised them.

I already work in Claude Code and Codex, so I built an MCP server that lets them work with my Telegram account. It is called MSGHQ. I ask a question in plain words, the agent reads the groups I have allowed, and it comes back with an answer or a draft.

## Three jobs it has done

These are from my own account, in September and October 2026.

- **93 groups sent an update.** The messages went out in 5 batches. I checked and approved each batch before it was sent.
- **78 groups read in one folder.** I wanted to know which ones were still active and what had changed in a week.
- **57 groups filed into a folder.** One request and one approval, with no dragging chats around by hand.

None of these is clever on its own. They are slow because you have to open the chats one at a time, and that is the part worth handing over.

## Why sending needs a person

Reading the wrong chat wastes a minute. Sending the wrong message to a partner is much harder to take back, so the two are treated differently.

The agent can draft a message, but it cannot send one by itself. MSGHQ shows me the exact recipient and the exact text, and that is what I approve. If the text changes afterwards, it needs approving again. Every send leaves a receipt. If Telegram never confirms delivery, the receipt says so, and I check before anything goes out again.

There is also one switch that stops all sending.

## What I got wrong

I built a visual inbox for it, with ranked chats and drafts laid out in a browser. I hardly use it. I work straight from Claude or Codex, so that is where most of the effort goes now. The inbox is still there for anyone who prefers it.

## What it still cannot do well

- **It can misread who owes a reply.** Someone posting in a group after me does not mean they answered me.
- **It only knows what it has collected.** Coverage can be incomplete or out of date, and it should tell you when it is.
- **Your AI app sees what it reads.** The Telegram login stays on your PC. Messages the agent reads go to whichever AI service you use, under that service's terms.
- **It is Windows only for now.** Secret Chats are left out.

## Trying it

MSGHQ is a private pilot. There is no public download yet, and I set it up with each person. You can [see how it works or ask for a place](https://msghq.pages.dev/), and the [listing here](/servers/telegram-personal-proxy/) has the current status and limits.

It is an unofficial tool and is not affiliated with Telegram.
