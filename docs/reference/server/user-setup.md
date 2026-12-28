---
title: SSH key authentication Setup
nav_order: 2
---

# SSH key authentication Setup

```bash
# 1. Create the user account
sudo adduser user --disabled-password --gecos ""

# 2. Create the SSH directory structure
sudo mkdir -p /home/user/.ssh

# 3. Generate the ED25519 key pair directly inside the user's directory (no passphrase)
sudo ssh-keygen -t ed25519 -f /home/user/.ssh/id_ed25519 -N ""

# 4. Authorize the newly generated public key
sudo cp /home/user/.ssh/id_ed25519.pub /home/user/.ssh/authorized_keys

# 5. Fix ownership so the 'user' user owns the files
sudo chown -R user:user /home/user/.ssh

# 6. Set correct tight permissions (SSH will reject the key if these are wrong)
sudo chmod 700 /home/user/.ssh
sudo chmod 600 /home/user/.ssh/authorized_keys
sudo chmod 600 /home/user/.ssh/id_ed25519
```
