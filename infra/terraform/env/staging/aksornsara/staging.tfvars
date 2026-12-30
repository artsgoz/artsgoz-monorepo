region = "asia-southeast1"
hosting_custom_domains = {
  aksornsara-frontend = "staging.aksornsara.artsgoz.com"
}
api_custom_domain         = "staging.api.aksornsara.artsgoz.com"
frontend_maintenance_mode = false
firebase_project_id       = "artsgoz-artsgoz-web-staging"
# TODO: set from infra/terraform/env/staging/artsgoz output `firebase_web_app_id`
firebase_web_app_id = "1:172052045521:web:34a8e2b0aa4c7d2ed42ff0"

# Enable after this repository is linked through Cloud Build v2 in this project.
cloud_build_repository = {
  location        = "asia-southeast1"
  connection_name = "artsgoz"
  repository_name = "artsgoz-artsgoz-monorepo"
}

api_base_url = "https://staging.api.artsgoz.com/api"
