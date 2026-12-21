import { fetchWithTimeout, withRetry } from './common.mjs';

const BUFFER_GRAPHQL_URL = 'https://api.buffer.com';

const SERVICE_MAP = {
  linkedin: 'linkedin',
  twitter: 'x',
  x: 'x',
  facebook: 'facebook',
  threads: 'threads',
  bluesky: 'bluesky',
  mastodon: 'mastodon',
};

const SUPPORTED_SERVICES = new Set(['linkedin', 'x', 'facebook', 'threads', 'bluesky', 'mastodon']);

function getConfiguredAccounts() {
  const explicitName = process.env.BUFFER_ACCOUNT_NAME?.trim();
  if (explicitName) {
    if (!process.env.BUFFER_ACCESS_TOKEN) return [];
    return [
      {
        name: explicitName,
        label: explicitName === 'DEFAULT'
          ? 'DEFAULT (BUFFER_ACCESS_TOKEN)'
          : `${explicitName} (BUFFER_ACCESS_TOKEN_${explicitName})`,
        token: process.env.BUFFER_ACCESS_TOKEN,
        allowedIdsEnv: process.env.BUFFER_PROFILE_IDS,
      },
    ];
  }

  const accounts = [];
  if (process.env.BUFFER_ACCESS_TOKEN) {
    accounts.push({
      name: 'DEFAULT',
      label: 'DEFAULT (BUFFER_ACCESS_TOKEN)',
      token: process.env.BUFFER_ACCESS_TOKEN,
      allowedIdsEnv: process.env.BUFFER_PROFILE_IDS,
    });
  }

  const seenTokens = new Set(accounts.map((a) => a.token));
  for (const [envKey, envVal] of Object.entries(process.env)) {
    if (!envKey.startsWith('BUFFER_ACCESS_TOKEN_') || !envVal || seenTokens.has(envVal)) continue;
    seenTokens.add(envVal);
    const suffix = envKey.slice('BUFFER_ACCESS_TOKEN_'.length);
    accounts.push({
      name: suffix,
      label: `${suffix} (${envKey})`,
      token: envVal,
      allowedIdsEnv: process.env[`BUFFER_PROFILE_IDS_${suffix}`],
    });
  }
  return accounts;
}

export function isBufferConfigured() {
  return getConfiguredAccounts().length > 0;
}

async function bufferGraphQL(query, variables = {}, label = 'Buffer GraphQL', token = process.env.BUFFER_ACCESS_TOKEN) {
  if (!token) throw new Error('Missing Buffer access token');

  return withRetry(
    async () => {
      const res = await fetchWithTimeout(BUFFER_GRAPHQL_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ query, variables }),
      });

      const text = await res.text();
      if (!res.ok) {
        const err = new Error(`${label} HTTP ${res.status}: ${text.slice(0, 300)}`);
        err.status = res.status;
        throw err;
      }

      const json = JSON.parse(text);
      if (Array.isArray(json.errors) && json.errors.length > 0) {
        throw new Error(`${label} error: ${json.errors[0].message}`);
      }
      return json.data;
    },
    { maxAttempts: 3, baseDelayMs: 2000, label },
  );
}

export async function fetchBufferProfiles() {
  const accounts = getConfiguredAccounts();
  if (accounts.length === 0) {
    const acct = process.env.BUFFER_ACCOUNT_NAME?.trim();
    const secretName = !acct || acct === 'DEFAULT' ? 'BUFFER_ACCESS_TOKEN' : `BUFFER_ACCESS_TOKEN_${acct}`;
    throw new Error(`Missing ${secretName}`);
  }

  const allProfiles = [];

  for (const account of accounts) {
    const orgData = await bufferGraphQL(
      'query GetOrganizations { account { organizations { id } } }',
      {},
      `Buffer organizations (${account.label})`,
      account.token,
    );

    const orgIds = (orgData?.account?.organizations || []).map((o) => o.id).filter(Boolean);
    if (orgIds.length === 0) {
      throw new Error(`No Buffer organizations found for ${account.label}`);
    }

    const allowedIds = account.allowedIdsEnv
      ? new Set(account.allowedIdsEnv.split(',').map((s) => s.trim()).filter(Boolean))
      : null;

    const accountChannels = [];
    for (const organizationId of orgIds) {
      const data = await bufferGraphQL(
        `query GetChannels($organizationId: OrganizationId!) {
          channels(input: { organizationId: $organizationId }) {
            id
            name
            displayName
            service
          }
        }`,
        { organizationId },
        `Buffer channels (${account.label})`,
        account.token,
      );

      for (const ch of data?.channels || []) {
        const service = SERVICE_MAP[ch.service?.toLowerCase()] || ch.service?.toLowerCase();
        if (!SUPPORTED_SERVICES.has(service)) continue;
        if (allowedIds && !allowedIds.has(ch.id)) continue;
        const profile = {
          id: ch.id,
          service,
          name: ch.displayName || ch.name || ch.id,
          token: account.token,
          accountLabel: account.label,
        };
        allProfiles.push(profile);
        accountChannels.push(`${service}:${profile.name}`);
      }
    }

    console.log(`${account.label} -> ${accountChannels.length} channel(s): ${accountChannels.join(', ') || 'none'}`);
  }

  return allProfiles;
}

function buildLinkAttachment(post) {
  if (!post?.linkUrl) return undefined;
  const attachment = { url: post.linkUrl };
  if (post.title) attachment.title = post.title;
  return attachment;
}

/**
 * Publishes a general social post to a single Buffer channel.
 * Defaults to direct publishing (mode: shareNow). Uses customScheduled when publishMode === 'scheduled'.
 */
export async function publishToBufferProfile(
  channelId,
  post,
  caption,
  service,
  token = process.env.BUFFER_ACCESS_TOKEN,
) {
  const isScheduled = post.publishMode === 'scheduled' && Boolean(post.scheduledAt);
  const input = {
    text: caption,
    channelId,
    schedulingType: 'automatic',
    mode: isScheduled ? 'customScheduled' : 'shareNow',
    ...(isScheduled ? { dueAt: post.scheduledAt } : {}),
  };

  const mediaUrls = (post.media || []).filter((u) => typeof u === 'string' && /^https?:\/\//i.test(u));
  if (mediaUrls.length > 0) {
    input.assets = {
      images: mediaUrls.map((url) => ({ url })),
    };
  }

  const linkAttachment = buildLinkAttachment(post);
  if (service === 'facebook') {
    input.metadata = {
      facebook: {
        type: 'post',
        ...(linkAttachment ? { linkAttachment } : {}),
      },
    };
  } else if (service === 'linkedin' && linkAttachment) {
    input.metadata = {
      linkedin: { linkAttachment },
    };
  }

  const data = await bufferGraphQL(
    `mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess {
          post {
            id
          }
        }
        ... on MutationError {
          message
        }
      }
    }`,
    { input },
    `Buffer publish (${channelId})`,
    token,
  );

  const result = data?.createPost;
  if (result?.message) {
    throw new Error(`Buffer publish error: ${result.message}`);
  }
  return {
    postId: result?.post?.id || 'published',
    mode: input.mode,
  };
}
