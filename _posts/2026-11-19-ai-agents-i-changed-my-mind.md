---
layout: post
title: "How I use AI agents as a Web PM"
date: 2026-11-19
categories: [AI]
permalink: /ai/2026/11/19/how-i-use-ai-agents-as-a-web-pm.html
redirect_from:
  - /ai/2026/11/19/ai-agents-i-changed-my-mind.html
---

Recently, I asked my agent to review the FAQs on our pricing page. I expected feedback on the content, and it gave me that. But it also checked the FAQPage schema, the structured data that tells search engines what the questions and answers are.

It found an error: the templates were producing broken JSON, so crawlers ignored the whole block.

The agent asked if it should fix it. It found the relevant code in our website repository, wrote a fix, and tested it. I opened a pull request, our web developer reviewed it, and we merged it. We also found the same bug on 56 of 86 `/connect/` pages and fixed those too. Both fixes are now live. All of this took less than an hour.

Before, I would have created a card on our Notion board and asked our developer to look into it. Now I could do it myself. I'm not a developer, and I still got a fix shipped across the site.

## When did my chatbot become an agent?

In the summer of 2025, I was [skeptical about AI agents](/ai/2025/06/14/ai-agents-accountability.html). My main worry was accountability. An agent can make decisions, but someone still has to answer for the results. I also had a hard time imagining what working with agents would look like in practice, and I wasn't sure all the new agent startups would survive.

What I was missing is that the chatbots we were already using were turning into agents. For me, it happened gradually. The chatbot I was already using could suddenly create Google Docs, build software and web apps, and analyze our website data through the Funnel MCP, which gives it access to our Google Analytics data.

At some point, I noticed that I was telling colleagues on the web team things like "my agent wrote this" or "my agent says it's an easy fix." People on my team started talking about their agents too.

I can't point to the day I stopped using a chatbot and started using an agent. But somewhere along the way, the thing I was chatting with became something I could also ask to look things up, work with files, and make changes.

## What my setup looks like

At the end of that 2025 post, I said I wanted to start small and build my own agents. This is what that turned into.

The first thing I did was build one agent that runs every day and flags what is worth my attention in our web data. It lived on my computer, and I made it in the terminal. I wrote about it in [this LinkedIn post](https://www.linkedin.com/feed/update/urn:li:activity:7465055511147720704/){:target="_blank" rel="noopener noreferrer"}.

Later I started using something called funnel-copilot, built by my colleague Kim Frithiof. He presented it at a lunch-and-learn and shared starter files that others could use. I took those files, made changes, and gradually turned the setup into something that works for me.

That's when Claude Code became the agent I work with throughout the day. It's how I talk through a task, work with files, and use the tools connected to my setup.

The idea is based on Andrej Karpathy's [LLM Wiki](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f): keep source material in files, and let an AI maintain a wiki that connects and summarizes what is in those sources.

### The folder

My setup is a folder on my computer. The main parts look roughly like this:

```text
funnel-copilot/
├── CLAUDE.md
├── context/
├── weekly/
└── skills/
```

The `CLAUDE.md` file is an operating manual. It tells the agent what role I want it to play, how I like to work, where to find relevant information, and when to check with me before making changes.

The `context` folder contains source documents and notes, as well as a wiki that brings information together across those files. The weekly folder holds my plans, decisions, and open actions. Together, they give the agent context about my priorities, my team, and our positioning. When I ask it to help with something, I don't have to explain all of that again.

The context also keeps itself up to date. When I give the agent a new company strategy or priorities document, or a transcript from a meeting, it knows to update the relevant wiki files without me having to ask. The source documents stay in the folder, and the wiki brings together what the agent has learned from them. The next time I ask a question, that new information is already part of the context it can use.

### Skills

A skill is a set of instructions for a task I do repeatedly. My most-used one is `/today`. I run it every day to get a briefing that brings together my calendar, weekly notes, and relevant open work. I also have a skill for writing internal updates for our website-updates Slack channel, and another for making code changes to the website, which is how I sometimes make pull requests myself.

### Scheduled tasks

I have a few scheduled tasks in Claude. For example, every week one task checks Slack for product updates that have shipped. It uses a skill to tell me which updates are relevant to my work and whether there are pages on the website I should update.

### Connections to other tools

These include Google Calendar, Notion, Slack, the Funnel MCP, and the HubSpot MCP. For example, I can ask a question about our website data and have the agent use Funnel to analyze it.

Since we installed it, the HubSpot MCP has become a big part of how I update the site. I can edit pages right from Claude Code, so I don't have to go into the website CMS anymore. That saves a lot of time on simple changes, like replacing old G2 badges with the new one, or updating a product feature name when we have a new name for it.

### Where to start

You don't need to recreate all of this at once. A useful starting point could be a folder with a short document about your role and working preferences, a weekly note, and instructions for one task you repeat. Then add to it when you notice yourself explaining the same context or process again.

## So what about accountability?

In that 2025 post, I wrote that AI agents have "agency but no accountability." I still think that holds.

An agent can't be accountable for a change to our website. I can, and so can the people who review and merge the work.

In my experience, agents aren't doing most of their work fully autonomously. It's more like each person has one or a few agents helping them, a bit like having a small team of very smart and capable juniors. They can research, draft, analyze, and make changes. The employee still reviews the work and decides whether to share it, use the copy, or merge the code.

Sometimes my agent is a bit too eager: I ask a question, and it starts doing things when I only wanted an answer.

I'm very happy with the setup. My agent knows the context of my work, helps me do things I couldn't do on my own, and leaves me in charge of the result.

How are you using agents in your work? And what can you do now that you couldn't do before? I'd love to hear about it. Feel free to reach out to me on [LinkedIn](https://www.linkedin.com/in/thomasfrenkiel/).
