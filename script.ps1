# Define the root directory
$rootDir = "faq-assistant"

# Define subdirectories
$subDirs = @(
    "src",
    "src\processors",
    "src\handlers",
    "src\clients",
    "src\config",
    "src\utils",
    "config",
    "data"
)

# Create the root directory if it doesn't exist
if (-not (Test-Path $rootDir)) {
    New-Item -ItemType Directory -Path $rootDir | Out-Null
}

# Create subdirectories
foreach ($dir in $subDirs) {
    $fullPath = Join-Path $rootDir $dir
    if (-not (Test-Path $fullPath)) {
        New-Item -ItemType Directory -Path $fullPath | Out-Null
    }
}

# Create required files
$files = @{
    ".gitignore"              = ""
    "package.json"            = "{}"
    "README.md"               = "# FAQ Assistant"
    ".env"                    = "# Environment Variables"
    "src\index.js"            = "// Main entry point"
    "src\server.js"           = "// Express server setup"
    "src\processors\questionProcessor.js" = "// Handles questions"
    "src\processors\responseGenerator.js" = "// Generates responses"
    "src\handlers\actionHandler.js" = "// Handles actions"
    "src\clients\github.js"  = "// GitHub API integration"
    "src\clients\rocketchat.js" = "// Rocket.Chat API integration"
    "src\config\configLoader.js" = "// Loads configuration"
    "src\utils\logger.js"    = "// Logging utility"
    "src\utils\prompts.js"   = "// Predefined prompts"
    "config\settings.json"   = "{}"
    "data\faqs.json"         = "[]"
}

# Create files with initial content
foreach ($file in $files.Keys) {
    $filePath = Join-Path $rootDir $file
    if (-not (Test-Path $filePath)) {
        Set-Content -Path $filePath -Value $files[$file]
    }
}

Write-Host "FAQ Assistant project structure created successfully."
