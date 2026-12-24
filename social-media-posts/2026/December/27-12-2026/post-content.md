---
title: "Year-End .NET and Azure Housekeeping"
headline: "Check these before your app surprises you in January."
description: "A short year-end checklist for .NET and Azure teams: secrets, certificates, packages and unused resources."
category: vineforce
post_type: "Educational Post"
subcategory: "engineering-tip"
post_date: 27-12-2026
publishing_time: "10:00 AM"
cta: "Run the checks"
link_url: "https://www.vineforce.net"
hashtags: ["#Vineforce", "#DotNet", "#AzureCloud", "#SoftwareEngineering"]
media:
  - ./27-12-2026.png
target_accounts:
  - PROJECT
target_platforms:
  - linkedin
  - x
  - facebook
  - threads
  - bluesky
  - mastodon
publish_mode: direct
scheduled_at: ""
status: draft
created_date: 2026-12-24
source: claude
---

## LinkedIn
Nobody wants their first ticket of the new year to be "the integration stopped working overnight".

A quiet release week is a good time for housekeeping. Here is a short list for .NET teams running on Azure:

1. App registration secrets and certificates: list expiry dates for the next 90 days and give each one an owner.
2. TLS certificates and custom domains: confirm auto-renewal is really renewing.
3. .NET versions: check the official support policy for every service you still run.
4. NuGet packages: run "dotnet list package --vulnerable" and triage the results.
5. Azure resources: find test environments, disks and public IPs that nothing uses.
6. Alerts: make sure they go to a person who still works on the system.
7. Backups: restore one. A backup you have never restored is only a hope.

None of this is glamorous. All of it is cheaper to fix on a calm afternoon than during an outage.

Vineforce builds and maintains .NET and Azure applications. If you would like a second pair of eyes, visit https://www.vineforce.net or write to info@vineforce.net

#Vineforce #DotNet #AzureCloud #SoftwareEngineering

## X
Year-end .NET + Azure check: expiring secrets, certificate renewals, vulnerable NuGet packages, unused resources. And restore one backup.
https://www.vineforce.net
#DotNet #AzureCloud

## Facebook
Quiet release week? Do a bit of housekeeping before January. 🧹

Check which app secrets and certificates expire in the next 90 days. Confirm your .NET versions are still supported. Scan NuGet packages for known vulnerabilities. Remove Azure resources nobody uses. Make sure alerts reach a real person. Then restore one backup, just to be sure it works.

It's much nicer to find these on a calm afternoon than during an outage. Which one of these would catch your team out? Start there.

https://www.vineforce.net
info@vineforce.net

#Vineforce #DotNet #AzureCloud

## Threads
Before the year ends: which app secrets expire in the next 90 days, and who owns renewing them? If nobody knows, that's this week's task. https://www.vineforce.net #DotNet #AzureCloud

## Bluesky
Year-end check for .NET teams: run dotnet list package --vulnerable, list expiring secrets, and restore one backup. https://www.vineforce.net #DotNet #AzureCloud

## Mastodon
Housekeeping for .NET on Azure: expiry dates for secrets and certificates, supported runtime versions, vulnerable packages, unused resources, and one test restore. https://www.vineforce.net #Vineforce #DotNet #AzureCloud
