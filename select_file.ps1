Add-Type -AssemblyName System.Windows.Forms
$dialog = New-Object System.Windows.Forms.OpenFileDialog
$dialog.Filter = "SQLite Database Files (*.db;*.sqlite)|*.db;*.sqlite|All Files (*.*)|*.*"
$dialog.Title = "Select Backup File to Restore / மீட்டமைக்க வேண்டிய பேக்கப் கோப்பைத் தேர்ந்தெடுக்கவும்"
if ($dialog.ShowDialog() -eq [System.Windows.Forms.DialogResult]::OK) {
    Write-Output $dialog.FileName
}