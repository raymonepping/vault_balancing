# autounseal (each seal Vault): the only thing a cluster node's seal token may do.
path "transit/encrypt/autounseal" {
  capabilities = ["update"]
}

path "transit/decrypt/autounseal" {
  capabilities = ["update"]
}

# The seal renews its own token (the role sets token_no_default_policy, so
# these are not inherited). Without them the token is never renewed and dies
# at its 720h period, silently; the node then cannot start (found 2026-12-11).
# The seal reads this at start: restart each node after a change here.
path "auth/token/lookup-self" {
  capabilities = ["read"]
}

path "auth/token/renew-self" {
  capabilities = ["update"]
}
