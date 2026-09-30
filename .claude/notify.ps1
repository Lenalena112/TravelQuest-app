# Hook "Notification" de Claude Code : affiche une notification Windows
# quand Claude attend une réponse (permission à accorder, question, inactivité).
#
# Claude Code envoie sur l'entrée standard un JSON du type :
#   { "hook_event_name": "Notification", "message": "Claude needs your permission to use Bash", ... }

# Lire le JSON envoyé par Claude Code (en UTF-8 pour garder les accents)
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
$raw = [Console]::In.ReadToEnd()

$message = "Claude attend ta réponse"
try {
    $data = $raw | ConvertFrom-Json
    if ($data.message) { $message = $data.message }
} catch {
    # JSON illisible : on garde le message par défaut
}

# Nom du projet (dossier courant) pour savoir quelle session t'appelle
$projet = Split-Path -Leaf (Get-Location)

# Échapper les caractères spéciaux pour le XML de la notification
$titre = [System.Security.SecurityElement]::Escape("Claude Code · $projet")
$texte = [System.Security.SecurityElement]::Escape($message)

# Construire et afficher une notification "toast" Windows 10/11
[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
[Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime] | Out-Null

$xml = New-Object Windows.Data.Xml.Dom.XmlDocument
$xml.LoadXml(@"
<toast>
  <visual>
    <binding template="ToastGeneric">
      <text>$titre</text>
      <text>$texte</text>
    </binding>
  </visual>
  <audio src="ms-winsoundevent:Notification.Default"/>
</toast>
"@)

# Identifiant d'application de Windows PowerShell (présent sur tous les Windows)
$appId = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
$toast = [Windows.UI.Notifications.ToastNotification]::new($xml)
[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($appId).Show($toast)
