# PowerShell script to move image folders to public directory

Write-Host "Moving image folders to public directory..." -ForegroundColor Green

$folders = @(
    "bedroom",
    "celling design",
    "dining area",
    "kitchen",
    "living room",
    "stair wall desin",
    "tv unit",
    "wall molding",
    "wall panaling",
    "wardrobe",
    "washroom"
)

foreach ($folder in $folders) {
    if (Test-Path $folder) {
        Write-Host "Moving $folder..." -ForegroundColor Yellow
        Move-Item -Path $folder -Destination "public/" -Force
        Write-Host "✓ Moved $folder" -ForegroundColor Green
    } else {
        Write-Host "✗ Folder not found: $folder" -ForegroundColor Red
    }
}

Write-Host "`nDone! All image folders have been moved to public/" -ForegroundColor Green
Write-Host "You can now run: npm run dev" -ForegroundColor Cyan
