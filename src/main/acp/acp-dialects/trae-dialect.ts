import type { AcpDialect } from './acp-dialect'

export const TRAE_ACP_DIALECT: AcpDialect = {
  // Trae exposes AskUserQuestion only when the client advertises form elicitation.
  clientCapabilities: { elicitation: { form: {} } }
}
