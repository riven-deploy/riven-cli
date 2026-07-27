# Riven CLI

Official Command Line Interface for **Riven Deploy**.

Deploy, manage, and monitor your services directly from the terminal.

## Installation

### Using npm

```bash
npm i -g @riven-deploy/cli
```

Verify the installation:

```bash
riven --version
```

---

## Authentication

Before using the CLI, authenticate with your Personal Access Token (PAT).

```bash
riven login
```

You will be prompted to enter your Riven Personal Access Token.

To verify the authenticated account:

```bash
riven whoami
```

To remove your saved credentials:

```bash
riven logout
```

---

# Commands

## Show Help

```bash
riven --help
```

Displays all available commands.

---

## Login

```bash
riven login
```

Authenticate using a Riven Personal Access Token.

---

## Current User

```bash
riven whoami
```

Displays information about the currently authenticated user.

---

## Logout

```bash
riven logout
```

Removes the stored authentication token.

---

## Configuration

```bash
riven config
```

Manage local CLI configuration.

---

## List Services

```bash
riven list
```

Lists all services available in your Riven account.

Example output:

```text
Name               Status      URL
-----------------  ----------  -----------------------------
portfolio          Running     https://portfolio.example.com
backend-api        Stopped     https://api.example.com
```

---

## Start a Service

```bash
riven start <serviceId>
```

Example:

```bash
riven start svc_123456
```

---

## Stop a Service

```bash
riven stop <serviceId>
```

Example:

```bash
riven stop svc_123456
```

---

## Restart a Service

```bash
riven restart <serviceId>
```

Example:

```bash
riven restart svc_123456
```

---

## Delete a Service

```bash
riven delete <serviceId>
```

Example:

```bash
riven delete svc_123456
```

> **Warning:** This action is irreversible.

---

## Trigger a Deployment

```bash
riven deploy <serviceId>
```

Example:

```bash
riven deploy svc_123456
```

Triggers a new deployment for the specified service.

---

# Updating

Update the CLI to the latest version:

```bash
npm update -g riven-cli
```

---

# Uninstall

```bash
npm uninstall -g riven-cli
```

---

# Requirements

* Node.js 18+
* npm 9+

---

# Support

If you encounter any issues, please open an issue on the GitHub repository or contact the Riven team.

---

# License

MIT
