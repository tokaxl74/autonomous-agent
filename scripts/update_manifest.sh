#!/bin/bash
AUTONOMOUS_DIR="/root/autonomous-agent"
MANIFEST_FILE="$AUTONOMOUS_DIR/manifest/current_manifest.md"
BACKUP_DIR="$AUTONOMOUS_DIR/manifest/archive"

# Создание бэкапа
cp "$MANIFEST_FILE" "$BACKUP_DIR/manifest_backup_$(date +%Y%m%d_%H%M%S).md"

# Обновление даты в манифесте
sed -i "s/Последнее обновление: .*/Последнее обновление: $(date '+%d %B %Y %H:%M')/" "$MANIFEST_FILE"

echo "✅ Манифест обновлен: $(date '+%d %B %Y %H:%M')"
