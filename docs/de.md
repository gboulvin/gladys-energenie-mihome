# Energenie MiHome

Steuern Sie Ihre Energenie-MiHome-Steckdosen, Adapter und Lichtschalter in Gladys über die MiHome-Cloud.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Energenie MiHome** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und tragen Sie ein:

- **MiHome-E-Mail**: die E-Mail Ihres Kontos auf [mihome4u.co.uk](https://mihome4u.co.uk/);
- **API-Schlüssel**: in den Einstellungen Ihres MiHome-Kontos angezeigt (von Gladys geheim gehalten);
- **Aktualisierungsintervall**: wie oft die Cloud gelesen wird, mindestens eine Minute.

Speichern Sie und nutzen Sie dann **Verbindung testen**: Die Integration meldet die Zahl der gefundenen Geräte. Der Dienst arbeitet nur über die Cloud: Gladys braucht Internetzugang.

## Verwendung

Jede Steckdose (_control_), Messsteckdose (_monitor_) und jeder Lichtschalter (_light_) Ihres Kontos wird gefunden; andere MiHome-Gerätetypen werden ignoriert. Fügen Sie sie im Tab Entdeckung hinzu: Jedes Gerät erhält einen Ein/Aus-Schalter, Messsteckdosen melden zusätzlich ihre momentane Leistung in Watt. Die Zustände werden im eingestellten Intervall gelesen; ein Befehl aus Gladys geht sofort an die Cloud.

## Szenen und Dashboards

- **Auslöser: Steckdose geschaltet**: wird ausgelöst, wenn eine Steckdose außerhalb von Gladys schaltet (Taste, MiHome-App). Filter: Steckdose und neuer Zustand; Variablen: Name und Zustand.
- **Aktion: Steckdose schalten**: ein, aus oder umschalten. Ausgabe: der resultierende Zustand.
- **Aktion: Steckdosen aktualisieren**: liest die Cloud sofort. Ausgabe: Anzahl der Geräte.
- **Widget: MiHome-Steckdosen**: Zustand jeder Steckdose, mit Tasten zum Ausschalten aller und zum Aktualisieren.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-energenie-mihome/issues).
