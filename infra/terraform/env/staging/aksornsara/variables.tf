variable "region" {
  description = "GCP region for regional resources."
  type        = string
  default     = "asia-southeast1"
}

variable "api_custom_domain" {
  description = "Optional externally hosted API hostname used by frontend builds, without scheme or path."
  type        = string
  default     = null
  nullable    = true

  validation {
    condition     = var.api_custom_domain == null || can(regex("^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,63}$", var.api_custom_domain))
    error_message = "api_custom_domain must be null or a lowercase DNS hostname."
  }
}

variable "hosting_custom_domains" {
  description = "Firebase Hosting custom domains keyed by Aksornsara deploy target."
  type        = map(string)
  default     = {}

  validation {
    condition = alltrue([
      for target, domain in var.hosting_custom_domains :
      contains(["aksornsara-frontend"], target) &&
      can(regex("^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,63}$", domain))
    ])
    error_message = "hosting_custom_domains must use known Aksornsara targets and lowercase DNS hostnames."
  }
}

variable "frontend_maintenance_mode" {
  description = "Whether the Aksornsara frontend is built in maintenance mode."
  type        = bool
  default     = false
}

variable "cloud_build_repository" {
  description = "Existing Cloud Build v2 repository connection. Null disables application triggers."
  type = object({
    location        = string
    connection_name = string
    repository_name = string
  })
  default  = null
  nullable = true
}

variable "api_base_url" {
  description = "Backend URL including /api, supplied to frontend builds as VITE_API_BASE_URL."
  type        = string
  default     = ""
}

variable "firebase_project_id" {
  description = "Firebase project ID providing Auth for Aksornsara (currently the matching artsgoz project; switch to Aksornsara's own project later)."
  type        = string

  validation {
    condition     = trimspace(var.firebase_project_id) != ""
    error_message = "firebase_project_id must not be empty."
  }
}

variable "firebase_web_app_id" {
  description = "Firebase web app ID in firebase_project_id (from the matching artsgoz project's firebase_web_app_id output while Auth is shared)."
  type        = string

  validation {
    condition     = trimspace(var.firebase_web_app_id) != ""
    error_message = "firebase_web_app_id must not be empty."
  }
}
