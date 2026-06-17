# Pexels'ten berber/salon (galeri) ve erkek portre (ekip) fotograflarini indirir.
# Pexels lisansi atifsiz ucretsiz kullanim verir. Indirilenler public/images/
# altina kaydedilir ve SADECE yerelden servis edilir (sayfada hotlink yok).
$ErrorActionPreference = "SilentlyContinue"
New-Item -ItemType Directory -Force -Path "public/images" | Out-Null

function Download-Set {
    param([int[]]$Ids, [string]$Prefix, [int]$Count, [int]$Width)
    $got = 0
    foreach ($id in $Ids) {
        if ($got -ge $Count) { break }
        $url = "https://images.pexels.com/photos/$id/pexels-photo-$id.jpeg?auto=compress&cs=tinysrgb&w=$Width"
        $out = "public/images/$Prefix-$($got + 1).jpg"
        try {
            Invoke-WebRequest -Uri $url -OutFile $out -UseBasicParsing -TimeoutSec 40 -ErrorAction Stop
            $len = (Get-Item $out -ErrorAction Stop).Length
            if ($len -gt 30000) {
                $got++
                Write-Output "OK  $Prefix-$got.jpg  (pexels id $id, $([math]::Round($len/1KB)) KB)"
            } else {
                Remove-Item $out -Force
                Write-Output "SKIP $id (kucuk yanit)"
            }
        } catch {
            if (Test-Path $out) { Remove-Item $out -Force }
            Write-Output "SKIP $id (indirilemedi)"
        }
    }
    return $got
}

# Berber / kuafor salonu temali adaylar (sirayla denenir, ilk 6 basarili alinir)
$galleryIds = @(1813272, 2076930, 1570806, 3998429, 1319460, 2061820, 897262, 995300, 1684820, 668196, 3992874, 3993449, 3998415, 7697390, 8467976, 1319461, 2040189, 3992855, 1453005, 2881253, 4969831, 7697694, 3998421, 3992870, 897271, 1576937, 2531553, 3735618, 5325697, 6979327)
# Erkek portre temali adaylar (ekip kartlari, ilk 3 basarili alinir)
$portraitIds = @(220453, 614810, 1222271, 2379004, 91227, 1681010, 874158, 1043471, 2379005, 1130626, 837358, 936229, 1516680, 2182970, 3778603)

$g = Download-Set -Ids $galleryIds -Prefix "gallery" -Count 6 -Width 1600
$p = Download-Set -Ids $portraitIds -Prefix "staff" -Count 3 -Width 900
Write-Output "TOPLAM: $g galeri + $p portre"
