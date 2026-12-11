{
  description = "Uptime Kuma as a homelab-ngx stack";

  outputs = _: {
    nixosModules.default = ./stack.nix;
  };
}
