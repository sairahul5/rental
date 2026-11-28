output "instance_public_ip" {
  description = "Public IPv4 address of the OmniStock EC2 instance"
  value       = aws_instance.omnistock_server.public_ip
}

output "frontend_url" {
  description = "Accessible React Frontend URL"
  value       = "http://${aws_instance.omnistock_server.public_ip}:3000"
}

output "api_gateway_url" {
  description = "Accessible API Gateway URL"
  value       = "http://${aws_instance.omnistock_server.public_ip}:8080"
}

output "eureka_dashboard_url" {
  description = "Accessible Eureka Service Discovery Dashboard URL"
  value       = "http://${aws_instance.omnistock_server.public_ip}:8761"
}
