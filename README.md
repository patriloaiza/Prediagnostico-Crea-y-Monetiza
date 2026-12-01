# Prediagnóstico CREA Y MONETIZA®

Sistema inteligente de prediagnóstico y recomendación estratégica de los cinco pilares de CREA Y MONETIZA®.

## Stack
- React 18 + TypeScript
- Vite 6
- Lucide React

## Desarrollo
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
npm run preview
```

## Estado actual
MVP de prueba publicado en GitHub Pages desde la rama `feat/mvp-prediagnostico`:
https://patriloaiza.github.io/Prediagnostico-Crea-y-Monetiza/

La versión de prueba no está conectada a GHL. Las respuestas se procesan localmente en el navegador y no se envían ni almacenan en un servidor. El repositorio es público; utiliza datos ficticios durante las pruebas.

La validación automatizada ejecuta las pruebas unitarias y la compilación TypeScript/Vite.

## Pilares vigentes
1. Estrategia de Negocio
2. Marca de Autoridad
3. Sistema de Contenido
4. Jornada de Negocio Digital (8 horas; análisis, decisiones y priorización, sin implementación ni seguimiento incluido)
5. Ecosistema Digital Llave en Mano (implementación tecnológica prediseñada durante una semana)

## Criterios de puntuación
- Distribución metodológica: 60 % evidencia, 25 % percepción y 15 % orientación.
- La afinidad comparativa se normaliza por pilar dentro de cada dimensión para corregir diferencias entre techos de puntuación.
- El informe conserva también una medida de apoyo directo, sin normalización, para transparentar la lectura.
- Las reglas de elegibilidad se aplican independientemente de la puntuación: P3 requiere oferta suficientemente clara; P4 requiere actividad comercial, oferta definida y pagos recientes; P5 requiere una señal tecnológica concreta.
- Las contradicciones se registran mediante códigos y niveles de gravedad, no mediante búsquedas de palabras en el texto.

## Reglas importantes
- Pilar 3 requiere una oferta suficientemente clara.
- Pilar 4 se reserva para actividad profesional o negocio en marcha, oferta definida y evidencia de clientes de pago.
- Pilar 5 puede recomendarse si existe una necesidad tecnológica compatible; accesos e insumos pendientes se registran como requisitos por validar, no como bloqueo automático.
- La recomendación es orientativa y debe confirmarse en diagnóstico individual.
- No se prometen ventas, ingresos, seguidores ni resultados comerciales.

## Pendientes antes de producción
- Validar afinidades y pesos de cada opción con casos reales.
- Revisar contradicciones y reglas de elegibilidad con Patricia.
- Incorporar captura de datos y consentimiento solo cuando se defina finalidad, política y proveedor.
- Diseñar integración GHL modular, con prevención de envíos duplicados.
- Pruebas funcionales, accesibilidad y revisión responsive.


## Alertas de encaje para la sesión de claridad
El prediagnóstico **no descarta automáticamente a un prospecto** por expresar una expectativa incompatible con las condiciones habituales de trabajo. Su función es identificar la necesidad de fondo, recomendar el pilar con mayor afinidad y preparar una conversación para aclarar las señales.

La clasificación es:
- **Sin alertas importantes:** las respuestas no muestran señales relevantes que requieran aclaración previa.
- **Requiere revisión en sesión:** existen alertas rojas o amarillas, datos incompletos o contradicciones. El prospecto conserva la invitación a agendar; Patricia confirma si se trata de un malentendido, una expectativa ajustable o una incompatibilidad real.

Cada alerta incluye una explicación y una pregunta sugerida para la reunión. Las alertas rojas no bloquean la agenda ni sustituyen el criterio de Patricia.

Pilar 4 requiere actividad comercial estable (al menos 3 clientes pagadores en los últimos seis meses según las categorías del formulario), oferta definida o validada y una señal de decisión estratégica pendiente. Pilar 5 genera una alerta de validación para confirmar que el requerimiento coincide con el ecosistema prediseñado y que están disponibles los insumos y accesos.


## Validación de preparación frente a IA y ejecución
El formulario de contexto también pregunta:
- Disposición a explorar IA: apertura, cautela, rechazo o duda. El rechazo explícito genera una alerta roja para confirmar en sesión si es una negativa definitiva o un temor que puede abordarse gradualmente.
- Compromiso de ejecución: la consultoría estratégica requiere decisiones, entrega de insumos y ejecución por parte del cliente o su equipo. La negativa explícita a asumir esas tareas genera una alerta roja para aclarar responsabilidades, expectativas y disponibilidad.
- Disponibilidad de inversión: no tener presupuesto se registra como pendiente para no avanzar a propuesta; por sí solo no es un juicio sobre la persona.
- Preferencia de visibilidad: no querer aparecer en cámara no excluye. Se pueden explorar formatos escritos, audio y otros medios. No querer visibilidad pública sí requiere revisar la compatibilidad con el objetivo de marca.

## Casos de prueba derivados de anécdotas
Se incorporaron tres simulaciones con supuestos explícitos:
1. Fundación que organiza maratones de meditación y propone remunerar campañas exclusivamente con comisiones.
2. Profesional con productos existentes que rechaza utilizar IA para modernizarlos.
3. Profesional que desea marca y productos digitales, pero expresa baja disposición a comprometerse y presupuesto limitado; prefiere no aparecer en cámara, lo que activa una observación informativa sobre formatos alternativos.

Las simulaciones sirven para comprobar las reglas del motor, no para afirmar hechos no conocidos sobre personas reales. Los datos de clientes, ventas o madurez que no estaban en las anécdotas se señalan como supuestos dentro de los casos.
