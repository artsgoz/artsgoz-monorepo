data "google_firebase_web_app_config" "auth" {
  provider = google-beta

  project    = var.firebase_project_id
  web_app_id = var.firebase_web_app_id
}

locals {
  firebase_substitutions = {
    _FIREBASE_API_KEY     = data.google_firebase_web_app_config.auth.api_key
    _FIREBASE_AUTH_DOMAIN = data.google_firebase_web_app_config.auth.auth_domain
    _FIREBASE_PROJECT_ID  = var.firebase_project_id
    _FIREBASE_APP_ID      = var.firebase_web_app_id
  }
}
