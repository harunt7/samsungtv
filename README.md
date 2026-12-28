# TV Home

Eigen startscherm voor een Samsung Tizen tv (gemaakt voor de UE55NU7100, Tizen 4), als TizenBrew-module.

## Installeren

1. Maak een **publieke** GitHub-repo en zet deze bestanden erin (`package.json` moet in de hoofdmap staan). TizenBrew haalt modules op via jsDelivr en die ziet geen private repo's. Zet nooit een token in de repo.
2. Installeer TizenBrew op de tv: https://github.com/reisxd/TizenBrew
3. Voeg in TizenBrew een GitHub-module toe: `gebruikersnaam/reponaam`.
4. Kies deze module bij Autolaunch in de TizenBrew-instellingen. Dan opent TizenBrew direct dit scherm.

## Home Assistant koppelen

Maak bij voorkeur een aparte HA-gebruiker zonder beheerdersrechten en maak daar een langlevend toegangstoken aan (Profiel > Beveiliging). Kies op de tv **Koppelen** en vul het adres in. Voor het token zijn er twee manieren:

- Plak het via het toetsenbord in de SmartThings-app en kies Opslaan.
- Of maak tijdelijk `/config/www/tv-home.js` met `window.TV_HOME_TOKEN = "jouw-token";` en kies **Ophalen**. Verwijder het bestand meteen daarna: alles in `www` is zonder login leesbaar voor wie je HA kan bereiken. Bestond de map `www` nog niet, herstart HA dan eerst.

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

Apps, tegels en meetwaarden staan bovenaan het script in `app/index.html`. Open het bestand op je pc met `?demo` achter het adres om het met voorbeelddata te bekijken. Een wijziging kan door de cache van jsDelivr even op zich laten wachten; versneld verversen kan via https://www.jsdelivr.com/tools/purge

`launch.js` draait in de TizenBrew-service en start de apps. Na een wijziging aan dat bestand moet de tv herstart worden.
