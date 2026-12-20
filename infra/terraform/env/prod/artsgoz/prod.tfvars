region = "asia-southeast1"

hosting_custom_domains = {
  artsgoz-frontend   = "www.artsgoz.com"
  artsgoz-backoffice = "backoffice.artsgoz.com"
}

frontend_maintenance_mode   = true
backoffice_maintenance_mode = true

# Enable after this repository is linked through Cloud Build v2 in this project.
cloud_build_repository = {
  location        = "asia-southeast1"
  connection_name = "artsgoz"
  repository_name = "artsgoz-artsgoz-monorepo"
}

api_base_url = "https://api.artsgoz.com/api"

# backend_api = {
#   database = {
#     host_secret     = "artsgoz-backend-db-host"
#     user_secret     = "artsgoz-backend-db-user"
#     password_secret = "artsgoz-backend-db-password"
#     port            = "5432"
#     name            = "artsgoz_prod"
#     ssl_mode        = "require"
#     max_open_conns  = 10
#   }
#   cors_allowed_origins = [
#     "https://www.artsgoz.com",
#     "https://backoffice.artsgoz.com",
#     "https://aksornsara.artsgoz.com",
#   ]
#   max_instances   = 4
#   repository_name = "artsgoz-artsgoz-backend"
#   domain          = "api.artsgoz.com"
# }
