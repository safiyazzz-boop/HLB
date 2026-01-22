# Fix EMFILE: too many open files

## Problème
Le serveur de développement (tsx watch) crash avec l'erreur:
```
Error: EMFILE: too many open files, watch '/home/ubuntu/high-level-business/server/_core/index.ts'
```

## Cause
Les limites système pour les file descriptors et inotify watchers sont trop basses:
- `ulimit -n` = 1024 (trop bas)
- `fs.inotify.max_user_instances` = 128 (trop bas)

## Solution Permanente

### 1. Monter les limites inotify (persistant)
```bash
sudo tee /etc/sysctl.d/99-inotify.conf >/dev/null <<'EOF'
fs.inotify.max_user_watches=524288
fs.inotify.max_user_instances=1024
EOF

sudo sysctl --system
```

### 2. Vérifier les limites
```bash
# Limite fichiers ouverts (shell courant)
ulimit -n

# Limites inotify (système)
cat /proc/sys/fs/inotify/max_user_watches
cat /proc/sys/fs/inotify/max_user_instances
```

### 3. Si le problème persiste
Monter ulimit avant de lancer le serveur:
```bash
ulimit -n 1048576
pnpm run dev
```

## Vérification
Le serveur doit répondre sur le port 3000:
```bash
curl http://localhost:3000/
```

## Références
- EMFILE = "Error: too Many open FIlEs"
- Classique avec Node.js + tsx watch + node_modules volumineux
- Solution: augmenter les limites inotify du kernel
