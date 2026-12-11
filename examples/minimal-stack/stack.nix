{ ... }:
{
  services.uptime-kuma = {
    enable = true;
    # Caddy reaches it on the stack's address.
    settings = { HOST = "0.0.0.0"; PORT = "3001"; };
  };
}
