data "google_firebase_web_app_config" "artsgoz" {
  provider = google-beta
  count    = var.firebase_web_app_id == null ? 0 : 1

  project    = "artsgoz-artsgoz-web-develop"
  web_app_id = var.firebase_web_app_id
}

locals {
  firebase_substitutions = var.firebase_web_app_id == null ? {} : {
    _FIREBASE_API_KEY     = data.google_firebase_web_app_config.artsgoz[0].api_key
    _FIREBASE_AUTH_DOMAIN = data.google_firebase_web_app_config.artsgoz[0].auth_domain
    _FIREBASE_PROJECT_ID  = "artsgoz-artsgoz-web-develop"
    _FIREBASE_APP_ID      = var.firebase_web_app_id
  }
}
