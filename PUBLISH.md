# Publishing Guide

## Prerequisites

- Node.js 18+
- npm account (https://www.npmjs.com/signup)

## Local Testing

### Option 1: Link globally

```bash
# Build the project
npm run build

# Link the package globally
npm link

# Now you can run from anywhere
content-mcp

# Or test with npx
npx content-mcp
```

### Option 2: Test with npm link in project

```bash
# In your test project
npm link content-mcp

# Then use in your code
```

### Option 3: Test Claude Desktop integration

```bash
# Build first
npm run build

# The MCP server should work with Claude Desktop
# Add to claude_desktop_config.json:
# "command": "node"
# "args": ["/path/to/content-mcp/dist/server.js"]
```

### Test HTTP mode

```bash
npm run build
node dist/server.js --http

# Test health endpoint
curl http://localhost:8080/health
```

## Publishing to npm

### Step 1: Login to npm

```bash
npm login
# Enter username, password, email
```

### Step 2: Update package.json

Update version in package.json:
```bash
# Bump version
npm version patch  # or minor or major
```

Or manually edit version field.

### Step 3: Publish

```bash
npm publish
```

### Step 4: Verify

```bash
# Check your package
npm view content-mcp

# Should show package details
```

## After Publishing

### Install and use

```bash
# Install globally
npm install -g content-mcp

# Or use without installing
npx content-mcp
```

### Update published package

```bash
# Make changes, bump version
npm version patch

# Publish again
npm publish
```

## Troubleshooting

### npm login failed
```bash
# Check current user
npm whoami

# If not logged in
npm login
```

### 403 Forbidden - Two-factor authentication required

npm now requires 2FA for publishing. You have two options:

**Option 1: Enable 2FA on npm**
1. Go to https://www.npmjs.com/settings/[your-username]/security
2. Enable Two-Factor Authentication
3. Publish with OTP:
```bash
npm publish --otp=123456
```

**Option 2: Create Granular Access Token (Recommended)**
1. Go to https://www.npmjs.com/settings/[your-username]/tokens
2. Click "Generate New Token"
3. Select "Granular Access Token"
4. Configure:
   - Name: "Content MCP Publish"
   - Scopes: Select "publish" for your package or all packages
   - **Enable "Bypass 2FA when publishing"** ✅
5. Copy the token
6. Set it in npm:
```bash
# Use the token from step 4
npm config set //registry.npmjs.org/:_authToken=YOUR_TOKEN_HERE
```
7. Now publish without 2FA:
```bash
npm publish
```

### Permission errors
```bash
# Check if you have 2FA enabled
# If yes, you'll need OTP on publish
npm publish --otp=your-code
```

### Publishing failed - name already exists
```bash
# Check if name is taken
npm view content-mcp

# If taken, rename in package.json
# Then try again
```

## CI/CD (Optional)

### GitHub Actions for auto-publish

```yaml
# .github/workflows/publish.yml
name: Publish

on:
  release:
    types: [published]

jobs:
  publish:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run build
      - run: npm publish
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

Generate NPM token at: https://www.npmjs.com/settings/[your-username]/tokens
