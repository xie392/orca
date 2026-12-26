import { describe, expect, it } from 'vitest'
import { TRAE_LAUNCH_SPEC } from './trae-acp-launch-spec'
import { agentSessionSetupFor } from '../../shared/agent-session/lifecycle/launch/agent-session-setup-commands'
import { agentChatPermissionModes } from '../../shared/agent-launch/permissions/agent-chat-permission-support'
import { acpSessionOpenFields } from '../acp/launch/acp-session-meta'
import { acpInstructionsLaunchFields } from '../acp/launch/acp-visuals-instructions'

describe('TRAE_LAUNCH_SPEC', () => {
  it('launches the TRAE CLI ACP server', () => {
    expect(TRAE_LAUNCH_SPEC.args({ fullAccess: false, pluginDirs: [] })).toEqual(['acp', 'serve'])
    expect(TRAE_LAUNCH_SPEC.account.pin).toEqual({ accountHomeVariable: 'TRAECLI_HOME' })
    expect(TRAE_LAUNCH_SPEC.dialect.clientCapabilities).toEqual({
      elicitation: { form: {} }
    })
    expect(agentSessionSetupFor('trae')?.loginCommand).toEqual(['traecli'])
  })

  it('maps TRAE session modes and advertises Trae chat permissions', () => {
    expect(TRAE_LAUNCH_SPEC.permissionModeConfig?.values).toEqual({
      ask: 'default',
      auto: 'auto',
      'full-access': 'bypass_permissions'
    })
    expect(agentChatPermissionModes('trae')?.modes).toEqual(['ask', 'auto', 'full-access'])
  })

  it('delivers standing instructions as the top-level systemPrompt', async () => {
    const launch = await TRAE_LAUNCH_SPEC.instructions?.launch({
      text: 'Use the workspace conventions.',
      env: {},
      cwd: '/workspace',
      version: null,
      file: async () => '/tmp/instructions.md',
      folder: async () => '/tmp/instructions',
      emptyFolder: async () => '/tmp/empty'
    })
    expect(launch).toEqual({
      systemPrompt: {
        mode: 'append',
        content: [{ type: 'text', text: 'Use the workspace conventions.' }]
      }
    })
    const fields = acpInstructionsLaunchFields(launch!)
    expect(
      acpSessionOpenFields({ spec: TRAE_LAUNCH_SPEC, ...fields }, undefined, false, false)
    ).toEqual({
      systemPrompt: launch!.systemPrompt
    })
  })

  it('discards the session created for model discovery', async () => {
    const discovery = TRAE_LAUNCH_SPEC.modelDiscovery
    if (discovery.kind !== 'session') {
      throw new Error('expected session model discovery')
    }
    const calls: (readonly string[])[] = []
    await discovery.discardSession?.({
      sessionId: 'session-1',
      cwd: '/workspace',
      accountHomePath: '/home/user/.trae/cli',
      runAgent: async (args) => {
        calls.push(args)
        return ''
      }
    })
    expect(calls).toEqual([['delete', '--force', 'session-1']])
  })
})
