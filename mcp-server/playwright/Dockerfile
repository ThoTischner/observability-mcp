# Pinned Playwright image already contains Chromium + system deps.
# Stays bit-for-bit reproducible across local + CI runs.
# Digest-pinned for OpenSSF Scorecard PinnedDependenciesID.
FROM mcr.microsoft.com/playwright:v1.66.0-jammy@sha256:41b22a30d6840075a1293dca2774c05b79d3fa3449459b3797c655e1c72f8904

WORKDIR /work

# Install just the test runner — Chromium is already in the base image.
# Scorecard PinnedDependenciesID flags `npm install`; the directory
# doesn't ship a lockfile. @playwright/test is pinned to the exact
# version of the base image tag (the launch check below enforces it);
# the base image is digest-pinned above; the test surface is read-only.
COPY package.json package.json
RUN npm install --no-audit --no-fund --silent

# Fail the image build if @playwright/test and the base image disagree:
# a mismatched runner looks for a browser build the image doesn't ship,
# and every UI smoke test then dies in browserType.launch. Launching once
# here turns that into one clear build error.
RUN node -e "require('@playwright/test').chromium.launch().then(b => b.close()).catch(e => { console.error('Playwright runner/image version mismatch: @playwright/test ' + require('@playwright/test/package.json').version + ' cannot launch the browser in this base image. Bump package.json and the FROM tag together.\\n' + e.message.split('\\n')[0]); process.exit(1); })"

COPY playwright.config.mjs ./playwright.config.mjs
COPY smoke.spec.mjs        ./smoke.spec.mjs
COPY tables-filters-density.spec.mjs ./tables-filters-density.spec.mjs
COPY topology.spec.mjs ./topology.spec.mjs
COPY rail.spec.mjs ./rail.spec.mjs
COPY inspect.spec.mjs ./inspect.spec.mjs
COPY governance.spec.mjs ./governance.spec.mjs
COPY entitlement-locks.spec.mjs ./entitlement-locks.spec.mjs

# Run as the image's unprivileged user (Chromium sandboxing expects it too).
RUN chown -R pwuser:pwuser /work
USER pwuser

# When run with --network=host (Linux) OMCP_UI_BASE defaults to localhost.
# In a compose network pass OMCP_UI_BASE=http://mcp-server:3000 explicitly.
ENV CI=1
CMD ["npx", "playwright", "test", "--config=playwright.config.mjs"]
