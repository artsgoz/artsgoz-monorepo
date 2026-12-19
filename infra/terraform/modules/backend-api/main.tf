terraform {
  required_providers {
    google = {
      source = "hashicorp/google"
    }
  }
}

variable "project_id" {
  type = string
}

variable "region" {
  type = string
}

variable "upload_bucket_name" {
  type = string
}

variable "database" {
  type = object({
    host           = string
    port           = string
    user           = string
    name           = string
    max_open_conns = number
  })
}

variable "cors_allowed_origins" {
  type = list(string)
}

variable "max_instances" {
  type = number
}

variable "domain" {
  type = string
}

locals {
  name = "artsgoz-backend"
}

resource "google_service_account" "runtime" {
  project    = var.project_id
  account_id = "${local.name}-run"
}

resource "google_service_account" "deployer" {
  project    = var.project_id
  account_id = "${local.name}-deploy"
}

resource "google_project_iam_member" "runtime_firebase_auth" {
  project = var.project_id
  role    = "roles/firebaseauth.admin"
  member  = google_service_account.runtime.member
}

resource "google_storage_bucket_iam_member" "runtime_uploads" {
  bucket = var.upload_bucket_name
  role   = "roles/storage.objectCreator"
  member = google_service_account.runtime.member
}

resource "google_project_iam_member" "deployer_logs" {
  project = var.project_id
  role    = "roles/logging.logWriter"
  member  = google_service_account.deployer.member
}

resource "google_service_account_iam_member" "deployer_acts_as_runtime" {
  service_account_id = google_service_account.runtime.name
  role               = "roles/iam.serviceAccountUser"
  member             = google_service_account.deployer.member
}

resource "google_artifact_registry_repository" "images" {
  project       = var.project_id
  location      = var.region
  repository_id = "artsgoz"
  format        = "DOCKER"

  cleanup_policies {
    id     = "keep-recent"
    action = "KEEP"
    most_recent_versions {
      keep_count = 10
    }
  }

  cleanup_policies {
    id     = "delete-old"
    action = "DELETE"
    condition {
      tag_state  = "ANY"
      older_than = "604800s"
    }
  }
}

resource "google_artifact_registry_repository_iam_member" "deployer" {
  project    = var.project_id
  location   = google_artifact_registry_repository.images.location
  repository = google_artifact_registry_repository.images.name
  role       = "roles/artifactregistry.writer"
  member     = google_service_account.deployer.member
}

resource "google_secret_manager_secret" "db_password" {
  project   = var.project_id
  secret_id = "${local.name}-db-password"

  replication {
    auto {}
  }
}

resource "google_secret_manager_secret_version" "db_password_placeholder" {
  secret      = google_secret_manager_secret.db_password.id
  secret_data = "replace-me"

  lifecycle {
    ignore_changes = [secret_data, enabled]
  }
}

resource "google_secret_manager_secret_iam_member" "runtime_db_password" {
  project   = var.project_id
  secret_id = google_secret_manager_secret.db_password.secret_id
  role      = "roles/secretmanager.secretAccessor"
  member    = google_service_account.runtime.member
}

resource "google_cloud_run_v2_service" "this" {
  project              = var.project_id
  name                 = local.name
  location             = var.region
  invoker_iam_disabled = true

  template {
    service_account = google_service_account.runtime.email

    scaling {
      max_instance_count = var.max_instances
    }

    containers {
      image = "us-docker.pkg.dev/cloudrun/container/hello"

      dynamic "env" {
        for_each = {
          GIN_MODE             = "release"
          DB_HOST              = var.database.host
          DB_PORT              = var.database.port
          DB_USER              = var.database.user
          DB_NAME              = var.database.name
          DB_MAX_OPEN_CONNS    = tostring(var.database.max_open_conns)
          FIREBASE_PROJECT_ID  = var.project_id
          CORS_ALLOWED_ORIGINS = join(",", var.cors_allowed_origins)
          STORAGE_BUCKET       = var.upload_bucket_name
        }
        content {
          name  = env.key
          value = env.value
        }
      }

      env {
        name = "DB_PASSWORD"
        value_source {
          secret_key_ref {
            secret  = google_secret_manager_secret.db_password.secret_id
            version = "latest"
          }
        }
      }

      liveness_probe {
        http_get {
          path = "/health"
        }
      }
    }
  }

  lifecycle {
    ignore_changes = [template[0].containers[0].image, client, client_version]
  }

  depends_on = [
    google_secret_manager_secret_iam_member.runtime_db_password,
    google_secret_manager_secret_version.db_password_placeholder,
  ]
}

resource "google_cloud_run_v2_service_iam_member" "deployer" {
  project  = var.project_id
  location = google_cloud_run_v2_service.this.location
  name     = google_cloud_run_v2_service.this.name
  role     = "roles/run.developer"
  member   = google_service_account.deployer.member
}

resource "google_cloud_run_domain_mapping" "this" {
  project  = var.project_id
  location = var.region
  name     = var.domain

  metadata {
    namespace = var.project_id
  }

  spec {
    route_name = google_cloud_run_v2_service.this.name
  }
}

output "service_url" {
  value = google_cloud_run_v2_service.this.uri
}

output "deployer_service_account_email" {
  value = google_service_account.deployer.email
}

output "dns_records" {
  value = google_cloud_run_domain_mapping.this.status[0].resource_records
}
