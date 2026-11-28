variable "aws_region" {
  description = "AWS region to deploy OmniStock (us-east-1 for AWS Academy Learner Lab)"
  type        = string
  default     = "us-east-1"
}

variable "instance_type" {
  description = "EC2 instance type (t3.medium recommended for 6 microservices)"
  type        = string
  default     = "t3.medium"
}

variable "key_name" {
  description = "Optional EC2 SSH key pair name"
  type        = string
  default     = ""
}

variable "repo_url" {
  description = "GitHub repository URL to clone on EC2"
  type        = string
  default     = "https://github.com/sairahul5/rental.git"
}

variable "jwt_secret" {
  description = "32+ character JWT HMAC secret"
  type        = string
  sensitive   = true
}

variable "google_client_id" {
  description = "Google OAuth 2.0 Web Client ID"
  type        = string
  default     = ""
}
