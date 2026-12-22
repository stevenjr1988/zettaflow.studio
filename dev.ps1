param(
  [ValidateSet('start','run','stop','restart','status','db-init','doctor')]
  [string]$Action = 'start'
)
Push-Location $PSScriptRoot
try {
  & node .zfs/dev.mjs $Action
  $result = $LASTEXITCODE
} finally {
  Pop-Location
}
exit $result
