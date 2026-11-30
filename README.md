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
Primera versión funcional de interfaz y motor de recomendación, en la rama `feat/mvp-prediagnostico`. No está desplegada ni conectada a GHL. Las respuestas se procesan localmente en el navegador y no se almacenan en servidor.

## Pilares vigentes
1. Estrategia de Negocio
2. Marca de Autoridad
3. Sistema de Contenido
4. Jornada de Negocio Digital (8 horas; análisis, decisiones y priorización, sin implementación ni seguimiento incluido)
5. Ecosistema Digital Llave en Mano (implementación tecnológica prediseñada durante una semana)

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
