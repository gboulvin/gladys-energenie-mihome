# Energenie MiHome

Controle sus enchufes, adaptadores e interruptores de luz Energenie MiHome desde Gladys mediante la nube MiHome.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Energenie MiHome** y pulse **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** y rellene:

- **Correo de MiHome**: el correo de su cuenta en [mihome4u.co.uk](https://mihome4u.co.uk/);
- **Clave de API**: se muestra en los ajustes de su cuenta MiHome (Gladys la mantiene secreta);
- **Intervalo de actualización**: frecuencia de lectura de la nube, un minuto como mínimo.

Guarde y use **Probar la conexión**: la integración indica cuántos dispositivos encontró. El servicio funciona solo por la nube: Gladys necesita acceso a Internet.

## Uso

Se descubre cada enchufe (_control_), enchufe con medición (_monitor_) e interruptor de luz (_light_) de su cuenta; los demás tipos de dispositivo MiHome se ignoran. Añádalos desde la pestaña Descubrimiento: cada uno recibe un interruptor de encendido/apagado, y los de medición informan además de su potencia instantánea en vatios. Los estados se leen en el intervalo configurado; una orden desde Gladys va enseguida a la nube.

## Escenas y paneles

- **Disparador: Enchufe conmutado**: se emite cuando un enchufe cambia de estado fuera de Gladys (botón, app MiHome). Filtre por enchufe y por nuevo estado; variables: nombre y estado.
- **Acción: Conmutar un enchufe**: encender, apagar o invertir. Salida: el estado resultante.
- **Acción: Actualizar los enchufes**: lee la nube al instante. Salida: número de dispositivos.
- **Widget: Enchufes MiHome**: estado de cada enchufe, con botones para apagar todo o actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-energenie-mihome/issues).
