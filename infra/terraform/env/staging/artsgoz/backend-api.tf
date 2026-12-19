locals {
  backend_triggers = {
    for name in var.backend_api == null ? [] : ["artsgoz-backend"] : name => {
      filename              = "cloudbuild.yaml"
      repository            = var.backend_api.repository_name
      service_account_email = module.backend_api[0].deployer_service_account_email
    }
  }
}

module "backend_api" {
  count  = var.backend_api == null ? 0 : 1
  source = "../../../modules/backend-api"

  project_id           = local.project_id
  region               = var.region
  upload_bucket_name   = module.storage.bucket_names["public"]
  database             = var.backend_api.database
  cors_allowed_origins = var.backend_api.cors_allowed_origins
  max_instances        = var.backend_api.max_instances
  domain               = var.backend_api.domain
  db_password_secret   = var.backend_api.db_password_secret

  depends_on = [module.project_services]
}

output "backend_api_url" {
  value = try(module.backend_api[0].service_url, null)
}

output "backend_api_dns_records" {
  value = try(module.backend_api[0].dns_records, null)
}
