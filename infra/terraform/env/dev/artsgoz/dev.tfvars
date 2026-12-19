region = "asia-southeast1"

hosting_custom_domains = {
  artsgoz-frontend   = "dev.web.artsgoz.com"
  artsgoz-backoffice = "dev.backoffice.artsgoz.com"
}

frontend_maintenance_mode   = false
backoffice_maintenance_mode = false

# Enable after this repository is linked through Cloud Build v2 in this project.
cloud_build_repository = {
  location        = "asia-southeast1"
  connection_name = "artsgoz"
  repository_name = "artsgoz-artsgoz-monorepo"
}

api_base_url = "https://tmp.dev.api.artsgoz.com/api"

backend_api = {
  database = {
    host_secret     = "artsgoz-backend-db-host"
    user_secret     = "artsgoz-backend-db-user"
    password_secret = "artsgoz-backend-db-password"
    port            = "5432"
    name            = "artsgoz_artsgoz_web_develop"
    ssl_mode        = "require"
    max_open_conns  = 10
  }
  cors_allowed_origins = [
    "https://dev.web.artsgoz.com",
    "https://dev.backoffice.artsgoz.com",
    "https://dev.aksornsara.artsgoz.com",
    "http://localhost:4200",
    "http://localhost:4300",
  ]
  max_instances   = 2
  repository_name = "artsgoz-artsgoz-backend"
  domain          = "dev.api.artsgoz.com"
}
