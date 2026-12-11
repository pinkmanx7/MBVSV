# Snapshot archive spec (`sangam_final_*.rar`)

## File type
- **RAR 5.x archive**, solid-compressed (`rar a -r -m5 -s`). Not ZIP: solid mode dedupes the 116 MB `SANGAM.exe` against `.prev` and shrinks the snapshot ~2x.
- One archive = one full deployable folder (`sangam_final/`), self-contained.

## Name spec
```
sangam_final_<YYYY-MM-DD>.rar        current snapshot (ISO date, local)
sangam_final_<YYYY-MM-DD>.bak.rar    previous snapshot, kept one version
```
- Date = date the snapshot was taken, not the data date.
- Never rename inside an archive's own path; the folder name stays `sangam_final`.

## Contents (must have)
| Item | Why |
|---|---|
| `SANGAM.exe` | packaged app |
| `database.sqlite` | live data (PII — never commit) |
| `uploads/` | member photos, theme images |
| `backups/` | pre-migration DB copies |
| `run.bat`, `select_*.ps1` | launcher + file pickers |
| `node_sqlite3.node` | native sqlite binding |

## Usage
Create:
```bash
"/c/Program Files/WinRAR/Rar.exe" a -r -m5 -s -idq sangam_final_$(date +%F).rar sangam_final/
"/c/Program Files/WinRAR/UnRAR.exe" t -idq sangam_final_$(date +%F).rar   # verify
```
Restore:
1. Close the app (release `database.sqlite`).
2. Extract the archive into an empty folder.
3. Run `SANGAM.exe` (or `run.bat`).
4. To restore data only: copy `database.sqlite` from the archive over the live one.

## Rules
- `.rar` and `*.sqlite` stay out of git (see `.gitignore`).
- Copy the archive off-machine after creating it — it is the only backup that includes uploads.
