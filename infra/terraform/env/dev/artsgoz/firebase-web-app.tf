resource "google_firebase_web_app" "default" {
  provider        = google-beta
  project         = local.project_id
  display_name    = "Artsgoz Develop"
  deletion_policy = "ABANDON"

  depends_on = [google_firebase_project.default]
}

data "google_firebase_web_app_config" "default" {
  provider   = google-beta
  project    = local.project_id
  web_app_id = google_firebase_web_app.default.app_id
}

resource "google_project_iam_member" "aksornsara_firebase_viewer" {
  for_each = toset(["roles/firebase.viewer", "roles/serviceusage.apiKeysViewer"])

  project = local.project_id
  role    = each.value
  member  = "serviceAccount:terraform-deployer@artsgoz-aksornsara-web-develop.iam.gserviceaccount.com"
}

locals {
  firebase_substitutions = {
    _FIREBASE_API_KEY     = data.google_firebase_web_app_config.default.api_key
    _FIREBASE_AUTH_DOMAIN = data.google_firebase_web_app_config.default.auth_domain
    _FIREBASE_PROJECT_ID  = local.project_id
    _FIREBASE_APP_ID      = google_firebase_web_app.default.app_id
  }
}

output "firebase_web_app_id" {
  value = google_firebase_web_app.default.app_id
}

import {
  to = google_firebase_web_app.default
  id = "projects/artsgoz-artsgoz-web-develop/webApps/1:78095182747:web:36aa85a087341efc194f3e"
}

moved {
  from = google_project_iam_member.aksornsara_firebase_viewer
  to   = google_project_iam_member.aksornsara_firebase_viewer["roles/firebase.viewer"]
}
