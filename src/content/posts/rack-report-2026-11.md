---
title: "Rack Report | November 2026"
description: "Check your reference server versions, prepare for ChatGPT’s widget-origin migration, and see what changed for Skills, Events and Registry discovery."
pubDate: 2026-12-07
category: Rack Report
draft: true
ogImage: /journal/2026-11/rack-report-cover.png
cover:
  src: /journal/2026-11/rack-report-cover.png
  alt: "Rack Report, November 2026. A graphite server rack with 3 illuminated bays on a sage panel."
---

Start with the version your MCP client actually runs. November brought 4 rounds of official reference-server updates, and some older npm packages have date-based versions that sort above the newer fixes. There’s also a 15 December deadline if you maintain a ChatGPT widget, plus new ways for clients to pick up skills and events from servers. [Reference server releases](https://github.com/modelcontextprotocol/servers/releases/tag/v2.6.0) · [ChatGPT migration guide](https://developers.openai.com/plugins/guides/widget-origin-migration)

## 1. Check what your MCP client launches

The official reference servers shipped 4 release bundles from 4 to 27 November. The final bundle carried fixes for Git, Memory and Fetch, with a follow-up Filesystem fix on Windows. The bundle number and the individual package versions are different. If your npm config still pins a date-based Memory or Filesystem release, updating within your existing version range can leave you on the old package. [4 November release](https://github.com/modelcontextprotocol/servers/releases/tag/v2.3.0) · [11 November release](https://github.com/modelcontextprotocol/servers/releases/tag/v2.4.0) · [18 November release](https://github.com/modelcontextprotocol/servers/releases/tag/v2.5.0) · [27 November release](https://github.com/modelcontextprotocol/servers/releases/tag/v2.6.0)

![Illustration showing how to trace an MCP client’s launch command to the installed package version, update the pin and restart the client.](../../assets/rack-report/2026-11/reference-server-check.svg)

*Illustration based on the package table and npm upgrade notes in the [27 November release](https://github.com/modelcontextprotocol/servers/releases/tag/v2.6.0).*

**Check it.** Open your MCP client’s config and note how it starts each server. Check the exact package pin, executable or container image that command resolves to. The 27 November package versions were `2026.11.27` for Git and Fetch, `2.2.2` for Memory and `2.4.1` for Filesystem. Use those as November reference points and check upstream for newer fixes before choosing a pin. Restart the client after updating and run a read-only call against data you control. The Windows Filesystem release notes still describe a residual limitation. [Package table and Windows caveat](https://github.com/modelcontextprotocol/servers/releases/tag/v2.6.0)

## 2. ChatGPT widgets are getting new browser origins

On 30 November, OpenAI announced that ChatGPT would derive remote MCP widget origins from the exact server URL configured in ChatGPT. A different configured URL can mean a different browser origin, with its own browser storage. OpenAI asks widget developers to add the generated origin to dependent allowlists and embedded-page policies before **15 December**. Keep the existing domain metadata for link handling, including Open in app. [30 November changelog](https://developers.openai.com/plugins/changelog) · [Widget origin migration](https://developers.openai.com/plugins/guides/widget-origin-migration)

![Illustration tracing a configured MCP server URL to its generated ChatGPT widget origin and the browser storage and allowlists that depend on it.](../../assets/rack-report/2026-11/widget-origin.svg)

*Illustration based on the [OpenAI migration guide](https://developers.openai.com/plugins/guides/widget-origin-migration).*

**Check it.** Open the widget in ChatGPT and read `data-mcp-app-origin-generated` on its host wrapper. For each production configuration, compare that origin with your API’s CORS allowlist, any embedded page’s frame policy and any third-party origin settings. Test the widget’s first-run flow with empty browser storage, then repeat against the active generated origin after the switch. [Migration checklist](https://developers.openai.com/plugins/guides/widget-origin-migration)

## 3. VS Code and Claude can load skills from servers

VS Code 1.146 added Skills over MCP on 11 November as a preview. On 24 November Anthropic announced a public beta in Claude and Claude Code. A connected server can supply a skill with instructions for a workflow, such as a guide to interpreting a report the server returns. Which clients show those skills, and who can enable them, depends on the client and the account. [VS Code 1.146 release notes](https://code.visualstudio.com/updates/v1_146/) · [Anthropic’s beta announcement](https://claude.com/changelog/mcp-servers-now-deliver-skills)

**Check it.** In a test workspace, use a server you control that offers a harmless skill. In VS Code, enable `chat.agentHost.mcpSkills.enabled`, reconnect the server, review the first-use prompt, and look for the skill under Agent Customizations. If you also use Claude, repeat the check there with the same server and record whether your account can discover and load it. [VS Code setup](https://code.visualstudio.com/updates/v1_146/) · [Claude availability](https://claude.com/changelog/mcp-servers-now-deliver-skills)

## 4. A Registry URL can belong to more than 1 listing

The official MCP Registry’s 6 November release allowed different server names to share one remote URL. Anyone building a directory or syncing the Registry should keep the name and version as the listing identity. Otherwise, a catalogue can quietly drop one of two records when it imports them. Later in the month the Registry added package checks against OSV malware records on publication and on a daily schedule. Treat the listing as a way to find the publisher, package and endpoint for your own review. [Registry v1.8.8](https://github.com/modelcontextprotocol/registry/releases/tag/v1.8.8) · [Registry v1.8.12](https://github.com/modelcontextprotocol/registry/releases/tag/v1.8.12)

**Check it.** Feed your importer 2 test records with different names and the same remote URL. Confirm both appear in the catalogue, then update one record and check that the other keeps its metadata.

## 5. Events reaches beta and gets a reference implementation

SEP-3415 merged on 19 November. The project registered Events as a beta extension on 20 November, and the 27 November reference-server release shipped poll and push examples in Everything 2.4.0. Servers can advertise the event types and delivery modes they support. The extension covers polling, streaming and webhooks, and support varies by server and client. [Accepted SEP](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3415) · [Beta registration](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3568) · [Everything release](https://github.com/modelcontextprotocol/servers/releases/tag/v2.6.0#modelcontextprotocolserver-everything-240)

**Check it.** On a local beta-capable test server, list event types, then pick one that advertises polling. Use the returned cursor on the next poll and check which events arrive after you disconnect and reconnect. Verify that your client handles missing replay or a gap signal before wiring events to real work. [Events extension](https://github.com/modelcontextprotocol/ext-events) · [Inspector Events CLI](https://github.com/modelcontextprotocol/inspector/blob/main/clients/cli/README.md#events-eventslist-eventspoll)

## Also in November

- **11 November · Protocol planning.** MCP is moving to 2 planned spec releases a year. The next target moves from December 2026 to 30 March 2027. July’s spec remains the latest stable revision at month-end. [Release-cycle announcement](https://blog.modelcontextprotocol.io/posts/mcp-release-cycle/) · [Spec releases](https://github.com/modelcontextprotocol/modelcontextprotocol/releases)
- **7, 16 and 30 November · SDK releases.** C# 2.4.0 added experimental Skills support. Java 2.2.0 introduced separate client and server APIs for the July spec alongside its legacy APIs. Go 1.9.0 tightened input limits and HTTP redirect defaults while keeping the same set of protocol revisions. [C# 2.4.0](https://github.com/modelcontextprotocol/csharp-sdk/releases/tag/v2.4.0) · [Java 2.2.0](https://github.com/modelcontextprotocol/java-sdk/releases/tag/v2.2.0) · [Go 1.9.0](https://github.com/modelcontextprotocol/go-sdk/releases/tag/v1.9.0)
- **10 November · File transfers.** MCP maintainers shared an early design for uploading and downloading files through tools. It’s a proposal to try out. [File transfer design](https://blog.modelcontextprotocol.io/posts/exploring-file-uploads-and-downloads-in-mcp/)
- **20 November · Coveralls.** The first hosted MCP server release focuses on reporting code coverage across projects. Compare any report you pull with the same branch and build in Coveralls. [Coveralls MCP documentation](https://docs.coveralls.io/mcp-server)

## One test to run this month

Pick the remote server you use most. From a clean profile in your usual client, connect it, list its tools and make one read-only call. Save the client version, exact endpoint, server version if available, and negotiated protocol revision. Run the same 3 steps after your next upgrade. That gives you a baseline for working out where a connection stopped behaving as you expected.
