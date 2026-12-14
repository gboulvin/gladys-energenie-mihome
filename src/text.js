// Texts shown to the user by the code (toasts, widget rows, status), in the
// four languages of the manifest. `en` is mandatory, the core picks the user's.

export const TEXT = {
  on: { en: 'On', fr: 'Allumée', de: 'Ein', es: 'Encendido' },
  off: { en: 'Off', fr: 'Éteinte', de: 'Aus', es: 'Apagado' },
  notConfigured: {
    en: 'Not configured',
    fr: 'Non configuré',
    de: 'Nicht konfiguriert',
    es: 'Sin configurar',
  },
  cloudError: {
    en: 'MiHome cloud unavailable',
    fr: 'Cloud MiHome indisponible',
    de: 'MiHome-Cloud nicht erreichbar',
    es: 'Nube MiHome no disponible',
  },
  noDevice: {
    en: 'No MiHome plug found',
    fr: 'Aucune prise MiHome trouvée',
    de: 'Keine MiHome-Steckdose gefunden',
    es: 'No se encontró ningún enchufe MiHome',
  },
  allOff: {
    en: 'All plugs turned off.',
    fr: 'Toutes les prises sont éteintes.',
    de: 'Alle Steckdosen sind ausgeschaltet.',
    es: 'Todos los enchufes están apagados.',
  },
  refreshed: {
    en: 'Plugs refreshed.',
    fr: 'Prises actualisées.',
    de: 'Steckdosen aktualisiert.',
    es: 'Enchufes actualizados.',
  },
  initFailed: {
    en: 'Could not reach MiHome: check the e-mail, the API key and the logs.',
    fr: "Impossible de joindre MiHome : vérifiez l'e-mail, la clé d'API et les logs.",
    de: 'MiHome nicht erreichbar: E-Mail, API-Schlüssel und Logs prüfen.',
    es: 'No se pudo contactar con MiHome: revise el correo, la clave de API y los registros.',
  },
  missingCredentials: {
    en: 'Enter the MiHome e-mail and API key in the configuration.',
    fr: "Saisissez l'e-mail et la clé d'API MiHome dans la configuration.",
    de: 'E-Mail und API-Schlüssel von MiHome in der Konfiguration eintragen.',
    es: 'Introduzca el correo y la clave de API de MiHome en la configuración.',
  },
  connectionOk: (count) => ({
    en: `Connected to MiHome: ${count} device(s) found.`,
    fr: `Connecté à MiHome : ${count} appareil(s) trouvé(s).`,
    de: `Mit MiHome verbunden: ${count} Gerät(e) gefunden.`,
    es: `Conectado a MiHome: ${count} dispositivo(s) encontrado(s).`,
  }),
};
