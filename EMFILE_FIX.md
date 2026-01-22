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

## Optimisations du Watcher (prévention)

### Option 1: Polling au lieu d'inotify (moins de watchers)
```bash
CHOKIDAR_USEPOLLING=1 CHOKIDAR_INTERVAL=200 pnpm run dev
```

### Option 2: Exclure les dossiers non-essentiels
Créer `.watchmanconfig` ou configurer dans `package.json`:
```json
{
  "watchman": {
    "ignore_dirs": ["node_modules", ".git", "dist", "build", ".next", "logs"]
  }
}
```

## Diagnostic si le problème revient

### Vérifier les processus
```bash
ps aux | grep -E "tsx|node" | grep -v grep
ss -lntp | grep :3000
```

### Comparer avec le checkpoint stable
Si le problème persiste:
```bash
git checkout abeb6443
pnpm install
pnpm dev
```
Si ça marche: une modif récente a élargi le scope de watch.

## Vérification
Le serveur doit répondre sur le port 3000:
```bash
curl http://localhost:3000/
```

## Références
- EMFILE = "Error: too Many open FIlEs"
- Classique avec Node.js + tsx watch + node_modules volumineux
- Cause racine: watchers inotify dépassent la limite du kernel
- Solution: limites inotify + polling + exclusions de dossiers
