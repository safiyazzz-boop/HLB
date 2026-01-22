#!/bin/bash
# Script pour appliquer le fix EMFILE de manière permanente

echo "🔧 Application du fix EMFILE..."

# 1. Monter les limites inotify
echo "📝 Configuration des limites inotify..."
sudo sysctl -w fs.inotify.max_user_watches=524288
sudo sysctl -w fs.inotify.max_user_instances=1024

# 2. Créer la configuration persistante
echo "💾 Sauvegarde de la configuration persistante..."
sudo tee /etc/sysctl.d/99-inotify.conf >/dev/null <<'EOF'
fs.inotify.max_user_watches=524288
fs.inotify.max_user_instances=1024
EOF

# 3. Appliquer la configuration
echo "✅ Application de la configuration système..."
sudo sysctl --system

# 4. Vérifier
echo ""
echo "🔍 Vérification des limites:"
echo "Max user watches: $(cat /proc/sys/fs/inotify/max_user_watches)"
echo "Max user instances: $(cat /proc/sys/fs/inotify/max_user_instances)"
echo ""
echo "✅ Fix EMFILE appliqué avec succès!"
echo "💡 Redémarre le serveur avec: pnpm run dev"
