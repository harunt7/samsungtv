# TV Home

Eigen startscherm voor een Samsung Tizen tv (gemaakt voor de UE55NU7100, Tizen 4), als TizenBrew-module.

## Installeren

1. Maak een **publieke** GitHub-repo en zet deze bestanden erin (`package.json` moet in de hoofdmap staan). TizenBrew haalt modules op via jsDelivr en die ziet geen private repo's. Zet nooit een token in de repo.
2. Installeer TizenBrew op de tv: https://github.com/reisxd/TizenBrew
3. Voeg in TizenBrew een GitHub-module toe: `gebruikersnaam/reponaam@main`.
4. Kies deze module bij Autolaunch in de TizenBrew-instellingen. Dan opent TizenBrew direct dit scherm.

## Home Assistant koppelen

Maak bij voorkeur een aparte HA-gebruiker zonder beheerdersrechten en maak daar een langlevend toegangstoken aan (Profiel > Beveiliging). Kies op de tv **Koppelen**, open het getoonde adres op je gsm of laptop, vul de code in en plak het token. De koppelpagina is alleen bereikbaar op je thuisnetwerk, alleen zolang het koppelscherm open staat, en werkt over gewoon http.

Het token staat daarna alleen in de opslag van de tv. De rode knop opent dit scherm opnieuw.

## Automatisch openen als de tv aangaat (optioneel, niet getest)

```yaml
alias: Tv startscherm openen
triggers:
  - trigger: state
    entity_id: media_player.tv
    from: "off"
    to: "on"
actions:
  - delay: "00:00:08"
  - action: media_player.play_media
    target:
      entity_id: media_player.tv
    data:
      media_content_type: app
      media_content_id: xvvl3S1bvH.TizenBrewStandalone
mode: single
```

## Aanpassen

Apps, tegels en meetwaarden staan bovenaan het script in `app/index.html`. Open het bestand op je pc met `?demo` achter het adres om het met voorbeelddata te bekijken. Een wijziging aan `app/index.html` haalt de tv rechtstreeks van GitHub (binnen ongeveer 5 minuten) zodra je het startscherm opnieuw opent. `package.json` en `launch.js` lopen wel via de cache van jsDelivr. Gebruik je een andere repo, pas dan het adres in `app/start.html` aan.

`launch.js` draait in de TizenBrew-service en start de apps. Na een wijziging aan dat bestand moet de tv herstart worden.

## Losse tv-app (zonder TizenBrew)

De map `tv-app` bevat dezelfde startpagina als eigen app, die in een keer opent. GitHub bouwt en ondertekent `Thuis.wgt` automatisch (tabblad Actions) en zet het bij Releases. Installeer het met de TizenBrew Installer op je pc: zet Host PC IP op het adres van je pc, herstart de tv en kies het bestand. De app-id voor Home Assistant is `HtThuisTv1.Thuis`.

Wijzigingen aan `app/index.html` haalt de app zelf op: hij toont eerst de bewaarde versie en gebruikt de nieuwe de volgende keer dat je hem opent.
