import { join } from 'node:path'
import type { AcpLaunchSpec } from '../acp/launch/acp-launch-contract'
import { TRAE_ACP_DIALECT } from '../acp/acp-dialects/trae-dialect'
import { directoryAccountBinding } from '../acp/launch/acp-account-binding'
import { deliverTraeInstructions } from '../acp/launch/acp-instructions'
import type { AcpListingSession } from '../acp/discovery/acp-model-discovery-policy'
import { agentSessionSetupFor } from '../../shared/agent-session/lifecycle/launch/agent-session-setup-commands'
import {
  resumeInvocationFromOptions,
  type StructuredAgentSessionHistory
} from '../native-chat/conversation-adoption/structured-agent-cli-conversations'

// TRAE CLI keeps sessions under `$TRAECLI_HOME/sessions` (default `~/.trae/cli/sessions`);
// Session History does not scan `trae` rows yet, while `resumeAgents` still guards terminal resumes.
const TRAE_SESSION_HISTORY: StructuredAgentSessionHistory = {
  rowAgents: [],
  resumeAgents: ['trae'],
  rowSessionId: (link) => link.handle.nativeId,
  parseResumeArgs: (args) => {
    if (args[0] === 'resume' || args[0] === 'fork') {
      const target = args[1]
      return { target: target && !target.startsWith('-') ? target : null }
    }
    return resumeInvocationFromOptions(args, {
      targetless: ['--last'],
      markers: ['--resume', '--session-id']
    })
  }
}

async function discardTraeListingSession({
  sessionId,
  runAgent
}: AcpListingSession): Promise<void> {
  try {
    await runAgent(['delete', '--force', sessionId])
  } catch (error) {
    // A model-listing session that never ran a prompt writes no rollout to delete.
    if (!String(error).includes('no rollout found')) {
      throw error
    }
  }
}

export const TRAE_LAUNCH_SPEC: AcpLaunchSpec = {
  agent: 'trae',
  command: 'traecli',
  args: () => ['acp', 'serve'],
  env: {},
  dialect: TRAE_ACP_DIALECT,
  loginCommand: agentSessionSetupFor('trae')?.loginCommand ?? [],
  account: directoryAccountBinding('TRAECLI_HOME', (homePath) => join(homePath, '.trae', 'cli')),
  installDirectories: ({ homePath }) => [join(homePath, '.local', 'bin')],
  permissionModeConfig: {
    values: { ask: 'default', auto: 'auto', 'full-access': 'bypass_permissions' },
    reopenReportsEnforcedMode: true,
    checkAutoOffered: true
  },
  // session/new returns the account's models in configOptions; dispose the listing session
  // afterwards so it does not accumulate in the user's TRAE history.
  modelDiscovery: {
    kind: 'session',
    listingNamesConfiguredModel: true,
    inPrivateFolder: true,
    listsOnDemand: true,
    discardSession: discardTraeListingSession
  },
  instructions: deliverTraeInstructions,
  compaction: true,
  compactionInstructions: true,
  transcriptImport: null,
  sessionHistory: TRAE_SESSION_HISTORY,
  resumePreference: 'resume',
  // TRAE CLI has no ACP session delete; keep naming tasks out of the user's history.
  keepsEverySession: true
}
