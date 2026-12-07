export interface EmailSettingsRequest {
  enable_email_assistant?: boolean,
  active_mailing_command?: boolean,
  copy_admin?: boolean,
  email_address?: string,
  forward_email?: boolean,
  forward_to_email_address?: string,
  ai_email_signature?: string,
  notify_workspace_events?: boolean
}


export interface EmailSettingsResponse {
  success: boolean
  message: string
  settings: EmailSettings
}

export interface EmailSettings {
  is_active: boolean
  copy_admin: boolean
  forward_email: boolean
  forward_to_email_address: string
  signature: string
  active_mailing_command: boolean
  notify_workspace_events: boolean
  email_address: string
}
